<!--
  @view CatalogueView
  @description Unified 7-page catalog discovery shell (/catalogue, /categories/:cat, /categories/:cat/:sub,
  /brands, /brands/:brand, /products, /categories) with Stitch discovery card strips, inline quick
  filters, tri-state Category tree, dynamic category-scoped specs, and custom Featured sorting.
-->

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import { useAuthStore } from '@/stores/authStore'
import ItemsGrid from '@/components/ItemsGrid.vue'
import DiscoveryCardStrip from '@/components/catalog/DiscoveryCardStrip.vue'
import TriStateCategoryTree from '@/components/catalog/TriStateCategoryTree.vue'
import PriceRangeFilter from '@/components/catalog/PriceRangeFilter.vue'
import FiltersDrawer from '@/components/catalog/FiltersDrawer.vue'
import MobileFiltersModal from '@/components/catalog/MobileFiltersModal.vue'
import type { Brand, CatalogSortOption, Category } from '@/types/catalog'

export type CatalogPageMode =
  | 'catalogue'
  | 'category-group'
  | 'category-leaf'
  | 'brands-index'
  | 'brand-detail'
  | 'products'
  | 'categories-all'

const props = defineProps<{
  pageMode?: CatalogPageMode
}>()

const route = useRoute()
const router = useRouter()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()
const authStore = useAuthStore()

const staffAdminLink = computed<{ to: string; label: string } | null>(() => {
  if (!authStore.isStaff) return null
  const isAr = localeStore.currentLocale === 'ar'
  if (
    (resolvedMode.value === 'category-group' || resolvedMode.value === 'category-leaf') &&
    currentCategory.value?._id
  ) {
    return {
      to: `/admin/categories?editCategory=${encodeURIComponent(currentCategory.value._id)}`,
      label: isAr ? 'تعديل القسم في لوحة الإدارة' : 'Edit Category in Admin',
    }
  }
  if (resolvedMode.value === 'brand-detail' && currentBrand.value?._id) {
    return {
      to: `/admin/categories?tab=brands&editBrand=${encodeURIComponent(currentBrand.value._id)}`,
      label: isAr ? 'تعديل الماركة في لوحة الإدارة' : 'Edit Brand in Admin',
    }
  }
  if (resolvedMode.value === 'brands-index') {
    return {
      to: '/admin/categories?tab=brands',
      label: isAr ? 'إدارة الماركات' : 'Manage Brands in Admin',
    }
  }
  if (resolvedMode.value === 'categories-all') {
    return {
      to: '/admin/categories',
      label: isAr ? 'إدارة الأقسام' : 'Manage Categories in Admin',
    }
  }
  return {
    to: '/admin/products',
    label: isAr ? 'إدارة المنتجات' : 'Manage Products in Admin',
  }
})

const isMobile = ref(false)
const openQuickDropdown = ref<'categories' | 'brands' | 'finish' | 'price' | 'sort' | null>(null)
const openTriggerEl = ref<HTMLElement | null>(null)
const toolbarRef = ref<HTMLElement | null>(null)
const lastToolbarScrollLeft = ref(0)
const popoverStyle = ref<{ top: string; left: string }>({ top: '0px', left: '12px' })

const resolvedMode = computed<CatalogPageMode>(() => {
  if (props.pageMode) return props.pageMode
  const metaMode = route.meta?.pageMode as CatalogPageMode | undefined
  if (metaMode) return metaMode
  if (route.params.brandSlug) return 'brand-detail'
  if (route.params.subCategorySlug) return 'category-leaf'
  if (route.params.categorySlug) return 'category-group'
  if (route.path.startsWith('/products')) return 'products'
  if (route.path.startsWith('/brands')) return 'brands-index'
  if (route.path.startsWith('/categories')) return 'categories-all'
  return 'catalogue'
})

const sortOptions: ReadonlyArray<{ value: CatalogSortOption; label: { ar: string; en: string } }> =
  [
    { value: 'featured', label: { ar: 'المميزة', en: 'Featured' } },
    { value: 'newest', label: { ar: 'الأحدث', en: 'Newest Arrivals' } },
    { value: 'price_asc', label: { ar: 'السعر: من الأقل إلى الأعلى', en: 'Price: Low to High' } },
    { value: 'price_desc', label: { ar: 'السعر: من الأعلى إلى الأقل', en: 'Price: High to Low' } },
  ]

const currentSortLabel = computed(() => {
  const found = sortOptions.find((s) => s.value === catalogStore.activeFilters.sort)
  return localeStore.localize(found ? found.label : sortOptions[0].label)
})

const activeCategorySlug = computed(() => {
  return (route.params.subCategorySlug || route.params.categorySlug || '') as string
})

const activeParentSlug = computed(() => {
  return (route.params.categorySlug || '') as string
})

const activeBrandSlug = computed(() => {
  return (route.params.brandSlug || '') as string
})

const parentCategoryDoc = computed<Category | undefined>(() => {
  if (!activeParentSlug.value) return undefined
  return catalogStore.flatCategories.find((c) => c.slug === activeParentSlug.value)
})

const currentCategory = computed<Category | undefined>(() => {
  if (!activeCategorySlug.value) return undefined
  return catalogStore.flatCategories.find((c) => c.slug === activeCategorySlug.value)
})

