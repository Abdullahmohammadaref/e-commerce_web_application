/**
 * @file cart.test.ts
 * @description Vitest isolated in-memory test suite for Phase 04: Cart & Wishlist Engine,
 * active-warehouse stock summation & clamping, Option B ZATCA VAT extraction, configurable
 * shipping rules, 410/draft/archived unavailability flagging, guest session sync, and share tokens.
 */

import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index.js';
import Category from '../models/category.model.js';
import Brand from '../models/brand.model.js';
import Product from '../models/product.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import WarehouseModel from '../src/models/warehouse.model.ts';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';
import { signGuestId } from '../src/middlewares/guestSession.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;
const SettingsModel = StorefrontSettings as unknown as mongoose.Model<GenericDoc>;

describe('Phase 04: Cart, Wishlist, Active Warehouse Stock, ZATCA VAT & Sharing Engine', () => {
  let managerToken: string;
  let customerToken: string;
  let categoryId: string;
  let brandId: string;
  let activeWh1Id: string;
  let activeWh2Id: string;
  let inactiveWhId: string;
  let activeProductId: string;
  let outOfStockProductId: string;

  beforeAll(() => {
    managerToken = signJwtToken({
      userId: '507f191e810c19729de860eb',
      email: 'manager@karizma.sa',
      role: 'manager',
    });
    customerToken = signJwtToken({
      userId: '507f191e810c19729de860ec',
      email: 'customer@karizma.sa',
      role: 'customer',
    });
  });

  beforeEach(async () => {
    await ensureDefaultAttributes();

    const cat = await CategoryModel.create({
      name: { ar: 'سبوت لايت', en: 'Downlights' },
      slug: 'downlights-cart-test',
      tier: 'category',
    });
    categoryId = String(cat._id);

    const brand = await BrandModel.create({
      name: { ar: 'هايلومن', en: 'Hylumen' },
      slug: 'hylumen-cart-test',
    });
    brandId = String(brand._id);

    const [wh1, wh2, whInactive] = await Promise.all([
      WarehouseModel.create({
        code: 'riyadh_hub',
        name: { ar: 'مستودع الرياض', en: 'Riyadh Warehouse' },
        city: { ar: 'الرياض', en: 'Riyadh' },
        isActive: true,
        sortOrder: 1,
      }),
      WarehouseModel.create({
        code: 'jeddah_hub',
        name: { ar: 'مستودع جدة', en: 'Jeddah Warehouse' },
        city: { ar: 'جدة', en: 'Jeddah' },
        isActive: true,
        sortOrder: 2,
      }),
      WarehouseModel.create({
        code: 'closed_hub',
        name: { ar: 'مستودع مغلق', en: 'Closed Warehouse' },
        city: { ar: 'الدمام', en: 'Dammam' },
        isActive: false,
        sortOrder: 3,
      }),
    ]);

    activeWh1Id = String(wh1._id);
    activeWh2Id = String(wh2._id);
    inactiveWhId = String(whInactive._id);

    // Product with 2 active warehouses (3 + 2 = 5) and 1 inactive warehouse (99 -> must be ignored!)
    const activeProd = await ProductModel.create({
      name: { ar: 'سبوت لايت هايلومن 10 واط', en: 'Hylumen 10W Downlight' },
      slug: 'hylumen-10w-downlight-test',
      category: categoryId,
      brand: brandId,
      basePrice: 115, // 115.00 SAR VAT-inclusive (exact 100 + 15 VAT at 15%)
      status: 'active',
      variants: [
        {
          sku: 'HYL-10W-W-30K',
          finish: 'Matte White',
          cct: '3000K',
          beamAngle: '24°',
          priceAdjustment: 0,
          warehouseStock: [
            { warehouseId: wh1._id, code: wh1.code, quantity: 3 },
            { warehouseId: wh2._id, code: wh2.code, quantity: 2 },
            { warehouseId: whInactive._id, code: whInactive.code, quantity: 99 },
          ],
        },
        {
          sku: 'HYL-10W-G-30K',
          finish: 'Brushed Brass',
          cct: '3000K',
          beamAngle: '24°',
          priceAdjustment: 115, // Effective unit price = 230.00 SAR
          warehouseStock: [
            { warehouseId: wh1._id, code: wh1.code, quantity: 4 },
            { warehouseId: wh2._id, code: wh2.code, quantity: 0 },
          ],
        },
      ],
    });
    activeProductId = String(activeProd._id);

    const oosProd = await ProductModel.create({
      name: { ar: 'سبوت نافذ الكمية', en: 'Out of Stock Spot' },
      slug: 'oos-spot-test',
      category: categoryId,
      brand: brandId,
      basePrice: 80,
      status: 'active',
      variants: [
        {
          sku: 'OOS-01',
          finish: 'Matte Black',
          cct: '4000K',
          warehouseStock: [
            { warehouseId: wh1._id, code: wh1.code, quantity: 0 },
            // Even if inactive warehouse has stock, product must be treated as out of stock!
            { warehouseId: whInactive._id, code: whInactive.code, quantity: 15 },
          ],
        },
      ],
    });
    outOfStockProductId = String(oosProd._id);
  });

  it('allows public GET /api/settings/warehouses?activeOnly=true while restricting full list to staff', async () => {
    const publicActiveRes = await request(app).get('/api/settings/warehouses?activeOnly=true');
    expect(publicActiveRes.status).toBe(200);
    expect(Array.isArray(publicActiveRes.body)).toBe(true);
    expect(publicActiveRes.body.map((w: { code: string }) => w.code)).toEqual([
      'riyadh_hub',
      'jeddah_hub',
    ]);

    const unauthAllRes = await request(app).get('/api/settings/warehouses');
    expect(unauthAllRes.status).toBe(401);

    const customerAllRes = await request(app)
      .get('/api/settings/warehouses')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(customerAllRes.status).toBe(403);
  });

  it('sums active-warehouse stock only, clamps excess quantities, and rejects out-of-stock adds', async () => {
    const guestSessionToken = signGuestId('11111111-1111-4000-8000-111111111111');

    // Out-of-stock variant (0 in active warehouses, 15 in inactive) cannot be added to cart
    const oosRes = await request(app)
      .post('/api/cart/items')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: outOfStockProductId, variantSku: 'OOS-01', quantity: 1 });
    expect(oosRes.status).toBe(400);
    expect(oosRes.body.code).toBe('OUT_OF_STOCK');

    // Requesting 10 units when active warehouses sum to 5 (3 + 2, ignoring 99 inactive) -> clamped to 5
    const addRes = await request(app)
      .post('/api/cart/items')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: activeProductId, variantSku: 'HYL-10W-W-30K', quantity: 10 });

    expect(addRes.status).toBe(200);
    expect(addRes.body.items.length).toBe(1);
    expect(addRes.body.items[0].availableStock).toBe(5);
    expect(addRes.body.items[0].quantity).toBe(5);
    expect(addRes.body.items[0].unitPrice).toBe(115);
    expect(addRes.body.items[0].lineSubtotal).toBe(575);

    // Update quantity beyond stock via PUT clamps cleanly
    const updRes = await request(app)
      .put('/api/cart/items/HYL-10W-W-30K')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: activeProductId, quantity: 9 });
    expect(updRes.status).toBe(200);
    expect(updRes.body.items[0].quantity).toBe(5);
    expect(updRes.body.warnings.length).toBeGreaterThan(0);

    // Simulate warehouse stock dropping in DB from 5 -> 2; GET /api/cart clamps dynamically
    await ProductModel.updateOne(
      { _id: activeProductId, 'variants.sku': 'HYL-10W-W-30K' },
      {
        $set: {
          'variants.$.warehouseStock': [
            { warehouseId: activeWh1Id, code: 'riyadh_hub', quantity: 2 },
            { warehouseId: activeWh2Id, code: 'jeddah_hub', quantity: 0 },
            { warehouseId: inactiveWhId, code: 'closed_hub', quantity: 99 },
          ],
        },
      },
    );

    const getRes = await request(app)
      .get('/api/cart')
      .set('x-guest-session', guestSessionToken);
    expect(getRes.status).toBe(200);
    expect(getRes.body.items[0].quantity).toBe(2);
    expect(getRes.body.items[0].clamped).toBe(true);
    expect(getRes.body.items[0].lineSubtotal).toBe(230);
  });

  it('computes Option B ZATCA VAT and configurable shippingSettings dynamically', async () => {
    const guestSessionToken = signGuestId('22222222-2222-4000-8000-222222222222');

    // Default settings: taxRatePercent = 15, freeShippingEnabled = true, threshold = 500, flatFee = 25
    await request(app)
      .post('/api/cart/items')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: activeProductId, variantSku: 'HYL-10W-W-30K', quantity: 1 });

    // Subtotal = 115.00 (< 500 threshold), shipping = 25.00 (VAT-inclusive), total = 140.00
    // Phase 05: VAT is extracted from items + shipping -> 140 * 15/115 = 18.26, excl VAT = 121.74
    const belowRes = await request(app)
      .get('/api/cart')
      .set('x-guest-session', guestSessionToken);
    expect(belowRes.status).toBe(200);
    expect(belowRes.body.totals.itemsSubtotal).toBe(115);
    expect(belowRes.body.totals.taxRatePercent).toBe(15);
    expect(belowRes.body.totals.vatAmount).toBe(18.26);
    expect(belowRes.body.totals.subtotalExclVat).toBe(121.74);
    expect(belowRes.body.totals.shippingFee).toBe(25);
    expect(belowRes.body.totals.amountToFreeShipping).toBe(385);
    expect(belowRes.body.totals.freeShippingQualified).toBe(false);
    expect(belowRes.body.totals.total).toBe(140);

    // Add 4 more (total 5 * 115 = 575 >= 500) -> free shipping unlocked!
    const aboveRes = await request(app)
      .put('/api/cart/items/HYL-10W-W-30K')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: activeProductId, quantity: 5 });
    expect(aboveRes.status).toBe(200);
    expect(aboveRes.body.totals.itemsSubtotal).toBe(575);
    expect(aboveRes.body.totals.vatAmount).toBe(75);
    expect(aboveRes.body.totals.subtotalExclVat).toBe(500);
    expect(aboveRes.body.totals.shippingFee).toBe(0);
    expect(aboveRes.body.totals.freeShippingQualified).toBe(true);
    expect(aboveRes.body.totals.total).toBe(575);

    // Manager disables free shipping & changes tax rate to 20% and flat fee to 40 SAR
    const opsRes = await request(app)
      .put('/api/settings/storefront/operations')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        shippingSettings: {
          freeShippingEnabled: false,
          freeShippingThreshold: 500,
          flatShippingFee: 40,
        },
        taxSettings: {
          taxRatePercent: 20,
          priceIncludesVat: true,
        },
      });
    expect(opsRes.status).toBe(200);

    // Active cart reflects updated tax rate and flat fee (40) immediately; VAT includes shipping (615 * 20/120 = 102.5)
    const updatedCartRes = await request(app)
      .get('/api/cart')
      .set('x-guest-session', guestSessionToken);
    expect(updatedCartRes.status).toBe(200);
    expect(updatedCartRes.body.totals.taxRatePercent).toBe(20);
    expect(updatedCartRes.body.totals.vatAmount).toBe(102.5);
    expect(updatedCartRes.body.totals.subtotalExclVat).toBe(512.5);
    expect(updatedCartRes.body.totals.freeShippingEnabled).toBe(false);
    expect(updatedCartRes.body.totals.shippingFee).toBe(40);
    expect(updatedCartRes.body.totals.total).toBe(615);

    // 0% tax edge case
    await SettingsModel.updateOne({}, { $set: { 'taxSettings.taxRatePercent': 0 } });
    const zeroTaxRes = await request(app)
      .get('/api/cart')
      .set('x-guest-session', guestSessionToken);
    expect(zeroTaxRes.body.totals.taxRatePercent).toBe(0);
    expect(zeroTaxRes.body.totals.vatAmount).toBe(0);
    expect(zeroTaxRes.body.totals.subtotalExclVat).toBe(615);
  });

  it('merges guest cart into authenticated user cart seamlessly on sync/auth', async () => {
    const guestSessionToken = signGuestId('33333333-3333-4000-8000-333333333333');

    await request(app)
      .post('/api/cart/items')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: activeProductId, variantSku: 'HYL-10W-W-30K', quantity: 2 });

    // Authenticated customer syncs local item + merges existing guest cart
    const syncRes = await request(app)
      .post('/api/cart/sync')
      .set('Authorization', `Bearer ${customerToken}`)
      .set('x-guest-session', guestSessionToken)
      .send({
        items: [{ productId: activeProductId, variantSku: 'HYL-10W-G-30K', quantity: 1 }],
      });

    expect(syncRes.status).toBe(200);
    expect(syncRes.body.items.length).toBe(2);
    expect(syncRes.body.totals.itemCount).toBe(3);

    // Subsequent request with only customer JWT retains merged cart
    const userGetRes = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(userGetRes.status).toBe(200);
    expect(userGetRes.body.items.length).toBe(2);
  });

  it('supports wishlist bookmarking (including out-of-stock), move-to-cart, sharing, and unavailable product guards', async () => {
    const guestSessionToken = signGuestId('44444444-4444-4000-8000-444444444444');

    // Out-of-stock active product CAN be saved to wishlist
    const oosWishRes = await request(app)
      .post('/api/wishlist/toggle')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: outOfStockProductId, variantSku: 'OOS-01' });
    expect(oosWishRes.status).toBe(200);
    expect(oosWishRes.body.action).toBe('added');
    expect(oosWishRes.body.items[0].inStock).toBe(false);

    // In-stock variant saved to wishlist
    const activeWishRes = await request(app)
      .post('/api/wishlist/toggle')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: activeProductId, variantSku: 'HYL-10W-W-30K' });
    expect(activeWishRes.status).toBe(200);
    expect(activeWishRes.body.totalCount).toBe(2);

    // Generate public share token for wishlist
    const wishShareRes = await request(app)
      .post('/api/wishlist/share')
      .set('x-guest-session', guestSessionToken);
    expect(wishShareRes.status).toBe(200);
    expect(wishShareRes.body.shareToken).toMatch(/^KZ-WL-/);

    // Add active item to cart and generate immutable cart share snapshot
    await request(app)
      .post('/api/cart/items')
      .set('x-guest-session', guestSessionToken)
      .send({ productId: activeProductId, variantSku: 'HYL-10W-G-30K', quantity: 2 });

    const cartShareRes = await request(app)
      .post('/api/cart/share')
      .set('x-guest-session', guestSessionToken);
    expect(cartShareRes.status).toBe(201);
    expect(cartShareRes.body.shareToken).toMatch(/^KZ-CT-/);

    // Sender clears their own cart -> shared cart snapshot MUST remain intact!
    await request(app)
      .delete('/api/cart')
      .set('x-guest-session', guestSessionToken);

    const snapshotCheck = await request(app).get(`/api/cart/share/${cartShareRes.body.shareToken}`);
    expect(snapshotCheck.status).toBe(200);
    expect(snapshotCheck.body.totalCount).toBe(1);
    expect(snapshotCheck.body.items[0].quantity).toBe(2);

    // Archive one product in DB -> shared wishlist & shared cart flag it unavailable without leaking price
    await ProductModel.updateOne({ _id: activeProductId }, { $set: { status: 'archived' } });

    const sharedWishPublic = await request(app).get(
      `/api/wishlist/share/${wishShareRes.body.shareToken}`,
    );
    expect(sharedWishPublic.status).toBe(200);
    expect(sharedWishPublic.body.totalCount).toBe(2);
    expect(sharedWishPublic.body.unavailableCount).toBe(1);
    expect(sharedWishPublic.body.availableCount).toBe(1);

    const archivedWishItem = sharedWishPublic.body.items.find(
      (i: { productId: string }) => i.productId === activeProductId,
    );
    expect(archivedWishItem.isAvailable).toBe(false);
    expect(archivedWishItem.unavailableReason).toBe('archived');
    expect(archivedWishItem.unitPrice).toBe(0);

    // Reactivate product and test move-all-to-cart skips OOS item and moves in-stock item cleanly
    await ProductModel.updateOne({ _id: activeProductId }, { $set: { status: 'active' } });
    const moveRes = await request(app)
      .post('/api/wishlist/move-to-cart')
      .set('x-guest-session', guestSessionToken)
      .send({ moveAll: true });

    expect(moveRes.status).toBe(200);
    expect(moveRes.body.movedCount).toBe(1);
    expect(moveRes.body.skippedOutOfStock).toBe(1);
    expect(moveRes.body.cart.items.length).toBe(1);
    expect(moveRes.body.cart.items[0].variantSku).toBe('HYL-10W-W-30K');
  });
});
