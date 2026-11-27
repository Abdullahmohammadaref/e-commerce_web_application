<!--
  @component MegaMenu
  @description Desktop 3-column cascading mega-menu triggered by hovering the category nav strip,
  syncing Column 1 (Main Categories) -> Column 2 (Subcategories) -> Column 3 (dynamic Featured Products
  round-robin across subcategories or scoped to hovered subcategory).
-->

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import type { Category, Product } from '@/types/catalog'

const props = defineProps<{
  initialCategoryIndex?: number
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const router = useRouter()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()

const activeCategoryIndex = ref<number>(props.initialCategoryIndex ?? 0)
const hoveredSubcategory = ref<Category | null>(null)
const featuredProducts = ref<Product[]>([])
const isLoadingPreview = ref<boolean>(false)

let previewTimer: ReturnType<typeof setTimeout> | null = null
let scrimLeaveTimer: ReturnType<typeof setTimeout> | null = null
let previewRequestToken = 0

function cancelCloseOnScrim() {
  if (scrimLeaveTimer) {
    clearTimeout(scrimLeaveTimer)
    scrimLeaveTimer = null
  }
}

function scheduleCloseOnScrim() {
  cancelCloseOnScrim()
  scrimLeaveTimer = setTimeout(() => {
    emit('close')
  }, 200)
}

onMounted(async () => {
  if (catalogStore.categoriesTree.length === 0) {
    await catalogStore.fetchCategoriesTree()
  }
})

onUnmounted(() => {
  if (previewTimer) clearTimeout(previewTimer)
  cancelCloseOnScrim()
})

watch(
  () => props.initialCategoryIndex,
  (nextIdx) => {
    if (typeof nextIdx === 'number' && nextIdx >= 0) {
      activeCategoryIndex.value = nextIdx
      hoveredSubcategory.value = null
    }
  },
)

const topCategories = computed<Category[]>(() => {
  if (catalogStore.categoriesTree.length > 0) {
    return catalogStore.categoriesTree
  }
  return [
    {
      _id: 'dept-1',
      name: { ar: 'إنارة داخلية', en: 'Indoor Lighting' },
      slug: 'indoor-lighting',
      tier: 'category',
      displayOrder: 1,
      isFeatured: true,
      children: [
        {
          _id: 'cat-1-1',
          name: { ar: 'سبوت لايت مضاد للتوهج', en: 'Deep Anti-Glare Downlights' },
          description: { ar: 'UGR < 10 • راحة بصرية فائقة', en: 'UGR < 10 • Visual Comfort' },
          slug: 'downlights-anti-glare',
          tier: 'category',
          displayOrder: 1,
          isFeatured: true,
        },
        {
          _id: 'cat-1-2',
          name: { ar: 'سبوت لايت بدون إطار (جبس)', en: 'Trimless Plaster-In Spots' },
          description: { ar: 'مقاوم للماء IP44 / IP65', en: 'IP44 / IP65 Waterproof' },
          slug: 'trimless-spots',
          tier: 'category',
          displayOrder: 2,
          isFeatured: true,
        },
      ],
    },
    {
      _id: 'dept-2',
      name: { ar: 'مسارات مغناطيسية 48V', en: 'Magnetic Tracks 48V' },
      slug: 'magnetic-tracks-48v',
      tier: 'category',
      displayOrder: 2,
      isFeatured: true,
      children: [
        {
          _id: 'cat-2-1',
          name: { ar: 'وحدات سبوت مغناطيسية', en: 'Magnetic Spotlights' },
          description: { ar: 'قابل للتوجيه مع تحكم دالي', en: 'Directional with DALI' },
          slug: 'magnetic-spots',
          tier: 'category',
          displayOrder: 1,
          isFeatured: true,
        },
      ],
    },
    {
      _id: 'dept-3',
      name: { ar: 'إنارة خارجية وحدائق', en: 'Outdoor & Facade Lighting' },
      slug: 'outdoor-lighting',
      tier: 'category',
      displayOrder: 3,
      isFeatured: true,
      children: [],
    },
  ]
})

const currentCategory = computed<Category | undefined>(() => {
  return topCategories.value[activeCategoryIndex.value] || topCategories.value[0]
})

const subCategories = computed<Category[]>(() => {
  return currentCategory.value?.children || []
})

const column3Heading = computed(() => {
  const scopeNode = hoveredSubcategory.value || currentCategory.value
  if (!scopeNode) {
    return localeStore.currentLocale === 'ar' ? 'منتجات مختارة' : 'Featured Products'
  }
  const name = localeStore.localize(scopeNode.name, '')
  return localeStore.currentLocale === 'ar' ? `مختارات: ${name}` : `Featured in ${name}`
})

/**
 * Picks up to 4 diverse featured products round-robin across a section's subcategories,
 * or loads strictly from the hovered subcategory when one is highlighted in Column 2.
 */
async function loadDynamicColumn3(dept: Category | undefined, sub: Category | null, token: number) {
  if (!dept) return
  isLoadingPreview.value = true
  try {
    if (sub) {
      const items = await catalogStore.fetchFeaturedByCategory(sub.slug || sub._id, 4)
      if (token === previewRequestToken) {
        featuredProducts.value = items.slice(0, 4)
      }
      return
    }

    const subs = dept.children || []
    if (subs.length >= 2) {
      const lists = await Promise.all(
        subs.map((child) => catalogStore.fetchFeaturedByCategory(child.slug || child._id, 4)),
      )
      const picked: Product[] = []
      const seen = new Set<string>()
      const maxLen = Math.max(...lists.map((l) => l.length), 0)

      for (let round = 0; round < maxLen && picked.length < 4; round++) {
        for (const list of lists) {
          const item = list[round]
          if (item && !seen.has(item._id)) {
            seen.add(item._id)
            picked.push(item)
            if (picked.length === 4) break
          }
        }
      }

      if (picked.length < 4) {
        const deptItems = await catalogStore.fetchFeaturedByCategory(dept.slug || dept._id, 4)
        for (const item of deptItems) {
          if (!seen.has(item._id)) {
            seen.add(item._id)
            picked.push(item)
            if (picked.length === 4) break
          }
        }
      }

      if (token === previewRequestToken) {
        featuredProducts.value = picked
      }
      return
    }

    const deptItems = await catalogStore.fetchFeaturedByCategory(dept.slug || dept._id, 4)
    if (token === previewRequestToken) {
      featuredProducts.value = deptItems.slice(0, 4)
    }
  } finally {
    if (token === previewRequestToken) {
      isLoadingPreview.value = false
    }
  }
}

watch(
  [currentCategory, hoveredSubcategory],
  ([cat, sub], prev) => {
    if (previewTimer) clearTimeout(previewTimer)
    const token = ++previewRequestToken
    const delay = prev ? 50 : 0
    if (delay === 0) {
      void loadDynamicColumn3(cat, sub, token)
      return
    }
    previewTimer = setTimeout(() => {
      void loadDynamicColumn3(cat, sub, token)
    }, delay)
  },
  { immediate: true },
)

function resolveAsset(src?: string): string {
  if (!src) {
    return 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=300&q=80'
  }
  if (src.startsWith('http') || src.startsWith('data:')) return src
  const base = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
  const normalized = src.startsWith('/') ? src : `/${src}`
  return `${base}${normalized}`
}

function selectTopCategory(idx: number) {
  if (activeCategoryIndex.value !== idx) {
    activeCategoryIndex.value = idx
  }
  hoveredSubcategory.value = null
}

function selectSubcategoryHover(subcat: Category) {
  hoveredSubcategory.value = subcat
}

function navigateToTopCategory(cat: Category) {
  emit('close')
  router.push(`/categories/${cat.slug}`)
}

function navigateToCategory(cat: Category) {
  emit('close')
  if (currentCategory.value) {
    router.push(`/categories/${currentCategory.value.slug}/${cat.slug}`)
  } else {
    router.push(`/categories/${cat.slug}`)
  }
}

function navigateToProduct(prod: Product) {
  emit('close')
  router.push(`/product/${prod.slug || prod._id}`)
}

function navigateToAll() {
  emit('close')
  if (hoveredSubcategory.value && currentCategory.value) {
    router.push(`/categories/${currentCategory.value.slug}/${hoveredSubcategory.value.slug}`)
  } else if (currentCategory.value) {
    router.push(`/categories/${currentCategory.value.slug}`)
  } else {
    router.push('/catalogue')
  }
}
</script>

<template>
  <div class="kz-mega-menu-overlay" @click.self="emit('close')">
    <div class="kz-mega-menu-band" @mouseenter="cancelCloseOnScrim">
      <div class="kz-mega-menu-container">
        <div class="kz-mega-menu-grid">
          <!-- COLUMN 1: Catalogue Options Navigation -->
          <div class="kz-mega-col kz-mega-col--categories">
            <div class="kz-col-header">
              <span class="kz-header-eyebrow">{{
                localeStore.currentLocale === 'ar' ? 'خيارات الكتالوج' : 'Catalogue Options'
              }}</span>
            </div>
            <div class="kz-dept-list">
              <button
                v-for="(cat, idx) in topCategories"
                :key="cat._id"
                :class="['kz-dept-item', { 'is-active': idx === activeCategoryIndex }]"
                @mouseenter="selectTopCategory(idx)"
                @click="navigateToTopCategory(cat)"
              >
                <span class="kz-dept-number">{{ String(idx + 1).padStart(2, '0') }}</span>
                <span class="kz-dept-title">{{ localeStore.localize(cat?.name, 'Category') }}</span>
                <span class="kz-dept-arrow">{{ localeStore.isRtl ? '←' : '→' }}</span>
              </button>
            </div>
          </div>

          <!-- COLUMN 2: Sub-Categories -->
          <div class="kz-mega-col kz-mega-col--subcategories">
            <div class="kz-col-header" @mouseenter="hoveredSubcategory = null">
              <span class="kz-header-eyebrow">
                {{ currentCategory ? localeStore.localize(currentCategory?.name, '') : '' }}
              </span>
            </div>
            <div class="kz-subcat-list">
              <div
                v-for="subcat in subCategories"
                :key="subcat._id"
                class="kz-subcat-card"
                :class="{ 'is-hovered': hoveredSubcategory?._id === subcat._id }"
                @mouseenter="selectSubcategoryHover(subcat)"
                @click="navigateToCategory(subcat)"
              >
                <div class="kz-subcat-info">
                  <span class="kz-subcat-name">{{
                    localeStore.localize(subcat?.name, 'Category')
                  }}</span>
                  <span v-if="subcat.description" class="kz-subcat-desc">
                    {{ localeStore.localize(subcat?.description, '') }}
                  </span>
                </div>
                <span class="kz-subcat-arrow">{{ localeStore.isRtl ? '←' : '→' }}</span>
              </div>

              <div v-if="subCategories.length === 0" class="kz-empty-notice">
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'تصفح تشكيلة القسم كاملة'
                    : 'Browse full section collection'
                }}
              </div>
            </div>
          </div>

          <!-- COLUMN 3: Dynamic Featured Products Preview -->
          <div class="kz-mega-col kz-mega-col--featured">
            <div class="kz-col-header kz-col-header--split">
              <span class="kz-header-eyebrow">{{ column3Heading }}</span>
              <button class="kz-view-all-link" @click="navigateToAll">
                {{ localeStore.currentLocale === 'ar' ? 'عرض الكل ←' : 'View All →' }}
              </button>
            </div>

            <div
              v-if="featuredProducts.length > 0"
              class="kz-featured-grid"
              :class="{ 'is-loading-preview': isLoadingPreview }"
            >
              <div
                v-for="prod in featuredProducts"
                :key="prod._id"
                class="kz-mini-card"
                @click="navigateToProduct(prod)"
              >
                <div class="kz-mini-card-media">
                  <img
                    :src="resolveAsset(prod.thumbnail || prod.image)"
                    :alt="localeStore.localize(prod?.name, 'Product')"
                  />
                </div>
                <div class="kz-mini-card-meta">
                  <span class="kz-mini-title">{{
                    localeStore.localize(prod?.name, 'Product')
                  }}</span>
                  <span
                    v-if="typeof prod.brand === 'object' && prod.brand !== null"
                    class="kz-mini-specs"
                  >
                    {{ localeStore.localize(prod.brand.name, '') }}
                  </span>
                  <span class="kz-mini-price">{{ prod.basePrice }} SAR</span>
                </div>
              </div>
            </div>

            <div v-else-if="!isLoadingPreview" class="kz-empty-notice">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'لا توجد منتجات مميزة في هذا القسم حالياً'
                  : 'No featured products found in this section'
              }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Full-viewport dimmed scrim strictly below the white MegaMenu band -->
    <div
      class="kz-mega-menu-scrim-below"
      @mouseenter="scheduleCloseOnScrim"
      @click="emit('close')"
    />
  </div>