const resolvedParentForCrumb = computed<Category | undefined>(() => {
  if (!currentCategory.value) return parentCategoryDoc.value
  const p = currentCategory.value.parentCategory
  if (!p) return parentCategoryDoc.value
  const parentId = typeof p === 'object' ? p._id : p
  return catalogStore.flatCategories.find((c) => c._id === parentId) || parentCategoryDoc.value
})

const currentBrand = computed<Brand | undefined>(() => {
  if (!activeBrandSlug.value) return undefined
  return catalogStore.brands.find((b) => b.slug === activeBrandSlug.value)
})

// Page Title across all 7 discovery views
const pageTitle = computed(() => {
  if (route.query.q) {
    return `${localeStore.dict.catalog.searchTitle}: "${route.query.q}"`
  }
  switch (resolvedMode.value) {
    case 'brand-detail':
      return currentBrand.value
        ? localeStore.localize(currentBrand.value.name, '')
        : localeStore.dict.catalog.brandsTitle
    case 'brands-index':
      return localeStore.dict.catalog.brandsTitle
    case 'products':
      return localeStore.dict.catalog.productsTitle
    case 'categories-all':
      return localeStore.dict.catalog.categoriesTitle
    case 'category-group':
    case 'category-leaf':
      return currentCategory.value
        ? localeStore.localize(currentCategory.value.name, '')
        : localeStore.dict.nav.catalogue
    case 'catalogue':
    default:
      return localeStore.dict.nav.catalogue
  }
})

const siteOrigin = typeof window !== 'undefined' ? window.location.origin : ''

function buildAbsoluteUrl(path: string): string {
  return siteOrigin ? `${siteOrigin}${path}` : path
}

const canonicalUrl = computed(() => buildAbsoluteUrl(route.path))

const breadcrumbItems = computed(() => {
  const items: Array<{ '@type': string; position: number; name: string; item: string }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: localeStore.dict.nav.home,
      item: buildAbsoluteUrl('/'),
    },
  ]

  const pushItem = (name: string, path: string) => {
    items.push({
      '@type': 'ListItem',
      position: items.length + 1,
      name,
      item: buildAbsoluteUrl(path),
    })
  }

  if (resolvedMode.value === 'brands-index' || resolvedMode.value === 'brand-detail') {
    pushItem(localeStore.dict.catalog.brandsTitle, '/brands')
    if (resolvedMode.value === 'brand-detail') {
      pushItem(pageTitle.value, route.path)
    }
  } else if (resolvedMode.value === 'products') {
    pushItem(localeStore.dict.catalog.productsTitle, '/products')
  } else if (resolvedMode.value === 'categories-all') {
    pushItem(localeStore.dict.catalog.categoriesTitle, '/categories')
  } else {
    pushItem(localeStore.dict.nav.catalogue, '/catalogue')
    if (resolvedMode.value === 'category-leaf' && resolvedParentForCrumb.value) {
      pushItem(
        localeStore.localize(resolvedParentForCrumb.value.name, resolvedParentForCrumb.value.slug),
        `/categories/${resolvedParentForCrumb.value.slug}`,
      )
    }
    if (currentCategory.value && resolvedMode.value !== 'catalogue') {
      pushItem(pageTitle.value, route.path)
    }
  }

  return items
})

useHead({
  title: computed(() => `${pageTitle.value} | Karizma Middle East`),
  meta: [
    {
      name: 'description',
      content: computed(() =>
        localeStore.currentLocale === 'ar'
          ? `تسوق منتجات الإنارة والكهرباء في متجر كاريزما — ${pageTitle.value}`
          : `Browse lighting and electrical supplies at Karizma Middle East — ${pageTitle.value}`,
      ),
    },
  ],
  link: [
    {
      rel: 'canonical',
      href: canonicalUrl,
    },
  ],
  script: [
    {
      type: 'application/ld+json',
      textContent: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems.value,
        }),
      ),
    },
  ],
})

// Navigation Card Strip (Strictly on #1 /catalogue, #2 /categories/:cat, and #4 /brands)
const cardStripConfig = computed<{
  visible: boolean
  mode: 'category' | 'brand'
  items: ReadonlyArray<Category | Brand>
  parentSlug?: string
}>(() => {
  if (resolvedMode.value === 'catalogue') {
    const topNodes =
      catalogStore.categoriesTree.length > 0
        ? catalogStore.categoriesTree
        : catalogStore.flatCategories.filter((c) => !c.parentCategory)
    return {
      visible: topNodes.length > 0,
      mode: 'category',
      items: topNodes,
    }
  }

  if (resolvedMode.value === 'category-group' && currentCategory.value) {
    const treeNode = catalogStore.categoriesTree.find((d) => d._id === currentCategory.value?._id)
    const subNodes =
      treeNode?.children && treeNode.children.length > 0
        ? treeNode.children
        : catalogStore.flatCategories.filter((c) => {
            const pId =
              typeof c.parentCategory === 'object' && c.parentCategory !== null
                ? c.parentCategory._id
                : c.parentCategory
            return pId === currentCategory.value?._id
          })
    return {
      visible: subNodes.length > 0,
      mode: 'category',
      items: subNodes,
      parentSlug: currentCategory.value.slug,
    }
  }

  if (resolvedMode.value === 'brands-index') {
    const validBrands = catalogStore.brands.filter(
      (b) => typeof b.slug === 'string' && b.slug.trim().length > 0,
    )
    return {
      visible: validBrands.length > 0,
      mode: 'brand',
      items: validBrands,
    }
  }

  return { visible: false, mode: 'category', items: [] }
})

