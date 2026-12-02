/**
 * @file order.test.ts
 * @description Vitest in-memory suite for Phase 05 orders: checkout quote, idempotent order creation,
 * atomic per-warehouse stock reservation (split delivery, pickup branch only, concurrency), reservation
 * expiry, VAT on items + shipping, frozen pricing/invoice, status transitions and roles, manager
 * cancellation with refund and credit note, sequential numbering, token tracking and server re-pricing.
 */

import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index.js';
import Category from '../models/category.model.js';
import Brand from '../models/brand.model.js';
import Product from '../models/product.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import WarehouseModel from '../src/models/warehouse.model.ts';
import OrderModel from '../src/models/order.model.ts';
import CounterModel from '../src/models/counter.model.ts';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';
import { signGuestId } from '../src/middlewares/guestSession.ts';
import { releaseExpiredReservations } from '../src/services/order/stockReservationService.ts';
import { nextInvoiceNumber, nextOrderNumber } from '../src/services/order/orderNumberService.ts';
import { mockPaymentAdapter } from '../src/services/payment/PaymentService.ts';
import { EmailService, mockEmailAdapter } from '../src/services/email/EmailService.ts';
import { decodeZatcaTlv } from '../src/services/invoice/ZatcaInvoiceService.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

interface WarehouseStockEntry {
  warehouseId: mongoose.Types.ObjectId;
  quantity: number;
}

