/**
 * @file adminOrderController.ts
 * @description Staff and Manager order fulfillment controller handling order listing with
 * needsAttention filters, manual address verification, OTO/manual shipment creation, status updates,
 * delivery_failed & reship handling, refunds, and cancellations.
 */

import type { Request, Response } from 'express';
import OrderModel from '../models/order.model.ts';
import type { OrderStatus, RefundMode } from '../types/order.ts';
import { EmailService } from '../services/email/EmailService.ts';
import { OrderStateError, OrderStatusService } from '../services/order/orderStatusService.ts';
import { RefundService } from '../services/order/refundService.ts';
import type { CreateShipmentOptions } from '../services/shipping/CarrierProvider.ts';
import { ShippingService } from '../services/shipping/ShippingService.ts';

export async function listAdminOrders(req: Request, res: Response): Promise<void> {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const fulfillmentType =
      typeof req.query.fulfillmentType === 'string' ? req.query.fulfillmentType.trim() : '';
    const needsAttention = req.query.needsAttention === 'true';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const filter: Record<string, unknown> = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (fulfillmentType === 'delivery' || fulfillmentType === 'pickup') {
      filter.fulfillmentType = fulfillmentType;
    }
    if (needsAttention) {
      filter.$or = [
        { needsReview: true },
        { status: 'delivery_failed' },
        { 'payment.paymentUnconfirmed': true },
        { 'payment.refundError': { $exists: true, $ne: '' } },
        { 'shipping.shipmentError': { $exists: true, $ne: '' } },
      ];
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      const searchCond = {
        $or: [
          { orderNumber: regex },
          { 'customer.name': regex },
          { 'customer.email': regex },
          { 'customer.phone': regex },
          { 'shipping.trackingNumber': regex },
        ],
      };
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or as Record<string, unknown>[] }, searchCond];
        delete filter.$or;
      } else {
        filter.$or = searchCond.$or;
      }
    }

    const attentionFilter = {
      $or: [
        { needsReview: true },
        { status: 'delivery_failed' },
        { 'payment.paymentUnconfirmed': true },
        { 'payment.refundError': { $exists: true, $ne: '' } },
        { 'shipping.shipmentError': { $exists: true, $ne: '' } },
      ],
    };

    const [orders, total, attentionCount] = await Promise.all([
      OrderModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      OrderModel.countDocuments(filter),
      OrderModel.countDocuments(attentionFilter),
    ]);

    res.status(200).json({
      orders,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      attentionCount,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to list admin orders';
    res.status(500).json({ message });
  }
}