const hideCategoryFilter = computed(() => resolvedMode.value === 'category-leaf')
const hideBrandFilter = computed(() => resolvedMode.value === 'brand-detail')

function checkViewport() {
  if (typeof window !== 'undefined') {
    isMobile.value = window.innerWidth < 768
  }
}

function handleDocumentClick(event: MouseEvent) {
  const target = event.target as Node | null
  if (toolbarRef.value && target && !toolbarRef.value.contains(target)) {
    openQuickDropdown.value = null
    openTriggerEl.value = null
  }
}

function closeOpenDropdown() {
  if (openQuickDropdown.value !== null) {
    openQuickDropdown.value = null
    openTriggerEl.value = null
  }
}

function onToolbarHorizontalScroll(event: Event) {
  const el = event.currentTarget as HTMLElement | null
  if (!el) return
  if (Math.abs(el.scrollLeft - lastToolbarScrollLeft.value) > 4) {
    lastToolbarScrollLeft.value = el.scrollLeft
    closeOpenDropdown()
  }
}

function updatePopoverPosition(
  name: 'categories' | 'brands' | 'finish' | 'price' | 'sort',
  trigger: HTMLElement,
) {
  if (typeof window === 'undefined') return
  const rect = trigger.getBoundingClientRect()
  const estWidth =
    name === 'categories' ? 310 : name === 'price' ? 265 : name === 'sort' ? 210 : 240
  const alignEndEdge = name === 'sort' ? !localeStore.isRtl : localeStore.isRtl
  const rawLeft = alignEndEdge ? rect.right - estWidth : rect.left
  const clampedLeft = Math.max(12, Math.min(rawLeft, window.innerWidth - estWidth - 12))
  popoverStyle.value = {
    top: `${Math.round(rect.bottom + 6)}px`,
    left: `${Math.round(clampedLeft)}px`,
  }
}

function handleViewportSync() {
  const activeName = openQuickDropdown.value
  const trigger = openTriggerEl.value
  if (!activeName || !trigger || typeof window === 'undefined') return
  if (!trigger.isConnected) {
    closeOpenDropdown()
    return
  }
  const rect = trigger.getBoundingClientRect()
  if (rect.bottom < 0 || rect.top > window.innerHeight) {
    closeOpenDropdown()
    return
  }
  updatePopoverPosition(activeName, trigger)
}

onMounted(async () => {
  checkViewport()
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', checkViewport, { passive: true })
    window.addEventListener('resize', handleViewportSync, { passive: true })
    window.addEventListener('scroll', handleViewportSync, { passive: true })
    document.addEventListener('click', handleDocumentClick)
  }

  await Promise.all([
    catalogStore.categoriesTree.length === 0
      ? catalogStore.fetchCategoriesTree()
      : Promise.resolve(),
    catalogStore.flatCategories.length === 0
      ? catalogStore.fetchFlatCategories()
      : Promise.resolve(),
    catalogStore.brands.length === 0 ? catalogStore.fetchBrands() : Promise.resolve(),
  ])

  catalogStore.hydrateFiltersFromQuery(route.query)
  await executeFetch(1, false)
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', checkViewport)
    window.removeEventListener('resize', handleViewportSync)
    window.removeEventListener('scroll', handleViewportSync)
    document.removeEventListener('click', handleDocumentClick)
  }
})

function syncUrlWithFilters() {
  const searchStr = typeof route.query.q === 'string' ? route.query.q : undefined
  const nextQuery = catalogStore.serializeFiltersToQuery(searchStr)
  void router.replace({ query: nextQuery })
}

async function executeFetch(page = 1, syncUrl = true) {
  if (syncUrl) {
    syncUrlWithFilters()
  }

  await catalogStore.fetchProducts({
    page,
    scopeCategory: activeCategorySlug.value || undefined,
    scopeBrand: activeBrandSlug.value || undefined,
    search: typeof route.query.q === 'string' ? route.query.q : undefined,
    includeFacets: true,
  })
}

// Reset query-hydrated filters cleanly when switching base route path
watch(
  [
    () => route.path,
    () => route.params.categorySlug,
    () => route.params.subCategorySlug,
    () => route.params.brandSlug,
    () => route.query.q,
  ],
  () => {
    closeOpenDropdown()
    catalogStore.hydrateFiltersFromQuery(route.query)
    void executeFetch(1, false)
  },
)

function handleOpenFilters() {
  closeOpenDropdown()
  if (isMobile.value) {
    catalogStore.toggleMobileFilterModal(true)
  } else {
    catalogStore.toggleFilterDrawer(true)
  }
}

function toggleDropdown(
  name: 'categories' | 'brands' | 'finish' | 'price' | 'sort',
  event: MouseEvent,
) {
  if (openQuickDropdown.value === name) {
    closeOpenDropdown()
    return
  }

  const trigger = event.currentTarget as HTMLElement | null
  if (trigger) {
    openTriggerEl.value = trigger
    const toolbarScroller = toolbarRef.value?.querySelector(
      '.kz-toolbar-inner',
    ) as HTMLElement | null
    if (toolbarScroller) {
      lastToolbarScrollLeft.value = toolbarScroller.scrollLeft
    }
    updatePopoverPosition(name, trigger)
  } else {
    openTriggerEl.value = null
  }

  openQuickDropdown.value = name
}

