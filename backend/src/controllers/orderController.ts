/**
 * @file orderController.ts
 * @description Storefront checkout & order lifecycle controller: live payment-config, checkout
 * quote with pickup branch availability, atomic order placement & stock reservation, server-side
 * Moyasar verification, payment retry, guest tracking, and ZATCA tax invoice retrieval.
 */

import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import StorefrontSettings from '../../models/storefront_settings.model.js';
import User from '../../models/user.model.js';
import CartModel from '../models/cart.model.ts';
import OrderModel from '../models/order.model.ts';
import WarehouseModel from '../models/warehouse.model.ts';
import type { ResolvedCartItemDto } from '../types/cart.ts';
import type {
  FulfillmentType,
  IOrder,
  OrderDeliveryAddress,
  OrderLineItem,
  OrderPickupBranchSnapshot,
  OrderPricingSnapshot,
} from '../types/order.ts';
import type { PaymentMethod, PaymentSettings } from '../types/payment.ts';
import { AddressLookupService } from '../services/address/AddressLookupService.ts';
import { isRoughlyInsideKsa } from '../services/address/MockAddressLookupAdapter.ts';
import {
  computeCartTotals,
  resolveCartItemsAndTotals,
  roundMoney,
} from '../services/cartPricingService.ts';
import { EmailService } from '../services/email/EmailService.ts';
import { ZatcaInvoiceService } from '../services/invoice/ZatcaInvoiceService.ts';
import { AccountClaimService } from '../services/order/accountClaimService.ts';
import { nextOrderNumber } from '../services/order/orderNumberService.ts';
import { OrderStatusService } from '../services/order/orderStatusService.ts';
import {
  StockReservationError,
  StockReservationService,
} from '../services/order/stockReservationService.ts';
import { PaymentService } from '../services/payment/PaymentService.ts';

const ORDER_TOKEN_SECRET =
  process.env.ORDER_TOKEN_SECRET || 'karizma_order_tracking_hmac_secret_2026';

const SettingsModel = StorefrontSettings as unknown as mongoose.Model<{
  shippingSettings?: {
    freeShippingEnabled?: boolean;
    freeShippingThreshold?: number;
    flatShippingFee?: number;
  };
  taxSettings?: {
    taxRatePercent?: number;
    priceIncludesVat?: boolean;
  };
  paymentSettings?: Partial<PaymentSettings>;
}> & {
  getOrCreateSingleton(): Promise<{
    shippingSettings?: {
      freeShippingEnabled?: boolean;
      freeShippingThreshold?: number;
      flatShippingFee?: number;
    };
    taxSettings?: {
      taxRatePercent?: number;
      priceIncludesVat?: boolean;
    };
    paymentSettings?: Partial<PaymentSettings>;
  }>;
};

interface UserAddressDoc {
  label?: string;
  shortCode?: string;
  city: string;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  notes?: string;
  location?: { lat: number; lng: number } | null;
  verification?: 'short_code' | 'search' | 'pin' | 'manual';
  needsReview?: boolean;
  isDefault?: boolean;
}

interface UserWithAddressesDoc {
  _id: mongoose.Types.ObjectId;
  addresses?: UserAddressDoc[];
  save(): Promise<unknown>;
}

const UserAddressModel = User as unknown as mongoose.Model<UserWithAddressesDoc>;

export function signOrderTrackingToken(orderNumber: string, email: string): string {
  const payload = `${orderNumber.trim().toUpperCase()}:${email.trim().toLowerCase()}`;
  return crypto.createHmac('sha256', ORDER_TOKEN_SECRET).update(payload).digest('hex');
}

