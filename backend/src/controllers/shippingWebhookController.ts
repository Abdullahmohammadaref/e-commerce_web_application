/**
 * @file shippingWebhookController.ts
 * @description OTO webhook handler supporting Order Status and Shipment Error events with
 * constant-time Base64 HMAC-SHA256 verification, replay timestamp guard, idempotency, and out-of-order protection.
 */

import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import OrderModel from '../models/order.model.ts';
import { EmailService } from '../services/email/EmailService.ts';
import { OrderStatusService } from '../services/order/orderStatusService.ts';
import { mapOtoStatusToOrderStatus } from '../services/shipping/otoStatusMap.ts';

const MAX_TIMESTAMP_AGE_MS = 10 * 60 * 1000;

interface OtoWebhookBody {
  orderId?: string;
  status?: string;
  timestamp?: string | number;
  signature?: string;
  authorizationKey?: string;
  deliveryCompany?: string;
  trackingNumber?: string;
  trackingURL?: string;
  trackingUrl?: string;
  brandedTrackingURL?: string;
  printAWBURL?: string;
  awbUrl?: string;
  errorCode?: string;
  errorMessage?: string;
  deliveryCompanyResponse?: unknown;
}

function verifyOtoHmac(signedString: string, signatureBase64: string, secretKey: string): boolean {
  if (!signatureBase64 || !secretKey) return false;
  const expected = crypto.createHmac('sha256', secretKey).update(signedString).digest('base64');
  const bufA = Buffer.from(signatureBase64);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function isTimestampFresh(rawTimestamp?: string | number): boolean {
  if (rawTimestamp === undefined || rawTimestamp === null || rawTimestamp === '') return false;
  const str = String(rawTimestamp).trim();
  let parsed = NaN;
  if (/^\d+$/.test(str)) {
    const num = Number(str);
    parsed = num < 1e12 ? num * 1000 : num;
  } else {
    parsed = Date.parse(str.includes('T') ? str : `${str.replace(' ', 'T')}Z`);
  }
  if (!Number.isFinite(parsed)) return false;
  return Math.abs(Date.now() - parsed) <= MAX_TIMESTAMP_AGE_MS;
}

export async function handleOtoWebhook(req: Request, res: Response): Promise<void> {
  try {
    const rawBody = (req.body || {}) as OtoWebhookBody;
    if (process.env.NODE_ENV !== 'test') {
      console.info('[OTO Webhook Raw]', JSON.stringify(rawBody));
    }

    const secretKey = process.env.OTO_WEBHOOK_SECRET?.trim();
    const expectedAuthKey = process.env.OTO_WEBHOOK_AUTH_KEY?.trim();

    if (expectedAuthKey && rawBody.authorizationKey !== expectedAuthKey) {
      res.status(401).json({ message: 'Invalid OTO authorization key' });
      return;
    }

    const otoOrderId = String(rawBody.orderId || '').trim();
    const timestamp = String(rawBody.timestamp || '').trim();
    const isErrorEvent = Boolean(rawBody.errorCode);

    if (secretKey) {
      if (!isTimestampFresh(timestamp)) {
        res.status(401).json({ message: 'Stale or invalid OTO webhook timestamp' });
        return;
      }

      const signedString = isErrorEvent
        ? `${otoOrderId}:${String(rawBody.errorCode || '')}:${timestamp}`
        : `${otoOrderId}:${String(rawBody.status || '')}:${timestamp}`;

      if (!verifyOtoHmac(signedString, String(rawBody.signature || ''), secretKey)) {
        res.status(401).json({ message: 'Invalid OTO webhook signature' });
        return;
      }
    }

    if (!otoOrderId) {
      res.status(200).json({ received: true, ignored: true });
      return;
    }

    const order = await OrderModel.findOne({
      $or: [{ orderNumber: otoOrderId.toUpperCase() }, { 'shipping.providerOrderId': otoOrderId }],
    });

    if (!order) {
      res.status(200).json({ received: true, orderFound: false });
      return;
    }

    if (isErrorEvent) {
      const errMsg = `${rawBody.errorCode}: ${rawBody.errorMessage || 'Carrier booking error'}`;
      await OrderModel.updateOne(
        { _id: order._id },
        {
          $set: {
            'shipping.shipmentError': errMsg,
            needsReview: true,
            reviewReason: `OTO shipment error: ${errMsg}`,
          },
        },
      );
      await EmailService.queueStaffAlert(
        'shipment_error',
        `OTO shipment error for ${order.orderNumber}`,
        `${errMsg}\nCarrier response: ${JSON.stringify(rawBody.deliveryCompanyResponse || {})}`,
        `oto_err:${order.orderNumber}:${rawBody.errorCode}`,
      );
      res.status(200).json({ received: true, handled: 'shipmentError' });
      return;
    }

    // Idempotent duplicate check using (orderId, status, timestamp)
    const dedupKey = `${otoOrderId}:${rawBody.status || ''}:${timestamp}`;
    if (order.payment.webhookEventsProcessed.includes(dedupKey)) {
      res.status(200).json({ received: true, duplicate: true });
      return;
    }

    const trackingUrl = (rawBody.trackingURL || rawBody.trackingUrl || '').trim();
    const labelUrl = (rawBody.printAWBURL || rawBody.awbUrl || '').trim();
    const carrier = (rawBody.deliveryCompany || '').trim();
    const trackingNumber = (rawBody.trackingNumber || '').trim();

    await OrderModel.updateOne(
      { _id: order._id },
      {
        $set: {
          'shipping.lastSyncedStatus': rawBody.status || '',
          'shipping.lastSyncedAt': new Date(),
          ...(trackingUrl ? { 'shipping.trackingUrl': trackingUrl } : {}),
          ...(labelUrl ? { 'shipping.labelUrl': labelUrl } : {}),
          ...(carrier ? { 'shipping.carrier': carrier } : {}),
          ...(trackingNumber ? { 'shipping.trackingNumber': trackingNumber } : {}),
        },
        $addToSet: { 'payment.webhookEventsProcessed': dedupKey },
      },
    );

    const mappedStatus = mapOtoStatusToOrderStatus(rawBody.status);
    if (
      mappedStatus &&
      mappedStatus !== order.status &&
      OrderStatusService.canTransition(order.status, mappedStatus)
    ) {
      await OrderStatusService.transitionOrderStatus(String(order._id), mappedStatus, {
        actor: { type: 'webhook' },
        note: `OTO webhook status: ${rawBody.status}`,
        shippingUpdate: {
          ...(trackingUrl ? { trackingUrl } : {}),
          ...(trackingNumber ? { trackingNumber } : {}),
          ...(carrier ? { carrier } : {}),
          ...(labelUrl ? { labelUrl } : {}),
        },
      });
    }

    res.status(200).json({ received: true, handled: 'orderStatus' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OTO webhook processing failed';
    res.status(500).json({ message });
  }
}