function selectSort(value: CatalogSortOption) {
  catalogStore.setFilter('sort', value)
  closeOpenDropdown()
  void executeFetch(1, true)
}

function onQuickCategoryChange(ids: string[]) {
  catalogStore.setFilter('categories', ids)
  void executeFetch(1, true)
}

function toggleQuickBrand(slug: string) {
  const cur = [...catalogStore.activeFilters.brands]
  const idx = cur.indexOf(slug)
  if (idx > -1) cur.splice(idx, 1)
  else cur.push(slug)
  catalogStore.setFilter('brands', cur)
  void executeFetch(1, true)
}

function toggleQuickFinish(val: string) {
  const cur = [...catalogStore.activeFilters.finish]
  const idx = cur.indexOf(val)
  if (idx > -1) cur.splice(idx, 1)
  else cur.push(val)
  catalogStore.setFilter('finish', cur)
  void executeFetch(1, true)
}

function onPricePopoverChange() {
  void executeFetch(1, true)
}

// Chip labels & removal handlers
function resolveCategoryLabel(catIdOrSlug: string): string {
  const cat = catalogStore.flatCategories.find(
    (c) => c._id === catIdOrSlug || c.slug === catIdOrSlug,
  )
  return cat ? localeStore.localize(cat.name, cat.slug) : catIdOrSlug
}

function resolveBrandLabel(brandSlugOrId: string): string {
  const b = catalogStore.brands.find((x) => x.slug === brandSlugOrId || x._id === brandSlugOrId)
  return b ? localeStore.localize(b.name, b.slug) : brandSlugOrId
}

function resolveSpecGroupLabel(code: string): string {
  const grp = catalogStore.stableSpecGroups.find((g) => g.code === code)
  return grp ? localeStore.localize(grp.label, code) : code
}

function resolveSpecSelectionText(
  code: string,
  sel: { values?: string[]; min?: number | null; max?: number | null },
): string {
  const grp = catalogStore.stableSpecGroups.find((g) => g.code === code)
  const rawUnit = grp?.unit
  const unitStr = rawUnit
    ? typeof rawUnit === 'string'
      ? rawUnit.trim()
      : localeStore.localize(rawUnit, '').trim()
    : ''

  if (sel.values && sel.values.length > 0) {
    return sel.values
      .map((val) => {
        const opt = grp?.values.find((v) => v.value === val)
        let base = opt ? localeStore.localize(opt.label, val) : val
        if (grp?.type === 'boolean') {
          const isAr = localeStore.currentLocale === 'ar'
          if (val === 'true' && (!opt?.label?.en || opt.label.en.toLowerCase() === 'true')) {
            base = isAr ? 'نعم' : 'Yes'
          } else if (
            val === 'false' &&
            (!opt?.label?.en || opt.label.en.toLowerCase() === 'false')
          ) {
            base = isAr ? 'لا' : 'No'
          }
        }
        if (
          unitStr &&
          (grp?.type === 'number' || !Number.isNaN(Number(base))) &&
          !base.toLowerCase().includes(unitStr.toLowerCase())
        ) {
          return unitStr === '°' || unitStr === '%' ? `${base}${unitStr}` : `${base} ${unitStr}`
        }
        return base
      })
      .join(', ')
  }

  const rangeText = `${sel.min ?? 0} – ${sel.max ?? '∞'}`
  return unitStr ? `${rangeText} ${unitStr}` : rangeText
}

function removeCategoryChip(id: string) {
  catalogStore.setFilter(
    'categories',
    catalogStore.activeFilters.categories.filter((c) => c !== id),
  )
  void executeFetch(1, true)
}

function removeBrandChip(slug: string) {
  catalogStore.setFilter(
    'brands',
    catalogStore.activeFilters.brands.filter((b) => b !== slug),
  )
  void executeFetch(1, true)
}

function removeFinishChip(fin: string) {
  catalogStore.setFilter(
    'finish',
    catalogStore.activeFilters.finish.filter((f) => f !== fin),
  )
  void executeFetch(1, true)
}

function clearPriceChip() {
  catalogStore.setFilter('minPrice', null)
  catalogStore.setFilter('maxPrice', null)
  void executeFetch(1, true)
}

function removeSpecChip(code: string) {
  catalogStore.setSpecFilter(code, null)
  void executeFetch(1, true)
}

function handleClearAllFilters() {
  catalogStore.resetFilters()
  void executeFetch(1, true)
}

function loadMore() {
  if (catalogStore.currentPage < catalogStore.totalPages) {
    void executeFetch(catalogStore.currentPage + 1, false)
  }
}
</script>

