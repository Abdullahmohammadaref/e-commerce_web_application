/**
 * @file CarrierProvider.ts
 * @description Pluggable courier adapter contract (GEMINI.md §2.2) plus the env-based registry.
 * `manual` (staff type the tracking number) is the default; `mock` serves tests; a real SMSA / OTO /
 * Torod integration later is one more adapter behind the same interface.
 */

import { ManualCarrierAdapter } from './ManualCarrierAdapter.ts';
import { MockCarrierAdapter } from './MockCarrierAdapter.ts';

export interface ShipmentOrderRef {
  orderNumber: string;
  customerName: string;
  city: string;
}

export interface ShipmentInput {
  carrier?: string;
  trackingNumber?: string;
}

export interface ShipmentResult {
  carrier: string;
  trackingNumber: string;
  trackingUrl: string;
  labelUrl: string;
}

export type CarrierShipmentStatus = 'unknown' | 'in_transit' | 'delivered';

export interface CarrierProvider {
  readonly id: 'manual' | 'mock';
  createShipment(order: ShipmentOrderRef, input: ShipmentInput): Promise<ShipmentResult>;
  getTrackingUrl(carrier: string, trackingNumber: string): string;
  getStatus(trackingNumber: string): Promise<CarrierShipmentStatus>;
}

export class CarrierInputError extends Error {}

let manualCarrier: CarrierProvider | null = null;
let mockCarrier: CarrierProvider | null = null;

/**
 * Returns the carrier adapter named by SHIPPING_CARRIER_PROVIDER (`manual` by default).
 * Adapters are created lazily so the adapter modules can import this file's error class.
 */
export function getCarrierProvider(): CarrierProvider {
  if (process.env.SHIPPING_CARRIER_PROVIDER === 'mock') {
    mockCarrier ??= new MockCarrierAdapter();
    return mockCarrier;
  }
  manualCarrier ??= new ManualCarrierAdapter();
  return manualCarrier;
}
