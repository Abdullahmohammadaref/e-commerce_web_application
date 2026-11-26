/**
 * @file catalogStore.ts
 * @description Central Pinia store managing products, 2-tier taxonomy tree, dynamic disjunctive facets,
 * URL query-string state sync, anti-jump spec group snapshots, and storefront settings.
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LocationQuery } from 'vue-router'
import type {
  Brand,
  CatalogFacetsResponse,
  CatalogSortOption,
  Category,
  DynamicFacetGroup,
  FilterState,
  Product,
  SearchTypeaheadResult,
  SpecFilterSelection,
  StorefrontSettings,
} from '@/types/catalog'
import { useAuthStore } from './authStore'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const VALID_SORTS: ReadonlyArray<CatalogSortOption> = [
  'featured',
  'newest',
  'price_asc',
  'price_desc',
]

function createDefaultFilters(): FilterState {
  return {
    categories: [],
    brands: [],
    finish: [],
    specs: {},
    cct: [],
    ugrMax: null,
    beamAngle: [],
    cutoutDiameter: [],
    minPrice: null,
    maxPrice: null,
    inStockOnly: false,
    sort: 'featured',
  }
}

export interface FetchProductsOverrides {
  scopeCategory?: string
  category?: string
  scopeBrand?: string
  brand?: string
  search?: string
  isFeatured?: boolean
  includeFacets?: boolean
  page?: number
  limit?: number
}

export const useCatalogStore = defineStore('catalog', () => {
  const authStore = useAuthStore()

  // State
  const products = ref<Product[]>([])
  const totalProducts = ref<number>(0)
  const currentPage = ref<number>(1)
  const totalPages = ref<number>(1)
  const pageSize = ref<number>(24)
  const isLoading = ref<boolean>(false)

  const categoriesTree = ref<Category[]>([])
  const flatCategories = ref<Category[]>([])
  const brands = ref<Brand[]>([])

  const facets = ref<CatalogFacetsResponse | null>(null)
  // Snapshot of visible Tier 2 spec groups: changes ONLY when URL scope or Category ticks change
  const stableSpecGroups = ref<DynamicFacetGroup[]>([])
  let lastSpecStructureKey = ''
  const categoryFeaturedCache = ref<Record<string, Product[]>>({})

  const storefrontSettings = ref<StorefrontSettings | null>(null)
  const isPreviewMode = ref<boolean>(false)

  // UI state for search and filter drawers
  const isFilterDrawerOpen = ref<boolean>(false)
  const isMobileFilterModalOpen = ref<boolean>(false)
  const isSearchModalOpen = ref<boolean>(false)

  const searchQuery = ref<string>('')
  const searchResults = ref<SearchTypeaheadResult>({
    products: [],
    categories: [],
    totalMatches: 0,
  })

  const activeFilters = ref<FilterState>(createDefaultFilters())

  // Computed active filter counter
  const activeFiltersCount = computed<number>(() => {
    let count = 0
    count += activeFilters.value.categories.length
    count += activeFilters.value.brands.length
    count += activeFilters.value.finish.length
    count += activeFilters.value.cct.length
    if (activeFilters.value.ugrMax !== null) count += 1
    count += activeFilters.value.beamAngle.length
    count += activeFilters.value.cutoutDiameter.length

    for (const sel of Object.values(activeFilters.value.specs)) {
      if (sel.values && sel.values.length > 0) count += sel.values.length
      if (
        (sel.min !== undefined && sel.min !== null) ||
        (sel.max !== undefined && sel.max !== null)
      ) {
        count += 1
      }
    }

    if (activeFilters.value.minPrice !== null || activeFilters.value.maxPrice !== null) count += 1
    return count
  })

  // Actions
  async function fetchCategoriesTree(): Promise<Category[]> {
    try {
      const res = await fetch(`${API_BASE}/api/categories/tree`)
      if (res.ok) {
        const data = await res.json()
        categoriesTree.value = data
        return data
      }
    } catch (err) {
      console.error('Failed to fetch categories tree', err)
    }
    return []
  }

  async function fetchFlatCategories(): Promise<Category[]> {
    try {
      const res = await fetch(`${API_BASE}/api/categories`)
      if (res.ok) {
        const data = await res.json()
        flatCategories.value = data
        return data
      }
    } catch (err) {
      console.error('Failed to fetch flat categories', err)
    }
    return []
  }

  async function fetchBrands(): Promise<Brand[]> {
    try {
      const res = await fetch(`${API_BASE}/api/brands`)
      if (res.ok) {
        const data = await res.json()
        brands.value = data
        return data
      }
    } catch (err) {
      console.error('Failed to fetch brands', err)
    }
    return []
  }

  async function fetchStorefrontSettings(preview = false): Promise<StorefrontSettings | null> {
    try {
      const headers: Record<string, string> = {}
      if (preview && authStore.token) {
        headers['Authorization'] = `Bearer ${authStore.token}`
      }

      const url = preview
        ? `${API_BASE}/api/settings/storefront?preview=true`
        : `${API_BASE}/api/settings/storefront`

      const res = await fetch(url, { headers })
      if (res.ok) {
        const data = await res.json()
        storefrontSettings.value = data
        isPreviewMode.value = !!data.isPreview
        return data
      }
    } catch (err) {
      console.error('Failed to fetch storefront settings', err)
    }
    return null
  }

  async function fetchProducts(overrideParams: FetchProductsOverrides = {}): Promise<void> {
    isLoading.value = true
    try {
      const params = new URLSearchParams()

      if (activeFilters.value.categories.length > 0) {
        params.append('cat', activeFilters.value.categories.join(','))
      }
      if (activeFilters.value.brands.length > 0) {
        params.append('brand', activeFilters.value.brands.join(','))
      }
      if (activeFilters.value.finish.length > 0) {
        params.append('finish', activeFilters.value.finish.join(','))
      }

      // Dynamic spec selections
      for (const [code, sel] of Object.entries(activeFilters.value.specs)) {
        if (sel.values && sel.values.length > 0) {
          params.append(`spec_${code}`, sel.values.join(','))
        }
        if (sel.min !== undefined && sel.min !== null) {
          params.append(`spec_${code}_min`, String(sel.min))
        }
        if (sel.max !== undefined && sel.max !== null) {
          params.append(`spec_${code}_max`, String(sel.max))
        }
      }

      // Legacy arrays if set directly
      if (activeFilters.value.cct.length > 0) {
        params.append('cct', activeFilters.value.cct.join(','))
      }
      if (activeFilters.value.ugrMax !== null) {
        params.append('ugrMax', String(activeFilters.value.ugrMax))
      }
      if (activeFilters.value.beamAngle.length > 0) {
        params.append('beamAngle', activeFilters.value.beamAngle.join(','))
      }
      if (activeFilters.value.cutoutDiameter.length > 0) {
        params.append('cutout', activeFilters.value.cutoutDiameter.join(','))
      }

      if (activeFilters.value.minPrice !== null) {
        params.append('minPrice', String(activeFilters.value.minPrice))
      }
      if (activeFilters.value.maxPrice !== null) {
        params.append('maxPrice', String(activeFilters.value.maxPrice))
      }
      if (activeFilters.value.sort) {
        params.append('sort', activeFilters.value.sort)
      }

      const targetPage = overrideParams.page || currentPage.value
      params.append('page', String(targetPage))
      params.append('limit', String(overrideParams.limit || pageSize.value))

      // Merge fixed route-scope context
      Object.entries(overrideParams).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          params.set(k, String(v))
        }
      })

      const res = await fetch(`${API_BASE}/api/products?${params.toString()}`)
      if (res.ok) {
        const data = await res.json()
        const fetchedList: Product[] = data.products || []
        if (targetPage > 1) {
          products.value = [...products.value, ...fetchedList]
        } else {
          products.value = fetchedList
        }
        totalProducts.value = data.total || 0
        currentPage.value = data.page || 1
        totalPages.value = data.totalPages || 1

        if (data.facets) {
          const nextFacets = data.facets as CatalogFacetsResponse
          facets.value = nextFacets

          // Anti-jump spec rule: only allow the set of spec groups to change
          // when route scope or Category ticks change; never when Brand/Price clicks arrive
          const structureKey = [
            overrideParams.scopeCategory || overrideParams.category || '',
            overrideParams.scopeBrand || '',
            [...activeFilters.value.categories].sort().join(','),
          ].join('|')

          if (structureKey !== lastSpecStructureKey || stableSpecGroups.value.length === 0) {
            lastSpecStructureKey = structureKey
            stableSpecGroups.value = nextFacets.specGroups || []
          } else {
            const freshByCode = new Map((nextFacets.specGroups || []).map((g) => [g.code, g]))
            stableSpecGroups.value = stableSpecGroups.value.map((prevGroup) => {
              const updated = freshByCode.get(prevGroup.code)
              if (updated) return updated
              return {
                ...prevGroup,
                values: prevGroup.values.filter((v) => v.selected),
              }
            })
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch products', err)
    } finally {
      isLoading.value = false
    }
  }

  async function searchTypeahead(query: string): Promise<SearchTypeaheadResult> {
    const q = query.trim()
    if (!q) {
      searchResults.value = { products: [], categories: [], totalMatches: 0 }
      return searchResults.value
    }
    try {
      const res = await fetch(`${API_BASE}/api/products/search?q=${encodeURIComponent(q)}`)
      if (res.ok) {
        const data = await res.json()
        searchResults.value = data
        return data
      }
    } catch (err) {
      console.error('Failed to execute search typeahead', err)
    }
    return searchResults.value
  }

  async function fetchFeaturedByCategory(categoryIdOrSlug: string, limit = 4): Promise<Product[]> {
    const key = `${categoryIdOrSlug}:${limit}`
    if (categoryFeaturedCache.value[key]) {
      return categoryFeaturedCache.value[key]
    }
    try {
      const res = await fetch(
        `${API_BASE}/api/products?category=${encodeURIComponent(categoryIdOrSlug)}&sort=featured&limit=${limit}`,
      )
      if (res.ok) {
        const data = await res.json()
        const list: Product[] = Array.isArray(data.products) ? data.products : []
        categoryFeaturedCache.value = {
          ...categoryFeaturedCache.value,
          [key]: list,
        }
        return list
      }
    } catch (err) {
      console.error('Failed to fetch featured category preview', err)
    }
    return []
  }

  function setFilter<K extends keyof FilterState>(key: K, value: FilterState[K]) {
    activeFilters.value[key] = value
    currentPage.value = 1
  }

  function setSpecFilter(code: string, selection: SpecFilterSelection | null) {
    const nextSpecs = { ...activeFilters.value.specs }
    if (
      !selection ||
      ((!selection.values || selection.values.length === 0) &&
        (selection.min === undefined || selection.min === null) &&
        (selection.max === undefined || selection.max === null))
    ) {
      delete nextSpecs[code]
    } else {
      nextSpecs[code] = selection
    }
    activeFilters.value.specs = nextSpecs
    currentPage.value = 1
  }

  function resetFilters(preserveSort = true) {
    const currentSort = activeFilters.value.sort
    activeFilters.value = createDefaultFilters()
    if (preserveSort) {
      activeFilters.value.sort = currentSort
    }
    lastSpecStructureKey = ''
    stableSpecGroups.value = []
    currentPage.value = 1
  }

  function hydrateFiltersFromQuery(query: LocationQuery) {
    const next = createDefaultFilters()

    const splitParam = (val: unknown): string[] => {
      if (!val) return []
      const str = Array.isArray(val) ? val.join(',') : String(val)
      return str
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    }

    next.categories = splitParam(query.cat)
    next.brands = splitParam(query.brand)
    next.finish = splitParam(query.finish)

    if (query.minPrice !== undefined && query.minPrice !== '') {
      const n = Number(query.minPrice)
      if (!Number.isNaN(n)) next.minPrice = n
    }
    if (query.maxPrice !== undefined && query.maxPrice !== '') {
      const n = Number(query.maxPrice)
      if (!Number.isNaN(n)) next.maxPrice = n
    }

    const sortParam = String(query.sort || 'featured') as CatalogSortOption
    next.sort = VALID_SORTS.includes(sortParam) ? sortParam : 'featured'

    for (const [key, raw] of Object.entries(query)) {
      if (!key.startsWith('spec_') || raw === undefined || raw === null || raw === '') continue
      if (key.endsWith('_min')) {
        const code = key.slice(5, -4)
        const n = Number(raw)
        if (!Number.isNaN(n)) {
          next.specs[code] = { ...next.specs[code], min: n }
        }
      } else if (key.endsWith('_max')) {
        const code = key.slice(5, -4)
        const n = Number(raw)
        if (!Number.isNaN(n)) {
          next.specs[code] = { ...next.specs[code], max: n }
        }
      } else {
        const code = key.slice(5)
        const vals = splitParam(raw)
        if (vals.length > 0) {
          next.specs[code] = { ...next.specs[code], values: vals }
        }
      }
    }

    activeFilters.value = next
    lastSpecStructureKey = ''
    currentPage.value = 1
  }

  function serializeFiltersToQuery(existingSearchQ?: string): Record<string, string> {
    const q: Record<string, string> = {}
    if (existingSearchQ) q.q = existingSearchQ

    if (activeFilters.value.categories.length > 0) {
      q.cat = activeFilters.value.categories.join(',')
    }
    if (activeFilters.value.brands.length > 0) {
      q.brand = activeFilters.value.brands.join(',')
    }
    if (activeFilters.value.finish.length > 0) {
      q.finish = activeFilters.value.finish.join(',')
    }
    for (const [code, sel] of Object.entries(activeFilters.value.specs)) {
      if (sel.values && sel.values.length > 0) {
        q[`spec_${code}`] = sel.values.join(',')
      }
      if (sel.min !== undefined && sel.min !== null) {
        q[`spec_${code}_min`] = String(sel.min)
      }
      if (sel.max !== undefined && sel.max !== null) {
        q[`spec_${code}_max`] = String(sel.max)
      }
    }
    if (activeFilters.value.minPrice !== null) q.minPrice = String(activeFilters.value.minPrice)
    if (activeFilters.value.maxPrice !== null) q.maxPrice = String(activeFilters.value.maxPrice)
    if (activeFilters.value.sort && activeFilters.value.sort !== 'featured') {
      q.sort = activeFilters.value.sort
    }
    return q
  }

  function toggleFilterDrawer(open?: boolean) {
    isFilterDrawerOpen.value = open !== undefined ? open : !isFilterDrawerOpen.value
  }

  function toggleMobileFilterModal(open?: boolean) {
    isMobileFilterModalOpen.value = open !== undefined ? open : !isMobileFilterModalOpen.value
  }

  function toggleSearchModal(open?: boolean) {
    isSearchModalOpen.value = open !== undefined ? open : !isSearchModalOpen.value
    if (!isSearchModalOpen.value) {
      searchQuery.value = ''
      searchResults.value = { products: [], categories: [], totalMatches: 0 }
    }
  }

  return {
    // State
    products,
    totalProducts,
    currentPage,
    totalPages,
    pageSize,
    isLoading,
    categoriesTree,
    flatCategories,
    brands,
    facets,
    stableSpecGroups,
    storefrontSettings,
    isPreviewMode,
    isFilterDrawerOpen,
    isMobileFilterModalOpen,
    isSearchModalOpen,
    searchQuery,
    searchResults,
    activeFilters,
    activeFiltersCount,

    // Actions
    fetchCategoriesTree,
    fetchFlatCategories,
    fetchBrands,
    fetchStorefrontSettings,
    fetchProducts,
    fetchFeaturedByCategory,
    searchTypeahead,
    setFilter,
    setSpecFilter,
    resetFilters,
    hydrateFiltersFromQuery,
    serializeFiltersToQuery,
    toggleFilterDrawer,
    toggleMobileFilterModal,
    toggleSearchModal,
  }
})
