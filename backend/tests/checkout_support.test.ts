/**
 * @file checkout_support.test.ts
 * @description Vitest in-memory suite for Phase 05 checkout support services: guest account claim tokens
 * and takeover protection, transactional email outbox and failure isolation, national address lookup
 * (mock hit/miss, MongoDB cache, adapter failure fallback, rate limit), checkout input validation, and the
 * ZATCA Phase 1 TLV QR round-trip with an Arabic seller name.
 */

import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest';
import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index.js';
import Category from '../models/category.model.js';
import Brand from '../models/brand.model.js';
import Product from '../models/product.model.js';
import User from '../models/user.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import WarehouseModel from '../src/models/warehouse.model.ts';
import OrderModel from '../src/models/order.model.ts';
import CounterModel from '../src/models/counter.model.ts';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';
import { signJwtToken, verifyJwtToken } from '../src/middlewares/authMiddleware.ts';
import { signGuestId } from '../src/middlewares/guestSession.ts';
import { EmailService, mockEmailAdapter } from '../src/services/email/EmailService.ts';
import { AddressLookupService, type AddressLookupAdapter } from '../src/services/address/AddressLookupService.ts';
import { MOCK_SAMPLE_ADDRESS } from '../src/services/address/MockAddressLookupAdapter.ts';
import { normalizeSplAddress } from '../src/services/address/SplNationalAddressAdapter.ts';
import { decodeZatcaTlv, encodeZatcaTlv, ZatcaInvoiceService } from '../src/services/invoice/ZatcaInvoiceService.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

