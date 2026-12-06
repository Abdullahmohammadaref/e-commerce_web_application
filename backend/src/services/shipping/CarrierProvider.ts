/**
 * @file CarrierProvider.ts
 * @description Carrier provider adapter contract for Phase 05 shipping & logistics
 * (OTO aggregator, manual courier fallback, and deterministic offline test mock).
 */

import type { IOrder } from '../../types/order.ts';

export type ActiveCarrierProviderId = 'oto' | 'manual' | 'mock';

export interface CarrierConfigCheck {
  ok: boolean;
  missing: string[];
}

export interface CreateShipmentOptions {
  deliveryOptionId?: string | number;
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  labelUrl?: string;
  pickupLocationCode?: string;
}

export interface CreateShipmentResult {
  provider: ActiveCarrierProviderId;
  carrier: string;
  providerOrderId?: string;
  providerShipmentId?: string;
  trackingNumber: string;
  trackingUrl: string;
  labelUrl?: string;
  pickupLocationCode?: string;
  raw?: Record<string, unknown>;
}

export interface CarrierStatusResult {
  rawStatus: string;
  mappedOrderStatus?: 'shipped' | 'delivered' | 'delivery_failed';
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  labelUrl?: string;
  failureReason?: string;
  raw?: Record<string, unknown>;
}

export interface CarrierProvider {
  readonly id: ActiveCarrierProviderId;
  configCheck(): CarrierConfigCheck;
  createShipment(order: IOrder, options?: CreateShipmentOptions): Promise<CreateShipmentResult>;
  getTrackingUrl(order: IOrder): string | null;
  getStatus(order: IOrder): Promise<CarrierStatusResult | null>;
}
