<!--
  @view HomeView
  @description Master homepage view matching Stitch prototype (b2e2ce56d1e34aa19ae50fd24b10348a).
  Features dynamic hero banner, category showcase shelves,
  tabbed horizontal featured products carousel with directional controls & edge fades,
  monochrome trusted manufacturer brands strip, and verified KSA retail trust pillars.
-->

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import { useAuthStore } from '@/stores/authStore'
import { useHorizontalCarousel } from '@/composables/useHorizontalCarousel'
import ItemCard from '@/components/ItemCard.vue'
import CategoryShelfSection from '@/components/catalog/CategoryShelfSection.vue'
import type { HeroSlide, CategoryShelf } from '@/types/catalog'

const route = useRoute()
const router = useRouter()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()
const authStore = useAuthStore()

const carouselRef = ref<HTMLElement | null>(null)

const siteOrigin = typeof window !== 'undefined' ? window.location.origin : ''

useHead({
  title: computed(() =>
    localeStore.currentLocale === 'ar'
      ? 'كاريزما الشرق الأوسط | متجر الإضاءة والسبوت لايت'
      : 'Karizma Middle East | Modern Lighting & Downlights',
  ),
  meta: [
    {
      name: 'description',
      content: computed(() =>
        localeStore.currentLocale === 'ar'
          ? 'متجر كاريزما للإنارة الحديثة — سبوت لايت، مسارات مغناطيسية 48V، وبروفايلات LED بأعلى مواصفات الراحة البصرية وضمان 5 سنوات'
          : 'Karizma Middle East lighting store — modern anti-glare downlights, 48V magnetic tracks, and LED profiles with 5-year warranty',
      ),
    },
  ],
  link: [
    {
      rel: 'canonical',
      href: computed(() => (siteOrigin ? `${siteOrigin}/` : '/')),
    },
  ],
  script: [
    {
      type: 'application/ld+json',
      textContent: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Store',
          name: localeStore.currentLocale === 'ar' ? 'كاريزما الشرق الأوسط' : 'Karizma Middle East',
          url: siteOrigin || '/',
        }),
      ),
    },
  ],
})

const isPreviewMode = computed(() => {
  return route.query.preview === 'true' && authStore.isStaff
})

onMounted(async () => {
  await catalogStore.fetchStorefrontSettings(isPreviewMode.value)
  if (catalogStore.categoriesTree.length === 0) {
    await catalogStore.fetchCategoriesTree()
  }
  if (catalogStore.products.length === 0) {
    await catalogStore.fetchProducts({ limit: 50 })
  }
  if (catalogStore.brands.length === 0) {
    await catalogStore.fetchBrands()
  }
  await nextTick()
  updateScrollState()
  startSlideRotation()
})

onUnmounted(() => {
  stopSlideRotation()
})

watch(
  () => route.query.preview,
  async (newVal) => {
    await catalogStore.fetchStorefrontSettings(newVal === 'true' && authStore.isStaff)
  },
)

// Hero Slides
const defaultSlide: HeroSlide = {
  id: 'default',
  title: {
    ar: 'إضاءة عصرية لكل منزل',
    en: 'Modern Lighting for Every Space',
  },
  subtitle: {
    ar: 'تشكيلة متكاملة من الإضاءة الغاطسة، المسارات المغناطيسية، والبروفايلات الحديثة',
    en: 'Modern lighting and smart controls designed for contemporary interiors and homes',
  },
  ctaLabel: {
    ar: 'استكشف التشكيلة',
    en: 'Explore Collection',
  },
  ctaUrl: '/catalogue',
  imageUrl:
    'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1600&q=80',
  active: true,
}

const activeSlideIndex = ref(0)

const slides = computed<HeroSlide[]>(() => {
  const activeSlides = catalogStore.storefrontSettings?.heroSlides?.filter((s) => s.active)
  return activeSlides && activeSlides.length > 0 ? activeSlides : [defaultSlide]
})

const currentSlide = computed<HeroSlide>(() => {
  return slides.value[activeSlideIndex.value] || slides.value[0] || defaultSlide
})

let slideInterval: ReturnType<typeof setInterval> | null = null

function startSlideRotation() {
  stopSlideRotation()
  if (slides.value.length > 1) {
    slideInterval = setInterval(() => {
      activeSlideIndex.value = (activeSlideIndex.value + 1) % slides.value.length
    }, 8000)
  }
}

function stopSlideRotation() {
  if (slideInterval) {
    clearInterval(slideInterval)
    slideInterval = null
  }
}

watch(slides, (newSlides) => {
  if (activeSlideIndex.value >= newSlides.length) {
    activeSlideIndex.value = 0
  }
  startSlideRotation()
})

const getBilingual = (field: unknown, fallback = ''): string => {
  if (!field) return fallback
  if (typeof field === 'string') return field
  if (typeof field === 'object' && field !== null) {
    const loc = localeStore.currentLocale
    const val =
      (field as Record<string, string>)[loc] ||
      (field as Record<string, string>).en ||
      (field as Record<string, string>).ar
    return val || fallback
  }
  return fallback
}

function exitPreview() {
  router.push('/')
}

// Category Tabs for Featured Products (Stitch Best Sellers Shelf standard)
const selectedTab = ref('all')