</template>

<style scoped>
.kz-mega-menu-overlay {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  z-index: 999;
}

.kz-mega-menu-band {
  width: 100%;
  min-height: 290px;
  background: #ffffff;
  border-top: 1px solid var(--kz-border, #e5e0dc);
  border-bottom: 1px solid var(--kz-border, #e5e0dc);
  box-shadow: 0 12px 28px rgba(18, 17, 16, 0.08);
}

.kz-featured-grid.is-loading-preview {
  opacity: 0.55;
  transition: opacity 0.2s ease;
}

.kz-featured-grid {
  transition: opacity 0.2s ease;
}

.kz-mega-menu-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1.5rem;
  background: #ffffff;
}

.kz-mega-menu-scrim-below {
  flex: 1;
  width: 100%;
  background: rgba(18, 17, 16, 0.28);
}

.kz-mega-menu-grid {
  display: grid;
  grid-template-columns: 280px 360px 1fr;
  min-height: 420px;
  background: #ffffff;
}

.kz-mega-col {
  padding: 1.5rem 1.25rem;
  display: flex;
  flex-direction: column;
}

.kz-mega-col--categories {
  background: #ffffff;
  border-inline-end: 1px solid var(--kz-border, #e5e0dc);
}

.kz-mega-col--subcategories {
  background: #ffffff;
  border-inline-end: 1px solid var(--kz-border, #e5e0dc);
}

.kz-mega-col--featured {
  background: #ffffff;
}

.kz-col-header {
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--kz-color-border-hairline);
}

.kz-col-header--split {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.kz-header-eyebrow {
  font-family: var(--kz-font-sans);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--kz-color-text-muted);
}

.kz-view-all-link {
  background: transparent;
  border: none;
  font-family: var(--kz-font-sans);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--kz-color-gold);
  cursor: pointer;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  flex-shrink: 0;
}

.kz-view-all-link:hover {
  text-decoration: underline;
}

.kz-dept-list {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.kz-dept-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: transparent;
  border: none;
  border-radius: var(--kz-radius-none);
  border-inline-start: 3px solid transparent;
  cursor: pointer;
  text-align: start;
  transition: all 0.2s ease;
  font-family: var(--kz-font-sans);
}

.kz-dept-item:hover,
.kz-dept-item.is-active {
  background: var(--kz-surface-container-low, #f7f5f0);
  border-inline-start-color: var(--kz-color-gold);
}

.kz-dept-number {
  font-family: var(--kz-font-mono);
  font-size: 0.75rem;
  color: var(--kz-color-gold);
  font-weight: 600;
}

.kz-dept-title {
  flex: 1;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--kz-color-text-primary);
}

.kz-dept-arrow {
  color: var(--kz-color-text-muted);
  font-size: 0.875rem;
  transition: transform 0.2s ease;
}

.kz-dept-item:hover .kz-dept-arrow {
  color: var(--kz-color-gold);
  transform: translateX(4px);
}

[dir='rtl'] .kz-dept-item:hover .kz-dept-arrow {
  transform: translateX(-4px);
}

.kz-subcat-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.kz-subcat-card {
  padding: 0.75rem 1rem;
  background: #fbf9f6;
  border: 1px solid var(--kz-color-border-hairline);
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.2s ease;
}

.kz-subcat-card:hover,
.kz-subcat-card.is-hovered {
  border-color: var(--kz-color-gold);
  background: var(--kz-color-surface-white);
}

.kz-subcat-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.kz-subcat-name {
  font-family: var(--kz-font-sans);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--kz-color-text-primary);
}

