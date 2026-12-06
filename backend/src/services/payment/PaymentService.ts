/**
 * @file PaymentService.ts
 * @description Unified PaymentService factory and config validator routing new checkout payments
 * via forMethod() and existing order verification/refunds via forProvider().
 */

import { defaultPaymentSettings } from '../../../models/storefront_settings.model.js';
import { EmailService } from '../email/EmailService.ts';
import { MockPaymentAdapter } from './MockPaymentAdapter.ts';
import { MoyasarAdapter } from './MoyasarAdapter.ts';
import type {
  PaymentMethod,
  PaymentProvider,
  PaymentProviderId,
  PaymentSettings,
  PublicPaymentConfigDto,
} from './PaymentProvider.ts';
import { StorePickupPayAdapter } from './StorePickupPayAdapter.ts';

export class PaymentService {
  private static moyasarAdapter = new MoyasarAdapter();
  private static mockAdapter = new MockPaymentAdapter();
  private static storeAdapter = new StorePickupPayAdapter();

  static getConfiguredCardProviderId(): 'moyasar' | 'mock' {
    if (process.env.NODE_ENV === 'test') {
      return 'mock';
    }
    const raw = (process.env.CARD_PAYMENT_PROVIDER || 'moyasar').trim().toLowerCase();
    if (raw === 'mock') {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('CARD_PAYMENT_PROVIDER=mock is strictly prohibited in production');
      }
      return 'mock';
    }
    return 'moyasar';
  }

  static forMethod(method: PaymentMethod): PaymentProvider {
    if (method === 'pay_at_store') {
      return this.storeAdapter;
    }
    const cardProvider = this.getConfiguredCardProviderId();
    return this.forProvider(cardProvider);
  }

  static forProvider(providerId: PaymentProviderId): PaymentProvider {
    switch (providerId) {
      case 'moyasar':
        return this.moyasarAdapter;
      case 'mock':
        if (process.env.NODE_ENV === 'production') {
          throw new Error('Mock payment provider cannot be used in production');
        }
        return this.mockAdapter;
      case 'store_counter':
        return this.storeAdapter;
      default:
        throw new Error(`Unsupported payment provider: ${String(providerId)}`);
    }
  }

  static getMockAdapter(): MockPaymentAdapter {
    return this.mockAdapter;
  }

  static async validateStartupConfig(): Promise<{
    provider: PaymentProviderId;
    onlinePaymentsAvailable: boolean;
    missing: string[];
  }> {
    const providerId = this.getConfiguredCardProviderId();
    const adapter = this.forProvider(providerId);
    const check = adapter.configCheck();

    if (!check.ok) {
      const msg = `Online payment provider (${providerId}) missing required environment variables: ${check.missing.join(', ')}`;
      if (process.env.NODE_ENV === 'production') {
        throw new Error(msg);
      }
      console.warn(`[PaymentService] ${msg}. Online checkout methods will be hidden until configured.`);
      await EmailService.queueStaffAlert(
        'missing_env_keys',
        `Missing ${providerId} configuration`,
        msg,
        `missing_env:${providerId}`,
      );
      return {
        provider: providerId,
        onlinePaymentsAvailable: false,
        missing: check.missing,
      };
    }

    return {
      provider: providerId,
      onlinePaymentsAvailable: true,
      missing: [],
    };
  }

  static getPublicPaymentConfig(rawSettings?: Partial<PaymentSettings> | null): PublicPaymentConfigDto {
    const settings: PaymentSettings = {
      cardEnabled: rawSettings?.cardEnabled ?? defaultPaymentSettings.cardEnabled,
      applePayEnabled: rawSettings?.applePayEnabled ?? defaultPaymentSettings.applePayEnabled,
      stcPayEnabled: rawSettings?.stcPayEnabled ?? defaultPaymentSettings.stcPayEnabled,
      payAtStoreEnabled: rawSettings?.payAtStoreEnabled ?? defaultPaymentSettings.payAtStoreEnabled,
      maintenance: rawSettings?.maintenance ?? defaultPaymentSettings.maintenance,
      returnWindowDays: rawSettings?.returnWindowDays ?? defaultPaymentSettings.returnWindowDays,
    };

    const providerId = this.getConfiguredCardProviderId();
    const adapter = this.forProvider(providerId);
    const check = adapter.configCheck();
    const onlineAvailable = check.ok && !settings.maintenance.enabled;
    const publishableKey =
      providerId === 'moyasar' && check.ok ? process.env.MOYASAR_PUBLISHABLE_KEY?.trim() : undefined;

    return {
      provider: providerId,
      ...(publishableKey ? { publishableKey } : {}),
      onlinePaymentsAvailable: onlineAvailable,
      methods: {
        card: onlineAvailable && settings.cardEnabled,
        applepay: onlineAvailable && settings.applePayEnabled,
        stcpay: onlineAvailable && settings.stcPayEnabled,
        pay_at_store: !settings.maintenance.enabled && settings.payAtStoreEnabled,
      },
      maintenance: settings.maintenance,
      returnWindowDays: settings.returnWindowDays,
    };
  }
}