interface ProductStockDoc {
  stock: number;
  variants: Array<{ sku: string; warehouseStock: WarehouseStockEntry[] }>;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;
const SettingsModel = StorefrontSettings as unknown as mongoose.Model<GenericDoc>;

const employeeToken = signJwtToken({ userId: '507f191e810c19729de86101', email: 'staff@karizma.sa', role: 'employee' });
const managerToken = signJwtToken({ userId: '507f191e810c19729de86102', email: 'manager@karizma.sa', role: 'manager' });

const guest = (seed: number): string =>
  signGuestId(`${String(seed).padStart(8, '0')}-1111-4000-8000-000000000000`);

describe('Phase 05: Orders pipeline', () => {
  let riyadhId: string;
  let jeddahId: string;
  let lampId: string; // variant LAMP-W: riyadh 2, jeddah 3 @ 100 SAR
  let stripId: string; // no variants, stock 4 @ 50 SAR
  let lastUnitId: string; // variant LAST-1: riyadh 1 @ 200 SAR

  beforeAll(async () => {
    process.env.CARD_PAYMENT_PROVIDER = 'mock';
    process.env.EMAIL_PROVIDER = 'mock';
    process.env.ADDRESS_LOOKUP_PROVIDER = 'mock';
    process.env.SHIPPING_CARRIER_PROVIDER = 'manual';
    process.env.PAYMENT_RESERVATION_MINUTES = '30';
    process.env.PUBLIC_APP_URL = 'http://localhost:5180';
    process.env.ORDER_TOKEN_SECRET = 'test_order_token_secret_0123456789';
    await Promise.all([OrderModel.init(), CounterModel.init()]);
  });

  beforeEach(async () => {
    mockPaymentAdapter.reset();
    mockEmailAdapter.clear();
    await ensureDefaultAttributes();

    const cat = await CategoryModel.create({ name: { ar: 'إنارة', en: 'Lighting' }, slug: 'lighting-order-test', tier: 'category' });
    const brand = await BrandModel.create({ name: { ar: 'هايلومن', en: 'Hylumen' }, slug: 'hylumen-order-test' });
    const [riyadh, jeddah, closed] = await Promise.all([
      WarehouseModel.create({ code: 'riyadh', name: { ar: 'فرع الرياض', en: 'Riyadh Branch' }, city: { ar: 'الرياض', en: 'Riyadh' }, isActive: true, sortOrder: 1 }),
      WarehouseModel.create({ code: 'jeddah', name: { ar: 'فرع جدة', en: 'Jeddah Branch' }, city: { ar: 'جدة', en: 'Jeddah' }, isActive: true, sortOrder: 2 }),
      WarehouseModel.create({ code: 'closed', name: { ar: 'مغلق', en: 'Closed' }, isActive: false, sortOrder: 3 }),
    ]);
    riyadhId = String(riyadh._id);
    jeddahId = String(jeddah._id);

    const base = { category: cat._id, brand: brand._id, status: 'active' };
    const [lamp, strip, lastUnit] = await Promise.all([
      ProductModel.create({
        ...base,
        name: { ar: 'سبوت لايت', en: 'Downlight' },
        slug: 'downlight-order-test',
        basePrice: 100,
        variants: [
          {
            sku: 'LAMP-W',
            warehouseStock: [
              { warehouseId: riyadh._id, code: 'riyadh', quantity: 2 },
              { warehouseId: jeddah._id, code: 'jeddah', quantity: 3 },
              { warehouseId: closed._id, code: 'closed', quantity: 50 },
            ],
          },
        ],
      }),
      ProductModel.create({ ...base, name: { ar: 'شريط LED', en: 'LED Strip' }, slug: 'strip-order-test', basePrice: 50, stock: 4 }),
      ProductModel.create({
        ...base,
        name: { ar: 'ثريا', en: 'Pendant' },
        slug: 'pendant-order-test',
        basePrice: 200,
        variants: [{ sku: 'LAST-1', warehouseStock: [{ warehouseId: riyadh._id, code: 'riyadh', quantity: 1 }] }],
      }),
    ]);
    lampId = String(lamp._id);
    stripId = String(strip._id);
    lastUnitId = String(lastUnit._id);

    await (StorefrontSettings as unknown as { getOrCreateSingleton(): Promise<unknown> }).getOrCreateSingleton();
    await SettingsModel.updateOne(
      {},
      {
        $set: {
          businessInfo: {
            legalName: { ar: 'شركة كاريزما الشرق الأوسط', en: 'Karizma Middle East Co.' },
            vatNumber: '300000000000003',
            crNumber: '1010000000',
            address: { ar: 'الرياض', en: 'Riyadh' },
          },
        },
      },
    );
  });

  afterEach(async () => {
    await EmailService.flush();
  });

  async function addToCart(guestToken: string, productId: string, variantSku: string, quantity: number) {
    const res = await request(app)
      .post('/api/cart/items')
      .set('x-guest-session', guestToken)
      .send({ productId, variantSku, quantity });
    expect(res.status).toBe(200);
    return res;
  }

  function orderBody(overrides: Record<string, unknown> = {}) {
    return {
      checkoutAttemptId: crypto.randomUUID(),
      customer: { name: 'Sara Ahmed', email: `sara.${crypto.randomUUID().slice(0, 8)}@example.com`, phone: '0501234567' },
      fulfillmentType: 'delivery',
      address: {
        shortCode: 'rrrd 2929',
        city: { ar: 'الرياض', en: 'Riyadh' },
        district: 'Al Amal',
        street: 'King Abdulaziz Road',
        buildingNumber: '8228',
      },
      paymentMethod: 'card',
      ...overrides,
    };
  }

  async function placeOrder(guestToken: string, overrides: Record<string, unknown> = {}) {
    return request(app).post('/api/orders').set('x-guest-session', guestToken).send(orderBody(overrides));
  }

  async function payAndVerify(guestToken: string, orderNumber: string, intentId: string, outcome: 'approve' | 'decline' = 'approve') {
    const done = await request(app).post(`/api/payments/mock/${intentId}/complete`).send({ outcome });
    expect(done.status).toBe(200);
    return request(app)
      .post(`/api/orders/${orderNumber}/verify-payment`)
      .set('x-guest-session', guestToken)
      .send({ paymentId: done.body.paymentId });
  }

  async function lampStock(): Promise<{ total: number; riyadh: number; jeddah: number }> {
    const doc = (await ProductModel.findById(lampId).lean()) as unknown as ProductStockDoc;
    const entries = doc.variants[0]?.warehouseStock ?? [];
    const qty = (id: string) => entries.find((e) => String(e.warehouseId) === id)?.quantity ?? -1;
    return { total: doc.stock, riyadh: qty(riyadhId), jeddah: qty(jeddahId) };
  }

  it('quotes delivery with VAT extracted from items + shipping and flags pickup branches', async () => {
    const g = guest(1);
    await addToCart(g, lampId, 'LAMP-W', 1);

    const delivery = await request(app).post('/api/orders/quote').set('x-guest-session', g).send({ fulfillmentType: 'delivery' });
    expect(delivery.status).toBe(200);
    expect(delivery.body.pricing).toMatchObject({
      itemsSubtotal: 100,
      shippingFee: 25,
      total: 125,
      vatAmount: 16.3, // 125 * 15 / 115
      subtotalExclVat: 108.7,
      totalHalalas: 12500,
    });
    expect(delivery.body.priceChanged).toBe(false);

    await addToCart(g, lampId, 'LAMP-W', 2); // qty 3: riyadh has only 2, jeddah has 3
    const pickup = await request(app).post('/api/orders/quote').set('x-guest-session', g).send({ fulfillmentType: 'pickup' });
    expect(pickup.body.pricing.shippingFee).toBe(0);
    const branches = pickup.body.pickupBranches as Array<{ code: string; hasAllItems: boolean }>;
    expect(branches.map((b) => b.code)).toEqual(['riyadh', 'jeddah']);
    expect(branches.find((b) => b.code === 'riyadh')?.hasAllItems).toBe(false);
    expect(branches.find((b) => b.code === 'jeddah')?.hasAllItems).toBe(true);
  });

  it('runs a guest card checkout: reserve split stock, verify payment, confirm once, invoice, clear cart', async () => {
    const g = guest(2);
    await addToCart(g, lampId, 'LAMP-W', 4);

    const created = await placeOrder(g);
    expect(created.status).toBe(201);
    const order = created.body.order;
    expect(order.orderNumber).toBe('KZ-100001');
    expect(order.status).toBe('pending_payment');
    expect(order.customer.phone).toBe('+966501234567');
    expect(order.address.shortCode).toBe('RRRD2929');
    expect(created.body.payment.nextStep).toBe('requires_action');
    expect(created.body.payment.clientConfig.kind).toBe('mock');
    expect(created.body.claimToken).toBeNull();

    // Delivery allocation: riyadh (sortOrder 1) first, then jeddah; the inactive warehouse is ignored.
    const stored = await OrderModel.findOne({ orderNumber: 'KZ-100001' }).lean();
    expect(stored?.items[0]?.allocations.map((a) => [a.code, a.quantity])).toEqual([
      ['riyadh', 2],
      ['jeddah', 2],
    ]);
    expect(stored?.reservationExpiresAt).not.toBeNull();
    expect(await lampStock()).toEqual({ total: 51, riyadh: 0, jeddah: 1 });

    // Cart is NOT cleared before the payment is confirmed.
    const cartBefore = await request(app).get('/api/cart').set('x-guest-session', g);
    expect(cartBefore.body.items).toHaveLength(1);

    const verified = await payAndVerify(g, 'KZ-100001', created.body.payment.clientConfig.intentId);
    expect(verified.status).toBe(200);
    expect(verified.body.result).toBe('confirmed');
    expect(verified.body.order.status).toBe('confirmed');
    expect(typeof verified.body.claimToken).toBe('string');
    expect(typeof verified.body.trackingToken).toBe('string');

    const confirmed = await OrderModel.findOne({ orderNumber: 'KZ-100001' }).lean();
    expect(confirmed?.payment.status).toBe('paid');
    expect(confirmed?.invoice?.number).toBe('INV-000001');
    expect(confirmed?.reservationExpiresAt).toBeNull();
    expect(await lampStock()).toEqual({ total: 51, riyadh: 0, jeddah: 1 });

    const cartAfter = await request(app).get('/api/cart').set('x-guest-session', g);
    expect(cartAfter.body.items).toHaveLength(0);
  });

  it('keeps the order retryable after a declined card and reuses it with the same attempt id', async () => {
    const g = guest(3);
    await addToCart(g, lampId, 'LAMP-W', 1);
    const body = orderBody();
    const first = await request(app).post('/api/orders').set('x-guest-session', g).send(body);
    expect(first.status).toBe(201);

    const declined = await payAndVerify(g, first.body.order.orderNumber, first.body.payment.clientConfig.intentId, 'decline');
    expect(declined.body.result).toBe('failed');
    expect(declined.body.canRetry).toBe(true);
    expect((await OrderModel.findOne({ orderNumber: first.body.order.orderNumber }).lean())?.status).toBe('pending_payment');

    const retry = await request(app).post('/api/orders').set('x-guest-session', g).send(body);
    expect(retry.status).toBe(200);
    expect(retry.body.order.orderNumber).toBe(first.body.order.orderNumber);
    expect(retry.body.payment.clientConfig.intentId).not.toBe(first.body.payment.clientConfig.intentId);

    const approved = await payAndVerify(g, first.body.order.orderNumber, retry.body.payment.clientConfig.intentId);
    expect(approved.body.result).toBe('confirmed');
    expect(await OrderModel.countDocuments()).toBe(1);

    // Another shopper replaying the attempt id gets nothing.
    const stranger = await request(app).post('/api/orders').set('x-guest-session', guest(99)).send(body);
    expect(stranger.status).toBe(409);
  });

  it('pickup allocates only from the chosen branch and pay-at-store confirms immediately', async () => {
    const g = guest(4);
    await addToCart(g, lampId, 'LAMP-W', 3);
    await addToCart(g, stripId, stripId, 1);

    const wrongBranch = await placeOrder(g, { fulfillmentType: 'pickup', pickupWarehouseId: riyadhId, paymentMethod: 'pay_at_store', address: undefined });
    expect(wrongBranch.status).toBe(409);
    expect(wrongBranch.body.code).toBe('BRANCH_UNAVAILABLE');

    const ok = await placeOrder(g, { fulfillmentType: 'pickup', pickupWarehouseId: jeddahId, paymentMethod: 'pay_at_store', address: undefined });
    expect(ok.status).toBe(201);
    expect(ok.body.order.status).toBe('confirmed');
    expect(ok.body.order.payment.status).toBe('pay_on_collection');
    expect(ok.body.order.pricing.shippingFee).toBe(0);
    expect(ok.body.order.branchName.en).toBe('Jeddah Branch');
    expect(typeof ok.body.claimToken).toBe('string');

    const stored = await OrderModel.findOne({ orderNumber: ok.body.order.orderNumber }).lean();
    expect(stored?.reservationExpiresAt).toBeNull();
    expect(stored?.items.find((i) => i.variantSku === 'LAMP-W')?.allocations.map((a) => a.code)).toEqual(['jeddah']);
    expect(await lampStock()).toEqual({ total: 52, riyadh: 2, jeddah: 0 });
    const strip = (await ProductModel.findById(stripId).lean()) as unknown as ProductStockDoc;
    expect(strip.stock).toBe(3);

    // Pay at store is refused for delivery.
    const invalid = await placeOrder(guest(5), { paymentMethod: 'pay_at_store' });
    expect(invalid.status).toBe(400);
  });

  it('lets exactly one of two concurrent shoppers take the last unit', async () => {
    const [g1, g2] = [guest(6), guest(7)];
    await addToCart(g1, lastUnitId, 'LAST-1', 1);
    await addToCart(g2, lastUnitId, 'LAST-1', 1);

    const results = await Promise.all([placeOrder(g1), placeOrder(g2)]);
    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 409]);
    expect(results.find((r) => r.status === 409)?.body.code).toBe('STOCK_CHANGED');

    const product = (await ProductModel.findById(lastUnitId).lean()) as unknown as ProductStockDoc;
    expect(product.stock).toBe(0);
    expect(product.variants[0]?.warehouseStock[0]?.quantity).toBe(0);
    expect(await OrderModel.countDocuments()).toBe(1);
    expect((await OrderModel.findOne().lean())?.orderNumber).toBe('KZ-100001');
  });