.kz-subcat-desc {
  font-size: 0.6875rem;
  color: var(--kz-color-text-muted);
}

.kz-subcat-arrow {
  color: var(--kz-color-text-muted);
  font-size: 0.875rem;
}

.kz-subcat-card:hover .kz-subcat-arrow,
.kz-subcat-card.is-hovered .kz-subcat-arrow {
  color: var(--kz-color-gold);
}

.kz-empty-notice {
  padding: 1.5rem;
  text-align: center;
  font-size: 0.8125rem;
  color: var(--kz-color-text-muted);
}

.kz-featured-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
}

.kz-mini-card {
  border: 1px solid var(--kz-color-border-hairline);
  background: var(--kz-color-surface-white);
  padding: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.kz-mini-card:hover {
  border-color: var(--kz-color-gold);
}

.kz-mini-card-media {
  width: 100%;
  height: 90px;
  background: #f8f6f3;
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.kz-mini-card-media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.kz-mini-card:hover .kz-mini-card-media img {
  transform: scale(1.05);
}

.kz-mini-card-meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.kz-mini-title {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--kz-color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.kz-mini-specs {
  font-family: var(--kz-font-mono);
  font-size: 0.625rem;
  color: var(--kz-color-text-muted);
}

.kz-mini-price {
  font-family: var(--kz-font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--kz-color-gold);
  margin-top: 0.25rem;
}
</style>
