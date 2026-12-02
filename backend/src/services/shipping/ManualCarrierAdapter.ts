/**
 * @file ManualCarrierAdapter.ts
 * @description Default courier adapter: staff type the carrier and tracking number in the admin
 * console; the customer tracking link is built from a per-carrier URL template.
 */

import {
  CarrierInputError,
  type CarrierProvider,
  type CarrierShipmentStatus,
  type ShipmentInput,
  type ShipmentOrderRef,
  type ShipmentResult,
} from './CarrierProvider.ts';

/** Public tracking pages for the couriers staff can pick. `{n}` is replaced by the tracking number. */
const TRACKING_URL_TEMPLATES: Record<string, string> = {
  SMSA: 'https://www.smsaexpress.com/trackingdetails?tracknumbers={n}',
  ARAMEX: 'https://www.aramex.com/track/results?ShipmentNumber={n}',
  SPL: 'https://splonline.com.sa/en/shipmentdetailsstatic/?tid={n}',
};

export const KNOWN_CARRIERS = ['SMSA', 'ARAMEX', 'SPL', 'OTO', 'OTHER'] as const;

const TRACKING_NUMBER_PATTERN = /^[A-Za-z0-9-]{4,40}$/;

export function normalizeCarrierCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '_').slice(0, 30);
}

export class ManualCarrierAdapter implements CarrierProvider {
  readonly id = 'manual' as const;

  async createShipment(_order: ShipmentOrderRef, input: ShipmentInput): Promise<ShipmentResult> {
    const carrier = normalizeCarrierCode(input.carrier ?? '');
    const trackingNumber = (input.trackingNumber ?? '').trim();
    if (!carrier) {
      throw new CarrierInputError('Carrier is required');
    }
    if (!TRACKING_NUMBER_PATTERN.test(trackingNumber)) {
      throw new CarrierInputError('Tracking number must be 4-40 letters, digits or dashes');
    }
    return {
      carrier,
      trackingNumber,
      trackingUrl: this.getTrackingUrl(carrier, trackingNumber),
      labelUrl: '',
    };
  }

  getTrackingUrl(carrier: string, trackingNumber: string): string {
    const template = TRACKING_URL_TEMPLATES[normalizeCarrierCode(carrier)];
    return template ? template.replace('{n}', encodeURIComponent(trackingNumber)) : '';
  }

  async getStatus(_trackingNumber: string): Promise<CarrierShipmentStatus> {
    // Manual shipments have no courier feed; staff move the order to Delivered themselves.
    return 'unknown';
  }
}

export default ManualCarrierAdapter;