export function verifyOrderTrackingToken(
  orderNumber: string,
  email: string,
  token: string,
): boolean {
  if (!token || typeof token !== 'string') return false;
  const expected = signOrderTrackingToken(orderNumber, email);
  const bufA = Buffer.from(token);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getAppBaseUrl(): string {
  return (process.env.PUBLIC_APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
}

function isStaffRole(req: Request): boolean {
  return Boolean(req.user && ['employee', 'manager', 'admin'].includes(req.user.role));
}

function isOrderAuthorized(req: Request, order: IOrder): boolean {
  if (isStaffRole(req)) return true;
  if (req.user?.userId && order.userId && String(order.userId) === req.user.userId) {
    return true;
  }
  if (req.guestId && order.guestId && order.guestId === req.guestId) {
    return true;
  }
  const bodyObj = req.body as Record<string, unknown> | undefined;
  const candidateToken =
    (typeof req.query.token === 'string' && req.query.token) ||
    (bodyObj && typeof bodyObj.trackingToken === 'string' && bodyObj.trackingToken) ||
    (typeof req.headers['x-order-token'] === 'string' && req.headers['x-order-token']) ||
    '';
  if (
    candidateToken &&
    verifyOrderTrackingToken(order.orderNumber, order.customer.email, candidateToken)
  ) {
    return true;
  }
  return false;
}

async function resolveCheckoutItems(
  req: Request,
  explicitItems?: Array<{ productId?: string; variantSku?: string; quantity?: number }>,
) {
  if (Array.isArray(explicitItems) && explicitItems.length > 0) {
    const rawInputs = explicitItems
      .filter((i) => i && i.productId && i.variantSku)
      .map((i) => ({
        product: String(i.productId),
        variantSku: String(i.variantSku),
        quantity: Math.max(1, Math.floor(Number(i.quantity) || 1)),
      }));
    return resolveCartItemsAndTotals(rawInputs);
  }

  const cartFilter = req.user?.userId
    ? { userId: req.user.userId }
    : req.guestId
      ? { guestId: req.guestId }
      : null;

  if (!cartFilter) {
    return resolveCartItemsAndTotals([]);
  }

  const cart = await CartModel.findOne(cartFilter).lean();
  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    return resolveCartItemsAndTotals([]);
  }

  return resolveCartItemsAndTotals(
    cart.items.map((item) => ({
      product: String(item.product),
      variantSku: item.variantSku,
      selectedSpecs: item.selectedSpecs || {},
      quantity: item.quantity,
      priceAtAddition: item.priceAtAddition,
    })),
  );
}

async function evaluatePickupBranches(resolvedItems: ResolvedCartItemDto[]) {
  const warehouses = await WarehouseModel.find({ isActive: true })
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  if (warehouses.length === 0) return [];

  const ProductModel = mongoose.models.Product as mongoose.Model<{
    _id: mongoose.Types.ObjectId;
    stock?: number;
    variants?: Array<{
      sku: string;
      warehouseStock?: Array<{
        warehouseId?: mongoose.Types.ObjectId | string;
        code?: string;
        quantity?: number;
      }>;
    }>;
  }>;

  const productIds = Array.from(
    new Set(
      resolvedItems
        .filter((i) => mongoose.Types.ObjectId.isValid(i.productId))
        .map((i) => i.productId),
    ),
  );
  const products =
    productIds.length > 0 ? await ProductModel.find({ _id: { $in: productIds } }).lean() : [];
  const productById = new Map(products.map((p) => [String(p._id), p]));

  return warehouses.map((wh) => {
    const whIdStr = String(wh._id);
    const whCodeLower = wh.code.toLowerCase();
    const missingItems: Array<{
      productId: string;
      variantSku: string;
      name: { ar: string; en: string };
      required: number;
      available: number;
    }> = [];

    for (const item of resolvedItems) {
      if (!item.isAvailable) {
        missingItems.push({
          productId: item.productId,
          variantSku: item.variantSku,
          name: item.name,
          required: item.quantity,
          available: 0,
        });
        continue;
      }

      const prod = productById.get(item.productId);
      let branchQty = 0;
      if (prod?.variants && prod.variants.length > 0) {
        const variant = prod.variants.find(
          (v) => v.sku.trim().toLowerCase() === item.variantSku.trim().toLowerCase(),
        );
        const wsEntry = variant?.warehouseStock?.find(
          (e) =>
            (e.warehouseId && String(e.warehouseId) === whIdStr) ||
            (!e.warehouseId && e.code && e.code.toLowerCase() === whCodeLower),
        );
        branchQty = Math.max(0, Math.floor(Number(wsEntry?.quantity) || 0));
      } else if (prod) {
        branchQty = Math.max(0, Math.floor(Number(prod.stock) || 0));
      }

      if (branchQty < item.quantity) {
        missingItems.push({
          productId: item.productId,
          variantSku: item.variantSku,
          name: item.name,
          required: item.quantity,
          available: branchQty,
        });
      }
    }

    return {
      _id: whIdStr,
      code: wh.code,
      name: wh.name,
      shortCode: wh.shortCode || '',
      city: wh.city,
      district: wh.district || '',
      street: wh.street || '',
      buildingNumber: wh.buildingNumber || '',
      postCode: wh.postCode || '',
      additionalNumber: wh.additionalNumber || '',
      workingNotes: wh.workingNotes || { ar: '', en: '' },
      location: wh.location || null,
      allItemsAvailable: resolvedItems.length > 0 && missingItems.length === 0,
      missingItems,
    };
  });
}

function validateAndNormalizeDeliveryAddress(raw: unknown): {
  ok: true;
  address: OrderDeliveryAddress;
} | {
  ok: false;
  message: string;
} {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, message: 'Delivery address is required' };
  }
  const obj = raw as Record<string, unknown>;
  const city = typeof obj.city === 'string' ? obj.city.trim() : '';
  const district = typeof obj.district === 'string' ? obj.district.trim() : '';
  const street = typeof obj.street === 'string' ? obj.street.trim() : '';
  const buildingNumber = typeof obj.buildingNumber === 'string' ? obj.buildingNumber.trim() : '';
  const postCode = typeof obj.postCode === 'string' ? obj.postCode.trim() : '';
  const additionalNumber =
    typeof obj.additionalNumber === 'string' ? obj.additionalNumber.trim() : '';
  const notes = typeof obj.notes === 'string' ? obj.notes.trim() : '';
  const rawShortCode = typeof obj.shortCode === 'string' ? obj.shortCode : '';
  const normalizedShortCode = rawShortCode.trim()
    ? AddressLookupService.validateShortCode(rawShortCode)
    : '';

  if (rawShortCode.trim() && !normalizedShortCode) {
    return {
      ok: false,
      message: 'National short address must be 4 letters followed by 4 digits (e.g. RRRD2929)',
    };
  }

  let location: { lat: number; lng: number } | null = null;
  if (obj.location && typeof obj.location === 'object') {
    const locObj = obj.location as { lat?: unknown; lng?: unknown };
    const lat = Number(locObj.lat);
    const lng = Number(locObj.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      if (!isRoughlyInsideKsa(lat, lng)) {
        return { ok: false, message: 'Delivery map pin must be inside Saudi Arabia' };
      }
      location = { lat, lng };
    }
  }

  if (!city) {
    return { ok: false, message: 'Delivery city is required' };
  }

  const verificationRaw = typeof obj.verification === 'string' ? obj.verification : 'manual';
  const verification: OrderDeliveryAddress['verification'] =
    verificationRaw === 'short_code' ||
    verificationRaw === 'search' ||
    verificationRaw === 'pin' ||
    verificationRaw === 'manual'
      ? verificationRaw
      : 'manual';

  const hasShortCode = Boolean(normalizedShortCode);
  const hasManualDetail = Boolean(street || district);
  if (!hasShortCode && !hasManualDetail && !location) {
    return {
      ok: false,
      message: 'Provide a National Address short code, map pin inside KSA, or street/district details',
    };
  }

  const needsReview =
    Boolean(obj.needsReview) ||
    verification === 'manual' ||
    (!hasShortCode && verification !== 'search' && verification !== 'pin');

  return {
    ok: true,
    address: {
      ...(normalizedShortCode ? { shortCode: normalizedShortCode } : {}),
      city,
      district,
      street,
      buildingNumber,
      postCode,
      additionalNumber,
      notes,
      location,
      verification,
      needsReview,
    },
  };
}