const tabs = computed(() => [
  { id: 'all', label: { ar: 'الكل', en: 'All Products' } },
  { id: 'downlights', label: { ar: 'سبوت لايت غاطس', en: 'Anti-Glare Downlights' } },
  { id: 'magnetic-tracks', label: { ar: 'مسارات مغناطيسية', en: 'Magnetic Track Spots' } },
  { id: 'led-profiles', label: { ar: 'بروفايلات LED', en: 'COB LED Strips' } },
  { id: 'outdoor', label: { ar: 'إنارة خارجية', en: 'Outdoor Lighting' } },
])

const shippingSettings = computed(() => catalogStore.storefrontSettings?.shippingSettings)

const expressDeliverySubtitle = computed(() => {
  const s = shippingSettings.value
  const isAr = localeStore.currentLocale === 'ar'
  if (s && s.freeShippingEnabled === false) {
    const fee = Number(s.flatShippingFee ?? 25)
    return isAr
      ? `توصيل سريع لجميع مدن المملكة برسوم ثابتة ${fee} ريال`
      : `Fast shipping across KSA for a flat ${fee} SAR delivery rate`
  }
  const threshold = Number(s?.freeShippingThreshold ?? 500)
  return isAr
    ? `توصيل مجاني للطلبات فوق ${threshold} ريال عبر شركات الشحن المعتمدة`
    : `Free delivery on orders over ${threshold} SAR via SMSA and authorized carriers`
})

const filteredProducts = computed(() => {
  const allProds = catalogStore.products
  if (selectedTab.value === 'all') {
    return allProds
  }

  const filtered = allProds.filter((p) => {
    const catSlug = (
      p.category?.slug || (typeof p.category === 'string' ? p.category : '')
    ).toLowerCase()
    const nameEn = (p.name?.en || '').toLowerCase()
    const nameAr = (p.name?.ar || '').toLowerCase()

    if (selectedTab.value === 'downlights') {
      return (
        catSlug.includes('downlight') ||
        catSlug.includes('spot') ||
        catSlug.includes('indoor') ||
        nameEn.includes('downlight') ||
        nameAr.includes('سبوت')
      )
    }
    if (selectedTab.value === 'magnetic-tracks') {
      return catSlug.includes('magnetic') || nameEn.includes('track') || nameAr.includes('مسار')
    }
    if (selectedTab.value === 'led-profiles') {
      return (
        catSlug.includes('profile') ||
        catSlug.includes('strip') ||
        catSlug.includes('linear') ||
        nameEn.includes('profile') ||
        nameEn.includes('strip') ||
        nameAr.includes('بروفايل') ||
        nameAr.includes('شريط')
      )
    }
    if (selectedTab.value === 'outdoor') {
      return (
        catSlug.includes('outdoor') ||
        catSlug.includes('bollard') ||
        nameEn.includes('outdoor') ||
        nameAr.includes('خارج')
      )
    }
    return true
  })

  // Fallback to all products if specific filter returns empty
  return filtered.length > 0 ? filtered : allProds
})

// Category Shelves Computed Products
const magneticTrackProducts = computed(() => {
  const prods = catalogStore.products.filter((p) => {
    const catSlug = (
      p.category?.slug || (typeof p.category === 'string' ? p.category : '')
    ).toLowerCase()
    const nameEn = (p.name?.en || '').toLowerCase()
    const nameAr = (p.name?.ar || '').toLowerCase()
    return (
      catSlug.includes('magnetic') ||
      catSlug.includes('track') ||
      nameEn.includes('track') ||
      nameEn.includes('magnetic') ||
      nameAr.includes('مسار') ||
      nameAr.includes('مغناطيس')
    )
  })
  return prods.length > 0 ? prods : catalogStore.products.slice(0, 5)
})

const downlightProducts = computed(() => {
  const prods = catalogStore.products.filter((p) => {
    const catSlug = (
      p.category?.slug || (typeof p.category === 'string' ? p.category : '')
    ).toLowerCase()
    const nameEn = (p.name?.en || '').toLowerCase()
    const nameAr = (p.name?.ar || '').toLowerCase()
    return (
      catSlug.includes('downlight') ||
      catSlug.includes('spot') ||
      catSlug.includes('trimless') ||
      catSlug.includes('indoor') ||
      nameEn.includes('downlight') ||
      nameEn.includes('spot') ||
      nameAr.includes('سبوت') ||
      nameAr.includes('غاطس')
    )
  })
  return prods.length > 0 ? prods : catalogStore.products.slice(1, 6)
})

const ledStripProducts = computed(() => {
  const prods = catalogStore.products.filter((p) => {
    const catSlug = (
      p.category?.slug || (typeof p.category === 'string' ? p.category : '')
    ).toLowerCase()
    const nameEn = (p.name?.en || '').toLowerCase()
    const nameAr = (p.name?.ar || '').toLowerCase()
    return (
      catSlug.includes('profile') ||
      catSlug.includes('strip') ||
      catSlug.includes('linear') ||
      nameEn.includes('strip') ||
      nameEn.includes('profile') ||
      nameEn.includes('cob') ||
      nameAr.includes('شريط') ||
      nameAr.includes('بروفايل')
    )
  })
  return prods.length > 0 ? prods : catalogStore.products.slice(2, 7)
})

const switchesProducts = computed(() => {
  const prods = catalogStore.products.filter((p) => {
    const catSlug = (
      p.category?.slug || (typeof p.category === 'string' ? p.category : '')
    ).toLowerCase()
    const nameEn = (p.name?.en || '').toLowerCase()
    const nameAr = (p.name?.ar || '').toLowerCase()
    return (
      catSlug.includes('switch') ||
      catSlug.includes('socket') ||
      nameEn.includes('switch') ||
      nameEn.includes('socket') ||
      nameEn.includes('dimmer') ||
      nameEn.includes('keypad') ||
      nameAr.includes('مفتاح') ||
      nameAr.includes('أفياش')
    )
  })
  return prods.length > 0 ? prods : catalogStore.products.slice(0, 4)
})

