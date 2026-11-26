import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { translations, type LocaleDictionary } from '@/locales/translations'

export type SupportedLocale = 'ar' | 'en'

export interface NavActionItem {
  key: string
  label: { ar: string; en: string }
  route?: string
  action?: () => void
  badgeCount?: number
}

export const useLocaleStore = defineStore('locale', () => {
  // Read saved preference or default to 'ar'
  const getInitialLocale = (): SupportedLocale => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem('kz_locale')
      if (saved === 'ar' || saved === 'en') {
        return saved
      }
    }
    return 'ar'
  }

  const currentLocale = ref<SupportedLocale>(getInitialLocale())

  const isRtl = computed<boolean>(() => currentLocale.value === 'ar')

  const dict = computed<LocaleDictionary>(() => translations[currentLocale.value])

  // Synchronize document attributes
  const syncDocumentAttributes = (locale: SupportedLocale) => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement
      root.setAttribute('lang', locale)
      root.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr')
    }
  }

  const setLocale = (locale: SupportedLocale) => {
    currentLocale.value = locale
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('kz_locale', locale)
    }
    syncDocumentAttributes(locale)
  }

  const toggleLocale = () => {
    const next = currentLocale.value === 'ar' ? 'en' : 'ar'
    setLocale(next)
  }

  // Safe universal localization resolver for any bilingual object, string, or undefined
  const localize = (val: unknown, fallback = ''): string => {
    if (!val) return fallback
    if (typeof val === 'string') return val
    if (typeof val === 'object') {
      const loc = currentLocale.value
      const obj = val as Record<string, unknown>
      const direct = obj[loc]
      if (typeof direct === 'string' && direct.trim()) return direct
      const fallbackEn = obj.en
      if (typeof fallbackEn === 'string' && fallbackEn.trim()) return fallbackEn
      const fallbackAr = obj.ar
      if (typeof fallbackAr === 'string' && fallbackAr.trim()) return fallbackAr
    }
    return fallback
  }

  // Helper function to resolve dot-notated paths e.g. t('nav.catalogue')
  const t = (path: string): string => {
    const segments = path.split('.')
    let current: unknown = translations[currentLocale.value]
    for (const segment of segments) {
      if (current && typeof current === 'object' && segment in current) {
        current = (current as Record<string, unknown>)[segment]
      } else {
        return path
      }
    }
    return typeof current === 'string' ? current : path
  }

  // Initialize document on store creation
  syncDocumentAttributes(currentLocale.value)

  return {
    currentLocale,
    isRtl,
    dict,
    setLocale,
    toggleLocale,
    localize,
    t,
  }
})
