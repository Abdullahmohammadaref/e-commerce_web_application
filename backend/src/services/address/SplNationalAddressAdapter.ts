/**
 * @file SplNationalAddressAdapter.ts
 * @description Saudi Post (SPL) National Address API v3.1 integration supporting short-code
 * lookup, map pin reverse geocoding (with longitude-first ObjLatLng parsing), and structured search.
 */

import { EmailService } from '../email/EmailService.ts';
import type {
  AddressLookupOutcome,
  NormalizedAddressResult,
} from './MockAddressLookupAdapter.ts';

const SPL_BASE_URL = 'https://apina.address.gov.sa';
const SPL_TIMEOUT_MS = 4000;

export class SplQuotaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SplQuotaError';
  }
}

interface SplAddressItem {
  ObjLatLng?: string;
  Latitude?: string | number;
  Longitude?: string | number;
  BuildingNumber?: string;
  buildingNumber?: string;
  Street?: string;
  Street_L2?: string;
  street?: string;
  District?: string;
  District_L2?: string;
  district?: string;
  City?: string;
  City_L2?: string;
  city?: string;
  PostCode?: string;
  postCode?: string;
  AdditionalNumber?: string;
  additionalNumber?: string;
  RegionName?: string;
  RegionName_L2?: string;
  ShortAddress?: string;
}

interface SplApiResponse {
  success?: boolean;
  statusdescription?: string;
  Addresses?: SplAddressItem[] | null;
  PostCode?: Array<{ postCode?: string; regionName?: string; hasParcels?: boolean }> | null;
}

