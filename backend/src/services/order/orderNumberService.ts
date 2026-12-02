/**
 * @file orderNumberService.ts
 * @description Order identifiers: sequential order (`KZ-100001`), tax invoice (`INV-000001`) and credit
 * note (`CN-000001`) numbers from atomic counters, plus the peppered tracking-link tokens
 * (HMAC with ORDER_TOKEN_SECRET; only a SHA-256 of the token is stored and compared in constant time).
 */

import crypto from 'node:crypto';
import CounterModel, { type CounterName } from '../../models/counter.model.ts';

const DEV_TOKEN_SECRET = 'karizma_dev_order_token_secret_2026';
let warnedAboutSecret = false;

/** ORDER_TOKEN_SECRET is required in production; dev/test fall back to a fixed local secret. */
export function orderTokenSecret(): string {
  const secret = process.env.ORDER_TOKEN_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('ORDER_TOKEN_SECRET must be set (16+ characters) in production');
  }
  if (!warnedAboutSecret && process.env.NODE_ENV !== 'test') {
    warnedAboutSecret = true;
    console.warn('[orders] ORDER_TOKEN_SECRET is not set; using the development fallback secret.');
  }
  return DEV_TOKEN_SECRET;
}

async function nextSequence(name: CounterName): Promise<number> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const doc = await CounterModel.findOneAndUpdate(
        { _id: name },
        { $inc: { seq: 1 } },
        { upsert: true, new: true, setDefaultsOnInsert: false },
      ).lean();
      if (doc) return doc.seq;
    } catch (error) {
      // Two first-ever upserts can race on the unique _id; the retry increments the existing doc.
      const code = (error as { code?: number }).code;
      if (code !== 11000) throw error;
    }
  }
  throw new Error(`Could not allocate the next ${name} number`);
}

export async function nextOrderNumber(): Promise<string> {
  return `KZ-${100000 + (await nextSequence('order'))}`;
}

export async function nextInvoiceNumber(): Promise<string> {
  return `INV-${String(await nextSequence('invoice')).padStart(6, '0')}`;
}

export async function nextCreditNoteNumber(): Promise<string> {
  return `CN-${String(await nextSequence('credit_note')).padStart(6, '0')}`;
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function safeEqualHex(aHex: string, bHex: string): boolean {
  if (!aHex || !bHex || aHex.length !== bHex.length) return false;
  return crypto.timingSafeEqual(Buffer.from(aHex, 'hex'), Buffer.from(bHex, 'hex'));
}

/** Random per-order key stored on the order (select: false). */
export function createTrackingKey(): string {
  return crypto.randomBytes(32).toString('hex');
}

/** The raw tracking token = HMAC(secret, order + key); recomputable for emails, never stored. */
export function deriveTrackingToken(orderNumber: string, trackingKey: string): string {
  return crypto
    .createHmac('sha256', orderTokenSecret())
    .update(`track:${orderNumber}:${trackingKey}`)
    .digest('base64url');
}

export function trackingTokenHash(token: string): string {
  return sha256Hex(token);
}

export function verifyTrackingToken(providedToken: string, storedHash: string): boolean {
  if (!providedToken || providedToken.length > 200) return false;
  return safeEqualHex(trackingTokenHash(providedToken), storedHash);
}
