/**
 * @file orderStatusService.ts
 * @description Order lifecycle engine (spec §2.1): one server-side transition table with role checks, the
 * idempotent payment confirmation (single atomic update from `pending_payment`), and every side effect —
 * invoice issue, cart clearing, claim tokens, stock release, refunds through the order's recorded provider,
 * credit notes, late-payment refunds and customer emails.
 */

import mongoose from 'mongoose';
import OrderModel, { type OrderDoc, type OrderDocument } from '../../models/order.model.ts';
import CartModel from '../../models/cart.model.ts';
import { PaymentService } from '../payment/PaymentService.ts';
import { loadStoreSettings } from '../cartPricingService.ts';
import { ZatcaInvoiceService } from '../invoice/ZatcaInvoiceService.ts';
import { EmailService } from '../email/EmailService.ts';
import {
  orderCancelledEmail,
  orderConfirmedEmail,
  orderShippedEmail,
  readyForPickupEmail,
  type EmailOrderView,
} from '../email/templates.ts';
import { getCarrierProvider, CarrierInputError } from '../shipping/CarrierProvider.ts';
import { releaseReservation } from './stockReservationService.ts';
import { issueClaimToken } from './accountClaimService.ts';
import { deriveTrackingToken, nextCreditNoteNumber, nextInvoiceNumber } from './orderNumberService.ts';
import type { FulfillmentType, OrderActor, OrderStatus } from '../../types/order.ts';
import type { UserRole } from '../../types/auth.ts';
import type { PaymentVerificationResult } from '../../types/payment.ts';

type MinRole = 'system' | 'employee' | 'manager';

interface TransitionRule {
  to: OrderStatus;
  minRole: MinRole;
  fulfillment?: FulfillmentType;
}

/** The single source of truth for allowed status moves (spec §2.1). */
export const ORDER_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  pending_payment: [
    { to: 'confirmed', minRole: 'system' },
    { to: 'cancelled', minRole: 'manager' },
  ],
  confirmed: [
    { to: 'processing', minRole: 'employee' },
    { to: 'cancelled', minRole: 'manager' },
  ],
  processing: [
    { to: 'shipped', minRole: 'employee', fulfillment: 'delivery' },
    { to: 'ready_for_pickup', minRole: 'employee', fulfillment: 'pickup' },
    { to: 'cancelled', minRole: 'manager' },
  ],
  ready_for_pickup: [
    { to: 'delivered', minRole: 'employee' },
    { to: 'cancelled', minRole: 'manager' },
  ],
  shipped: [{ to: 'delivered', minRole: 'employee' }],
  delivered: [],
  cancelled: [],
};

export class OrderActionError extends Error {
  readonly httpStatus: number;
  readonly code: string;
  constructor(httpStatus: number, code: string, message: string) {
    super(message);
    this.name = 'OrderActionError';
    this.httpStatus = httpStatus;
    this.code = code;
  }
}

export function isStaffRole(role: UserRole | undefined): boolean {
  return role === 'employee' || role === 'manager' || role === 'admin';
}

export function isManagerRole(role: UserRole | undefined): boolean {
  return role === 'manager' || role === 'admin';
}

function roleSatisfies(role: UserRole, minRole: MinRole): boolean {
  if (minRole === 'system') return false;
  if (minRole === 'manager') return isManagerRole(role);
  return isStaffRole(role);
}

/** Statuses the actor may move this order to from the admin console (cancel included). */
export function allowedTransitionsFor(
  order: Pick<OrderDoc, 'status' | 'fulfillment'>,
  role: UserRole,
): OrderStatus[] {
  return ORDER_TRANSITIONS[order.status]
    .filter((rule) => roleSatisfies(role, rule.minRole))
    .filter((rule) => !rule.fulfillment || rule.fulfillment === order.fulfillment.type)
    .map((rule) => rule.to);
}

// ---------------------------------------------------------------------------
// Links & email views
// ---------------------------------------------------------------------------

export function publicAppUrl(): string {
  return (process.env.PUBLIC_APP_URL || 'http://localhost:5180').replace(/\/+$/, '');
}

export function trackingUrlFor(orderNumber: string, token: string): string {
  return `${publicAppUrl()}/orders/track?order=${encodeURIComponent(orderNumber)}&token=${encodeURIComponent(token)}`;
}

export function invoiceUrlFor(orderNumber: string, token: string): string {
  return `${publicAppUrl()}/orders/${encodeURIComponent(orderNumber)}/invoice?token=${encodeURIComponent(token)}`;
}

