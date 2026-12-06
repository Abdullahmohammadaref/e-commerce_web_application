/**
 * @file MoyasarAdapter.ts
 * @description Moyasar Payment Gateway v1 adapter implementing Payment Intents (mada, Visa/MC,
 * Apple Pay, STC Pay), server-side payment verification, partial/full refunds, and expired checkout reconciliation.
 */

import type {
  CreatePaymentDto,
  ExpectedPayment,
  ExpiredCheckoutResult,
  PaymentConfigCheck,
  PaymentProvider,
  PaymentRefundResult,
  PaymentVerificationResult,
  VerifiedGatewayPaymentStatus,
} from './PaymentProvider.ts';

interface MoyasarSourceRaw {
  type?: string;
  company?: string;
  name?: string;
  number?: string;
  message?: string | null;
  response_code?: string | null;
  transaction_url?: string | null;
}

interface MoyasarPaymentRaw {
  id: string;
  status: string;
  amount: number;
  currency: string;
  refunded?: number;
  captured?: number;
  description?: string | null;
  payment_intent_id?: string | null;
  intent_id?: string | null;
  metadata?: Record<string, unknown> | null;
  source?: MoyasarSourceRaw | null;
}

interface MoyasarIntentRaw {
  id: string;
  status: string;
  amount: number;
  currency: string;
  client_secret?: string;
  expires_at?: string;
}

const MOYASAR_BASE_URL = 'https://api.moyasar.com/v1';
const REQUEST_TIMEOUT_MS = 10000;

function basicAuthHeader(key: string): string {
  return `Basic ${Buffer.from(`${key}:`).toString('base64')}`;
}

function mapMoyasarStatus(rawStatus: string): VerifiedGatewayPaymentStatus {
  switch (rawStatus) {
    case 'paid':
    case 'captured':
      return 'paid';
    case 'authorized':
      return 'authorized';
    case 'initiated':
      return 'initiated';
    case 'failed':
      return 'failed';
    case 'refunded':
      return 'refunded';
    case 'voided':
      return 'voided';
    case 'expired':
      return 'expired';
    default:
      return 'unknown';
  }
}

function extractLast4(maskedNumber?: string): string | undefined {
  if (!maskedNumber) return undefined;
  const digits = maskedNumber.replace(/\D/g, '');
  if (digits.length >= 4) return digits.slice(-4);
  const parts = maskedNumber.split('-');
  const last = parts[parts.length - 1];
  return last && /^\d{4}$/.test(last) ? last : undefined;
}

export class MoyasarAdapter implements PaymentProvider {
  readonly id = 'moyasar' as const;

  configCheck(): PaymentConfigCheck {
    const missing: string[] = [];
    if (!process.env.MOYASAR_PUBLISHABLE_KEY?.trim()) {
      missing.push('MOYASAR_PUBLISHABLE_KEY');
    }
    if (!process.env.MOYASAR_SECRET_KEY?.trim()) {
      missing.push('MOYASAR_SECRET_KEY');
    }
    return { ok: missing.length === 0, missing };
  }

  private getSecretKey(): string {
    const key = process.env.MOYASAR_SECRET_KEY?.trim();
    if (!key) {
      throw new Error('Moyasar secret key is not configured');
    }
    return key;
  }

  private async requestJson<T>(
    method: 'GET' | 'POST',
    path: string,
    body?: Record<string, unknown>,
  ): Promise<{ status: number; ok: boolean; data: T }> {
    const secretKey = this.getSecretKey();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(`${MOYASAR_BASE_URL}${path}`, {
        method,
        headers: {
          Authorization: basicAuthHeader(secretKey),
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: controller.signal,
      });

      const data = (await res.json().catch(() => ({}))) as T;
      return { status: res.status, ok: res.ok, data };
    } finally {
      clearTimeout(timer);
    }
  }

  async createPayment(input: CreatePaymentDto) {
    const { ok, status, data } = await this.requestJson<MoyasarIntentRaw & { message?: string }>(
      'POST',
      '/payment_intents',
      {
        amount: input.amountHalalas,
        currency: input.currency,
        description: input.description,
        callback_url: input.callbackUrl,
      },
    );

    if (!ok || !data?.id || !data?.client_secret) {
      throw new Error(data?.message || `Failed to create Moyasar payment intent (HTTP ${status})`);
    }

    return {
      provider: 'moyasar' as const,
      intentId: data.id,
      clientSecret: data.client_secret,
      status: 'pending' as const,
      ...(data.expires_at ? { expiresAt: new Date(data.expires_at) } : {}),
      raw: { id: data.id, status: data.status, expires_at: data.expires_at },
    };
  }

