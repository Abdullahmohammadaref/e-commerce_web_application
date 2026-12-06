/**
 * @file AddressLookupService.ts
 * @description Orchestrates the automatic Saudi National Address lookup fallback chain
 * (SPL -> OTO short-code / OSM Nominatim) with 30-day MongoDB caching, KSA bounds enforcement,
 * and deterministic test mock switching.
 */

import AddressLookupCacheModel from '../../models/addressLookupCache.model.ts';
import {
  isRoughlyInsideKsa,
  MockAddressLookupAdapter,
  type AddressLookupOutcome,
  type NormalizedAddressResult,
} from './MockAddressLookupAdapter.ts';
import { NominatimAddressAdapter } from './NominatimAddressAdapter.ts';
import { OtoAddressAdapter } from './OtoAddressAdapter.ts';
import { SplNationalAddressAdapter } from './SplNationalAddressAdapter.ts';

const SHORT_CODE_REGEX = /^[A-Z]{4}\d{4}$/;
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface ShortCodeFallbackProvider {
  lookupByShortCode(code: string): Promise<AddressLookupOutcome | null>;
}

export interface AddressSearchQuery {
  q?: string;
  city?: string;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
}

export class AddressLookupService {
  private static mockAdapter = new MockAddressLookupAdapter();
  private static splAdapter = new SplNationalAddressAdapter();
  private static osmAdapter = new NominatimAddressAdapter();
  private static otoFallback: ShortCodeFallbackProvider | null = new OtoAddressAdapter();

  static registerOtoFallback(adapter: ShortCodeFallbackProvider): void {
    this.otoFallback = adapter;
  }

  static getMockAdapter(): MockAddressLookupAdapter {
    return this.mockAdapter;
  }

  static isMockMode(): boolean {
    if (process.env.NODE_ENV === 'test') {
      return process.env.ADDRESS_FORCE_CHAIN_IN_TEST !== 'true';
    }
    return (process.env.ADDRESS_LOOKUP_PROVIDER || '').trim().toLowerCase() === 'mock';
  }

  static validateShortCode(raw: string): string | null {
    const cleaned = String(raw || '').replace(/\s+/g, '').toUpperCase();
    return SHORT_CODE_REGEX.test(cleaned) ? cleaned : null;
  }

  private static async readCache(cacheKey: string): Promise<Record<string, unknown> | null> {
    try {
      const doc = await AddressLookupCacheModel.findOne({
        cacheKey,
        expiresAt: { $gt: new Date() },
      }).lean();
      return doc?.payload || null;
    } catch {
      return null;
    }
  }

  private static async writeCache(
    cacheKey: string,
    kind: 'short_code' | 'reverse' | 'search',
    source: 'spl' | 'oto' | 'osm' | 'mock',
    payload: Record<string, unknown>,
  ): Promise<void> {
    try {
      await AddressLookupCacheModel.findOneAndUpdate(
        { cacheKey },
        {
          $set: {
            kind,
            source,
            payload,
            expiresAt: new Date(Date.now() + CACHE_TTL_MS),
          },
        },
        { upsert: true },
      );
    } catch {
      // Never break address lookup if cache write fails
    }
  }

  static async lookupByShortCode(rawCode: string): Promise<AddressLookupOutcome> {
    const code = this.validateShortCode(rawCode);
    if (!code) {
      return {
        status: 'error',
        message: 'Short address must be 4 letters followed by 4 digits (e.g. RRRD2929)',
      };
    }

    if (this.isMockMode()) {
      return this.mockAdapter.lookupByShortCode(code);
    }

    const cacheKey = `short:${code}`;
    const cached = await this.readCache(cacheKey);
    if (cached && cached.address) {
      const addr = cached.address as NormalizedAddressResult;
      return { status: 'ok', source: addr.source, address: addr };
    }

    try {
      const splRes = await this.splAdapter.lookupByShortCode(code);
      if (splRes?.status === 'ok' && splRes.address) {
        await this.writeCache(cacheKey, 'short_code', 'spl', { address: splRes.address });
        return splRes;
      }
    } catch {
      // SPL quota / timeout -> automatically fall through to OTO
    }

    if (this.otoFallback) {
      try {
        const otoRes = await this.otoFallback.lookupByShortCode(code);
        if (otoRes?.status === 'ok' && otoRes.address) {
          await this.writeCache(cacheKey, 'short_code', 'oto', { address: otoRes.address });
          return otoRes;
        }
      } catch {
        // Fallback exhausted cleanly
      }
    }

    return { status: 'not_found', message: 'Address short code not found' };
  }

  static async reverseGeocode(lat: number, lng: number): Promise<AddressLookupOutcome> {
    if (!isRoughlyInsideKsa(lat, lng)) {
      return { status: 'outside_ksa', message: 'Selected coordinates are outside Saudi Arabia' };
    }

    if (this.isMockMode()) {
      return this.mockAdapter.reverseGeocode(lat, lng);
    }

    const cacheKey = `rev:${lat.toFixed(4)}:${lng.toFixed(4)}`;
    const cached = await this.readCache(cacheKey);
    if (cached && cached.address) {
      const addr = cached.address as NormalizedAddressResult;
      return { status: 'ok', source: addr.source, address: addr };
    }

    try {
      const splRes = await this.splAdapter.reverseGeocode(lat, lng);
      if (splRes?.status === 'ok' && splRes.address) {
        await this.writeCache(cacheKey, 'reverse', 'spl', { address: splRes.address });
        return splRes;
      }
    } catch {
      // Fall through cleanly to OSM Nominatim
    }

    const osmRes = await this.osmAdapter.reverseGeocode(lat, lng);
    if (osmRes.status === 'ok' && osmRes.address) {
      await this.writeCache(cacheKey, 'reverse', 'osm', { address: osmRes.address });
    }
    return osmRes;
  }

  static async searchAddress(query: AddressSearchQuery): Promise<AddressLookupOutcome> {
    const normalizedKey = [
      query.q || '',
      query.city || '',
      query.district || '',
      query.street || '',
      query.buildingNumber || '',
      query.postCode || '',
      query.additionalNumber || '',
    ]
      .map((v) => v.trim().toLowerCase())
      .join('|');

    if (!normalizedKey.replace(/\|/g, '')) {
      return { status: 'not_found', results: [] };
    }

    if (this.isMockMode()) {
      return this.mockAdapter.searchAddress(query);
    }

    const cacheKey = `search:${normalizedKey}`;
    const cached = await this.readCache(cacheKey);
    if (cached && Array.isArray(cached.results)) {
      return {
        status: cached.results.length > 0 ? 'ok' : 'not_found',
        results: cached.results as NormalizedAddressResult[],
      };
    }

    try {
      const splRes = await this.splAdapter.searchAddress(query);
      if (splRes?.status === 'ok' && splRes.results && splRes.results.length > 0) {
        await this.writeCache(cacheKey, 'search', 'spl', { results: splRes.results });
        return splRes;
      }
    } catch {
      // Fall through cleanly to OSM Nominatim
    }

    const osmRes = await this.osmAdapter.searchAddress(query);
    if (osmRes.status === 'ok' && osmRes.results && osmRes.results.length > 0) {
      await this.writeCache(cacheKey, 'search', 'osm', { results: osmRes.results });
    }
    return osmRes;
  }
}
