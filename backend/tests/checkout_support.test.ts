/**
 * @file checkout_support.test.ts
 * @description Isolated Vitest integration suite for Phase 05 supporting modules:
 * Guest claim tokens & account takeover protection, MockEmailAdapter outbox, ZATCA TLV UTF-8
 * round-trip, National Address SPL -> OSM fallback chain, KSA bounds guard, and rate limiting.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { app } from '../index.js';
import User from '../models/user.model.js';
import Category from '../models/category.model.js';
import Brand from '../models/brand.model.js';
import Product from '../models/product.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import WarehouseModel from '../src/models/warehouse.model.ts';
import AddressLookupCacheModel from '../src/models/addressLookupCache.model.ts';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';
import { signGuestId } from '../src/middlewares/guestSession.ts';
import { EmailService } from '../src/services/email/EmailService.ts';
import { PaymentService } from '../src/services/payment/PaymentService.ts';
import { AddressLookupService } from '../src/services/address/AddressLookupService.ts';
import {
  decodeZatcaTlv,
  encodeZatcaTlv,
  ZatcaInvoiceService,
} from '../src/services/invoice/ZatcaInvoiceService.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;
const SettingsModel = StorefrontSettings as unknown as mongoose.Model<GenericDoc>;

describe('Phase 05: Guest Claim Security, ZATCA TLV, Email Outbox & Address Lookup Chain', () => {
  let prodId: string;

  beforeEach(async () => {
    PaymentService.getMockAdapter().clearState();
    EmailService.clearMockOutbox();
    AddressLookupService.getMockAdapter().clearCustom();
    await ensureDefaultAttributes();

    const cat = await CategoryModel.create({
      name: { ar: 'مسارات', en: 'Tracks' },
      slug: 'tracks-support-test',
      tier: 'category',
    });
    const brand = await BrandModel.create({
      name: { ar: 'أوسرام', en: 'Osram' },
      slug: 'osram-support-test',
    });
    const wh = await WarehouseModel.create({
      code: 'jeddah_sup',
      name: { ar: 'جدة', en: 'Jeddah' },
      city: { ar: 'جدة', en: 'Jeddah' },
      isActive: true,
      sortOrder: 1,
    });

    const prod = await ProductModel.create({
      name: { ar: 'مسار مغناطيسي', en: 'Magnetic Track' },
      slug: 'magnetic-track-support-test',
      category: cat._id,
      brand: brand._id,
      basePrice: 100,
      status: 'active',
      variants: [
        {
          sku: 'TRK-100',
          finish: 'Black',
          cct: '3000K',
          priceAdjustment: 0,
          warehouseStock: [{ warehouseId: wh._id, code: wh.code, quantity: 10 }],
        },
      ],
    });
    prodId = String(prod._id);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.ADDRESS_FORCE_CHAIN_IN_TEST;
    delete process.env.SPL_NATIONAL_ADDRESS_API_KEY;
  });

  it('issues single-use SHA-256 claim token for new guests and prevents account takeover on existing emails', async () => {
    // Seed an existing staff account
    const staffPasswordHash = await bcrypt.hash('Staff@123456', 10);
    await User.create({
      name: 'Existing Staff',
      email: 'staff.existing@karizma.sa',
      password: staffPasswordHash,
      role: 'employee',
      isPasswordSet: true,
    });

    const guestHeaderA = signGuestId('guest-claim-existing');
    const guestHeaderB = signGuestId('guest-claim-new');

    // 1. Existing email guest checkout MUST attach order without issuing claimToken
    const existingCheckout = await request(app)
      .post('/api/orders')
      .set('x-guest-session', guestHeaderA)
      .send({
        fulfillmentType: 'delivery',
        paymentMethod: 'card',
        customer: {
          name: 'Impersonator Attempt',
          email: 'staff.existing@karizma.sa',
          phone: '+966501112233',
        },
        deliveryAddress: { shortCode: 'RRRD2929', city: 'Riyadh', verification: 'short_code' },
        items: [{ productId: prodId, variantSku: 'TRK-100', quantity: 1 }],
      });
    expect(existingCheckout.status).toBe(201);
    const existingNum = existingCheckout.body.order.orderNumber as string;
    const existingVerify = await request(app)
      .post(`/api/orders/${existingNum}/verify`)
      .set('x-guest-session', guestHeaderA)
      .send({ transactionId: `mock_paid_${existingNum}` });
    expect(existingVerify.status).toBe(200);
    expect(existingVerify.body.claimToken).toBeUndefined();

    // 2. Unknown email guest checkout creates passwordless customer + single-use claimToken
    const newCheckout = await request(app)
      .post('/api/orders')
      .set('x-guest-session', guestHeaderB)
      .send({
        fulfillmentType: 'delivery',
        paymentMethod: 'card',
        customer: { name: 'Amina Saleh', email: 'amina.new@example.com', phone: '+966504445566' },
        deliveryAddress: { shortCode: 'RRRD2929', city: 'Riyadh', verification: 'short_code' },
        items: [{ productId: prodId, variantSku: 'TRK-100', quantity: 1 }],
      });
    expect(newCheckout.status).toBe(201);
    const newNum = newCheckout.body.order.orderNumber as string;
    const newVerify = await request(app)
      .post(`/api/orders/${newNum}/verify`)
      .set('x-guest-session', guestHeaderB)
      .send({ transactionId: `mock_paid_${newNum}` });
    expect(newVerify.status).toBe(200);
    const claimToken = newVerify.body.claimToken as string;
    expect(claimToken).toBeTruthy();

    // Unauthorized caller re-verifying without guestId or trackingToken cannot see order or claimToken
    const unauthVerify = await request(app)
      .post(`/api/orders/${newNum}/verify`)
      .send({ transactionId: `mock_paid_${newNum}` });
    expect(unauthVerify.status).toBe(200);
    expect(unauthVerify.body.verified).toBe(true);
    expect(unauthVerify.body.claimToken).toBeUndefined();
    expect(unauthVerify.body.order).toBeUndefined();

    // Raw token is NOT stored in DB (only SHA-256 hash)
    const dbGuest = await User.findOne({ email: 'amina.new@example.com' }).lean();
    expect(dbGuest?.isPasswordSet).toBe(false);
    expect(dbGuest?.claimTokenHash).toBeTruthy();
    expect(dbGuest?.claimTokenHash).not.toBe(claimToken);

    // Email outbox received confirmation email with claim link
    const outbox = EmailService.getMockOutbox();
    expect(outbox.some((e) => e.to === 'amina.new@example.com' && e.html.includes(claimToken))).toBe(
      true,
    );

    // Login fails before claiming password
    const preClaimLogin = await request(app).post('/api/auth/login').send({
      email: 'amina.new@example.com',
      password: 'AnyPassword1!',
    });
    expect(preClaimLogin.status).toBe(401);

    // Claim account sets password and issues JWT
    const claimRes = await request(app).post('/api/auth/claim').send({
      token: claimToken,
      password: 'Amina@2026Strong!',
    });
    expect(claimRes.status).toBe(200);
    expect(claimRes.body.token).toBeTruthy();

    // Replaying same claimToken fails (single-use)
    const replayClaim = await request(app).post('/api/auth/claim').send({
      token: claimToken,
      password: 'Another@2026Strong!',
    });
    expect(replayClaim.status).toBe(400);

    // Guest tracking lookup verifies orderNumber + email
    const trackRes = await request(app).get(
      `/api/orders/track?order=${newNum}&email=amina.new@example.com`,
    );
    expect(trackRes.status).toBe(200);
    expect(trackRes.body.trackingToken).toBeTruthy();

    const wrongEmailTrack = await request(app).get(
      `/api/orders/track?order=${newNum}&email=wrong@example.com`,
    );
    expect(wrongEmailTrack.status).toBe(404);
  });

  it('encodes and decodes ZATCA Phase 1 TLV Base64 QR with multi-byte Arabic UTF-8 lengths', async () => {
    const tlv = encodeZatcaTlv({
      sellerName: 'شركة كاريزما الشرق الأوسط للتجارة',
      vatNumber: '310123456700003',
      timestamp: '2026-12-07T00:00:00.000Z',
      totalWithVat: '140.00',
      vatAmount: '18.26',
    });

    const decoded = decodeZatcaTlv(tlv);
    expect(decoded.sellerName).toBe('شركة كاريزما الشرق الأوسط للتجارة');
    expect(decoded.vatNumber).toBe('310123456700003');
    expect(decoded.timestamp).toBe('2026-12-07T00:00:00.000Z');
    expect(decoded.totalWithVat).toBe('140.00');
    expect(decoded.vatAmount).toBe('18.26');

    // Unconfigured businessInfo leaves QR empty and isSimplifiedTaxInvoice = false
    const unconfiguredInv = await ZatcaInvoiceService.buildInvoiceSnapshot({
      currency: 'SAR',
      itemsSubtotal: 100,
      shippingFee: 25,
      discountAmount: 0,
      taxRatePercent: 15,
      priceIncludesVat: true,
      vatAmount: 16.3,
      subtotalExclVat: 108.7,
      total: 125,
      totalHalalas: 12500,
    });
    expect(unconfiguredInv.isSimplifiedTaxInvoice).toBe(false);
    expect(unconfiguredInv.zatcaQrBase64).toBe('');

    // Once configured in StorefrontSettings, ZATCA QR is generated automatically
    await SettingsModel.create({
      businessInfo: {
        legalName: { ar: 'شركة كاريزما', en: 'Karizma LLC' },
        vatNumber: '310123456700003',
        crNumber: '1010123456',
      },
    });
    const configuredInv = await ZatcaInvoiceService.buildInvoiceSnapshot({
      currency: 'SAR',
      itemsSubtotal: 100,
      shippingFee: 25,
      discountAmount: 0,
      taxRatePercent: 15,
      priceIncludesVat: true,
      vatAmount: 16.3,
      subtotalExclVat: 108.7,
      total: 125,
      totalHalalas: 12500,
    });
    expect(configuredInv.isSimplifiedTaxInvoice).toBe(true);
    expect(configuredInv.zatcaQrBase64).toBeTruthy();
    const roundTrip = decodeZatcaTlv(configuredInv.zatcaQrBase64);
    expect(roundTrip.sellerName).toBe('شركة كاريزما');
    expect(roundTrip.vatNumber).toBe('310123456700003');
  });

  it('handles SPL -> OSM fallback chain, quota alert, 30-day cache, KSA bounds guard, and format validation', async () => {
    // 1. Mock mode lookup & invalid short code validation
    const badShort = await request(app).get('/api/address/lookup?code=INVALID');
    expect(badShort.status).toBe(400);

    const goodShort = await request(app).get('/api/address/lookup?code=rrrd2929');
    expect(goodShort.status).toBe(200);
    expect(goodShort.body.status).toBe('ok');
    expect(goodShort.body.address.shortCode).toBe('RRRD2929');
    expect(goodShort.body.address.city.en).toBe('Riyadh');

    // 2. Coordinates outside KSA (Paris) cleanly return outside_ksa
    const outsideRes = await request(app).get('/api/address/reverse?lat=48.8566&lng=2.3522');
    expect(outsideRes.status).toBe(200);
    expect(outsideRes.body.status).toBe('outside_ksa');

    // 3. Real SPL -> OSM chain with SPL returning 429 quota -> alerts staff & falls back to OSM
    process.env.ADDRESS_FORCE_CHAIN_IN_TEST = 'true';
    process.env.SPL_NATIONAL_ADDRESS_API_KEY = 'spl_test_key';
    await SettingsModel.create({ staffAlertEmail: 'ops@karizma.sa' });

    const fetchMock = vi.fn()
      // First call: SPL reverse geocode returns 429 Quota
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        json: async () => ({}),
      })
      // Second call: OSM Nominatim reverse geocode succeeds inside SA
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          lat: '24.7136',
          lon: '46.6753',
          address: {
            road: 'Olaya Street',
            suburb: 'Al Olaya',
            city: 'Riyadh',
            postcode: '12213',
            country_code: 'sa',
          },
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const revRes = await request(app).get('/api/address/reverse?lat=24.7136&lng=46.6753');
    expect(revRes.status).toBe(200);
    expect(revRes.body.status).toBe('ok');
    expect(revRes.body.source).toBe('osm');
    expect(revRes.body.address.city.en).toBe('Riyadh');

    // Staff alert sent for SPL 429 quota
    expect(
      EmailService.getMockOutbox().some(
        (m) => m.to === 'ops@karizma.sa' && m.subject.includes('spl_quota_exceeded'),
      ),
    ).toBe(true);

    // 30-day cache prevents repeat network calls for same coords
    const cachedDoc = await AddressLookupCacheModel.findOne({ cacheKey: 'rev:24.7136:46.6753' }).lean();
    expect(cachedDoc).toBeTruthy();

    const cachedRev = await request(app).get('/api/address/reverse?lat=24.7136&lng=46.6753');
    expect(cachedRev.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