const outdoorProducts = computed(() => {
  const prods = catalogStore.products.filter((p) => {
    const catSlug = (
      p.category?.slug || (typeof p.category === 'string' ? p.category : '')
    ).toLowerCase()
    const nameEn = (p.name?.en || '').toLowerCase()
    const nameAr = (p.name?.ar || '').toLowerCase()
    return (
      catSlug.includes('outdoor') ||
      catSlug.includes('bollard') ||
      nameEn.includes('outdoor') ||
      nameEn.includes('garden') ||
      nameEn.includes('bollard') ||
      nameAr.includes('خارجي') ||
      nameAr.includes('حدائق')
    )
  })
  return prods.length > 0 ? prods : catalogStore.products.slice(3, 8)
})

// Dynamic Stitch Category Showcase Shelves Defaults
const defaultCategoryShelves: CategoryShelf[] = [
  {
    id: 'shelf-magnetic-tracks',
    categorySlug: 'magnetic-tracks',
    title: { ar: 'أنظمة المسارات المغناطيسية 48V', en: 'Magnetic Track Systems' },
    subtitle: {
      ar: 'مسارات مغناطيسية 48V بجهد منخفض مع سبوت لايت وإضاءة خطية سهلة التركيب والتوجيه.',
      en: 'Modular 48V low-voltage rails with click-in spots, linear diffusers, and pendant lights.',
    },
    categoryLink: '/catalogue?category=magnetic-tracks-48v',
    bannerImg:
      'https://lh3.googleusercontent.com/aida/AEtjO1XQjtoVVb8B13WCY5VJVysTtnmTuQOB9Vbh4DsuIIB5wKQVw9SkYw4OnO1BccMrmr9iR5p0E4wxCcBGnZU9e2ZzbQahcNumm6hQXdEOqusNeBs_mVDUAeG1lddmocFLKljTO1C5KBgoNY78ZJJoMFkcxKlmpUAumDZ0viJVBXZVuY1LuBpnsvA74SrM7TmnTinETjhvmlh9HVnbCTJpMnqf2v8Nk-cO6YlBgh0GNxZZ9sw-xAz3mse7Z7Q',
    active: true,
    displayOrder: 0,
  },
  {
    id: 'shelf-downlights',
    categorySlug: 'downlights',
    title: { ar: 'سبوت لايت غاطس مانع للتوهج', en: 'Deep Cut-Off Downlights' },
    subtitle: {
      ar: 'وحدات إنارة غاطسة مع عدسات مضادة للتوهج UGR < 10 لراحة بصرية فائقة وتركيز الضوء على المساحات.',
      en: 'Anti-glare downlights with optical cut-offs (UGR < 10) for everyday visual comfort.',
    },
    categoryLink: '/catalogue?category=indoor-lighting',
    bannerImg:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAqYOyr1xDFhhQUYQDZ2iSp8qncSer-bXhTKudmd9Plcj_wAXUmDYEv__1G74DUM1HgM-hrUsEeOXafZZjR3peCh6_OJrDurjqAkTZd0twD6_MlrbYrQqyq8KIsFEGBYbrXcPqNKG8SCOLND4JpXoTaaQ2nSDOkLQHPxi8cVkNLf9CFT84gp_Xv03TY2Pc7ciAkTwMzVl5anpT04UC9INcyaTLOzdQPHdJphdvboWASOrL7wI2YQwNX_qnD3EIXYUyMOch-lGUqJiHsEQ',
    active: true,
    displayOrder: 1,
  },
  {
    id: 'shelf-led-profiles',
    categorySlug: 'led-profiles',
    title: { ar: 'بروفايلات وشرائط LED', en: 'LED Profiles & Strips' },
    subtitle: {
      ar: 'شرائط COB متصلة بدون نقاط وبروفايلات ألمنيوم غاطسة للإضاءة المخفية في الأسقف والجبس.',
      en: 'Dot-free continuous COB LED strips and recessed drywall aluminum channels for modern cove ambiance.',
    },
    categoryLink: '/catalogue?category=linear-profiles-led',
    bannerImg:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDaGTT5dFJDoY3flv9tyrbQtDXU5p8RxBf1auXFyNfgx_frcaW11I9na5Af89Waxkn91KRNwoKeKEJcjvlZ-WJvV5bB3MWLXH-tkakiQ4E6xMf5TxktJALASpVO-Eu__hKis2yrmLn3fD1qQCvL0OWZRCvsy2fcC932Dlh8s6U76b61yYu7KfoVZkl7x9gCSgcVLldjlpmatpOJi_R9mrvxEhEHZa3ggFEj502ezuAOPho9K-pH1ZUdjDkBcyWVLcis8PmqzYcfQHIp4g',
    active: true,
    displayOrder: 2,
  },
  {
    id: 'shelf-switches',
    categorySlug: 'switches-sockets',
    title: { ar: 'مفاتيح وأفياش كهربائية', en: 'Switches & Sockets' },
    subtitle: {
      ar: 'مفاتيح إضاءة بملمس معدني أنيق ومخفتات إضاءة وأفياش جدارية عصرية مع منافذ شحن سريعة.',
      en: 'Precision-machined metal rocker plates, rotary dimmers, and fast-charging USB outlets for modern interiors.',
    },
    categoryLink: '/catalogue?category=switches',
    bannerImg:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBxaW95noRDxdXXPDJLUdM80XkcHaJ1ouq3PfaDbXHT00uRASPL_hM2Si5f2tY97j4X51PlCE3jrm9KUA8tuHRXjKj2Rezk-3TfrlAKwF3Mo29wEfcdEOAxRLRACvDPMGM9UyI4S_7mNxW0Xg18KiBs8Qek4ttfQSmAyGfKNtzm7w3AXg1WzxTEVa6w8iqy2pvcRR-Ic0uE8ykNKtQJmk0qn5sDTvMKwaN4mCMmciS6f9DSCpMfF2GWb0mH37TtaeasZppYCFBsrE99NQ',
    active: true,
    displayOrder: 3,
  },
  {
    id: 'shelf-outdoor',
    categorySlug: 'outdoor-lighting',
    title: { ar: 'إنارة خارجية وحدائق', en: 'Outdoor Lighting' },
    subtitle: {
      ar: 'وحدات إنارة خارجية مقاومة للعوامل الجوية IP65/IP67 وأعمدة حدائق وكشافات واجهات لمناخ المملكة.',
      en: 'Weatherproof IP65/IP67 outdoor projectors, pathway bollards, and step lights built for the Saudi climate.',
    },
    categoryLink: '/catalogue?category=outdoor-lighting',
    bannerImg:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDteVe6b7eItQydFR5dBOEFeK5Zbxe2KZqB4j1UjDtiQ7wDRlJPs26Wgq4FHS-s-_CSxWOpngTZFQVqILQe5Qp1PzsUmy4dkDrrJ5jbiGwdLRBPi2gYfrkVXGTJTSGga8_psYM2qHwZj9l3QtLOVx8LkrmpoF7GTWa0C9Xo_682itCjM_YiOuTnjZyRis1VFVt4c9GQyRhSiPdcQXKkgBb6xkcTY_6CjlnpOtUPx6nhQyVrDQieW2YLicnLiBvVtwj_ow',
    active: true,
    displayOrder: 4,
  },
]