export async function getPaymentConfig(_req: Request, res: Response): Promise<void> {
  try {
    const settings = await SettingsModel.getOrCreateSingleton();
    const config = PaymentService.getPublicPaymentConfig(settings.paymentSettings);
    res.status(200).json(config);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load payment configuration';
    res.status(500).json({ message });
  }
}

export async function getCheckoutQuote(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as {
      fulfillmentType?: FulfillmentType;
      items?: Array<{ productId?: string; variantSku?: string; quantity?: number }>;
    };

    const fulfillmentType: FulfillmentType =
      body.fulfillmentType === 'pickup' ? 'pickup' : 'delivery';

    const [resolved, settingsDoc] = await Promise.all([
      resolveCheckoutItems(req, body.items),
      SettingsModel.getOrCreateSingleton(),
    ]);

    const totals = computeCartTotals(resolved.items, settingsDoc, { fulfillmentType });
    const pickupBranches = await evaluatePickupBranches(resolved.items);

    res.status(200).json({
      fulfillmentType,
      items: resolved.items,
      totals,
      warnings: resolved.warnings,
      pickupBranches,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to calculate checkout quote';
    res.status(500).json({ message });
  }
}

export async function createOrder(req: Request, res: Response): Promise<void> {
  try {
    const settingsDoc = await SettingsModel.getOrCreateSingleton();
    const paymentConfig = PaymentService.getPublicPaymentConfig(settingsDoc.paymentSettings);

    if (paymentConfig.maintenance.enabled) {
      res.status(503).json({
        code: 'MAINTENANCE_MODE',
        message:
          paymentConfig.maintenance.message.en ||
          'Checkout is temporarily paused for maintenance',
        messageAr: paymentConfig.maintenance.message.ar || '',
      });
      return;
    }

    const body = (req.body || {}) as {
      fulfillmentType?: FulfillmentType;
      paymentMethod?: PaymentMethod;
      customer?: { name?: unknown; email?: unknown; phone?: unknown };
      deliveryAddress?: unknown;
      pickupWarehouseId?: unknown;
      pickupBranchId?: unknown;
      saveAddressToProfile?: unknown;
      addressLabel?: unknown;
      items?: Array<{ productId?: string; variantSku?: string; quantity?: number }>;
    };

    const fulfillmentType: FulfillmentType =
      body.fulfillmentType === 'pickup'
        ? 'pickup'
        : body.fulfillmentType === 'delivery'
          ? 'delivery'
          : ('' as FulfillmentType);

    if (fulfillmentType !== 'delivery' && fulfillmentType !== 'pickup') {
      res.status(400).json({ message: 'Valid fulfillmentType (delivery or pickup) is required' });
      return;
    }

    const paymentMethod = body.paymentMethod;
    if (
      !paymentMethod ||
      !['card', 'applepay', 'stcpay', 'pay_at_store'].includes(paymentMethod)
    ) {
      res.status(400).json({ message: 'Valid paymentMethod is required' });
      return;
    }

    if (paymentMethod === 'pay_at_store' && fulfillmentType !== 'pickup') {
      res.status(400).json({
        code: 'PAY_AT_STORE_PICKUP_ONLY',
        message: 'Pay at Store is available only for Store Pickup orders',
      });
      return;
    }

    if (!paymentConfig.methods[paymentMethod]) {
      res.status(400).json({
        code: 'PAYMENT_METHOD_UNAVAILABLE',
        message: `Payment method "${paymentMethod}" is currently unavailable`,
      });
      return;
    }

    const customerName =
      typeof body.customer?.name === 'string' ? body.customer.name.trim() : '';
    const customerEmail =
      typeof body.customer?.email === 'string' ? body.customer.email.trim().toLowerCase() : '';
    const customerPhone =
      typeof body.customer?.phone === 'string' ? body.customer.phone.trim() : '';

    if (!customerName || !customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      res.status(400).json({ message: 'Customer name and valid email are required' });
      return;
    }
    if (!customerPhone || customerPhone.replace(/\D/g, '').length < 9) {
      res.status(400).json({ message: 'Valid customer phone number is required' });
      return;
    }

    let deliveryAddress: OrderDeliveryAddress | null = null;
    let pickupBranch: OrderPickupBranchSnapshot | null = null;
    let pickupWarehouseId: string | undefined;

    if (fulfillmentType === 'delivery') {
      const addrCheck = validateAndNormalizeDeliveryAddress(body.deliveryAddress);
      if (!addrCheck.ok) {
        res.status(400).json({ message: addrCheck.message });
        return;
      }
      deliveryAddress = addrCheck.address;
    } else {
      const rawWhId =
        typeof body.pickupWarehouseId === 'string' && body.pickupWarehouseId.trim()
          ? body.pickupWarehouseId.trim()
          : typeof body.pickupBranchId === 'string'
            ? body.pickupBranchId.trim()
            : '';
      if (!rawWhId || !mongoose.Types.ObjectId.isValid(rawWhId)) {
        res.status(400).json({ message: 'Valid pickup branch selection is required' });
        return;
      }
      const branch = await WarehouseModel.findOne({ _id: rawWhId, isActive: true }).lean();
      if (!branch) {
        res.status(400).json({ message: 'Selected store branch is unavailable' });
        return;
      }
      pickupWarehouseId = String(branch._id);
      pickupBranch = {
        warehouseId: pickupWarehouseId,
        code: branch.code,
        name: branch.name,
        ...(branch.shortCode ? { shortCode: branch.shortCode } : {}),
        city: branch.city,
        ...(branch.district ? { district: branch.district } : {}),
        ...(branch.street ? { street: branch.street } : {}),
        ...(branch.buildingNumber ? { buildingNumber: branch.buildingNumber } : {}),
        ...(branch.postCode ? { postCode: branch.postCode } : {}),
        ...(branch.additionalNumber ? { additionalNumber: branch.additionalNumber } : {}),
        ...(branch.workingNotes ? { workingNotes: branch.workingNotes } : {}),
        ...(branch.location ? { location: branch.location } : {}),
      };
    }

    const resolved = await resolveCheckoutItems(req, body.items);
    if (resolved.items.length === 0) {
      res.status(400).json({ code: 'EMPTY_CART', message: 'Cannot place an order with an empty cart' });
      return;
    }

    const unavailable = resolved.items.filter((i) => !i.isAvailable || i.quantity <= 0);
    if (unavailable.length > 0) {
      res.status(409).json({
        code: 'ITEMS_UNAVAILABLE',
        message: 'One or more items in your cart are out of stock or unavailable',
        warnings: resolved.warnings,
      });
      return;
    }

    const totals = computeCartTotals(resolved.items, settingsDoc, { fulfillmentType });
    const totalHalalas = Math.round(totals.total * 100);

    // Atomically reserve inventory across active warehouse(s)
    const reserved = await StockReservationService.reserveForOrder({
      fulfillmentType,
      ...(pickupWarehouseId ? { pickupWarehouseId } : {}),
      items: resolved.items.map((i) => ({
        productId: i.productId,
        variantSku: i.variantSku,
        quantity: i.quantity,
      })),
    });

    const allocByKey = new Map(
      reserved.map((r) => [`${r.productId}:${r.variantSku.toLowerCase()}`, r.allocations]),
    );

    const orderItems: OrderLineItem[] = resolved.items.map((item) => ({
      productId: item.productId,
      slug: item.slug,
      name: item.name,
      brandName: item.brandName,
      image: item.image,
      variantSku: item.variantSku,
      selectedSpecs: item.selectedSpecs,
      selectedSpecDisplays: item.selectedSpecDisplays,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineSubtotal: item.lineSubtotal,
      allocations: allocByKey.get(`${item.productId}:${item.variantSku.toLowerCase()}`) || [],
    }));

    const pricingSnapshot: OrderPricingSnapshot = {
      currency: 'SAR',
      itemsSubtotal: totals.itemsSubtotal,
      shippingFee: totals.shippingFee,
      discountAmount: 0,
      taxRatePercent: totals.taxRatePercent,
      priceIncludesVat: totals.priceIncludesVat,
      vatAmount: totals.vatAmount,
      subtotalExclVat: totals.subtotalExclVat,
      total: totals.total,
      totalHalalas,
    };

    const orderNumber = await nextOrderNumber();
    const orderObjectId = new mongoose.Types.ObjectId();

    // Save address to authenticated user's profile if requested
    if (req.user?.userId && body.saveAddressToProfile && deliveryAddress) {
      try {
        const userDoc = await UserAddressModel.findById(req.user.userId);
        if (userDoc) {
          const list = Array.isArray(userDoc.addresses) ? userDoc.addresses : [];
          const label =
            typeof body.addressLabel === 'string' && body.addressLabel.trim()
              ? body.addressLabel.trim()
              : deliveryAddress.city;
          const dup = deliveryAddress.shortCode
            ? list.find((a) => a.shortCode === deliveryAddress!.shortCode)
            : null;
          if (!dup) {
            list.push({
              label,
              shortCode: deliveryAddress.shortCode || '',
              city: deliveryAddress.city,
              district: deliveryAddress.district,
              street: deliveryAddress.street,
              buildingNumber: deliveryAddress.buildingNumber || '',
              postCode: deliveryAddress.postCode || '',
              additionalNumber: deliveryAddress.additionalNumber || '',
              notes: deliveryAddress.notes || '',
              location: deliveryAddress.location || null,
              verification: deliveryAddress.verification,
              needsReview: deliveryAddress.needsReview,
              isDefault: list.length === 0,
            });
            userDoc.addresses = list;
            await userDoc.save();
          }
        }
      } catch {
        // Never fail checkout if optional profile address save fails
      }
    }

    const trackingToken = signOrderTrackingToken(orderNumber, customerEmail);
    const pickupLocCode =
      orderItems[0]?.allocations[0]?.otoPickupLocationCode ||
      orderItems[0]?.allocations[0]?.warehouseCode ||
      '';

    // Branch A: Pay at Store (immediate confirmation, pay_on_collection)
    if (paymentMethod === 'pay_at_store') {
      const paymentProvider = PaymentService.forMethod('pay_at_store');
      const payInit = await paymentProvider.createPayment({
        orderId: String(orderObjectId),
        orderNumber,
        method: 'pay_at_store',
        amountHalalas: totalHalalas,
        currency: 'SAR',
        description: `Karizma Order ${orderNumber}`,
        callbackUrl: `${getAppBaseUrl()}/checkout/success?order=${orderNumber}`,
        customerEmail,
      });

      const guestRes = !req.user?.userId
        ? await AccountClaimService.resolveGuestCustomer({
            name: customerName,
            email: customerEmail,
            phone: customerPhone,
          })
        : null;

      const resolvedUserId = req.user?.userId || guestRes?.userId || null;
      const invoice = await ZatcaInvoiceService.buildInvoiceSnapshot(pricingSnapshot);

      const createdOrder = await OrderModel.create({
        _id: orderObjectId,
        orderNumber,
        userId: resolvedUserId ? new mongoose.Types.ObjectId(resolvedUserId) : null,
        guestId: req.guestId || null,
        customer: { name: customerName, email: customerEmail, phone: customerPhone },
        fulfillmentType,
        deliveryAddress: null,
        pickupBranch,
        items: orderItems,
        pricing: pricingSnapshot,
        status: 'confirmed',
        needsReview: false,
        reviewReason: '',
        stockReserved: true,
        stockReleased: false,
        reservationExpiresAt: null,
        payment: {
          provider: payInit.provider,
          method: 'pay_at_store',
          status: 'pay_on_collection',
          ...(payInit.transactionId ? { transactionId: payInit.transactionId } : {}),
          refundedAmount: 0,
          refundedHalalas: 0,
          webhookEventsProcessed: [],
        },
        shipping: {
          provider: 'pickup',
          ...(pickupLocCode ? { pickupLocationCode: pickupLocCode } : {}),
        },
        invoice,
        creditNotes: [],
        refunds: [],
        statusHistory: [
          {
            to: 'confirmed',
            actorType: 'customer',
            ...(req.user?.userId ? { actorId: req.user.userId } : {}),
            actorEmail: customerEmail,
            note: 'Store pickup order confirmed (pay at store)',
            createdAt: new Date(),
          },
        ],
      });

      if (req.user?.userId) {
        await CartModel.updateOne({ userId: req.user.userId }, { $set: { items: [] } });
      }
      if (req.guestId) {
        await CartModel.updateOne({ guestId: req.guestId }, { $set: { items: [] } });
      }

      const plainOrder = createdOrder.toObject();
      await EmailService.queueOrderConfirmation(plainOrder, {
        ...(guestRes?.claimUrl ? { claimUrl: guestRes.claimUrl } : {}),
        trackingLink: `${getAppBaseUrl()}/orders/${encodeURIComponent(orderNumber)}?token=${trackingToken}`,
      });

      res.status(201).json({
        order: plainOrder,
        trackingToken,
        ...(guestRes?.claimToken ? { claimToken: guestRes.claimToken } : {}),
        ...(guestRes?.claimUrl ? { claimUrl: guestRes.claimUrl } : {}),
      });
      return;
    }

    // Branch B: Online payment via Moyasar / Mock (30-min reservation + Payment Intent)
    const reservationMinutes = Math.max(
      1,
      Number(process.env.PAYMENT_RESERVATION_MINUTES || 30) || 30,
    );
    const reservationExpiresAt = new Date(Date.now() + reservationMinutes * 60 * 1000);
    const paymentProvider = PaymentService.forMethod(paymentMethod);

    let payInit;
    try {
      payInit = await paymentProvider.createPayment({
        orderId: String(orderObjectId),
        orderNumber,
        method: paymentMethod,
        amountHalalas: totalHalalas,
        currency: 'SAR',
        description: `Karizma Order ${orderNumber}`,
        callbackUrl: `${getAppBaseUrl()}/checkout/callback?order=${encodeURIComponent(orderNumber)}`,
        customerEmail,
        metadata: {
          order_number: orderNumber,
          order_id: String(orderObjectId),
        },
      });
    } catch (payErr) {
      // Roll back reserved stock immediately if payment intent creation fails
      await OrderModel.create({
        _id: orderObjectId,
        orderNumber,
        userId: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : null,
        guestId: req.guestId || null,
        customer: { name: customerName, email: customerEmail, phone: customerPhone },
        fulfillmentType,
        deliveryAddress,
        pickupBranch,
        items: orderItems,
        pricing: pricingSnapshot,
        status: 'cancelled',
        needsReview: false,
        stockReserved: true,
        stockReleased: false,
        payment: {
          provider: paymentProvider.id,
          method: paymentMethod,
          status: 'failed',
          refundedAmount: 0,
          refundedHalalas: 0,
          webhookEventsProcessed: [],
        },
        shipping: {
          provider: fulfillmentType === 'pickup' ? 'pickup' : 'manual',
        },
        creditNotes: [],
        refunds: [],
        statusHistory: [
          {
            to: 'cancelled',
            actorType: 'system',
            note: 'Cancelled immediately after gateway payment intent initialization failure',
            createdAt: new Date(),
          },
        ],
      });
      await StockReservationService.releaseOrderStock(String(orderObjectId));
      const msg =
        payErr instanceof Error ? payErr.message : 'Failed to initialize payment gateway';
      res.status(502).json({ code: 'PAYMENT_INIT_FAILED', message: msg });
      return;
    }

    const createdPending = await OrderModel.create({
      _id: orderObjectId,
      orderNumber,
      userId: req.user?.userId ? new mongoose.Types.ObjectId(req.user.userId) : null,
      guestId: req.guestId || null,
      customer: { name: customerName, email: customerEmail, phone: customerPhone },
      fulfillmentType,
      deliveryAddress,
      pickupBranch,
      items: orderItems,
      pricing: pricingSnapshot,
      status: 'pending_payment',
      needsReview: Boolean(deliveryAddress?.needsReview),
      reviewReason: deliveryAddress?.needsReview ? 'Manual delivery address needs verification' : '',
      stockReserved: true,
      stockReleased: false,
      reservationExpiresAt,
      payment: {
        provider: payInit.provider,
        method: paymentMethod,
        status: 'pending',
        ...(payInit.intentId ? { intentId: payInit.intentId } : {}),
        ...(payInit.transactionId ? { transactionId: payInit.transactionId } : {}),
        refundedAmount: 0,
        refundedHalalas: 0,
        webhookEventsProcessed: [],
      },
      shipping: {
        provider: fulfillmentType === 'pickup' ? 'pickup' : 'manual',
        ...(pickupLocCode ? { pickupLocationCode: pickupLocCode } : {}),
      },
      invoice: null,
      creditNotes: [],
      refunds: [],
      statusHistory: [
        {
          to: 'pending_payment',
          actorType: 'customer',
          ...(req.user?.userId ? { actorId: req.user.userId } : {}),
          actorEmail: customerEmail,
          note: 'Order placed awaiting online payment confirmation',
          createdAt: new Date(),
        },
      ],
    });

    res.status(201).json({
      order: createdPending.toObject(),
      trackingToken,
      paymentIntent: {
        id: payInit.intentId || '',
        clientSecret: payInit.clientSecret || '',
        expiresAt: payInit.expiresAt || reservationExpiresAt,
      },
    });
  } catch (err) {
    if (err instanceof StockReservationError) {
      res.status(err.statusCode).json({ code: err.code, message: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : 'Failed to create order';
    res.status(500).json({ message });
  }
}

export async function verifyOrderPayment(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const transactionId = String(
      req.body?.transactionId || req.body?.id || req.query?.id || '',
    ).trim();

    if (!orderNumber || !transactionId) {
      res.status(400).json({ message: 'orderNumber and transactionId are required' });
      return;
    }

    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    // If order is already confirmed and paid, return idempotently
    if (order.status !== 'pending_payment' && order.status !== 'cancelled' && order.payment.status === 'paid') {
      const authorized = isOrderAuthorized(req, order);
      res.status(200).json({
        verified: true,
        alreadyConfirmed: true,
        orderNumber: order.orderNumber,
        ...(authorized
          ? {
              order,
              trackingToken: signOrderTrackingToken(order.orderNumber, order.customer.email),
            }
          : {}),
      });
      return;
    }

    const provider = PaymentService.forProvider(order.payment.provider);
    const verification = await provider.verifyPayment(transactionId, {
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      expectedAmountHalalas: order.pricing.totalHalalas,
      currency: 'SAR',
      ...(order.payment.intentId ? { intentId: order.payment.intentId } : {}),
    });

    if (!verification.verified) {
      if (order.status === 'pending_payment') {
        await OrderModel.updateOne(
          { _id: order._id, status: 'pending_payment' },
          {
            $set: {
              'payment.status': 'failed',
              'payment.transactionId': transactionId,
            },
            $push: {
              statusHistory: {
                from: 'pending_payment',
                to: 'pending_payment',
                actorType: 'customer',
                note: `Payment verification failed: ${verification.failureReason || verification.status}`,
                createdAt: new Date(),
              },
            },
          },
        );
      }

      const canRetry =
        order.status === 'pending_payment' &&
        Boolean(order.reservationExpiresAt && new Date(order.reservationExpiresAt) > new Date());

      res.status(402).json({
        verified: false,
        orderNumber: order.orderNumber,
        status: verification.status,
        reason: verification.failureReason || 'Payment was declined or mismatched',
        canRetry,
        reservationExpiresAt: order.reservationExpiresAt || null,
      });
      return;
    }

    const confirmed = await OrderStatusService.confirmPaidOrderAtomically({
      orderId: String(order._id),
      verification,
      source: 'callback',
    });

    const authorized = isOrderAuthorized(req, confirmed.order);
    res.status(200).json({
      verified: true,
      alreadyConfirmed: confirmed.alreadyConfirmed,
      orderNumber: confirmed.order.orderNumber,
      ...(authorized
        ? {
            order: confirmed.order,
            trackingToken: signOrderTrackingToken(
              confirmed.order.orderNumber,
              confirmed.order.customer.email,
            ),
            ...(confirmed.claimToken ? { claimToken: confirmed.claimToken } : {}),
            ...(confirmed.claimUrl ? { claimUrl: confirmed.claimUrl } : {}),
          }
        : {}),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Payment verification failed';
    res.status(500).json({ message });
  }
}

export async function retryOrderPayment(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber });
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    if (!isOrderAuthorized(req, order.toObject())) {
      res.status(403).json({ message: 'Not authorized to retry payment for this order' });
      return;
    }

    if (order.status !== 'pending_payment') {
      res.status(400).json({ message: `Order cannot be retried in status "${order.status}"` });
      return;
    }

    if (!order.reservationExpiresAt || new Date(order.reservationExpiresAt) <= new Date()) {
      res.status(410).json({
        code: 'RESERVATION_EXPIRED',
        message: 'Checkout stock reservation has expired; please place a new order',
      });
      return;
    }

    const settingsDoc = await SettingsModel.getOrCreateSingleton();
    const paymentConfig = PaymentService.getPublicPaymentConfig(settingsDoc.paymentSettings);
    const requestedMethod = (req.body?.paymentMethod || order.payment.method) as PaymentMethod;

    if (
      !['card', 'applepay', 'stcpay'].includes(requestedMethod) ||
      !paymentConfig.methods[requestedMethod]
    ) {
      res.status(400).json({ message: `Payment method "${requestedMethod}" is unavailable` });
      return;
    }

    const provider = PaymentService.forMethod(requestedMethod);
    const payInit = await provider.createPayment({
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      method: requestedMethod,
      amountHalalas: roundMoney(order.pricing.total) * 100 === order.pricing.totalHalalas
        ? order.pricing.totalHalalas
        : Math.round(order.pricing.total * 100),
      currency: 'SAR',
      description: `Karizma Order ${order.orderNumber}`,
      callbackUrl: `${getAppBaseUrl()}/checkout/callback?order=${encodeURIComponent(order.orderNumber)}`,
      customerEmail: order.customer.email,
      metadata: {
        order_number: order.orderNumber,
        order_id: String(order._id),
      },
    });

    order.payment.provider = payInit.provider;
    order.payment.method = requestedMethod;
    order.payment.status = 'pending';
    if (payInit.intentId) order.payment.intentId = payInit.intentId;
    await order.save();

    res.status(200).json({
      order: order.toObject(),
      paymentIntent: {
        id: payInit.intentId || '',
        clientSecret: payInit.clientSecret || '',
        expiresAt: payInit.expiresAt || order.reservationExpiresAt,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to initialize retry payment';
    res.status(500).json({ message });
  }
}

export async function getMyOrders(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user?.userId) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const orders = await OrderModel.find({
      userId: req.user.userId,
      status: { $ne: 'pending_payment' },
    })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({ orders });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load orders';
    res.status(500).json({ message });
  }
}

export async function trackOrderLookup(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.query.order || '').trim().toUpperCase();
    const email = String(req.query.email || '').trim().toLowerCase();

    if (!orderNumber || !email) {
      res.status(400).json({ message: 'Order number and customer email are required' });
      return;
    }

    const order = await OrderModel.findOne({
      orderNumber,
      'customer.email': email,
    }).lean();

    if (!order) {
      res.status(404).json({ message: 'Order not found for this email address' });
      return;
    }

    const trackingToken = signOrderTrackingToken(order.orderNumber, order.customer.email);
    res.status(200).json({ order, trackingToken });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Order tracking lookup failed';
    res.status(500).json({ message });
  }
}

export async function getOrderDetail(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    if (!isOrderAuthorized(req, order)) {
      res.status(403).json({ message: 'Not authorized to view this order' });
      return;
    }

    res.status(200).json({
      order,
      trackingToken: signOrderTrackingToken(order.orderNumber, order.customer.email),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch order details';
    res.status(500).json({ message });
  }
}

export async function getOrderInvoice(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    if (!isOrderAuthorized(req, order)) {
      res.status(403).json({ message: 'Not authorized to access this invoice' });
      return;
    }

    if (!order.invoice) {
      res.status(400).json({ message: 'Tax invoice is not yet available for this order' });
      return;
    }

    res.status(200).json({
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      customer: order.customer,
      fulfillmentType: order.fulfillmentType,
      deliveryAddress: order.deliveryAddress,
      pickupBranch: order.pickupBranch,
      items: order.items,
      pricing: order.pricing,
      payment: {
        method: order.payment.method,
        status: order.payment.status,
        paidAt: order.payment.paidAt,
      },
      invoice: order.invoice,
      creditNotes: order.creditNotes || [],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch tax invoice';
    res.status(500).json({ message });
  }
}
