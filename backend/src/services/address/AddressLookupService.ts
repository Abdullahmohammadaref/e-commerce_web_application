/**
 * @file AddressLookupService.ts
 * @description Saudi National Address lookup (spec §2.9, national-address-api.md §8): validates the short
 * address code, serves cached results from MongoDB, otherwise asks the adapter named by
 * ADDRESS_LOOKUP_PROVIDER (`spl` | `mock`) with a 4-second timeout. Never blocks checkout: every failure
 * becomes a "fill it in manually" answer.
 */

import AddressLookupCacheModel from '../../models/addressLookupCache.model.ts';
import { MockAddressLookupAdapter } from './MockAddressLookupAdapter.ts';
import { SplNationalAddressAdapter } from './SplNationalAddressAdapter.ts';
import type { BilingualText } from '../../types/catalog.ts';
import type { GeoPoint } from '../../types/order.ts';

export interface NormalizedNationalAddress {
  shortCode: string;
  buildingNumber: string;
  street: BilingualText;
  district: BilingualText;
  city: BilingualText;
  region: BilingualText;
  postCode: string;
  additionalNumber: string;
  location: GeoPoint | null;
}

export type AdapterLookupResult =
  | { status: 'found'; address: NormalizedNationalAddress }
  | { status: 'not_found' };

export interface AddressLookupAdapter {
  readonly id: 'spl' | 'mock';
  lookupShortCode(shortCode: string, signal: AbortSignal): Promise<AdapterLookupResult>;
  reverseGeocode(point: GeoPoint, signal: AbortSignal): Promise<AdapterLookupResult>;
}

export type AddressLookupResult =
  | { status: 'found'; address: NormalizedNationalAddress; cached: boolean }
  | { status: 'not_found' | 'invalid' | 'unavailable' | 'disabled' };

export const SHORT_ADDRESS_PATTERN = /^[A-Z]{4}\d{4}$/;
const LOOKUP_TIMEOUT_MS = 4000;

/** Uppercases and strips spaces/dashes: "rrrd 2929" → "RRRD2929". */
export function normalizeShortCode(raw: string): string {
  return raw.toUpperCase().replace(/[\s-]+/g, '');
}

export function isValidShortCode(raw: string): boolean {
  return SHORT_ADDRESS_PATTERN.test(normalizeShortCode(raw));
}

class AddressLookupServiceImpl {
  private readonly mock = new MockAddressLookupAdapter();
  private spl: SplNationalAddressAdapter | null = null;
  private override: AddressLookupAdapter | null = null;

  providerId(): 'spl' | 'mock' {
    return (process.env.ADDRESS_LOOKUP_PROVIDER || 'mock').trim().toLowerCase() === 'spl' ? 'spl' : 'mock';
  }

  adapter(): AddressLookupAdapter {
    if (this.override) return this.override;
    if (this.providerId() === 'spl') {
      this.spl ??= new SplNationalAddressAdapter({ apiKey: process.env.SPL_NATIONAL_ADDRESS_API_KEY || '' });
      return this.spl;
    }
    return this.mock;
  }

  /** Tests: replace the adapter (e.g. one that throws or counts calls). Pass null to restore. */
  setAdapterOverride(adapter: AddressLookupAdapter | null): void {
    this.override = adapter;
  }

  async lookupShortCode(raw: string): Promise<AddressLookupResult> {
    const shortCode = normalizeShortCode(raw);
    if (!SHORT_ADDRESS_PATTERN.test(shortCode)) return { status: 'invalid' };

    const adapter = this.adapter();
    const cached = await AddressLookupCacheModel.findOne({ shortCode, provider: adapter.id }).lean();
    if (cached) {
      return { status: 'found', address: cached.address, cached: true };
    }

    try {
      const result = await adapter.lookupShortCode(shortCode, AbortSignal.timeout(LOOKUP_TIMEOUT_MS));
      if (result.status === 'not_found') return { status: 'not_found' };
      await AddressLookupCacheModel.updateOne(
        { shortCode, provider: adapter.id },
        { $set: { address: result.address } },
        { upsert: true },
      );
      return { status: 'found', address: result.address, cached: false };
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.warn(`[address] ${adapter.id} lookup for ${shortCode} failed: ${reason}`);
      return { status: 'unavailable' };
    }
  }

  /** Reverse geocoding only runs against SPL (the mock has no parcel data). */
  async reverseGeocode(point: GeoPoint): Promise<AddressLookupResult> {
    if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng) || Math.abs(point.lat) > 90 || Math.abs(point.lng) > 180) {
      return { status: 'invalid' };
    }
    const adapter = this.adapter();
    if (adapter.id !== 'spl') return { status: 'disabled' };
    try {
      const result = await adapter.reverseGeocode(point, AbortSignal.timeout(LOOKUP_TIMEOUT_MS));
      return result.status === 'found' ? { status: 'found', address: result.address, cached: false } : { status: 'not_found' };
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.warn(`[address] reverse geocode failed: ${reason}`);
      return { status: 'unavailable' };
    }
  }
}

export const AddressLookupService = new AddressLookupServiceImpl();

export default AddressLookupService;
