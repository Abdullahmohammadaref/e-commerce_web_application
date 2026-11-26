<!--
  @view AdminStorefrontCmsView
  @description Visual merchandising and storefront customizer matching Stitch 3bb6674f.
  Controls the Homepage Hero carousel, promotional announcement bar, multi-warehouse stock toggle,
  and manages the Draft Preview (?preview=true) and Live Publication workflow.
-->

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useHead } from '@unhead/vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import AdminSelect from '@/components/admin/AdminSelect.vue'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/localeStore'
import { useCatalogStore } from '@/stores/catalogStore'
import type { HeroSlide, CategoryShelf, PromoBar, StorefrontSettings } from '@/types/catalog'

const authStore = useAuthStore()
const localeStore = useLocaleStore()
const catalogStore = useCatalogStore()
const isAr = computed(() => localeStore.currentLocale === 'ar')

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

useHead({
  title: computed(() =>
    localeStore.currentLocale === 'ar'
      ? 'تخصيص الواجهة الرئيسية | لوحة إدارة كاريزما'
      : 'Storefront Customizer | Karizma ME Admin',
  ),
})

// Section tabs
const selectedSection = ref<'hero' | 'announcement' | 'promoBar' | 'categoryShelves'>('hero')
const activeSlideIndex = ref<number>(0)
const activeShelfIndex = ref<number>(0)

const createDefaultPromoBar = (): Required<PromoBar> => ({
  enabled: true,
  badgeLabel: {
    ar: 'عروض حصرية:',
    en: 'SPECIAL OFFER:',
  },
  message: {
    ar: 'خصم يصل إلى ٣٠٪ على باقات إنارة المنازل — لفترة محدودة',
    en: 'Up to 30% off home lighting packages — Limited time',
  },
  ctaLabel: {
    ar: 'تسوق الآن',
    en: 'Shop Now',
  },
  ctaUrl: '/catalogue',
})

