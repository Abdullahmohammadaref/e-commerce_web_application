/**
 * @file OtoAddressAdapter.ts
 * @description OTO National Address fallback provider calling POST /rest/v2/getNationalAddressFromShortCode
 * with shared cached OTO Bearer authentication whenever SPL lookup hits quota or misses a short code.
 */

import { OtoCarrierAdapter } from '../shipping/OtoCarrierAdapter.ts';
import type {
  AddressLookupOutcome,
  NormalizedAddressResult,
} from './MockAddressLookupAdapter.ts';
import type { ShortCodeFallbackProvider } from './AddressLookupService.ts';

interface OtoNationalAddressFields {
  street?: string;
  district?: string;
  city?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  lat?: string | number;
  lon?: string | number;
  lng?: string | number;
}

interface OtoNationalAddressResponse extends OtoNationalAddressFields {
  success?: boolean;
  message?: string;
  data?: OtoNationalAddressFields | null;
}

export class OtoAddressAdapter implements ShortCodeFallbackProvider {
  async lookupByShortCode(code: string): Promise<AddressLookupOutcome | null> {
    if (!OtoCarrierAdapter.hasRefreshToken()) {
      return null;
    }

    const normalizedCode = code.replace(/\s+/g, '').toUpperCase();
    const res = await OtoCarrierAdapter.authenticatedJson<OtoNationalAddressResponse>(
      '/rest/v2/getNationalAddressFromShortCode',
      {
        method: 'POST',
        body: JSON.stringify({ shortAddressCode: normalizedCode }),
      },
    );

    if (res.success === false) {
      return {
        status: 'not_found',
        source: 'oto',
        message: res.message || 'Address short code not found in OTO',
      };
    }

    const payload = res.data || res;
    const city = String(payload.city || '').trim();
    const street = String(payload.street || '').trim();
    const district = String(payload.district || '').trim();
    const buildingNumber = String(payload.buildingNumber || '').trim();
    const postCode = String(payload.postCode || '').trim();
    const additionalNumber = String(payload.additionalNumber || '').trim();

    if (!city && !street && !district && !postCode) {
      return {
        status: 'not_found',
        source: 'oto',
        message: 'Empty National Address response from OTO',
      };
    }

    const latRaw = Number(payload.lat ?? 24.7136);
    const lngRaw = Number(payload.lon ?? payload.lng ?? 46.6753);

    const address: NormalizedAddressResult = {
      shortCode: normalizedCode,
      buildingNumber,
      street: { ar: street, en: street },
      district: { ar: district, en: district },
      city: { ar: city, en: city },
      postCode,
      additionalNumber,
      lat: Number.isFinite(latRaw) ? latRaw : 24.7136,
      lng: Number.isFinite(lngRaw) ? lngRaw : 46.6753,
      source: 'oto',
    };

    return {
      status: 'ok',
      source: 'oto',
      address,
    };
  }
}
