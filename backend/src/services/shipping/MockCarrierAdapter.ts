/**
 * @file MockCarrierAdapter.ts
 * @description Deterministic offline shipping carrier adapter used strictly in automated tests
 * to simulate shipment booking, opaque tracking URLs, and status polling without network calls.
 */

import type { IOrder } from '../../types/order.ts';
import type {
  CarrierConfigCheck,
  CarrierProvider,
  CarrierStatusResult,
  CreateShipmentOptions,
  CreateShipmentResult,
} from './CarrierProvider.ts';

export class MockCarrierAdapter implements CarrierProvider {
  readonly id = 'mock' as const;
  private statusOverrides = new Map<string, CarrierStatusResult>();

  configCheck(): CarrierConfigCheck {
    return { ok: true, missing: [] };
  }

  setMockStatus(orderNumber: string, status: CarrierStatusResult): void {
    this.statusOverrides.set(orderNumber, status);
  }

  clearMockStatuses(): void {
    this.statusOverrides.clear();
  }

  async createShipment(
    order: IOrder,
    options: CreateShipmentOptions = {},
  ): Promise<CreateShipmentResult> {
    const suffix = order.orderNumber.replace(/[^A-Z0-9]/gi, '');
    const carrier = (options.carrier || 'Aramex').trim();
    const trackingNumber = (options.trackingNumber || `MOCKTRK-${suffix}`).trim();
    const trackingUrl = (
      options.trackingUrl || `https://track.mock.example/shipment/${trackingNumber}`
    ).trim();
    const labelUrl = (
      options.labelUrl || `https://track.mock.example/awb/${trackingNumber}.pdf`
    ).trim();
    const pickupCode =
      options.pickupLocationCode ||
      order.items?.[0]?.allocations?.[0]?.otoPickupLocationCode ||
      order.items?.[0]?.allocations?.[0]?.warehouseCode ||
      'default_wh';

    return {
      provider: 'mock',
      carrier,
      providerOrderId: `mock_ord_${suffix}`,
      providerShipmentId: `mock_shp_${suffix}`,
      trackingNumber,
      trackingUrl,
      labelUrl,
      pickupLocationCode: pickupCode,
    };
  }

  getTrackingUrl(order: IOrder): string | null {
    const url = order.shipping?.trackingUrl?.trim();
    return url || null;
  }

  async getStatus(order: IOrder): Promise<CarrierStatusResult | null> {
    const overridden = this.statusOverrides.get(order.orderNumber);
    if (overridden) return overridden;
    if (!order.shipping?.trackingNumber) return null;
    return {
      rawStatus: 'In Transit',
      mappedOrderStatus: 'shipped',
      ...(order.shipping.carrier ? { carrier: order.shipping.carrier } : {}),
      trackingNumber: order.shipping.trackingNumber,
      ...(order.shipping.trackingUrl ? { trackingUrl: order.shipping.trackingUrl } : {}),
    };
  }
}
