/**
 * @file ksaCities.ts
 * @description Bilingual list of Saudi cities offered in the checkout delivery address (Arabic / English),
 * ordered by the main delivery hubs first. Codes are stable English slugs.
 */

import type { BilingualText } from '@/types/catalog'

export interface KsaCity {
  code: string
  name: BilingualText
}

export const KSA_CITIES: KsaCity[] = [
  { code: 'riyadh', name: { ar: 'الرياض', en: 'Riyadh' } },
  { code: 'jeddah', name: { ar: 'جدة', en: 'Jeddah' } },
  { code: 'makkah', name: { ar: 'مكة المكرمة', en: 'Makkah' } },
  { code: 'madinah', name: { ar: 'المدينة المنورة', en: 'Madinah' } },
  { code: 'dammam', name: { ar: 'الدمام', en: 'Dammam' } },
  { code: 'khobar', name: { ar: 'الخبر', en: 'Khobar' } },
  { code: 'dhahran', name: { ar: 'الظهران', en: 'Dhahran' } },
  { code: 'jubail', name: { ar: 'الجبيل', en: 'Jubail' } },
  { code: 'qatif', name: { ar: 'القطيف', en: 'Qatif' } },
  { code: 'ahsa', name: { ar: 'الأحساء', en: 'Al Ahsa' } },
  { code: 'hafar_al_batin', name: { ar: 'حفر الباطن', en: 'Hafar Al Batin' } },
  { code: 'taif', name: { ar: 'الطائف', en: 'Taif' } },
  { code: 'yanbu', name: { ar: 'ينبع', en: 'Yanbu' } },
  { code: 'tabuk', name: { ar: 'تبوك', en: 'Tabuk' } },
  { code: 'buraydah', name: { ar: 'بريدة', en: 'Buraydah' } },
  { code: 'unaizah', name: { ar: 'عنيزة', en: 'Unaizah' } },
  { code: 'hail', name: { ar: 'حائل', en: 'Hail' } },
  { code: 'abha', name: { ar: 'أبها', en: 'Abha' } },
  { code: 'khamis_mushait', name: { ar: 'خميس مشيط', en: 'Khamis Mushait' } },
  { code: 'jazan', name: { ar: 'جازان', en: 'Jazan' } },
  { code: 'najran', name: { ar: 'نجران', en: 'Najran' } },
  { code: 'al_baha', name: { ar: 'الباحة', en: 'Al Baha' } },
  { code: 'arar', name: { ar: 'عرعر', en: 'Arar' } },
  { code: 'sakaka', name: { ar: 'سكاكا', en: 'Sakaka' } },
  { code: 'al_kharj', name: { ar: 'الخرج', en: 'Al Kharj' } },
  { code: 'al_majmaah', name: { ar: 'المجمعة', en: 'Al Majmaah' } },
]

/** Finds a city by either of its names (used to match SPL lookups to the dropdown). */
export function findCityByName(name: string): KsaCity | undefined {
  const wanted = name.trim().toLowerCase()
  if (!wanted) return undefined
  return KSA_CITIES.find(
    (c) => c.name.en.toLowerCase() === wanted || c.name.ar === name.trim() || c.code === wanted,
  )
}
