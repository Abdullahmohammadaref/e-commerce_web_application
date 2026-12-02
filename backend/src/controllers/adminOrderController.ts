/**
 * @file adminOrderController.ts
 * @description Staff orders console endpoints (spec US4/US5): filtered and paginated order list with status
 * counts, fulfillment detail with allowed next steps, status transitions, carrier tracking, pay-at-store
 * "mark paid", and manager-only cancellation with refund and credit note.
 */

import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import OrderModel, { ORDER_STATUSES, type OrderDoc } from '../models/order.model.ts';
import User from '../../models/user.model.js';
import {
  allowedTransitionsFor,
  cancelOrder as cancelOrderService,
  isManagerRole,
  markOrderPaid,
  setOrderTracking,
  transitionOrder,
} from '../services/order/orderStatusService.ts';
import { sendOrderError, toOrderDetailDto, toOrderSummaryDto } from './orderController.ts';
import type { AdminOrderDetailDto, AdminOrderListResponseDto, OrderActor, OrderStatus } from '../types/order.ts';

interface UserEmailLean {
  _id: mongoose.Types.ObjectId;
  email: string;
}

const UserModel = User as unknown as mongoose.Model<UserEmailLean>;

type OrderLike = OrderDoc & { _id: mongoose.Types.ObjectId };

