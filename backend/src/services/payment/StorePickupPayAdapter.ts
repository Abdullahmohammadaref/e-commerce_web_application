/**
 * @file StorePickupPayAdapter.ts
 * @description Pay-at-store payment adapter handling store pickup counter collection
 * ('pay_on_collection') and counter refund settlements.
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
} from './PaymentProvider.ts';

export class StorePickupPayAdapter implements PaymentProvider {
  readonly id = 'store_counter' as const;

  configCheck(): PaymentConfigCheck {
    return { ok: true, missing: [] };
  }

  async createPayment(input: CreatePaymentDto): Promise<PaymentInitResult> {
    return {
      provider: 'store_counter',
      transactionId: `store_${input.orderNumber}`,
      status: 'pay_on_collection',
    };
  }

  async verifyPayment(
    transactionId: string,
    expected: ExpectedPayment,
  ): Promise<PaymentVerificationResult> {
    return {
      verified: true,
      provider: 'store_counter',
      transactionId: transactionId || `store_${expected.orderNumber}`,
      status: 'pay_on_collection',
      amountHalalas: expected.expectedAmountHalalas,
      currency: expected.currency,
      refundedHalalas: 0,
    };
  }

  async refundPayment(
    transactionId: string,
    amountHalalas?: number,
  ): Promise<PaymentRefundResult> {
    return {
      success: true,
      provider: 'store_counter',
      refundTransactionId: `store_rf_${transactionId || Date.now()}`,
      refundedAmountHalalas: amountHalalas || 0,
      totalRefundedHalalas: amountHalalas || 0,
      status: 'refunded',
    };
  }

  async resolveExpiredCheckout(): Promise<ExpiredCheckoutResult> {
    return {
      outcome: 'unsupported',
      reason: 'Store pickup counter payments do not expire online',
    };
  }
}
