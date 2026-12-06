/**
 * @file payment.test.ts
 * @description Isolated Vitest integration suite for Phase 05 Payments, Webhooks, Missing-Key
 * Graceful Fallback, 30-Minute Sweep Reconciliation, Refund Ledger, and Manual Refunds.
 */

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
import { MoyasarAdapter } from '../src/services/payment/MoyasarAdapter.ts';
import { PaymentService } from '../src/services/payment/PaymentService.ts';
import { PaymentReconciliationService } from '../src/services/order/paymentReconciliationService.ts';
import { EmailService } from '../src/services/email/EmailService.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;
const SettingsModel = StorefrontSettings as unknown as mongoose.Model<GenericDoc>;

describe('Phase 05: Moyasar Payments, Webhooks, Sweep Reconciliation & Refund Ledger', () => {
  let staffToken: string;
  let managerToken: string;
  let prodId: string;
  let whId: string;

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
  });

  beforeEach(async () => {
    PaymentService.getMockAdapter().clearState();
    EmailService.clearMockOutbox();
    await ensureDefaultAttributes();

    const cat = await CategoryModel.create({
      name: { ar: 'إنارة', en: 'Lighting' },
      slug: 'lighting-pay-test',
      tier: 'category',
    });
    const brand = await BrandModel.create({
      name: { ar: 'فيليبس', en: 'Philips' },
      slug: 'philips-pay-test',
    });
    const wh = await WarehouseModel.create({
      code: 'riyadh_pay',
      name: { ar: 'الرياض', en: 'Riyadh' },
      city: { ar: 'الرياض', en: 'Riyadh' },
      isActive: true,
      sortOrder: 1,
    });
    whId = String(wh._id);

    const product = await ProductModel.create({
      name: { ar: 'كشاف سقف', en: 'Ceiling Spot' },
      slug: 'ceiling-spot-pay-test',
      category: cat._id,
      brand: brand._id,
      basePrice: 200,
      status: 'active',
      variants: [
        {
          sku: 'SPOT-200',
          finish: 'Black',
          cct: '3000K',
          priceAdjustment: 0,
          warehouseStock: [{ warehouseId: wh._id, code: wh.code, quantity: 10 }],
        },
      ],
    });
    prodId = String(product._id);

    await SettingsModel.create({
      staffAlertEmail: 'alerts@karizma.sa',
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.MOYASAR_PUBLISHABLE_KEY;
    delete process.env.MOYASAR_SECRET_KEY;
    delete process.env.MOYASAR_WEBHOOK_SECRET;
    delete process.env.CARD_PAYMENT_PROVIDER;
  });

  it('runs MoyasarAdapter contract suite (create intent, verify mismatches, replay guard, refund) with stubbed fetch', async () => {
    process.env.MOYASAR_PUBLISHABLE_KEY = 'pk_test_123';
    process.env.MOYASAR_SECRET_KEY = 'sk_test_456';
    const adapter = new MoyasarAdapter();
    expect(adapter.configCheck().ok).toBe(true);

    const fetchMock = vi.fn()
      // 1. Create intent
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          id: 'pi_123',
          client_secret: 'pi_secret_xyz',
          status: 'created',
          expires_at: '2026-12-08T00:00:00.000Z',
        }),
      })
      // 2. Verify valid paid payment
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_999',
          status: 'paid',
          amount: 22500,
          currency: 'SAR',
          refunded: 0,
          metadata: { order_number: 'KZ-100001', order_id: 'ord_1' },
          source: { type: 'creditcard', company: 'mada', number: 'XXXX-XXXX-XXXX-1010' },
        }),
      })
      // 3. Verify amount mismatch rejection
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_tamper',
          status: 'paid',
          amount: 100,
          currency: 'SAR',
          metadata: { order_number: 'KZ-100001' },
        }),
      })
      // 4. Verify replay across different order rejected
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_replay',
          status: 'paid',
          amount: 22500,
          currency: 'SAR',
          metadata: { order_number: 'KZ-999999' },
        }),
      })
      // 5. Partial refund
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_999',
          status: 'paid',
          amount: 22500,
          refunded: 5000,
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const created = await adapter.createPayment({
      orderId: 'ord_1',
      orderNumber: 'KZ-100001',
      method: 'card',
      amountHalalas: 22500,
      currency: 'SAR',
      description: 'Karizma Order KZ-100001',
      callbackUrl: 'https://store.example/checkout/callback?order=KZ-100001',
      customerEmail: 'buyer@example.com',
    });
    expect(created.intentId).toBe('pi_123');
    expect(created.clientSecret).toBe('pi_secret_xyz');

    const okVerify = await adapter.verifyPayment('pay_999', {
      orderId: 'ord_1',
      orderNumber: 'KZ-100001',
      expectedAmountHalalas: 22500,
      currency: 'SAR',
    });
    expect(okVerify.verified).toBe(true);
    expect(okVerify.cardBrand).toBe('mada');
    expect(okVerify.last4).toBe('1010');

    const badAmount = await adapter.verifyPayment('pay_tamper', {
      orderId: 'ord_1',
      orderNumber: 'KZ-100001',
      expectedAmountHalalas: 22500,
      currency: 'SAR',
    });
    expect(badAmount.verified).toBe(false);
    expect(badAmount.failureReason).toContain('Amount mismatch');

    const badReplay = await adapter.verifyPayment('pay_replay', {
      orderId: 'ord_1',
      orderNumber: 'KZ-100001',
      expectedAmountHalalas: 22500,
      currency: 'SAR',
    });
    expect(badReplay.verified).toBe(false);
    expect(badReplay.failureReason).toContain('Order number metadata mismatch');

    const refundRes = await adapter.refundPayment('pay_999', 5000);
    expect(refundRes.success).toBe(true);
    expect(refundRes.status).toBe('partially_refunded');
    expect(refundRes.totalRefundedHalalas).toBe(5000);
  });

  it('handles Moyasar webhooks (secret check, webhook_verification code, idempotent paid confirmation)', async () => {
    process.env.MOYASAR_WEBHOOK_SECRET = 'whsec_karizma_test';

    // Invalid secret -> 401
    const badSec = await request(app)
      .post('/api/payments/webhooks/moyasar')
      .send({ secret_token: 'wrong', type: 'payment_paid' });
    expect(badSec.status).toBe(401);

    // Webhook verification handshake returns 6-digit code
    const handshake = await request(app)
      .post('/api/payments/webhooks/moyasar')
      .send({
        secret_token: 'whsec_karizma_test',
        type: 'webhook_verification',
        data: { verification_code: '654321' },
      });
    expect(handshake.status).toBe(200);
    expect(handshake.body.verification_code).toBe('654321');

    // Create pending order
    const orderRes = await request(app).post('/api/orders').send({
      fulfillmentType: 'delivery',
      paymentMethod: 'card',
      customer: { name: 'Webhook Buyer', email: 'wh@example.com', phone: '+966501112244' },
      deliveryAddress: { shortCode: 'RRRD2929', city: 'Riyadh', verification: 'short_code' },
      items: [{ productId: prodId, variantSku: 'SPOT-200', quantity: 1 }],
    });
    const orderNum = orderRes.body.order.orderNumber as string;
    const totalHalalas = orderRes.body.order.pricing.totalHalalas as number;

    PaymentService.getMockAdapter().seedMockPayment({
      transactionId: `mock_wh_${orderNum}`,
      orderNumber: orderNum,
      orderId: orderRes.body.order._id,
      amountHalalas: totalHalalas,
      status: 'paid',
    });

    // Webhook confirms order
    const paidHook = await request(app)
      .post('/api/payments/webhooks/moyasar')
      .send({
        secret_token: 'whsec_karizma_test',
        type: 'payment_paid',
        data: {
          id: `mock_wh_${orderNum}`,
          status: 'paid',
          metadata: { order_number: orderNum },
        },
      });
    expect(paidHook.status).toBe(200);
    expect(paidHook.body.verified).toBe(true);

    // Duplicate webhook event is safely idempotent
    const dupHook = await request(app)
      .post('/api/payments/webhooks/moyasar')
      .send({
        secret_token: 'whsec_karizma_test',
        type: 'payment_paid',
        data: {
          id: `mock_wh_${orderNum}`,
          status: 'paid',
          metadata: { order_number: orderNum },
        },
      });
    expect(dupHook.status).toBe(200);
    expect(dupHook.body.duplicate).toBe(true);
  });

  it('degrades gracefully when Moyasar keys are missing in dev and enforces maintenance mode', async () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';
    process.env.CARD_PAYMENT_PROVIDER = 'moyasar';
    delete process.env.MOYASAR_PUBLISHABLE_KEY;
    delete process.env.MOYASAR_SECRET_KEY;

    const startup = await PaymentService.validateStartupConfig();
    expect(startup.onlinePaymentsAvailable).toBe(false);
    expect(startup.missing).toEqual(['MOYASAR_PUBLISHABLE_KEY', 'MOYASAR_SECRET_KEY']);

    const cfgRes = await request(app).get('/api/orders/payment-config');
    expect(cfgRes.status).toBe(200);
    expect(cfgRes.body.onlinePaymentsAvailable).toBe(false);
    expect(cfgRes.body.methods.card).toBe(false);
    expect(cfgRes.body.methods.pay_at_store).toBe(true);

    process.env.NODE_ENV = prevEnv;

    // Maintenance mode blocks new checkouts with 503
    await SettingsModel.updateOne(
      {},
      { $set: { 'paymentSettings.maintenance': { enabled: true, message: { ar: 'صيانة', en: 'Maintenance' } } } },
    );
    const maintRes = await request(app).post('/api/orders').send({
      fulfillmentType: 'pickup',
      paymentMethod: 'pay_at_store',
      pickupWarehouseId: whId,
      customer: { name: 'Maint', email: 'm@example.com', phone: '+966501112233' },
      items: [{ productId: prodId, variantSku: 'SPOT-200', quantity: 1 }],
    });
    expect(maintRes.status).toBe(503);
    expect(maintRes.body.code).toBe('MAINTENANCE_MODE');
  });

  it('reconciles expired checkouts via 30-min sweep (paid confirms, in_progress extends to 2h cap, dead releases stock)', async () => {
    const createPending = async (email: string) => {
      const r = await request(app).post('/api/orders').send({
        fulfillmentType: 'delivery',
        paymentMethod: 'card',
        customer: { name: 'Sweep User', email, phone: '+966501234567' },
        deliveryAddress: { shortCode: 'RRRD2929', city: 'Riyadh', verification: 'short_code' },
        items: [{ productId: prodId, variantSku: 'SPOT-200', quantity: 1 }],
      });
      return r.body.order as { _id: string; orderNumber: string; pricing: { totalHalalas: number } };
    };

    const paidOrd = await createPending('sweep_paid@example.com');
    const inProgOrd = await createPending('sweep_prog@example.com');
    const deadOrd = await createPending('sweep_dead@example.com');

    // Backdate expiration on all 3
    const past = new Date(Date.now() - 60_000);
    await OrderModel.updateMany({}, { $set: { reservationExpiresAt: past } });

    // 1. Gateway reports paid
    PaymentService.getMockAdapter().seedMockPayment({
      transactionId: `mock_sweep_paid_${paidOrd.orderNumber}`,
      orderNumber: paidOrd.orderNumber,
      orderId: paidOrd._id,
      amountHalalas: paidOrd.pricing.totalHalalas,
      status: 'paid',
    });
    // 2. Gateway reports in_progress
    PaymentService.getMockAdapter().setForcedExpiredOutcome(inProgOrd.orderNumber, {
      outcome: 'in_progress',
      transactionId: 'mock_3ds_pending',
      reason: '3DS pending',
    });
    // 3. Gateway reports dead
    PaymentService.getMockAdapter().setForcedExpiredOutcome(deadOrd.orderNumber, {
      outcome: 'dead',
      intentCanceled: true,
    });

    const report = await PaymentReconciliationService.reconcileExpiredCheckouts();
    expect(report.checked).toBe(3);
    expect(report.confirmed).toBe(1);
    expect(report.extended).toBe(1);
    expect(report.cancelled).toBe(1);

    const paidAfter = await OrderModel.findById(paidOrd._id).lean();
    const inProgAfter = await OrderModel.findById(inProgOrd._id).lean();
    const deadAfter = await OrderModel.findById(deadOrd._id).lean();

    expect(paidAfter?.status).toBe('confirmed');
    expect(inProgAfter?.status).toBe('pending_payment');
    expect(inProgAfter?.needsReview).toBe(true);
    expect(inProgAfter?.payment.paymentUnconfirmed).toBe(true);
    expect(deadAfter?.status).toBe('cancelled');
    expect(deadAfter?.stockReleased).toBe(true);

    // Dead order released its 1 unit back to stock (10 - 3 + 1 = 8)
    const prod = await ProductModel.findById(prodId).lean();
    expect(prod?.stock).toBe(8);
  });

  it('processes partial/full refunds with double-refund guard, 502 error persistence, manager role guard, and manual refunds', async () => {
    const orderRes = await request(app).post('/api/orders').send({
      fulfillmentType: 'delivery',
      paymentMethod: 'card',
      customer: { name: 'Refund Buyer', email: 'refund@example.com', phone: '+966501112299' },
      deliveryAddress: { shortCode: 'RRRD2929', city: 'Riyadh', verification: 'short_code' },
      items: [{ productId: prodId, variantSku: 'SPOT-200', quantity: 1 }],
    });
    const orderNum = orderRes.body.order.orderNumber as string;
    const txId = `mock_paid_${orderNum}`;
    await request(app).post(`/api/orders/${orderNum}/verify`).send({ transactionId: txId });

    // Ship and deliver order
    await request(app)
      .post(`/api/admin/orders/${orderNum}/shipment`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({});
    await request(app)
      .patch(`/api/admin/orders/${orderNum}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'delivered' });

    // Regular employee cannot refund a delivered order (403)
    const empRefund = await request(app)
      .post(`/api/admin/orders/${orderNum}/refund`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ amount: 50, mode: 'gateway', reason: 'Partial goodwill' });
    expect(empRefund.status).toBe(403);

    // Simulated 502 gateway refund failure stores refundError & alerts staff
    PaymentService.getMockAdapter().setForcedRefundFailure('Gateway timeout 502');
    const failRefund = await request(app)
      .post(`/api/admin/orders/${orderNum}/refund`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ amount: 50, mode: 'gateway', reason: 'Retry test' });
    expect(failRefund.status).toBe(502);
    expect(failRefund.body.order.payment.refundError).toContain('Gateway timeout 502');

    // Clear forced error -> Manager issues partial refund (100 SAR) -> CN-000001
    PaymentService.getMockAdapter().setForcedRefundFailure(null);
    const partialRes = await request(app)
      .post(`/api/admin/orders/${orderNum}/refund`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ amount: 100, mode: 'gateway', reason: 'Damaged diffuser' });
    expect(partialRes.status).toBe(200);
    expect(partialRes.body.order.payment.status).toBe('partially_refunded');
    expect(partialRes.body.creditNote.creditNoteNumber).toMatch(/^CN-00000\d+$/);

    // Remaining balance (125 SAR) settled via Manual Bank Transfer -> CN-000002 & refunded
    const manualRes = await request(app)
      .post(`/api/admin/orders/${orderNum}/refund`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        amount: 125,
        mode: 'bank_transfer',
        reference: 'IBAN-SA123456',
        reason: 'Final settlement',
      });
    expect(manualRes.status).toBe(200);
    expect(manualRes.body.order.payment.status).toBe('refunded');
    expect(manualRes.body.order.creditNotes.length).toBe(2);

    // Attempting extra refund beyond remaining balance fails cleanly (409)
    const doubleRefund = await request(app)
      .post(`/api/admin/orders/${orderNum}/refund`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ amount: 10, mode: 'gateway', reason: 'Duplicate' });
    expect(doubleRefund.status).toBe(409);
  });
});
