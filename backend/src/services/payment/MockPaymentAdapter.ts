/**
 * @file MockPaymentAdapter.ts
 * @description Deterministic offline payment adapter used in automated Vitest suites and
 * local development when CARD_PAYMENT_PROVIDER=mock, supporting programmable success, mismatch,
 * in-progress 3DS, partial/full refunds, and 502 refund failure scenarios.
 */

import type {
  CreatePaymentDto,
  ExpectedPayment,
  ExpiredCheckoutResult,
  PaymentConfigCheck,
  PaymentInitResult,
  PaymentProvider,
  PaymentRefundResult,
  PaymentVerificationResult,
  VerifiedGatewayPaymentStatus,
} from './PaymentProvider.ts';

interface MockPaymentRecord {
  transactionId: string;
  intentId: string;
  orderNumber: string;
  orderId: string;
  amountHalalas: number;
  currency: string;
  status: VerifiedGatewayPaymentStatus;
  refundedHalalas: number;
  cardBrand: string;
  last4: string;
  failureReason?: string;
}

export class MockPaymentAdapter implements PaymentProvider {
  readonly id = 'mock' as const;
  private payments = new Map<string, MockPaymentRecord>();
  private intents = new Map<string, { orderNumber: string; orderId: string; amountHalalas: number; status: 'created' | 'fulfilled' | 'canceled' }>();
  private forcedRefundError: string | null = null;
  private forcedExpiredOutcome = new Map<string, ExpiredCheckoutResult>();
  private counter = 0;

  configCheck(): PaymentConfigCheck {
    return { ok: true, missing: [] };
  }

  clearState(): void {
    this.payments.clear();
    this.intents.clear();
    this.forcedRefundError = null;
    this.forcedExpiredOutcome.clear();
    this.counter = 0;
  }

  setForcedRefundFailure(message: string | null): void {
    this.forcedRefundError = message;
  }

  setForcedExpiredOutcome(orderNumber: string, outcome: ExpiredCheckoutResult): void {
    this.forcedExpiredOutcome.set(orderNumber, outcome);
  }

  seedMockPayment(record: Partial<MockPaymentRecord> & { transactionId: string; orderNumber: string; orderId: string; amountHalalas: number }): void {
    this.payments.set(record.transactionId, {
      transactionId: record.transactionId,
      intentId: record.intentId || `mock_pi_${record.orderNumber}`,
      orderNumber: record.orderNumber,
      orderId: record.orderId,
      amountHalalas: record.amountHalalas,
      currency: record.currency || 'SAR',
      status: record.status || 'paid',
      refundedHalalas: record.refundedHalalas || 0,
      cardBrand: record.cardBrand || 'mada',
      last4: record.last4 || '1010',
      ...(record.failureReason ? { failureReason: record.failureReason } : {}),
    });
  }

  async createPayment(input: CreatePaymentDto): Promise<PaymentInitResult> {
    this.counter += 1;
    const intentId = `mock_pi_${input.orderNumber}_${this.counter}`;
    const clientSecret = `mock_secret_${this.counter}`;
    this.intents.set(intentId, {
      orderNumber: input.orderNumber,
      orderId: input.orderId,
      amountHalalas: input.amountHalalas,
      status: 'created',
    });

    return {
      provider: 'mock',
      intentId,
      clientSecret,
      status: 'pending',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    };
  }