export function claimUrlFor(token: string): string {
  return `${publicAppUrl()}/account/claim?token=${encodeURIComponent(token)}`;
}

export async function trackingTokenForOrder(orderId: mongoose.Types.ObjectId | string): Promise<string | null> {
  const withKey = await OrderModel.findById(orderId).select('+trackingKey orderNumber').lean();
  return withKey?.trackingKey ? deriveTrackingToken(withKey.orderNumber, withKey.trackingKey) : null;
}

function emailView(order: OrderDoc): EmailOrderView {
  return {
    orderNumber: order.orderNumber,
    customerName: order.customer.name,
    email: order.customer.email,
    items: order.items.map((i) => ({ name: i.name, quantity: i.quantity, lineTotal: i.lineTotal })),
    total: order.pricing.total,
    vatAmount: order.pricing.vatAmount,
    shippingFee: order.pricing.shippingFee,
    fulfillmentType: order.fulfillment.type,
    branchName: order.fulfillment.branchName,
    payOnCollection: order.payment.status === 'pay_on_collection',
  };
}

// ---------------------------------------------------------------------------
// Confirmation
// ---------------------------------------------------------------------------

async function clearCartForOrder(order: OrderDoc): Promise<void> {
  if (order.guestCheckout) {
    if (order.guestId) {
      await CartModel.updateOne({ guestId: order.guestId, userId: null }, { $set: { items: [] } });
    }
    return;
  }
  await CartModel.updateOne({ userId: order.user }, { $set: { items: [] } });
}

async function issueInvoiceIfPossible(order: OrderDocument): Promise<OrderDocument> {
  if (order.invoice) return order;
  const settings = await loadStoreSettings();
  const seller = ZatcaInvoiceService.sellerSnapshot(settings.businessInfo);
  if (!ZatcaInvoiceService.canIssue(seller)) {
    console.warn(`[orders] ${order.orderNumber}: no VAT number in Business Settings, tax invoice not issued`);
    return order;
  }
  const invoice = ZatcaInvoiceService.buildInvoice({
    number: await nextInvoiceNumber(),
    issuedAt: new Date(),
    seller,
    pricing: order.pricing,
  });
  const updated = await OrderModel.findOneAndUpdate(
    { _id: order._id, invoice: null },
    { $set: { invoice } },
    { new: true },
  );
  return updated ?? order;
}

export interface ConfirmationSideEffects {
  order: OrderDocument;
  claimToken: string | null;
  trackingToken: string | null;
}

/**
 * Runs once per order right after it becomes `confirmed`: invoice, cart clear, claim token, email.
 */
export async function finalizeConfirmation(order: OrderDocument): Promise<ConfirmationSideEffects> {
  const withInvoice = await issueInvoiceIfPossible(order);
  await clearCartForOrder(withInvoice);
  const claimToken = withInvoice.createdAccount ? await issueClaimToken(withInvoice.user) : null;
  const trackingToken = await trackingTokenForOrder(withInvoice._id);
  if (trackingToken) {
    EmailService.queue(
      orderConfirmedEmail(emailView(withInvoice), {
        trackingUrl: trackingUrlFor(withInvoice.orderNumber, trackingToken),
        invoiceUrl: invoiceUrlFor(withInvoice.orderNumber, trackingToken),
        claimUrl: claimToken ? claimUrlFor(claimToken) : null,
      }),
    );
  }
  return { order: withInvoice, claimToken, trackingToken };
}

export interface ConfirmPaymentResult {
  order: OrderDocument | null;
  confirmedNow: boolean;
  claimToken: string | null;
  trackingToken: string | null;
}

/**
 * Confirms a verified card payment. Only one caller (callback or webhook) can win the atomic update;
 * replays find the order already confirmed and do nothing.
 */
export async function confirmOrderPayment(
  orderNumber: string,
  verification: PaymentVerificationResult,
  source: 'callback' | 'webhook',
): Promise<ConfirmPaymentResult> {
  const now = new Date();
  let updated: OrderDocument | null = null;
  try {
    updated = await OrderModel.findOneAndUpdate(
      { orderNumber, status: 'pending_payment' },
      {
        $set: {
          status: 'confirmed',
          'payment.status': 'paid',
          'payment.transactionId': verification.transactionId,
          'payment.paidAt': now,
          'payment.failureReason': '',
          reservationExpiresAt: null,
        },
        $push: {
          statusHistory: { status: 'confirmed', at: now, by: null, note: `Payment verified (${source})` },
        },
      },
      { new: true },
    );
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw new OrderActionError(409, 'PAYMENT_ALREADY_USED', 'This payment is already attached to another order');
    }
    throw error;
  }

  if (!updated) {
    return { order: await OrderModel.findOne({ orderNumber }), confirmedNow: false, claimToken: null, trackingToken: null };
  }
  const effects = await finalizeConfirmation(updated);
  return { order: effects.order, confirmedNow: true, claimToken: effects.claimToken, trackingToken: effects.trackingToken };
}

