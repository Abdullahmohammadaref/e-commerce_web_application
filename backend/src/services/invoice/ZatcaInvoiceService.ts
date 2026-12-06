/**
 * @file ZatcaInvoiceService.ts
 * @description ZATCA Phase 1 simplified tax invoice & credit note snapshot generator with
 * UTF-8 byte-length TLV Base64 QR encoding and decoder for round-trip verification.
 */

import mongoose from 'mongoose';
import StorefrontSettings from '../../../models/storefront_settings.model.js';
import type { CreditNoteSnapshot, OrderPricingSnapshot, ZatcaInvoiceSnapshot } from '../../types/order.ts';
import { nextCreditNoteNumber, nextInvoiceNumber } from '../order/orderNumberService.ts';

export interface ZatcaQrFields {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  totalWithVat: string;
  vatAmount: string;
}

function encodeTlvField(tag: number, value: string): Buffer {
  const valBuf = Buffer.from(value, 'utf8');
  if (valBuf.length > 255) {
    throw new Error(`ZATCA TLV tag ${tag} exceeds 255 UTF-8 bytes`);
  }
  const header = Buffer.from([tag, valBuf.length]);
  return Buffer.concat([header, valBuf]);
}

export function encodeZatcaTlv(fields: ZatcaQrFields): string {
  const chunks = [
    encodeTlvField(1, fields.sellerName),
    encodeTlvField(2, fields.vatNumber),
    encodeTlvField(3, fields.timestamp),
    encodeTlvField(4, fields.totalWithVat),
    encodeTlvField(5, fields.vatAmount),
  ];
  return Buffer.concat(chunks).toString('base64');
}

export function decodeZatcaTlv(base64: string): Partial<ZatcaQrFields> {
  const buf = Buffer.from(base64, 'base64');
  const out: Partial<ZatcaQrFields> = {};
  let offset = 0;

  while (offset + 2 <= buf.length) {
    const tag = buf[offset];
    const len = buf[offset + 1];
    if (tag === undefined || len === undefined || offset + 2 + len > buf.length) {
      break;
    }
    const val = buf.subarray(offset + 2, offset + 2 + len).toString('utf8');
    if (tag === 1) out.sellerName = val;
    else if (tag === 2) out.vatNumber = val;
    else if (tag === 3) out.timestamp = val;
    else if (tag === 4) out.totalWithVat = val;
    else if (tag === 5) out.vatAmount = val;
    offset += 2 + len;
  }

  return out;
}

function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

interface BusinessInfoLean {
  legalName?: { ar?: string; en?: string };
  vatNumber?: string;
  crNumber?: string;
}

const SettingsModel = StorefrontSettings as unknown as mongoose.Model<{
  businessInfo?: BusinessInfoLean;
}>;

async function loadBusinessInfo(): Promise<{
  sellerName: string;
  sellerNameAr: string;
  vatNumber: string;
  crNumber: string;
  isConfigured: boolean;
}> {
  try {
    const doc = await SettingsModel.findOne().select('businessInfo').lean();
    const info = doc?.businessInfo;
    const nameAr = info?.legalName?.ar?.trim() || '';
    const nameEn = info?.legalName?.en?.trim() || '';
    const vatNumber = info?.vatNumber?.trim() || '';
    const crNumber = info?.crNumber?.trim() || '';
    const sellerName = nameAr || nameEn || 'Karizma Middle East';
    const isConfigured = Boolean((nameAr || nameEn) && vatNumber);
    return { sellerName, sellerNameAr: nameAr, vatNumber, crNumber, isConfigured };
  } catch {
    return {
      sellerName: 'Karizma Middle East',
      sellerNameAr: '',
      vatNumber: '',
      crNumber: '',
      isConfigured: false,
    };
  }
}

export class ZatcaInvoiceService {
  static async buildInvoiceSnapshot(pricing: OrderPricingSnapshot): Promise<ZatcaInvoiceSnapshot> {
    const [invoiceNumber, biz] = await Promise.all([nextInvoiceNumber(), loadBusinessInfo()]);
    const issuedAt = new Date();
    const zatcaQrBase64 = biz.isConfigured
      ? encodeZatcaTlv({
          sellerName: biz.sellerName,
          vatNumber: biz.vatNumber,
          timestamp: issuedAt.toISOString(),
          totalWithVat: pricing.total.toFixed(2),
          vatAmount: pricing.vatAmount.toFixed(2),
        })
      : '';

    return {
      invoiceNumber,
      issuedAt,
      sellerName: biz.sellerName,
      ...(biz.sellerNameAr ? { sellerNameAr: biz.sellerNameAr } : {}),
      vatNumber: biz.vatNumber,
      ...(biz.crNumber ? { crNumber: biz.crNumber } : {}),
      totalWithVat: pricing.total,
      vatAmount: pricing.vatAmount,
      subtotalExclVat: pricing.subtotalExclVat,
      zatcaQrBase64,
      isSimplifiedTaxInvoice: biz.isConfigured,
    };
  }

  static async buildCreditNoteSnapshot(params: {
    invoiceNumber: string;
    refundAmount: number;
    pricing: OrderPricingSnapshot;
    reason: string;
    refundId: string;
  }): Promise<CreditNoteSnapshot> {
    const [creditNoteNumber, biz] = await Promise.all([
      nextCreditNoteNumber(),
      loadBusinessInfo(),
    ]);
    const issuedAt = new Date();
    const rate = params.pricing.taxRatePercent;
    const vatAmount =
      params.refundAmount > 0 && rate > 0
        ? params.pricing.priceIncludesVat
          ? roundMoney(params.refundAmount * (rate / (100 + rate)))
          : roundMoney(params.refundAmount * (rate / 100))
        : 0;
    const subtotalExclVat = params.pricing.priceIncludesVat
      ? roundMoney(params.refundAmount - vatAmount)
      : roundMoney(params.refundAmount);

    const zatcaQrBase64 = biz.isConfigured
      ? encodeZatcaTlv({
          sellerName: biz.sellerName,
          vatNumber: biz.vatNumber,
          timestamp: issuedAt.toISOString(),
          totalWithVat: params.refundAmount.toFixed(2),
          vatAmount: vatAmount.toFixed(2),
        })
      : '';

    return {
      creditNoteNumber,
      invoiceNumber: params.invoiceNumber,
      issuedAt,
      reason: params.reason,
      amount: roundMoney(params.refundAmount),
      vatAmount,
      subtotalExclVat,
      sellerName: biz.sellerName,
      vatNumber: biz.vatNumber,
      zatcaQrBase64,
      refundId: params.refundId,
    };
  }
}
