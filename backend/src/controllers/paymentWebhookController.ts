/**
 * @file paymentWebhookController.ts
 * @description Moyasar webhook handler verifying secret_token via timing-safe comparison,
 * logging webhook_verification 6-digit codes for dashboard activation, and idempotently confirming,
 * failing, or reconciling payments via server-side PaymentService verification.
 */

import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import OrderModel from '../models/order.model.ts';
import { OrderStatusService } from '../services/order/orderStatusService.ts';
import { PaymentService } from '../services/payment/PaymentService.ts';

interface MoyasarWebhookBody {
  id?: string;
  type?: string;
  secret_token?: string;
  data?: {
    id?: string;
    status?: string;
    amount?: number;
    currency?: string;
    refunded?: number;
    verification_code?: string;
    payment_intent_id?: string;
    intent_id?: string;
    metadata?: Record<string, unknown>;
    source?: { message?: string };
  };
}

function verifySecretToken(provided: unknown, expected: string): boolean {
  if (typeof provided !== 'string' || !provided) return false;
  const bufA = Buffer.from(provided);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function handleMoyasarWebhook(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as MoyasarWebhookBody;
    const configuredSecret = process.env.MOYASAR_WEBHOOK_SECRET?.trim();

    if (configuredSecret) {
      const providedToken =
        body.secret_token ||
        (typeof req.headers['x-moyasar-secret'] === 'string'
          ? req.headers['x-moyasar-secret']
          : '');
      if (!verifySecretToken(providedToken, configuredSecret)) {
        res.status(401).json({ message: 'Invalid Moyasar webhook secret' });
        return;
      }
    }

    const eventType = String(body.type || '').toLowerCase();
    const data = body.data || {};

    // Handle Moyasar webhook dashboard verification handshake (6-digit code, 30-min expiry)
    if (eventType === 'webhook_verification') {
      const code = String(data.verification_code || '');
      console.info(`[Moyasar Webhook Verification Code]: ${code}`);
      res.status(200).json({ received: true, type: eventType, verification_code: code });
      return;
    }

    const paymentId = typeof data.id === 'string' ? data.id : '';
    const intentId =
      typeof data.payment_intent_id === 'string'
        ? data.payment_intent_id
        : typeof data.intent_id === 'string'
          ? data.intent_id
          : '';
    const metaOrderNumber =
      data.metadata && typeof data.metadata.order_number === 'string'
        ? data.metadata.order_number.toUpperCase()
        : '';
    const metaOrderId =
      data.metadata && typeof data.metadata.order_id === 'string' ? data.metadata.order_id : '';

    const lookupOr: Record<string, unknown>[] = [];
    if (metaOrderNumber) lookupOr.push({ orderNumber: metaOrderNumber });
    if (metaOrderId) lookupOr.push({ _id: metaOrderId });
    if (intentId) lookupOr.push({ 'payment.intentId': intentId });
    if (paymentId) lookupOr.push({ 'payment.transactionId': paymentId });

    if (lookupOr.length === 0) {
      res.status(200).json({ received: true, ignored: true });
      return;
    }

    const order = await OrderModel.findOne({ $or: lookupOr });
    if (!order) {
      res.status(200).json({ received: true, orderFound: false });
      return;
    }

    const eventKey = `${eventType}:${paymentId || body.id || 'unknown'}`;
    if (order.payment.webhookEventsProcessed.includes(eventKey)) {
      res.status(200).json({ received: true, duplicate: true });
      return;
    }

    if (eventType === 'payment_paid' || eventType === 'payment_captured') {
      if (!paymentId) {
        res.status(200).json({ received: true, ignored: true });
        return;
      }

      const provider = PaymentService.forProvider(order.payment.provider);
      const verification = await provider.verifyPayment(paymentId, {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        expectedAmountHalalas: order.pricing.totalHalalas,
        currency: 'SAR',
        ...(order.payment.intentId ? { intentId: order.payment.intentId } : {}),
      });

      if (verification.verified) {
        await OrderStatusService.confirmPaidOrderAtomically({
          orderId: String(order._id),
          verification,
          source: 'webhook',
        });
      }
      await OrderModel.updateOne(
        { _id: order._id },
        { $addToSet: { 'payment.webhookEventsProcessed': eventKey } },
      );
      res.status(200).json({ received: true, verified: verification.verified });
      return;
    }

    if (eventType === 'payment_failed') {
      if (order.status === 'pending_payment') {
        order.payment.status = 'failed';
        if (paymentId) order.payment.transactionId = paymentId;
        order.statusHistory.push({
          from: 'pending_payment',
          to: 'pending_payment',
          actorType: 'webhook',
          note: `Payment failed (${data.source?.message || 'declined'})`,
          createdAt: new Date(),
        });
      }
      order.payment.webhookEventsProcessed.push(eventKey);
      await order.save();
      res.status(200).json({ received: true });
      return;
    }

    if (eventType === 'payment_refunded' || eventType === 'payment_voided') {
      const refundedHalalas = Number(data.refunded ?? data.amount ?? order.pricing.totalHalalas);
      const bounded = Math.min(order.pricing.totalHalalas, Math.max(0, refundedHalalas));
      order.payment.refundedHalalas = Math.max(order.payment.refundedHalalas || 0, bounded);
      order.payment.refundedAmount = Math.round(order.payment.refundedHalalas) / 100;
      order.payment.status =
        order.payment.refundedHalalas >= order.pricing.totalHalalas
          ? 'refunded'
          : 'partially_refunded';
      order.payment.webhookEventsProcessed.push(eventKey);
      await order.save();
      res.status(200).json({ received: true });
      return;
    }

    order.payment.webhookEventsProcessed.push(eventKey);
    await order.save();
    res.status(200).json({ received: true, ignored: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook processing error';
    res.status(500).json({ message });
  }
}
