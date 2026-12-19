/**
 * @file orderStatusService.ts
 * @description Authoritative order state machine enforcing allowed OrderStatus transitions,
 * shipment tracking invariants, atomic payment confirmation with ZATCA invoice & guest claim token
 * generation, and email notifications queued strictly after DB writes.
 */

import mongoose from 'mongoose';
import CartModel from '../../models/cart.model.ts';
import OrderModel from '../../models/order.model.ts';
import type {
  IOrder,
  OrderShippingDetails,
  OrderStatus,
  OrderStatusHistoryEntry,
} from '../../types/order.ts';
import type { PaymentVerificationResult } from '../../types/payment.ts';
import { EmailService } from '../email/EmailService.ts';
import { ZatcaInvoiceService } from '../invoice/ZatcaInvoiceService.ts';
import { AccountClaimService } from './accountClaimService.ts';
import { StockReservationService } from './stockReservationService.ts';

export class OrderStateError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

const ALLOWED_TRANSITIONS: Record<OrderStatus, ReadonlyArray<OrderStatus>> = {
  pending_payment: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'ready_for_pickup', 'shipped', 'cancelled'],
  processing: ['ready_for_pickup', 'shipped', 'delivered', 'cancelled'],
  ready_for_pickup: ['delivered', 'cancelled'],
  shipped: ['delivered', 'delivery_failed', 'cancelled'],
  delivery_failed: ['processing', 'shipped', 'delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export interface TransitionActor {
  type: 'customer' | 'staff' | 'system' | 'webhook';
  id?: string;
  email?: string;
}

export interface TransitionOptions {
  note?: string;
  actor: TransitionActor;
  shippingUpdate?: Partial<OrderShippingDetails>;
  restock?: boolean;
  sendNotification?: boolean;
}

export interface ConfirmPaymentResult {
  order: IOrder;
  alreadyConfirmed: boolean;
  claimToken?: string;
  claimUrl?: string;
  conflictPostCancel?: boolean;
}

export class OrderStatusService {
  static canTransition(from: OrderStatus, to: OrderStatus): boolean {
    if (from === to) return true;
    return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
  }

