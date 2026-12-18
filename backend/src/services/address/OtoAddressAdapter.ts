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
  streetName?: string;
  district?: string | { name?: string };
  districtName?: string;
  city?: string | { name?: string };
  cityName?: string;
  buildingNumber?: string;
  buildingName?: string;
  postCode?: string;
  zipCode?: string;
  additionalNumber?: string;
  secondary?: string;
  lat?: string | number;
  lon?: string | number;
  lng?: string | number;
}

interface OtoNationalAddressResponse extends OtoNationalAddressFields {
  success?: boolean;
  message?: string;
  otoErrorMessage?: string;
  data?: OtoNationalAddressFields | null;
}

function readStringOrName(val: unknown): string {
  if (typeof val === 'string') return val.trim();
  if (val && typeof val === 'object' && 'name' in val) {
    const n = (val as { name?: unknown }).name;
    if (typeof n === 'string') return n.trim();
  }
  return '';
}

export class OtoAddressAdapter implements ShortCodeFallbackProvider {
  async lookupByShortCode(code: string): Promise<AddressLookupOutcome | null> {
    if (!OtoCarrierAdapter.hasRefreshToken()) {
      return null;
    }

    const normalizedCode = code.replace(/\s+/g, '').toUpperCase();
    let res: OtoNationalAddressResponse;
    try {
      res = await OtoCarrierAdapter.authenticatedJson<OtoNationalAddressResponse>(
        '/rest/v2/getNationalAddressFromShortCode',
        {
          method: 'POST',
          body: JSON.stringify({ shortAddressCode: normalizedCode }),
        },
      );
    } catch (err) {
      const statusCode =
        err && typeof err === 'object' && 'statusCode' in err
          ? Number((err as { statusCode: unknown }).statusCode)
          : 0;
      if (statusCode === 404) {
        return {
          status: 'not_found',
          source: 'oto',
          message: 'Address short code not found in OTO',
        };
      }
      throw err;
    }

    if (res.success === false) {
      return {
        status: 'not_found',
        source: 'oto',
        message: res.otoErrorMessage || res.message || 'Address short code not found in OTO',
      };
    }

    const payload = res.data || res;
    const city = readStringOrName(payload.cityName) || readStringOrName(payload.city);
    const street = readStringOrName(payload.streetName) || readStringOrName(payload.street);
    const district = readStringOrName(payload.districtName) || readStringOrName(payload.district);
    const buildingNumber =
      readStringOrName(payload.buildingName) || readStringOrName(payload.buildingNumber);
    const postCode = readStringOrName(payload.zipCode) || readStringOrName(payload.postCode);
    const additionalNumber =
      readStringOrName(payload.secondary) || readStringOrName(payload.additionalNumber);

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
