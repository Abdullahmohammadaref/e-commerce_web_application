/**
 * @file admin.test.ts
 * @description Isolated Vitest integration suite for Phase 07 Admin Dashboard metrics,
 * Option B ZATCA coupon math, single-use store-credit vouchers, warranty non-gateway resolution,
 * ERPNext HMAC inventory sync, and RBAC role guards.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index.js';
import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import Category from '../models/category.model.js';
import Brand from '../models/brand.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import OrderModel from '../src/models/order.model.ts';
import ReturnClaimModel from '../src/models/returnClaim.model.ts';
import CouponModel from '../src/models/coupon.model.ts';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';

const UserModel = User as unknown as mongoose.Model<{ _id: mongoose.Types.ObjectId; email: string }>;
const ProductModel = Product as unknown as mongoose.Model<Record<string, unknown>>;
const CategoryModel = Category as unknown as mongoose.Model<{ _id: mongoose.Types.ObjectId }>;
const BrandModel = Brand as unknown as mongoose.Model<{ _id: mongoose.Types.ObjectId }>;
const SettingsModel = StorefrontSettings as unknown as mongoose.Model<Record<string, unknown>>;

describe('Phase 07: Admin Dashboard, Promotions, Returns Execution & ERPNext Sync', () => {
  let managerToken: string;
  let employeeToken: string;
  let customerId: string;

  beforeEach(async () => {
    const cust = await UserModel.create({
      name: 'Buyer One',
      email: 'buyer@example.com',
      password: 'x',
      role: 'customer',
    });
    customerId = String(cust._id);

    managerToken = signJwtToken({
      userId: '507f191e810c19729de860aa',
      email: 'mgr@karizma.sa',
      role: 'manager',
    });
    employeeToken = signJwtToken({
      userId: '507f191e810c19729de860bb',
      email: 'emp@karizma.sa',
      role: 'employee',
    });

    await SettingsModel.create({
      taxSettings: { taxRatePercent: 15, priceIncludesVat: true },
    });
  });

  afterEach(() => {
    delete process.env.ERPNEXT_WEBHOOK_SECRET;
  });

  it('aggregates dashboard metrics and enforces manager guard on coupons/team', async () => {
    const empBlocked = await request(app)
      .get('/api/coupons')
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(empBlocked.status).toBe(403);

    const dash = await request(app)
      .get('/api/admin/dashboard?range=30d')
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(dash.status).toBe(200);
    expect(dash.body.range).toBe('30d');
    expect(typeof dash.body.grossSalesSar).toBe('number');
  });

  it('validates Option B ZATCA VAT-inclusive coupon discount', async () => {
    const createRes = await request(app)
      .post('/api/coupons')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        code: 'SAVE10',
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 100,
        maxUses: 5,
      });
    expect(createRes.status).toBe(201);

    const valRes = await request(app)
      .post('/api/coupons/validate')
      .send({ code: 'SAVE10', subtotal: 200 });
    expect(valRes.status).toBe(200);
    expect(valRes.body.discountAmount).toBe(20);
    expect(valRes.body.discountedTotal).toBe(180);
    expect(valRes.body.vatAmount).toBe(23.48);
  });

  it('blocks gateway refunds for warranties and issues single-use store-credit vouchers', async () => {
    const order = await OrderModel.create({
      orderNumber: 'KZ-300001',
      userId: customerId,
      customer: { name: 'Buyer', email: 'buyer@example.com', phone: '+966501112233' },
      fulfillmentType: 'delivery',
      status: 'delivered',
      items: [
        {
          productId: 'p1',
          slug: 'p1',
          name: { ar: 'إنارة', en: 'Light' },
          brandName: { ar: 'كاريزما', en: 'Karizma' },
          image: '',
          variantSku: 'LGT-1',
          selectedSpecs: {},
          selectedSpecDisplays: [],
          unitPrice: 150,
          quantity: 1,
          lineSubtotal: 150,
          allocations: [],
        },
      ],
      pricing: {
        currency: 'SAR',
        itemsSubtotal: 150,
        shippingFee: 0,
        discountAmount: 0,
        taxRatePercent: 15,
        priceIncludesVat: true,
        vatAmount: 19.57,
        subtotalExclVat: 130.43,
        total: 150,
        totalHalalas: 15000,
      },
      payment: {
        provider: 'mock',
        method: 'card',
        status: 'paid',
        refundedAmount: 0,
        refundedHalalas: 0,
        webhookEventsProcessed: [],
      },
      shipping: { provider: 'oto', deliveredAt: new Date() },
      statusHistory: [],
    });

    await ReturnClaimModel.create({
      claimNumber: 'WRN-100001',
      type: 'warranty',
      order: order._id,
      orderNumber: order.orderNumber,
      user: customerId,
      items: [
        {
          productId: 'p1',
          variantSku: 'LGT-1',
          nameAr: 'إنارة',
          nameEn: 'Light',
          quantity: 1,
          unitPrice: 150,
          reason: 'Driver failed',
        },
      ],
      evidencePhotos: [],
      status: 'requested',
    });

    const blocked = await request(app)
      .post('/api/admin/returns/WRN-100001/resolve')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ action: 'resolve', resolution: 'refund_gateway' });
    expect(blocked.status).toBe(400);
    expect(blocked.body.code).toBe('WARRANTY_NO_GATEWAY');

    const ok = await request(app)
      .post('/api/admin/returns/WRN-100001/resolve')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ action: 'resolve', resolution: 'store_credit' });
    expect(ok.status).toBe(200);
    expect(ok.body.claim.status).toBe('resolved');
    expect(ok.body.claim.refundReference).toMatch(/^CR-/);

    const voucher = await CouponModel.findOne({ code: ok.body.claim.refundReference }).lean();
    expect(voucher?.isStoreCredit).toBe(true);
    expect(voucher?.maxUses).toBe(1);
    expect(voucher?.discountValue).toBe(150);
  });

  it('verifies ERPNext HMAC webhook and updates SKU warehouse stock', async () => {
    process.env.ERPNEXT_WEBHOOK_SECRET = 'erp_secret_123';
    const cat = await CategoryModel.create({ name: { ar: 'إنارة', en: 'Lighting' }, slug: 'l-erp', tier: 'category' });
    const brand = await BrandModel.create({ name: { ar: 'كاريزما', en: 'Karizma' }, slug: 'k-erp' });
    await ProductModel.create({
      name: { ar: 'سبوت', en: 'Spot' },
      slug: 'spot-erp',
      category: cat._id,
      brand: brand._id,
      basePrice: 100,
      status: 'active',
      stock: 5,
      variants: [
        {
          sku: 'ERP-SKU-1',
          warehouseStock: [{ warehouseId: cat._id, code: 'jeddah1', quantity: 5 }],
        },
      ],
    });

    const body = { items: [{ sku: 'ERP-SKU-1', warehouseCode: 'jeddah1', quantity: 18 }] };
    const badSig = await request(app)
      .post('/api/webhooks/erpnext/inventory')
      .set('x-erpnext-signature', 'deadbeef')
      .send(body);
    expect(badSig.status).toBe(401);

    const goodSig = crypto
      .createHmac('sha256', 'erp_secret_123')
      .update(JSON.stringify(body))
      .digest('hex');
    const okRes = await request(app)
      .post('/api/webhooks/erpnext/inventory')
      .set('x-erpnext-signature', goodSig)
      .send(body);
    expect(okRes.status).toBe(200);
    expect(okRes.body.updated).toBe(1);

    const updated = await ProductModel.findOne({ 'variants.sku': 'ERP-SKU-1' }).lean();
    expect(updated?.stock).toBe(18);
  });

  it('serves dynamic /robots.txt and /sitemap.xml', async () => {
    const robots = await request(app).get('/robots.txt');
    expect(robots.status).toBe(200);
    expect(robots.text).toContain('Sitemap:');

    const sitemap = await request(app).get('/sitemap.xml');
    expect(sitemap.status).toBe(200);
    expect(sitemap.text).toContain('<urlset');
  });
});