  static async transitionOrderStatus(
    orderOrId: IOrder | string,
    nextStatus: OrderStatus,
    options: TransitionOptions,
  ): Promise<IOrder> {
    const orderId = typeof orderOrId === 'string' ? orderOrId : String(orderOrId._id);
    const order = await OrderModel.findById(orderId);
    if (!order) {
      throw new OrderStateError('ORDER_NOT_FOUND', 'Order not found', 404);
    }

    const currentStatus = order.status;
    if (!this.canTransition(currentStatus, nextStatus)) {
      throw new OrderStateError(
        'INVALID_STATUS_TRANSITION',
        `Cannot transition order from ${currentStatus} to ${nextStatus}`,
        400,
      );
    }

    if (nextStatus === 'ready_for_pickup' && order.fulfillmentType !== 'pickup') {
      throw new OrderStateError(
        'PICKUP_ONLY_STATUS',
        'Only store pickup orders can be marked ready_for_pickup',
        400,
      );
    }

    if (nextStatus === 'shipped') {
      if (order.fulfillmentType !== 'delivery') {
        throw new OrderStateError(
          'DELIVERY_ONLY_STATUS',
          'Store pickup orders cannot be marked shipped',
          400,
        );
      }
      const nextTrackingNumber =
        options.shippingUpdate?.trackingNumber ?? order.shipping?.trackingNumber;
      const nextTrackingUrl =
        options.shippingUpdate?.trackingUrl ?? order.shipping?.trackingUrl;
      if (!nextTrackingNumber && !nextTrackingUrl) {
        throw new OrderStateError(
          'SHIPMENT_REQUIRED',
          'Cannot mark order shipped without a shipment tracking number or tracking URL',
          400,
        );
      }
    }

    const now = new Date();
    const mergedShipping: OrderShippingDetails = {
      ...(order.shipping || { provider: order.fulfillmentType === 'pickup' ? 'pickup' : 'manual' }),
      ...(options.shippingUpdate || {}),
    };

    if (nextStatus === 'shipped') {
      mergedShipping.shippedAt = mergedShipping.shippedAt || now;
      mergedShipping.shipmentError = '';
    } else if (nextStatus === 'delivered') {
      mergedShipping.deliveredAt = mergedShipping.deliveredAt || now;
      mergedShipping.shipmentError = '';
    } else if (nextStatus === 'delivery_failed') {
      mergedShipping.deliveryFailedAt = now;
      mergedShipping.deliveryFailedReason =
        options.note || options.shippingUpdate?.deliveryFailedReason || 'Delivery attempt failed';
    }

    const historyEntry: OrderStatusHistoryEntry = {
      from: currentStatus,
      to: nextStatus,
      actorType: options.actor.type,
      ...(options.actor.id ? { actorId: options.actor.id } : {}),
      ...(options.actor.email ? { actorEmail: options.actor.email } : {}),
      ...(options.note ? { note: options.note } : {}),
      createdAt: now,
    };

    order.shipping = mergedShipping;
    order.status = nextStatus;

    if (nextStatus === 'delivery_failed') {
      order.needsReview = true;
      order.reviewReason = mergedShipping.deliveryFailedReason || 'Delivery failed';
    } else if (nextStatus === 'shipped') {
      order.needsReview = false;
      order.reviewReason = '';
    } else if (nextStatus === 'delivered') {
      order.needsReview = false;
      order.reviewReason = '';
      if (order.payment.method === 'pay_at_store' && order.payment.status === 'pay_on_collection') {
        order.payment.status = 'paid';
        order.payment.paidAt = now;
      }
    } else if (nextStatus === 'cancelled') {
      order.needsReview = false;
      order.reviewReason = '';
      order.reservationExpiresAt = null;
      if (order.payment.status === 'pending' || order.payment.status === 'pay_on_collection') {
        order.payment.status = 'cancelled';
      }
    }

    order.statusHistory.push(historyEntry);
    await order.save();

    if (nextStatus === 'cancelled' && options.restock !== false) {
      await StockReservationService.releaseOrderStock(String(order._id));
    }

    const plainOrder = order.toObject();
    if (options.sendNotification !== false) {
      if (nextStatus === 'ready_for_pickup' && currentStatus !== 'ready_for_pickup') {
        await EmailService.queueReadyForPickup(plainOrder);
      } else if (nextStatus === 'shipped' && currentStatus !== 'shipped') {
        await EmailService.queueOrderShipped(plainOrder);
      } else if (nextStatus === 'delivery_failed' && currentStatus !== 'delivery_failed') {
        await EmailService.queueDeliveryFailed(
          plainOrder,
          mergedShipping.deliveryFailedReason || options.note || '',
        );
        await EmailService.queueStaffAlert(
          'delivery_failed',
          `Delivery failed for ${plainOrder.orderNumber}`,
          `Order ${plainOrder.orderNumber} marked delivery_failed.\nReason: ${mergedShipping.deliveryFailedReason || 'Unknown'}`,
          `delivery_failed:${plainOrder.orderNumber}`,
        );
      } else if (
        nextStatus === 'cancelled' &&
        currentStatus !== 'pending_payment' &&
        currentStatus !== 'cancelled'
      ) {
        await EmailService.queueOrderCancelled(plainOrder, options.note || '');
      }
    }

    return plainOrder;
  }