/** Records a declined / failed attempt; the order stays `pending_payment` so the shopper can retry. */
export async function recordPaymentFailure(orderNumber: string, reason: string): Promise<void> {
  await OrderModel.updateOne(
    { orderNumber, status: 'pending_payment' },
    { $set: { 'payment.status': 'failed', 'payment.failureReason': reason.slice(0, 300) } },
  );
}

/**
 * Refunds a verified payment that arrived for an order that can no longer take it (reservation
 * expired and cancelled, or already paid by another transaction).
 */
export async function refundOrphanPayment(order: OrderDoc & { _id: mongoose.Types.ObjectId }, verification: PaymentVerificationResult): Promise<boolean> {
  if (verification.status !== 'paid' || verification.amountHalalas === null) return false;
  const provider = PaymentService.forProvider(order.payment.provider);
  const refund = await provider.refundPayment(verification.transactionId, verification.amountHalalas);
  const note = refund.refunded
    ? `Late payment ${verification.transactionId} refunded automatically`
    : `Late payment ${verification.transactionId} could not be refunded automatically: ${refund.failureReason ?? 'unknown error'}`;
  await OrderModel.updateOne(
    { _id: order._id },
    { $push: { statusHistory: { status: order.status, at: new Date(), by: null, note } } },
  );
  if (!refund.refunded) console.error(`[orders] ${order.orderNumber}: ${note}`);
  return refund.refunded;
}

// ---------------------------------------------------------------------------
// Staff actions
// ---------------------------------------------------------------------------

async function loadOrderOrThrow(orderNumber: string): Promise<OrderDocument> {
  const order = await OrderModel.findOne({ orderNumber });
  if (!order) throw new OrderActionError(404, 'ORDER_NOT_FOUND', 'Order not found');
  return order;
}

function actorObjectId(actor: OrderActor): mongoose.Types.ObjectId | null {
  return mongoose.Types.ObjectId.isValid(actor.userId) ? new mongoose.Types.ObjectId(actor.userId) : null;
}

export interface TransitionInput {
  note?: string;
  carrier?: string;
  trackingNumber?: string;
}

/**
 * Moves an order along the transition table on behalf of a staff member.
 */
export async function transitionOrder(
  orderNumber: string,
  to: OrderStatus,
  actor: OrderActor,
  input: TransitionInput = {},
): Promise<OrderDocument> {
  if (to === 'cancelled') return cancelOrder(orderNumber, actor, input.note ?? '');

  const order = await loadOrderOrThrow(orderNumber);
  const from = order.status;
  const rule = ORDER_TRANSITIONS[from].find((r) => r.to === to);
  if (!rule || (rule.fulfillment && rule.fulfillment !== order.fulfillment.type)) {
    throw new OrderActionError(409, 'INVALID_TRANSITION', `An order cannot move from ${from} to ${to}`);
  }
  if (!roleSatisfies(actor.role, rule.minRole)) {
    throw new OrderActionError(403, 'FORBIDDEN_TRANSITION', 'Your role cannot make this change');
  }
  if (from === 'ready_for_pickup' && to === 'delivered' && order.payment.status !== 'paid') {
    throw new OrderActionError(409, 'PAYMENT_REQUIRED', 'Mark the order paid before handing it over');
  }

  const now = new Date();
  const set: Record<string, unknown> = { status: to };
  if (to === 'shipped') {
    const carrierInput = {
      carrier: input.carrier ?? order.shipping.carrier,
      trackingNumber: input.trackingNumber ?? order.shipping.trackingNumber,
    };
    try {
      const shipment = await getCarrierProvider().createShipment(
        {
          orderNumber: order.orderNumber,
          customerName: order.customer.name,
          city: order.address?.city.en ?? '',
        },
        carrierInput,
      );
      set['shipping.carrier'] = shipment.carrier;
      set['shipping.trackingNumber'] = shipment.trackingNumber;
      set['shipping.trackingUrl'] = shipment.trackingUrl;
      set['shipping.labelUrl'] = shipment.labelUrl;
      set['shipping.dispatchedAt'] = now;
    } catch (error) {
      if (error instanceof CarrierInputError) {
        throw new OrderActionError(400, 'TRACKING_REQUIRED', error.message);
      }
      throw error;
    }
  }
  if (to === 'delivered') set['shipping.deliveredAt'] = now;

  const note = (input.note ?? '').trim().slice(0, 500) || (from === 'ready_for_pickup' && to === 'delivered' ? 'Collected' : '');
  const updated = await OrderModel.findOneAndUpdate(
    { _id: order._id, status: from, 'payment.refundPending': { $ne: true } },
    { $set: set, $push: { statusHistory: { status: to, at: now, by: actorObjectId(actor), note } } },
    { new: true },
  );
  if (!updated) throw new OrderActionError(409, 'ORDER_CHANGED', 'The order was changed by someone else, reload it');

  const token = await trackingTokenForOrder(updated._id);
  if (token && to === 'shipped') {
    EmailService.queue(
      orderShippedEmail(emailView(updated), {
        carrier: updated.shipping.carrier,
        trackingNumber: updated.shipping.trackingNumber,
        carrierTrackingUrl: updated.shipping.trackingUrl,
        trackingUrl: trackingUrlFor(updated.orderNumber, token),
      }),
    );
  }
  if (token && to === 'ready_for_pickup') {
    EmailService.queue(readyForPickupEmail(emailView(updated), { trackingUrl: trackingUrlFor(updated.orderNumber, token) }));
  }
  return updated;
}