export async function getAdminOrderDetail(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    res.status(200).json({
      order,
      carrierConfig: ShippingService.getProviderConfigStatus(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch order detail';
    res.status(500).json({ message });
  }
}

export async function verifyOrderAddress(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber });
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }
    if (order.fulfillmentType !== 'delivery' || !order.deliveryAddress) {
      res.status(400).json({ message: 'Only delivery orders have a shipping address to verify' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    if (typeof body.city === 'string' && body.city.trim()) {
      order.deliveryAddress.city = body.city.trim();
    }
    if (typeof body.district === 'string') {
      order.deliveryAddress.district = body.district.trim();
    }
    if (typeof body.street === 'string') {
      order.deliveryAddress.street = body.street.trim();
    }
    if (typeof body.buildingNumber === 'string') {
      order.deliveryAddress.buildingNumber = body.buildingNumber.trim();
    }
    if (typeof body.postCode === 'string') {
      order.deliveryAddress.postCode = body.postCode.trim();
    }
    if (typeof body.additionalNumber === 'string') {
      order.deliveryAddress.additionalNumber = body.additionalNumber.trim();
    }
    if (typeof body.shortCode === 'string') {
      order.deliveryAddress.shortCode = body.shortCode.replace(/\s+/g, '').toUpperCase();
    }

    order.deliveryAddress.needsReview = false;
    if (order.reviewReason === 'Manual delivery address needs verification') {
      order.needsReview = false;
      order.reviewReason = '';
    }

    order.statusHistory.push({
      from: order.status,
      to: order.status,
      actorType: 'staff',
      ...(req.user?.userId ? { actorId: req.user.userId } : {}),
      ...(req.user?.email ? { actorEmail: req.user.email } : {}),
      note: 'Delivery address verified by staff',
      createdAt: new Date(),
    });

    await order.save();
    res.status(200).json({ order: order.toObject() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to verify address';
    res.status(500).json({ message });
  }
}

export async function updateAdminOrderStatus(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const nextStatus = req.body?.status as OrderStatus | undefined;
    const note = typeof req.body?.note === 'string' ? req.body.note.trim() : undefined;
    if (!nextStatus) {
      res.status(400).json({ message: 'Target order status is required' });
      return;
    }

    const updated = await OrderStatusService.transitionOrderStatus(String(order._id), nextStatus, {
      actor: {
        type: 'staff',
        ...(req.user?.userId ? { id: req.user.userId } : {}),
        ...(req.user?.email ? { email: req.user.email } : {}),
      },
      ...(note ? { note } : {}),
    });

    res.status(200).json({ order: updated });
  } catch (err) {
    if (err instanceof OrderStateError) {
      res.status(err.statusCode).json({ code: err.code, message: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : 'Failed to update order status';
    res.status(500).json({ message });
  }
}

export async function createAdminShipment(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    if (order.fulfillmentType !== 'delivery') {
      res.status(400).json({ message: 'Store pickup orders do not require a shipping carrier' });
      return;
    }

    if (!['confirmed', 'processing', 'delivery_failed'].includes(order.status)) {
      res.status(400).json({
        message: `Cannot create shipment when order status is "${order.status}"`,
      });
      return;
    }

    if (order.deliveryAddress?.needsReview && req.body?.skipAddressReview !== true) {
      res.status(400).json({
        code: 'ADDRESS_NEEDS_REVIEW',
        message: 'Verify the customer delivery address before creating a carrier shipment',
      });
      return;
    }

    const body = (req.body || {}) as {
      providerMode?: 'auto' | 'manual';
      deliveryOptionId?: string | number;
      carrier?: string;
      trackingNumber?: string;
      trackingUrl?: string;
      labelUrl?: string;
      pickupLocationCode?: string;
    };

    const provider =
      body.providerMode === 'manual'
        ? ShippingService.forProvider('manual')
        : ShippingService.getActiveProvider();

    const shipmentOpts: CreateShipmentOptions = {
      ...(body.deliveryOptionId !== undefined ? { deliveryOptionId: body.deliveryOptionId } : {}),
      ...(body.carrier ? { carrier: body.carrier } : {}),
      ...(body.trackingNumber ? { trackingNumber: body.trackingNumber } : {}),
      ...(body.trackingUrl ? { trackingUrl: body.trackingUrl } : {}),
      ...(body.labelUrl ? { labelUrl: body.labelUrl } : {}),
      ...(body.pickupLocationCode ? { pickupLocationCode: body.pickupLocationCode } : {}),
    };

    let createdShipment;
    try {
      createdShipment = await provider.createShipment(order, shipmentOpts);
    } catch (carrierErr) {
      const errMsg =
        carrierErr instanceof Error ? carrierErr.message : 'Carrier shipment creation failed';
      await OrderModel.updateOne(
        { _id: order._id },
        {
          $set: {
            'shipping.shipmentError': errMsg,
            needsReview: true,
            reviewReason: `Shipment creation failed: ${errMsg}`,
          },
        },
      );
      if (provider.id === 'oto') {
        await EmailService.queueStaffAlert(
          'shipment_error',
          `OTO shipment creation failed for ${order.orderNumber}`,
          errMsg,
          `oto_create:${order.orderNumber}`,
        );
      }
      res.status(provider.id === 'manual' ? 400 : 502).json({
        code: 'SHIPMENT_CREATE_FAILED',
        message: errMsg,
        fallbackManualAvailable: true,
      });
      return;
    }

    const updated = await OrderStatusService.transitionOrderStatus(String(order._id), 'shipped', {
      actor: {
        type: 'staff',
        ...(req.user?.userId ? { id: req.user.userId } : {}),
        ...(req.user?.email ? { email: req.user.email } : {}),
      },
      note:
        order.status === 'delivery_failed'
          ? `Reshipped via ${createdShipment.carrier} (${createdShipment.trackingNumber})`
          : `Dispatched via ${createdShipment.carrier} (${createdShipment.trackingNumber})`,
      shippingUpdate: {
        provider: createdShipment.provider,
        carrier: createdShipment.carrier,
        ...(createdShipment.providerOrderId
          ? { providerOrderId: createdShipment.providerOrderId }
          : {}),
        ...(createdShipment.providerShipmentId
          ? { providerShipmentId: createdShipment.providerShipmentId }
          : {}),
        trackingNumber: createdShipment.trackingNumber,
        trackingUrl: createdShipment.trackingUrl,
        ...(createdShipment.labelUrl ? { labelUrl: createdShipment.labelUrl } : {}),
        ...(createdShipment.pickupLocationCode
          ? { pickupLocationCode: createdShipment.pickupLocationCode }
          : {}),
        shipmentError: '',
      },
    });

    res.status(200).json({ order: updated, shipment: createdShipment });
  } catch (err) {
    if (err instanceof OrderStateError) {
      res.status(err.statusCode).json({ code: err.code, message: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : 'Failed to create shipment';
    res.status(500).json({ message });
  }
}

export async function refundAdminOrder(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const body = (req.body || {}) as {
      amount?: number;
      mode?: RefundMode;
      reason?: string;
      reference?: string;
      restock?: boolean;
      cancelOrder?: boolean;
    };

    const mode: RefundMode =
      body.mode && ['gateway', 'bank_transfer', 'store_credit', 'cash_at_store'].includes(body.mode)
        ? body.mode
        : 'gateway';

    const result = await RefundService.refundOrderPayment({
      orderId: String(order._id),
      ...(body.amount !== undefined ? { amountSar: Number(body.amount) } : {}),
      mode,
      reason: typeof body.reason === 'string' && body.reason.trim() ? body.reason.trim() : 'Staff refund',
      ...(typeof body.reference === 'string' && body.reference.trim()
        ? { reference: body.reference.trim() }
        : {}),
      ...(body.restock !== undefined ? { restock: Boolean(body.restock) } : {}),
      ...(body.cancelOrder !== undefined ? { cancelOrder: Boolean(body.cancelOrder) } : {}),
      actor: {
        ...(req.user?.userId ? { id: req.user.userId } : {}),
        ...(req.user?.email ? { email: req.user.email } : {}),
        role: req.user?.role || 'employee',
      },
    });

    res.status(result.httpStatus).json({
      message: result.message,
      ...(result.code ? { code: result.code } : {}),
      ...(result.order ? { order: result.order } : {}),
      ...(result.refund ? { refund: result.refund } : {}),
      ...(result.creditNote ? { creditNote: result.creditNote } : {}),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Refund failed';
    res.status(500).json({ message });
  }
}

export async function cancelAdminOrder(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const isPostDispatch = ['shipped', 'delivery_failed', 'delivered'].includes(order.status);
    if (isPostDispatch && !['manager', 'admin'].includes(req.user?.role || '')) {
      res.status(403).json({
        message: 'Manager authorization is required to cancel post-dispatch orders',
      });
      return;
    }

    const reason =
      typeof req.body?.reason === 'string' && req.body.reason.trim()
        ? req.body.reason.trim()
        : 'Cancelled by staff';
    const defaultRestock = order.status !== 'delivery_failed';
    const restock = req.body?.restock !== undefined ? Boolean(req.body.restock) : defaultRestock;
    const issueRefund = req.body?.issueRefund !== false;
    const refundMode: RefundMode =
      req.body?.refundMode &&
      ['gateway', 'bank_transfer', 'store_credit', 'cash_at_store'].includes(req.body.refundMode)
        ? req.body.refundMode
        : 'gateway';

    if (
      issueRefund &&
      (order.payment.status === 'paid' || order.payment.status === 'partially_refunded')
    ) {
      const refResult = await RefundService.refundOrderPayment({
        orderId: String(order._id),
        mode: refundMode,
        reason,
        ...(typeof req.body?.reference === 'string' && req.body.reference.trim()
          ? { reference: req.body.reference.trim() }
          : {}),
        restock,
        cancelOrder: true,
        actor: {
          ...(req.user?.userId ? { id: req.user.userId } : {}),
          ...(req.user?.email ? { email: req.user.email } : {}),
          role: req.user?.role || 'employee',
        },
      });
      res.status(refResult.httpStatus).json({
        message: refResult.message,
        ...(refResult.code ? { code: refResult.code } : {}),
        ...(refResult.order ? { order: refResult.order } : {}),
        ...(refResult.refund ? { refund: refResult.refund } : {}),
        ...(refResult.creditNote ? { creditNote: refResult.creditNote } : {}),
      });
      return;
    }

    const updated = await OrderStatusService.transitionOrderStatus(
      String(order._id),
      'cancelled',
      {
        actor: {
          type: 'staff',
          ...(req.user?.userId ? { id: req.user.userId } : {}),
          ...(req.user?.email ? { email: req.user.email } : {}),
        },
        note: reason,
        restock,
      },
    );

    res.status(200).json({ order: updated });
  } catch (err) {
    if (err instanceof OrderStateError) {
      res.status(err.statusCode).json({ code: err.code, message: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : 'Failed to cancel order';
    res.status(500).json({ message });
  }
}

export async function markOrderPaidAtStore(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber });
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    if (order.payment.method !== 'pay_at_store') {
      res.status(400).json({ message: 'Only pay_at_store orders can be collected at counter' });
      return;
    }

    if (order.payment.status === 'paid') {
      res.status(200).json({ order: order.toObject() });
      return;
    }

    order.payment.status = 'paid';
    order.payment.paidAt = new Date();
    order.statusHistory.push({
      from: order.status,
      to: order.status,
      actorType: 'staff',
      ...(req.user?.userId ? { actorId: req.user.userId } : {}),
      ...(req.user?.email ? { actorEmail: req.user.email } : {}),
      note: 'Payment collected at store counter',
      createdAt: new Date(),
    });
    await order.save();

    res.status(200).json({ order: order.toObject() });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to mark order paid';
    res.status(500).json({ message });
  }
}