  it('cancels expired reservations, restores exact allocations, and refunds a late payment', async () => {
    const g = guest(8);
    await addToCart(g, lampId, 'LAMP-W', 3);
    const created = await placeOrder(g);
    expect(await lampStock()).toEqual({ total: 52, riyadh: 0, jeddah: 2 });

    await OrderModel.updateOne({ orderNumber: created.body.order.orderNumber }, { $set: { reservationExpiresAt: new Date(Date.now() - 1000) } });
    expect(await releaseExpiredReservations()).toBe(1);
    expect(await releaseExpiredReservations()).toBe(0);

    const cancelled = await OrderModel.findOne({ orderNumber: created.body.order.orderNumber }).lean();
    expect(cancelled?.status).toBe('cancelled');
    expect(cancelled?.cancelReason).toBe('payment_timeout');
    expect(cancelled?.stockReleased).toBe(true);
    expect(await lampStock()).toEqual({ total: 55, riyadh: 2, jeddah: 3 });

    const late = await payAndVerify(g, created.body.order.orderNumber, created.body.payment.clientConfig.intentId);
    expect(late.body.result).toBe('failed');
    expect(late.body.reason).toBe('RESERVATION_EXPIRED_REFUNDED');
    expect(mockPaymentAdapter.refundCalls).toHaveLength(1);
    expect(await lampStock()).toEqual({ total: 55, riyadh: 2, jeddah: 3 });
  });

