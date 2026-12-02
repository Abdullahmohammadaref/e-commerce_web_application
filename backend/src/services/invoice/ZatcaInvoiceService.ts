/**
 * @file ZatcaInvoiceService.ts
 * @description ZATCA Phase 1 simplified tax invoice builder (spec §2.10): freezes the seller's business info
 * on the order and encodes the QR payload as TLV (tags 1–5, lengths in UTF-8 bytes, Base64) from the
 * immutable order snapshot only. Sits behind `TaxInvoiceService` so a Phase 2 (Fatoora) service can replace it.
 */

import type { OrderInvoice, OrderPricing, SellerInfoSnapshot } from '../../types/order.ts';

export interface RawBusinessInfo {
  legalName?: { ar?: string; en?: string };
  vatNumber?: string;
  crNumber?: string;
  address?: { ar?: string; en?: string };
}

export interface ZatcaQrFields {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  totalWithVat: string;
  vatAmount: string;
}

export interface TaxInvoiceService {
  sellerSnapshot(raw: RawBusinessInfo | undefined | null): SellerInfoSnapshot;
  canIssue(seller: SellerInfoSnapshot): boolean;
  buildInvoice(input: { number: string; issuedAt: Date; seller: SellerInfoSnapshot; pricing: OrderPricing }): OrderInvoice;
}

const TLV_TAGS: Array<keyof ZatcaQrFields> = ['sellerName', 'vatNumber', 'timestamp', 'totalWithVat', 'vatAmount'];

/** ISO 8601 without milliseconds, e.g. 2026-11-27T09:30:00Z. */
export function zatcaTimestamp(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

export function encodeZatcaTlv(fields: ZatcaQrFields): string {
  const parts: Buffer[] = [];
  TLV_TAGS.forEach((key, index) => {
    const value = Buffer.from(fields[key], 'utf8');
    if (value.length > 255) {
      throw new Error(`ZATCA QR field "${key}" is longer than 255 bytes`);
    }
    parts.push(Buffer.from([index + 1, value.length]), value);
  });
  return Buffer.concat(parts).toString('base64');
}

export function decodeZatcaTlv(base64: string): ZatcaQrFields {
  const bytes = Buffer.from(base64, 'base64');
  const values: string[] = [];
  let offset = 0;
  while (offset + 2 <= bytes.length) {
    const tag = bytes[offset] ?? 0;
    const length = bytes[offset + 1] ?? 0;
    const value = bytes.subarray(offset + 2, offset + 2 + length).toString('utf8');
    values[tag - 1] = value;
    offset += 2 + length;
  }
  return {
    sellerName: values[0] ?? '',
    vatNumber: values[1] ?? '',
    timestamp: values[2] ?? '',
    totalWithVat: values[3] ?? '',
    vatAmount: values[4] ?? '',
  };
}

function text(value: string | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}

export const ZatcaInvoiceService: TaxInvoiceService = {
  sellerSnapshot(raw) {
    const info = raw || {};
    return {
      legalName: { ar: text(info.legalName?.ar), en: text(info.legalName?.en) },
      vatNumber: text(info.vatNumber),
      crNumber: text(info.crNumber),
      address: { ar: text(info.address?.ar), en: text(info.address?.en) },
    };
  },

  canIssue(seller) {
    return seller.vatNumber.length > 0 && (seller.legalName.ar.length > 0 || seller.legalName.en.length > 0);
  },

  buildInvoice({ number, issuedAt, seller, pricing }) {
    const qrTlvBase64 = encodeZatcaTlv({
      sellerName: seller.legalName.ar || seller.legalName.en,
      vatNumber: seller.vatNumber,
      timestamp: zatcaTimestamp(issuedAt),
      totalWithVat: pricing.total.toFixed(2),
      vatAmount: pricing.vatAmount.toFixed(2),
    });
    return { number, issuedAt, seller, qrTlvBase64 };
  },
};

export default ZatcaInvoiceService;
