/**
 * @file StorePickupPayAdapter.ts
 * @description "Pay at the store when you collect" adapter: nothing is charged online, staff mark the
 * order paid at the counter, and a refund is only recorded (cash/terminal refunds happen in store).
 */

import type {
  CreatePaymentDto,
  ExpectedPayment,
  PaymentInitResult,
  PaymentProvider,
  PaymentRefundResult,
  PaymentVerificationResult,
} from '../../types/payment.ts';
import { verificationResult } from './PaymentProvider.ts';

export class StorePickupPayAdapter implements PaymentProvider {
  readonly id = 'store_counter' as const;

  async createPayment(_input: CreatePaymentDto): Promise<PaymentInitResult> {
    return {
      provider: 'store_counter',
      nextStep: 'pay_on_collection',
      intentId: null,
      clientConfig: { kind: 'store_counter' },
    };
  }

  async verifyPayment(transactionId: string, _expected: ExpectedPayment): Promise<PaymentVerificationResult> {
    // Counter payments are confirmed by staff ("Mark paid"), never by an online callback.
    return verificationResult('pending', transactionId, {
      failureReason: 'Paid at the store counter; staff confirm it in the admin console',
    });
  }

  async refundPayment(transactionId: string, amountHalalas?: number): Promise<PaymentRefundResult> {
    return {
      refunded: true,
      transactionId,
      amountHalalas: amountHalalas ?? 0,
      refundReference: 'store-counter-refund',
      failureReason: null,
    };
  }
}

export default StorePickupPayAdapter;
