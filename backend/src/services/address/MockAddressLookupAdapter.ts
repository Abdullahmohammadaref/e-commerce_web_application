/**
 * @file MockAddressLookupAdapter.ts
 * @description Deterministic offline National Address adapter used in automated tests and local
 * dev when ADDRESS_LOOKUP_PROVIDER=mock, supporting short codes (e.g. RRRD2929), reverse pin
 * geocoding inside/outside KSA, and manual address search verification.
 */

export interface BilingualAddressFields {
  ar: string;
  en: string;
}

export interface NormalizedAddressResult {
  shortCode?: string;
  buildingNumber: string;
  street: BilingualAddressFields;
  district: BilingualAddressFields;
  city: BilingualAddressFields;
  postCode: string;
  additionalNumber: string;
  region?: BilingualAddressFields;
  lat: number;
  lng: number;
  source: 'spl' | 'oto' | 'osm' | 'mock';
}

export interface AddressLookupOutcome {
  status: 'ok' | 'not_found' | 'outside_ksa' | 'error';
  source?: 'spl' | 'oto' | 'osm' | 'mock';
  address?: NormalizedAddressResult;
  results?: NormalizedAddressResult[];
  message?: string;
}

const MOCK_SHORT_CODES: Record<string, NormalizedAddressResult> = {
  RRRD2929: {
    shortCode: 'RRRD2929',
    buildingNumber: '8228',
    street: { ar: 'طريق الملك عبدالعزيز', en: 'King Abdulaziz Road' },
    district: { ar: 'الأمل', en: 'Al Amal' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    postCode: '12643',
    additionalNumber: '2121',
    region: { ar: 'منطقة الرياض', en: 'Ar Riyadh' },
    lat: 24.6501763,
    lng: 46.7167087,
    source: 'mock',
  },
  JEDH4411: {
    shortCode: 'JEDH4411',
    buildingNumber: '4411',
    street: { ar: 'طريق الأمير سلطان', en: 'Prince Sultan Road' },
    district: { ar: 'الروضة', en: 'Al Rawdah' },
    city: { ar: 'جدة', en: 'Jeddah' },
    postCode: '23435',
    additionalNumber: '7812',
    region: { ar: 'منطقة مكة المكرمة', en: 'Makkah' },
    lat: 21.5619,
    lng: 39.1465,
    source: 'mock',
  },
};

export function isRoughlyInsideKsa(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  return lat >= 16.0 && lat <= 32.5 && lng >= 34.4 && lng <= 55.7;
}

export class MockAddressLookupAdapter {
  private customCodes = new Map<string, NormalizedAddressResult>();

  seedShortCode(code: string, result: NormalizedAddressResult): void {
    this.customCodes.set(code.toUpperCase(), result);
  }

  clearCustom(): void {
    this.customCodes.clear();
  }

  async lookupByShortCode(code: string): Promise<AddressLookupOutcome> {
    const normalized = code.replace(/\s+/g, '').toUpperCase();
    const hit = this.customCodes.get(normalized) || MOCK_SHORT_CODES[normalized];
    if (!hit) {
      return { status: 'not_found', source: 'mock', message: 'Short address code not found' };
    }
    return { status: 'ok', source: 'mock', address: { ...hit } };
  }

  async reverseGeocode(lat: number, lng: number): Promise<AddressLookupOutcome> {
    if (!isRoughlyInsideKsa(lat, lng)) {
      return { status: 'outside_ksa', source: 'mock', message: 'Location is outside Saudi Arabia' };
    }

    const isJeddah = lng < 42.0;
    const addr: NormalizedAddressResult = isJeddah
      ? {
          shortCode: 'JEDH4411',
          buildingNumber: '4411',
          street: { ar: 'طريق الأمير سلطان', en: 'Prince Sultan Road' },
          district: { ar: 'الروضة', en: 'Al Rawdah' },
          city: { ar: 'جدة', en: 'Jeddah' },
          postCode: '23435',
          additionalNumber: '7812',
          lat,
          lng,
          source: 'mock',
        }
      : {
          shortCode: 'RRRD2929',
          buildingNumber: '8228',
          street: { ar: 'طريق الملك عبدالعزيز', en: 'King Abdulaziz Road' },
          district: { ar: 'الأمل', en: 'Al Amal' },
          city: { ar: 'الرياض', en: 'Riyadh' },
          postCode: '12643',
          additionalNumber: '2121',
          lat,
          lng,
          source: 'mock',
        };

    return { status: 'ok', source: 'mock', address: addr };
  }

  async searchAddress(query: {
    q?: string;
    city?: string;
    district?: string;
    street?: string;
  }): Promise<AddressLookupOutcome> {
    const text = `${query.q || ''} ${query.city || ''} ${query.district || ''} ${query.street || ''}`
      .toLowerCase()
      .trim();
    if (!text || text.includes('notfound') || text.includes('unknown')) {
      return { status: 'not_found', source: 'mock', results: [] };
    }
    const base =
      text.includes('jeddah') || text.includes('جدة')
        ? MOCK_SHORT_CODES.JEDH4411!
        : MOCK_SHORT_CODES.RRRD2929!;
    return { status: 'ok', source: 'mock', results: [{ ...base }] };
  }
}
