/**
 * @file shipping.test.ts
 * @description Isolated Vitest integration suite for Phase 05 OTO shipping lifecycle:
 * cached OAuth refreshToken & 401 replay, createOrder + createShipment + print AWB with
 * warehouse pickupLocationCode, timeout orderDetails recovery, opaque trackingUrl preservation,
 * missing-token manual fallback, HMAC webhooks, sync polling, and SPL->OTO short-code fallback.
 */

import crypto from 'node:crypto';
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index.js';
import Category from '../models/category.model.js';
import Brand from '../models/brand.model.js';
import Product from '../models/product.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import WarehouseModel from '../src/models/warehouse.model.ts';
import OrderModel from '../src/models/order.model.ts';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';
import { signGuestId } from '../src/middlewares/guestSession.ts';
import { EmailService } from '../src/services/email/EmailService.ts';
import { PaymentService } from '../src/services/payment/PaymentService.ts';
import { OtoCarrierAdapter } from '../src/services/shipping/OtoCarrierAdapter.ts';
import { ShippingService } from '../src/services/shipping/ShippingService.ts';
import { CarrierSyncService } from '../src/services/shipping/carrierSyncService.ts';
import { mapOtoStatusToOrderStatus } from '../src/services/shipping/otoStatusMap.ts';
import { AddressLookupService } from '../src/services/address/AddressLookupService.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;
const SettingsModel = StorefrontSettings as unknown as mongoose.Model<GenericDoc>;

function signOtoHmac(signedString: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(signedString).digest('base64');
}

function mockFetchResponse(status: number, body: unknown): Response {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => text,
    json: async () => (typeof body === 'string' ? JSON.parse(body) : body),
  } as Response;
}