function parseObjLatLng(raw?: string): { lat: number; lng: number } | null {
  if (!raw || typeof raw !== 'string') return null;
  // SPL ObjLatLng format is "<ObjectId> <Longitude> <Latitude>"
  const parts = raw.trim().split(/\s+/);
  if (parts.length < 3) return null;
  const lng = Number(parts[parts.length - 2]);
  const lat = Number(parts[parts.length - 1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function mapSplItem(item: SplAddressItem, shortCodeHint?: string): NormalizedAddressResult {
  const fromObj = parseObjLatLng(item.ObjLatLng);
  const lat = Number(item.Latitude ?? fromObj?.lat ?? 0) || 0;
  const lng = Number(item.Longitude ?? fromObj?.lng ?? 0) || 0;

  const streetEn = (item.Street || item.street || '').trim();
  const streetAr = (item.Street_L2 || streetEn).trim();
  const districtEn = (item.District || item.district || '').trim();
  const districtAr = (item.District_L2 || districtEn).trim();
  const cityEn = (item.City || item.city || '').trim();
  const cityAr = (item.City_L2 || cityEn).trim();
  const regionEn = (item.RegionName || '').trim();
  const regionAr = (item.RegionName_L2 || regionEn).trim();
  const shortCode = (item.ShortAddress || shortCodeHint || '').trim().toUpperCase();

  return {
    ...(shortCode ? { shortCode } : {}),
    buildingNumber: String(item.BuildingNumber ?? item.buildingNumber ?? '').trim(),
    street: { ar: streetAr, en: streetEn },
    district: { ar: districtAr, en: districtEn },
    city: { ar: cityAr, en: cityEn },
    postCode: String(item.PostCode ?? item.postCode ?? '').trim(),
    additionalNumber: String(item.AdditionalNumber ?? item.additionalNumber ?? '').trim(),
    ...(regionEn || regionAr ? { region: { ar: regionAr, en: regionEn } } : {}),
    lat,
    lng,
    source: 'spl',
  };
}

export class SplNationalAddressAdapter {
  isConfigured(): boolean {
    return Boolean(process.env.SPL_NATIONAL_ADDRESS_API_KEY?.trim());
  }

  private async fetchSpl(pathAndQuery: string): Promise<SplApiResponse | null> {
    const apiKey = process.env.SPL_NATIONAL_ADDRESS_API_KEY?.trim();
    if (!apiKey) return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SPL_TIMEOUT_MS);

    try {
      const res = await fetch(`${SPL_BASE_URL}${pathAndQuery}`, {
        method: 'GET',
        headers: {
          api_key: apiKey,
        },
        signal: controller.signal,
      });

      if (res.status === 403 || res.status === 429) {
        await EmailService.queueStaffAlert(
          'spl_quota_exceeded',
          `SPL National Address HTTP ${res.status}`,
          `SPL gateway returned ${res.status} for ${pathAndQuery}. Falling back automatically to backup lookup provider.`,
          `spl_quota:${res.status}`,
        );
        throw new SplQuotaError(`SPL quota or access error (${res.status})`);
      }

      if (res.status === 401) {
        console.error('[SplNationalAddressAdapter] Invalid SPL_NATIONAL_ADDRESS_API_KEY (401)');
        return null;
      }

      if (!res.ok) {
        return null;
      }

      return (await res.json().catch(() => null)) as SplApiResponse | null;
    } finally {
      clearTimeout(timer);
    }
  }

  async lookupByShortCode(code: string): Promise<AddressLookupOutcome | null> {
    if (!this.isConfigured()) return null;
    const normalized = code.replace(/\s+/g, '').toUpperCase();
    const url = `/NationalAddress/NationalAddressByShortAddress/NationalAddressByShortAddress?shortaddress=${encodeURIComponent(normalized)}&format=json&language=E&encode=utf8`;

    const data = await this.fetchSpl(url);
    if (!data) return null;
    if (!data.success || !Array.isArray(data.Addresses) || data.Addresses.length === 0) {
      return { status: 'not_found', source: 'spl' };
    }

    const mapped = mapSplItem(data.Addresses[0]!, normalized);
    return { status: 'ok', source: 'spl', address: mapped };
  }

  async reverseGeocode(lat: number, lng: number): Promise<AddressLookupOutcome | null> {
    if (!this.isConfigured()) return null;
    const url = `/NationalAddress/v3.1/Address/address-geocode?lat=${encodeURIComponent(String(lat))}&long=${encodeURIComponent(String(lng))}&format=json&language=E&encode=utf8`;

    const data = await this.fetchSpl(url);
    if (!data || !data.success) return null;

    if (Array.isArray(data.Addresses) && data.Addresses.length > 0) {
      const mapped = mapSplItem(data.Addresses[0]!);
      if (!mapped.lat) mapped.lat = lat;
      if (!mapped.lng) mapped.lng = lng;
      return { status: 'ok', source: 'spl', address: mapped };
    }

    // SPL sometimes returns PostCode-only metadata with Addresses: null — let AddressLookupService enrich via OSM
    return null;
  }

  async searchAddress(query: {
    q?: string;
    city?: string;
    district?: string;
    street?: string;
    buildingNumber?: string;
    postCode?: string;
    additionalNumber?: string;
  }): Promise<AddressLookupOutcome | null> {
    if (!this.isConfigured()) return null;

    const hasStructured = Boolean(
      query.city || query.district || query.street || query.buildingNumber || query.postCode || query.additionalNumber,
    );

    let url: string;
    if (hasStructured) {
      const params = new URLSearchParams({ format: 'json', language: 'E', encode: 'utf8' });
      if (query.city) params.set('cityname', query.city.trim());
      if (query.district) params.set('districtname', query.district.trim());
      if (query.street) params.set('streetname', query.street.trim());
      if (query.buildingNumber) params.set('buildingnumber', query.buildingNumber.trim());
      if (query.postCode) params.set('zipcode', query.postCode.trim());
      if (query.additionalNumber) params.set('additionalnumber', query.additionalNumber.trim());
      url = `/NationalAddress/v3.1/Address/address-fixed-params?${params.toString()}`;
    } else if (query.q?.trim()) {
      const params = new URLSearchParams({
        addressstring: query.q.trim(),
        format: 'json',
        language: 'E',
        encode: 'utf8',
      });
      url = `/NationalAddress/v3.1/Address/address-free-text?${params.toString()}`;
    } else {
      return { status: 'not_found', source: 'spl', results: [] };
    }

    const data = await this.fetchSpl(url);
    if (!data) return null;
    if (!data.success || !Array.isArray(data.Addresses) || data.Addresses.length === 0) {
      return { status: 'not_found', source: 'spl', results: [] };
    }

    const results = data.Addresses.slice(0, 5).map((item) => mapSplItem(item));
    return { status: 'ok', source: 'spl', results };
  }
}
