/**
 * @file MockPaymentAdapter.ts
 * @description In-memory card payment simulator for development and tests. The checkout shows an
 * Approve / Decline panel instead of the Moyasar form; never selectable when NODE_ENV=production.
 */

import crypto from 'node:crypto';
import type {
  CreatePaymentDto,
  ExpectedPayment,
  PaymentInitResult,
  PaymentProvider,
  PaymentRefundResult,
  PaymentVerificationResult,
} from '../../types/payment.ts';
import { verificationResult } from './PaymentProvider.ts';

interface MockIntent {
  id: string;
  orderNumber: string;
  amountHalalas: number;
  currency: string;
  description: string;
  callbackUrl: string;
}

export interface MockPaymentRecord {
  id: string;
  intentId: string | null;
  orderNumber: string;
  amountHalalas: number;
  currency: string;
  description: string;
  status: 'paid' | 'failed' | 'refunded';
  failureReason: string;
  refundedHalalas: number;
}

export interface MockRefundCall {
  transactionId: string;
  amountHalalas: number;
}

export class MockPaymentAdapter implements PaymentProvider {
  readonly id = 'mock' as const;
  private readonly intents = new Map<string, MockIntent>();
  private readonly payments = new Map<string, MockPaymentRecord>();
  readonly refundCalls: MockRefundCall[] = [];

  async createPayment(input: CreatePaymentDto): Promise<PaymentInitResult> {
    const intentId = `mock_pi_${crypto.randomUUID()}`;
    this.intents.set(intentId, {
      id: intentId,
      orderNumber: input.orderNumber,
      amountHalalas: input.amountHalalas,
      currency: input.currency,
      description: input.description,
      callbackUrl: input.callbackUrl,
    });
    return {
      provider: 'mock',
      nextStep: 'requires_action',
      intentId,
      clientConfig: {
        kind: 'mock',
        intentId,
        amountHalalas: input.amountHalalas,
        currency: input.currency,
        callbackUrl: input.callbackUrl,
      },
    };
  }

  /**
   * Simulates the shopper finishing the hosted payment step (the Approve / Decline buttons).
   * Returns the new payment id the browser carries back to the callback page.
   */
  completeIntent(intentId: string, outcome: 'approve' | 'decline'): MockPaymentRecord | null {
    const intent = this.intents.get(intentId);
    if (!intent) return null;
    const record: MockPaymentRecord = {
      id: `mock_pay_${crypto.randomUUID()}`,
      intentId,
      orderNumber: intent.orderNumber,
      amountHalalas: intent.amountHalalas,
      currency: intent.currency,
      description: intent.description,
      status: outcome === 'approve' ? 'paid' : 'failed',
      failureReason: outcome === 'approve' ? '' : 'Card declined by the issuing bank (simulated)',
      refundedHalalas: 0,
    };
    this.payments.set(record.id, record);
    return record;
  }

  getIntent(intentId: string): MockIntent | null {
    return this.intents.get(intentId) ?? null;
  }

  /** Test helper: plant an arbitrary provider-side payment (wrong amount, other order, …). */
  seedPayment(record: Omit<MockPaymentRecord, 'refundedHalalas' | 'failureReason'> & { failureReason?: string }): void {
    this.payments.set(record.id, { ...record, failureReason: record.failureReason ?? '', refundedHalalas: 0 });
  }

  getPayment(id: string): MockPaymentRecord | null {
    return this.payments.get(id) ?? null;
  }

  async verifyPayment(transactionId: string, expected: ExpectedPayment): Promise<PaymentVerificationResult> {
    const payment = this.payments.get(transactionId);
    if (!payment) {
      return verificationResult('not_found', transactionId, { failureReason: 'Payment not found' });
    }
    const details = {
      amountHalalas: payment.amountHalalas,
      currency: payment.currency,
      sourceType: 'mock',
    };
    if (payment.status === 'failed') {
      return verificationResult('failed', transactionId, { ...details, failureReason: payment.failureReason });
    }
    if (payment.status === 'refunded') {
      return verificationResult('failed', transactionId, { ...details, failureReason: 'Payment was refunded' });
    }
    const linked =
      payment.orderNumber === expected.orderNumber &&
      (payment.intentId === null || expected.intentIds.includes(payment.intentId));
    if (!linked) {
      return verificationResult('mismatch', transactionId, {
        ...details,
        providerPaid: true,
        failureReason: 'Payment belongs to a different order',
      });
    }
    if (payment.amountHalalas !== expected.amountHalalas) {
      return verificationResult('mismatch', transactionId, {
        ...details,
        providerPaid: true,
        failureReason: 'Paid amount does not match the order total',
      });
    }
    if (payment.currency.toUpperCase() !== expected.currency) {
      return verificationResult('mismatch', transactionId, {
        ...details,
        providerPaid: true,
        failureReason: 'Payment currency does not match',
      });
    }
    return verificationResult('paid', transactionId, details);
  }

  async refundPayment(transactionId: string, amountHalalas?: number): Promise<PaymentRefundResult> {
    const payment = this.payments.get(transactionId);
    const amount = amountHalalas ?? payment?.amountHalalas ?? 0;
    this.refundCalls.push({ transactionId, amountHalalas: amount });
    if (!payment || payment.status !== 'paid') {
      return {
        refunded: false,
        transactionId,
        amountHalalas: amount,
        refundReference: null,
        failureReason: payment ? `Payment is ${payment.status}` : 'Payment not found',
      };
    }
    payment.status = 'refunded';
    payment.refundedHalalas = amount;
    return {
      refunded: true,
      transactionId,
      amountHalalas: amount,
      refundReference: `mock_refund_${crypto.randomUUID()}`,
      failureReason: null,
    };
  }

  /** Test helper: forget every simulated intent, payment and refund. */
  reset(): void {
    this.intents.clear();
    this.payments.clear();
    this.refundCalls.length = 0;
  }
}

export default MockPaymentAdapter;
