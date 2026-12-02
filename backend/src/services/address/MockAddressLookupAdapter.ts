/**
 * @file MockAddressLookupAdapter.ts
 * @description Offline national address adapter (default and in tests): returns the documented SPL sample
 * for short code RRRD2929 and "not found" for every other code. No network.
 */

import type { AddressLookupAdapter, AdapterLookupResult, NormalizedNationalAddress } from './AddressLookupService.ts';
import type { GeoPoint } from '../../types/order.ts';

export const MOCK_SAMPLE_ADDRESS: NormalizedNationalAddress = {
  shortCode: 'RRRD2929',
  buildingNumber: '8228',
  street: { ar: 'طريق الملك عبدالعزيز', en: 'King Abdulaziz Road' },
  district: { ar: 'العمل', en: 'Al Amal' },
  city: { ar: 'الرياض', en: 'Riyadh' },
  region: { ar: 'منطقة الرياض', en: 'Ar Riyadh' },
  postCode: '12643',
  additionalNumber: '2121',
  location: { lat: 24.6501763, lng: 46.7167087 },
};

export class MockAddressLookupAdapter implements AddressLookupAdapter {
  readonly id = 'mock' as const;

  async lookupShortCode(shortCode: string, _signal: AbortSignal): Promise<AdapterLookupResult> {
    return shortCode === MOCK_SAMPLE_ADDRESS.shortCode
      ? { status: 'found', address: structuredClone(MOCK_SAMPLE_ADDRESS) }
      : { status: 'not_found' };
  }

  async reverseGeocode(_point: GeoPoint, _signal: AbortSignal): Promise<AdapterLookupResult> {
    return { status: 'not_found' };
  }
}

export default MockAddressLookupAdapter;