  private evaluatePaymentMatch(
    payment: MoyasarPaymentRaw,
    expected: ExpectedPayment,
  ): PaymentVerificationResult {
    const mappedStatus = mapMoyasarStatus(payment.status);
    const amountHalalas = Number(payment.amount || 0);
    const refundedHalalas = Math.max(0, Number(payment.refunded || 0));
    const currency = String(payment.currency || '').toUpperCase();
    const metaOrderNumber =
      payment.metadata && payment.metadata.order_number !== undefined
        ? String(payment.metadata.order_number)
        : undefined;
    const metaOrderId =
      payment.metadata && payment.metadata.order_id !== undefined
        ? String(payment.metadata.order_id)
        : undefined;
    const paymentIntentId = payment.payment_intent_id || payment.intent_id || undefined;

    let mismatchReason: string | undefined;
    if (mappedStatus !== 'paid' && mappedStatus !== 'refunded') {
      mismatchReason =
        payment.source?.message ||
        (payment.source?.response_code && payment.source.response_code !== '00'
          ? `Acquirer code ${payment.source.response_code}`
          : `Payment status is ${payment.status}`);
    } else if (amountHalalas !== expected.expectedAmountHalalas) {
      mismatchReason = `Amount mismatch: expected ${expected.expectedAmountHalalas} halalas, got ${amountHalalas}`;
    } else if (currency !== expected.currency) {
      mismatchReason = `Currency mismatch: expected ${expected.currency}, got ${currency}`;
    } else if (metaOrderNumber && metaOrderNumber !== expected.orderNumber) {
      mismatchReason = `Order number metadata mismatch: expected ${expected.orderNumber}, got ${metaOrderNumber}`;
    } else if (metaOrderId && metaOrderId !== expected.orderId) {
      mismatchReason = `Order ID metadata mismatch`;
    } else if (
      expected.intentId &&
      paymentIntentId &&
      paymentIntentId !== expected.intentId
    ) {
      mismatchReason = `Payment intent mismatch`;
    } else if (
      !metaOrderNumber &&
      !metaOrderId &&
      !paymentIntentId &&
      payment.description &&
      !payment.description.includes(expected.orderNumber)
    ) {
      mismatchReason = `Payment description does not reference ${expected.orderNumber}`;
    }

    const cardBrand = payment.source?.company || payment.source?.type;
    const last4 = extractLast4(payment.source?.number);
    const failureReason =
      mismatchReason ||
      payment.source?.message ||
      (payment.source?.response_code && payment.source.response_code !== '00'
        ? `Code ${payment.source.response_code}`
        : undefined);

    return {
      verified: mappedStatus === 'paid' && !mismatchReason,
      provider: 'moyasar',
      transactionId: payment.id,
      ...(paymentIntentId ? { intentId: paymentIntentId } : {}),
      status: mappedStatus,
      amountHalalas,
      currency,
      refundedHalalas,
      ...(cardBrand ? { cardBrand } : {}),
      ...(last4 ? { last4 } : {}),
      ...(failureReason ? { failureReason } : {}),
      raw: payment as unknown as Record<string, unknown>,
    };
  }

  async verifyPayment(
    transactionId: string,
    expected: ExpectedPayment,
  ): Promise<PaymentVerificationResult> {
    const { ok, status, data } = await this.requestJson<MoyasarPaymentRaw & { message?: string }>(
      'GET',
      `/payments/${encodeURIComponent(transactionId)}`,
    );

    if (!ok || !data?.id) {
      return {
        verified: false,
        provider: 'moyasar',
        transactionId,
        status: 'unknown',
        amountHalalas: 0,
        currency: expected.currency,
        refundedHalalas: 0,
        failureReason: data?.message || `Moyasar fetch payment failed (HTTP ${status})`,
      };
    }

    return this.evaluatePaymentMatch(data, expected);
  }

