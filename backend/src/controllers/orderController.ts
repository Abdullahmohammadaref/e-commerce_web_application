/**
 * @file orderController.ts
 * @description Storefront order endpoints (spec §2.2): checkout quote re-priced from the server cart,
 * idempotent order creation with atomic stock reservation and payment initialisation, payment
 * verification after the 3-D Secure redirect, payment config, token tracking, the customer's orders,
 * and the printable invoice. Also exports the order DTO mappers shared with the admin controller.
 */

import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import OrderModel, { type OrderDoc, type OrderDocument, type OrderItemSubdoc } from '../models/order.model.ts';
import CartModel, { type CartItemSubdoc } from '../models/cart.model.ts';
import {
  computeOrderPricing,
  computeVatOn,
  loadStoreSettings,
  normalizeTaxSettings,
  resolveCartItemsAndTotals,
  roundMoney,
  type RawSettingsDoc,
} from '../services/cartPricingService.ts';
import {
  computePickupAvailability,
  loadActiveWarehouses,
  loadProductsForLines,
  planAllocations,
  releasePlannedLines,
  reserveStock,
  type ReservationLineInput,
} from '../services/order/stockReservationService.ts';
import { resolveCheckoutCustomer } from '../services/order/accountClaimService.ts';
import {
  createTrackingKey,
  deriveTrackingToken,
  nextOrderNumber,
  trackingTokenHash,
  verifyTrackingToken,
} from '../services/order/orderNumberService.ts';
import {
  OrderActionError,
  confirmOrderPayment,
  finalizeConfirmation,
  isStaffRole,
  publicAppUrl,
  recordPaymentFailure,
  refundOrphanPayment,
  trackingTokenForOrder,
} from '../services/order/orderStatusService.ts';
import { PaymentService, PaymentConfigurationError } from '../services/payment/PaymentService.ts';
import { paymentDescriptionFor } from '../services/payment/PaymentProvider.ts';
import { isValidShortCode, normalizeShortCode } from '../services/address/AddressLookupService.ts';
import { normalizeBilingual } from '../services/cartPricingService.ts';
import type {
  CreateOrderRequestDto,
  CreateOrderResponseDto,
  FulfillmentType,
  InvoiceResponseDto,
  OrderAddress,
  OrderDetailDto,
  OrderItemDto,
  OrderSummaryDto,
  PaymentConfigDto,
  QuoteItemDto,
  QuoteRequestDto,
  QuoteResponseDto,
  TrackedOrderDto,
  VerifyPaymentResponseDto,
} from '../types/order.ts';
import type { PaymentMethod, PaymentVerificationResult } from '../types/payment.ts';

// ---------------------------------------------------------------------------
// Shared helpers & DTO mappers
// ---------------------------------------------------------------------------

type OrderLike = OrderDoc & { _id: mongoose.Types.ObjectId };

function sendError(res: Response, error: unknown, fallback: string): void {
  if (error instanceof OrderActionError) {
    res.status(error.httpStatus).json({ code: error.code, message: error.message });
    return;
  }
  if (error instanceof PaymentConfigurationError) {
    res.status(500).json({ code: 'PAYMENT_CONFIGURATION', message: error.message });
    return;
  }
  const message = error instanceof Error ? error.message : fallback;
  console.error(`[orders] ${fallback}:`, message);
  res.status(500).json({ message: fallback });
}

export { sendError as sendOrderError };

