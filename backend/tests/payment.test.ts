/**
 * @file payment.test.ts
 * @description Vitest in-memory suite for Phase 05 payments: one adapter contract suite run against the
 * mock, store-counter and Moyasar adapters (Moyasar via a stubbed fetch, no network), verify-payment
 * rejections (amount, currency, unpaid, other order), replayed verify/webhook idempotency, webhook secret
 * checks, Moyasar end-to-end through the API, and refunds staying on the order's recorded provider.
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
import { PaymentService, mockPaymentAdapter } from '../src/services/payment/PaymentService.ts';
import { MockPaymentAdapter } from '../src/services/payment/MockPaymentAdapter.ts';
import { MoyasarAdapter } from '../src/services/payment/MoyasarAdapter.ts';
import { StorePickupPayAdapter } from '../src/services/payment/StorePickupPayAdapter.ts';
import { paymentDescriptionFor, toHalalas } from '../src/services/payment/PaymentProvider.ts';
import { EmailService, mockEmailAdapter } from '../src/services/email/EmailService.ts';
import type { ExpectedPayment, PaymentProvider } from '../src/types/payment.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;

const managerToken = signJwtToken({ userId: '507f191e810c19729de86202', email: 'manager@karizma.sa', role: 'manager' });
const WEBHOOK_SECRET = 'whsec_test_karizma_0123456789';

// ---------------------------------------------------------------------------
// In-memory Moyasar API stub (no network)
// ---------------------------------------------------------------------------

interface StubCall {
  method: string;
  path: string;
  authorization: string;
  body: Record<string, unknown> | undefined;
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function createMoyasarStub() {
  const calls: StubCall[] = [];
  const payments = new Map<string, Record<string, unknown>>();
  let intentCount = 0;

  const fetchImpl = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = input instanceof Request ? input.url : String(input);
    const path = url.replace('https://api.moyasar.com/v1', '');
    const method = init?.method ?? 'GET';
    const headers = (init?.headers ?? {}) as Record<string, string>;
    const body = typeof init?.body === 'string' ? (JSON.parse(init.body) as Record<string, unknown>) : undefined;
    calls.push({ method, path, authorization: headers.Authorization ?? '', body });

    if (method === 'POST' && path === '/payment_intents') {
      intentCount += 1;
      return jsonResponse(201, {
        id: `pi_${intentCount}`,
        client_secret: `pi_secret_${intentCount}`,
        status: 'created',
        amount: body?.amount,
        currency: body?.currency,
        description: body?.description,
        callback_url: body?.callback_url,
      });
    }
    const refund = /^\/payments\/([^/]+)\/refund$/.exec(path);
    if (method === 'POST' && refund?.[1]) {
      const payment = payments.get(refund[1]);
      if (!payment || payment.status !== 'paid') return jsonResponse(400, { type: 'invalid_request_error', message: 'Payment cannot be refunded' });
      payment.status = 'refunded';
      payment.refunded = body?.amount ?? payment.amount;
      payment.refund_reference = `rf_${refund[1]}`;
      return jsonResponse(200, payment);
    }
    const fetchMatch = /^\/payments\/([^/]+)$/.exec(path);
    if (method === 'GET' && fetchMatch?.[1]) {
      const payment = payments.get(fetchMatch[1]);
      return payment ? jsonResponse(200, payment) : jsonResponse(404, { type: 'api_error', message: 'Object not found' });
    }
    return jsonResponse(404, { message: 'Unknown stub route' });
  };

  return { fetchImpl, calls, payments };
}

// ---------------------------------------------------------------------------
// Adapter contract suite
// ---------------------------------------------------------------------------

interface PlantedPayment {
  id: string;
  orderNumber: string;
  amountHalalas: number;
  currency: string;
  status: 'paid' | 'failed';
}

interface CardAdapterHarness {
  adapter: PaymentProvider;
  plant(payment: PlantedPayment): void;
}

const cardAdapterFactories: Array<{ name: string; make: () => CardAdapterHarness }> = [
  {
    name: 'MockPaymentAdapter',
    make: () => {
      const adapter = new MockPaymentAdapter();
      return {
        adapter,
        plant: (p) =>
          adapter.seedPayment({
            id: p.id,
            intentId: null,
            orderNumber: p.orderNumber,
            amountHalalas: p.amountHalalas,
            currency: p.currency,
            description: paymentDescriptionFor(p.orderNumber),
            status: p.status,
          }),
      };
    },
  },
  {
    name: 'MoyasarAdapter (stubbed fetch)',
    make: () => {
      const stub = createMoyasarStub();
      const adapter = new MoyasarAdapter({ secretKey: 'sk_test_contract', publishableKey: 'pk_test_contract', fetchImpl: stub.fetchImpl });
      return {
        adapter,
        plant: (p) =>
          stub.payments.set(p.id, {
            id: p.id,
            status: p.status,
            amount: p.amountHalalas,
            currency: p.currency,
            description: paymentDescriptionFor(p.orderNumber),
            metadata: { order_number: p.orderNumber },
            source: { type: 'creditcard', company: 'mada', message: p.status === 'failed' ? 'Insufficient funds' : 'APPROVED' },
          }),
      };
    },
  },
];

const expected: ExpectedPayment = {
  orderNumber: 'KZ-100777',
  amountHalalas: 125000,
  currency: 'SAR',
  description: paymentDescriptionFor('KZ-100777'),
  intentIds: [],
};

describe.each(cardAdapterFactories)('PaymentProvider contract: $name', ({ make }) => {
  it('creates a payment the browser must complete, with the amount locked in halalas', async () => {
    const { adapter } = make();
    const init = await adapter.createPayment({
      orderNumber: 'KZ-100777',
      method: 'card',
      amountHalalas: toHalalas(1250),
      currency: 'SAR',
      description: paymentDescriptionFor('KZ-100777'),
      callbackUrl: 'http://localhost:5180/checkout/callback?order=KZ-100777',
    });
    expect(init.provider).toBe(adapter.id);
    expect(init.nextStep).toBe('requires_action');
    expect(typeof init.intentId).toBe('string');
    expect(init.clientConfig.kind).toBe(adapter.id);
    if (init.clientConfig.kind !== 'store_counter') {
      expect(init.clientConfig.amountHalalas).toBe(125000);
    }
  });

  it('verifies a matching paid payment and rejects mismatches without confirming', async () => {
    const { adapter, plant } = make();
    plant({ id: 'pay_ok_0001', orderNumber: 'KZ-100777', amountHalalas: 125000, currency: 'SAR', status: 'paid' });
    plant({ id: 'pay_amount_01', orderNumber: 'KZ-100777', amountHalalas: 100, currency: 'SAR', status: 'paid' });
    plant({ id: 'pay_currency', orderNumber: 'KZ-100777', amountHalalas: 125000, currency: 'USD', status: 'paid' });
    plant({ id: 'pay_failed_01', orderNumber: 'KZ-100777', amountHalalas: 125000, currency: 'SAR', status: 'failed' });
    plant({ id: 'pay_other_01', orderNumber: 'KZ-999999', amountHalalas: 125000, currency: 'SAR', status: 'paid' });

    const ok = await adapter.verifyPayment('pay_ok_0001', expected);
    expect(ok).toMatchObject({ verified: true, status: 'paid', amountHalalas: 125000, currency: 'SAR' });

    const amount = await adapter.verifyPayment('pay_amount_01', expected);
    expect(amount).toMatchObject({ verified: false, status: 'mismatch', providerPaid: true });
    expect((await adapter.verifyPayment('pay_currency', expected)).status).toBe('mismatch');
    expect(await adapter.verifyPayment('pay_failed_01', expected)).toMatchObject({ verified: false, status: 'failed' });
    expect((await adapter.verifyPayment('pay_other_01', expected)).status).toBe('mismatch');
    expect((await adapter.verifyPayment('pay_missing_1', expected)).status).toBe('not_found');
  });

  it('refunds a paid payment once', async () => {
    const { adapter, plant } = make();
    plant({ id: 'pay_refund_01', orderNumber: 'KZ-100777', amountHalalas: 125000, currency: 'SAR', status: 'paid' });
    const first = await adapter.refundPayment('pay_refund_01', 125000);
    expect(first).toMatchObject({ refunded: true, transactionId: 'pay_refund_01', amountHalalas: 125000 });
    const second = await adapter.refundPayment('pay_refund_01', 125000);
    expect(second.refunded).toBe(false);
  });
});

describe('PaymentProvider contract: StorePickupPayAdapter', () => {
  it('asks for nothing online, is never confirmed by a callback, and records refunds', async () => {
    const adapter = new StorePickupPayAdapter();
    const init = await adapter.createPayment({
      orderNumber: 'KZ-100778',
      method: 'pay_at_store',
      amountHalalas: 5000,
      currency: 'SAR',
      description: paymentDescriptionFor('KZ-100778'),
      callbackUrl: '',
    });
    expect(init).toMatchObject({ provider: 'store_counter', nextStep: 'pay_on_collection', intentId: null });
    expect((await adapter.verifyPayment('anything', { ...expected, orderNumber: 'KZ-100778' })).verified).toBe(false);
    expect((await adapter.refundPayment('counter', 5000)).refunded).toBe(true);
  });
});

describe('MoyasarAdapter request format', () => {
  it('creates payment intents with Basic auth (secret key), halalas, description and callback_url', async () => {
    const stub = createMoyasarStub();
    const adapter = new MoyasarAdapter({ secretKey: 'sk_test_abc', publishableKey: 'pk_test_abc', fetchImpl: stub.fetchImpl });
    const init = await adapter.createPayment({
      orderNumber: 'KZ-100001',
      method: 'applepay',
      amountHalalas: 120050,
      currency: 'SAR',
      description: paymentDescriptionFor('KZ-100001'),
      callbackUrl: 'http://localhost:5180/checkout/callback?order=KZ-100001',
    });
    const call = stub.calls[0];
    expect(call?.method).toBe('POST');
    expect(call?.path).toBe('/payment_intents');
    expect(call?.authorization).toBe(`Basic ${Buffer.from('sk_test_abc:').toString('base64')}`);
    expect(call?.body).toEqual({
      amount: 120050,
      currency: 'SAR',
      description: 'Karizma order KZ-100001',
      callback_url: 'http://localhost:5180/checkout/callback?order=KZ-100001',
    });
    expect(init.clientConfig).toMatchObject({
      kind: 'moyasar',
      intentId: 'pi_1',
      clientSecret: 'pi_secret_1',
      publishableKey: 'pk_test_abc',
      methods: ['applepay'],
    });
    expect(JSON.stringify(init.clientConfig)).not.toContain('sk_test_abc');
  });
});

// ---------------------------------------------------------------------------
// API-level payment flows
// ---------------------------------------------------------------------------

describe('Phase 05: payment verification, webhooks and provider switching', () => {
  let productId: string;

  beforeAll(async () => {
    process.env.CARD_PAYMENT_PROVIDER = 'mock';
    process.env.EMAIL_PROVIDER = 'mock';
    process.env.MOYASAR_WEBHOOK_SECRET = WEBHOOK_SECRET;
    process.env.ORDER_TOKEN_SECRET = 'test_order_token_secret_0123456789';
    await Promise.all([OrderModel.init(), CounterModel.init()]);
  });

  beforeEach(async () => {
    mockPaymentAdapter.reset();
    mockEmailAdapter.clear();
    await ensureDefaultAttributes();
    const cat = await CategoryModel.create({ name: { ar: 'إنارة', en: 'Lighting' }, slug: 'lighting-pay-test', tier: 'category' });
    const brand = await BrandModel.create({ name: { ar: 'براند', en: 'Brand' }, slug: 'brand-pay-test' });
    const wh = await WarehouseModel.create({ code: 'riyadh', name: { ar: 'الرياض', en: 'Riyadh' }, isActive: true, sortOrder: 1 });
    const product = await ProductModel.create({
      name: { ar: 'سبوت', en: 'Spot' },
      slug: 'spot-pay-test',
      category: cat._id,
      brand: brand._id,
      basePrice: 600,
      status: 'active',
      variants: [{ sku: 'SPOT-1', warehouseStock: [{ warehouseId: wh._id, code: 'riyadh', quantity: 10 }] }],
    });
    productId = String(product._id);
    await (StorefrontSettings as unknown as { getOrCreateSingleton(): Promise<unknown> }).getOrCreateSingleton();
    await (StorefrontSettings as unknown as mongoose.Model<GenericDoc>).updateOne(
      {},
      { $set: { businessInfo: { legalName: { ar: 'كاريزما', en: 'Karizma' }, vatNumber: '300000000000003', crNumber: '', address: { ar: '', en: '' } } } },
    );
  });

  afterEach(async () => {
    await EmailService.flush();
    process.env.CARD_PAYMENT_PROVIDER = 'mock';
    PaymentService.unregister('moyasar');
  });

  async function startCardOrder(seed: number) {
    const g = signGuestId(`${String(seed).padStart(8, '0')}-2222-4000-8000-000000000000`);
    await request(app).post('/api/cart/items').set('x-guest-session', g).send({ productId, variantSku: 'SPOT-1', quantity: 1 });
    const res = await request(app)
      .post('/api/orders')
      .set('x-guest-session', g)
      .send({
        checkoutAttemptId: crypto.randomUUID(),
        customer: { name: 'Omar Ali', email: `omar.${seed}@example.com`, phone: '+966 55 123 4567' },
        fulfillmentType: 'delivery',
        address: { shortCode: 'ABCD1234', city: { ar: 'جدة', en: 'Jeddah' }, district: 'Al Rawdah', street: 'Prince Sultan St' },
        paymentMethod: 'card',
      });
    expect(res.status).toBe(201);
    return { g, orderNumber: res.body.order.orderNumber as string, body: res.body };
  }

  const verify = (g: string, orderNumber: string, paymentId: string) =>
    request(app).post(`/api/orders/${orderNumber}/verify-payment`).set('x-guest-session', g).send({ paymentId });

  const webhook = (payload: Record<string, unknown>) => request(app).post('/api/payments/webhooks/moyasar').send(payload);

  async function spotStock(): Promise<number> {
    const doc = (await ProductModel.findById(productId).lean()) as unknown as { stock: number };
    return doc.stock;
  }

  it('rejects amount mismatch, wrong currency, unpaid status and a payment from another order', async () => {
    const { g, orderNumber } = await startCardOrder(1);
    const order = await OrderModel.findOne({ orderNumber }).lean();
    const halalas = order?.pricing.totalHalalas ?? 0;
    expect(halalas).toBe(60000);
    const seed = (id: string, overrides: Partial<{ orderNumber: string; amountHalalas: number; currency: string; status: 'paid' | 'failed' }>) =>
      mockPaymentAdapter.seedPayment({
        id,
        intentId: null,
        orderNumber,
        amountHalalas: halalas,
        currency: 'SAR',
        description: paymentDescriptionFor(orderNumber),
        status: 'paid',
        ...overrides,
      });
    seed('mock_amount', { amountHalalas: halalas - 100 });
    seed('mock_currency', { currency: 'USD' });
    seed('mock_unpaid', { status: 'failed' });
    seed('mock_other', { orderNumber: 'KZ-999999' });

    for (const id of ['mock_amount', 'mock_currency', 'mock_unpaid', 'mock_other']) {
      const res = await verify(g, orderNumber, id);
      expect(res.status).toBe(200);
      expect(res.body.result).toBe('failed');
      expect(res.body.claimToken).toBeNull();
    }
    const after = await OrderModel.findOne({ orderNumber }).lean();
    expect(after?.status).toBe('pending_payment');
    expect(after?.payment.transactionId).toBeNull();
    expect(after?.invoice).toBeNull();
  });

  it('confirms once when verify and webhook are replayed (one invoice, one email, stock untouched)', async () => {
    const { g, orderNumber, body } = await startCardOrder(2);
    expect(await spotStock()).toBe(9);
    const done = await request(app).post(`/api/payments/mock/${body.payment.clientConfig.intentId}/complete`).send({ outcome: 'approve' });
    const paymentId = done.body.paymentId as string;
    const paidEvent = { id: crypto.randomUUID(), type: 'payment_paid', secret_token: WEBHOOK_SECRET, live: false, data: { id: paymentId, metadata: { order_number: orderNumber } } };

    const results = await Promise.all([verify(g, orderNumber, paymentId), webhook(paidEvent), verify(g, orderNumber, paymentId), webhook(paidEvent)]);
    for (const r of results) expect(r.status).toBe(200);
    const verifyResults = [results[0], results[2]].map((r) => r?.body.result);
    expect(verifyResults).toEqual(['confirmed', 'confirmed']);

    await EmailService.flush();
    const order = await OrderModel.findOne({ orderNumber }).lean();
    expect(order?.status).toBe('confirmed');
    expect(order?.invoice?.number).toBe('INV-000001');
    expect(order?.statusHistory.filter((h) => h.status === 'confirmed')).toHaveLength(1);
    expect((await CounterModel.findById('invoice').lean())?.seq).toBe(1);
    expect(mockEmailAdapter.outbox.filter((m) => m.tag === 'order_confirmed')).toHaveLength(1);
    expect(await spotStock()).toBe(9);
  });

  it('confirms through the webhook when the shopper closes the tab, then the callback is a replay', async () => {
    const { g, orderNumber, body } = await startCardOrder(3);
    const done = await request(app).post(`/api/payments/mock/${body.payment.clientConfig.intentId}/complete`).send({ outcome: 'approve' });

    const hook = await webhook({ type: 'payment_paid', secret_token: WEBHOOK_SECRET, data: { id: done.body.paymentId, description: paymentDescriptionFor(orderNumber) } });
    expect(hook.body.result).toBe('confirmed');

    const late = await verify(g, orderNumber, done.body.paymentId);
    expect(late.body.result).toBe('confirmed');
    expect(late.body.claimToken).toBeNull(); // already issued once, in the confirmation email
    expect(typeof late.body.trackingToken).toBe('string');
    await EmailService.flush();
    expect(mockEmailAdapter.outbox[0]?.html).toContain('/account/claim?token=');
  });

  it('rejects webhooks with a wrong or missing secret and changes nothing', async () => {
    const { orderNumber, body } = await startCardOrder(4);
    const done = await request(app).post(`/api/payments/mock/${body.payment.clientConfig.intentId}/complete`).send({ outcome: 'approve' });
    const data = { id: done.body.paymentId, metadata: { order_number: orderNumber } };

    expect((await webhook({ type: 'payment_paid', secret_token: 'wrong', data })).status).toBe(401);
    expect((await webhook({ type: 'payment_paid', data })).status).toBe(401);
    const order = await OrderModel.findOne({ orderNumber }).lean();
    expect(order?.status).toBe('pending_payment');
    expect(order?.payment.status).toBe('pending');

    // The dashboard verification handshake is acknowledged (code logged for the owner).
    expect((await webhook({ type: 'webhook_verification', data: { verification_code: '123456' } })).status).toBe(200);
  });

  it('pays through Moyasar end to end with a stubbed API (intent → 3-D Secure return → verify)', async () => {
    const stub = createMoyasarStub();
    PaymentService.register(new MoyasarAdapter({ secretKey: 'sk_test_e2e', publishableKey: 'pk_test_e2e', fetchImpl: stub.fetchImpl }));
    process.env.CARD_PAYMENT_PROVIDER = 'moyasar';
    process.env.MOYASAR_PUBLISHABLE_KEY = 'pk_test_e2e';

    const config = await request(app).get('/api/orders/payment-config');
    expect(config.body).toMatchObject({ cardProvider: 'moyasar', moyasarPublishableKey: 'pk_test_e2e' });
    expect(JSON.stringify(config.body)).not.toContain('sk_test');

    const { g, orderNumber, body } = await startCardOrder(5);
    expect(body.payment.clientConfig).toMatchObject({ kind: 'moyasar', intentId: 'pi_1', clientSecret: 'pi_secret_1', amountHalalas: 60000 });

    stub.payments.set('pay_moyasar_1', { id: 'pay_moyasar_1', status: 'paid', amount: 60000, currency: 'SAR', description: paymentDescriptionFor(orderNumber), metadata: {}, source: { type: 'creditcard', company: 'mada' } });
    const res = await verify(g, orderNumber, 'pay_moyasar_1');
    expect(res.body.result).toBe('confirmed');
    const order = await OrderModel.findOne({ orderNumber }).lean();
    expect(order?.payment).toMatchObject({ provider: 'moyasar', status: 'paid', transactionId: 'pay_moyasar_1' });
    expect(stub.calls.some((c) => c.method === 'GET' && c.path === '/payments/pay_moyasar_1')).toBe(true);
  });

  it('refunds through the order\'s recorded provider after CARD_PAYMENT_PROVIDER changes', async () => {
    const { g, orderNumber, body } = await startCardOrder(6);
    const done = await request(app).post(`/api/payments/mock/${body.payment.clientConfig.intentId}/complete`).send({ outcome: 'approve' });
    await verify(g, orderNumber, done.body.paymentId);

    const stub = createMoyasarStub();
    PaymentService.register(new MoyasarAdapter({ secretKey: 'sk_test_switch', publishableKey: 'pk_test_switch', fetchImpl: stub.fetchImpl }));
    process.env.CARD_PAYMENT_PROVIDER = 'moyasar';

    const cancelled = await request(app).post(`/api/admin/orders/${orderNumber}/cancel`).set('Authorization', `Bearer ${managerToken}`).send({});
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.payment.status).toBe('refunded');
    expect(cancelled.body.paymentProvider).toBe('mock');
    expect(mockPaymentAdapter.refundCalls).toEqual([{ transactionId: done.body.paymentId, amountHalalas: 60000 }]);
    expect(stub.calls).toHaveLength(0);

    // New orders now go to Moyasar.
    const next = await startCardOrder(7);
    expect(next.body.payment.provider).toBe('moyasar');
    expect(stub.calls.map((c) => c.path)).toEqual(['/payment_intents']);
  });

  it('never selects the mock provider in production', () => {
    const previous = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      expect(() => PaymentService.cardProviderId()).toThrow(/production/);
      expect(() => PaymentService.forProvider('mock')).toThrow(/production/);
    } finally {
      process.env.NODE_ENV = previous;
    }
  });
});