  static async confirmPaidOrderAtomically(params: {
    orderId: string;
    verification: PaymentVerificationResult;
    source: 'callback' | 'webhook' | 'sweep';
  }): Promise<ConfirmPaymentResult> {
    const existing = await OrderModel.findById(params.orderId).lean();
    if (!existing) {
      throw new OrderStateError('ORDER_NOT_FOUND', 'Order not found', 404);
    }

    if (
      existing.status !== 'pending_payment' &&
      existing.status !== 'cancelled' &&
      existing.payment?.status === 'paid'
    ) {
      return { order: existing, alreadyConfirmed: true };
    }

    if (existing.status === 'cancelled') {
      // Late payment arrived after expiry/cancel — flag for staff intervention
      await OrderModel.updateOne(
        { _id: existing._id },
        {
          $set: {
            needsReview: true,
            reviewReason: `Payment ${params.verification.transactionId} settled after order cancellation`,
            'payment.transactionId': params.verification.transactionId,
            'payment.status': 'paid',
            'payment.paidAt': new Date(),
            ...(params.verification.cardBrand
              ? { 'payment.cardBrand': params.verification.cardBrand }
              : {}),
            ...(params.verification.last4 ? { 'payment.last4': params.verification.last4 } : {}),
          },
        },
      );
      await EmailService.queueStaffAlert(
        'sweep_payment_unconfirmed',
        `Late payment after cancellation: ${existing.orderNumber}`,
        `Transaction ${params.verification.transactionId} succeeded via ${params.source} after order ${existing.orderNumber} was already cancelled.`,
        `late_paid:${existing.orderNumber}`,
      );
      const updated = (await OrderModel.findById(existing._id).lean())!;
      return { order: updated, alreadyConfirmed: false, conflictPostCancel: true };
    }

    // Build invoice & resolve guest customer claim token if guest checkout
    const [invoiceSnapshot, guestRes] = await Promise.all([
      existing.invoice
        ? Promise.resolve(existing.invoice)
        : ZatcaInvoiceService.buildInvoiceSnapshot(existing.pricing),
      !existing.userId
        ? AccountClaimService.resolveGuestCustomer({
            name: existing.customer.name,
            email: existing.customer.email,
            phone: existing.customer.phone,
          })
        : Promise.resolve(null),
    ]);

    const now = new Date();
    const needsAddressReview = Boolean(existing.deliveryAddress?.needsReview);
    const historyEntry: OrderStatusHistoryEntry = {
      from: 'pending_payment',
      to: 'confirmed',
      actorType: params.source === 'webhook' ? 'webhook' : params.source === 'sweep' ? 'system' : 'customer',
      note: `Payment verified via ${params.source} (${params.verification.transactionId})`,
      createdAt: now,
    };

    const updateSet: Record<string, unknown> = {
      status: 'confirmed',
      reservationExpiresAt: null,
      invoice: invoiceSnapshot,
      needsReview: needsAddressReview,
      reviewReason: needsAddressReview ? 'Manual delivery address needs verification' : '',
      'payment.status': 'paid',
      'payment.transactionId': params.verification.transactionId,
      'payment.paidAt': now,
      'payment.paymentUnconfirmed': false,
      ...(params.verification.cardBrand
        ? { 'payment.cardBrand': params.verification.cardBrand }
        : {}),
      ...(params.verification.last4 ? { 'payment.last4': params.verification.last4 } : {}),
      ...(guestRes?.userId ? { userId: new mongoose.Types.ObjectId(guestRes.userId) } : {}),
    };

    const confirmed = await OrderModel.findOneAndUpdate(
      { _id: existing._id, status: 'pending_payment' },
      {
        $set: updateSet,
        $push: { statusHistory: historyEntry },
      },
      { new: true },
    ).lean();

    if (!confirmed) {
      // Another worker/webhook confirmed concurrently
      const latest = (await OrderModel.findById(existing._id).lean())!;
      return { order: latest, alreadyConfirmed: true };
    }

    // Clear buyer cart cleanly
    if (confirmed.userId) {
      await CartModel.updateOne({ userId: confirmed.userId }, { $set: { items: [] } });
    }
    if (confirmed.guestId) {
      await CartModel.updateOne({ guestId: confirmed.guestId }, { $set: { items: [] } });
    }

    await EmailService.queueOrderConfirmation(confirmed, {
      ...(guestRes?.claimUrl ? { claimUrl: guestRes.claimUrl } : {}),
    });

    return {
      order: confirmed,
      alreadyConfirmed: false,
      ...(guestRes?.claimToken ? { claimToken: guestRes.claimToken } : {}),
      ...(guestRes?.claimUrl ? { claimUrl: guestRes.claimUrl } : {}),
    };
  }
}
