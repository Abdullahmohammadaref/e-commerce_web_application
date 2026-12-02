/**
 * @file PaymentService.ts
 * @description Payment method → adapter routing (spec §2.3). Card and Apple Pay go to the adapter named
 * by CARD_PAYMENT_PROVIDER (`moyasar` | `mock`), pay-at-store goes to the store counter adapter, and
 * existing orders are always verified/refunded through the provider recorded on the order.
 */

import type {
  CardPaymentProviderId,
  PaymentMethod,
  PaymentProvider,
  PaymentProviderId,
} from '../../types/payment.ts';
import { MockPaymentAdapter } from './MockPaymentAdapter.ts';
import { MoyasarAdapter } from './MoyasarAdapter.ts';
import { StorePickupPayAdapter } from './StorePickupPayAdapter.ts';

export class PaymentConfigurationError extends Error {}

/** Shared mock instance so the dev Approve/Decline endpoint and verification see the same state. */
export const mockPaymentAdapter = new MockPaymentAdapter();

class PaymentServiceRegistry {
  private readonly overrides = new Map<PaymentProviderId, PaymentProvider>();
  private readonly storeCounter = new StorePickupPayAdapter();
  private moyasarFromEnv: MoyasarAdapter | null = null;

  /** Active card provider; mock is refused in production. */
  cardProviderId(): CardPaymentProviderId {
    const configured = (process.env.CARD_PAYMENT_PROVIDER || 'mock').trim().toLowerCase();
    if (configured === 'moyasar') return 'moyasar';
    if (process.env.NODE_ENV === 'production') {
      throw new PaymentConfigurationError('The mock card provider cannot be used in production');
    }
    return 'mock';
  }

  forMethod(method: PaymentMethod): PaymentProvider {
    if (method === 'pay_at_store') return this.forProvider('store_counter');
    return this.forProvider(this.cardProviderId());
  }

  forProvider(id: PaymentProviderId): PaymentProvider {
    const override = this.overrides.get(id);
    if (override) return override;
    if (id === 'store_counter') return this.storeCounter;
    if (id === 'mock') {
      if (process.env.NODE_ENV === 'production') {
        throw new PaymentConfigurationError('The mock card provider cannot be used in production');
      }
      return mockPaymentAdapter;
    }
    if (!this.moyasarFromEnv) {
      this.moyasarFromEnv = new MoyasarAdapter({
        secretKey: process.env.MOYASAR_SECRET_KEY || '',
        publishableKey: process.env.MOYASAR_PUBLISHABLE_KEY || '',
      });
    }
    return this.moyasarFromEnv;
  }

  /** Tests: swap in an adapter (e.g. Moyasar with a stubbed fetch). */
  register(provider: PaymentProvider): void {
    this.overrides.set(provider.id, provider);
  }

  unregister(id: PaymentProviderId): void {
    this.overrides.delete(id);
  }
}

export const PaymentService = new PaymentServiceRegistry();

export default PaymentService;
