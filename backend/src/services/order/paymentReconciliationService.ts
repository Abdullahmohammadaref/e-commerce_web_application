/**
 * @file paymentReconciliationService.ts
 * @description 30-minute card reservation sweep reconciler. Checks gateway status via
 * resolveExpiredCheckout() before cancelling expired pending_payment orders so paid/in-progress
 * 3DS checkouts are never dropped or oversold.
 */

import OrderModel from '../../models/order.model.ts';
import { EmailService } from '../email/EmailService.ts';
import { PaymentService } from '../payment/PaymentService.ts';
import { OrderStatusService } from './orderStatusService.ts';

const EXTENSION_MS = 15 * 60 * 1000;
const MAX_HOLD_AGE_MS = 2 * 60 * 60 * 1000;
const SWEEP_INTERVAL_MS = 5 * 60 * 1000;

export interface ReconciliationSweepReport {
  checked: number;
  confirmed: number;
  extended: number;
  cancelled: number;
  errors: number;
}

let sweepTimer: ReturnType<typeof setInterval> | null = null;

export class PaymentReconciliationService {
  static async reconcileExpiredCheckouts(
    now = new Date(),
  ): Promise<ReconciliationSweepReport> {
    const expiredOrders = await OrderModel.find({
      status: 'pending_payment',
      reservationExpiresAt: { $lte: now },
      stockReserved: true,
      stockReleased: false,
    }).lean();

    const report: ReconciliationSweepReport = {
      checked: expiredOrders.length,
      confirmed: 0,
      extended: 0,
      cancelled: 0,
      errors: 0,
    };

    for (const order of expiredOrders) {
      try {
        const provider = PaymentService.forProvider(order.payment.provider);
        const resolution = await provider.resolveExpiredCheckout({
          orderId: String(order._id),
          orderNumber: order.orderNumber,
          expectedAmountHalalas: order.pricing.totalHalalas,
          currency: 'SAR',
          ...(order.payment.intentId ? { intentId: order.payment.intentId } : {}),
          ...(order.payment.transactionId ? { transactionId: order.payment.transactionId } : {}),
        });

        if (resolution.outcome === 'paid' && resolution.verification?.verified) {
          await OrderStatusService.confirmPaidOrderAtomically({
            orderId: String(order._id),
            verification: resolution.verification,
            source: 'sweep',
          });
          report.confirmed += 1;
          continue;
        }

        if (resolution.outcome === 'in_progress') {
          const createdTime = order.createdAt ? new Date(order.createdAt).getTime() : now.getTime();
          const elapsedMs = now.getTime() - createdTime;

          if (elapsedMs + EXTENSION_MS <= MAX_HOLD_AGE_MS) {
            await OrderModel.updateOne(
              { _id: order._id, status: 'pending_payment' },
              {
                $set: {
                  reservationExpiresAt: new Date(now.getTime() + EXTENSION_MS),
                  'payment.paymentUnconfirmed': true,
                  needsReview: true,
                  reviewReason: 'Payment in progress past initial reservation window',
                },
                $inc: { 'payment.reservationExtendedCount': 1 },
              },
            );
            await EmailService.queueStaffAlert(
              'sweep_payment_unconfirmed',
              `Extended checkout hold for ${order.orderNumber}`,
              `Gateway reported in-progress payment (${resolution.transactionId || 'unknown'}) at reservation expiry. Extended hold by 15 minutes.`,
              `sweep_ext:${order.orderNumber}`,
            );
            report.extended += 1;
            continue;
          }

          // Exceeded 2h hard hold cap: cancel, release stock, and alert staff
          await OrderStatusService.transitionOrderStatus(String(order._id), 'cancelled', {
            actor: { type: 'system' },
            note: 'Payment remained in_progress beyond 2-hour reservation hold cap',
            restock: true,
            sendNotification: false,
          });
          await OrderModel.updateOne(
            { _id: order._id },
            {
              $set: {
                'payment.paymentUnconfirmed': true,
                needsReview: true,
                reviewReason: 'Payment unconfirmed past 2h cap — verify gateway settlement',
              },
            },
          );
          await EmailService.queueStaffAlert(
            'sweep_payment_unconfirmed',
            `2h hold cap reached for ${order.orderNumber}`,
            `Order ${order.orderNumber} exceeded the 2-hour hold cap with an unconfirmed gateway transaction (${resolution.transactionId || 'unknown'}). Stock was released; verify in Moyasar dashboard.`,
            `sweep_cap:${order.orderNumber}`,
          );
          report.cancelled += 1;
          continue;
        }

        // Dead / expired / unsupported: cancel order and release reserved stock
        await OrderStatusService.transitionOrderStatus(String(order._id), 'cancelled', {
          actor: { type: 'system' },
          note: resolution.reason || 'Checkout reservation expired without payment',
          restock: true,
          sendNotification: false,
        });
        report.cancelled += 1;
      } catch (err) {
        report.errors += 1;
        console.error(
          `[PaymentReconciliationService] Failed reconciling order ${order.orderNumber}:`,
          err,
        );
      }
    }

    return report;
  }

  static startScheduler(): void {
    if (process.env.NODE_ENV === 'test' || sweepTimer) return;
    sweepTimer = setInterval(() => {
      void this.reconcileExpiredCheckouts().catch((err) => {
        console.error('[PaymentReconciliationService] Sweep interval error:', err);
      });
    }, SWEEP_INTERVAL_MS);
    if (typeof sweepTimer.unref === 'function') {
      sweepTimer.unref();
    }
  }

  static stopScheduler(): void {
    if (sweepTimer) {
      clearInterval(sweepTimer);
      sweepTimer = null;
    }
  }
}
