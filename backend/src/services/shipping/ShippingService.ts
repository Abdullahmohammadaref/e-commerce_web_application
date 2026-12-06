/**
 * @file ShippingService.ts
 * @description Single source of truth for KSA rule-based shipping fee calculation (pickup = 0,
 * free threshold, flat VAT-inclusive fee) and active carrier provider selection (OTO, manual, mock).
 */

import type { FulfillmentType } from '../../types/order.ts';
import type {
  ActiveCarrierProviderId,
  CarrierConfigCheck,
  CarrierProvider,
} from './CarrierProvider.ts';
import { ManualCarrierAdapter } from './ManualCarrierAdapter.ts';
import { MockCarrierAdapter } from './MockCarrierAdapter.ts';
import { OtoCarrierAdapter } from './OtoCarrierAdapter.ts';

export interface ShippingSettingsInput {
  freeShippingEnabled?: boolean;
  freeShippingThreshold?: number;
  flatShippingFee?: number;
}

export interface CalculateShippingFeeInput {
  fulfillmentType: FulfillmentType;
  itemsSubtotal: number;
  settings?: ShippingSettingsInput | null;
}

export interface CalculateShippingFeeResult {
  shippingFee: number;
  freeShippingEnabled: boolean;
  freeShippingThreshold: number;
  flatShippingFee: number;
  freeShippingQualified: boolean;
  amountToFreeShipping: number;
}

function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export class ShippingService {
  private static otoAdapter = new OtoCarrierAdapter();
  private static manualAdapter = new ManualCarrierAdapter();
  private static mockAdapter = new MockCarrierAdapter();
  private static customAdapters = new Map<ActiveCarrierProviderId, CarrierProvider>([
    ['oto', ShippingService.otoAdapter],
  ]);

  static getOtoAdapter(): OtoCarrierAdapter {
    return this.otoAdapter;
  }

  static registerAdapter(adapter: CarrierProvider): void {
    this.customAdapters.set(adapter.id, adapter);
  }

  static calculateFee(input: CalculateShippingFeeInput): CalculateShippingFeeResult {
    const cfg = input.settings || {};
    const freeShippingEnabled =
      cfg.freeShippingEnabled !== undefined ? Boolean(cfg.freeShippingEnabled) : true;
    const freeShippingThreshold = Math.max(0, Number(cfg.freeShippingThreshold ?? 500) || 0);
    const flatShippingFee = Math.max(0, Number(cfg.flatShippingFee ?? 25) || 0);
    const subtotal = Math.max(0, Number(input.itemsSubtotal) || 0);

    if (input.fulfillmentType === 'pickup') {
      return {
        shippingFee: 0,
        freeShippingEnabled,
        freeShippingThreshold,
        flatShippingFee,
        freeShippingQualified: subtotal > 0,
        amountToFreeShipping: 0,
      };
    }

    if (subtotal <= 0) {
      return {
        shippingFee: 0,
        freeShippingEnabled,
        freeShippingThreshold,
        flatShippingFee,
        freeShippingQualified: false,
        amountToFreeShipping: freeShippingEnabled ? freeShippingThreshold : 0,
      };
    }

    if (freeShippingEnabled && subtotal >= freeShippingThreshold) {
      return {
        shippingFee: 0,
        freeShippingEnabled,
        freeShippingThreshold,
        flatShippingFee,
        freeShippingQualified: true,
        amountToFreeShipping: 0,
      };
    }

    return {
      shippingFee: roundMoney(flatShippingFee),
      freeShippingEnabled,
      freeShippingThreshold,
      flatShippingFee,
      freeShippingQualified: false,
      amountToFreeShipping: freeShippingEnabled
        ? roundMoney(Math.max(0, freeShippingThreshold - subtotal))
        : 0,
    };
  }

  static getConfiguredCarrierId(): ActiveCarrierProviderId {
    if (process.env.NODE_ENV === 'test') {
      if (process.env.SHIPPING_FORCE_OTO_IN_TEST === 'true') return 'oto';
      return 'mock';
    }
    const raw = (process.env.SHIPPING_CARRIER_PROVIDER || 'oto').trim().toLowerCase();
    if (raw === 'mock' && process.env.NODE_ENV !== 'production') return 'mock';
    if (raw === 'manual') return 'manual';
    return 'oto';
  }

  static forProvider(providerId: ActiveCarrierProviderId): CarrierProvider {
    if (providerId === 'mock') return this.mockAdapter;
    if (providerId === 'manual') return this.manualAdapter;
    const registered = this.customAdapters.get(providerId);
    if (registered) return registered;
    return this.manualAdapter;
  }

  static getActiveProvider(): CarrierProvider {
    const configured = this.getConfiguredCarrierId();
    const adapter = this.forProvider(configured);
    if (configured === 'oto') {
      const check = adapter.configCheck();
      if (!check.ok) {
        return this.manualAdapter;
      }
    }
    return adapter;
  }

  static getProviderConfigStatus(): {
    configured: ActiveCarrierProviderId;
    active: ActiveCarrierProviderId;
    otoCheck: CarrierConfigCheck;
  } {
    const configured = this.getConfiguredCarrierId();
    const otoAdapter = this.customAdapters.get('oto');
    const otoCheck: CarrierConfigCheck = otoAdapter
      ? otoAdapter.configCheck()
      : { ok: false, missing: ['OTO_REFRESH_TOKEN'] };
    const active = this.getActiveProvider().id;
    return { configured, active, otoCheck };
  }

  static getMockAdapter(): MockCarrierAdapter {
    return this.mockAdapter;
  }
}