interface UserDoc {
  _id: mongoose.Types.ObjectId;
  email: string;
  password: string;
  role: string;
  isPasswordSet: boolean;
  claimTokenHash: string | null;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;
const UserModel = User as unknown as mongoose.Model<UserDoc>;

describe('Phase 05: checkout support services', () => {
  let productId: string;
  let branchId: string;

  beforeAll(async () => {
    process.env.CARD_PAYMENT_PROVIDER = 'mock';
    process.env.EMAIL_PROVIDER = 'mock';
    process.env.ADDRESS_LOOKUP_PROVIDER = 'mock';
    process.env.PUBLIC_APP_URL = 'http://localhost:5180';
    process.env.ORDER_TOKEN_SECRET = 'test_order_token_secret_0123456789';
    process.env.ADDRESS_LOOKUP_RATE_LIMIT = '1000';
    await Promise.all([OrderModel.init(), CounterModel.init(), UserModel.init()]);
  });

  beforeEach(async () => {
    mockEmailAdapter.clear();
    AddressLookupService.setAdapterOverride(null);
    await ensureDefaultAttributes();
    const cat = await CategoryModel.create({ name: { ar: 'إنارة', en: 'Lighting' }, slug: 'lighting-support-test', tier: 'category' });
    const brand = await BrandModel.create({ name: { ar: 'براند', en: 'Brand' }, slug: 'brand-support-test' });
    const wh = await WarehouseModel.create({ code: 'riyadh', name: { ar: 'فرع الرياض', en: 'Riyadh Branch' }, isActive: true, sortOrder: 1 });
    branchId = String(wh._id);
    const product = await ProductModel.create({
      name: { ar: 'سبوت', en: 'Spot' },
      slug: 'spot-support-test',
      category: cat._id,
      brand: brand._id,
      basePrice: 80,
      status: 'active',
      variants: [{ sku: 'SPOT-S', warehouseStock: [{ warehouseId: wh._id, code: 'riyadh', quantity: 50 }] }],
    });
    productId = String(product._id);
    await (StorefrontSettings as unknown as { getOrCreateSingleton(): Promise<unknown> }).getOrCreateSingleton();
  });

  afterEach(async () => {
    await EmailService.flush();
    mockEmailAdapter.setFailing(false);
  });

  async function pickupOrder(seed: number, email: string, extra: { auth?: string } = {}) {
    const g = signGuestId(`${String(seed).padStart(8, '0')}-3333-4000-8000-000000000000`);
    const cartReq = request(app).post('/api/cart/items').set('x-guest-session', g);
    if (extra.auth) cartReq.set('Authorization', `Bearer ${extra.auth}`);
    await cartReq.send({ productId, variantSku: 'SPOT-S', quantity: 1 });
    const orderReq = request(app).post('/api/orders').set('x-guest-session', g);
    if (extra.auth) orderReq.set('Authorization', `Bearer ${extra.auth}`);
    return orderReq.send({
      checkoutAttemptId: crypto.randomUUID(),
      customer: { name: 'Huda Saleh', email, phone: '0551112222' },
      fulfillmentType: 'pickup',
      pickupWarehouseId: branchId,
      paymentMethod: 'pay_at_store',
    });
  }

  // -------------------------------------------------------------------------
  // Account claim & takeover protection
  // -------------------------------------------------------------------------

  it('creates a passwordless customer for a new email and lets the claim token work exactly once', async () => {
    const res = await pickupOrder(1, 'New.Shopper@Example.com');
    expect(res.status).toBe(201);
    expect(typeof res.body.claimToken).toBe('string');
    expect(res.body.existingAccount).toBe(false);
    expect(res.body.token).toBeUndefined();

    const user = await UserModel.findOne({ email: 'new.shopper@example.com' }).lean();
    expect(user).toMatchObject({ role: 'customer', isPasswordSet: false });
    expect(user?.claimTokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(user?.claimTokenHash).not.toBe(res.body.claimToken);

    // Random unusable password: login fails before claiming.
    expect((await request(app).post('/api/auth/login').send({ email: 'new.shopper@example.com', password: 'Karizma@2026' })).status).toBe(401);

    const weak = await request(app).post('/api/auth/claim-account').send({ token: res.body.claimToken, password: 'short' });
    expect(weak.status).toBe(400);

    const claimed = await request(app).post('/api/auth/claim-account').send({ token: res.body.claimToken, password: 'Karizma@2026' });
    expect(claimed.status).toBe(200);
    expect(verifyJwtToken(claimed.body.token).email).toBe('new.shopper@example.com');

    const reused = await request(app).post('/api/auth/claim-account').send({ token: res.body.claimToken, password: 'Another@2026' });
    expect(reused.status).toBe(400);
    expect(reused.body.code).toBe('CLAIM_TOKEN_INVALID');

    const login = await request(app).post('/api/auth/login').send({ email: 'new.shopper@example.com', password: 'Karizma@2026' });
    expect(login.status).toBe(200);
    const stored = await UserModel.findOne({ email: 'new.shopper@example.com' }).lean();
    expect(stored).toMatchObject({ isPasswordSet: true, claimTokenHash: null });
  });

  it('never returns a token or JWT when a guest uses an existing customer or staff email', async () => {
    const passwordHash = await bcrypt.hash('Owner@123456', 10);
    const [customer, staff] = await Promise.all([
      UserModel.create({ name: 'Owner', email: 'owner@example.com', password: passwordHash, role: 'customer' }),
      UserModel.create({ name: 'Boss', email: 'boss@karizma.sa', password: passwordHash, role: 'admin' }),
    ]);

    for (const [seed, email, owner] of [[2, 'OWNER@example.com', customer], [3, 'boss@karizma.sa', staff]] as const) {
      const res = await pickupOrder(seed, email);
      expect(res.status).toBe(201);
      expect(res.body.claimToken).toBeNull();
      expect(res.body.existingAccount).toBe(true);
      expect(res.body.token).toBeUndefined();
      expect(JSON.stringify(res.body)).not.toMatch(/eyJ[\w-]+\.[\w-]+\.[\w-]+/); // no JWT anywhere
      const order = await OrderModel.findOne({ orderNumber: res.body.order.orderNumber }).lean();
      expect(String(order?.user)).toBe(String(owner._id));
      expect(order?.createdAccount).toBe(false);
    }

    const untouched = await UserModel.find({ email: { $in: ['owner@example.com', 'boss@karizma.sa'] } }).lean();
    for (const u of untouched) {
      expect(u.password).toBe(passwordHash);
      expect(u.claimTokenHash ?? null).toBeNull();
    }
    expect(await UserModel.countDocuments()).toBe(2);
  });

  it('attaches orders of logged-in shoppers to their account without claim links', async () => {
    const user = await UserModel.create({ name: 'Logged', email: 'logged@example.com', password: await bcrypt.hash('Logged@12345', 10), role: 'customer' });
    const jwt = signJwtToken({ userId: String(user._id), email: 'logged@example.com', role: 'customer' });
    const res = await pickupOrder(4, 'someone.else@example.com', { auth: jwt });
    expect(res.status).toBe(201);
    expect(res.body.claimToken).toBeNull();
    const order = await OrderModel.findOne({ orderNumber: res.body.order.orderNumber }).lean();
    expect(String(order?.user)).toBe(String(user._id));
    expect(order?.guestCheckout).toBe(false);

    const mine = await request(app).get('/api/orders/mine').set('Authorization', `Bearer ${jwt}`);
    expect(mine.body.orders.map((o: { orderNumber: string }) => o.orderNumber)).toEqual([res.body.order.orderNumber]);
    const detail = await request(app).get(`/api/orders/${res.body.order.orderNumber}`).set('Authorization', `Bearer ${jwt}`);
    expect(detail.status).toBe(200);
    expect(detail.body.customer.phone).toBe('+966551112222');
  });

  it('answers register with ACCOUNT_NEEDS_ACTIVATION for passwordless accounts and keeps resend generic', async () => {
    await pickupOrder(5, 'pending@example.com');
    await EmailService.flush();
    mockEmailAdapter.clear();

    const register = await request(app).post('/api/auth/register').send({ name: 'Pending', email: 'pending@example.com', password: 'Pending@2026' });
    expect(register.status).toBe(409);
    expect(register.body.code).toBe('ACCOUNT_NEEDS_ACTIVATION');
    expect(register.body.token).toBeUndefined();

    const unknown = await request(app).post('/api/auth/claim-account/resend').send({ email: 'nobody@example.com' });
    const known = await request(app).post('/api/auth/claim-account/resend').send({ email: 'pending@example.com' });
    expect(unknown.status).toBe(200);
    expect(known.status).toBe(200);
    expect(unknown.body.message).toBe(known.body.message);

    await EmailService.flush();
    const claimEmails = mockEmailAdapter.outbox.filter((m) => m.tag === 'account_claim');
    expect(claimEmails.map((m) => m.to)).toEqual(['pending@example.com', 'pending@example.com']);
    expect(claimEmails[1]?.text).toContain('http://localhost:5180/account/claim?token=');
  });

  // -------------------------------------------------------------------------
  // Email
  // -------------------------------------------------------------------------

  it('emails the confirmation with tracking, invoice and claim links (Arabic first)', async () => {
    const res = await pickupOrder(6, 'mail.test@example.com');
    await EmailService.flush();
    const mail = mockEmailAdapter.outbox.find((m) => m.tag === 'order_confirmed');
    expect(mail?.to).toBe('mail.test@example.com');
    expect(mail?.subject).toContain(res.body.order.orderNumber);
    expect(mail?.html).toContain(`/orders/track?order=${res.body.order.orderNumber}&amp;token=`);
    expect(mail?.html).toContain(`/orders/${res.body.order.orderNumber}/invoice?token=`);
    expect(mail?.text).toContain(`/account/claim?token=${encodeURIComponent(res.body.claimToken)}`);
    expect(mail?.html.indexOf('lang="ar"')).toBeLessThan(mail?.html.indexOf('lang="en"') ?? 0);

    const trackLink = /\/orders\/track\?order=([^&]+)&token=([^\s]+)/.exec(mail?.text ?? '');
    const tracked = await request(app).get('/api/orders/track').query({ order: decodeURIComponent(trackLink?.[1] ?? ''), token: decodeURIComponent(trackLink?.[2] ?? '') });
    expect(tracked.status).toBe(200);
    expect(tracked.body.status).toBe('confirmed');
  });

  it('never fails an order because the SMTP server is down', async () => {
    mockEmailAdapter.setFailing(true);
    const res = await pickupOrder(7, 'smtp.down@example.com');
    expect(res.status).toBe(201);
    expect(res.body.order.status).toBe('confirmed');
    await EmailService.flush();
    expect(mockEmailAdapter.outbox).toHaveLength(0);
  });

  // -------------------------------------------------------------------------
  // Checkout input validation
  // -------------------------------------------------------------------------

  it('requires a valid national short address and Saudi mobile for delivery orders', async () => {
    const g = signGuestId('00000008-3333-4000-8000-000000000000');
    await request(app).post('/api/cart/items').set('x-guest-session', g).send({ productId, variantSku: 'SPOT-S', quantity: 1 });
    const base = {
      checkoutAttemptId: crypto.randomUUID(),
      customer: { name: 'Huda Saleh', email: 'huda@example.com', phone: '0551112222' },
      fulfillmentType: 'delivery',
      paymentMethod: 'card',
      address: { shortCode: 'RRRD2929', city: { ar: 'الرياض', en: 'Riyadh' }, district: 'Al Amal', street: 'Main St' },
    };
    const badCode = await request(app).post('/api/orders').set('x-guest-session', g).send({ ...base, address: { ...base.address, shortCode: 'RRR2929' } });
    expect(badCode.status).toBe(400);
    expect(badCode.body.field).toBe('address.shortCode');

    const noDistrict = await request(app).post('/api/orders').set('x-guest-session', g).send({ ...base, address: { ...base.address, district: ' ' } });
    expect(noDistrict.body.field).toBe('address.district');

    const badPhone = await request(app).post('/api/orders').set('x-guest-session', g).send({ ...base, customer: { ...base.customer, phone: '0123' } });
    expect(badPhone.body.field).toBe('customer.phone');

    const withPin = await request(app)
      .post('/api/orders')
      .set('x-guest-session', g)
      .send({ ...base, address: { ...base.address, location: { lat: 24.7136, lng: 46.6753 } } });
    expect(withPin.status).toBe(201);
    expect(withPin.body.order.address.location).toEqual({ lat: 24.7136, lng: 46.6753 });
  });

  // -------------------------------------------------------------------------
  // ZATCA TLV
  // -------------------------------------------------------------------------

  it('encodes the ZATCA QR as TLV with UTF-8 byte lengths and decodes back to the exact values', () => {
    const sellerName = 'شركة كاريزما الشرق الأوسط';
    const fields = { sellerName, vatNumber: '300000000000003', timestamp: '2026-11-27T09:30:00Z', totalWithVat: '1200.00', vatAmount: '156.52' };
    const base64 = encodeZatcaTlv(fields);
    const bytes = Buffer.from(base64, 'base64');
    expect(bytes[0]).toBe(1);
    expect(bytes[1]).toBe(Buffer.byteLength(sellerName, 'utf8'));
    expect(bytes[1]).toBeGreaterThan(sellerName.length); // Arabic letters are 2 bytes each
    expect(decodeZatcaTlv(base64)).toEqual(fields);

    const seller = ZatcaInvoiceService.sellerSnapshot({ legalName: { ar: sellerName, en: 'Karizma' }, vatNumber: '300000000000003' });
    const invoice = ZatcaInvoiceService.buildInvoice({
      number: 'INV-000001',
      issuedAt: new Date('2026-11-27T09:30:00.123Z'),
      seller,
      pricing: { itemsSubtotal: 1200, shippingFee: 0, taxRatePercent: 15, priceIncludesVat: true, vatAmount: 156.52, subtotalExclVat: 1043.48, total: 1200, totalHalalas: 120000 },
    });
    expect(decodeZatcaTlv(invoice.qrTlvBase64)).toEqual(fields);
    expect(ZatcaInvoiceService.canIssue(ZatcaInvoiceService.sellerSnapshot({ legalName: { ar: 'x' } }))).toBe(false);
  });

  it('says the invoice cannot be issued while the seller VAT number is missing, and the order still completes', async () => {
    const res = await pickupOrder(9, 'no.vat@example.com');
    expect(res.status).toBe(201);
    const invoice = await request(app).get(`/api/orders/${res.body.order.orderNumber}/invoice`).query({ token: res.body.trackingToken });
    expect(invoice.status).toBe(200);
    expect(invoice.body).toMatchObject({ canIssue: false, reason: 'MISSING_SELLER_VAT_NUMBER', invoice: null });
  });

  // -------------------------------------------------------------------------
  // National address lookup (keep the rate-limit test last)
  // -------------------------------------------------------------------------

  it('parses SPL responses defensively (longitude first, _L2 English twins, mixed casing)', () => {
    const parsed = normalizeSplAddress(
      {
        BuildingNumber: '8228',
        Street: 'طريق الملك عبدالعزيز',
        Street_L2: 'King Abdulaziz Road',
        District: 'العمل',
        District_L2: 'Al Amal',
        City: 'الرياض',
        City_L2: 'Riyadh',
        postCode: '12643',
        AdditionalNumber: '2121',
        RegionName: 'منطقة الرياض',
        ObjLatLng: '30829 46.71670870 24.65017630',
      },
      'RRRD2929',
    );
    expect(parsed).toMatchObject({ postCode: '12643', city: { ar: 'الرياض', en: 'Riyadh' }, location: { lat: 24.6501763, lng: 46.7167087 } });
  });

  it('looks up short codes through the mock, caches hits, and falls back when the adapter fails', async () => {
    const hit = await request(app).get('/api/address/lookup').query({ shortCode: 'rrrd 2929' });
    expect(hit.body).toMatchObject({ provider: 'mock', status: 'found', cached: false });
    expect(hit.body.address.city).toEqual(MOCK_SAMPLE_ADDRESS.city);

    expect((await request(app).get('/api/address/lookup').query({ shortCode: 'ABCD1234' })).body.status).toBe('not_found');
    expect((await request(app).get('/api/address/lookup').query({ shortCode: '12345678' })).body.status).toBe('invalid');
    expect((await request(app).get('/api/address/reverse').query({ lat: 24.7, lng: 46.6 })).body.status).toBe('disabled');

    let calls = 0;
    const counting: AddressLookupAdapter = {
      id: 'mock',
      async lookupShortCode() {
        calls += 1;
        return { status: 'found', address: { ...MOCK_SAMPLE_ADDRESS, shortCode: 'WXYZ5678' } };
      },
      async reverseGeocode() {
        return { status: 'not_found' };
      },
    };
    AddressLookupService.setAdapterOverride(counting);
    expect((await AddressLookupService.lookupShortCode('WXYZ5678')).status).toBe('found');
    const second = await AddressLookupService.lookupShortCode('WXYZ5678');
    expect(second).toMatchObject({ status: 'found', cached: true });
    expect(calls).toBe(1);

    const failing: AddressLookupAdapter = {
      id: 'mock',
      async lookupShortCode() {
        throw new Error('SPL responded with HTTP 500');
      },
      async reverseGeocode() {
        throw new Error('down');
      },
    };
    AddressLookupService.setAdapterOverride(failing);
    const fallback = await request(app).get('/api/address/lookup').query({ shortCode: 'QQQQ1111' });
    expect(fallback.status).toBe(200);
    expect(fallback.body.status).toBe('unavailable');
  });

  it('rate-limits address lookups with 429', async () => {
    process.env.ADDRESS_LOOKUP_RATE_LIMIT = '2';
    try {
      const statuses: number[] = [];
      for (let i = 0; i < 8; i += 1) {
        statuses.push((await request(app).get('/api/address/lookup').query({ shortCode: 'ABCD1234' })).status);
      }
      expect(statuses).toContain(429);
      expect(statuses.at(-1)).toBe(429);
    } finally {
      process.env.ADDRESS_LOOKUP_RATE_LIMIT = '1000';
    }
  });
});