const defaultAdminShelves: CategoryShelf[] = [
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
      ar: 'إضاءة غاطسة مع عدسات مضادة للتوهج UGR < 10 لراحة بصرية فائقة وتركيز الضوء على المساحات.',
      en: 'Anti-glare downlights (UGR < 10) for maximum visual comfort.',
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

// Draft state
const draft = ref<Partial<StorefrontSettings>>({
  heroSlides: [],
  announcementBar: {
    enabled: true,
    message: {
      ar: 'توصيل سريع لكافة مدن المملكة للطلبات المؤهلة',
      en: 'Express delivery across Saudi Arabia on qualifying orders',
    },
    linkText: { ar: 'تسوق الآن', en: 'Shop Now' },
    linkUrl: '/catalogue',
  },
  promoBar: createDefaultPromoBar(),
  categoryShelves: [],
  showMultiWarehouseStock: false,
})

const isLoading = ref<boolean>(false)
const isSavingDraft = ref<boolean>(false)
const isPublishing = ref<boolean>(false)
const isPublishModalOpen = ref<boolean>(false)
const notificationMessage = ref<string | null>(null)

// Active slide computed
const currentSlide = computed<HeroSlide | null>(() => {
  if (!draft.value.heroSlides || draft.value.heroSlides.length === 0) return null
  return draft.value.heroSlides[activeSlideIndex.value] || draft.value.heroSlides[0]
})

// Active category shelf computed
const currentShelf = computed<CategoryShelf | null>(() => {
  if (!draft.value.categoryShelves || draft.value.categoryShelves.length === 0) return null
  return draft.value.categoryShelves[activeShelfIndex.value] || draft.value.categoryShelves[0]
})

// Flat list of available categories
const availableCategories = computed(() => {
  const result: { _id: string; slug: string; name: { ar: string; en: string } }[] = []
  function traverse(cats: any[]) {
    for (const c of cats) {
      if (c && c.slug) {
        result.push({
          _id: c._id || c.slug,
          slug: c.slug,
          name: {
            ar: c.name?.ar || c.name || c.slug,
            en: c.name?.en || c.name || c.slug,
          },
        })
      }
      if (c.children && Array.isArray(c.children)) {
        traverse(c.children)
      }
    }
  }
  traverse(catalogStore.categoriesTree)
  return result
})

// Fetch draft or active settings
async function loadSettings() {
  isLoading.value = true
  try {
    const res = await fetch(`${API_BASE}/api/settings/storefront/draft`, {
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })

    if (res.ok) {
      const data = await res.json()
      const source = data.draft || data.active || data
      draft.value = {
        heroSlides: source.heroSlides ? JSON.parse(JSON.stringify(source.heroSlides)) : [],
        announcementBar: source.announcementBar
          ? {
              enabled:
                typeof source.announcementBar.enabled === 'boolean'
                  ? source.announcementBar.enabled
                  : true,
              message: source.announcementBar.message
                ? JSON.parse(JSON.stringify(source.announcementBar.message))
                : { ar: '', en: '' },
              linkText: source.announcementBar.linkText
                ? JSON.parse(JSON.stringify(source.announcementBar.linkText))
                : { ar: '', en: '' },
              linkUrl: source.announcementBar.linkUrl || '/catalogue',
            }
          : {
              enabled: true,
              message: { ar: '', en: '' },
              linkText: { ar: '', en: '' },
              linkUrl: '/catalogue',
            },
        promoBar: source.promoBar
          ? {
              enabled:
                typeof source.promoBar.enabled === 'boolean' ? source.promoBar.enabled : true,
              badgeLabel: source.promoBar.badgeLabel
                ? JSON.parse(JSON.stringify(source.promoBar.badgeLabel))
                : createDefaultPromoBar().badgeLabel,
              message: source.promoBar.message
                ? JSON.parse(JSON.stringify(source.promoBar.message))
                : createDefaultPromoBar().message,
              ctaLabel: source.promoBar.ctaLabel
                ? JSON.parse(JSON.stringify(source.promoBar.ctaLabel))
                : createDefaultPromoBar().ctaLabel,
              ctaUrl:
                typeof source.promoBar.ctaUrl === 'string'
                  ? source.promoBar.ctaUrl
                  : createDefaultPromoBar().ctaUrl,
            }
          : createDefaultPromoBar(),
        categoryShelves:
          source.categoryShelves && source.categoryShelves.length > 0
            ? JSON.parse(JSON.stringify(source.categoryShelves))
            : JSON.parse(JSON.stringify(defaultAdminShelves)),
        showMultiWarehouseStock: !!source.showMultiWarehouseStock,
      }

      if (!draft.value.heroSlides || draft.value.heroSlides.length === 0) {
        addSlide()
      }
      if (!draft.value.categoryShelves || draft.value.categoryShelves.length === 0) {
        draft.value.categoryShelves = JSON.parse(JSON.stringify(defaultAdminShelves))
      }
    }
  } catch (err) {
    console.error('Failed to load draft settings', err)
  } finally {
    isLoading.value = false
  }
}

// Add hero slide
function addSlide() {
  if (!draft.value.heroSlides) draft.value.heroSlides = []
  const nextId = `slide-${Date.now()}`
  draft.value.heroSlides.push({
    id: nextId,
    title: {
      en: 'Anti-Glare Modern Lighting',
      ar: 'إضاءة عصرية مانعة للتوهج',
    },
    subtitle: {
      en: 'Anti-glare downlights and 48V magnetic tracks for modern homes across Saudi Arabia.',
      ar: 'سبوت لايت مانع للتوهج ومسارات مغناطيسية للمنازل العصرية في المملكة.',
    },
    ctaLabel: {
      en: 'Explore Catalogue',
      ar: 'استكشف المنتجات',
    },
    ctaUrl: '/catalogue',
    imageUrl:
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1600&auto=format&fit=crop&q=80',
    active: true,
  })
  activeSlideIndex.value = draft.value.heroSlides.length - 1
}

// Remove hero slide
function removeSlide(idx: number) {
  if (!draft.value.heroSlides || draft.value.heroSlides.length <= 1) {
    alert('At least one hero slide is required.')
    return
  }
  draft.value.heroSlides.splice(idx, 1)
  if (activeSlideIndex.value >= draft.value.heroSlides.length) {
    activeSlideIndex.value = draft.value.heroSlides.length - 1
  }
}

// Category Shelf Methods
function addShelf() {
  if (!draft.value.categoryShelves) draft.value.categoryShelves = []
  const nextId = `shelf-${Date.now()}`
  draft.value.categoryShelves.push({
    id: nextId,
    categorySlug: 'downlights',
    title: {
      en: 'Deep Anti-Glare Downlights',
      ar: 'سبوت لايت مانع للتوهج وداون لايت غاطس',
    },
    subtitle: {
      en: 'Recessed ceiling downlights with UGR < 10 and high CRI',
      ar: 'راحة بصرية استثنائية مع معامل توهج UGR < 10 ومؤشر تجسيم لوني عالي CRI 95+',
    },
    bannerImg:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAqYOyr1xDFhhQUYQDZ2iSp8qncSer-bXhTKudmd9Plcj_wAXUmDYEv__1G74DUM1HgM-hrUsEeOXafZZjR3peCh6_OJrDurjqAkTZd0twD6_MlrbYrQqyq8KIsFEGBYbrXcPqNKG8SCOLND4JpXoTaaQ2nSDOkLQHPxi8cVkNLf9CFT84gp_Xv03TY2Pc7ciAkTwMzVl5anpT04UC9INcyaTLOzdQPHdJphdvboWASOrL7wI2YQwNX_qnD3EIXYUyMOch-lGUqJiHsEQ',
    categoryLink: '/catalogue?category=indoor-lighting',
    active: true,
    displayOrder: draft.value.categoryShelves.length,
  })
  activeShelfIndex.value = draft.value.categoryShelves.length - 1
}

function removeShelf(idx: number) {
  if (!draft.value.categoryShelves || draft.value.categoryShelves.length <= 1) {
    alert(
      isAr.value
        ? 'يجب الإبقاء على رف تصنيف واحد على الأقل.'
        : 'At least one category shelf is required.',
    )
    return
  }
  draft.value.categoryShelves.splice(idx, 1)
  if (activeShelfIndex.value >= draft.value.categoryShelves.length) {
    activeShelfIndex.value = draft.value.categoryShelves.length - 1
  }
}

function moveShelf(idx: number, direction: 'up' | 'down') {
  if (!draft.value.categoryShelves) return
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1
  if (targetIdx < 0 || targetIdx >= draft.value.categoryShelves.length) return
  const item = draft.value.categoryShelves.splice(idx, 1)[0]
  draft.value.categoryShelves.splice(targetIdx, 0, item)
  activeShelfIndex.value = targetIdx
}

function onCategorySelect(shelf: CategoryShelf) {
  if (shelf.categorySlug === 'magnetic-tracks') {
    shelf.categoryLink = '/catalogue?category=magnetic-tracks-48v'
  } else if (shelf.categorySlug === 'downlights') {
    shelf.categoryLink = '/catalogue?category=indoor-lighting'
  } else if (shelf.categorySlug === 'led-profiles') {
    shelf.categoryLink = '/catalogue?category=linear-profiles-led'
  } else if (shelf.categorySlug === 'switches-sockets') {
    shelf.categoryLink = '/catalogue?category=switches'
  } else if (shelf.categorySlug === 'outdoor-lighting') {
    shelf.categoryLink = '/catalogue?category=outdoor-lighting'
  } else if (shelf.categorySlug && shelf.categorySlug !== 'custom') {
    shelf.categoryLink = `/catalogue?category=${shelf.categorySlug}`
  }
}

// Save draft
async function saveDraft() {
  isSavingDraft.value = true
  try {
    const res = await fetch(`${API_BASE}/api/settings/storefront/draft`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify(draft.value),
    })

    if (res.ok) {
      showToast('Draft changes saved successfully.')
    } else {
      const err = await res.json()
      alert(err.message || 'Failed to save draft')
    }
  } catch (err) {
    console.error('Save draft failed', err)
  } finally {
    isSavingDraft.value = false
  }
}

