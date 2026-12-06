/**
 * @file ksaCities.ts
 * @description Curated list of Kingdom of Saudi Arabia cities with Arabic/English labels
 * and default coordinates for map centering and manual delivery entry.
 */

export interface KsaCityOption {
  value: string
  ar: string
  en: string
  lat: number
  lng: number
}

export const KSA_CITIES: ReadonlyArray<KsaCityOption> = [
  { value: 'Riyadh', ar: 'الرياض', en: 'Riyadh', lat: 24.7136, lng: 46.6753 },
  { value: 'Jeddah', ar: 'جدة', en: 'Jeddah', lat: 21.5433, lng: 39.1728 },
  { value: 'Dammam', ar: 'الدمام', en: 'Dammam', lat: 26.4207, lng: 50.0888 },
  { value: 'Khobar', ar: 'الخبر', en: 'Khobar', lat: 26.2172, lng: 50.1971 },
  { value: 'Makkah', ar: 'مكة المكرمة', en: 'Makkah', lat: 21.3891, lng: 39.8579 },
  { value: 'Madinah', ar: 'المدينة المنورة', en: 'Madinah', lat: 24.5247, lng: 39.5692 },
  { value: 'Taif', ar: 'الطائف', en: 'Taif', lat: 21.2703, lng: 40.4158 },
  { value: 'Abha', ar: 'أبها', en: 'Abha', lat: 18.2164, lng: 42.5053 },
  { value: 'Khamis Mushait', ar: 'خميس مشيط', en: 'Khamis Mushait', lat: 18.3061, lng: 42.7294 },
  { value: 'Tabuk', ar: 'تبوك', en: 'Tabuk', lat: 28.3835, lng: 36.5662 },
  { value: 'Buraidah', ar: 'بريدة', en: 'Buraidah', lat: 26.326, lng: 43.975 },
  { value: 'Hail', ar: 'حائل', en: 'Hail', lat: 27.5114, lng: 41.7208 },
  { value: 'Al Hofuf', ar: 'الهفوف', en: 'Al Hofuf', lat: 25.3648, lng: 49.5876 },
  { value: 'Jubail', ar: 'الجبيل', en: 'Jubail', lat: 27.0112, lng: 49.6583 },
  { value: 'Yanbu', ar: 'ينبع', en: 'Yanbu', lat: 24.0895, lng: 38.0618 },
  { value: 'Najran', ar: 'نجران', en: 'Najran', lat: 17.5656, lng: 44.2289 },
  { value: 'Jazan', ar: 'جازان', en: 'Jazan', lat: 16.8894, lng: 42.5706 },
  { value: 'Al Bahah', ar: 'الباحة', en: 'Al Bahah', lat: 20.0129, lng: 41.4677 },
  { value: 'Sakaka', ar: 'سكاكا', en: 'Sakaka', lat: 29.9697, lng: 40.2064 },
  { value: 'Arar', ar: 'عرعر', en: 'Arar', lat: 30.9753, lng: 41.0381 },
]

export function findKsaCityByName(name: string): KsaCityOption | undefined {
  const lower = String(name || '')
    .trim()
    .toLowerCase()
  if (!lower) return undefined
  return KSA_CITIES.find(
    (c) => c.value.toLowerCase() === lower || c.en.toLowerCase() === lower || c.ar === name.trim(),
  )
}