  it('computes VAT on items + shipping, items only with free shipping, and the VAT-exclusive path', async () => {
    const g = guest(9);
    await addToCart(g, stripId, stripId, 2); // 100 SAR, below the 500 threshold

    const charged = await request(app).post('/api/orders/quote').set('x-guest-session', g).send({});
    expect(charged.body.pricing).toMatchObject({ itemsSubtotal: 100, shippingFee: 25, total: 125, vatAmount: 16.3 });

    await SettingsModel.updateOne({}, { $set: { 'shippingSettings.freeShippingThreshold': 50 } });
    const free = await request(app).post('/api/orders/quote').set('x-guest-session', g).send({});
    expect(free.body.pricing).toMatchObject({ shippingFee: 0, total: 100, vatAmount: 13.04, subtotalExclVat: 86.96 });

    await SettingsModel.updateOne({}, { $set: { 'shippingSettings.freeShippingThreshold': 500, 'taxSettings.priceIncludesVat': false } });
    const exclusive = await request(app).post('/api/orders/quote').set('x-guest-session', g).send({});
    expect(exclusive.body.pricing).toMatchObject({ itemsSubtotal: 100, shippingFee: 25, vatAmount: 18.75, total: 143.75, subtotalExclVat: 125 });
  });

  it('freezes pricing, invoice and QR on past orders when the VAT rate changes', async () => {
    const g = guest(10);
    await addToCart(g, lampId, 'LAMP-W', 1);
    const first = await placeOrder(g, { fulfillmentType: 'pickup', pickupWarehouseId: riyadhId, paymentMethod: 'pay_at_store', address: undefined });
    expect(first.status).toBe(201);
    const before = await OrderModel.findOne({ orderNumber: first.body.order.orderNumber }).lean();
    expect(before?.pricing.taxRatePercent).toBe(15);
    expect(before?.pricing.vatAmount).toBe(13.04);

    const ops = await request(app)
      .put('/api/settings/storefront/operations')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ taxSettings: { taxRatePercent: 20, priceIncludesVat: true } });
    expect(ops.status).toBe(200);