/**
 * Updates carrier + tracking number on a processing/shipped delivery order (e.g. fixing a typo).
 */
export async function setOrderTracking(orderNumber: string, actor: OrderActor, input: TransitionInput): Promise<OrderDocument> {
  if (!isStaffRole(actor.role)) throw new OrderActionError(403, 'FORBIDDEN', 'Staff only');
  const order = await loadOrderOrThrow(orderNumber);
  if (order.fulfillment.type !== 'delivery' || !['processing', 'shipped'].includes(order.status)) {
    throw new OrderActionError(409, 'INVALID_STATE', 'Tracking can only be set on delivery orders being processed or shipped');
  }
  let shipment;
  try {
    shipment = await getCarrierProvider().createShipment(
      { orderNumber: order.orderNumber, customerName: order.customer.name, city: order.address?.city.en ?? '' },
      { carrier: input.carrier ?? '', trackingNumber: input.trackingNumber ?? '' },
    );
  } catch (error) {
    if (error instanceof CarrierInputError) throw new OrderActionError(400, 'TRACKING_REQUIRED', error.message);
    throw error;
  }
  const updated = await OrderModel.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: {
        'shipping.carrier': shipment.carrier,
        'shipping.trackingNumber': shipment.trackingNumber,
        'shipping.trackingUrl': shipment.trackingUrl,
        'shipping.labelUrl': shipment.labelUrl,
      },
    },
    { new: true },
  );
  if (!updated) throw new OrderActionError(409, 'ORDER_CHANGED', 'The order was changed by someone else, reload it');
  return updated;
}

/**
 * Staff confirm a pay-at-store payment; with `collect` the order is handed over in the same step.
 */
export async function markOrderPaid(orderNumber: string, actor: OrderActor, collect: boolean): Promise<OrderDocument> {
  if (!isStaffRole(actor.role)) throw new OrderActionError(403, 'FORBIDDEN', 'Staff only');
  const order = await loadOrderOrThrow(orderNumber);
  if (order.payment.status !== 'pay_on_collection') {
    throw new OrderActionError(409, 'NOT_PAY_AT_STORE', 'Only pay-at-store orders are marked paid by staff');
  }
  const openStatuses: OrderStatus[] = ['confirmed', 'processing', 'ready_for_pickup'];
  if (!openStatuses.includes(order.status)) {
    throw new OrderActionError(409, 'INVALID_STATE', `A ${order.status} order cannot be marked paid`);
  }
  if (collect && order.status !== 'ready_for_pickup') {
    throw new OrderActionError(409, 'NOT_READY', 'The order must be ready for pickup before it is collected');
  }

  const now = new Date();
  const by = actorObjectId(actor);
  const set: Record<string, unknown> = { 'payment.status': 'paid', 'payment.paidAt': now };
  const history: Array<{ status: OrderStatus; at: Date; by: mongoose.Types.ObjectId | null; note: string }> = [
    { status: order.status, at: now, by, note: 'Paid at the store' },
  ];
  if (collect) {
    set.status = 'delivered';
    set['shipping.deliveredAt'] = now;
    history.push({ status: 'delivered', at: now, by, note: 'Collected' });
  }
  const updated = await OrderModel.findOneAndUpdate(
    { _id: order._id, status: order.status, 'payment.status': 'pay_on_collection' },
    { $set: set, $push: { statusHistory: { $each: history } } },
    { new: true },
  );
  if (!updated) throw new OrderActionError(409, 'ORDER_CHANGED', 'The order was changed by someone else, reload it');
  return updated;
}