// Publish changes live
async function publishLive() {
  isPublishing.value = true
  try {
    // First save any unsaved inputs into draft
    await fetch(`${API_BASE}/api/settings/storefront/draft`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify(draft.value),
    })

    // Then trigger publish
    const res = await fetch(`${API_BASE}/api/settings/storefront/publish`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })

    if (res.ok) {
      isPublishModalOpen.value = false
      await catalogStore.fetchStorefrontSettings()
      showToast('Storefront changes have been published live to all customers!')
    } else {
      const err = await res.json()
      alert(err.message || 'Failed to publish changes')
    }
  } catch (err) {
    console.error('Publish failed', err)
  } finally {
    isPublishing.value = false
  }
}

function openPreview() {
  window.open('/?preview=true', '_blank')
}

function showToast(msg: string) {
  notificationMessage.value = msg
  setTimeout(() => {
    notificationMessage.value = null
  }, 4000)
}

onMounted(async () => {
  if (catalogStore.categoriesTree.length === 0) {
    await catalogStore.fetchCategoriesTree()
  }
  loadSettings()
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[
      { label: isAr ? 'الإعدادات' : 'Settings' },
      { label: isAr ? 'تخصيص الواجهة الرئيسية' : 'Storefront Visual Customizer' },
    ]"
    active-nav="storefront"
  >
    <div class="cms-page">
      <!-- Title & Action Bar -->
      <div class="cms-header">
        <div class="header-details">
          <h1 class="page-title">
            {{ isAr ? 'تخصيص الصفحة الرئيسية' : 'Homepage Layout' }}
          </h1>
        </div>

        <div class="header-actions">
          <button class="btn-secondary" @click="openPreview">
            <span class="material-symbols-outlined icon-sm">open_in_new</span>
            <span>{{ isAr ? 'معاينة المسودة ↗' : 'Preview Draft ↗' }}</span>
          </button>

          <button class="btn-secondary" :disabled="isSavingDraft" @click="saveDraft">
            <span class="material-symbols-outlined icon-sm">save</span>
            <span>{{
              isSavingDraft
                ? isAr
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : isAr
                  ? 'حفظ كمسودة'
                  : 'Save Draft'
            }}</span>
          </button>

          <button class="btn-primary" @click="isPublishModalOpen = true">
            <span class="material-symbols-outlined icon-sm">rocket_launch</span>
            <span>{{ isAr ? 'نشر' : 'Publish' }}</span>
          </button>
        </div>
      </div>

      <!-- Toast Notification -->
      <div v-if="notificationMessage" class="toast-banner">
        <span class="material-symbols-outlined icon-sm">check_circle</span>
        <span>{{ notificationMessage }}</span>
      </div>

      <!-- 3-Column CMS Studio -->
      <div class="studio-grid">
        <!-- Col 1: Sections Navigation -->
        <div class="sections-col">
          <div class="sections-header">
            <h2 class="col-title">{{ isAr ? 'أقسام الصفحة الرئيسية' : 'Homepage Sections' }}</h2>
            <span class="pill-count">{{ isAr ? '4 أقسام' : '4 Modules' }}</span>
          </div>

          <div class="sections-list">
            <div
              class="section-card"
              :class="{ active: selectedSection === 'hero' }"
              @click="selectedSection = 'hero'"
            >
              <div class="sec-meta">
                <span class="material-symbols-outlined sec-icon">view_carousel</span>
                <div class="sec-info">
                  <span class="sec-name">{{
                    isAr ? 'شريط الشرائح الرئيسي' : 'Main Hero Slider'
                  }}</span>
                  <span class="sec-sub"
                    >{{ draft.heroSlides?.length || 0 }}
                    {{ isAr ? 'شرائح نشطة' : 'Slides Active' }}</span
                  >
                </div>
              </div>
              <span class="badge-status badge-emerald">{{ isAr ? 'مفعل' : 'ON' }}</span>
            </div>

            <div
              class="section-card"
              :class="{ active: selectedSection === 'announcement' }"
              @click="selectedSection = 'announcement'"
            >
              <div class="sec-meta">
                <span class="material-symbols-outlined sec-icon">campaign</span>
                <div class="sec-info">
                  <span class="sec-name">{{
                    isAr ? 'شريط الإعلانات العلوي' : 'Announcement Bar'
                  }}</span>
                  <span class="sec-sub">{{
                    draft.announcementBar?.enabled
                      ? isAr
                        ? 'شريط إعلاني نشط'
                        : 'Active Ticker'
                      : isAr
                        ? 'معطل'
                        : 'Disabled'
                  }}</span>
                </div>
              </div>
              <span
                class="badge-status"
                :class="draft.announcementBar?.enabled ? 'badge-emerald' : 'badge-gray'"
              >
                {{
                  draft.announcementBar?.enabled ? (isAr ? 'مفعل' : 'ON') : isAr ? 'معطل' : 'OFF'
                }}
              </span>
            </div>

            <div
              class="section-card"
              :class="{ active: selectedSection === 'promoBar' }"
              @click="selectedSection = 'promoBar'"
            >
              <div class="sec-meta">
                <span class="material-symbols-outlined sec-icon">local_offer</span>
                <div class="sec-info">
                  <span class="sec-name">{{
                    isAr ? 'شريط العروض الترويجية' : 'Promotional Offer Strip'
                  }}</span>
                  <span class="sec-sub">{{
                    draft.promoBar?.enabled
                      ? isAr
                        ? 'شريط عروض نشط'
                        : 'Active Promo Strip'
                      : isAr
                        ? 'معطل'
                        : 'Disabled'
                  }}</span>
                </div>
              </div>
              <span
                class="badge-status"
                :class="draft.promoBar?.enabled ? 'badge-emerald' : 'badge-gray'"
              >
                {{ draft.promoBar?.enabled ? (isAr ? 'مفعل' : 'ON') : isAr ? 'معطل' : 'OFF' }}
              </span>
            </div>

            <div
              class="section-card"
              :class="{ active: selectedSection === 'categoryShelves' }"
              @click="selectedSection = 'categoryShelves'"
            >
              <div class="sec-meta">
                <span class="material-symbols-outlined sec-icon">view_agenda</span>
                <div class="sec-info">
                  <span class="sec-name">{{
                    isAr ? 'أرفف استعراض التصنيفات' : 'Category Showcase Shelves'
                  }}</span>
                  <span class="sec-sub"
                    >{{ draft.categoryShelves?.length || 0 }}
                    {{ isAr ? 'أرفف معروضة' : 'Shelves Active' }}</span
                  >
                </div>
              </div>
              <span
                class="badge-status"
                :class="
                  draft.categoryShelves?.some((s) => s.active) ? 'badge-emerald' : 'badge-gray'
                "
              >
                {{
                  draft.categoryShelves?.some((s) => s.active)
                    ? isAr
                      ? 'مفعل'
                      : 'ON'
                    : isAr
                      ? 'معطل'
                      : 'OFF'
                }}
              </span>
            </div>
          </div>
        </div>

        <!-- Col 2: Center Editor Panel -->
        <div class="editor-col">
          <!-- Main Hero Slider Config -->
          <div v-if="selectedSection === 'hero'" class="editor-panel">
            <div class="panel-header">
              <div class="panel-title-wrap">
                <span class="accent-bar"></span>
                <h2 class="panel-title">
                  {{ isAr ? 'تعديل: شريط الشرائح الرئيسي' : 'Configuring: Main Hero Slider' }}
                </h2>
              </div>
              <button class="btn-secondary btn-sm" @click="addSlide">
                <span class="material-symbols-outlined icon-xs">add</span>
                <span>{{ isAr ? '+ إضافة شريحة' : 'Add Slide' }}</span>
              </button>
            </div>

            <!-- Slide Tabs -->
            <div class="slide-tabs">
              <button
                v-for="(slide, idx) in draft.heroSlides"
                :key="slide.id"
                class="slide-tab"
                :class="{ active: activeSlideIndex === idx }"
                @click="activeSlideIndex = idx"
              >
                <span>
                  {{ isAr ? 'شريحة' : 'Slide' }} {{ idx + 1 }}:
                  {{
                    typeof slide.title === 'object'
                      ? isAr
                        ? slide.title.ar || slide.title.en
                        : slide.title.en || slide.title.ar
                      : slide.title || (isAr ? 'بدون عنوان' : 'Untitled')
                  }}
                </span>
                <span
                  class="btn-del-slide"
                  :title="isAr ? 'حذف الشريحة' : 'Delete Slide'"
                  @click.stop="removeSlide(idx)"
                >
                  <span class="material-symbols-outlined icon-xs">close</span>
                </span>
              </button>
            </div>

            <!-- Active Slide Fields -->
            <div v-if="currentSlide" class="panel-body">
              <div class="input-grid">
                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'العنوان الرئيسي [الإنجليزية] *' : 'Headline [English] *'
                  }}</label>
                  <input
                    v-model="currentSlide.title.en"
                    type="text"
                    class="text-input"
                    placeholder="Illuminating Spaces with High-Performance Precision"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'العنوان الرئيسي [العربية] *' : 'Headline [Arabic] *'
                  }}</label>
                  <input
                    v-model="currentSlide.title.ar"
                    type="text"
                    dir="rtl"
                    class="text-input text-right"
                    placeholder="إضاءة المساحات بدقة هندسية وراحة بصرية فائقة"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'الوصف الفرعي [الإنجليزية]' : 'Subtitle [English]'
                  }}</label>
                  <textarea
                    v-model="currentSlide.subtitle.en"
                    rows="2"
                    class="textarea-input"
                    placeholder="Discover anti-glare downlights and 48V magnetic rails for modern homes."
                  ></textarea>
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'الوصف الفرعي [العربية]' : 'Subtitle [Arabic]'
                  }}</label>
                  <textarea
                    v-model="currentSlide.subtitle.ar"
                    rows="2"
                    dir="rtl"
                    class="textarea-input text-right"
                    placeholder="اكتشف وحدات سبوت لايت مانعة للتوهج ومسارات مغناطيسية 48 فولت..."
                  ></textarea>
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص الزر [الإنجليزية]' : 'Primary CTA Label [English]'
                  }}</label>
                  <input
                    v-model="currentSlide.ctaLabel.en"
                    type="text"
                    class="text-input"
                    placeholder="Explore Catalogue"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص الزر [العربية]' : 'Primary CTA Label [Arabic]'
                  }}</label>
                  <input
                    v-model="currentSlide.ctaLabel.ar"
                    type="text"
                    dir="rtl"
                    class="text-input text-right"
                    placeholder="استكشف المنتجات"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'وجهة الزر (الرابط)' : 'Primary CTA Route Target'
                  }}</label>
                  <input
                    v-model="currentSlide.ctaUrl"
                    type="text"
                    class="text-input font-mono"
                    placeholder="/catalogue"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr
                      ? 'رابط صورة الخلفية (بدقة 1600 بكسل WebP)'
                      : 'Hero Background Image URL (1600px+ WebP)'
                  }}</label>
                  <input
                    v-model="currentSlide.imageUrl"
                    type="text"
                    class="text-input"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <label class="checkbox-label mt-4">
                <input v-model="currentSlide.active" type="checkbox" class="cb-input" />
                <span>{{
                  isAr ? 'تفعيل الشريحة في واجهة المتجر' : 'Slide Active on Storefront'
                }}</span>
              </label>
            </div>
          </div>

          <!-- Announcement Bar Config -->
          <div v-else-if="selectedSection === 'announcement'" class="editor-panel">
            <div class="panel-header">
              <div class="panel-title-wrap">
                <span class="accent-bar"></span>
                <h2 class="panel-title">
                  {{ isAr ? 'تعديل: شريط الإعلانات العلوي' : 'Configuring: Top Announcement Bar' }}
                </h2>
              </div>
            </div>

            <div v-if="draft.announcementBar" class="panel-body">
              <label class="checkbox-label mb-4">
                <input v-model="draft.announcementBar.enabled" type="checkbox" class="cb-input" />
                <span class="font-semibold">{{
                  isAr
                    ? 'تفعيل شريط الإعلانات في أعلى المتجر'
                    : 'Enable Top Announcement Bar on Storefront'
                }}</span>
              </label>

              <div class="input-grid">
                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص الإعلان [الإنجليزية]' : 'Message [English]'
                  }}</label>
                  <input
                    v-model="draft.announcementBar.message.en"
                    type="text"
                    class="text-input"
                    placeholder="Express delivery across Saudi Arabia on qualifying orders"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص الإعلان [العربية]' : 'Message [Arabic]'
                  }}</label>
                  <input
                    v-model="draft.announcementBar.message.ar"
                    type="text"
                    dir="rtl"
                    class="text-input text-right"
                    placeholder="توصيل سريع لكافة مدن المملكة للطلبات المؤهلة"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص الرابط [الإنجليزية]' : 'Link Text [English]'
                  }}</label>
                  <input
                    v-model="draft.announcementBar.linkText.en"
                    type="text"
                    class="text-input"
                    placeholder="Shop Now"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص الرابط [العربية]' : 'Link Text [Arabic]'
                  }}</label>
                  <input
                    v-model="draft.announcementBar.linkText.ar"
                    type="text"
                    dir="rtl"
                    class="text-input text-right"
                    placeholder="تسوق الآن"
                  />
                </div>

                <div class="input-block full-width">
                  <label class="field-label">{{ isAr ? 'الرابط المستهدف' : 'Target Route' }}</label>
                  <input
                    v-model="draft.announcementBar.linkUrl"
                    type="text"
                    class="text-input font-mono"
                    placeholder="/catalogue"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Promotional Offer Strip Config (Header Sub-Bar) -->
          <div v-else-if="selectedSection === 'promoBar'" class="editor-panel">
            <div class="panel-header">
              <div class="panel-title-wrap">
                <span class="accent-bar"></span>
                <h2 class="panel-title">
                  {{
                    isAr ? 'تعديل: شريط العروض الترويجية' : 'Configuring: Promotional Offer Strip'
                  }}
                </h2>
              </div>
            </div>

            <div v-if="draft.promoBar && draft.promoBar.ctaLabel" class="panel-body">
              <p class="section-location-hint">
                {{
                  isAr
                    ? 'يظهر هذا الشريط بلون دافئ مباشرة أسفل شريط التصنيفات في ترويسة المتجر.'
                    : 'Displays as the warm highlight strip directly below the category navigation bar.'
                }}
              </p>

              <label class="checkbox-label mb-4">
                <input v-model="draft.promoBar.enabled" type="checkbox" class="cb-input" />
                <span class="font-semibold">{{
                  isAr
                    ? 'تفعيل شريط العروض الترويجية في الترويسة'
                    : 'Enable Promotional Offer Strip in Header'
                }}</span>
              </label>

              <div class="input-grid">
                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'وسم العرض [الإنجليزية]' : 'Offer Badge Label [English]'
                  }}</label>
                  <input
                    v-model="draft.promoBar.badgeLabel.en"
                    type="text"
                    class="text-input"
                    placeholder="SPECIAL OFFER:"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'وسم العرض [العربية]' : 'Offer Badge Label [Arabic]'
                  }}</label>
                  <input
                    v-model="draft.promoBar.badgeLabel.ar"
                    type="text"
                    dir="rtl"
                    class="text-input text-right"
                    placeholder="عروض حصرية:"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص العرض [الإنجليزية] *' : 'Promo Message [English] *'
                  }}</label>
                  <input
                    v-model="draft.promoBar.message.en"
                    type="text"
                    class="text-input"
                    placeholder="Up to 30% off home lighting packages — Limited time"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص العرض [العربية] *' : 'Promo Message [Arabic] *'
                  }}</label>
                  <input
                    v-model="draft.promoBar.message.ar"
                    type="text"
                    dir="rtl"
                    class="text-input text-right"
                    placeholder="خصم يصل إلى ٣٠٪ على باقات إنارة المنازل — لفترة محدودة"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص رابط الدعوة [الإنجليزية]' : 'CTA Link Label [English]'
                  }}</label>
                  <input
                    v-model="draft.promoBar.ctaLabel.en"
                    type="text"
                    class="text-input"
                    placeholder="Shop Now"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'نص رابط الدعوة [العربية]' : 'CTA Link Label [Arabic]'
                  }}</label>
                  <input
                    v-model="draft.promoBar.ctaLabel.ar"
                    type="text"
                    dir="rtl"
                    class="text-input text-right"
                    placeholder="تسوق الآن"
                  />
                </div>

                <div class="input-block full-width">
                  <label class="field-label">{{
                    isAr ? 'الرابط أو المسار المستهدف' : 'Target Route or URL'
                  }}</label>
                  <input
                    v-model="draft.promoBar.ctaUrl"
                    type="text"
                    class="text-input font-mono"
                    placeholder="/catalogue"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Category Showcase Shelves Config -->
          <div v-else-if="selectedSection === 'categoryShelves'" class="editor-panel">
            <div class="panel-header">
              <div class="panel-title-wrap">
                <span class="accent-bar"></span>
                <h2 class="panel-title">
                  {{
                    isAr
                      ? 'تعديل: أرفف استعراض التصنيفات'
                      : 'Configuring: Category Showcase Shelves'
                  }}
                </h2>
              </div>
              <button class="btn-secondary btn-sm" @click="addShelf">
                <span class="material-symbols-outlined icon-xs">add</span>
                <span>{{ isAr ? '+ إضافة رف جديد' : 'Add Shelf' }}</span>
              </button>
            </div>

            <!-- Shelf Stack List (Vertical one-over-another layout) -->
            <div class="shelf-stack-list">
              <div
                v-for="(shelf, idx) in draft.categoryShelves"
                :key="shelf.id"
                class="shelf-stack-row"
                :class="{ active: activeShelfIndex === idx }"
                @click="activeShelfIndex = idx"
              >
                <div class="shelf-row-meta">
                  <span class="shelf-num-badge">
                    {{ isAr ? 'الرف' : 'Shelf' }} {{ idx + 1 }}:
                  </span>
                  <span class="shelf-title-text">
                    {{
                      typeof shelf.title === 'object'
                        ? isAr
                          ? shelf.title.ar || shelf.title.en
                          : shelf.title.en || shelf.title.ar
                        : shelf.title || (isAr ? 'بدون عنوان' : 'Untitled')
                    }}
                  </span>
                  <span v-if="!shelf.active" class="shelf-disabled-badge">
                    {{ isAr ? 'معطل' : 'Disabled' }}
                  </span>
                </div>

                <div class="shelf-row-actions">
                  <button
                    v-if="idx > 0"
                    type="button"
                    class="btn-shelf-action"
                    :title="isAr ? 'تقديم لأعلى' : 'Move Up'"
                    @click.stop="moveShelf(idx, 'up')"
                  >
                    <span class="material-symbols-outlined icon-xs">arrow_upward</span>
                  </button>
                  <button
                    v-if="draft.categoryShelves && idx < draft.categoryShelves.length - 1"
                    type="button"
                    class="btn-shelf-action"
                    :title="isAr ? 'تأخير لأسفل' : 'Move Down'"
                    @click.stop="moveShelf(idx, 'down')"
                  >
                    <span class="material-symbols-outlined icon-xs">arrow_downward</span>
                  </button>
                  <button
                    type="button"
                    class="btn-shelf-action btn-del"
                    :title="isAr ? 'حذف الرف' : 'Delete Shelf'"
                    @click.stop="removeShelf(idx)"
                  >
                    <span class="material-symbols-outlined icon-xs">close</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Active Shelf Fields -->
            <div v-if="currentShelf" class="panel-body">
              <div class="input-grid">
                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'عنوان الرف [الإنجليزية] *' : 'Shelf Title [English] *'
                  }}</label>
                  <input
                    v-model="currentShelf.title.en"
                    type="text"
                    class="text-input"
                    placeholder="48V Magnetic Track Systems"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'عنوان الرف [العربية] *' : 'Shelf Title [Arabic] *'
                  }}</label>
                  <input
                    v-model="currentShelf.title.ar"
                    type="text"
                    dir="rtl"
                    class="text-input text-right"
                    placeholder="المسارات المغناطيسية 48 فولت"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'تصنيف المنتجات المعروضة (فلتر)' : 'Category Filter Target'
                  }}</label>
                  <AdminSelect
                    :model-value="currentShelf.categorySlug"
                    :options="[
                      {
                        value: 'magnetic-tracks',
                        label: isAr ? 'مسارات مغناطيسية (Magnetic Tracks)' : 'Magnetic Tracks',
                      },
                      {
                        value: 'downlights',
                        label: isAr ? 'سبوت لايت وداون لايت (Downlights)' : 'Downlights & Spots',
                      },
                      {
                        value: 'led-profiles',
                        label: isAr
                          ? 'بروفايلات وشرائط LED (LED Profiles)'
                          : 'LED Profiles & Strips',
                      },
                      {
                        value: 'switches-sockets',
                        label: isAr ? 'مفاتيح وأفياش (Switches & Sockets)' : 'Switches & Sockets',
                      },
                      {
                        value: 'outdoor-lighting',
                        label: isAr ? 'إنارة خارجية وحدائق (Outdoor)' : 'Outdoor Lighting',
                      },
                      ...availableCategories.map((cat) => ({
                        value: cat.slug,
                        label: `${isAr ? cat.name.ar : cat.name.en} (${cat.slug})`,
                      })),
                      {
                        value: 'all',
                        label: isAr ? 'جميع المنتجات (All)' : 'All Products',
                      },
                    ]"
                    @update:model-value="currentShelf.categorySlug = String($event ?? 'all')"
                    @change="onCategorySelect(currentShelf)"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'رابط استعراض التصنيف' : 'Explore Category Link Route'
                  }}</label>
                  <input
                    v-model="currentShelf.categoryLink"
                    type="text"
                    class="text-input font-mono"
                    placeholder="/catalogue?category=magnetic-tracks-48v"
                  />
                </div>

                <div class="input-block full-width">
                  <label class="field-label">{{
                    isAr
                      ? 'رابط صورة البانر العريضة (1600 بكسل WebP)'
                      : 'Wide Lifestyle Banner Image URL (1600px+ WebP)'
                  }}</label>
                  <input
                    v-model="currentShelf.bannerImg"
                    type="text"
                    class="text-input"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>
              </div>

              <label class="checkbox-label mt-4">
                <input v-model="currentShelf.active" type="checkbox" class="cb-input" />
                <span>{{
                  isAr ? 'تفعيل هذا الرف في الصفحة الرئيسية' : 'Shelf Active on Homepage'
                }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Confirmation Modal Before Publishing -->
    <div v-if="isPublishModalOpen" class="modal-backdrop" @click.self="isPublishModalOpen = false">
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-eyebrow">{{
              isAr ? 'تأكيد نشر التعديلات' : 'PRODUCTION DEPLOYMENT'
            }}</span>
            <h2 class="modal-title">
              {{
                isAr
                  ? 'نشر التعديلات إلى واجهة المتجر المباشرة؟'
                  : 'Publish Changes to Live Storefront?'
              }}
            </h2>
          </div>
          <button class="close-btn" @click="isPublishModalOpen = false">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="modal-body">
          <p class="publish-warning-text">
            {{
              isAr
                ? 'هل أنت متأكد من رغبتك في نشر هذه التعديلات؟ سيتم تحديث شرائط الواجهة الرئيسية وشريط الإعلانات العلوي وتوزيع المخزون فوراً لكافة العملاء في كافة مدن المملكة.'
                : 'Are you sure you want to publish these changes? This will immediately update the live homepage hero slides, announcement message, and warehouse stock visibility for all customers across Saudi Arabia.'
            }}
          </p>

          <div class="publish-summary-box">
            <div class="summary-line">
              <span class="summary-key">{{ isAr ? 'شرائح العرض الرئيسية:' : 'Hero Slides:' }}</span>
              <span class="summary-val"
                >{{ draft.heroSlides?.length || 0 }}
                {{ isAr ? 'شرائح نشطة' : 'Slides Active' }}</span
              >
            </div>
            <div class="summary-line">
              <span class="summary-key">{{ isAr ? 'شريط الإعلانات:' : 'Announcement Bar:' }}</span>
              <span class="summary-val">{{
                draft.announcementBar?.enabled
                  ? isAr
                    ? 'مفعل'
                    : 'Active'
                  : isAr
                    ? 'معطل'
                    : 'Disabled'
              }}</span>
            </div>
            <div class="summary-line">
              <span class="summary-key">{{
                isAr ? 'شريط العروض الترويجية:' : 'Promotional Offer Strip:'
              }}</span>
              <span class="summary-val">{{
                draft.promoBar?.enabled ? (isAr ? 'مفعل' : 'Active') : isAr ? 'معطل' : 'Disabled'
              }}</span>
            </div>
            <div class="summary-line">
              <span class="summary-key">{{ isAr ? 'أرفف التصنيفات:' : 'Category Shelves:' }}</span>
              <span class="summary-val">{{
                (draft.categoryShelves?.filter((s) => s.active)?.length || 0) +
                ' ' +
                (isAr ? 'أرفف نشطة' : 'Shelves Active')
              }}</span>
            </div>
            <div class="summary-line">
              <span class="summary-key">{{
                isAr ? 'مخزون المستودعات:' : 'Multi-Warehouse Stock:'
              }}</span>
              <span class="summary-val">{{
                draft.showMultiWarehouseStock
                  ? isAr
                    ? 'عرض تفصيلي حسب المناطق'
                    : 'Regional Breakdown Displayed'
                  : isAr
                    ? 'عرض موحد للمخزون'
                    : 'Consolidated Stock Displayed'
              }}</span>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="isPublishModalOpen = false">
            {{ isAr ? 'إلغاء' : 'Cancel' }}
          </button>
          <button class="btn-primary" :disabled="isPublishing" @click="publishLive">
            {{
              isPublishing
                ? isAr
                  ? 'جاري النشر...'
                  : 'Publishing...'
                : isAr
                  ? 'تأكيد ونشر مباشر ←'
                  : 'Confirm & Publish Live →'
            }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.cms-page {
  padding: 32px;
  max-width: 1720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Header */
.cms-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e5e0dc;
}

@media (min-width: 768px) {
  .cms-header {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

.header-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sub-badge {
  display: flex;
  align-items: center;
  gap: 8px;
}

.gold-dot {
  width: 8px;
  height: 8px;
  background-color: var(--color-accent, #c5a880);
}

.sub-text {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777777;
}

.page-title {
  font-size: 26px;
  font-weight: 600;
  color: #111111;
  letter-spacing: -0.5px;
}

.page-desc {
  font-size: 13px;
  color: #666666;
  max-width: 700px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background-color: var(--color-accent, #c5a880);
  color: #111111;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: none;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background-color: #b59870;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background-color: #ffffff;
  color: #111111;
  border: 1px solid #e5e0dc;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  border-color: #111111;
  background-color: #f6f3f2;
}

.btn-sm {
  padding: 6px 12px;
  font-size: 11px;
}

/* Toast */
.toast-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
  font-size: 13px;
  font-weight: 600;
}

/* Studio 2-Column Grid */
.studio-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 1024px) {
  .studio-grid {
    grid-template-columns: 280px 1fr;
  }
}

/* Col 1: Sections Navigation */
.sections-col {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: fit-content;
}

.sections-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e5e0dc;
  padding-bottom: 10px;
}

.col-title {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #111111;
}

.pill-count {
  font-size: 10px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  padding: 2px 6px;
  color: #777777;
}

.sections-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-card {
  padding: 12px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 0;
}

.section-card:hover {
  background-color: #f6f3f2;
}

.section-card.active {
  border: 2px solid var(--color-accent, #c5a880);
  background-color: #fcf9f8;
}

.sec-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sec-icon {
  font-size: 20px;
  color: #777777;
}

.section-card.active .sec-icon {
  color: var(--color-accent, #c5a880);
}

.sec-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sec-name {
  font-size: 12px;
  font-weight: 600;
  color: #111111;
}

.sec-sub {
  font-size: 10px;
  color: #777777;
}

.badge-status {
  padding: 2px 6px;
  font-size: 10px;
  font-weight: 700;
  border-radius: 0;
}

.badge-emerald {
  background-color: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
}

.badge-gray {
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  color: #777777;
}

/* Col 2: Center Editor Panel */
.editor-col {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  display: flex;
  flex-direction: column;
}

.editor-panel {
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.accent-bar {
  width: 4px;
  height: 16px;
  background-color: var(--color-accent, #c5a880);
}

.panel-title {
  font-size: 16px;
  font-weight: 600;
  color: #111111;
}

.slide-tabs {
  padding: 12px 24px;
  background-color: #f6f3f2;
  border-bottom: 1px solid #e5e0dc;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.slide-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 0;
}

.slide-tab.active {
  border-color: var(--color-accent, #c5a880);
  background-color: var(--color-accent, #c5a880);
  color: #111111;
}

.btn-del-slide {
  cursor: pointer;
  color: #777777;
  display: flex;
  align-items: center;
}

.btn-del-slide:hover {
  color: #991b1b;
}

.shelf-stack-list {
  padding: 16px 24px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shelf-stack-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 10px 14px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.2s ease;
  text-align: left;
}

[dir='rtl'] .shelf-stack-row,
.shelf-stack-row:dir(rtl) {
  text-align: right;
}

.shelf-stack-row:hover {
  background-color: #f6f3f2;
  border-color: #d5d0cc;
}

.shelf-stack-row.active {
  border-color: var(--color-accent, #c5a880);
  background-color: var(--color-accent, #c5a880);
  color: #111111;
  font-weight: 600;
}

.shelf-row-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  overflow: hidden;
}

.shelf-num-badge {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  opacity: 0.85;
  white-space: nowrap;
}

.shelf-title-text {
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.shelf-disabled-badge {
  font-size: 10px;
  padding: 1px 6px;
  background-color: #f3f4f6;
  color: #6b7280;
  border: 1px solid #e5e7eb;
  border-radius: 0;
  white-space: nowrap;
}

.shelf-stack-row.active .shelf-disabled-badge {
  background-color: rgba(0, 0, 0, 0.1);
  color: #111111;
  border-color: rgba(0, 0, 0, 0.2);
}

.shelf-row-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.btn-shelf-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  background: transparent;
  border: none;
  color: inherit;
  opacity: 0.65;
  cursor: pointer;
  border-radius: 0;
  transition:
    opacity 0.15s,
    background-color 0.15s;
}

.btn-shelf-action:hover {
  opacity: 1;
  background-color: rgba(0, 0, 0, 0.08);
}

.btn-shelf-action.btn-del:hover {
  color: #991b1b;
  background-color: rgba(153, 27, 27, 0.1);
}

.preview-stage--shelf {
  border-bottom: 1px solid #333333;
}

.section-location-hint {
  font-size: 12px;
  color: #666666;
  padding: 10px 12px;
  background-color: #f6f3f2;
  border-inline-start: 3px solid var(--color-accent, #c5a880);
}

.preview-promo-canvas {
  display: flex;
  flex-direction: column;
  background-color: #fcfbf9;
  min-height: 220px;
}

.preview-mock-nav {
  background-color: #ffffff;
  border-bottom: 1px solid #e5e0dc;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mock-brand-word {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #111111;
}

.mock-nav-links {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mock-link-bar {
  width: 28px;
  height: 4px;
  background-color: #e5e0dc;
}

.preview-promo-strip {
  background-color: #f4eee5;
  border-bottom: 1px solid rgba(197, 168, 128, 0.35);
  padding: 10px 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-align: center;
  font-size: 11px;
  line-height: 1.4;
}

.preview-promo-badge {
  font-weight: 800;
  color: #a17f4a;
  text-transform: uppercase;
}

.preview-promo-msg {
  font-weight: 500;
  color: #121110;
}

.preview-promo-cta {
  font-weight: 700;
  color: #a17f4a;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.preview-promo-disabled {
  background-color: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
  padding: 10px 12px;
  text-align: center;
  font-size: 11px;
  color: #6b7280;
  font-style: italic;
}

.preview-hero-stub {
  flex: 1;
  min-height: 120px;
  background-color: #181715;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stub-caption {
  font-size: 10px;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #777777;
}

.panel-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 640px) {
  .input-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.full-width {
  grid-column: 1 / -1;
}

.input-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #111111;
}

.text-input {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  font-size: 12px;
  color: #111111;
  border-radius: 0;
}

.textarea-input {
  padding: 8px 12px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  font-size: 12px;
  color: #111111;
  resize: vertical;
  border-radius: 0;
}

.text-input:focus,
.textarea-input:focus {
  outline: none;
  border-color: var(--color-accent, #c5a880);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #111111;
  cursor: pointer;
}

.cb-input {
  border-radius: 0;
  accent-color: var(--color-accent, #c5a880);
}

/* Multi-Warehouse Stock Explainer */
.toggle-explainer-card {
  padding: 24px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.toggle-control-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.toggle-title {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.toggle-desc {
  font-size: 12px;
  color: #666666;
  margin-top: 4px;
}

.switch-toggle {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 26px;
  flex-shrink: 0;
}

.switch-toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background-color: #cccccc;
  transition: 0.3s;
  border-radius: 0;
}

.slider:before {
  position: absolute;
  content: '';
  height: 18px;
  width: 18px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: 0.3s;
  border-radius: 0;
}

input:checked + .slider {
  background-color: var(--color-accent, #c5a880);
}

input:checked + .slider:before {
  transform: translateX(24px);
}

.toggle-comparison {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.comp-col {
  padding: 16px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.comp-col.highlighted {
  border: 2px solid var(--color-accent, #c5a880);
}

.comp-status {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #777777;
}

.comp-preview {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #111111;
}

.stock-dot-green {
  width: 8px;
  height: 8px;
  background-color: #166534;
  border-radius: 0;
}

.sep {
  color: #cccccc;
}

.comp-note {
  font-size: 11px;
  color: #777777;
}

/* Col 3: Live Viewport Simulation */
.simulation-col {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.simulation-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e5e0dc;
  padding-bottom: 10px;
}

.pill-draft {
  font-size: 10px;
  background-color: #fffbeb;
  border: 1px solid #fde68a;
  color: #92400e;
  padding: 2px 6px;
  font-weight: 700;
  text-transform: uppercase;
}

.mock-browser {
  border: 1px solid #e5e0dc;
  background-color: #111111;
  display: flex;
  flex-direction: column;
}

.mock-browser-bar {
  height: 32px;
  background-color: #222222;
  border-bottom: 1px solid #333333;
  padding: 0 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #888888;
  font-size: 11px;
  font-family: monospace;
}

.traffic-dots {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot-red {
  background-color: #f87171;
}
.dot-amber {
  background-color: #fbbf24;
}
.dot-green {
  background-color: #4ade80;
}

.preview-stage {
  position: relative;
  height: 280px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 20px;
}

.preview-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-scrim {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.45);
}

.preview-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  max-width: 260px;
}

.preview-eyebrow {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--color-accent, #c5a880);
}

.preview-headline {
  font-size: 15px;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.3;
}

.preview-sub {
  font-size: 11px;
  color: #e5e5e5;
  line-height: 1.4;
}

.preview-cta-btn {
  margin-top: 6px;
  padding: 6px 14px;
  background-color: var(--color-accent, #c5a880);
  color: #111111;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.preview-footer-note {
  padding: 10px;
  background-color: #1a1a1a;
  border-top: 1px solid #2a2a2a;
  color: #888888;
  font-size: 11px;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.6);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.modal-card {
  width: 100%;
  max-width: 540px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e0dc;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.modal-eyebrow {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: var(--color-accent, #c5a880);
  font-weight: 700;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #111111;
  margin-top: 2px;
}

.modal-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.publish-warning-text {
  font-size: 13px;
  color: #444444;
  line-height: 1.5;
}

.publish-summary-box {
  padding: 14px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.summary-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}

.summary-key {
  color: #777777;
  font-weight: 600;
}

.summary-val {
  color: #111111;
  font-weight: 700;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  background-color: #f6f3f2;
}

.close-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #777777;
  padding: 4px;
}

.close-btn:hover {
  color: #111111;
}

.text-gold {
  color: var(--color-accent, #c5a880);
}
.icon-sm {
  font-size: 16px;
}
.icon-xs {
  font-size: 14px;
}
</style>
