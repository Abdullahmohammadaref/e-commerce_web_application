/**
 * @file payment.ts
 * @description Strictly typed payment contracts for Phase 05 single-provider Moyasar checkout,
 * store pickup payments, mock test adapter, payment settings, and refund/reconciliation results.
 */

import type { BilingualText } from './catalog.ts';

export type PaymentMethod = 'card' | 'applepay' | 'stcpay' | 'pay_at_store';

export type PaymentProviderId = 'moyasar' | 'mock' | 'store_counter';

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'pay_on_collection'
  | 'partially_refunded'
  | 'refunded'
  | 'cancelled';

export interface PaymentConfigCheck {
  ok: boolean;
  missing: string[];
}

export interface CreatePaymentDto {
  orderId: string;
  orderNumber: string;
  method: PaymentMethod;
  amountHalalas: number;
  currency: 'SAR';
  description: string;
  callbackUrl: string;
  customerEmail: string;
  metadata?: Record<string, string>;
}

export interface PaymentInitResult {
  provider: PaymentProviderId;
  intentId?: string;
  clientSecret?: string;
  transactionId?: string;
  status: PaymentStatus;
  expiresAt?: Date;
  raw?: Record<string, unknown>;
}

export interface ExpectedPayment {
  orderId: string;
  orderNumber: string;
  expectedAmountHalalas: number;
  currency: 'SAR';
  intentId?: string;
  transactionId?: string;
}

export type VerifiedGatewayPaymentStatus =
  | 'paid'
  | 'authorized'
  | 'initiated'
  | 'failed'
  | 'refunded'
  | 'partially_refunded'
  | 'voided'
  | 'expired'
  | 'pay_on_collection'
  | 'unknown';

export interface PaymentVerificationResult {
  verified: boolean;
  provider: PaymentProviderId;
  transactionId: string;
  intentId?: string;
  status: VerifiedGatewayPaymentStatus;
  amountHalalas: number;
  currency: string;
  refundedHalalas: number;
  cardBrand?: string;
  last4?: string;
  failureReason?: string;
  raw?: Record<string, unknown>;
}

export interface PaymentRefundResult {
  success: boolean;
  provider: PaymentProviderId;
  refundTransactionId?: string;
  refundedAmountHalalas: number;
  totalRefundedHalalas: number;
  status: 'refunded' | 'partially_refunded' | 'voided' | 'failed';
  errorMessage?: string;
  errorCode?: string;
  raw?: Record<string, unknown>;
}

export type ExpiredCheckoutResolution = 'paid' | 'in_progress' | 'dead' | 'unsupported';

export interface ExpiredCheckoutResult {
  outcome: ExpiredCheckoutResolution;
  transactionId?: string;
  verification?: PaymentVerificationResult;
  intentCanceled?: boolean;
  reason?: string;
}

export interface PaymentProvider {
  readonly id: PaymentProviderId;
  configCheck(): PaymentConfigCheck;
  createPayment(input: CreatePaymentDto): Promise<PaymentInitResult>;
  verifyPayment(transactionId: string, expected: ExpectedPayment): Promise<PaymentVerificationResult>;
  refundPayment(transactionId: string, amountHalalas?: number): Promise<PaymentRefundResult>;
  resolveExpiredCheckout(expected: ExpectedPayment): Promise<ExpiredCheckoutResult>;
}

export interface PaymentSettings {
  cardEnabled: boolean;
  applePayEnabled: boolean;
  stcPayEnabled: boolean;
  payAtStoreEnabled: boolean;
  maintenance: {
    enabled: boolean;
    message: BilingualText;
  };
  returnWindowDays: number;
}

export interface PublicPaymentConfigDto {
  provider: PaymentProviderId;
  publishableKey?: string;
  onlinePaymentsAvailable: boolean;
  methods: {
    card: boolean;
    applepay: boolean;
    stcpay: boolean;
    pay_at_store: boolean;
  };
  maintenance: {
    enabled: boolean;
    message: BilingualText;
  };
  returnWindowDays: number;
}
