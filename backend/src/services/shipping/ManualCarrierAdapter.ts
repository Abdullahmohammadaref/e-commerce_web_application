/**
 * @file ManualCarrierAdapter.ts
 * @description Staff manual courier fallback adapter used when OTO credentials are unconfigured
 * or OTO is temporarily unavailable, validating explicit staff-provided carrier & tracking info.
 */

import type { IOrder } from '../../types/order.ts';
import type {
  CarrierConfigCheck,
  CarrierProvider,
  CarrierStatusResult,
  CreateShipmentOptions,
  CreateShipmentResult,
} from './CarrierProvider.ts';

export class ManualCarrierAdapter implements CarrierProvider {
  readonly id = 'manual' as const;

  configCheck(): CarrierConfigCheck {
    return { ok: true, missing: [] };
  }

  async createShipment(
    _order: IOrder,
    options: CreateShipmentOptions = {},
  ): Promise<CreateShipmentResult> {
    const carrier = (options.carrier || '').trim();
    const trackingNumber = (options.trackingNumber || '').trim();
    const trackingUrl = (options.trackingUrl || '').trim();
    const labelUrl = (options.labelUrl || '').trim();

    if (!carrier) {
      throw new Error('Carrier name is required for manual shipment creation');
    }
    if (!trackingNumber && !trackingUrl) {
      throw new Error('Tracking number or tracking URL is required for manual shipment creation');
    }

    return {
      provider: 'manual',
      carrier,
      trackingNumber: trackingNumber || trackingUrl,
      trackingUrl,
      ...(labelUrl ? { labelUrl } : {}),
    };
  }

  getTrackingUrl(order: IOrder): string | null {
    const url = order.shipping?.trackingUrl?.trim();
    return url || null;
  }

  async getStatus(order: IOrder): Promise<CarrierStatusResult | null> {
    if (!order.shipping?.trackingNumber && !order.shipping?.trackingUrl) {
      return null;
    }
    return {
      rawStatus: order.shipping.lastSyncedStatus || order.status,
      ...(order.shipping.carrier ? { carrier: order.shipping.carrier } : {}),
      ...(order.shipping.trackingNumber ? { trackingNumber: order.shipping.trackingNumber } : {}),
      ...(order.shipping.trackingUrl ? { trackingUrl: order.shipping.trackingUrl } : {}),
    };
  }
}