/**
 * Manager cancellation (spec US5): refund first through the provider that took the payment, then
 * cancel, return stock to the warehouses it came from, issue a credit note if invoiced, email.
 */
export async function cancelOrder(orderNumber: string, actor: OrderActor, noteRaw: string): Promise<OrderDocument> {
  if (!isManagerRole(actor.role)) {
    throw new OrderActionError(403, 'FORBIDDEN_TRANSITION', 'Only managers can cancel orders');
  }
  const order = await loadOrderOrThrow(orderNumber);
  const from = order.status;
  if (!ORDER_TRANSITIONS[from].some((r) => r.to === 'cancelled')) {
    throw new OrderActionError(409, 'INVALID_TRANSITION', `A ${from} order cannot be cancelled`);
  }

  const needsRefund = order.payment.status === 'paid' && Boolean(order.payment.transactionId);
  let refund: { reference: string; amountHalalas: number } | null = null;

  if (needsRefund && order.payment.transactionId) {
    const locked = await OrderModel.findOneAndUpdate(
      { _id: order._id, status: from, 'payment.refundPending': { $ne: true } },
      { $set: { 'payment.refundPending': true } },
      { new: true },
    );
    if (!locked) throw new OrderActionError(409, 'ORDER_CHANGED', 'The order was changed by someone else, reload it');

    // Always refund through the provider recorded on the order, even if the card provider changed since.
    const provider = PaymentService.forProvider(order.payment.provider);
    const result = await provider.refundPayment(order.payment.transactionId, order.pricing.totalHalalas);
    if (!result.refunded) {
      await OrderModel.updateOne({ _id: order._id }, { $set: { 'payment.refundPending': false } });
      throw new OrderActionError(502, 'REFUND_FAILED', result.failureReason ?? 'The refund could not be completed');
    }
    refund = { reference: result.refundReference ?? '', amountHalalas: result.amountHalalas };
  }

  const now = new Date();
  const set: Record<string, unknown> = {
    status: 'cancelled',
    cancelReason: 'manual',
    reservationExpiresAt: null,
    'payment.refundPending': false,
  };
  if (refund) {
    set['payment.status'] = 'refunded';
    set['payment.refundedAt'] = now;
    set['payment.refundReference'] = refund.reference;
    set['payment.refundAmountHalalas'] = refund.amountHalalas;
  } else {
    set['payment.status'] = 'cancelled';
  }
  const note = noteRaw.trim().slice(0, 500) || (refund ? 'Cancelled and refunded' : 'Cancelled');
  const cancelled = await OrderModel.findOneAndUpdate(
    { _id: order._id, status: from },
    { $set: set, $push: { statusHistory: { status: 'cancelled', at: now, by: actorObjectId(actor), note } } },
    { new: true },
  );
  if (!cancelled) {
    throw new OrderActionError(409, 'ORDER_CHANGED', 'The order was changed by someone else, reload it');
  }

  await releaseReservation(cancelled._id);

  let finalOrder: OrderDocument = cancelled;
  if (cancelled.invoice && !cancelled.creditNote) {
    const creditNote = { number: await nextCreditNoteNumber(), issuedAt: now, amount: cancelled.pricing.total };
    finalOrder =
      (await OrderModel.findOneAndUpdate(
        { _id: cancelled._id, creditNote: null },
        { $set: { creditNote } },
        { new: true },
      )) ?? cancelled;
  }

  const token = await trackingTokenForOrder(finalOrder._id);
  if (token) {
    EmailService.queue(
      orderCancelledEmail(emailView(finalOrder), {
        refunded: Boolean(refund),
        refundAmount: refund ? refund.amountHalalas / 100 : 0,
        trackingUrl: trackingUrlFor(finalOrder.orderNumber, token),
      }),
    );
  }
  return finalOrder;
}