function actorFrom(req: Request): OrderActor | null {
  return req.user ? { userId: req.user.userId, role: req.user.role } : null;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseStatus(raw: unknown): OrderStatus | null {
  return typeof raw === 'string' && (ORDER_STATUSES as string[]).includes(raw) ? (raw as OrderStatus) : null;
}

async function toAdminDetail(order: OrderLike, actor: OrderActor): Promise<AdminOrderDetailDto> {
  const actorIds = Array.from(
    new Set(order.statusHistory.map((h) => (h.by ? String(h.by) : '')).filter((id) => id.length > 0)),
  );
  const users = actorIds.length > 0 ? await UserModel.find({ _id: { $in: actorIds } }, { email: 1 }).lean() : [];
  const emailById = new Map(users.map((u) => [String(u._id), u.email]));
  const transitions = allowedTransitionsFor(order, actor.role);
  const openForPayment: OrderStatus[] = ['confirmed', 'processing', 'ready_for_pickup'];
  const invoiceExpected = order.status !== 'pending_payment' && !(order.status === 'cancelled' && !order.payment.paidAt);

  return {
    ...toOrderDetailDto(order),
    guestCheckout: order.guestCheckout,
    createdAccount: order.createdAccount,
    paymentProvider: order.payment.provider,
    transactionId: order.payment.transactionId ?? null,
    refundReference: order.payment.refundReference ?? '',
    refundedAt: order.payment.refundedAt ? new Date(order.payment.refundedAt).toISOString() : null,
    adminTimeline: order.statusHistory.map((h) => ({
      status: h.status,
      at: new Date(h.at).toISOString(),
      note: h.note,
      byEmail: h.by ? emailById.get(String(h.by)) ?? '' : '',
    })),
    allowedTransitions: transitions.filter((s) => s !== 'cancelled'),
    canCancel: transitions.includes('cancelled') && isManagerRole(actor.role),
    canMarkPaid: order.payment.status === 'pay_on_collection' && openForPayment.includes(order.status),
    invoiceWarning: invoiceExpected && !order.invoice ? 'MISSING_SELLER_VAT_NUMBER' : '',
    itemAllocations: order.items.map((item) => ({
      productId: String(item.product),
      variantSku: item.variantSku,
      allocations: item.allocations.map((a) => ({ code: a.code || 'stock', quantity: a.quantity })),
    })),
  };
}

/**
 * GET /api/admin/orders?status=&fulfillment=&q=&page=&limit=
 */
export async function listOrders(req: Request, res: Response): Promise<void> {
  try {
    const status = parseStatus(req.query.status);
    const fulfillment = req.query.fulfillment === 'pickup' || req.query.fulfillment === 'delivery' ? req.query.fulfillment : null;
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 80) : '';
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
    const limit = Math.min(50, Math.max(1, Math.floor(Number(req.query.limit) || 20)));

    const filter: Record<string, unknown> = {};
    if (fulfillment) filter['fulfillment.type'] = fulfillment;
    if (q) {
      const pattern = new RegExp(escapeRegex(q), 'i');
      filter.$or = [
        { orderNumber: pattern },
        { 'customer.email': pattern },
        { 'customer.name': pattern },
        { 'customer.phone': pattern },
      ];
    }
    const listFilter = status ? { ...filter, status } : filter;

    const [orders, total, counts] = await Promise.all([
      OrderModel.find(listFilter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      OrderModel.countDocuments(listFilter),
      OrderModel.aggregate<{ _id: OrderStatus; count: number }>([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const statusCounts: Partial<Record<OrderStatus, number>> = {};
    for (const c of counts) statusCounts[c._id] = c.count;

    const response: AdminOrderListResponseDto = {
      orders: orders.map(toOrderSummaryDto),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      statusCounts,
    };
    res.status(200).json(response);
  } catch (error) {
    sendOrderError(res, error, 'Failed to load orders');
  }
}

/**
 * GET /api/admin/orders/:orderNumber
 */
export async function getOrder(req: Request, res: Response): Promise<void> {
  try {
    const actor = actorFrom(req);
    const order = await OrderModel.findOne({ orderNumber: String(req.params.orderNumber ?? '') });
    if (!order || !actor) {
      res.status(404).json({ code: 'ORDER_NOT_FOUND', message: 'Order not found' });
      return;
    }
    res.status(200).json(await toAdminDetail(order, actor));
  } catch (error) {
    sendOrderError(res, error, 'Failed to load the order');
  }
}

/**
 * PATCH /api/admin/orders/:orderNumber/status { status, note?, carrier?, trackingNumber? }
 */
export async function updateStatus(req: Request, res: Response): Promise<void> {
  try {
    const actor = actorFrom(req);
    const body = (req.body || {}) as { status?: unknown; note?: unknown; carrier?: unknown; trackingNumber?: unknown };
    const to = parseStatus(body.status);
    if (!actor || !to) {
      res.status(400).json({ code: 'VALIDATION', message: 'A valid target status is required' });
      return;
    }
    const updated = await transitionOrder(String(req.params.orderNumber ?? ''), to, actor, {
      ...(typeof body.note === 'string' ? { note: body.note } : {}),
      ...(typeof body.carrier === 'string' ? { carrier: body.carrier } : {}),
      ...(typeof body.trackingNumber === 'string' ? { trackingNumber: body.trackingNumber } : {}),
    });
    res.status(200).json(await toAdminDetail(updated, actor));
  } catch (error) {
    sendOrderError(res, error, 'Failed to update the order');
  }
}

/**
 * PUT /api/admin/orders/:orderNumber/tracking { carrier, trackingNumber }
 */
export async function setTracking(req: Request, res: Response): Promise<void> {
  try {
    const actor = actorFrom(req);
    const body = (req.body || {}) as { carrier?: unknown; trackingNumber?: unknown };
    if (!actor) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const updated = await setOrderTracking(String(req.params.orderNumber ?? ''), actor, {
      carrier: typeof body.carrier === 'string' ? body.carrier : '',
      trackingNumber: typeof body.trackingNumber === 'string' ? body.trackingNumber : '',
    });
    res.status(200).json(await toAdminDetail(updated, actor));
  } catch (error) {
    sendOrderError(res, error, 'Failed to save the tracking number');
  }
}

/**
 * POST /api/admin/orders/:orderNumber/mark-paid { collect?: boolean }
 */
export async function markPaid(req: Request, res: Response): Promise<void> {
  try {
    const actor = actorFrom(req);
    if (!actor) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const collect = (req.body as { collect?: unknown } | undefined)?.collect === true;
    const updated = await markOrderPaid(String(req.params.orderNumber ?? ''), actor, collect);
    res.status(200).json(await toAdminDetail(updated, actor));
  } catch (error) {
    sendOrderError(res, error, 'Failed to mark the order paid');
  }
}

/**
 * POST /api/admin/orders/:orderNumber/cancel { reason? } (manager+)
 */
export async function cancelOrder(req: Request, res: Response): Promise<void> {
  try {
    const actor = actorFrom(req);
    if (!actor) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const reason = (req.body as { reason?: unknown } | undefined)?.reason;
    const updated = await cancelOrderService(String(req.params.orderNumber ?? ''), actor, typeof reason === 'string' ? reason : '');
    res.status(200).json(await toAdminDetail(updated, actor));
  } catch (error) {
    sendOrderError(res, error, 'Failed to cancel the order');
  }
}
