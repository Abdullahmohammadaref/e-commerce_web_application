/**
 * @file carrierSyncService.ts
 * @description Periodic carrier tracking synchronizer polling in-flight shipments every 10 minutes
 * (disabled in test runs), updating newly populated tracking URLs, and advancing order status
 * safely without regressing terminal states.
 */

import OrderModel from '../../models/order.model.ts';
import type { OrderStatus } from '../../types/order.ts';
import { EmailService } from '../email/EmailService.ts';
import { OrderStatusService } from '../order/orderStatusService.ts';
import { ShippingService } from './ShippingService.ts';

const SYNC_INTERVAL_MS = 10 * 60 * 1000;
let syncTimer: ReturnType<typeof setInterval> | null = null;

export interface CarrierSyncReport {
  checked: number;
  updated: number;
  errors: number;
}

const IN_FLIGHT_STATUSES: ReadonlyArray<OrderStatus> = ['processing', 'shipped'];

export class CarrierSyncService {
  static async syncInFlightShipments(): Promise<CarrierSyncReport> {
    const orders = await OrderModel.find({
      fulfillmentType: 'delivery',
      status: { $in: IN_FLIGHT_STATUSES },
      'shipping.provider': { $in: ['oto', 'mock'] },
      'shipping.trackingNumber': { $exists: true, $ne: '' },
    }).lean();

    const report: CarrierSyncReport = {
      checked: orders.length,
      updated: 0,
      errors: 0,
    };

    for (const order of orders) {
      try {
        const providerId = order.shipping?.provider;
        if (!providerId || providerId === 'pickup' || providerId === 'manual') continue;

        const provider = ShippingService.forProvider(providerId);
        if (!provider.configCheck().ok) continue;

        const statusRes = await provider.getStatus(order);
        if (!statusRes) continue;

        const shippingPatch: Record<string, unknown> = {
          'shipping.lastSyncedStatus': statusRes.rawStatus,
          'shipping.lastSyncedAt': new Date(),
        };
        if (statusRes.trackingUrl && statusRes.trackingUrl !== order.shipping?.trackingUrl) {
          shippingPatch['shipping.trackingUrl'] = statusRes.trackingUrl;
        }
        if (statusRes.trackingNumber && !order.shipping?.trackingNumber) {
          shippingPatch['shipping.trackingNumber'] = statusRes.trackingNumber;
        }
        if (statusRes.labelUrl && !order.shipping?.labelUrl) {
          shippingPatch['shipping.labelUrl'] = statusRes.labelUrl;
        }
        if (statusRes.carrier && !order.shipping?.carrier) {
          shippingPatch['shipping.carrier'] = statusRes.carrier;
        }

        await OrderModel.updateOne({ _id: order._id }, { $set: shippingPatch });

        const mapped = statusRes.mappedOrderStatus;
        if (mapped && mapped !== order.status && OrderStatusService.canTransition(order.status, mapped)) {
          await OrderStatusService.transitionOrderStatus(String(order._id), mapped, {
            actor: { type: 'system' },
            note: statusRes.failureReason || `Carrier sync status: ${statusRes.rawStatus}`,
            shippingUpdate: {
              ...(statusRes.trackingUrl ? { trackingUrl: statusRes.trackingUrl } : {}),
              ...(statusRes.trackingNumber ? { trackingNumber: statusRes.trackingNumber } : {}),
              ...(statusRes.carrier ? { carrier: statusRes.carrier } : {}),
              ...(statusRes.failureReason ? { deliveryFailedReason: statusRes.failureReason } : {}),
            },
          });
          report.updated += 1;
        } else if (statusRes.trackingUrl && statusRes.trackingUrl !== order.shipping?.trackingUrl) {
          report.updated += 1;
        }
      } catch (err) {
        report.errors += 1;
        const msg = err instanceof Error ? err.message : 'Carrier sync failure';
        await EmailService.queueStaffAlert(
          'carrier_sync_error',
          `Carrier sync failed for ${order.orderNumber}`,
          msg,
          `carrier_sync:${order.orderNumber}`,
        );
      }
    }

    return report;
  }

  static startScheduler(): void {
    if (process.env.NODE_ENV === 'test' || syncTimer) return;
    syncTimer = setInterval(() => {
      void this.syncInFlightShipments().catch((err) => {
        console.error('[CarrierSyncService] Interval error:', err);
      });
    }, SYNC_INTERVAL_MS);
    if (typeof syncTimer.unref === 'function') {
      syncTimer.unref();
    }
  }

  static stopScheduler(): void {
    if (syncTimer) {
      clearInterval(syncTimer);
      syncTimer = null;
    }
  }
}