function iso(date: Date | null | undefined): string | null {
  return date ? new Date(date).toISOString() : null;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return '••••';
  return `${'•'.repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

function itemDto(item: OrderItemSubdoc): OrderItemDto {
  return {
    productId: String(item.product),
    slug: item.slug,
    name: { ar: item.name.ar, en: item.name.en },
    image: item.image,
    variantSku: item.variantSku,
    selectedSpecs: { ...(item.selectedSpecs || {}) },
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    lineTotal: item.lineTotal,
    lineVat: item.lineVat,
  };
}

function pricingDto(order: OrderLike) {
  const p = order.pricing;
  return {
    itemsSubtotal: p.itemsSubtotal,
    shippingFee: p.shippingFee,
    taxRatePercent: p.taxRatePercent,
    priceIncludesVat: p.priceIncludesVat,
    vatAmount: p.vatAmount,
    subtotalExclVat: p.subtotalExclVat,
    total: p.total,
    totalHalalas: p.totalHalalas,
  };
}

export function toTrackedOrderDto(order: OrderLike): TrackedOrderDto {
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    createdAt: new Date(order.createdAt).toISOString(),
    fulfillmentType: order.fulfillment.type,
    branchName: { ar: order.fulfillment.branchName?.ar ?? '', en: order.fulfillment.branchName?.en ?? '' },
    customerName: order.customer.name.split(/\s+/)[0] ?? '',
    phoneMasked: maskPhone(order.customer.phone),
    city: order.address ? { ar: order.address.city.ar, en: order.address.city.en } : { ar: '', en: '' },
    district: order.address?.district ?? '',
    items: order.items.map(itemDto),
    pricing: pricingDto(order),
    payment: { method: order.payment.method, status: order.payment.status },
    timeline: order.statusHistory.map((h) => ({ status: h.status, at: new Date(h.at).toISOString(), note: h.note })),
    shipping: {
      carrier: order.shipping?.carrier ?? '',
      trackingNumber: order.shipping?.trackingNumber ?? '',
      trackingUrl: order.shipping?.trackingUrl ?? '',
      dispatchedAt: iso(order.shipping?.dispatchedAt),
      deliveredAt: iso(order.shipping?.deliveredAt),
    },
    invoice: {
      available: Boolean(order.invoice),
      number: order.invoice?.number ?? '',
      creditNoteNumber: order.creditNote?.number ?? '',
    },
    cancelReason: order.cancelReason ?? null,
  };
}

function addressDto(order: OrderLike): OrderAddress | null {
  const a = order.address;
  if (!a) return null;
  return {
    shortCode: a.shortCode,
    city: { ar: a.city.ar, en: a.city.en },
    district: a.district,
    street: a.street,
    buildingNumber: a.buildingNumber,
    postCode: a.postCode,
    additionalNumber: a.additionalNumber,
    notes: a.notes,
    location: a.location ? { lat: a.location.lat, lng: a.location.lng } : null,
  };
}

export function toOrderDetailDto(order: OrderLike): OrderDetailDto {
  return {
    ...toTrackedOrderDto(order),
    customerName: order.customer.name,
    customer: { name: order.customer.name, email: order.customer.email, phone: order.customer.phone },
    address: addressDto(order),
    reservationExpiresAt: iso(order.reservationExpiresAt),
  };
}

export function toOrderSummaryDto(order: OrderLike): OrderSummaryDto {
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    fulfillmentType: order.fulfillment.type,
    paymentMethod: order.payment.method,
    paymentStatus: order.payment.status,
    total: order.pricing.total,
    itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
    customerName: order.customer.name,
    createdAt: new Date(order.createdAt).toISOString(),
  };
}

function ownsOrder(req: Request, order: Pick<OrderDoc, 'user' | 'guestId'>): boolean {
  if (req.user?.userId && String(order.user) === req.user.userId) return true;
  return Boolean(order.guestId && req.guestId && order.guestId === req.guestId);
}

function reservationActive(order: Pick<OrderDoc, 'status' | 'reservationExpiresAt'>): boolean {
  return (
    order.status === 'pending_payment' &&
    order.reservationExpiresAt !== null &&
    new Date(order.reservationExpiresAt).getTime() > Date.now()
  );
}

function reservationMinutes(): number {
  const minutes = Number(process.env.PAYMENT_RESERVATION_MINUTES || 30);
  return Number.isFinite(minutes) && minutes >= 1 && minutes <= 24 * 60 ? minutes : 30;
}

function callbackUrlFor(orderNumber: string): string {
  return `${publicAppUrl()}/checkout/callback?order=${encodeURIComponent(orderNumber)}`;
}

async function findServerCart(req: Request) {
  const userId = req.user?.userId;
  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    return CartModel.findOne({ userId: new mongoose.Types.ObjectId(userId) });
  }
  return req.guestId ? CartModel.findOne({ guestId: req.guestId, userId: null }) : null;
}

// ---------------------------------------------------------------------------
// Quote
// ---------------------------------------------------------------------------

interface QuoteContext {
  quote: QuoteResponseDto;
  lines: ReservationLineInput[];
  settings: RawSettingsDoc;
  payable: Array<{
    productId: string;
    slug: string;
    name: { ar: string; en: string };
    image: string;
    variantSku: string;
    selectedSpecs: Record<string, string | number | boolean>;
    quantity: number;
    unitPrice: number;
    lineSubtotal: number;
  }>;
}

function parseFulfillmentType(raw: unknown): FulfillmentType {
  return raw === 'pickup' ? 'pickup' : 'delivery';
}

async function buildQuote(
  cartItems: CartItemSubdoc[],
  fulfillmentType: FulfillmentType,
  shownTotal: number | undefined,
): Promise<QuoteContext> {
  const [resolved, settings] = await Promise.all([resolveCartItemsAndTotals(cartItems), loadStoreSettings()]);
  const payable = resolved.items.filter((i) => i.isAvailable && i.quantity > 0);
  const itemsSubtotal = roundMoney(payable.reduce((sum, i) => sum + i.lineSubtotal, 0));
  const pricing = computeOrderPricing(itemsSubtotal, fulfillmentType, settings);

  const priceAtAddition = new Map(
    cartItems.map((c) => [`${String(c.product)}|${c.variantSku.toLowerCase()}`, Number(c.priceAtAddition)]),
  );
  const items: QuoteItemDto[] = resolved.items.map((i) => {
    const before = priceAtAddition.get(`${i.productId}|${i.variantSku.toLowerCase()}`);
    return {
      productId: i.productId,
      slug: i.slug,
      name: i.name,
      image: i.image,
      variantSku: i.variantSku,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      lineTotal: i.lineSubtotal,
      isAvailable: i.isAvailable,
      priceChanged: i.isAvailable && before !== undefined && roundMoney(before) !== i.unitPrice,
    };
  });

  const lines: ReservationLineInput[] = payable.map((i) => ({
    productId: i.productId,
    variantSku: i.variantSku,
    quantity: i.quantity,
  }));
  const [products, warehouses] = await Promise.all([loadProductsForLines(lines), loadActiveWarehouses()]);
  const shownMismatch =
    shownTotal !== undefined && Number.isFinite(shownTotal) && Math.abs(shownTotal - pricing.total) > 0.009;

  const shipping = settings.shippingSettings || {};
  return {
    quote: {
      items,
      pricing,
      fulfillmentType,
      freeShippingEnabled: shipping.freeShippingEnabled !== false,
      freeShippingThreshold: Math.max(0, Number(shipping.freeShippingThreshold ?? 500) || 0),
      priceChanged: shownMismatch || items.some((i) => i.priceChanged),
      cartChanged: resolved.items.some((i) => !i.isAvailable || i.clamped),
      warnings: resolved.warnings,
      pickupBranches: computePickupAvailability(lines, products, warehouses),
    },
    lines,
    settings,
    payable: payable.map((i) => ({
      productId: i.productId,
      slug: i.slug,
      name: i.name,
      image: i.image,
      variantSku: i.variantSku,
      selectedSpecs: i.selectedSpecs,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      lineSubtotal: i.lineSubtotal,
    })),
  };
}

/**
 * POST /api/orders/quote
 */
export async function quote(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as QuoteRequestDto;
    const cart = await findServerCart(req);
    const ctx = await buildQuote(
      cart?.items ?? [],
      parseFulfillmentType(body.fulfillmentType),
      typeof body.shownTotal === 'number' ? body.shownTotal : undefined,
    );
    res.status(200).json(ctx.quote);
  } catch (error) {
    sendError(res, error, 'Failed to price the checkout');
  }
}

// ---------------------------------------------------------------------------
// Create order
// ---------------------------------------------------------------------------

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Accepts 05XXXXXXXX, 5XXXXXXXX, 9665XXXXXXXX, +9665XXXXXXXX, 009665XXXXXXXX → +9665XXXXXXXX. */
export function normalizeSaudiMobile(raw: string): string | null {
  let digits = raw.replace(/[\s()-]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (!/^\d+$/.test(digits)) return null;
  if (digits.startsWith('966')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  return /^5\d{8}$/.test(digits) ? `+966${digits}` : null;
}

function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

interface ValidatedOrderInput {
  checkoutAttemptId: string;
  customer: { name: string; email: string; phone: string };
  fulfillmentType: FulfillmentType;
  pickupWarehouseId: string | null;
  address: OrderAddress | null;
  paymentMethod: PaymentMethod;
  expectedTotal: number | undefined;
  locale: 'ar' | 'en';
}

function validateOrderInput(body: CreateOrderRequestDto): { ok: true; value: ValidatedOrderInput } | { ok: false; field: string; message: string } {
  const checkoutAttemptId = cleanText(body.checkoutAttemptId, 64);
  if (!UUID_PATTERN.test(checkoutAttemptId)) return { ok: false, field: 'checkoutAttemptId', message: 'A checkout attempt id (UUID) is required' };

  const name = cleanText(body.customer?.name, 100);
  if (name.length < 2) return { ok: false, field: 'customer.name', message: 'Full name is required' };
  const email = cleanText(body.customer?.email, 254).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) return { ok: false, field: 'customer.email', message: 'A valid email is required' };
  const phone = normalizeSaudiMobile(cleanText(body.customer?.phone, 30));
  if (!phone) return { ok: false, field: 'customer.phone', message: 'A Saudi mobile number (05XXXXXXXX) is required' };

  const fulfillmentType = body.fulfillmentType === 'pickup' ? 'pickup' : body.fulfillmentType === 'delivery' ? 'delivery' : null;
  if (!fulfillmentType) return { ok: false, field: 'fulfillmentType', message: 'Choose delivery or store pickup' };

  const paymentMethod: PaymentMethod | null =
    body.paymentMethod === 'card' || body.paymentMethod === 'applepay' || body.paymentMethod === 'pay_at_store'
      ? body.paymentMethod
      : null;
  if (!paymentMethod) return { ok: false, field: 'paymentMethod', message: 'Choose a payment method' };
  if (paymentMethod === 'pay_at_store' && fulfillmentType !== 'pickup') {
    return { ok: false, field: 'paymentMethod', message: 'Pay at the store is only available for store pickup' };
  }

  let pickupWarehouseId: string | null = null;
  let address: OrderAddress | null = null;
  if (fulfillmentType === 'pickup') {
    pickupWarehouseId = cleanText(body.pickupWarehouseId, 64);
    if (!mongoose.Types.ObjectId.isValid(pickupWarehouseId)) {
      return { ok: false, field: 'pickupWarehouseId', message: 'Choose a branch for pickup' };
    }
  } else {
    const a = body.address || {};
    const shortCode = normalizeShortCode(cleanText(a.shortCode, 20));
    if (!isValidShortCode(shortCode)) {
      return { ok: false, field: 'address.shortCode', message: 'Short address must be 4 letters and 4 digits, e.g. RRRD2929' };
    }
    const cityAr = cleanText(a.city?.ar, 80);
    const cityEn = cleanText(a.city?.en, 80);
    if (!cityAr && !cityEn) return { ok: false, field: 'address.city', message: 'City is required' };
    const district = cleanText(a.district, 120);
    if (!district) return { ok: false, field: 'address.district', message: 'District is required' };
    const street = cleanText(a.street, 160);
    if (!street) return { ok: false, field: 'address.street', message: 'Street is required' };
    const lat = Number(a.location?.lat);
    const lng = Number(a.location?.lng);
    const hasLocation =
      a.location !== null && a.location !== undefined && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    address = {
      shortCode,
      city: { ar: cityAr || cityEn, en: cityEn || cityAr },
      district,
      street,
      buildingNumber: cleanText(a.buildingNumber, 10),
      postCode: cleanText(a.postCode, 10),
      additionalNumber: cleanText(a.additionalNumber, 10),
      notes: cleanText(a.notes, 300),
      location: hasLocation ? { lat, lng } : null,
    };
  }

  const expectedTotal = typeof body.expectedTotal === 'number' && Number.isFinite(body.expectedTotal) ? body.expectedTotal : undefined;
  return {
    ok: true,
    value: {
      checkoutAttemptId,
      customer: { name, email, phone },
      fulfillmentType,
      pickupWarehouseId,
      address,
      paymentMethod,
      expectedTotal,
      locale: body.locale === 'en' ? 'en' : 'ar',
    },
  };
}

function methodEnabled(method: PaymentMethod, settings: RawSettingsDoc): boolean {
  const p = settings.paymentSettings || {};
  if (method === 'card') return p.cardEnabled !== false;
  if (method === 'applepay') return p.applePayEnabled === true;
  return p.payAtStoreEnabled !== false;
}

async function startPayment(order: OrderDocument): Promise<CreateOrderResponseDto['payment']> {
  const provider = PaymentService.forProvider(order.payment.provider);
  const init = await provider.createPayment({
    orderNumber: order.orderNumber,
    method: order.payment.method,
    amountHalalas: order.pricing.totalHalalas,
    currency: 'SAR',
    description: paymentDescriptionFor(order.orderNumber),
    callbackUrl: callbackUrlFor(order.orderNumber),
  });
  if (init.intentId) {
    await OrderModel.updateOne(
      { _id: order._id },
      { $push: { 'payment.intentIds': init.intentId }, $set: { 'payment.status': 'pending', 'payment.failureReason': '' } },
    );
  }
  return { provider: init.provider, nextStep: init.nextStep, clientConfig: init.clientConfig };
}

async function respondWithExisting(req: Request, res: Response, existing: OrderDocument): Promise<void> {
  if (!ownsOrder(req, existing)) {
    res.status(409).json({ code: 'CHECKOUT_ATTEMPT_CONFLICT', message: 'Start a new checkout' });
    return;
  }
  let payment: CreateOrderResponseDto['payment'] = { provider: existing.payment.provider, nextStep: 'none', clientConfig: null };
  if (existing.status === 'pending_payment') {
    if (!reservationActive(existing)) {
      res.status(409).json({ code: 'RESERVATION_EXPIRED', message: 'The payment window for this order has passed. Please check out again.' });
      return;
    }
    payment = await startPayment(existing);
  }
  const fresh = (await OrderModel.findById(existing._id)) ?? existing;
  const response: CreateOrderResponseDto = {
    order: toOrderDetailDto(fresh),
    payment,
    trackingToken: await trackingTokenForOrder(fresh._id),
    claimToken: null,
    existingAccount: fresh.guestCheckout && !fresh.createdAccount,
  };
  res.status(200).json(response);
}

/**
 * POST /api/orders
 */
export async function createOrder(req: Request, res: Response): Promise<void> {
  try {
    const validation = validateOrderInput((req.body || {}) as CreateOrderRequestDto);
    if (!validation.ok) {
      res.status(400).json({ code: 'VALIDATION', field: validation.field, message: validation.message });
      return;
    }
    const input = validation.value;

    // Idempotency: a repeated attempt returns the same order (and a fresh payment step if still unpaid).
    const existing = await OrderModel.findOne({ checkoutAttemptId: input.checkoutAttemptId });
    if (existing) {
      await respondWithExisting(req, res, existing);
      return;
    }

    const cart = await findServerCart(req);
    const ctx = await buildQuote(cart?.items ?? [], input.fulfillmentType, undefined);
    if (ctx.payable.length === 0) {
      res.status(400).json({ code: 'EMPTY_CART', message: 'Your cart is empty', quote: ctx.quote });
      return;
    }
    if (ctx.quote.cartChanged) {
      res.status(409).json({ code: 'CART_CHANGED', message: 'Some items in your cart changed. Please review your cart.', quote: ctx.quote });
      return;
    }
    if (input.expectedTotal !== undefined && Math.abs(input.expectedTotal - ctx.quote.pricing.total) > 0.009) {
      res.status(409).json({ code: 'PRICE_CHANGED', message: 'Prices changed since you started checkout. Please review the new total.', quote: ctx.quote });
      return;
    }
    if (!methodEnabled(input.paymentMethod, ctx.settings)) {
      res.status(400).json({ code: 'PAYMENT_METHOD_DISABLED', field: 'paymentMethod', message: 'This payment method is not available right now' });
      return;
    }

    const branch =
      input.fulfillmentType === 'pickup'
        ? ctx.quote.pickupBranches.find((b) => b.warehouseId === input.pickupWarehouseId) ?? null
        : null;
    if (input.fulfillmentType === 'pickup' && (!branch || !branch.hasAllItems)) {
      res.status(409).json({ code: 'BRANCH_UNAVAILABLE', message: 'This branch does not have every item in stock. Choose another branch.', quote: ctx.quote });
      return;
    }

    const [products, warehouses] = await Promise.all([loadProductsForLines(ctx.lines), loadActiveWarehouses()]);
    const plan = planAllocations(ctx.lines, products, warehouses, {
      type: input.fulfillmentType,
      warehouseId: input.pickupWarehouseId,
    });
    if (!plan.ok) {
      res.status(409).json({ code: 'STOCK_CHANGED', message: 'Some items just sold out. Please review your cart.', quote: ctx.quote, shortages: plan.shortages });
      return;
    }

    const providerId = PaymentService.forMethod(input.paymentMethod).id;
    const customer = await resolveCheckoutCustomer({
      authUserId: req.user?.userId,
      email: input.customer.email,
      name: input.customer.name,
      phone: input.customer.phone,
    });
    const reservation = await reserveStock(plan.lines);
    if (!reservation.ok) {
      const fresh = await buildQuote(cart?.items ?? [], input.fulfillmentType, undefined);
      res.status(409).json({ code: 'STOCK_CHANGED', message: 'Some items just sold out. Please review your cart.', quote: fresh.quote });
      return;
    }
    // Numbers are taken only after stock is secured, so a sold-out race never burns an order number.
    let orderNumber: string;
    try {
      orderNumber = await nextOrderNumber();
    } catch (error) {
      await releasePlannedLines(plan.lines);
      throw error;
    }

    const tax = normalizeTaxSettings(ctx.settings.taxSettings);
    const plannedByKey = new Map(plan.lines.map((l) => [`${l.productId}|${l.variantSku.toLowerCase()}`, l]));
    const items = ctx.payable.map((p) => {
      const planned = plannedByKey.get(`${p.productId}|${p.variantSku.toLowerCase()}`);
      return {
        product: new mongoose.Types.ObjectId(p.productId),
        slug: p.slug,
        name: p.name,
        image: p.image,
        variantSku: planned?.variantSku ?? p.variantSku,
        hasVariants: planned?.hasVariants ?? true,
        selectedSpecs: p.selectedSpecs,
        quantity: p.quantity,
        unitPrice: p.unitPrice,
        lineTotal: p.lineSubtotal,
        lineVat: computeVatOn(p.lineSubtotal, tax),
        allocations: planned?.allocations ?? [],
      };
    });

    const now = new Date();
    const payAtStore = input.paymentMethod === 'pay_at_store';
    const trackingKey = createTrackingKey();
    const trackingToken = deriveTrackingToken(orderNumber, trackingKey);
    const pickupWarehouse = branch ? warehouses.find((w) => String(w._id) === branch.warehouseId) : undefined;

    let order: OrderDocument;
    try {
      order = await OrderModel.create({
        orderNumber,
        checkoutAttemptId: input.checkoutAttemptId,
        user: customer.userId,
        guestId: req.guestId ?? '',
        guestCheckout: !req.user,
        createdAccount: customer.createdAccount,
        locale: input.locale,
        customer: input.customer,
        fulfillment: {
          type: input.fulfillmentType,
          warehouseId: pickupWarehouse?._id ? new mongoose.Types.ObjectId(String(pickupWarehouse._id)) : null,
          warehouseCode: pickupWarehouse?.code ?? '',
          branchName: pickupWarehouse ? normalizeBilingual(pickupWarehouse.name, pickupWarehouse.code) : { ar: '', en: '' },
          branchCity: pickupWarehouse ? normalizeBilingual(pickupWarehouse.city, '') : { ar: '', en: '' },
        },
        address: input.address,
        items,
        pricing: ctx.quote.pricing,
        status: payAtStore ? 'confirmed' : 'pending_payment',
        statusHistory: [
          payAtStore
            ? { status: 'confirmed', at: now, by: null, note: 'Order placed, pay at the store' }
            : { status: 'pending_payment', at: now, by: null, note: 'Order placed, waiting for payment' },
        ],
        payment: {
          method: input.paymentMethod,
          provider: providerId,
          status: payAtStore ? 'pay_on_collection' : 'pending',
          intentIds: [],
        },
        reservationExpiresAt: payAtStore ? null : new Date(now.getTime() + reservationMinutes() * 60 * 1000),
        trackingTokenHash: trackingTokenHash(trackingToken),
        trackingKey,
      });
    } catch (error) {
      await releasePlannedLines(plan.lines);
      if ((error as { code?: number }).code === 11000) {
        const winner = await OrderModel.findOne({ checkoutAttemptId: input.checkoutAttemptId });
        if (winner) {
          await respondWithExisting(req, res, winner);
          return;
        }
      }
      throw error;
    }

    let claimToken: string | null = null;
    let payment: CreateOrderResponseDto['payment'] = { provider: providerId, nextStep: 'pay_on_collection', clientConfig: { kind: 'store_counter' } };
    if (payAtStore) {
      const effects = await finalizeConfirmation(order);
      order = effects.order;
      claimToken = effects.claimToken;
    } else {
      try {
        payment = await startPayment(order);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Payment provider error';
        console.error(`[orders] ${orderNumber}: could not start payment: ${message}`);
        res.status(502).json({
          code: 'PAYMENT_PROVIDER_ERROR',
          message: 'We could not reach the payment provider. Please try again.',
          orderNumber,
        });
        return;
      }
    }

    const fresh = (await OrderModel.findById(order._id)) ?? order;
    const response: CreateOrderResponseDto = {
      order: toOrderDetailDto(fresh),
      payment,
      trackingToken,
      claimToken,
      existingAccount: customer.existingAccount,
    };
    res.status(201).json(response);
  } catch (error) {
    sendError(res, error, 'Failed to place the order');
  }
}

// ---------------------------------------------------------------------------
// Payment verification (callback + webhook share this)
// ---------------------------------------------------------------------------

export interface VerificationOutcome {
  result: 'confirmed' | 'failed' | 'pending';
  reason: string;
  order: OrderDocument | null;
  claimToken: string | null;
}

/**
 * Applies a provider verification to an order. Only `pending_payment` orders can be confirmed;
 * verified payments for orders that can no longer take them are refunded.
 */
export async function applyVerification(
  order: OrderDocument,
  verification: PaymentVerificationResult,
  source: 'callback' | 'webhook',
): Promise<VerificationOutcome> {
  if (order.status === 'pending_payment') {
    if (verification.verified) {
      try {
        const confirmed = await confirmOrderPayment(order.orderNumber, verification, source);
        const current = confirmed.order ?? order;
        if (!confirmed.confirmedNow && current.payment.transactionId !== verification.transactionId) {
          // Lost a race against expiry or another payment: refund this one.
          await refundOrphanPayment(current, verification);
          return { result: current.status === 'cancelled' ? 'failed' : 'confirmed', reason: 'PAYMENT_REFUNDED', order: current, claimToken: null };
        }
        return { result: current.status === 'cancelled' ? 'failed' : 'confirmed', reason: '', order: current, claimToken: confirmed.claimToken };
      } catch (error) {
        if (error instanceof OrderActionError && error.code === 'PAYMENT_ALREADY_USED') {
          return { result: 'failed', reason: 'PAYMENT_MISMATCH', order, claimToken: null };
        }
        throw error;
      }
    }
    if (verification.status === 'failed') {
      await recordPaymentFailure(order.orderNumber, verification.failureReason ?? 'Payment declined');
      return { result: 'failed', reason: verification.failureReason ?? 'Payment declined', order: await OrderModel.findById(order._id), claimToken: null };
    }
    if (verification.status === 'pending') {
      return { result: 'pending', reason: verification.failureReason ?? 'Payment not complete', order, claimToken: null };
    }
    return { result: 'failed', reason: 'PAYMENT_MISMATCH', order, claimToken: null };
  }

  if (order.payment.transactionId && order.payment.transactionId === verification.transactionId) {
    return { result: order.status === 'cancelled' ? 'failed' : 'confirmed', reason: order.status === 'cancelled' ? 'ORDER_CANCELLED' : '', order, claimToken: null };
  }
  if (verification.verified) {
    await refundOrphanPayment(order, verification);
    return {
      result: order.status === 'cancelled' ? 'failed' : 'confirmed',
      reason: order.status === 'cancelled' ? 'RESERVATION_EXPIRED_REFUNDED' : 'DUPLICATE_PAYMENT_REFUNDED',
      order: await OrderModel.findById(order._id),
      claimToken: null,
    };
  }
  return {
    result: order.status === 'cancelled' ? 'failed' : 'confirmed',
    reason: order.status === 'cancelled' ? 'ORDER_CANCELLED' : '',
    order,
    claimToken: null,
  };
}

export function expectedPaymentFor(order: OrderLike) {
  return {
    orderNumber: order.orderNumber,
    amountHalalas: order.pricing.totalHalalas,
    currency: 'SAR' as const,
    description: paymentDescriptionFor(order.orderNumber),
    intentIds: [...order.payment.intentIds],
  };
}

/**
 * POST /api/orders/:orderNumber/verify-payment { paymentId }
 */
export async function verifyPayment(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = cleanText(req.params.orderNumber, 40);
    const paymentId = cleanText((req.body as { paymentId?: unknown } | undefined)?.paymentId, 100);
    if (!paymentId) {
      res.status(400).json({ code: 'VALIDATION', message: 'paymentId is required' });
      return;
    }
    const order = await OrderModel.findOne({ orderNumber });
    if (!order) {
      res.status(404).json({ code: 'ORDER_NOT_FOUND', message: 'Order not found' });
      return;
    }
    if (order.payment.provider === 'store_counter') {
      res.status(400).json({ code: 'NOT_A_CARD_ORDER', message: 'This order is paid at the store' });
      return;
    }

    let verification: PaymentVerificationResult;
    try {
      verification = await PaymentService.forProvider(order.payment.provider).verifyPayment(paymentId, expectedPaymentFor(order));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'provider error';
      console.error(`[orders] ${orderNumber}: payment verification failed: ${message}`);
      res.status(502).json({ code: 'PAYMENT_PROVIDER_ERROR', message: 'We could not confirm the payment yet. Please refresh in a moment.' });
      return;
    }

    const outcome = await applyVerification(order, verification, 'callback');
    const current = outcome.order ?? order;
    const owner = ownsOrder(req, current);
    const response: VerifyPaymentResponseDto = {
      result: outcome.result,
      reason: outcome.reason,
      canRetry: reservationActive(current),
      order: owner ? toOrderDetailDto(current) : null,
      trackingToken: owner && outcome.result === 'confirmed' ? await trackingTokenForOrder(current._id) : null,
      claimToken: owner ? outcome.claimToken : null,
      existingAccount: current.guestCheckout && !current.createdAccount,
    };
    res.status(200).json(response);
  } catch (error) {
    sendError(res, error, 'Failed to verify the payment');
  }
}

// ---------------------------------------------------------------------------
// Config, tracking, customer views, invoice
// ---------------------------------------------------------------------------

/**
 * GET /api/orders/payment-config
 */
export async function getPaymentConfig(_req: Request, res: Response): Promise<void> {
  try {
    const settings = await loadStoreSettings();
    const cardProvider = PaymentService.cardProviderId();
    const p = settings.paymentSettings || {};
    const config: PaymentConfigDto = {
      cardProvider,
      moyasarPublishableKey: cardProvider === 'moyasar' ? process.env.MOYASAR_PUBLISHABLE_KEY || '' : '',
      currency: 'SAR',
      reservationMinutes: reservationMinutes(),
      methods: {
        card: p.cardEnabled !== false,
        applepay: p.applePayEnabled === true,
        pay_at_store: p.payAtStoreEnabled !== false,
      },
    };
    res.status(200).json(config);
  } catch (error) {
    sendError(res, error, 'Failed to load payment options');
  }
}

/**
 * GET /api/orders/track?order=&token=
 */
export async function trackOrder(req: Request, res: Response): Promise<void> {
  try {
    const orderNumber = cleanText(req.query.order, 40);
    const token = cleanText(req.query.token, 200);
    const order = orderNumber ? await OrderModel.findOne({ orderNumber }) : null;
    if (!order || !verifyTrackingToken(token, order.trackingTokenHash)) {
      res.status(404).json({ code: 'ORDER_NOT_FOUND', message: 'Order not found' });
      return;
    }
    res.status(200).json(toTrackedOrderDto(order));
  } catch (error) {
    sendError(res, error, 'Failed to load the order');
  }
}

/**
 * GET /api/orders/mine
 */
export async function getMyOrders(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const orders = await OrderModel.find({ user: new mongoose.Types.ObjectId(userId) }).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ orders: orders.map(toOrderSummaryDto) });
  } catch (error) {
    sendError(res, error, 'Failed to load your orders');
  }
}

/**
 * GET /api/orders/:orderNumber (owner or staff)
 */
export async function getOrder(req: Request, res: Response): Promise<void> {
  try {
    const order = await OrderModel.findOne({ orderNumber: cleanText(req.params.orderNumber, 40) });
    const allowed = order && (isStaffRole(req.user?.role) || (req.user?.userId && String(order.user) === req.user.userId));
    if (!order || !allowed) {
      res.status(404).json({ code: 'ORDER_NOT_FOUND', message: 'Order not found' });
      return;
    }
    const response: OrderDetailDto & { trackingToken: string | null } = {
      ...toOrderDetailDto(order),
      trackingToken: await trackingTokenForOrder(order._id),
    };
    res.status(200).json(response);
  } catch (error) {
    sendError(res, error, 'Failed to load the order');
  }
}

/**
 * GET /api/orders/:orderNumber/invoice?token= (tracking token, owner, or staff)
 */
export async function getInvoice(req: Request, res: Response): Promise<void> {
  try {
    const order = await OrderModel.findOne({ orderNumber: cleanText(req.params.orderNumber, 40) });
    const token = cleanText(req.query.token, 200);
    const allowed =
      order &&
      ((token && verifyTrackingToken(token, order.trackingTokenHash)) ||
        isStaffRole(req.user?.role) ||
        (req.user?.userId && String(order.user) === req.user.userId));
    if (!order || !allowed) {
      res.status(404).json({ code: 'ORDER_NOT_FOUND', message: 'Order not found' });
      return;
    }
    const reason = order.invoice
      ? ''
      : order.status === 'pending_payment' || (order.status === 'cancelled' && !order.payment.paidAt)
        ? 'NOT_CONFIRMED'
        : 'MISSING_SELLER_VAT_NUMBER';
    const response: InvoiceResponseDto = {
      orderNumber: order.orderNumber,
      canIssue: Boolean(order.invoice),
      reason,
      invoice: order.invoice
        ? {
            number: order.invoice.number,
            issuedAt: new Date(order.invoice.issuedAt).toISOString(),
            seller: {
              legalName: { ar: order.invoice.seller.legalName.ar, en: order.invoice.seller.legalName.en },
              vatNumber: order.invoice.seller.vatNumber,
              crNumber: order.invoice.seller.crNumber,
              address: { ar: order.invoice.seller.address.ar, en: order.invoice.seller.address.en },
            },
            qrTlvBase64: order.invoice.qrTlvBase64,
          }
        : null,
      creditNote: order.creditNote
        ? { number: order.creditNote.number, issuedAt: new Date(order.creditNote.issuedAt).toISOString(), amount: order.creditNote.amount }
        : null,
      customerName: order.customer.name,
      items: order.items.map(itemDto),
      pricing: pricingDto(order),
      fulfillmentType: order.fulfillment.type,
    };
    res.status(200).json(response);
  } catch (error) {
    sendError(res, error, 'Failed to load the invoice');
  }
}