  async refundPayment(
    transactionId: string,
    amountHalalas?: number,
  ): Promise<PaymentRefundResult> {
    const payload =
      amountHalalas !== undefined && amountHalalas > 0
        ? { amount: Math.round(amountHalalas) }
        : undefined;

    const { ok, status, data } = await this.requestJson<MoyasarPaymentRaw & { message?: string; type?: string }>(
      'POST',
      `/payments/${encodeURIComponent(transactionId)}/refund`,
      payload,
    );

    if (!ok || !data?.id) {
      return {
        success: false,
        provider: 'moyasar',
        refundedAmountHalalas: 0,
        totalRefundedHalalas: 0,
        status: 'failed',
        errorMessage: data?.message || `Moyasar refund request failed (HTTP ${status})`,
        errorCode: data?.type || `HTTP_${status}`,
      };
    }

    const totalAmount = Number(data.amount || 0);
    const totalRefunded = Number(data.refunded ?? (amountHalalas || totalAmount));
    const refundedNow = amountHalalas !== undefined ? amountHalalas : totalRefunded;

    return {
      success: true,
      provider: 'moyasar',
      refundTransactionId: data.id,
      refundedAmountHalalas: refundedNow,
      totalRefundedHalalas: totalRefunded,
      status: totalRefunded >= totalAmount ? 'refunded' : 'partially_refunded',
      raw: data as unknown as Record<string, unknown>,
    };
  }

  async resolveExpiredCheckout(expected: ExpectedPayment): Promise<ExpiredCheckoutResult> {
    const queryPath = `/payments?metadata[order_number]=${encodeURIComponent(expected.orderNumber)}`;
    const listRes = await this.requestJson<{ payments?: MoyasarPaymentRaw[] } | MoyasarPaymentRaw[]>(
      'GET',
      queryPath,
    );

    let candidates: MoyasarPaymentRaw[] = [];
    if (listRes.ok) {
      if (Array.isArray(listRes.data)) {
        candidates = listRes.data;
      } else if (Array.isArray(listRes.data?.payments)) {
        candidates = listRes.data.payments;
      }
    }

    // Fallback scan by intentId / orderNumber in description if metadata wasn't forwarded
    if (candidates.length === 0 && expected.intentId) {
      const recentRes = await this.requestJson<{ payments?: MoyasarPaymentRaw[] }>(
        'GET',
        '/payments?per=25',
      );
      if (recentRes.ok && Array.isArray(recentRes.data?.payments)) {
        candidates = recentRes.data.payments.filter(
          (p) =>
            p.payment_intent_id === expected.intentId ||
            p.intent_id === expected.intentId ||
            Boolean(p.description && p.description.includes(expected.orderNumber)),
        );
      }
    }

    const paidCandidate = candidates.find((p) => p.status === 'paid' || p.status === 'captured');
    if (paidCandidate) {
      const verification = this.evaluatePaymentMatch(paidCandidate, expected);
      if (verification.verified) {
        return {
          outcome: 'paid',
          transactionId: paidCandidate.id,
          verification,
        };
      }
    }

    const activeCandidate = candidates.find(
      (p) => p.status === 'initiated' || p.status === 'authorized',
    );
    if (activeCandidate) {
      return {
        outcome: 'in_progress',
        transactionId: activeCandidate.id,
        reason: `Gateway payment ${activeCandidate.id} is still ${activeCandidate.status}`,
      };
    }

    let intentCanceled = false;
    if (expected.intentId) {
      const intentRes = await this.requestJson<MoyasarIntentRaw>(
        'GET',
        `/payment_intents/${encodeURIComponent(expected.intentId)}`,
      );
      if (
        intentRes.ok &&
        intentRes.data?.status === 'created' &&
        (!intentRes.data.expires_at || new Date(intentRes.data.expires_at) > new Date())
      ) {
        const cancelRes = await this.requestJson<MoyasarIntentRaw>(
          'POST',
          `/payment_intents/${encodeURIComponent(expected.intentId)}/cancel`,
        );
        intentCanceled = cancelRes.ok;
      }
    }

    return {
      outcome: 'dead',
      intentCanceled,
      reason: 'No paid or active gateway attempt found before reservation expiry',
    };
  }
}