<template>
  <main class="kz-catalogue-view">
    <!-- Breadcrumbs & Title Header (No count suffix per review feedback) -->
    <section class="kz-catalog-header">
      <div class="kz-container">
        <nav class="kz-breadcrumbs" aria-label="Breadcrumb">
          <RouterLink to="/" class="kz-crumb-link">{{ localeStore.dict.nav.home }}</RouterLink>

          <!-- #4 & #5: Brands Hierarchy -->
          <template v-if="resolvedMode === 'brands-index' || resolvedMode === 'brand-detail'">
            <span class="kz-crumb-sep">/</span>
            <RouterLink v-if="resolvedMode === 'brand-detail'" to="/brands" class="kz-crumb-link">
              {{ localeStore.dict.catalog.brandsTitle }}
            </RouterLink>
            <span v-else class="kz-crumb-current">{{ localeStore.dict.catalog.brandsTitle }}</span>

            <template v-if="resolvedMode === 'brand-detail'">
              <span class="kz-crumb-sep">/</span>
              <span class="kz-crumb-current">{{ pageTitle }}</span>
            </template>
          </template>

          <!-- #6: All Products -->
          <template v-else-if="resolvedMode === 'products'">
            <span class="kz-crumb-sep">/</span>
            <span class="kz-crumb-current">{{ localeStore.dict.catalog.productsTitle }}</span>
          </template>

          <!-- #7: All Categories -->
          <template v-else-if="resolvedMode === 'categories-all'">
            <span class="kz-crumb-sep">/</span>
            <span class="kz-crumb-current">{{ localeStore.dict.catalog.categoriesTitle }}</span>
          </template>

          <!-- #1, #2, #3: Catalogue / Parent / Subcategory Hierarchy -->
          <template v-else>
            <span class="kz-crumb-sep">/</span>
            <RouterLink v-if="resolvedMode !== 'catalogue'" to="/catalogue" class="kz-crumb-link">
              {{ localeStore.dict.nav.catalogue }}
            </RouterLink>
            <span v-else class="kz-crumb-current">{{ localeStore.dict.nav.catalogue }}</span>

            <!-- Middle Parent Category crumb on Leaf Subcategory page (#3) -->
            <template v-if="resolvedMode === 'category-leaf' && resolvedParentForCrumb">
              <span class="kz-crumb-sep">/</span>
              <RouterLink :to="`/categories/${resolvedParentForCrumb.slug}`" class="kz-crumb-link">
                {{ localeStore.localize(resolvedParentForCrumb.name, '') }}
              </RouterLink>
            </template>

            <template v-if="currentCategory && resolvedMode !== 'catalogue'">
              <span class="kz-crumb-sep">/</span>
              <span class="kz-crumb-current">{{ pageTitle }}</span>
            </template>
          </template>
        </nav>

        <div class="kz-catalog-title-row">
          <h1 class="kz-catalog-h1">{{ pageTitle }}</h1>
          <RouterLink v-if="staffAdminLink" :to="staffAdminLink.to" class="kz-staff-admin-btn">
            <span aria-hidden="true">✎</span>
            <span>{{ staffAdminLink.label }}</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Navigation Card Strip (#1 /catalogue, #2 /categories/:cat, #4 /brands) -->
    <DiscoveryCardStrip
      v-if="cardStripConfig.visible"
      :mode="cardStripConfig.mode"
      :items="cardStripConfig.items"
      :parent-slug="cardStripConfig.parentSlug"
    />

    <!-- Sticky Filter & Sorting Toolbar (Single horizontally scrollable bar on compact viewports) -->
    <section ref="toolbarRef" class="kz-catalog-toolbar">
      <div class="kz-container kz-toolbar-inner" @scroll="onToolbarHorizontalScroll">
        <!-- Left: Fixed Visible Obsidian All Filters Button + Universal Quick Popovers -->
        <div class="kz-toolbar-left">
          <button type="button" class="kz-all-filters-btn" @click="handleOpenFilters">
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
              <circle cx="8" cy="6" r="2" fill="currentColor" />
              <circle cx="16" cy="12" r="2" fill="currentColor" />
              <circle cx="10" cy="18" r="2" fill="currentColor" />
            </svg>
            <span>{{ localeStore.dict.catalog.allFilters }}</span>
            <span v-if="catalogStore.activeFiltersCount > 0" class="kz-filter-count-badge">
              {{ catalogStore.activeFiltersCount }}
            </span>
          </button>

          <!-- Universal Inline Quick Filter Pills (Scrollable across all viewports) -->
          <div class="kz-quick-filters-strip">
            <!-- Categories Quick Popover -->
            <div
              v-if="!hideCategoryFilter && catalogStore.facets?.categories?.length"
              class="kz-quick-wrap"
            >
              <button
                type="button"
                class="kz-quick-pill"
                :class="{ 'is-active': catalogStore.activeFilters.categories.length > 0 }"
                @click.stop="toggleDropdown('categories', $event)"
              >
                <span>{{ localeStore.dict.catalog.categories }}</span>
                <span v-if="catalogStore.activeFilters.categories.length > 0" class="kz-pill-dot">
                  ({{ catalogStore.activeFilters.categories.length }})
                </span>
                <span class="kz-chevron">▾</span>
              </button>
              <div
                v-if="openQuickDropdown === 'categories'"
                class="kz-quick-popover kz-popover-wide"
                :style="popoverStyle"
                @click.stop
              >
                <TriStateCategoryTree
                  :nodes="catalogStore.facets.categories"
                  :selected-ids="catalogStore.activeFilters.categories"
                  @update:selected-ids="onQuickCategoryChange"
                />
              </div>
            </div>

            <!-- Brand Quick Popover -->
            <div
              v-if="!hideBrandFilter && catalogStore.facets?.brands?.length"
              class="kz-quick-wrap"
            >
              <button
                type="button"
                class="kz-quick-pill"
                :class="{ 'is-active': catalogStore.activeFilters.brands.length > 0 }"
                @click.stop="toggleDropdown('brands', $event)"
              >
                <span>{{ localeStore.dict.catalog.brands }}</span>
                <span v-if="catalogStore.activeFilters.brands.length > 0" class="kz-pill-dot">
                  ({{ catalogStore.activeFilters.brands.length }})
                </span>
                <span class="kz-chevron">▾</span>
              </button>
              <div
                v-if="openQuickDropdown === 'brands'"
                class="kz-quick-popover"
                :style="popoverStyle"
                @click.stop
              >
                <label
                  v-for="b in catalogStore.facets.brands"
                  :key="b._id"
                  class="kz-popover-check"
                >
                  <input
                    type="checkbox"
                    :checked="catalogStore.activeFilters.brands.includes(b.slug) || b.selected"
                    @change="toggleQuickBrand(b.slug)"
                  />
                  <span>{{ localeStore.localize(b.name, '') }}</span>
                  <span class="kz-popover-count">({{ b.count }})</span>
                </label>
              </div>
            </div>

            <!-- Finish Quick Popover -->
            <div v-if="catalogStore.facets?.finishFacet?.values?.length" class="kz-quick-wrap">
              <button
                type="button"
                class="kz-quick-pill"
                :class="{ 'is-active': catalogStore.activeFilters.finish.length > 0 }"
                @click.stop="toggleDropdown('finish', $event)"
              >
                <span>{{ localeStore.dict.catalog.finish }}</span>
                <span v-if="catalogStore.activeFilters.finish.length > 0" class="kz-pill-dot">
                  ({{ catalogStore.activeFilters.finish.length }})
                </span>
                <span class="kz-chevron">▾</span>
              </button>
              <div
                v-if="openQuickDropdown === 'finish'"
                class="kz-quick-popover"
                :style="popoverStyle"
                @click.stop
              >
                <button
                  v-for="opt in catalogStore.facets.finishFacet.values"
                  :key="opt.value"
                  type="button"
                  class="kz-popover-finish-btn"
                  :class="{ 'is-selected': catalogStore.activeFilters.finish.includes(opt.value) }"
                  @click="toggleQuickFinish(opt.value)"
                >
                  <span
                    class="kz-popover-swatch"
                    :style="{ backgroundColor: opt.colorHex || '#e5e0dc' }"
                  />
                  <span>{{ localeStore.localize(opt.label, opt.value) }}</span>
                  <span class="kz-popover-count">({{ opt.count }})</span>
                </button>
              </div>
            </div>

            <!-- Price Quick Popover -->
            <div class="kz-quick-wrap">
              <button
                type="button"
                class="kz-quick-pill"
                :class="{
                  'is-active':
                    catalogStore.activeFilters.minPrice !== null ||
                    catalogStore.activeFilters.maxPrice !== null,
                }"
                @click.stop="toggleDropdown('price', $event)"
              >
                <span>{{ localeStore.dict.catalog.priceRange }}</span>
                <span class="kz-chevron">▾</span>
              </button>
              <div
                v-if="openQuickDropdown === 'price'"
                class="kz-quick-popover kz-price-popover"
                :style="popoverStyle"
                @click.stop
              >
                <PriceRangeFilter
                  :min-bound="catalogStore.facets?.priceBounds?.min"
                  :max-bound="catalogStore.facets?.priceBounds?.max"
                  :compact="true"
                  @change="onPricePopoverChange"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Compact Retail Sort Trigger with Up/Down Arrows -->
        <div class="kz-toolbar-right">
          <div class="kz-sort-dropdown-wrap">
            <button
              id="catalog-sort"
              type="button"
              class="kz-sort-trigger"
              aria-haspopup="listbox"
              :aria-label="localeStore.dict.catalog.sortBy"
              :aria-expanded="openQuickDropdown === 'sort'"
              @click.stop="toggleDropdown('sort', $event)"
            >
              <svg
                class="kz-sort-icon"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="square"
                aria-hidden="true"
              >
                <path d="M7 18V6M7 6L4 9M7 6L10 9" />
                <path d="M17 6V18M17 18L14 15M17 18L20 15" />
              </svg>
              <span>{{ currentSortLabel }}</span>
              <svg
                class="kz-sort-caret"
                viewBox="0 0 24 24"
                width="13"
                height="13"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            <ul
              v-if="openQuickDropdown === 'sort'"
              class="kz-sort-menu"
              role="listbox"
              :style="popoverStyle"
            >
              <li v-for="opt in sortOptions" :key="opt.value">
                <button
                  type="button"
                  role="option"
                  class="kz-sort-option"
                  :aria-selected="catalogStore.activeFilters.sort === opt.value"
                  :class="{ 'is-selected': catalogStore.activeFilters.sort === opt.value }"
                  @click="selectSort(opt.value)"
                >
                  <span>{{ localeStore.localize(opt.label) }}</span>
                  <span v-if="catalogStore.activeFilters.sort === opt.value">✓</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Active Filter Chips Strip -->
    <section v-if="catalogStore.activeFiltersCount > 0" class="kz-active-tags-strip">
      <div class="kz-container kz-tags-inner">
        <span class="kz-tags-label">{{ localeStore.dict.catalog.activeFiltersLabel }}</span>

        <div class="kz-tags-list">
          <span v-for="catId in catalogStore.activeFilters.categories" :key="catId" class="kz-tag">
            {{ resolveCategoryLabel(catId) }}
            <button type="button" @click="removeCategoryChip(catId)">✕</button>
          </span>

          <span
            v-for="brandSlug in catalogStore.activeFilters.brands"
            :key="brandSlug"
            class="kz-tag"
          >
            {{ resolveBrandLabel(brandSlug) }}
            <button type="button" @click="removeBrandChip(brandSlug)">✕</button>
          </span>

          <span v-for="fin in catalogStore.activeFilters.finish" :key="fin" class="kz-tag">
            {{ fin }}
            <button type="button" @click="removeFinishChip(fin)">✕</button>
          </span>

          <span
            v-if="
              catalogStore.activeFilters.minPrice !== null ||
              catalogStore.activeFilters.maxPrice !== null
            "
            class="kz-tag"
          >
            {{ catalogStore.activeFilters.minPrice ?? 0 }} –
            {{ catalogStore.activeFilters.maxPrice ?? '∞' }} SAR
            <button type="button" @click="clearPriceChip">✕</button>
          </span>

          <span v-for="(sel, code) in catalogStore.activeFilters.specs" :key="code" class="kz-tag">
            {{ resolveSpecGroupLabel(String(code)) }}:
            {{ resolveSpecSelectionText(String(code), sel) }}
            <button type="button" @click="removeSpecChip(String(code))">✕</button>
          </span>

          <button type="button" class="kz-clear-all-link" @click="handleClearAllFilters">
            {{ localeStore.dict.catalog.clearFilters }}
          </button>
        </div>
      </div>
    </section>

    <!-- Product Grid Section -->
    <section class="kz-catalog-grid-section">
      <div class="kz-container">
        <ItemsGrid
          :items="catalogStore.products"
          :is-loading="catalogStore.isLoading"
          content-type="product"
        />

        <!-- Pagination / Load More -->
        <div v-if="catalogStore.currentPage < catalogStore.totalPages" class="kz-load-more-row">
          <button type="button" class="kz-load-more-btn" @click="loadMore">
            {{
              localeStore.currentLocale === 'ar' ? 'عرض المزيد من المنتجات' : 'Load More Products'
            }}
          </button>
        </div>
      </div>
    </section>

    <!-- Filter Drawers (Desktop Drawer + Mobile Fullscreen Modal) -->
    <FiltersDrawer
      v-if="catalogStore.isFilterDrawerOpen"
      :hide-category-filter="hideCategoryFilter"
      :hide-brand-filter="hideBrandFilter"
      @close="catalogStore.toggleFilterDrawer(false)"
      @refresh="executeFetch(1, true)"
      @apply="executeFetch(1, true)"
    />

    <MobileFiltersModal
      v-if="catalogStore.isMobileFilterModalOpen"
      :hide-category-filter="hideCategoryFilter"
      :hide-brand-filter="hideBrandFilter"
      @close="catalogStore.toggleMobileFilterModal(false)"
      @refresh="executeFetch(1, true)"
      @apply="executeFetch(1, true)"
    />
  </main>
</template>

<style scoped>
.kz-catalogue-view {
  min-height: 75vh;
  background: var(--kz-canvas-bg, #fcfbf9);
  padding-bottom: 5rem;
}

.kz-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.kz-catalog-header {
  background: var(--kz-surface-white, #ffffff);
  padding: 2.25rem 0 1.75rem;
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
}

.kz-breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  color: var(--kz-text-muted, #8c827a);
  margin-bottom: 0.85rem;
}

.kz-crumb-link {
  color: var(--kz-text-muted, #8c827a);
  text-decoration: none;
  transition: color 0.15s ease;
}

.kz-crumb-link:hover {
  color: var(--kz-gold, #c5a880);
}

.kz-crumb-sep {
  opacity: 0.5;
}

.kz-crumb-current {
  color: var(--kz-obsidian, #121110);
  font-weight: 600;
}

.kz-catalog-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.25rem;
}

.kz-staff-admin-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.9rem;
  background: var(--kz-obsidian, #121110);
  color: var(--kz-gold, #c5a880);
  border: 1px solid var(--kz-obsidian, #121110);
  font-size: 0.78rem;
  font-weight: 700;
  text-decoration: none;
  border-radius: 0px;
  transition: all 0.15s ease;
}

.kz-staff-admin-btn:hover {
  background: var(--kz-gold, #c5a880);
  border-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
}

.kz-catalog-h1 {
  font-family: var(--kz-font-sans, 'Plus Jakarta Sans', 'Tajawal', sans-serif);
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--kz-obsidian, #121110);
  margin: 0;
}

/* Sticky Toolbar */
.kz-catalog-toolbar {
  position: sticky;
  top: 70px;
  z-index: 30;
  background: var(--kz-surface-white, #ffffff);
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  padding: 0.75rem 0;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03);
}

.kz-toolbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  flex-wrap: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  -webkit-overflow-scrolling: touch;
}

.kz-toolbar-inner::-webkit-scrollbar {
  display: none;
}

.kz-toolbar-left {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: nowrap;
  flex-shrink: 0;
}

/* High-contrast visible obsidian button at rest (fixing invisible var bug) */
.kz-all-filters-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.05rem;
  background: var(--kz-obsidian, #121110);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #121110);
  border-radius: 0px;
  font-size: 0.8125rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.kz-all-filters-btn:hover {
  background: var(--kz-gold, #c5a880);
  border-color: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
}

.kz-filter-count-badge {
  font-family: monospace;
  font-size: 0.7rem;
  background: var(--kz-gold, #c5a880);
  color: var(--kz-obsidian, #121110);
  padding: 0.1rem 0.35rem;
  font-weight: 700;
}

/* Universal Quick Filter Strip (Horizontally scrollable across mobile/tablet/desktop) */
.kz-quick-filters-strip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}

.kz-quick-wrap {
  position: relative;
  flex-shrink: 0;
}

.kz-quick-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.58rem 0.85rem;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-obsidian, #121110);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.kz-quick-pill:hover,
.kz-quick-pill.is-active {
  border-color: var(--kz-obsidian, #121110);
  background: var(--kz-surface-stone, #f5f2ed);
}

.kz-pill-dot {
  font-family: monospace;
  font-size: 0.72rem;
  color: var(--kz-gold-hover, #b8986d);
  font-weight: 700;
}

.kz-chevron {
  font-size: 0.75rem;
  opacity: 0.7;
}

.kz-quick-popover {
  position: fixed;
  min-width: 240px;
  max-height: 340px;
  overflow-y: auto;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #121110);
  border-radius: 0px;
  box-shadow: 0 12px 24px rgba(18, 17, 16, 0.12);
  padding: 0.85rem;
  z-index: 90;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.kz-popover-wide {
  min-width: 310px;
}

.kz-popover-check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8125rem;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
}

.kz-popover-check input {
  width: 14px;
  height: 14px;
  accent-color: var(--kz-obsidian, #121110);
}

.kz-popover-count {
  margin-inline-start: auto;
  font-size: 0.72rem;
  color: var(--kz-text-muted, #8c827a);
  font-family: monospace;
}

.kz-popover-finish-btn {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.45rem 0.55rem;
  background: transparent;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  font-size: 0.8rem;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  text-align: start;
}

.kz-popover-finish-btn.is-selected {
  border-color: var(--kz-obsidian, #121110);
  background: var(--kz-surface-stone, #f5f2ed);
  font-weight: 600;
}

.kz-popover-swatch {
  width: 13px;
  height: 13px;
  border: 1px solid rgba(18, 17, 16, 0.25);
  flex-shrink: 0;
}

.kz-price-popover {
  min-width: 265px;
}

/* Custom Polished Sort Dropdown */
.kz-toolbar-right {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.kz-sort-dropdown-wrap {
  position: relative;
}

.kz-sort-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.58rem 0.75rem;
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px;
  background: var(--kz-surface-white, #ffffff);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.15s ease;
}

.kz-sort-icon,
.kz-sort-caret {
  flex-shrink: 0;
  opacity: 0.8;
}

.kz-sort-trigger:hover {
  border-color: var(--kz-obsidian, #121110);
}

.kz-sort-menu {
  position: fixed;
  min-width: 210px;
  list-style: none;
  margin: 0;
  padding: 0.35rem 0;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #121110);
  border-radius: 0px;
  box-shadow: 0 12px 24px rgba(18, 17, 16, 0.12);
  z-index: 90;
}

.kz-sort-option {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 0.9rem;
  background: transparent;
  border: none;
  font-size: 0.8125rem;
  color: var(--kz-obsidian, #121110);
  cursor: pointer;
  text-align: start;
}

.kz-sort-option:hover,
.kz-sort-option.is-selected {
  background: var(--kz-surface-stone, #f5f2ed);
  font-weight: 600;
}

/* Active Tags */
.kz-active-tags-strip {
  padding: 0.75rem 0;
  background: #fbf9f6;
  border-bottom: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
}

.kz-tags-inner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.kz-tags-label {
  font-size: 0.75rem;
  color: var(--kz-text-muted, #8c827a);
  font-weight: 600;
}

.kz-tags-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.kz-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.28rem 0.6rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-gold, #c5a880);
  border-radius: 0px;
  font-size: 0.75rem;
  color: var(--kz-obsidian, #121110);
}

.kz-tag button {
  background: transparent;
  border: none;
  font-size: 0.65rem;
  color: var(--kz-text-muted, #8c827a);
  cursor: pointer;
}

.kz-clear-all-link {
  background: transparent;
  border: none;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--kz-gold-hover, #b8986d);
  cursor: pointer;
  text-decoration: underline;
  margin-inline-start: 0.5rem;
}

/* Product Grid Section */
.kz-catalog-grid-section {
  padding-top: 2rem;
}

.kz-load-more-row {
  margin-top: 3rem;
  display: flex;
  justify-content: center;
}

.kz-load-more-btn {
  padding: 0.875rem 2.5rem;
  background: transparent;
  border: 1px solid var(--kz-obsidian, #121110);
  border-radius: 0px;
  color: var(--kz-obsidian, #121110);
  font-size: 0.8125rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.2s ease;
}

.kz-load-more-btn:hover {
  background: var(--kz-obsidian, #121110);
  color: var(--kz-surface-white, #ffffff);
}
</style>
