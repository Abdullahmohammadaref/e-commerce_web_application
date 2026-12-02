/**
 * @file SplNationalAddressAdapter.ts
 * @description Saudi Post (SPL) National Address API adapter (national-address-api.md §5–§7): short address
 * lookup and map-pin reverse geocoding against https://apina.address.gov.sa with the backend-only
 * `api_key` header, `encode=utf8`, and defensive parsing (longitude-first `ObjLatLng`, `_L2` twins,
 * inconsistent casing). Off until SPL_NATIONAL_ADDRESS_API_KEY exists; real responses still to be verified.
 */

import type { AddressLookupAdapter, AdapterLookupResult, NormalizedNationalAddress } from './AddressLookupService.ts';
import type { GeoPoint } from '../../types/order.ts';

export interface SplAdapterOptions {
  apiKey: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

type RawRecord = Record<string, unknown>;

function asRecord(value: unknown): RawRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as RawRecord) : {};
}

/** Reads a field case-insensitively; SPL mixes `PostCode` and `postCode` between versions. */
function field(record: RawRecord, name: string): string {
  const wanted = name.toLowerCase();
  for (const [key, value] of Object.entries(record)) {
    if (key.toLowerCase() === wanted && (typeof value === 'string' || typeof value === 'number')) {
      return String(value).trim();
    }
  }
  return '';
}

function parseLocation(record: RawRecord): GeoPoint | null {
  // ObjLatLng = "<ObjectId> <Longitude> <Latitude>" — longitude comes first.
  const parts = field(record, 'ObjLatLng').split(/\s+/).filter(Boolean);
  if (parts.length >= 3) {
    const lng = Number(parts[1]);
    const lat = Number(parts[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
  }
  const lat = Number(field(record, 'Latitude'));
  const lng = Number(field(record, 'Longitude'));
  if (field(record, 'Latitude') && Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
  return null;
}

/** With `language=A` the main fields are Arabic and the `_L2` twins are English. */
function bilingual(record: RawRecord, name: string): { ar: string; en: string } {
  const ar = field(record, name);
  const en = field(record, `${name}_L2`);
  return { ar: ar || en, en: en || ar };
}

export function normalizeSplAddress(raw: unknown, shortCode: string): NormalizedNationalAddress | null {
  const record = asRecord(raw);
  const city = bilingual(record, 'City');
  if (!city.ar && !city.en) return null;
  return {
    shortCode,
    buildingNumber: field(record, 'BuildingNumber'),
    street: bilingual(record, 'Street'),
    district: bilingual(record, 'District'),
    city,
    region: bilingual(record, 'RegionName'),
    postCode: field(record, 'PostCode'),
    additionalNumber: field(record, 'AdditionalNumber'),
    location: parseLocation(record),
  };
}

export class SplNationalAddressAdapter implements AddressLookupAdapter {
  readonly id = 'spl' as const;
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: SplAdapterOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl ?? 'https://apina.address.gov.sa').replace(/\/+$/, '');
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  private async get(path: string, params: Record<string, string>, signal: AbortSignal): Promise<RawRecord> {
    if (!this.apiKey) throw new Error('SPL_NATIONAL_ADDRESS_API_KEY is not configured');
    const query = new URLSearchParams({ format: 'json', language: 'A', encode: 'utf8', ...params });
    const res = await this.fetchImpl(`${this.baseUrl}${path}?${query.toString()}`, {
      headers: { api_key: this.apiKey, Accept: 'application/json' },
      signal,
    });
    if (!res.ok) throw new Error(`SPL responded with HTTP ${res.status}`);
    return asRecord(await res.json());
  }

  private firstAddress(body: RawRecord): unknown {
    const list = body.Addresses ?? body.addresses;
    return Array.isArray(list) && list.length > 0 ? list[0] : null;
  }

  async lookupShortCode(shortCode: string, signal: AbortSignal): Promise<AdapterLookupResult> {
    const body = await this.get(
      '/NationalAddress/NationalAddressByShortAddress/NationalAddressByShortAddress',
      { shortaddress: shortCode },
      signal,
    );
    if (body.success === false) return { status: 'not_found' };
    const address = normalizeSplAddress(this.firstAddress(body), shortCode);
    return address ? { status: 'found', address } : { status: 'not_found' };
  }

  async reverseGeocode(point: GeoPoint, signal: AbortSignal): Promise<AdapterLookupResult> {
    const body = await this.get(
      '/NationalAddress/v3.1/Address/address-geocode',
      { lat: String(point.lat), long: String(point.lng) },
      signal,
    );
    const address = normalizeSplAddress(this.firstAddress(body), '');
    return address ? { status: 'found', address: { ...address, location: address.location ?? point } } : { status: 'not_found' };
  }
}

export default SplNationalAddressAdapter;