const activeCategoryShelves = computed<CategoryShelf[]>(() => {
  const configured = catalogStore.storefrontSettings?.categoryShelves
  if (configured && configured.length > 0) {
    return configured.filter((s) => s.active)
  }
  return defaultCategoryShelves
})

function getProductsForShelf(slug: string) {
  if (!slug || slug === 'all') {
    return catalogStore.products.slice(0, 8)
  }
  const s = slug.toLowerCase()

  if (s.includes('magnetic') || s.includes('track')) {
    return magneticTrackProducts.value
  }
  if (s.includes('downlight') || s.includes('spot') || s.includes('indoor')) {
    return downlightProducts.value
  }
  if (s.includes('profile') || s.includes('strip') || s.includes('led')) {
    return ledStripProducts.value
  }
  if (s.includes('switch') || s.includes('socket')) {
    return switchesProducts.value
  }
  if (s.includes('outdoor') || s.includes('garden')) {
    return outdoorProducts.value
  }

  const prods = catalogStore.products.filter((p) => {
    const catSlug = (
      p.category?.slug || (typeof p.category === 'string' ? p.category : '')
    ).toLowerCase()
    const nameEn = (p.name?.en || '').toLowerCase()
    const nameAr = (p.name?.ar || '').toLowerCase()
    return catSlug.includes(s) || nameEn.includes(s) || nameAr.includes(s)
  })
  return prods.length > 0 ? prods : catalogStore.products.slice(0, 6)
}

async function selectTab(tabId: string) {
  selectedTab.value = tabId
  await nextTick()
  if (carouselRef.value) {
    carouselRef.value.scrollTo({ left: 0, behavior: 'smooth' })
  }
  updateScrollState()
}

// Carousel Scroll Navigation & Fades
const isRtlComputed = computed(() => localeStore.isRtl)
const {
  canScrollPrev,
  canScrollNext,
  canFadeLeft,
  canFadeRight,
  updateScrollState,
  scrollCarousel,
} = useHorizontalCarousel(carouselRef, isRtlComputed, () => filteredProducts.value.length)

// Partner Brands
const partnerBrands = computed(() => {
  return catalogStore.brands.filter((b) => b.isPartner)
})
</script>

