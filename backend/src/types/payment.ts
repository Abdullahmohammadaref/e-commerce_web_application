/**
 * @file payment.ts
 * @description Strict contracts for the pluggable payment layer: the PaymentProvider adapter interface,
 * payment method / provider / status unions, and the create, verify and refund DTOs shared by adapters.
 */

export type PaymentMethod = 'card' | 'applepay' | 'pay_at_store';

export type PaymentProviderId = 'moyasar' | 'mock' | 'store_counter';

export type CardPaymentProviderId = Extract<PaymentProviderId, 'moyasar' | 'mock'>;

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'pay_on_collection'
  | 'refunded'
  | 'cancelled';

export interface CreatePaymentDto {
  orderNumber: string;
  method: PaymentMethod;
  amountHalalas: number;
  currency: 'SAR';
  description: string;
  callbackUrl: string;
}

export interface MoyasarClientConfig {
  kind: 'moyasar';
  intentId: string;
  clientSecret: string;
  publishableKey: string;
  amountHalalas: number;
  currency: 'SAR';
  description: string;
  callbackUrl: string;
  methods: Array<'creditcard' | 'applepay'>;
  supportedNetworks: Array<'mada' | 'visa' | 'mastercard'>;
  metadata: Record<string, string>;
}

export interface MockClientConfig {
  kind: 'mock';
  intentId: string;
  amountHalalas: number;
  currency: 'SAR';
  callbackUrl: string;
}

export interface StoreCounterClientConfig {
  kind: 'store_counter';
}

export type PaymentClientConfig = MoyasarClientConfig | MockClientConfig | StoreCounterClientConfig;

export interface PaymentInitResult {
  provider: PaymentProviderId;
  /** `requires_action`: the browser must complete the payment; `pay_on_collection`: nothing to pay now. */
  nextStep: 'requires_action' | 'pay_on_collection';
  /** Provider-side reference created for this attempt (Moyasar payment intent id, mock intent id). */
  intentId: string | null;
  clientConfig: PaymentClientConfig;
}

export interface ExpectedPayment {
  orderNumber: string;
  amountHalalas: number;
  currency: 'SAR';
  description: string;
  intentIds: string[];
}

export type PaymentVerificationStatus = 'paid' | 'failed' | 'pending' | 'mismatch' | 'not_found';

export interface PaymentVerificationResult {
  /** True only when the provider says paid AND amount, currency and order link all match. */
  verified: boolean;
  status: PaymentVerificationStatus;
  /** True when the provider reports the money as captured, even if it does not match this order. */
  providerPaid: boolean;
  transactionId: string;
  amountHalalas: number | null;
  currency: string | null;
  failureReason: string | null;
  sourceType: string | null;
}

export interface PaymentRefundResult {
  refunded: boolean;
  transactionId: string;
  amountHalalas: number;
  refundReference: string | null;
  failureReason: string | null;
}

/**
 * Pluggable payment adapter (GEMINI.md §2.1). Order, cart and checkout code only talks to this
 * interface through PaymentService, so adding a gateway means adding one adapter.
 */
export interface PaymentProvider {
  readonly id: PaymentProviderId;
  createPayment(input: CreatePaymentDto): Promise<PaymentInitResult>;
  verifyPayment(transactionId: string, expected: ExpectedPayment): Promise<PaymentVerificationResult>;
  refundPayment(transactionId: string, amountHalalas?: number): Promise<PaymentRefundResult>;
}
