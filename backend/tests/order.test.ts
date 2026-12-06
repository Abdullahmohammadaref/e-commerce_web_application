/**
 * @file order.test.ts
 * @description Isolated Vitest integration suite for Phase 05 Checkout & Order Pipeline:
 * quote calculation, store pickup vs express delivery, atomic concurrent stock reservation,
 * Option B VAT (items + shipping) immutability, state transitions, delivery_failed, and numbering.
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
import OrderModel from '../src/models/order.model.ts';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';
import { signGuestId } from '../src/middlewares/guestSession.ts';
import { PaymentService } from '../src/services/payment/PaymentService.ts';
import { EmailService } from '../src/services/email/EmailService.ts';
import { ShippingService } from '../src/services/shipping/ShippingService.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;
const SettingsModel = StorefrontSettings as unknown as mongoose.Model<GenericDoc>;

describe('Phase 05: Orders, Atomic Reservations, VAT & Lifecycle Pipeline', () => {
  let staffToken: string;
  let managerToken: string;
  let customerToken: string;
  let riyadhWhId: string;
  let jeddahWhId: string;
  let prodId: string;

  beforeAll(() => {
    staffToken = signJwtToken({
      userId: '507f191e810c19729de860ea',
      email: 'staff@karizma.sa',
      role: 'employee',
    });
    managerToken = signJwtToken({
      userId: '507f191e810c19729de860eb',
      email: 'manager@karizma.sa',
      role: 'manager',
    });
    customerToken = signJwtToken({
      userId: '507f191e810c19729de860ec',
      email: 'buyer@karizma.sa',
      role: 'customer',
    });
  });

  beforeEach(async () => {
    PaymentService.getMockAdapter().clearState();
    EmailService.clearMockOutbox();
    ShippingService.getMockAdapter().clearMockStatuses();
    await ensureDefaultAttributes();

    const cat = await CategoryModel.create({
      name: { ar: 'سبوت لايت', en: 'Downlights' },
      slug: 'downlights-order-test',
      tier: 'category',
    });
    const brand = await BrandModel.create({
      name: { ar: 'هايلومن', en: 'Hylumen' },
      slug: 'hylumen-order-test',
    });

    const [wh1, wh2] = await Promise.all([
      WarehouseModel.create({
        code: 'riyadh_main',
        name: { ar: 'فرع الرياض', en: 'Riyadh Store' },
        city: { ar: 'الرياض', en: 'Riyadh' },
        shortCode: 'RRRD2929',
        district: 'Al Amal',
        street: 'King Abdulaziz Road',
        otoPickupLocationCode: 'OTO_RUH_01',
        isActive: true,
        sortOrder: 1,
      }),
      WarehouseModel.create({
        code: 'jeddah_branch',
        name: { ar: 'فرع جدة', en: 'Jeddah Store' },
        city: { ar: 'جدة', en: 'Jeddah' },
        shortCode: 'JEDH4411',
        district: 'Al Rawdah',
        street: 'Prince Sultan Road',
        otoPickupLocationCode: 'OTO_JED_01',
        isActive: true,
        sortOrder: 2,
      }),
    ]);
    riyadhWhId = String(wh1._id);
    jeddahWhId = String(wh2._id);

    const product = await ProductModel.create({
      name: { ar: 'سبوت لايت 12 واط', en: '12W Deep Downlight' },
      slug: '12w-deep-downlight-order-test',
      category: cat._id,
      brand: brand._id,
      basePrice: 115,
      status: 'active',
      variants: [
        {
          sku: 'DL-12W-W',
          finish: 'White',
          cct: '3000K',
          beamAngle: '24°',
          priceAdjustment: 0,
          warehouseStock: [
            { warehouseId: wh1._id, code: wh1.code, quantity: 3 },
            { warehouseId: wh2._id, code: wh2.code, quantity: 0 },
          ],
        },
      ],
    });
    prodId = String(product._id);
  });

  it('calculates checkout quote with Option B VAT on items + shipping and evaluates pickup branch stock', async () => {
    const guestHeader = signGuestId('aaaaaaaa-1111-4000-8000-111111111111');
    await request(app)
      .post('/api/cart/items')
      .set('x-guest-session', guestHeader)
      .send({ productId: prodId, variantSku: 'DL-12W-W', quantity: 1 });

    // Delivery quote: 115 items + 25 flat shipping = 140 total -> 18.26 VAT, 121.74 excl VAT
    const deliveryQuote = await request(app)
      .post('/api/orders/quote')
      .set('x-guest-session', guestHeader)
      .send({ fulfillmentType: 'delivery' });

    expect(deliveryQuote.status).toBe(200);
    expect(deliveryQuote.body.totals.itemsSubtotal).toBe(115);
    expect(deliveryQuote.body.totals.shippingFee).toBe(25);
    expect(deliveryQuote.body.totals.total).toBe(140);
    expect(deliveryQuote.body.totals.vatAmount).toBe(18.26);
    expect(deliveryQuote.body.totals.subtotalExclVat).toBe(121.74);

    // Pickup quote: 0 shipping -> 115 total -> 15 VAT, 100 excl VAT; Riyadh enabled, Jeddah disabled
    const pickupQuote = await request(app)
      .post('/api/orders/quote')
      .set('x-guest-session', guestHeader)
      .send({ fulfillmentType: 'pickup' });

    expect(pickupQuote.status).toBe(200);
    expect(pickupQuote.body.totals.shippingFee).toBe(0);
    expect(pickupQuote.body.totals.total).toBe(115);
    expect(pickupQuote.body.totals.vatAmount).toBe(15);
    expect(pickupQuote.body.pickupBranches.length).toBe(2);

    const riyadhBranch = pickupQuote.body.pickupBranches.find((b: { _id: string }) => b._id === riyadhWhId);
    const jeddahBranch = pickupQuote.body.pickupBranches.find((b: { _id: string }) => b._id === jeddahWhId);
    expect(riyadhBranch.allItemsAvailable).toBe(true);
    expect(riyadhBranch.street).toBe('King Abdulaziz Road');
    expect(riyadhBranch.shortCode).toBe('RRRD2929');
    expect(jeddahBranch.allItemsAvailable).toBe(false);
    expect(jeddahBranch.missingItems.length).toBe(1);
  });

  it('places card order, verifies payment atomically, generates KZ- & INV- numbers, and freezes pricing snapshot', async () => {
    const guestHeader = signGuestId('bbbbbbbb-2222-4000-8000-222222222222');
    await request(app)
      .post('/api/cart/items')
      .set('x-guest-session', guestHeader)
      .send({ productId: prodId, variantSku: 'DL-12W-W', quantity: 2 });

    const createRes = await request(app)
      .post('/api/orders')
      .set('x-guest-session', guestHeader)
      .send({
        fulfillmentType: 'delivery',
        paymentMethod: 'card',
        customer: { name: 'Faisal Al-Harbi', email: 'faisal@example.com', phone: '+966501112233' },
        deliveryAddress: {
          shortCode: 'RRRD2929',
          city: 'Riyadh',
          district: 'Al Amal',
          street: 'King Abdulaziz Road',
          location: { lat: 24.65, lng: 46.71 },
          verification: 'short_code',
        },
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.order.orderNumber).toMatch(/^KZ-10000\d+$/);
    expect(createRes.body.order.status).toBe('pending_payment');
    expect(createRes.body.order.pricing.total).toBe(255); // 230 + 25 shipping
    expect(createRes.body.paymentIntent.id).toBeTruthy();

    // Stock reserved immediately (3 -> 1)
    const prodAfterReserve = await ProductModel.findById(prodId).lean();
    expect(prodAfterReserve?.stock).toBe(1);

    // Verify payment via callback endpoint
    const orderNumber = createRes.body.order.orderNumber as string;
    const verifyRes = await request(app)
      .post(`/api/orders/${orderNumber}/verify`)
      .set('x-guest-session', guestHeader)
      .send({ transactionId: `mock_paid_${orderNumber}` });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.verified).toBe(true);
    expect(verifyRes.body.order.status).toBe('confirmed');
    expect(verifyRes.body.order.payment.status).toBe('paid');
    expect(verifyRes.body.order.invoice.invoiceNumber).toMatch(/^INV-00000\d+$/);
    expect(verifyRes.body.claimToken).toBeTruthy();

    // Cart cleared after confirmation
    const cartAfter = await request(app).get('/api/cart').set('x-guest-session', guestHeader);
    expect(cartAfter.body.items.length).toBe(0);

    // Mutate StorefrontSettings taxRatePercent -> frozen order pricing remains immutable!
    await SettingsModel.updateOne({}, { $set: { 'taxSettings.taxRatePercent': 5 } });
    const fetchOrder = await request(app)
      .get(`/api/orders/${orderNumber}`)
      .set('x-guest-session', guestHeader);
    expect(fetchOrder.status).toBe(200);
    expect(fetchOrder.body.order.pricing.taxRatePercent).toBe(15);
  });

  it('prevents overselling under concurrent checkout attempts for the last item in stock', async () => {
    // Reduce Riyadh stock to strictly 1 unit
    await ProductModel.updateOne(
      { _id: prodId, 'variants.sku': 'DL-12W-W' },
      { $set: { 'variants.$.warehouseStock.0.quantity': 1, stock: 1 } },
    );

    const payload = (email: string) => ({
      fulfillmentType: 'delivery',
      paymentMethod: 'card',
      customer: { name: 'Concurrent Buyer', email, phone: '+966509998877' },
      deliveryAddress: {
        shortCode: 'RRRD2929',
        city: 'Riyadh',
        district: 'Al Amal',
        street: 'King Abdulaziz Road',
        verification: 'short_code',
      },
      items: [{ productId: prodId, variantSku: 'DL-12W-W', quantity: 1 }],
    });

    const [resA, resB] = await Promise.all([
      request(app).post('/api/orders').send(payload('race1@example.com')),
      request(app).post('/api/orders').send(payload('race2@example.com')),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([201, 409]);

    const finalProduct = await ProductModel.findById(prodId).lean();
    expect(finalProduct?.stock).toBe(0);
  });

  it('supports store pickup pay_at_store exclusively from selected branch and enforces shipment/status guards', async () => {
    // Reject pay_at_store on delivery orders
    const invalidPayAtStore = await request(app)
      .post('/api/orders')
      .send({
        fulfillmentType: 'delivery',
        paymentMethod: 'pay_at_store',
        customer: { name: 'Sami', email: 'sami@example.com', phone: '+966501231234' },
        deliveryAddress: { shortCode: 'RRRD2929', city: 'Riyadh', verification: 'short_code' },
        items: [{ productId: prodId, variantSku: 'DL-12W-W', quantity: 1 }],
      });
    expect(invalidPayAtStore.status).toBe(400);
    expect(invalidPayAtStore.body.code).toBe('PAY_AT_STORE_PICKUP_ONLY');

    // Reject pickup from Jeddah branch (0 stock)
    const emptyBranchRes = await request(app)
      .post('/api/orders')
      .send({
        fulfillmentType: 'pickup',
        paymentMethod: 'pay_at_store',
        pickupWarehouseId: jeddahWhId,
        customer: { name: 'Sami', email: 'sami@example.com', phone: '+966501231234' },
        items: [{ productId: prodId, variantSku: 'DL-12W-W', quantity: 1 }],
      });
    expect(emptyBranchRes.status).toBe(409);
    expect(emptyBranchRes.body.code).toBe('INSUFFICIENT_STOCK');

    // Succeeds on Riyadh branch
    const pickupOrderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        fulfillmentType: 'pickup',
        paymentMethod: 'pay_at_store',
        pickupWarehouseId: riyadhWhId,
        customer: { name: 'Sami', email: 'buyer@karizma.sa', phone: '+966501231234' },
        items: [{ productId: prodId, variantSku: 'DL-12W-W', quantity: 1 }],
      });
    expect(pickupOrderRes.status).toBe(201);
    expect(pickupOrderRes.body.order.status).toBe('confirmed');
    expect(pickupOrderRes.body.order.payment.status).toBe('pay_on_collection');
    const pickupNum = pickupOrderRes.body.order.orderNumber as string;

    // Pickup cannot move to shipped; moves ready_for_pickup -> delivered (marking paid)
    const readyRes = await request(app)
      .patch(`/api/admin/orders/${pickupNum}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'ready_for_pickup' });
    expect(readyRes.status).toBe(200);

    const deliveredRes = await request(app)
      .patch(`/api/admin/orders/${pickupNum}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'delivered' });
    expect(deliveredRes.status).toBe(200);
    expect(deliveredRes.body.order.payment.status).toBe('paid');

    // Delivery order: cannot mark shipped without real shipment/tracking
    const delivOrder = await request(app)
      .post('/api/orders')
      .send({
        fulfillmentType: 'delivery',
        paymentMethod: 'card',
        customer: { name: 'Noura', email: 'noura@example.com', phone: '+966502223344' },
        deliveryAddress: {
          city: 'Riyadh',
          street: 'Manual Street 5',
          location: { lat: 24.71, lng: 46.67 },
          verification: 'manual',
          needsReview: true,
        },
        items: [{ productId: prodId, variantSku: 'DL-12W-W', quantity: 1 }],
      });
    const delivNum = delivOrder.body.order.orderNumber as string;
    await request(app)
      .post(`/api/orders/${delivNum}/verify`)
      .send({ transactionId: `mock_paid_${delivNum}` });

    // Blocked from marking shipped directly without tracking
    const badShipStatus = await request(app)
      .patch(`/api/admin/orders/${delivNum}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'shipped' });
    expect(badShipStatus.status).toBe(400);
    expect(badShipStatus.body.code).toBe('SHIPMENT_REQUIRED');

    // Blocked from creating shipment while address needsReview
    const blockedShip = await request(app)
      .post(`/api/admin/orders/${delivNum}/shipment`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({});
    expect(blockedShip.status).toBe(400);
    expect(blockedShip.body.code).toBe('ADDRESS_NEEDS_REVIEW');

    // Verify address -> create shipment -> mark delivery_failed -> reship -> delivered
    const verifyAddr = await request(app)
      .post(`/api/admin/orders/${delivNum}/verify-address`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ district: 'Al Olaya' });
    expect(verifyAddr.status).toBe(200);
    expect(verifyAddr.body.order.needsReview).toBe(false);

    const shipRes = await request(app)
      .post(`/api/admin/orders/${delivNum}/shipment`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({});
    expect(shipRes.status).toBe(200);
    expect(shipRes.body.order.status).toBe('shipped');
    expect(shipRes.body.order.shipping.trackingUrl).toContain('https://');

    const failRes = await request(app)
      .patch(`/api/admin/orders/${delivNum}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'delivery_failed', note: 'Customer did not answer courier call' });
    expect(failRes.status).toBe(200);
    expect(failRes.body.order.status).toBe('delivery_failed');

    // Reship on delivery_failed
    const reshipRes = await request(app)
      .post(`/api/admin/orders/${delivNum}/shipment`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ trackingNumber: 'MOCK-RESHIP-02', trackingUrl: 'https://track.mock.example/reship-02' });
    expect(reshipRes.status).toBe(200);
    expect(reshipRes.body.order.status).toBe('shipped');
    expect(reshipRes.body.order.shipping.trackingUrl).toBe('https://track.mock.example/reship-02');

    // Sequential numbering sanity check
    const orderDoc = await OrderModel.findOne({ orderNumber: delivNum }).lean();
    expect(orderDoc?.statusHistory.length).toBeGreaterThanOrEqual(4);
  });
});
