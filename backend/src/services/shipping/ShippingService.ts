/**
 * @file ShippingService.ts
 * @description The single place the delivery fee is decided (GEMINI.md §2.2): store pickup is free,
 * delivery is free above the configurable threshold, otherwise the flat fee from StorefrontSettings.
 * Fees are entered VAT-inclusive like product prices.
 */

import type { FulfillmentType } from '../../types/order.ts';

export interface RawShippingSettings {
  freeShippingEnabled?: boolean;
  freeShippingThreshold?: number;
  flatShippingFee?: number;
}

export interface NormalizedShippingSettings {
  freeShippingEnabled: boolean;
  freeShippingThreshold: number;
  flatShippingFee: number;
}

export interface ShippingFeeInput {
  fulfillmentType: FulfillmentType;
  itemsSubtotal: number;
  settings: RawShippingSettings | undefined | null;
}

export interface ShippingFeeResult {
  shippingFee: number;
  freeShippingQualified: boolean;
  amountToFreeShipping: number;
  settings: NormalizedShippingSettings;
}

function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function normalizeShippingSettings(
  raw: RawShippingSettings | undefined | null,
): NormalizedShippingSettings {
  const cfg = raw || {};
  return {
    freeShippingEnabled:
      cfg.freeShippingEnabled !== undefined ? Boolean(cfg.freeShippingEnabled) : true,
    freeShippingThreshold: Math.max(0, Number(cfg.freeShippingThreshold ?? 500) || 0),
    flatShippingFee: Math.max(0, Number(cfg.flatShippingFee ?? 25) || 0),
  };
}

export const ShippingService = {
  /**
   * Decides the shipping fee for a basket. An empty basket never pays shipping.
   */
  calculateFee({ fulfillmentType, itemsSubtotal, settings }: ShippingFeeInput): ShippingFeeResult {
    const normalized = normalizeShippingSettings(settings);
    const { freeShippingEnabled, freeShippingThreshold, flatShippingFee } = normalized;

    if (itemsSubtotal <= 0) {
      return {
        shippingFee: 0,
        freeShippingQualified: false,
        amountToFreeShipping: freeShippingEnabled ? freeShippingThreshold : 0,
        settings: normalized,
      };
    }

    if (fulfillmentType === 'pickup') {
      return {
        shippingFee: 0,
        freeShippingQualified: true,
        amountToFreeShipping: 0,
        settings: normalized,
      };
    }

    if (freeShippingEnabled && itemsSubtotal >= freeShippingThreshold) {
      return {
        shippingFee: 0,
        freeShippingQualified: true,
        amountToFreeShipping: 0,
        settings: normalized,
      };
    }

    return {
      shippingFee: roundMoney(flatShippingFee),
      freeShippingQualified: false,
      amountToFreeShipping: freeShippingEnabled
        ? roundMoney(Math.max(0, freeShippingThreshold - itemsSubtotal))
        : 0,
      settings: normalized,
    };
  },
};

export default ShippingService;