describe('Phase 05: OTO Shipping Adapter, Webhooks, Sync & Address Short-Code Fallback', () => {
  let staffToken: string;
  let prodId: string;

  beforeAll(() => {
    staffToken = signJwtToken({
      userId: '507f191e810c19729de860ea',
      email: 'dispatch@karizma.sa',
      role: 'employee',
    });
  });

  const origOtoRefresh = process.env.OTO_REFRESH_TOKEN;
  const origOtoWebhookSecret = process.env.OTO_WEBHOOK_SECRET;
  const origOtoWebhookAuth = process.env.OTO_WEBHOOK_AUTH_KEY;

  beforeEach(async () => {
    delete process.env.OTO_REFRESH_TOKEN;
    delete process.env.OTO_WEBHOOK_SECRET;
    delete process.env.OTO_WEBHOOK_AUTH_KEY;
    delete process.env.SHIPPING_FORCE_OTO_IN_TEST;
    delete process.env.ADDRESS_FORCE_CHAIN_IN_TEST;
    delete process.env.SPL_NATIONAL_ADDRESS_API_KEY;
    OtoCarrierAdapter.clearTokenCache();
    PaymentService.getMockAdapter().clearState();
    EmailService.clearMockOutbox();
    ShippingService.getMockAdapter().clearMockStatuses();
    AddressLookupService.getMockAdapter().clearCustom();
    await ensureDefaultAttributes();

    const cat = await CategoryModel.create({
      name: { ar: 'إنارة', en: 'Lighting' },
      slug: 'lighting-shipping-test',
      tier: 'category',
    });
    const brand = await BrandModel.create({
      name: { ar: 'كاريـزما', en: 'Karizma' },
      slug: 'karizma-shipping-test',
    });
    const wh = await WarehouseModel.create({
      code: 'riyadh_oto_test',
      name: { ar: 'فرع الرياض', en: 'Riyadh Store' },
      city: { ar: 'الرياض', en: 'Riyadh' },
      shortCode: 'RRRD2929',
      otoPickupLocationCode: 'OTO_RUH_01',
      isActive: true,
      sortOrder: 1,
    });
    const prod = await ProductModel.create({
      name: { ar: 'سبوت لايت 15 وات', en: 'Spotlight 15W' },
      slug: 'spotlight-15w-shipping-test',
      category: cat._id,
      brand: brand._id,
      basePrice: 150,
      status: 'active',
      variants: [
        {
          sku: 'SPOT-15W-WH',
          finish: 'White',
          cct: '3000K',
          priceAdjustment: 0,
          warehouseStock: [{ warehouseId: wh._id, code: wh.code, quantity: 20 }],
        },
      ],
    });
    prodId = String(prod._id);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    OtoCarrierAdapter.clearTokenCache();
    if (origOtoRefresh !== undefined) process.env.OTO_REFRESH_TOKEN = origOtoRefresh;
    else delete process.env.OTO_REFRESH_TOKEN;
    if (origOtoWebhookSecret !== undefined) process.env.OTO_WEBHOOK_SECRET = origOtoWebhookSecret;
    else delete process.env.OTO_WEBHOOK_SECRET;
    if (origOtoWebhookAuth !== undefined) process.env.OTO_WEBHOOK_AUTH_KEY = origOtoWebhookAuth;
    else delete process.env.OTO_WEBHOOK_AUTH_KEY;
    delete process.env.OTO_BASE_URL;
    delete process.env.SHIPPING_FORCE_OTO_IN_TEST;
    delete process.env.ADDRESS_FORCE_CHAIN_IN_TEST;
    delete process.env.SPL_NATIONAL_ADDRESS_API_KEY;
  });

  async function placeConfirmedDeliveryOrder(): Promise<string> {
    const guestSessionHeader = signGuestId('guest-oto-flow');
    const createRes = await request(app)
      .post('/api/orders')
      .set('x-guest-session', guestSessionHeader)
      .send({
        fulfillmentType: 'delivery',
        paymentMethod: 'card',
        customer: { name: 'Khalid Omar', email: 'khalid@example.com', phone: '+966509988776' },
        deliveryAddress: {
          shortCode: 'RRRD2929',
          city: 'Riyadh',
          district: 'Al Amal',
          street: 'King Abdulaziz Road',
          buildingNumber: '8228',
          postCode: '12643',
          location: { lat: 24.6501, lng: 46.7167 },
          verification: 'short_code',
        },
        items: [{ productId: prodId, variantSku: 'SPOT-15W-WH', quantity: 1 }],
      });
    expect(createRes.status).toBe(201);
    const orderNumber = createRes.body.order.orderNumber as string;

    const verifyRes = await request(app)
      .post(`/api/orders/${orderNumber}/verify`)
      .set('x-guest-session', guestSessionHeader)
      .send({ transactionId: `mock_paid_${orderNumber}` });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.order.status).toBe('confirmed');
    return orderNumber;
  }

  it('caches refresh_token, handles 401 replay once, and falls back to manual when OTO_REFRESH_TOKEN is unset', async () => {
    // Missing token -> falls back gracefully to manual adapter
    expect(ShippingService.getOtoAdapter().configCheck()).toEqual({
      ok: false,
      missing: ['OTO_REFRESH_TOKEN'],
    });
    process.env.SHIPPING_FORCE_OTO_IN_TEST = 'true';
    expect(ShippingService.getActiveProvider().id).toBe('manual');

    process.env.OTO_REFRESH_TOKEN = 'perm_refresh_token_1';
    expect(ShippingService.getActiveProvider().id).toBe('oto');

    let refreshCount = 0;
    const fetchMock = vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/rest/v2/refreshToken')) {
        refreshCount += 1;
        return mockFetchResponse(200, {
          access_token: `access_tok_${refreshCount}`,
          expires_in: 3600,
          token_type: 'Bearer',
        });
      }
      if (url.endsWith('/rest/v2/orderStatus')) {
        const auth = (init?.headers as Record<string, string>)?.Authorization || '';
        // Reject first token once to verify 401 replay refreshes token and replays
        if (auth === 'Bearer access_tok_1' && refreshCount === 1) {
          return mockFetchResponse(401, { message: 'Token expired' });
        }
        return mockFetchResponse(200, {
          success: true,
          orderStatus: 'inTransit',
          trackingNumber: 'OTO-TRK-99',
        });
      }
      return mockFetchResponse(404, { message: 'Not found' });
    });

    vi.stubGlobal('fetch', fetchMock);

    // Call 1 triggers token #1 -> gets 401 -> refreshes token #2 -> succeeds
    const r1 = await OtoCarrierAdapter.authenticatedJson<{ trackingNumber: string }>(
      '/rest/v2/orderStatus',
      { method: 'POST', body: JSON.stringify({ orderId: 'KZM-1' }) },
    );
    expect(r1.trackingNumber).toBe('OTO-TRK-99');
    expect(refreshCount).toBe(2);

    // Call 2 reuses cached access_tok_2 without another refreshToken call
    const r2 = await OtoCarrierAdapter.authenticatedJson<{ trackingNumber: string }>(
      '/rest/v2/orderStatus',
      { method: 'POST', body: JSON.stringify({ orderId: 'KZM-2' }) },
    );
    expect(r2.trackingNumber).toBe('OTO-TRK-99');
    expect(refreshCount).toBe(2);
  });

  it('books OTO shipment with pickupLocationCode, preserves opaque trackingUrl, and recovers safely from timeouts via orderDetails', async () => {
    const orderNumber = await placeConfirmedDeliveryOrder();
    process.env.OTO_REFRESH_TOKEN = 'perm_refresh_book';
    process.env.SHIPPING_FORCE_OTO_IN_TEST = 'true';

    const capturedPayloads: Array<{ url: string; body?: Record<string, unknown> }> = [];
    const opaqueTrackingUrl = 'https://track.example.carrier/opaque?enc=aB3%2B==&v=2';
    let createOrderAttempts = 0;

    const fetchMock = vi.fn(async (input: string | URL, init?: RequestInit) => {
      const url = String(input);
      const parsedBody = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : undefined;
      capturedPayloads.push({ url, ...(parsedBody ? { body: parsedBody } : {}) });

      if (url.endsWith('/rest/v2/refreshToken')) {
        return mockFetchResponse(200, { access_token: 'oto_access_book', expires_in: 3600 });
      }
      if (url.endsWith('/rest/v2/createOrder')) {
        createOrderAttempts += 1;
        // Simulate gateway timeout/504 after OTO already persisted the order
        const timeoutErr = new Error('The operation was aborted due to timeout');
        timeoutErr.name = 'TimeoutError';
        throw timeoutErr;
      }
      if (url.includes('/rest/v2/orderDetails')) {
        return mockFetchResponse(200, {
          success: true,
          orderId: orderNumber,
          otoId: 'OTO-778899',
          status: 'searchingDriver',
        });
      }
      if (url.endsWith('/rest/v2/createShipment')) {
        return mockFetchResponse(200, {
          success: true,
          otoId: 'OTO-778899',
          shipmentId: 'SHP-5544',
          trackingNumber: 'SMSA-90012233',
          trackingURL: opaqueTrackingUrl,
          awbLink: `https://api.tryoto.com/rest/v2/print/${orderNumber}`,
          deliveryCompany: 'SMSA Express',
        });
      }
      return mockFetchResponse(404, {});
    });

    vi.stubGlobal('fetch', fetchMock);

    const res = await request(app)
      .post(`/api/admin/orders/${orderNumber}/shipment`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.order.status).toBe('shipped');
    expect(res.body.order.shipping.provider).toBe('oto');
    expect(res.body.order.shipping.providerOrderId).toBe('OTO-778899');
    expect(res.body.order.shipping.trackingNumber).toBe('SMSA-90012233');
    expect(res.body.order.shipping.trackingUrl).toBe(opaqueTrackingUrl);
    expect(res.body.order.shipping.carrier).toBe('SMSA Express');

    // Never retried createOrder blindly after timeout — queried orderDetails instead
    expect(createOrderAttempts).toBe(1);
    const createOrderReq = capturedPayloads.find((p) => p.url.endsWith('/rest/v2/createOrder'));
    expect(createOrderReq?.body?.pickupLocationCode).toBe('OTO_RUH_01');
  });

  it('verifies OTO webhooks (HMAC, timestamp, duplicate/out-of-order guard, shipmentError) & syncs in-flight orders', async () => {
    const orderNumber = await placeConfirmedDeliveryOrder();
    await OrderModel.updateOne(
      { orderNumber },
      {
        $set: {
          status: 'processing',
          'shipping.provider': 'oto',
          'shipping.providerOrderId': 'OTO-9012',
          'shipping.trackingNumber': 'TRK-INIT-1',
        },
      },
    );

    const secret = 'oto_wh_secret_2026';
    process.env.OTO_WEBHOOK_SECRET = secret;
    process.env.OTO_WEBHOOK_AUTH_KEY = 'oto_auth_k';
    await SettingsModel.findOneAndUpdate(
      {},
      { $set: { staffAlertEmail: 'ops@karizma.sa' } },
      { upsert: true },
    );

    const freshTs = new Date().toISOString();

    // 1. Wrong HMAC -> 401
    const badSigRes = await request(app).post('/api/shipping/webhooks/oto').send({
      authorizationKey: 'oto_auth_k',
      orderId: orderNumber,
      status: 'pickedUp',
      timestamp: freshTs,
      signature: 'invalid_base64_sig',
    });
    expect(badSigRes.status).toBe(401);

    // 2. Stale timestamp (> 10 min) -> 401
    const staleTs = new Date(Date.now() - 20 * 60 * 1000).toISOString();
    const staleRes = await request(app)
      .post('/api/shipping/webhooks/oto')
      .send({
        authorizationKey: 'oto_auth_k',
        orderId: orderNumber,
        status: 'pickedUp',
        timestamp: staleTs,
        signature: signOtoHmac(`${orderNumber}:pickedUp:${staleTs}`, secret),
      });
    expect(staleRes.status).toBe(401);

    // 3. Valid pickedUp -> transitions to shipped & saves opaque URL
    const whShippedRes = await request(app)
      .post('/api/shipping/webhooks/oto')
      .send({
        authorizationKey: 'oto_auth_k',
        orderId: orderNumber,
        status: 'pickedUp',
        deliveryCompany: 'Aramex',
        trackingNumber: 'ARX-777888',
        trackingURL: 'https://track.aramex.com/?token=opaque99',
        timestamp: freshTs,
        signature: signOtoHmac(`${orderNumber}:pickedUp:${freshTs}`, secret),
      });
    expect(whShippedRes.status).toBe(200);
    expect(whShippedRes.body.handled).toBe('orderStatus');

    let updated = await OrderModel.findOne({ orderNumber }).lean();
    expect(updated?.status).toBe('shipped');
    expect(updated?.shipping?.trackingUrl).toBe('https://track.aramex.com/?token=opaque99');

    // 4. Exact duplicate webhook ignored idempotently
    const dupRes = await request(app)
      .post('/api/shipping/webhooks/oto')
      .send({
        authorizationKey: 'oto_auth_k',
        orderId: orderNumber,
        status: 'pickedUp',
        timestamp: freshTs,
        signature: signOtoHmac(`${orderNumber}:pickedUp:${freshTs}`, secret),
      });
    expect(dupRes.status).toBe(200);
    expect(dupRes.body.duplicate).toBe(true);

    // 5. Delivered webhook -> delivered, then late out-of-order inTransit cannot regress delivered
    const tsDelivered = new Date(Date.now() + 1000).toISOString();
    await request(app)
      .post('/api/shipping/webhooks/oto')
      .send({
        authorizationKey: 'oto_auth_k',
        orderId: orderNumber,
        status: 'delivered',
        timestamp: tsDelivered,
        signature: signOtoHmac(`${orderNumber}:delivered:${tsDelivered}`, secret),
      });
    updated = await OrderModel.findOne({ orderNumber }).lean();
    expect(updated?.status).toBe('delivered');

    const tsLate = new Date(Date.now() + 2000).toISOString();
    await request(app)
      .post('/api/shipping/webhooks/oto')
      .send({
        authorizationKey: 'oto_auth_k',
        orderId: orderNumber,
        status: 'inTransit',
        timestamp: tsLate,
        signature: signOtoHmac(`${orderNumber}:inTransit:${tsLate}`, secret),
      });
    updated = await OrderModel.findOne({ orderNumber }).lean();
    expect(updated?.status).toBe('delivered');

    // 6. shipmentError webhook flags needsReview & alerts staff
    const order2 = await placeConfirmedDeliveryOrder();
    const tsErr = new Date().toISOString();
    const errRes = await request(app)
      .post('/api/shipping/webhooks/oto')
      .send({
        authorizationKey: 'oto_auth_k',
        orderId: order2,
        errorCode: 'ERR_CITY_COVERAGE',
        errorMessage: 'District not mapped',
        timestamp: tsErr,
        signature: signOtoHmac(`${order2}:ERR_CITY_COVERAGE:${tsErr}`, secret),
      });
    expect(errRes.status).toBe(200);
    expect(errRes.body.handled).toBe('shipmentError');

    const failedOrder = await OrderModel.findOne({ orderNumber: order2 }).lean();
    expect(failedOrder?.needsReview).toBe(true);
    expect(failedOrder?.shipping?.shipmentError).toContain('ERR_CITY_COVERAGE');
    expect(
      EmailService.getMockOutbox().some(
        (m) => m.to === 'ops@karizma.sa' && m.subject.includes(order2),
      ),
    ).toBe(true);

    // 7. CarrierSyncService polls in-flight orders cleanly
    await OrderModel.updateOne(
      { orderNumber: order2 },
      {
        $set: {
          status: 'shipped',
          'shipping.provider': 'oto',
          'shipping.trackingNumber': 'SYNC-TRK-1',
        },
      },
    );
    process.env.OTO_REFRESH_TOKEN = 'perm_sync_tok';
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        if (url.endsWith('/rest/v2/refreshToken')) {
          return mockFetchResponse(200, { access_token: 'sync_acc', expires_in: 3600 });
        }
        return mockFetchResponse(200, {
          success: true,
          orderStatus: 'delivered',
          trackingURL: 'https://tryoto.com/track/synced-2',
        });
      }),
    );

    const syncReport = await CarrierSyncService.syncInFlightShipments();
    expect(syncReport.checked).toBe(1);
    expect(syncReport.updated).toBe(1);
    const syncedOrder = await OrderModel.findOne({ orderNumber: order2 }).lean();
    expect(syncedOrder?.status).toBe('delivered');
    expect(syncedOrder?.shipping?.trackingUrl).toBe('https://tryoto.com/track/synced-2');

    // Centralized map sanity check
    expect(mapOtoStatusToOrderStatus('undeliveredAttempt')).toBe('delivery_failed');
  });

  it('falls back to OTO getNationalAddressFromShortCode when SPL misses/errors and caches 30 days', async () => {
    process.env.ADDRESS_FORCE_CHAIN_IN_TEST = 'true';
    process.env.SPL_NATIONAL_ADDRESS_API_KEY = 'spl_key_test';
    process.env.OTO_REFRESH_TOKEN = 'oto_addr_refresh';

    let otoShortCalls = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        if (url.includes('apina.address.gov.sa')) {
          return mockFetchResponse(500, { error: 'SPL temporarily down' });
        }
        if (url.endsWith('/rest/v2/refreshToken')) {
          return mockFetchResponse(200, { access_token: 'oto_addr_access', expires_in: 3600 });
        }
        if (url.endsWith('/rest/v2/getNationalAddressFromShortCode')) {
          otoShortCalls += 1;
          return mockFetchResponse(200, {
            success: true,
            data: {
              streetName: 'Prince Muhammad Bin Abdulaziz St',
              districtName: 'Al Rawdah',
              cityName: 'Jeddah',
              buildingName: '4411',
              zipCode: '23435',
              secondary: '7812',
              lat: '21.5619',
              lng: '39.1465',
            },
          });
        }
        return mockFetchResponse(404, {});
      }),
    );

    const res1 = await request(app).get('/api/address/lookup?code=JEDH4411');
    expect(res1.status).toBe(200);
    expect(res1.body.status).toBe('ok');
    expect(res1.body.source).toBe('oto');
    expect(res1.body.address.city.en).toBe('Jeddah');
    expect(res1.body.address.postCode).toBe('23435');
    expect(otoShortCalls).toBe(1);

    // Repeat call served from 30-day MongoDB cache without hitting OTO again
    const res2 = await request(app).get('/api/address/lookup?code=jedh4411');
    expect(res2.status).toBe(200);
    expect(otoShortCalls).toBe(1);
  });
});
