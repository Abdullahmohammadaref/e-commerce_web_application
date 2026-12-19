/**
 * @file support.test.ts
 * @description Isolated Vitest integration suite for Phase 06 Customer Account Address Book CRUD,
 * 15-day Return vs 5-Year Warranty eligibility, order.status immutability, over-quantity guard,
 * and public contact inquiry submissions.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index.js';
import User from '../models/user.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import OrderModel from '../src/models/order.model.ts';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';
import { EmailService } from '../src/services/email/EmailService.ts';

const UserModel = User as unknown as mongoose.Model<{
  _id: mongoose.Types.ObjectId;
  email: string;
  name: string;
  role: string;
  addresses: Array<{ _id?: mongoose.Types.ObjectId; city: string; isDefault?: boolean }>;
}>;

const SettingsModel = StorefrontSettings as unknown as mongoose.Model<Record<string, unknown>>;

describe('Phase 06: Customer Portal, Saved Address Book, Returns/Warranty & Inquiries', () => {
  let customerId: string;
  let customerToken: string;

  beforeEach(async () => {
    EmailService.clearMockOutbox();
    const user = await UserModel.create({
      name: 'Noura Al-Qahtani',
      email: 'noura@example.com',
      password: 'hashed_password',
      role: 'customer',
      addresses: [],
    });
    customerId = String(user._id);
    customerToken = signJwtToken({
      userId: customerId,
      email: 'noura@example.com',
      role: 'customer',
    });
    await SettingsModel.create({
      paymentSettings: {
        cardEnabled: true,
        applePayEnabled: true,
        stcPayEnabled: true,
        payAtStoreEnabled: true,
        returnWindowDays: 15,
        maintenance: { enabled: false, message: { ar: '', en: '' } },
      },
    });
  });

  it('supports Saved Address Book CRUD and auto-promotes default address', async () => {
    const add1 = await request(app)
      .post('/api/account/addresses')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        label: 'Home',
        shortCode: 'RGUC8214',
        city: 'Riyadh',
        district: 'Al Olaya',
        street: 'King Fahd Rd',
        verification: 'short_code',
      });
    expect(add1.status).toBe(201);
    expect(add1.body.addresses.length).toBe(1);
    expect(add1.body.addresses[0].isDefault).toBe(true);
    const firstId = add1.body.addresses[0]._id as string;

    const add2 = await request(app)
      .post('/api/account/addresses')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        label: 'Office',
        city: 'Jeddah',
        street: 'Tahlia St',
        verification: 'manual',
      });
    expect(add2.status).toBe(201);
    expect(add2.body.addresses.length).toBe(2);
    const secondId = add2.body.addresses[1]._id as string;

    const setDef = await request(app)
      .patch(`/api/account/addresses/${secondId}/default`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(setDef.status).toBe(200);
    expect(setDef.body.addresses.find((a: { _id: string }) => a._id === secondId).isDefault).toBe(true);

    const del = await request(app)
      .delete(`/api/account/addresses/${secondId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(del.status).toBe(200);
    expect(del.body.addresses.length).toBe(1);
    expect(del.body.addresses[0]._id).toBe(firstId);
    expect(del.body.addresses[0].isDefault).toBe(true);
  });

  it('enforces 15-day return vs 5-year warranty eligibility, over-quantity guard, and order.status immutability', async () => {
    const fourDaysAgo = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000);
    const fourHundredDaysAgo = new Date(Date.now() - 400 * 24 * 60 * 60 * 1000);

    const makeOrder = (orderNumber: string, deliveredAt: Date) =>
      OrderModel.create({
        orderNumber,
        userId: customerId,
        customer: { name: 'Noura', email: 'noura@example.com', phone: '+966501112233' },
        fulfillmentType: 'delivery',
        status: 'delivered',
        items: [
          {
            productId: 'prod_1',
            slug: 'spot-1',
            name: { ar: 'سبوت', en: 'Spot' },
            brandName: { ar: 'كاريزما', en: 'Karizma' },
            image: '',
            variantSku: 'SP-100',
            selectedSpecs: {},
            selectedSpecDisplays: [],
            unitPrice: 100,
            quantity: 2,
            lineSubtotal: 200,
            allocations: [],
          },
        ],
        pricing: {
          currency: 'SAR',
          itemsSubtotal: 200,
          shippingFee: 0,
          discountAmount: 0,
          taxRatePercent: 15,
          priceIncludesVat: true,
          vatAmount: 26.09,
          subtotalExclVat: 173.91,
          total: 200,
          totalHalalas: 20000,
        },
        payment: {
          provider: 'mock',
          method: 'card',
          status: 'paid',
          refundedAmount: 0,
          refundedHalalas: 0,
          webhookEventsProcessed: [],
        },
        shipping: {
          provider: 'oto',
          deliveredAt,
        },
        statusHistory: [{ from: 'shipped', to: 'delivered', actorType: 'webhook', createdAt: deliveredAt }],
      });

    await makeOrder('KZ-200001', fourDaysAgo);
    await makeOrder('KZ-200002', fourHundredDaysAgo);

    // Recent order allows return of 1 unit, leaves order.status === 'delivered'
    const retOk = await request(app)
      .post('/api/returns')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderNumber: 'KZ-200001',
        type: 'return',
        items: [{ productId: 'prod_1', variantSku: 'SP-100', quantity: 1, reason: 'Changed mind' }],
      });
    expect(retOk.status).toBe(201);
    expect(retOk.body.claim.claimNumber).toMatch(/^RET-/);

    const orderAfter = await OrderModel.findOne({ orderNumber: 'KZ-200001' }).lean();
    expect(orderAfter?.status).toBe('delivered');

    // Over-quantity guard: only 1 unit remaining
    const overQty = await request(app)
      .post('/api/returns')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderNumber: 'KZ-200001',
        type: 'return',
        items: [{ productId: 'prod_1', variantSku: 'SP-100', quantity: 2, reason: 'Damaged' }],
      });
    expect(overQty.status).toBe(400);
    expect(overQty.body.code).toBe('OVER_QUANTITY');

    // 400-day-old order blocks return, allows 5-year warranty
    const oldReturn = await request(app)
      .post('/api/returns')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderNumber: 'KZ-200002',
        type: 'return',
        items: [{ productId: 'prod_1', variantSku: 'SP-100', quantity: 1, reason: 'Old' }],
      });
    expect(oldReturn.status).toBe(400);
    expect(oldReturn.body.code).toBe('RETURN_WINDOW_EXPIRED');

    const oldWarranty = await request(app)
      .post('/api/returns')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        orderNumber: 'KZ-200002',
        type: 'warranty',
        items: [{ productId: 'prod_1', variantSku: 'SP-100', quantity: 1, reason: 'Flickering driver' }],
      });
    expect(oldWarranty.status).toBe(201);
    expect(oldWarranty.body.claim.claimNumber).toMatch(/^WRN-/);
  });

  it('submits a public contact inquiry cleanly', async () => {
    const res = await request(app).post('/api/inquiries').send({
      name: 'Khaled',
      email: 'khaled@example.com',
      phone: '+966509998877',
      subject: 'Question about downlight cutout',
      message: 'Does the 12W model fit a 75mm ceiling hole?',
    });
    expect(res.status).toBe(201);
    expect(res.body.inquiry.status).toBe('new');
  });
});