  async verifyPayment(
    transactionId: string,
    expected: ExpectedPayment,
  ): Promise<PaymentVerificationResult> {
    let record = this.payments.get(transactionId);

    // Allow deterministic transaction tokens like mock_paid_<orderNumber> or mock_fail_<orderNumber>
    if (!record) {
      if (transactionId.startsWith('mock_fail_')) {
        record = {
          transactionId,
          intentId: expected.intentId || '',
          orderNumber: expected.orderNumber,
          orderId: expected.orderId,
          amountHalalas: expected.expectedAmountHalalas,
          currency: expected.currency,
          status: 'failed',
          refundedHalalas: 0,
          cardBrand: 'visa',
          last4: '0000',
          failureReason: 'Card declined by issuer',
        };
      } else {
        record = {
          transactionId,
          intentId: expected.intentId || '',
          orderNumber: expected.orderNumber,
          orderId: expected.orderId,
          amountHalalas: expected.expectedAmountHalalas,
          currency: expected.currency,
          status: 'paid',
          refundedHalalas: 0,
          cardBrand: 'mada',
          last4: '1010',
        };
      }
      this.payments.set(transactionId, record);
    }

    const amountMismatch = record.amountHalalas !== expected.expectedAmountHalalas;
    const currencyMismatch = record.currency !== expected.currency;
    const orderMismatch = record.orderNumber !== expected.orderNumber;
    const verified =
      record.status === 'paid' && !amountMismatch && !currencyMismatch && !orderMismatch;

    let failureReason = record.failureReason;
    if (!verified && !failureReason) {
      if (amountMismatch) failureReason = 'Amount mismatch';
      else if (currencyMismatch) failureReason = 'Currency mismatch';
      else if (orderMismatch) failureReason = 'Order reference mismatch';
      else failureReason = `Payment status is ${record.status}`;
    }

    return {
      verified,
      provider: 'mock',
      transactionId: record.transactionId,
      ...(record.intentId ? { intentId: record.intentId } : {}),
      status: record.status,
      amountHalalas: record.amountHalalas,
      currency: record.currency,
      refundedHalalas: record.refundedHalalas,
      cardBrand: record.cardBrand,
      last4: record.last4,
      ...(failureReason ? { failureReason } : {}),
    };
  }

  async refundPayment(
    transactionId: string,
    amountHalalas?: number,
  ): Promise<PaymentRefundResult> {
    if (this.forcedRefundError) {
      return {
        success: false,
        provider: 'mock',
        refundedAmountHalalas: 0,
        totalRefundedHalalas: 0,
        status: 'failed',
        errorMessage: this.forcedRefundError,
        errorCode: 'MOCK_REFUND_502',
      };
    }

    const record = this.payments.get(transactionId);
    if (!record) {
      return {
        success: false,
        provider: 'mock',
        refundedAmountHalalas: 0,
        totalRefundedHalalas: 0,
        status: 'failed',
        errorMessage: 'Mock transaction not found',
        errorCode: 'NOT_FOUND',
      };
    }

    const remaining = Math.max(0, record.amountHalalas - record.refundedHalalas);
    const toRefund = amountHalalas !== undefined ? Math.min(amountHalalas, remaining) : remaining;
    if (toRefund <= 0) {
      return {
        success: false,
        provider: 'mock',
        refundedAmountHalalas: 0,
        totalRefundedHalalas: record.refundedHalalas,
        status: 'failed',
        errorMessage: 'No remaining refundable balance',
        errorCode: 'ALREADY_REFUNDED',
      };
    }

    record.refundedHalalas += toRefund;
    if (record.refundedHalalas >= record.amountHalalas) {
      record.status = 'refunded';
    }

    return {
      success: true,
      provider: 'mock',
      refundTransactionId: `mock_rf_${Date.now()}`,
      refundedAmountHalalas: toRefund,
      totalRefundedHalalas: record.refundedHalalas,
      status: record.refundedHalalas >= record.amountHalalas ? 'refunded' : 'partially_refunded',
    };
  }

  async resolveExpiredCheckout(expected: ExpectedPayment): Promise<ExpiredCheckoutResult> {
    const forced = this.forcedExpiredOutcome.get(expected.orderNumber);
    if (forced) return forced;

    for (const p of this.payments.values()) {
      if (p.orderNumber === expected.orderNumber || (expected.intentId && p.intentId === expected.intentId)) {
        if (p.status === 'paid') {
          const verification = await this.verifyPayment(p.transactionId, expected);
          if (verification.verified) {
            return { outcome: 'paid', transactionId: p.transactionId, verification };
          }
        }
        if (p.status === 'initiated' || p.status === 'authorized') {
          return { outcome: 'in_progress', transactionId: p.transactionId };
        }
      }
    }

    if (expected.intentId && this.intents.has(expected.intentId)) {
      const intent = this.intents.get(expected.intentId)!;
      if (intent.status === 'created') {
        intent.status = 'canceled';
        return { outcome: 'dead', intentCanceled: true };
      }
    }

    return { outcome: 'dead', intentCanceled: false };
  }
}
