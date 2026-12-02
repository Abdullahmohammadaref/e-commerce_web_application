/**
 * @file paymentWebhookController.ts
 * @description Moyasar webhook receiver (payment_paid / payment_failed / payment_refunded): checks the
 * endpoint secret token from the JSON body in constant time, never trusts the payload — it re-fetches the
 * payment and runs the same idempotent confirmation as the browser callback — and logs Moyasar's
 * `webhook_verification` code. Also hosts the dev-only mock payment completion (Approve / Decline).
 */

import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import OrderModel from '../models/order.model.ts';
import { PaymentService, mockPaymentAdapter } from '../services/payment/PaymentService.ts';
import { applyVerification, expectedPaymentFor } from './orderController.ts';

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function secretMatches(provided: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return provided.length > 0 && crypto.timingSafeEqual(a, b);
}

function orderNumberFromPayment(payment: Record<string, unknown>): string {
  const fromMetadata = asString(asRecord(payment.metadata).order_number);
  if (fromMetadata) return fromMetadata;
  const match = /KZ-\d{6,}/.exec(asString(payment.description));
  return match ? match[0] : '';
}

/**
 * POST /api/payments/webhooks/moyasar
 */
export async function moyasarWebhook(req: Request, res: Response): Promise<void> {
  try {
    const body = asRecord(req.body);
    const type = asString(body.type);
    const data = asRecord(body.data);

    if (type === 'webhook_verification') {
      // Enter this code in the Moyasar dashboard to activate the webhook (it expires after 30 minutes).
      console.log(`[payments] Moyasar webhook verification code: ${asString(data.verification_code) || JSON.stringify(data)}`);
      res.status(200).json({ received: true });
      return;
    }

    const secret = process.env.MOYASAR_WEBHOOK_SECRET || '';
    if (!secret) {
      console.error('[payments] MOYASAR_WEBHOOK_SECRET is not configured; webhook rejected');
      res.status(503).json({ message: 'Webhook not configured' });
      return;
    }
    if (!secretMatches(asString(body.secret_token), secret)) {
      res.status(401).json({ message: 'Invalid webhook secret' });
      return;
    }

    const paymentId = asString(data.id);
    const orderNumber = orderNumberFromPayment(data);
    const order = orderNumber ? await OrderModel.findOne({ orderNumber }) : null;
    if (!paymentId || !order || order.payment.provider === 'store_counter') {
      res.status(200).json({ received: true, ignored: true });
      return;
    }

    if (type === 'payment_refunded') {
      await OrderModel.updateOne(
        { _id: order._id, 'payment.transactionId': paymentId, 'payment.status': 'paid' },
        {
          $set: { 'payment.status': 'refunded', 'payment.refundedAt': new Date() },
          $push: { statusHistory: { status: order.status, at: new Date(), by: null, note: 'Refund reported by Moyasar' } },
        },
      );
      res.status(200).json({ received: true });
      return;
    }

    if (type === 'payment_paid' || type === 'payment_captured' || type === 'payment_failed') {
      // Never trust the webhook body: re-fetch the payment from the provider with the secret key.
      const verification = await PaymentService.forProvider(order.payment.provider).verifyPayment(
        paymentId,
        expectedPaymentFor(order),
      );
      const outcome = await applyVerification(order, verification, 'webhook');
      res.status(200).json({ received: true, result: outcome.result });
      return;
    }

    res.status(200).json({ received: true, ignored: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Webhook processing failed';
    console.error('[payments] Moyasar webhook failed:', message);
    // 500 lets Moyasar retry later (up to 5 more attempts).
    res.status(500).json({ message: 'Webhook processing failed' });
  }
}

/**
 * POST /api/payments/mock/:intentId/complete { outcome: 'approve' | 'decline' } — dev/test only.
 * Simulates the shopper finishing the provider's payment page and returns the callback URL.
 */
export async function completeMockPayment(req: Request, res: Response): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    res.status(404).json({ message: 'Not found' });
    return;
  }
  const intentId = String(req.params.intentId ?? '');
  const outcome = asString(asRecord(req.body).outcome) === 'decline' ? 'decline' : 'approve';
  const intent = mockPaymentAdapter.getIntent(intentId);
  if (!intent) {
    res.status(404).json({ message: 'Payment session not found' });
    return;
  }
  const record = mockPaymentAdapter.completeIntent(intentId, outcome);
  if (!record) {
    res.status(404).json({ message: 'Payment session not found' });
    return;
  }
  const query = new URLSearchParams({ order: intent.orderNumber, id: record.id, status: record.status });
  res.status(200).json({
    paymentId: record.id,
    status: record.status,
    redirectPath: `/checkout/callback?${query.toString()}`,
  });
}
