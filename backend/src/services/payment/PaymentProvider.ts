/**
 * @file PaymentProvider.ts
 * @description Re-exports the PaymentProvider adapter contract and shared helpers (SAR ⇄ halalas
 * conversion, order payment description, verification result builders) used by every adapter.
 */

import type { PaymentVerificationResult, PaymentVerificationStatus } from '../../types/payment.ts';

export type {
  PaymentProvider,
  CreatePaymentDto,
  PaymentInitResult,
  ExpectedPayment,
  PaymentVerificationResult,
  PaymentRefundResult,
  PaymentMethod,
  PaymentProviderId,
  PaymentStatus,
} from '../../types/payment.ts';

/** Amounts sent to gateways are integers in halalas (1 SAR = 100 halalas). */
export function toHalalas(amountSar: number): number {
  return Math.round(amountSar * 100);
}

export function fromHalalas(amountHalalas: number): number {
  return Math.round(amountHalalas) / 100;
}

/** The description locked on the provider payment; it carries the unique order number. */
export function paymentDescriptionFor(orderNumber: string): string {
  return `Karizma order ${orderNumber}`;
}

export function verificationResult(
  status: PaymentVerificationStatus,
  transactionId: string,
  details: {
    providerPaid?: boolean;
    amountHalalas?: number | null;
    currency?: string | null;
    failureReason?: string | null;
    sourceType?: string | null;
  } = {},
): PaymentVerificationResult {
  return {
    verified: status === 'paid',
    status,
    providerPaid: details.providerPaid ?? status === 'paid',
    transactionId,
    amountHalalas: details.amountHalalas ?? null,
    currency: details.currency ?? null,
    failureReason: details.failureReason ?? null,
    sourceType: details.sourceType ?? null,
  };
}
