/**
 * @file NominatimAddressAdapter.ts
 * @description OpenStreetMap Nominatim reverse-geocoding and address search fallback adapter
 * enforcing 1 req/sec pacing, countrycodes=sa filtering, and non-fake support User-Agent headers.
 */

import mongoose from 'mongoose';
import StorefrontSettings from '../../../models/storefront_settings.model.js';
import type {
  AddressLookupOutcome,
  NormalizedAddressResult,
} from './MockAddressLookupAdapter.ts';

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const REQUEST_TIMEOUT_MS = 5000;
const MIN_INTERVAL_MS = 1050;

const SettingsModel = StorefrontSettings as unknown as mongoose.Model<{
  supportContact?: { email?: string };
}>;

interface NominatimAddressObj {
  house_number?: string;
  road?: string;
  pedestrian?: string;
  suburb?: string;
  neighbourhood?: string;
  city_district?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country_code?: string;
}

interface NominatimPlaceRaw {
  lat?: string;
  lon?: string;
  display_name?: string;
  address?: NominatimAddressObj;
}

let lastRequestAt = 0;

async function enforceRatePacing(): Promise<void> {
  if (process.env.NODE_ENV === 'test') return;
  const elapsed = Date.now() - lastRequestAt;
  if (elapsed < MIN_INTERVAL_MS) {
    await new Promise((resolve) => setTimeout(resolve, MIN_INTERVAL_MS - elapsed));
  }
  lastRequestAt = Date.now();
}

async function resolveUserAgent(): Promise<string> {
  let contactEmail = (process.env.SMTP_USER || '').trim();
  if (!contactEmail) {
    try {
      const doc = await SettingsModel.findOne().select('supportContact').lean();
      if (doc?.supportContact?.email?.trim()) {
        contactEmail = doc.supportContact.email.trim();
      }
    } catch {
      // Ignore DB lookup errors
    }
  }
  const contactSuffix = contactEmail ? ` (${contactEmail})` : '';
  return `KarizmaMiddleEast-Ecommerce/1.0${contactSuffix}`;
}

function mapNominatimPlace(place: NominatimPlaceRaw): NormalizedAddressResult {
  const addr = place.address || {};
  const city = (addr.city || addr.town || addr.village || addr.county || '').trim();
  const district = (addr.suburb || addr.neighbourhood || addr.city_district || '').trim();
  const street = (addr.road || addr.pedestrian || '').trim();
  const state = (addr.state || '').trim();

  return {
    buildingNumber: (addr.house_number || '').trim(),
    street: { ar: street, en: street },
    district: { ar: district, en: district },
    city: { ar: city, en: city },
    postCode: (addr.postcode || '').trim(),
    additionalNumber: '',
    ...(state ? { region: { ar: state, en: state } } : {}),
    lat: Number(place.lat || 0) || 0,
    lng: Number(place.lon || 0) || 0,
    source: 'osm',
  };
}

export class NominatimAddressAdapter {
  async reverseGeocode(lat: number, lng: number): Promise<AddressLookupOutcome> {
    await enforceRatePacing();
    const userAgent = await resolveUserAgent();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const url = `${NOMINATIM_BASE}/reverse?format=jsonv2&lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lng))}&addressdetails=1&accept-language=en`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': userAgent,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        return { status: 'error', source: 'osm', message: `Nominatim HTTP ${res.status}` };
      }

      const data = (await res.json().catch(() => null)) as NominatimPlaceRaw | null;
      if (!data || !data.address) {
        return { status: 'not_found', source: 'osm' };
      }

      if (data.address.country_code?.toLowerCase() !== 'sa') {
        return { status: 'outside_ksa', source: 'osm', message: 'Location is outside Saudi Arabia' };
      }

      const mapped = mapNominatimPlace(data);
      if (!mapped.lat) mapped.lat = lat;
      if (!mapped.lng) mapped.lng = lng;
      return { status: 'ok', source: 'osm', address: mapped };
    } catch (err) {
      return {
        status: 'error',
        source: 'osm',
        message: err instanceof Error ? err.message : 'OSM reverse lookup failed',
      };
    } finally {
      clearTimeout(timer);
    }
  }

  async searchAddress(query: {
    q?: string;
    city?: string;
    district?: string;
    street?: string;
  }): Promise<AddressLookupOutcome> {
    const parts = [query.street, query.district, query.city, query.q]
      .map((s) => (s || '').trim())
      .filter(Boolean);
    if (parts.length === 0) {
      return { status: 'not_found', source: 'osm', results: [] };
    }

    await enforceRatePacing();
    const userAgent = await resolveUserAgent();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const qStr = parts.join(', ');
      const url = `${NOMINATIM_BASE}/search?format=jsonv2&countrycodes=sa&limit=5&addressdetails=1&accept-language=en&q=${encodeURIComponent(qStr)}`;
      const res = await fetch(url, {
        headers: {
          'User-Agent': userAgent,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      if (!res.ok) {
        return { status: 'error', source: 'osm', results: [], message: `Nominatim HTTP ${res.status}` };
      }

      const list = (await res.json().catch(() => [])) as NominatimPlaceRaw[];
      if (!Array.isArray(list) || list.length === 0) {
        return { status: 'not_found', source: 'osm', results: [] };
      }

      const results = list
        .filter((item) => !item.address?.country_code || item.address.country_code.toLowerCase() === 'sa')
        .map(mapNominatimPlace);

      if (results.length === 0) {
        return { status: 'not_found', source: 'osm', results: [] };
      }
      return { status: 'ok', source: 'osm', results };
    } catch (err) {
      return {
        status: 'error',
        source: 'osm',
        results: [],
        message: err instanceof Error ? err.message : 'OSM search failed',
      };
    } finally {
      clearTimeout(timer);
    }
  }
}