<template>
  <div class="kz-home-view">
    <!-- 1. Staff Draft Preview Banner (visible when ?preview=true) -->
    <div v-if="isPreviewMode" class="kz-draft-preview-banner">
      <div class="kz-container kz-preview-banner-content">
        <div class="kz-preview-text">
          <span class="kz-preview-badge">PREVIEW</span>
          <span>{{ localeStore.dict.catalog.previewBanner }}</span>
        </div>
        <button class="kz-exit-preview-btn" @click="exitPreview">
          {{ localeStore.dict.catalog.exitPreview }} ✕
        </button>
      </div>
    </div>

    <!-- 2. Main Hero Stage -->
    <section class="kz-hero-stage" @mouseenter="stopSlideRotation" @mouseleave="startSlideRotation">
      <div class="kz-hero-background">
        <transition name="hero-fade" mode="out-in">
          <img
            :key="currentSlide?.id || activeSlideIndex"
            :src="currentSlide?.imageUrl || defaultSlide.imageUrl"
            :alt="getBilingual(currentSlide?.title, 'Karizma Middle East')"
            class="kz-hero-bg-img"
          />
        </transition>
        <div class="kz-hero-scrim" />
      </div>

      <div class="kz-container kz-hero-content">
        <div class="kz-hero-text-block">
          <transition name="hero-text" mode="out-in">
            <div :key="currentSlide?.id || activeSlideIndex">
              <h1 class="kz-hero-h1">
                {{ getBilingual(currentSlide?.title, 'Karizma Middle East') }}
              </h1>
              <p class="kz-hero-subtitle">
                {{ getBilingual(currentSlide?.subtitle, '') }}
              </p>
            </div>
          </transition>
        </div>
      </div>
    </section>

    <!-- 3. Category Bento Showcase (Stitch 4-Category Bento Standard) -->
    <section class="kz-bento-section">
      <div class="kz-container">
        <div class="kz-section-header">
          <div>
            <h2 class="kz-section-title">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'استكشف تشكيلات الإنارة'
                  : 'Explore Our Lighting Collection'
              }}
            </h2>
            <p class="kz-section-desc">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'من الإضاءة الغاطسة إلى المسارات المغناطيسية، اكتشف حلول الإنارة المصممة للمساحات العصرية.'
                  : 'From anti-glare downlights to magnetic tracks, discover lighting crafted for modern spaces.'
              }}
            </p>
          </div>
          <RouterLink to="/catalogue" class="kz-section-link">
            {{ localeStore.currentLocale === 'ar' ? 'عرض كامل الكتالوج' : 'View Full Catalogue' }} →
          </RouterLink>
        </div>

        <div class="kz-stitch-bento-grid">
          <!-- Card 1: Indoor Lighting (Col 1-2, Row 1-2: Large Feature Card) -->
          <RouterLink to="/categories/indoor-lighting" class="kz-bento-card kz-bento-card--indoor">
            <img
              src="https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80"
              alt="Indoor Lighting"
              class="kz-bento-img"
            />
            <div class="kz-bento-scrim" />
            <div class="kz-bento-caption">
              <h3 class="kz-bento-h3 kz-bento-h3--large">
                {{ localeStore.currentLocale === 'ar' ? 'إنارة داخلية' : 'Indoor Lighting' }}
              </h3>
            </div>
          </RouterLink>

          <!-- Card 2: Magnetic Tracks (Col 3, Row 1) -->
          <RouterLink
            to="/categories/magnetic-tracks-48v"
            class="kz-bento-card kz-bento-card--magnetic"
          >
            <img
              src="https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"
              alt="Magnetic Tracks"
              class="kz-bento-img"
            />
            <div class="kz-bento-scrim" />
            <div class="kz-bento-caption">
              <h3 class="kz-bento-h3">
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'مسارات مغناطيسية 48V'
                    : 'Magnetic Tracks 48V'
                }}
              </h3>
            </div>
          </RouterLink>

          <!-- Card 3: LED Profiles & Strips (Col 4, Row 1) -->
          <RouterLink
            to="/categories/led-profiles-strips"
            class="kz-bento-card kz-bento-card--profiles"
          >
            <img
              src="https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?auto=format&fit=crop&w=800&q=80"
              alt="LED Profiles & Strips"
              class="kz-bento-img"
            />
            <div class="kz-bento-scrim" />
            <div class="kz-bento-caption">
              <h3 class="kz-bento-h3">
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'بروفايلات وأشرطة LED'
                    : 'LED Profiles & Strips'
                }}
              </h3>
            </div>
          </RouterLink>

          <!-- Card 4: Outdoor Lighting (Col 3-4, Row 2: Wide Card) -->
          <RouterLink
            to="/categories/outdoor-lighting"
            class="kz-bento-card kz-bento-card--outdoor"
          >
            <img
              src="https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=1000&q=80"
              alt="Outdoor Lighting"
              class="kz-bento-img"
            />
            <div class="kz-bento-scrim" />
            <div class="kz-bento-caption">
              <h3 class="kz-bento-h3">
                {{
                  localeStore.currentLocale === 'ar' ? 'إنارة خارجية وحدائق' : 'Outdoor Lighting'
                }}
              </h3>
            </div>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 4. Featured Products Carousel Shelf (Stitch Best Sellers Shelf Standard) -->
    <section class="kz-featured-section">
      <div class="kz-container">
        <div class="kz-section-header">
          <div>
            <h2 class="kz-section-title">
              {{ localeStore.currentLocale === 'ar' ? 'منتجات مميزة' : 'Featured Products' }}
            </h2>
          </div>
          <RouterLink to="/catalogue" class="kz-section-link">
            {{ localeStore.currentLocale === 'ar' ? 'عرض جميع المنتجات' : 'View All Products' }}
            →
          </RouterLink>
        </div>

        <!-- Filter Sub-Tabs (Stitch Sharp Rectangular Tab Style) -->
        <div class="kz-filter-tabs-row" role="tablist">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="selectedTab === tab.id"
            :class="['kz-tab-btn', { 'is-active': selectedTab === tab.id }]"
            @click="selectTab(tab.id)"
          >
            {{ localeStore.currentLocale === 'ar' ? tab.label.ar : tab.label.en }}
          </button>
        </div>

        <!-- Horizontal Carousel Wrapper with Directional Arrows & Edge Fades -->
        <div class="kz-carousel-wrapper">
          <!-- Left / Right Fade Overlays (Physical edges aligned with overflow direction) -->
          <div
            class="kz-carousel-fade kz-carousel-fade--left"
            :class="{ 'is-visible': canFadeLeft }"
            aria-hidden="true"
          />
          <div
            class="kz-carousel-fade kz-carousel-fade--right"
            :class="{ 'is-visible': canFadeRight }"
            aria-hidden="true"
          />

          <!-- Previous Navigation Arrow -->
          <button
            type="button"
            class="kz-carousel-arrow kz-carousel-arrow--prev"
            :class="{ 'is-disabled': !canScrollPrev }"
            :disabled="!canScrollPrev"
            :aria-label="localeStore.currentLocale === 'ar' ? 'السابق' : 'Previous products'"
            @click="scrollCarousel('prev')"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <polyline v-if="localeStore.isRtl" points="9 6 15 12 9 18" />
              <polyline v-else points="15 6 9 12 15 18" />
            </svg>
          </button>

          <!-- Horizontal Product Shelf Container -->
          <div ref="carouselRef" class="kz-carousel-track" @scroll.passive="updateScrollState">
            <div v-for="prod in filteredProducts" :key="prod._id" class="kz-carousel-item">
              <ItemCard :item="prod" content-type="product" />
            </div>
          </div>

          <!-- Next Navigation Arrow -->
          <button
            type="button"
            class="kz-carousel-arrow kz-carousel-arrow--next"
            :class="{ 'is-disabled': !canScrollNext }"
            :disabled="!canScrollNext"
            :aria-label="localeStore.currentLocale === 'ar' ? 'التالي' : 'Next products'"
            @click="scrollCarousel('next')"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <polyline v-if="localeStore.isRtl" points="15 6 9 12 15 18" />
              <polyline v-else points="9 6 15 12 9 18" />
            </svg>
          </button>
        </div>
      </div>
    </section>

    <!-- Dynamic Stitch Category Showcase Shelves (Fully manageable via Storefront Customizer) -->
    <CategoryShelfSection
      v-for="(shelf, idx) in activeCategoryShelves"
      :id="shelf.id"
      :key="shelf.id"
      :title="shelf.title"
      :category-link="shelf.categoryLink"
      :banner-img="shelf.bannerImg"
      :products="getProductsForShelf(shelf.categorySlug)"
      :alternate-bg="idx % 2 === 0"
    />

    <!-- 6. Trusted Manufacturer Brands Strip (Stitch Section 9 Standard - Placed Above Trust Pillars) -->
    <section class="kz-partners-strip">
      <div class="kz-container kz-partners-inner">
        <span class="kz-partners-label">
          {{
            localeStore.currentLocale === 'ar' ? 'علاماتنا التجارية المعتمدة' : 'Our Trusted Brands'
          }}
        </span>
        <div class="kz-partners-logos">
          <RouterLink
            v-for="brand in partnerBrands"
            :key="brand._id"
            :to="`/brands/${brand.slug}`"
            class="kz-partner-link"
          >
            <img
              v-if="brand.logoUrl"
              :src="brand.logoUrl"
              :alt="brand.name.en"
              class="kz-partner-logo-img"
            />
            <span v-else class="kz-partner-text-logo">{{ brand.name.en || brand.name.ar }}</span>
          </RouterLink>
          <template v-if="partnerBrands.length === 0">
            <span class="kz-partner-text-logo">HYLUMEN</span>
            <span class="kz-partner-text-logo">OSRAM</span>
            <span class="kz-partner-text-logo">PHILIPS</span>
            <span class="kz-partner-text-logo">FSL</span>
            <span class="kz-partner-text-logo">T&amp;M</span>
          </template>
        </div>
      </div>
    </section>

    <!-- 6. Trust & Value Pillars (Ministry of Commerce Standard) -->
    <section class="kz-pillars-section">
      <div class="kz-container kz-pillars-grid">
        <div class="kz-pillar-card">
          <span class="kz-pillar-icon">
            <svg
              viewBox="0 0 24 24"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
            >
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </span>
          <h4 class="kz-pillar-h4">
            {{
              localeStore.currentLocale === 'ar'
                ? 'شحن سريع لجميع مدن المملكة'
                : 'Express Delivery Across KSA'
            }}
          </h4>
          <p class="kz-pillar-p">
            {{ expressDeliverySubtitle }}
          </p>
        </div>

        <div class="kz-pillar-card">
          <span class="kz-pillar-icon">
            <svg
              viewBox="0 0 24 24"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <polyline points="9 12 11 14 15 10" />
            </svg>
          </span>
          <h4 class="kz-pillar-h4">
            {{
              localeStore.currentLocale === 'ar'
                ? 'ضمان جودة لمدة 5 سنوات'
                : '5-Year Quality Warranty'
            }}
          </h4>
          <p class="kz-pillar-p">
            {{
              localeStore.currentLocale === 'ar'
                ? 'جميع منتجات الإضاءة خاضعة لاختبارات الجودة ومطابقة لمواصفات ساسو'
                : 'All lighting products and drivers conform strictly to SASO standards'
            }}
          </p>
        </div>

        <div class="kz-pillar-card">
          <span class="kz-pillar-icon">
            <svg
              viewBox="0 0 24 24"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
            >
              <polyline points="23 4 23 10 17 10" />
              <polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
          </span>
          <h4 class="kz-pillar-h4">
            {{
              localeStore.currentLocale === 'ar'
                ? 'إرجاع واستبدال خلال 14 يوماً'
                : '14-Day Hassle-Free Returns'
            }}
          </h4>
          <p class="kz-pillar-p">
            {{
              localeStore.currentLocale === 'ar'
                ? 'متوافق تماماً مع لائحة حماية المستهلك لوزارة التجارة السعودية'
                : 'Fully compliant with Saudi Ministry of Commerce consumer protection rules'
            }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.kz-home-view {
  background: var(--kz-canvas-bg, #fcfbf9);
}

.kz-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

/* 1. Preview Banner */
.kz-draft-preview-banner {
  background: #f59e0b;
  color: #121110;
  padding: 0.65rem 0;
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.8125rem;
  font-weight: 600;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.kz-preview-banner-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kz-preview-text {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.kz-preview-badge {
  font-family: monospace;
  background: #121110;
  color: #ffffff;
  padding: 0.1rem 0.35rem;
  font-size: 0.6875rem;
  font-weight: 700;
}

.kz-exit-preview-btn {
  background: #121110;
  color: #ffffff;
  border: none;
  border-radius: 0px !important;
  padding: 0.25rem 0.65rem;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

/* 2. Main Hero Stage */
.kz-hero-stage {
  position: relative;
  min-height: 480px;
  display: flex;
  align-items: center;
  overflow: hidden;
  background: var(--kz-obsidian, #121110);
}

@media (max-width: 768px) {
  .kz-hero-stage {
    min-height: 380px;
  }
}

.kz-hero-background {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.kz-hero-bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: brightness(0.68);
}

.kz-hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(18, 17, 16, 0.85) 0%,
    rgba(18, 17, 16, 0.4) 60%,
    rgba(18, 17, 16, 0.7) 100%
  );
}

.kz-hero-content {
  position: relative;
  z-index: 10;
  width: 100%;
  padding-top: 3.5rem;
  padding-bottom: 3.5rem;
}

.kz-hero-text-block {
  max-width: 720px;
}

.kz-hero-h1 {
  font-family: var(--kz-font-body, 'Plus Jakarta Sans', sans-serif);
  font-size: 2.75rem;
  font-weight: 700;
  line-height: 1.15;
  color: #ffffff;
  margin-bottom: 1.25rem;
  letter-spacing: -0.02em;
}

@media (max-width: 768px) {
  .kz-hero-h1 {
    font-size: 1.875rem;
  }
}

.kz-hero-subtitle {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 1.0625rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.82);
  margin-bottom: 0;
  font-weight: 300;
}

.hero-fade-enter-active,
.hero-fade-leave-active {
  transition: opacity 0.7s ease;
}
.hero-fade-enter-from,
.hero-fade-leave-to {
  opacity: 0;
}

.hero-text-enter-active,
.hero-text-leave-active {
  transition: all 0.4s ease;
}
.hero-text-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.hero-text-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* 3. Category Bento Showcase (Stitch 4-Category Bento Standard) */
.kz-bento-section {
  padding: 4.5rem 0 3.5rem 0;
  background: var(--kz-surface-white, #ffffff);
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
}

.kz-section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
}

.kz-section-title {
  font-family: var(--kz-font-editorial, serif);
  font-size: 2rem;
  font-weight: 500;
  color: var(--kz-obsidian, #121110);
  margin-bottom: 0.35rem;
}

@media (max-width: 768px) {
  .kz-section-title {
    font-size: 1.5rem;
  }
}

.kz-section-desc {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.875rem;
  color: var(--kz-text-secondary, #5c554e);
  margin: 0;
  font-weight: 400;
}

.kz-section-link {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--kz-gold, #c5a880);
  text-decoration: none;
  white-space: nowrap;
  letter-spacing: 0.05em;
  transition: opacity 0.2s ease;
}

.kz-section-link:hover {
  opacity: 0.8;
}

/* Bento Grid */
.kz-stitch-bento-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: 240px 240px;
  gap: 1rem;
}

.kz-bento-card {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 1.75rem;
  text-decoration: none;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
  background: var(--kz-obsidian, #121110);
  transition: all 0.35s ease;
}

.kz-bento-card:hover {
  border-color: var(--kz-gold, #c5a880);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
}

.kz-bento-card--indoor {
  grid-column: span 2;
  grid-row: span 2;
  min-height: 496px;
}

.kz-bento-card--magnetic {
  grid-column: span 1;
  grid-row: span 1;
  min-height: 240px;
}

.kz-bento-card--profiles {
  grid-column: span 1;
  grid-row: span 1;
  min-height: 240px;
}

.kz-bento-card--outdoor {
  grid-column: span 2;
  grid-row: span 1;
  min-height: 240px;
}

@media (max-width: 900px) {
  .kz-stitch-bento-grid {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: auto;
  }
  .kz-bento-card--indoor {
    grid-column: span 2;
    min-height: 320px;
  }
  .kz-bento-card--magnetic,
  .kz-bento-card--profiles {
    grid-column: span 1;
    min-height: 200px;
  }
  .kz-bento-card--outdoor {
    grid-column: span 2;
    min-height: 200px;
  }
}

.kz-bento-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.kz-bento-card:hover .kz-bento-img {
  transform: scale(1.05);
}

.kz-bento-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(18, 17, 16, 0.8) 0%,
    rgba(18, 17, 16, 0.15) 55%,
    transparent 100%
  );
  pointer-events: none;
}

.kz-bento-caption {
  position: relative;
  z-index: 2;
  color: #ffffff;
}

.kz-bento-h3 {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 1.25rem;
  font-weight: 600;
  color: #ffffff;
  margin: 0;
  letter-spacing: -0.01em;
}

.kz-bento-h3--large {
  font-size: 1.75rem;
  font-weight: 600;
}

/* 4. Featured Products Carousel Shelf */
.kz-featured-section {
  padding: 4.5rem 0;
  background: var(--kz-canvas-bg, #fcfbf9);
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
}

/* Filter Sub-Tabs */
.kz-filter-tabs-row {
  display: flex;
  align-items: center;
  gap: 1.75rem;
  overflow-x: auto;
  padding-bottom: 0.75rem;
  margin-bottom: 1.75rem;
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  scrollbar-width: none;
}

.kz-filter-tabs-row::-webkit-scrollbar {
  display: none;
}

.kz-tab-btn {
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  padding-bottom: 0.65rem;
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--kz-text-secondary, #5c554e);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.kz-tab-btn:hover {
  color: var(--kz-obsidian, #121110);
  border-bottom-color: rgba(18, 17, 16, 0.3);
}

.kz-tab-btn.is-active {
  color: var(--kz-gold, #c5a880);
  border-bottom-color: var(--kz-gold, #c5a880);
}

/* Carousel Wrapper */
.kz-carousel-wrapper {
  position: relative;
  width: 100%;
}

.kz-carousel-track {
  display: flex;
  gap: 1.25rem;
  overflow-x: auto;
  scroll-behavior: smooth;
  padding: 0.5rem 0 1.25rem 0;
  scrollbar-width: none;
}

.kz-carousel-track::-webkit-scrollbar {
  display: none;
}

/* 4 full cards + < 1/4 (~16%) peek of 5th card on desktop */
.kz-carousel-item {
  flex: 0 0 calc((100% - 5rem) / 4.16);
  min-width: 0;
}

@media (max-width: 1024px) {
  .kz-carousel-item {
    flex: 0 0 calc((100% - 3.75rem) / 3.16);
  }
}

@media (max-width: 768px) {
  .kz-carousel-track {
    gap: 1rem;
  }
  .kz-carousel-item {
    flex: 0 0 calc((100% - 2rem) / 2.16);
  }
}

@media (max-width: 520px) {
  .kz-carousel-track {
    gap: 0.75rem;
  }
  .kz-carousel-item {
    flex: 0 0 calc((100% - 0.75rem) / 1.16);
  }
}

/* Carousel Edge Fades over peeking sliver */
.kz-carousel-fade {
  position: absolute;
  top: 0;
  bottom: 1.25rem;
  width: 84px;
  pointer-events: none;
  z-index: 10;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.kz-carousel-fade.is-visible {
  opacity: 1;
}

.kz-carousel-fade--left {
  left: 0;
  background: linear-gradient(
    to right,
    rgba(252, 251, 249, 0.96) 0%,
    rgba(252, 251, 249, 0.6) 48%,
    rgba(252, 251, 249, 0) 100%
  );
}

.kz-carousel-fade--right {
  right: 0;
  background: linear-gradient(
    to left,
    rgba(252, 251, 249, 0.96) 0%,
    rgba(252, 251, 249, 0.6) 48%,
    rgba(252, 251, 249, 0) 100%
  );
}

/* Carousel Directional Arrows */
.kz-carousel-arrow {
  position: absolute;
  top: 42%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  background: #ffffff;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
  color: var(--kz-obsidian, #121110);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 20;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transition:
    background-color 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    opacity 0.2s ease;
}

.kz-carousel-arrow--prev {
  inset-inline-start: 0.5rem;
}

.kz-carousel-arrow--next {
  inset-inline-end: 0.5rem;
}

.kz-carousel-arrow:hover:not(:disabled) {
  background: var(--kz-obsidian, #121110);
  color: #ffffff;
  border-color: var(--kz-obsidian, #121110);
}

.kz-carousel-arrow.is-disabled,
.kz-carousel-arrow:disabled {
  opacity: 0;
  pointer-events: none;
}

/* 5. Trusted Brands Strip (Stitch Section 9 Standard) */
.kz-partners-strip {
  padding: 3.5rem 0;
  background: #ffffff;
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
}

.kz-partners-inner {
  text-align: center;
}

.kz-partners-label {
  display: block;
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--kz-text-muted, #8c827a);
  margin-bottom: 2rem;
}

.kz-partners-logos {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 2.5rem;
}

.kz-partner-link {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  opacity: 0.75;
  transition: all 0.2s ease;
}

.kz-partner-link:hover {
  opacity: 1;
  transform: translateY(-1px);
}

.kz-partner-logo-img {
  height: 32px;
  width: auto;
  object-fit: contain;
  filter: grayscale(100%);
  transition: filter 0.2s ease;
}

.kz-partner-logo-img:hover {
  filter: grayscale(0%);
}

.kz-partner-text-logo {
  font-family: var(--kz-font-editorial, serif);
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: #7f766a;
}

/* 6. Trust & Value Pillars */
.kz-pillars-section {
  padding: 4rem 0;
  background: var(--kz-canvas-bg, #fcfbf9);
}

.kz-pillars-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
}

@media (max-width: 768px) {
  .kz-pillars-grid {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}

.kz-pillar-card {
  display: flex;
  flex-direction: column;
  padding: 1.75rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
  transition: all 0.2s ease;
}

.kz-pillar-card:hover {
  border-color: var(--kz-gold, #c5a880);
  transform: translateY(-2px);
}

.kz-pillar-icon {
  color: var(--kz-gold, #c5a880);
  margin-bottom: 1rem;
}

.kz-pillar-h4 {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 1rem;
  font-weight: 600;
  color: var(--kz-obsidian, #121110);
  margin-bottom: 0.5rem;
}

.kz-pillar-p {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.8125rem;
  line-height: 1.5;
  color: var(--kz-text-secondary, #5c554e);
  margin: 0;
}
</style>
