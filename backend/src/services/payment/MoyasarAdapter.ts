/**
 * @file MoyasarAdapter.ts
 * @description Moyasar (Mada / Visa / Mastercard / Apple Pay) adapter using payment intents: the backend
 * locks amount and description on an intent with the secret key, the browser fulfills it with the
 * publishable key, and the backend re-fetches the payment to verify status, amount, currency and order
 * link before any order is confirmed. Native fetch with HTTP Basic auth; never used in tests without a stub.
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

export interface MoyasarAdapterOptions {
  secretKey: string;
  publishableKey: string;
  fetchImpl?: typeof fetch;
  baseUrl?: string;
  timeoutMs?: number;
}

export class PaymentProviderError extends Error {
  readonly httpStatus: number;
  constructor(message: string, httpStatus: number) {
    super(message);
    this.name = 'PaymentProviderError';
    this.httpStatus = httpStatus;
  }
}

interface MoyasarResponse {
  status: number;
  body: Record<string, unknown>;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function extractErrorMessage(body: Record<string, unknown>, fallback: string): string {
  const message = asString(body.message);
  const errors = body.errors;
  if (message && errors && typeof errors === 'object') {
    return `${message}: ${JSON.stringify(errors)}`;
  }
  return message || fallback;
}

export class MoyasarAdapter implements PaymentProvider {
  readonly id = 'moyasar' as const;
  private readonly secretKey: string;
  private readonly publishableKey: string;
  private readonly fetchImpl: typeof fetch;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;

  constructor(options: MoyasarAdapterOptions) {
    this.secretKey = options.secretKey;
    this.publishableKey = options.publishableKey;
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.baseUrl = (options.baseUrl ?? 'https://api.moyasar.com/v1').replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? 10000;
  }

  private async request(method: 'GET' | 'POST', path: string, payload?: Record<string, unknown>): Promise<MoyasarResponse> {
    if (!this.secretKey) {
      throw new PaymentProviderError('MOYASAR_SECRET_KEY is not configured', 500);
    }
    const headers: Record<string, string> = {
      Authorization: `Basic ${Buffer.from(`${this.secretKey}:`).toString('base64')}`,
      Accept: 'application/json',
    };
    const init: RequestInit = { method, headers, signal: AbortSignal.timeout(this.timeoutMs) };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(payload);
    }
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, init);
    let body: Record<string, unknown> = {};
    try {
      body = asRecord(await res.json());
    } catch {
      body = {};
    }
    return { status: res.status, body };
  }

  async createPayment(input: CreatePaymentDto): Promise<PaymentInitResult> {
    const { status, body } = await this.request('POST', '/payment_intents', {
      amount: input.amountHalalas,
      currency: input.currency,
      description: input.description,
      callback_url: input.callbackUrl,
    });
    const intentId = asString(body.id);
    const clientSecret = asString(body.client_secret);
    if (status < 200 || status >= 300 || !intentId || !clientSecret) {
      throw new PaymentProviderError(
        extractErrorMessage(body, `Moyasar rejected the payment intent (HTTP ${status})`),
        status >= 400 ? status : 502,
      );
    }
    return {
      provider: 'moyasar',
      nextStep: 'requires_action',
      intentId,
      clientConfig: {
        kind: 'moyasar',
        intentId,
        clientSecret,
        publishableKey: this.publishableKey,
        amountHalalas: input.amountHalalas,
        currency: input.currency,
        description: input.description,
        callbackUrl: input.callbackUrl,
        methods: input.method === 'applepay' ? ['applepay'] : ['creditcard'],
        supportedNetworks: ['mada', 'visa', 'mastercard'],
        metadata: { order_number: input.orderNumber },
      },
    };
  }

  async verifyPayment(transactionId: string, expected: ExpectedPayment): Promise<PaymentVerificationResult> {
    if (!/^[A-Za-z0-9_-]{6,80}$/.test(transactionId)) {
      return verificationResult('not_found', transactionId, { failureReason: 'Invalid payment id' });
    }
    const { status: httpStatus, body } = await this.request('GET', `/payments/${encodeURIComponent(transactionId)}`);
    if (httpStatus === 404) {
      return verificationResult('not_found', transactionId, { failureReason: 'Payment not found' });
    }
    if (httpStatus < 200 || httpStatus >= 300) {
      throw new PaymentProviderError(
        extractErrorMessage(body, `Moyasar payment lookup failed (HTTP ${httpStatus})`),
        502,
      );
    }

    const providerStatus = asString(body.status);
    const amountHalalas = typeof body.amount === 'number' ? body.amount : null;
    const currency = asString(body.currency).toUpperCase() || null;
    const source = asRecord(body.source);
    const sourceType = asString(source.company) || asString(source.type) || null;
    const providerPaid = providerStatus === 'paid' || providerStatus === 'captured';
    const details = { amountHalalas, currency, sourceType, providerPaid };

    // Order link: our order number in metadata, the intent id (when Moyasar echoes it), or the
    // intent's locked description (which embeds the unique order number).
    const metadataOrder = asString(asRecord(body.metadata).order_number);
    const intentRef =
      asString(body.payment_intent_id) || asString(body.intent_id) || asString(asRecord(body.payment_intent).id);
    if (metadataOrder && metadataOrder !== expected.orderNumber) {
      return verificationResult('mismatch', transactionId, { ...details, failureReason: 'Payment belongs to a different order' });
    }
    if (intentRef && !expected.intentIds.includes(intentRef)) {
      return verificationResult('mismatch', transactionId, { ...details, failureReason: 'Payment belongs to a different checkout' });
    }
    const linked =
      metadataOrder === expected.orderNumber ||
      (intentRef !== '' && expected.intentIds.includes(intentRef)) ||
      asString(body.description) === expected.description;
    if (!linked) {
      return verificationResult('mismatch', transactionId, { ...details, failureReason: 'Payment is not linked to this order' });
    }

    if (providerStatus === 'failed') {
      return verificationResult('failed', transactionId, {
        ...details,
        failureReason: asString(source.message) || 'The payment was declined',
      });
    }
    if (providerStatus === 'refunded' || providerStatus === 'voided') {
      return verificationResult('failed', transactionId, { ...details, failureReason: `Payment was ${providerStatus}` });
    }
    if (!providerPaid) {
      return verificationResult('pending', transactionId, {
        ...details,
        failureReason: `Payment is ${providerStatus || 'not complete'}`,
      });
    }
    if (amountHalalas !== expected.amountHalalas) {
      return verificationResult('mismatch', transactionId, { ...details, failureReason: 'Paid amount does not match the order total' });
    }
    if (currency !== expected.currency) {
      return verificationResult('mismatch', transactionId, { ...details, failureReason: 'Payment currency does not match' });
    }
    return verificationResult('paid', transactionId, details);
  }

  async refundPayment(transactionId: string, amountHalalas?: number): Promise<PaymentRefundResult> {
    const { status, body } = await this.request(
      'POST',
      `/payments/${encodeURIComponent(transactionId)}/refund`,
      amountHalalas !== undefined ? { amount: amountHalalas } : {},
    );
    const refundedAmount = typeof body.refunded === 'number' ? body.refunded : (amountHalalas ?? 0);
    if (status < 200 || status >= 300 || asString(body.status) !== 'refunded') {
      return {
        refunded: false,
        transactionId,
        amountHalalas: amountHalalas ?? 0,
        refundReference: null,
        failureReason: extractErrorMessage(body, `Moyasar refund failed (HTTP ${status})`),
      };
    }
    return {
      refunded: true,
      transactionId,
      amountHalalas: refundedAmount,
      refundReference: asString(body.refund_reference) || asString(body.id) || null,
      failureReason: null,
    };
  }
}

export default MoyasarAdapter;
