/**
 * @file MockCarrierAdapter.ts
 * @description Offline courier simulator for tests: issues fake tracking numbers and statuses without
 * any network call, honouring staff-provided values when given.
 */

import type {
  CarrierProvider,
  CarrierShipmentStatus,
  ShipmentInput,
  ShipmentOrderRef,
  ShipmentResult,
} from './CarrierProvider.ts';

export class MockCarrierAdapter implements CarrierProvider {
  readonly id = 'mock' as const;
  private counter = 0;
  private readonly statuses = new Map<string, CarrierShipmentStatus>();

  async createShipment(order: ShipmentOrderRef, input: ShipmentInput): Promise<ShipmentResult> {
    this.counter += 1;
    const carrier = (input.carrier ?? 'MOCK').trim().toUpperCase() || 'MOCK';
    const trackingNumber =
      (input.trackingNumber ?? '').trim() ||
      `MOCK-${order.orderNumber}-${String(this.counter).padStart(4, '0')}`;
    this.statuses.set(trackingNumber, 'in_transit');
    return {
      carrier,
      trackingNumber,
      trackingUrl: this.getTrackingUrl(carrier, trackingNumber),
      labelUrl: '',
    };
  }

  getTrackingUrl(_carrier: string, trackingNumber: string): string {
    return `https://carrier.mock/track/${encodeURIComponent(trackingNumber)}`;
  }

  async getStatus(trackingNumber: string): Promise<CarrierShipmentStatus> {
    return this.statuses.get(trackingNumber) ?? 'unknown';
  }

  /** Test helper: simulate the courier reporting a delivery. */
  markDelivered(trackingNumber: string): void {
    this.statuses.set(trackingNumber, 'delivered');
  }
}

export default MockCarrierAdapter;
