/**
 * @file PaymentProvider.ts
 * @description Canonical PaymentProvider interface and shared DTO re-exports for Phase 05
 * single-provider payment processing (Moyasar online rails, Store Counter, and Test Mock).
 */

export type {
  CreatePaymentDto,
  ExpectedPayment,
  ExpiredCheckoutResolution,
  ExpiredCheckoutResult,
  PaymentConfigCheck,
  PaymentInitResult,
  PaymentMethod,
  PaymentProvider,
  PaymentProviderId,
  PaymentRefundResult,
  PaymentSettings,
  PaymentStatus,
  PaymentVerificationResult,
  PublicPaymentConfigDto,
  VerifiedGatewayPaymentStatus,
} from '../../types/payment.ts';