    const after = await OrderModel.findOne({ orderNumber: first.body.order.orderNumber }).lean();
    expect(after?.pricing).toEqual(before?.pricing);
    expect(after?.invoice?.qrTlvBase64).toBe(before?.invoice?.qrTlvBase64);
    expect(decodeZatcaTlv(after?.invoice?.qrTlvBase64 ?? '').vatAmount).toBe('13.04');

    const g2 = guest(11);
    await addToCart(g2, lampId, 'LAMP-W', 1);
    const second = await placeOrder(g2, { fulfillmentType: 'pickup', pickupWarehouseId: riyadhId, paymentMethod: 'pay_at_store', address: undefined });
    expect(second.body.order.pricing.taxRatePercent).toBe(20);
    expect(second.body.order.pricing.vatAmount).toBe(16.67);
    const secondInvoice = await request(app).get(`/api/orders/${second.body.order.orderNumber}/invoice`).query({ token: second.body.trackingToken });
    expect(secondInvoice.body.invoice.number).toBe('INV-000002');
    expect(decodeZatcaTlv(secondInvoice.body.invoice.qrTlvBase64).vatAmount).toBe('16.67');
  });

  it('enforces the status transition table and staff roles', async () => {
    const g = guest(12);
    await addToCart(g, lampId, 'LAMP-W', 1);
    const created = await placeOrder(g);
    const orderNumber = created.body.order.orderNumber as string;
    const staff = (path: string, token = employeeToken) => request(app).patch(`/api/admin/orders/${orderNumber}${path}`).set('Authorization', `Bearer ${token}`);

    // Staff cannot confirm an unpaid order by hand.
    expect((await staff('/status').send({ status: 'confirmed' })).status).toBe(403);
    await payAndVerify(g, orderNumber, created.body.payment.clientConfig.intentId);

    expect((await staff('/status').send({ status: 'shipped', carrier: 'SMSA', trackingNumber: 'SMSA-1' })).status).toBe(409);
    expect((await staff('/status').send({ status: 'processing' })).status).toBe(200);
    expect((await staff('/status').send({ status: 'ready_for_pickup' })).status).toBe(409); // delivery order
    const noTracking = await staff('/status').send({ status: 'shipped' });
    expect(noTracking.status).toBe(400);
    expect(noTracking.body.code).toBe('TRACKING_REQUIRED');

    const shipped = await staff('/status').send({ status: 'shipped', carrier: 'smsa', trackingNumber: 'SMSA-98124012' });
    expect(shipped.status).toBe(200);
    expect(shipped.body.shipping.carrier).toBe('SMSA');
    expect(shipped.body.shipping.trackingUrl).toContain('SMSA-98124012');
    expect(shipped.body.allowedTransitions).toEqual(['delivered']);
    expect(shipped.body.canCancel).toBe(false);

    const cancelAfterShip = await request(app).post(`/api/admin/orders/${orderNumber}/cancel`).set('Authorization', `Bearer ${managerToken}`).send({});
    expect(cancelAfterShip.status).toBe(409);

    await EmailService.flush();
    expect(mockEmailAdapter.outbox.map((m) => m.tag)).toEqual(['order_confirmed', 'order_shipped']);

    const tracked = await request(app).get('/api/orders/track').query({ order: orderNumber, token: created.body.trackingToken });
    expect(tracked.body.status).toBe('shipped');
    expect(tracked.body.shipping.trackingNumber).toBe('SMSA-98124012');

    expect((await staff('/status').send({ status: 'delivered' })).status).toBe(200);

    // Customers cannot reach the admin console.
    const customer = signJwtToken({ userId: '507f191e810c19729de86103', email: 'c@example.com', role: 'customer' });
    expect((await request(app).get('/api/admin/orders').set('Authorization', `Bearer ${customer}`)).status).toBe(403);
  });

  it('requires payment before a pickup order is collected and supports "mark paid & collected"', async () => {
    const g = guest(13);
    await addToCart(g, lampId, 'LAMP-W', 1);
    const created = await placeOrder(g, { fulfillmentType: 'pickup', pickupWarehouseId: riyadhId, paymentMethod: 'pay_at_store', address: undefined });
    const orderNumber = created.body.order.orderNumber as string;
    const auth = { Authorization: `Bearer ${employeeToken}` };

    await request(app).patch(`/api/admin/orders/${orderNumber}/status`).set(auth).send({ status: 'processing' });
    const ready = await request(app).patch(`/api/admin/orders/${orderNumber}/status`).set(auth).send({ status: 'ready_for_pickup' });
    expect(ready.status).toBe(200);
    expect(ready.body.canMarkPaid).toBe(true);

    const handOver = await request(app).patch(`/api/admin/orders/${orderNumber}/status`).set(auth).send({ status: 'delivered' });
    expect(handOver.status).toBe(409);
    expect(handOver.body.code).toBe('PAYMENT_REQUIRED');

    const collected = await request(app).post(`/api/admin/orders/${orderNumber}/mark-paid`).set(auth).send({ collect: true });
    expect(collected.status).toBe(200);
    expect(collected.body.status).toBe('delivered');
    expect(collected.body.payment.status).toBe('paid');
    expect(collected.body.timeline.at(-1).note).toBe('Collected');

    await EmailService.flush();
    expect(mockEmailAdapter.outbox.map((m) => m.tag)).toContain('order_ready_for_pickup');
  });

  it('lets only managers cancel; cancelling a paid order refunds, restores stock and issues a credit note', async () => {
    const g = guest(14);
    await addToCart(g, lampId, 'LAMP-W', 2);
    const created = await placeOrder(g);
    const orderNumber = created.body.order.orderNumber as string;
    await payAndVerify(g, orderNumber, created.body.payment.clientConfig.intentId);
    expect(await lampStock()).toEqual({ total: 53, riyadh: 0, jeddah: 3 });

    const byEmployee = await request(app).post(`/api/admin/orders/${orderNumber}/cancel`).set('Authorization', `Bearer ${employeeToken}`).send({});
    expect(byEmployee.status).toBe(403);
    const viaStatus = await request(app).patch(`/api/admin/orders/${orderNumber}/status`).set('Authorization', `Bearer ${employeeToken}`).send({ status: 'cancelled' });
    expect(viaStatus.status).toBe(403);

    const cancelled = await request(app)
      .post(`/api/admin/orders/${orderNumber}/cancel`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ reason: 'Customer asked to cancel' });
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.status).toBe('cancelled');
    expect(cancelled.body.payment.status).toBe('refunded');
    expect(cancelled.body.invoice.creditNoteNumber).toBe('CN-000001');
    expect(mockPaymentAdapter.refundCalls).toEqual([{ transactionId: expect.any(String), amountHalalas: 22500 }]);
    expect(await lampStock()).toEqual({ total: 55, riyadh: 2, jeddah: 3 });

    const again = await request(app).post(`/api/admin/orders/${orderNumber}/cancel`).set('Authorization', `Bearer ${managerToken}`).send({});
    expect(again.status).toBe(409);
    expect(await lampStock()).toEqual({ total: 55, riyadh: 2, jeddah: 3 });

    const invoice = await request(app).get(`/api/orders/${orderNumber}/invoice`).query({ token: created.body.trackingToken });
    expect(invoice.body.creditNote).toMatchObject({ number: 'CN-000001', amount: 225 });

    await EmailService.flush();
    expect(mockEmailAdapter.outbox.map((m) => m.tag)).toContain('order_cancelled');
  });

  it('issues sequential, unique order and invoice numbers under parallel creation', async () => {
    const orderNumbers = await Promise.all(Array.from({ length: 25 }, () => nextOrderNumber()));
    expect(new Set(orderNumbers).size).toBe(25);
    expect([...orderNumbers].sort()).toEqual(Array.from({ length: 25 }, (_, i) => `KZ-${100001 + i}`));

    const invoiceNumbers = await Promise.all(Array.from({ length: 10 }, () => nextInvoiceNumber()));
    expect([...invoiceNumbers].sort()).toEqual(Array.from({ length: 10 }, (_, i) => `INV-${String(i + 1).padStart(6, '0')}`));
  });

  it('serves the tracking view only with the right token, masking the phone and hiding the street', async () => {
    const g = guest(15);
    await addToCart(g, lampId, 'LAMP-W', 1);
    const created = await placeOrder(g);
    const orderNumber = created.body.order.orderNumber as string;

    const wrong = await request(app).get('/api/orders/track').query({ order: orderNumber, token: 'not-the-token' });
    expect(wrong.status).toBe(404);
    const missing = await request(app).get('/api/orders/track').query({ order: orderNumber });
    expect(missing.status).toBe(404);

    const ok = await request(app).get('/api/orders/track').query({ order: orderNumber, token: created.body.trackingToken });
    expect(ok.status).toBe(200);
    expect(ok.body.phoneMasked.endsWith('4567')).toBe(true);
    expect(ok.body.phoneMasked).not.toContain('50123');
    expect(ok.body.district).toBe('Al Amal');
    expect(ok.body.city.en).toBe('Riyadh');
    expect(JSON.stringify(ok.body)).not.toContain('King Abdulaziz Road');
    expect(ok.body.customer).toBeUndefined();
    expect(ok.body.address).toBeUndefined();

    // The owner endpoint needs a login; staff can read the full detail.
    expect((await request(app).get(`/api/orders/${orderNumber}`)).status).toBe(401);
    const staffView = await request(app).get(`/api/orders/${orderNumber}`).set('Authorization', `Bearer ${employeeToken}`);
    expect(staffView.body.address.street).toBe('King Abdulaziz Road');
  });

  it('re-prices from the server cart: flags price changes and never trusts client totals', async () => {
    const g = guest(16);
    await addToCart(g, lampId, 'LAMP-W', 1);
    await ProductModel.updateOne({ _id: lampId }, { $set: { basePrice: 120, price: 120 } });

    const quote = await request(app).post('/api/orders/quote').set('x-guest-session', g).send({ shownTotal: 125 });
    expect(quote.body.priceChanged).toBe(true);
    expect(quote.body.items[0].priceChanged).toBe(true);
    expect(quote.body.pricing.total).toBe(145);

    const stale = await placeOrder(g, { expectedTotal: 125 });
    expect(stale.status).toBe(409);
    expect(stale.body.code).toBe('PRICE_CHANGED');

    const accepted = await placeOrder(g, { expectedTotal: 145, total: 1, pricing: { total: 1 } });
    expect(accepted.status).toBe(201);
    expect(accepted.body.order.items[0].unitPrice).toBe(120);
    expect(accepted.body.order.pricing.total).toBe(145);
    expect(accepted.body.payment.clientConfig.amountHalalas).toBe(14500);
  });

  it('lists orders for staff with filters and status counts', async () => {
    const g = guest(17);
    await addToCart(g, lampId, 'LAMP-W', 1);
    await placeOrder(g);
    const g2 = guest(18);
    await addToCart(g2, stripId, stripId, 1);
    await placeOrder(g2, { fulfillmentType: 'pickup', pickupWarehouseId: jeddahId, paymentMethod: 'pay_at_store', address: undefined });

    const all = await request(app).get('/api/admin/orders').set('Authorization', `Bearer ${employeeToken}`);
    expect(all.status).toBe(200);
    expect(all.body.total).toBe(2);
    expect(all.body.statusCounts).toEqual({ pending_payment: 1, confirmed: 1 });

    const confirmed = await request(app).get('/api/admin/orders').query({ status: 'confirmed' }).set('Authorization', `Bearer ${employeeToken}`);
    expect(confirmed.body.orders).toHaveLength(1);
    expect(confirmed.body.orders[0].fulfillmentType).toBe('pickup');

    const search = await request(app).get('/api/admin/orders').query({ q: 'KZ-100001' }).set('Authorization', `Bearer ${employeeToken}`);
    expect(search.body.orders.map((o: { orderNumber: string }) => o.orderNumber)).toEqual(['KZ-100001']);
  });
});
