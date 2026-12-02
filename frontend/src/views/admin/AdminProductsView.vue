<!--
  @view AdminProductsView
  @description Staff catalog and inventory dashboard.
  Provides dynamic warehouse stock telemetry, category filtering,
  quick price/stock inline editor, CSV export, and product lifecycle control.
-->

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import AdminSelect from '@/components/admin/AdminSelect.vue'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/localeStore'
import { useConfirmStore } from '@/stores/confirmStore'
import { useToastStore } from '@/stores/toastStore'
import type { Brand, Product, Category, Variant, Warehouse } from '@/types/catalog'

const router = useRouter()
const authStore = useAuthStore()
const localeStore = useLocaleStore()
const confirmStore = useConfirmStore()
const toastStore = useToastStore()

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

useHead({
  title: computed(() =>
    localeStore.currentLocale === 'ar'
      ? 'إدارة المنتجات والمخزون | لوحة إدارة كاريزما'
      : 'Products & Inventory | Karizma ME Admin',
  ),
})

// State
const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const brands = ref<Brand[]>([])
const warehouses = ref<Warehouse[]>([])
const isLoading = ref<boolean>(false)
const searchQuery = ref<string>('')
const selectedCategory = ref<string>('all')
const selectedBrand = ref<string>('all')
const selectedStockFilter = ref<string>('all')
const selectedStatusFilter = ref<string>('all')
const selectedFeaturedFilter = ref<string>('all')
const sortBy = ref<string>('featured')
const currentPage = ref<number>(1)
const totalPages = ref<number>(1)
const totalCount = ref<number>(0)
const pageSize = ref<number>(20)

const hasActiveFilters = computed(
  () =>
    searchQuery.value.trim() !== '' ||
    selectedCategory.value !== 'all' ||
    selectedBrand.value !== 'all' ||
    selectedStockFilter.value !== 'all' ||
    selectedStatusFilter.value !== 'all' ||
    selectedFeaturedFilter.value !== 'all',
)

// Quick edit modal state
const isQuickEditOpen = ref<boolean>(false)
const editingProduct = ref<Product | null>(null)
const quickBasePrice = ref<number>(0)
const quickVariants = ref<Variant[]>([])
const isSavingQuickEdit = ref<boolean>(false)

// Stats
const stats = computed(() => {
  let totalStock = 0
  let lowStockCount = 0
  let outOfStockCount = 0

  products.value.forEach((p) => {
    const stock = p.stock ?? 0
    totalStock += stock
    if (stock === 0) {
      outOfStockCount++
    } else if (stock < 10) {
      lowStockCount++
    }
  })

  return {
    totalSkus: totalCount.value,
    totalStock,
    lowStockCount,
    outOfStockCount,
  }
})

// Fetch products from API
async function loadProducts(page = 1) {
  isLoading.value = true
  try {
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('limit', String(pageSize.value))

    if (searchQuery.value.trim()) {
      params.set('search', searchQuery.value.trim())
    }
    if (selectedCategory.value !== 'all') {
      params.set('category', selectedCategory.value)
    }
    if (selectedBrand.value !== 'all') {
      params.set('brand', selectedBrand.value)
    }
    if (selectedStockFilter.value !== 'all') {
      params.set('stockState', selectedStockFilter.value)
    }
    if (selectedStatusFilter.value !== 'all') {
      params.set('status', selectedStatusFilter.value)
    }
    if (selectedFeaturedFilter.value === 'featured') {
      params.set('isFeatured', 'true')
    }
    if (sortBy.value && sortBy.value !== 'featured') {
      params.set('sort', sortBy.value)
    }

    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`, {
      headers: authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {},
    })
    if (res.ok) {
      const data = await res.json()
      products.value = data.products || []
      totalCount.value = data.total || 0
      currentPage.value = data.page || 1
      totalPages.value = data.totalPages || 1
    }
  } catch (err) {
    console.error('Failed to load admin products', err)
  } finally {
    isLoading.value = false
  }
}

// Fetch categories & brands for filtering
async function loadCategories() {
  try {
    const [catRes, brandRes] = await Promise.all([
      fetch(`${API_BASE}/api/categories`),
      fetch(`${API_BASE}/api/brands`),
    ])
    if (catRes.ok) {
      categories.value = await catRes.json()
    }
    if (brandRes.ok) {
      brands.value = await brandRes.json()
    }
  } catch (err) {
    console.error('Failed to load filter options', err)
  }
}

type SortableColumn = 'name' | 'stock' | 'price' | 'status'

function toggleColumnSort(column: SortableColumn) {
  const ascKey = `${column}_asc`
  const descKey = `${column}_desc`
  if (sortBy.value === ascKey) {
    sortBy.value = descKey
  } else if (sortBy.value === descKey) {
    sortBy.value = ascKey
  } else {
    sortBy.value = column === 'stock' ? descKey : ascKey
  }
  loadProducts(1)
}

function getSortDirection(column: SortableColumn): 'asc' | 'desc' | null {
  if (sortBy.value === `${column}_asc`) return 'asc'
  if (sortBy.value === `${column}_desc`) return 'desc'
  return null
}

// Fetch active warehouses from Business Settings
async function loadWarehouses() {
  try {
    const res = await fetch(`${API_BASE}/api/settings/warehouses?activeOnly=true`, {
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })
    if (res.ok) {
      const data = await res.json()
      warehouses.value = Array.isArray(data) ? data : []
    }
  } catch (err) {
    console.error('Failed to load warehouses', err)
  }
}

function getVariantWarehouseQty(v: Variant, wh: Warehouse): number {
  if (!Array.isArray(v.warehouseStock)) return 0
  const entry = v.warehouseStock.find((ws) => ws.warehouseId === wh._id || ws.code === wh.code)
  return entry ? Number(entry.quantity || 0) : 0
}

function setVariantWarehouseQty(v: Variant, wh: Warehouse, val: number) {
  if (!Array.isArray(v.warehouseStock)) {
    v.warehouseStock = warehouses.value.map((w) => ({
      warehouseId: w._id,
      code: w.code,
      quantity: getVariantWarehouseQty(v, w),
    }))
  }
  const qty = Math.max(0, Number(val) || 0)
  const existing = v.warehouseStock.find((ws) => ws.warehouseId === wh._id || ws.code === wh.code)
  if (existing) {
    existing.quantity = qty
  } else {
    v.warehouseStock.push({ warehouseId: wh._id, code: wh.code, quantity: qty })
  }
}

function onQuickWarehouseStockInput(v: Variant, wh: Warehouse, event: Event) {
  const target = event.target as HTMLInputElement | null
  setVariantWarehouseQty(v, wh, Number(target?.value ?? 0))
}

// Open quick edit modal
function openQuickEdit(prod: Product) {
  editingProduct.value = prod
  quickBasePrice.value = prod.basePrice
  const cloned: Variant[] = JSON.parse(JSON.stringify(prod.variants || []))
  quickVariants.value = cloned.map((v) => ({
    ...v,
    warehouseStock: warehouses.value.map((w) => ({
      warehouseId: w._id,
      code: w.code,
      quantity: getVariantWarehouseQty(v, w),
    })),
  }))
  isQuickEditOpen.value = true
}

function closeQuickEdit() {
  isQuickEditOpen.value = false
  editingProduct.value = null
}

// Save quick edit
async function saveQuickEdit() {
  if (!editingProduct.value) return
  isSavingQuickEdit.value = true
  try {
    const res = await fetch(`${API_BASE}/api/products/${editingProduct.value._id}/quick-edit`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify({
        basePrice: quickBasePrice.value,
        variants: quickVariants.value,
      }),
    })

    if (res.ok) {
      const updated = await res.json()
      const idx = products.value.findIndex((p) => p._id === updated._id)
      if (idx !== -1) {
        products.value[idx] = updated
      }
      closeQuickEdit()
    } else {
      const err = await res.json()
      alert(err.message || 'Failed to save changes')
    }
  } catch (err) {
    console.error('Error saving quick edit', err)
    alert('An unexpected error occurred while saving.')
  } finally {
    isSavingQuickEdit.value = false
  }
}

// Navigate to edit page when clicking a row (ignoring buttons/links inside)
function onProductRowClick(prod: Product, event: MouseEvent) {
  const target = event.target as HTMLElement | null
  if (target?.closest('button, a, input, select, textarea, label')) return
  router.push(`/admin/products/${prod._id}`)
}

// Delete product
async function handleDelete(prod: Product) {
  const isAr = localeStore.currentLocale === 'ar'
  const name =
    typeof prod.name === 'object'
      ? isAr
        ? prod.name.ar || prod.name.en
        : prod.name.en || prod.name.ar
      : prod.name
  const confirmed = await confirmStore.confirm({
    title: isAr ? 'حذف المنتج' : 'Delete Product',
    message: isAr
      ? `هل أنت متأكد من حذف المنتج "${name}"؟ لا يمكن التراجع عن هذا الإجراء.`
      : `Are you sure you want to delete product "${name}"? This action cannot be undone.`,
    confirmLabel: isAr ? 'نعم، احذف' : 'Delete',
    cancelLabel: isAr ? 'إلغاء' : 'Cancel',
    tone: 'danger',
  })
  if (!confirmed) return

  try {
    const res = await fetch(`${API_BASE}/api/products/${prod._id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })

    if (res.ok) {
      products.value = products.value.filter((p) => p._id !== prod._id)
      totalCount.value--
      toastStore.showToast({
        type: 'info',
        title: isAr ? 'تم حذف المنتج' : 'Product Deleted',
        subtitle: name,
      })
    } else {
      const err = await res.json()
      toastStore.showToast({
        type: 'error',
        title: err.message || (isAr ? 'فشل حذف المنتج' : 'Failed to delete product'),
      })
    }
  } catch (err) {
    console.error('Failed to delete product', err)
  }
}

// Export CSV
function exportCSV() {
  if (products.value.length === 0) {
    alert('No products available to export.')
    return
  }

  const whHeaders = warehouses.value.map(
    (w) => `${(w.name?.en || w.code).replace(/[^a-zA-Z0-9]+/g, '_')}_Stock`,
  )
  const headers = [
    'ID',
    'Name_EN',
    'Name_AR',
    'Base_Price_SAR',
    'Total_Stock',
    ...whHeaders,
    'Status',
  ]
  const rows = products.value.map((p) => {
    const nameEn = typeof p.name === 'object' ? p.name.en : p.name
    const nameAr = typeof p.name === 'object' ? p.name.ar : p.name
    const whTotals = warehouses.value.map((w) => getProductWarehouseStock(p, w))

    return [
      p._id,
      `"${nameEn.replace(/"/g, '""')}"`,
      `"${nameAr.replace(/"/g, '""')}"`,
      p.basePrice,
      p.stock ?? 0,
      ...whTotals,
      p.status || 'active',
    ].join(',')
  })

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n')
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `karizma_products_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Helpers
function getProductName(p: Product): string {
  if (typeof p.name === 'object' && p.name !== null) {
    return localeStore.currentLocale === 'ar' ? p.name.ar || p.name.en : p.name.en || p.name.ar
  }
  return String(p.name || '')
}

function getCategoryName(p: Product): string {
  if (!p.category) return 'Uncategorized'
  const cat = p.category as Category
  if (typeof cat.name === 'object' && cat.name !== null) {
    return localeStore.currentLocale === 'ar'
      ? cat.name.ar || cat.name.en
      : cat.name.en || cat.name.ar
  }
  return String(cat.name || 'General')
}

function getBrandName(p: Product): string {
  if (!p.brand) return 'Karizma'
  const b = p.brand as any
  if (typeof b.name === 'object' && b.name !== null) {
    return localeStore.currentLocale === 'ar' ? b.name.ar || b.name.en : b.name.en || b.name.ar
  }
  return String(b.name || 'Karizma')
}

function getCategoryTier(p: Product): string {
  if (!p.category || typeof p.category !== 'object') return 'Product'
  const tier = (p.category as Category).tier
  if (tier === 'category') return 'Category'
  if (tier === 'subcategory') return 'Subcategory'
  return tier || 'Product'
}

function getProductWarehouseStock(p: Product, wh: Warehouse): number {
  if (!p.variants || p.variants.length === 0) return 0
  return p.variants.reduce((acc, v) => acc + getVariantWarehouseQty(v, wh), 0)
}

function formatVariantSummary(v: Variant): string {
  if (v.variantSpecs && typeof v.variantSpecs === 'object') {
    const vals = Object.values(v.variantSpecs)
      .map((x) => (x === null || x === undefined ? '' : String(x).trim()))
      .filter(Boolean)
    if (vals.length > 0) return vals.join(' • ')
  }
  return [v.finish, v.cct, v.beamAngle].filter(Boolean).join(' • ')
}

function resetFiltersAndLoad() {
  searchQuery.value = ''
  selectedCategory.value = 'all'
  selectedBrand.value = 'all'
  selectedStockFilter.value = 'all'
  selectedStatusFilter.value = 'all'
  selectedFeaturedFilter.value = 'all'
  loadProducts(1)
}

onMounted(() => {
  loadProducts()
  loadCategories()
  loadWarehouses()
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[
      { label: localeStore.currentLocale === 'ar' ? 'الكتالوج' : 'Catalog' },
      {
        label: localeStore.currentLocale === 'ar' ? 'المنتجات' : 'Products',
      },
    ]"
    active-nav="products"
  >
    <div class="products-dashboard">
      <!-- Title Bar -->
      <div class="dash-title-bar">
        <div class="title-details">
          <h1 class="dash-title">
            {{
              localeStore.currentLocale === 'ar' ? 'المنتجات وجرد المخزون' : 'Products & Inventory'
            }}
          </h1>
        </div>

        <div class="action-buttons">
          <button class="btn-secondary" @click="exportCSV">
            <span class="material-symbols-outlined icon-sm">download</span>
            <span>{{ localeStore.currentLocale === 'ar' ? 'تصدير CSV' : 'Export CSV' }}</span>
          </button>

          <RouterLink to="/admin/products/new" class="btn-primary">
            <span class="material-symbols-outlined icon-sm">add</span>
            <span>
              {{ localeStore.currentLocale === 'ar' ? 'إضافة منتج جديد +' : 'Add Product' }}
            </span>
          </RouterLink>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">
              {{ localeStore.currentLocale === 'ar' ? 'إجمالي المنتجات' : 'Total Products' }}
            </span>
            <span class="material-symbols-outlined stat-icon">category</span>
          </div>
          <div class="stat-body">
            <div class="stat-main">
              <span class="stat-num">{{ stats.totalSkus }}</span>
              <span class="stat-unit">
                {{ localeStore.currentLocale === 'ar' ? 'منتج' : 'Products' }}
              </span>
            </div>
            <div class="stat-sub">
              <span class="material-symbols-outlined icon-xs text-gold">apps</span>
              <span>
                {{ localeStore.currentLocale === 'ar' ? 'كافة الأقسام' : 'Across all categories' }}
              </span>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">
              {{
                localeStore.currentLocale === 'ar' ? 'إجمالي المخزون الفعلي' : 'Total Stock on Hand'
              }}
            </span>
            <span class="material-symbols-outlined stat-icon">inventory_2</span>
          </div>
          <div class="stat-body">
            <div class="stat-main">
              <span class="stat-num">{{ stats.totalStock }}</span>
              <span class="stat-unit">
                {{ localeStore.currentLocale === 'ar' ? 'قطعة' : 'Units' }}
              </span>
            </div>
            <div class="stat-sub badge-emerald">
              <span class="material-symbols-outlined icon-xs">warehouse</span>
              <span>
                {{
                  warehouses.length > 0
                    ? localeStore.currentLocale === 'ar'
                      ? `${warehouses.length} مستودعات نشطة`
                      : `${warehouses.length} Active Warehouses`
                    : localeStore.currentLocale === 'ar'
                      ? 'لا توجد مستودعات بعد'
                      : 'No warehouses yet'
                }}
              </span>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">
              {{
                localeStore.currentLocale === 'ar' ? 'مخزون منخفض / حرج' : 'Low / Critical Stock'
              }}
            </span>
            <span class="material-symbols-outlined stat-icon text-amber">warning</span>
          </div>
          <div class="stat-body">
            <div class="stat-main">
              <span class="stat-num">{{ stats.lowStockCount }}</span>
              <span class="stat-unit">
                {{ localeStore.currentLocale === 'ar' ? 'وحدة' : 'SKUs' }}
              </span>
            </div>
            <div class="stat-sub badge-amber">
              <span class="material-symbols-outlined icon-xs">priority_high</span>
              <span>
                {{ localeStore.currentLocale === 'ar' ? 'أقل من 10 قطع' : 'Below 10 units' }}
              </span>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">
              {{
                localeStore.currentLocale === 'ar' ? 'وحدات نفدت من المخزون' : 'Stockout Warnings'
              }}
            </span>
            <span class="material-symbols-outlined stat-icon text-red">report_problem</span>
          </div>
          <div class="stat-body">
            <div class="stat-main">
              <span class="stat-num">{{ stats.outOfStockCount }}</span>
              <span class="stat-unit">
                {{ localeStore.currentLocale === 'ar' ? 'نافد' : 'Out of Stock' }}
              </span>
            </div>
            <div class="stat-sub badge-red">
              <span class="material-symbols-outlined icon-xs">cancel</span>
              <span>
                {{
                  localeStore.currentLocale === 'ar'
                    ? 'تحتاج توريد عاجل'
                    : 'Immediate restock needed'
                }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Filter Toolbar -->
      <div class="filter-toolbar">
        <div class="filters-left">
          <div class="search-box">
            <span class="material-symbols-outlined search-icon">search</span>
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="
                localeStore.currentLocale === 'ar'
                  ? 'بحث بالاسم أو رمز SKU...'
                  : 'Search by SKU or product name...'
              "
              @input="loadProducts(1)"
            />
          </div>

          <AdminSelect
            :model-value="selectedCategory"
            size="toolbar"
            style="flex: 0 1 190px; min-width: 155px"
            :options="[
              {
                value: 'all',
                label: localeStore.currentLocale === 'ar' ? 'القسم: الكل' : 'Category: All',
              },
              ...categories.map((cat) => ({
                value: cat._id,
                label:
                  typeof cat.name === 'object'
                    ? localeStore.currentLocale === 'ar'
                      ? cat.name.ar || cat.name.en
                      : cat.name.en || cat.name.ar
                    : cat.name,
              })),
            ]"
            @update:model-value="selectedCategory = String($event ?? 'all')"
            @change="loadProducts(1)"
          />

          <AdminSelect
            :model-value="selectedBrand"
            size="toolbar"
            style="flex: 0 1 175px; min-width: 145px"
            :options="[
              {
                value: 'all',
                label: localeStore.currentLocale === 'ar' ? 'العلامة: الكل' : 'Brand: All',
              },
              ...brands.map((b) => ({
                value: b._id,
                label:
                  typeof b.name === 'object'
                    ? localeStore.currentLocale === 'ar'
                      ? b.name.ar || b.name.en
                      : b.name.en || b.name.ar
                    : b.name,
              })),
            ]"
            @update:model-value="selectedBrand = String($event ?? 'all')"
            @change="loadProducts(1)"
          />

          <AdminSelect
            :model-value="selectedStockFilter"
            size="toolbar"
            style="flex: 0 1 175px; min-width: 145px"
            :options="[
              {
                value: 'all',
                label: localeStore.currentLocale === 'ar' ? 'المخزون: الكل' : 'Stock: All',
              },
              {
                value: 'in_stock',
                label: localeStore.currentLocale === 'ar' ? 'المتوفر فقط' : 'In Stock (>0)',
              },
              {
                value: 'low',
                label: localeStore.currentLocale === 'ar' ? 'مخزون منخفض (<10)' : 'Low Stock (<10)',
              },
              {
                value: 'out',
                label:
                  localeStore.currentLocale === 'ar' ? 'نفد من المخزون (0)' : 'Out of Stock (0)',
              },
            ]"
            @update:model-value="selectedStockFilter = String($event ?? 'all')"
            @change="loadProducts(1)"
          />

          <AdminSelect
            :model-value="selectedStatusFilter"
            size="toolbar"
            style="flex: 0 1 160px; min-width: 135px"
            :options="[
              {
                value: 'all',
                label: localeStore.currentLocale === 'ar' ? 'الحالة: الكل' : 'Status: All',
              },
              {
                value: 'active',
                label: localeStore.currentLocale === 'ar' ? 'نشط' : 'Active',
              },
              {
                value: 'draft',
                label: localeStore.currentLocale === 'ar' ? 'مسودة' : 'Draft',
              },
              {
                value: 'archived',
                label: localeStore.currentLocale === 'ar' ? 'مؤرشف' : 'Archived',
              },
            ]"
            @update:model-value="selectedStatusFilter = String($event ?? 'all')"
            @change="loadProducts(1)"
          />

          <AdminSelect
            :model-value="selectedFeaturedFilter"
            size="toolbar"
            style="flex: 0 1 160px; min-width: 135px"
            :options="[
              {
                value: 'all',
                label: localeStore.currentLocale === 'ar' ? 'التمييز: الكل' : 'Featured: All',
              },
              {
                value: 'featured',
                label: localeStore.currentLocale === 'ar' ? 'المنتجات المميزة' : 'Featured Only',
              },
            ]"
            @update:model-value="selectedFeaturedFilter = String($event ?? 'all')"
            @change="loadProducts(1)"
          />

          <button
            v-if="hasActiveFilters"
            type="button"
            class="btn-reset-filters"
            @click="resetFiltersAndLoad"
          >
            {{ localeStore.currentLocale === 'ar' ? 'مسح' : 'Reset' }}
          </button>
        </div>

        <div class="telemetry-pill">
          {{
            localeStore.currentLocale === 'ar'
              ? `عرض ${products.length} من أصل ${totalCount} منتج`
              : `Showing ${products.length} of ${totalCount} products`
          }}
        </div>
      </div>

      <!-- Products Matrix Table -->
      <div class="table-frame">
        <div v-if="isLoading" class="loading-state">
          <span class="material-symbols-outlined spinner">progress_activity</span>
          <span>
            {{
              localeStore.currentLocale === 'ar'
                ? 'جاري تحميل منتجات الكتالوج...'
                : 'Loading catalog products...'
            }}
          </span>
        </div>

        <div v-else-if="products.length === 0" class="empty-state">
          <span class="material-symbols-outlined empty-icon">light_off</span>
          <h3>
            {{ localeStore.currentLocale === 'ar' ? 'لا توجد منتجات مطابقة' : 'No Products Found' }}
          </h3>
          <p>
            {{
              localeStore.currentLocale === 'ar'
                ? 'لا توجد منتجات تطابق معايير البحث أو التصفية الحالية.'
                : 'No products match your current search or filter criteria.'
            }}
          </p>
          <button class="btn-primary mt-4" @click="resetFiltersAndLoad">
            {{ localeStore.currentLocale === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset Filters' }}
          </button>
        </div>

        <div v-else class="table-container">
          <table class="products-table">
            <thead>
              <tr>
                <th class="col-product">
                  <button
                    type="button"
                    class="th-sort-btn"
                    :class="{ 'is-sorted': getSortDirection('name') !== null }"
                    @click="toggleColumnSort('name')"
                  >
                    <span>{{
                      localeStore.currentLocale === 'ar' ? 'المنتج ورمز SKU' : 'Product & SKU'
                    }}</span>
                    <svg
                      class="sort-svg"
                      viewBox="0 0 16 16"
                      width="12"
                      height="12"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 2L12 6H4L8 2Z"
                        :fill="getSortDirection('name') === 'asc' ? '#111111' : '#b8b0a8'"
                      />
                      <path
                        d="M8 14L4 10H12L8 14Z"
                        :fill="getSortDirection('name') === 'desc' ? '#111111' : '#b8b0a8'"
                      />
                    </svg>
                  </button>
                </th>
                <th class="col-cat">
                  {{ localeStore.currentLocale === 'ar' ? 'القسم' : 'Category' }}
                </th>
                <th class="col-stock">
                  <button
                    type="button"
                    class="th-sort-btn"
                    :class="{ 'is-sorted': getSortDirection('stock') !== null }"
                    @click="toggleColumnSort('stock')"
                  >
                    <span>{{
                      localeStore.currentLocale === 'ar' ? 'توزيع المخزون' : 'Stock Allocations'
                    }}</span>
                    <svg
                      class="sort-svg"
                      viewBox="0 0 16 16"
                      width="12"
                      height="12"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 2L12 6H4L8 2Z"
                        :fill="getSortDirection('stock') === 'asc' ? '#111111' : '#b8b0a8'"
                      />
                      <path
                        d="M8 14L4 10H12L8 14Z"
                        :fill="getSortDirection('stock') === 'desc' ? '#111111' : '#b8b0a8'"
                      />
                    </svg>
                  </button>
                </th>
                <th class="col-price">
                  <button
                    type="button"
                    class="th-sort-btn"
                    :class="{ 'is-sorted': getSortDirection('price') !== null }"
                    @click="toggleColumnSort('price')"
                  >
                    <span>{{
                      localeStore.currentLocale === 'ar'
                        ? 'سعر التجزئة (ر.س)'
                        : 'Retail Price (SAR)'
                    }}</span>
                    <svg
                      class="sort-svg"
                      viewBox="0 0 16 16"
                      width="12"
                      height="12"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 2L12 6H4L8 2Z"
                        :fill="getSortDirection('price') === 'asc' ? '#111111' : '#b8b0a8'"
                      />
                      <path
                        d="M8 14L4 10H12L8 14Z"
                        :fill="getSortDirection('price') === 'desc' ? '#111111' : '#b8b0a8'"
                      />
                    </svg>
                  </button>
                </th>
                <th class="col-status">
                  <button
                    type="button"
                    class="th-sort-btn"
                    :class="{ 'is-sorted': getSortDirection('status') !== null }"
                    @click="toggleColumnSort('status')"
                  >
                    <span>{{ localeStore.currentLocale === 'ar' ? 'الحالة' : 'Status' }}</span>
                    <svg
                      class="sort-svg"
                      viewBox="0 0 16 16"
                      width="12"
                      height="12"
                      aria-hidden="true"
                    >
                      <path
                        d="M8 2L12 6H4L8 2Z"
                        :fill="getSortDirection('status') === 'asc' ? '#111111' : '#b8b0a8'"
                      />
                      <path
                        d="M8 14L4 10H12L8 14Z"
                        :fill="getSortDirection('status') === 'desc' ? '#111111' : '#b8b0a8'"
                      />
                    </svg>
                  </button>
                </th>
                <th class="col-actions">
                  {{ localeStore.currentLocale === 'ar' ? 'إجراءات سريعة' : 'Quick Actions' }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="prod in products"
                :key="prod._id"
                class="product-row is-clickable"
                @click="onProductRowClick(prod, $event)"
              >
                <!-- Product & SKU -->
                <td>
                  <div class="prod-cell">
                    <img
                      :src="
                        prod.thumbnail ||
                        prod.image ||
                        'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=120&auto=format&fit=crop&q=80'
                      "
                      :alt="getProductName(prod)"
                      class="prod-thumb"
                    />
                    <div class="prod-meta">
                      <span class="prod-title">{{ getProductName(prod) }}</span>
                      <div class="prod-tags">
                        <span class="brand-tag">{{ getBrandName(prod) }}</span>
                        <span class="sku-tag">{{ prod.variants?.[0]?.sku || prod.slug }}</span>
                      </div>
                    </div>
                  </div>
                </td>

                <!-- Category -->
                <td>
                  <div class="cat-cell">
                    <span class="cat-name">{{ getCategoryName(prod) }}</span>
                    <span class="cat-tier">{{ getCategoryTier(prod) }}</span>
                  </div>
                </td>

                <!-- Stock Allocations -->
                <td>
                  <div class="stock-cell">
                    <div
                      class="stock-total"
                      :class="{
                        'stock-zero': (prod.stock ?? 0) === 0,
                        'stock-low': (prod.stock ?? 0) > 0 && (prod.stock ?? 0) < 10,
                      }"
                    >
                      <span class="stock-dot"></span>
                      <span class="font-semibold">
                        {{ prod.stock ?? 0 }}
                        {{ localeStore.currentLocale === 'ar' ? 'قطعة إجمالاً' : 'Units Total' }}
                      </span>
                    </div>
                    <div class="stock-breakdown">
                      <template v-if="warehouses.length > 0">
                        <span v-for="(wh, wIdx) in warehouses" :key="wh._id">
                          <template v-if="wIdx > 0"> | </template>
                          {{ localeStore.localize(wh.name, wh.code) }}:
                          <span class="stock-val">{{ getProductWarehouseStock(prod, wh) }}</span>
                        </span>
                      </template>
                      <span v-else>
                        {{
                          localeStore.currentLocale === 'ar'
                            ? 'لم تتم إضافة مستودعات'
                            : 'No warehouses configured'
                        }}
                      </span>
                    </div>
                  </div>
                </td>

                <!-- Price -->
                <td>
                  <div class="price-cell">
                    <span class="price-val">
                      {{ Number(prod.basePrice ?? 0).toFixed(2) }}
                      {{ localeStore.currentLocale === 'ar' ? 'ر.س' : 'SAR' }}
                    </span>
                    <span class="vat-sub">
                      {{ localeStore.currentLocale === 'ar' ? 'شامل الضريبة' : 'VAT Incl.' }}
                    </span>
                  </div>
                </td>

                <!-- Status -->
                <td>
                  <span v-if="prod.status === 'draft'" class="badge-status badge-amber">
                    {{ localeStore.currentLocale === 'ar' ? 'مسودة' : 'Draft' }}
                  </span>
                  <span v-else-if="prod.status === 'archived'" class="badge-status badge-gray">
                    {{ localeStore.currentLocale === 'ar' ? 'مؤرشف' : 'Archived' }}
                  </span>
                  <span v-else class="badge-status badge-emerald">
                    {{ localeStore.currentLocale === 'ar' ? 'نشط' : 'Active' }}
                  </span>
                </td>

                <!-- Actions -->
                <td class="col-actions">
                  <div class="action-cell">
                    <RouterLink
                      :to="`/product/${prod.slug || prod._id}`"
                      target="_blank"
                      class="btn-table-action"
                      :title="
                        localeStore.currentLocale === 'ar'
                          ? 'عرض صفحة المنتج في المتجر'
                          : 'View Product in Store'
                      "
                      @click.stop
                    >
                      <span class="material-symbols-outlined icon-sm">open_in_new</span>
                    </RouterLink>
                    <RouterLink
                      :to="`/admin/products/${prod._id}`"
                      class="btn-table-action"
                      @click.stop
                    >
                      {{ localeStore.currentLocale === 'ar' ? 'تعديل' : 'Edit' }}
                    </RouterLink>
                    <button
                      class="btn-table-delete"
                      :title="localeStore.currentLocale === 'ar' ? 'حذف' : 'Delete'"
                      @click.stop="handleDelete(prod)"
                    >
                      <span class="material-symbols-outlined icon-sm">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination Controls -->
        <div class="pagination-bar">
          <span class="pagination-summary">
            {{
              localeStore.currentLocale === 'ar'
                ? `الصفحة ${currentPage} من ${totalPages} (${totalCount} عنصر)`
                : `Page ${currentPage} of ${totalPages} (${totalCount} items)`
            }}
          </span>

          <div class="pagination-buttons">
            <button
              class="page-btn"
              :disabled="currentPage <= 1"
              @click="loadProducts(currentPage - 1)"
            >
              {{ localeStore.currentLocale === 'ar' ? 'السابق' : 'Previous' }}
            </button>
            <span class="page-current">{{ currentPage }}</span>
            <button
              class="page-btn"
              :disabled="currentPage >= totalPages"
              @click="loadProducts(currentPage + 1)"
            >
              {{ localeStore.currentLocale === 'ar' ? 'التالي' : 'Next' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Edit Modal -->
    <div v-if="isQuickEditOpen" class="modal-backdrop" @click.self="closeQuickEdit">
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-eyebrow">{{
              localeStore.currentLocale === 'ar'
                ? 'تحديث سريع للمخزون والسعر'
                : 'QUICK INVENTORY & PRICE UPDATE'
            }}</span>
            <h2 class="modal-title">{{ editingProduct ? getProductName(editingProduct) : '' }}</h2>
          </div>
          <button class="close-btn" @click="closeQuickEdit">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="modal-body">
          <div class="input-group">
            <label class="input-label">{{
              localeStore.currentLocale === 'ar'
                ? 'السعر الأساسي شامل الضريبة (ر.س)'
                : 'Base Retail Price (SAR)'
            }}</label>
            <input
              v-model.number="quickBasePrice"
              type="number"
              min="0"
              step="0.01"
              class="modal-input"
            />
          </div>

          <div class="variants-section">
            <span class="variants-heading">{{
              localeStore.currentLocale === 'ar'
                ? 'مخزون المستودعات حسب خيارات المنتج'
                : 'Warehouse Stock by Variant'
            }}</span>
            <div v-if="warehouses.length === 0" class="empty-wh-note">
              {{
                localeStore.currentLocale === 'ar'
                  ? 'لا توجد مستودعات نشطة. أضف مستودعاً من إعدادات العمل أولاً.'
                  : 'No active warehouses configured. Add one in Business Settings first.'
              }}
            </div>
            <div class="variants-list">
              <div v-for="(v, idx) in quickVariants" :key="idx" class="variant-row">
                <div class="variant-meta">
                  <span class="variant-sku">{{
                    v.sku ||
                    (localeStore.currentLocale === 'ar' ? `خيار ${idx + 1}` : `Variant ${idx + 1}`)
                  }}</span>
                  <span v-if="formatVariantSummary(v)" class="variant-desc">{{
                    formatVariantSummary(v)
                  }}</span>
                </div>

                <div class="variant-inputs">
                  <div v-for="wh in warehouses" :key="wh._id" class="stock-input-wrap">
                    <span class="stock-label">{{ localeStore.localize(wh.name, wh.code) }}</span>
                    <input
                      :value="getVariantWarehouseQty(v, wh)"
                      type="number"
                      min="0"
                      class="stock-input"
                      @input="onQuickWarehouseStockInput(v, wh, $event)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="closeQuickEdit">
            {{ localeStore.currentLocale === 'ar' ? 'إلغاء' : 'Cancel' }}
          </button>
          <button class="btn-primary" :disabled="isSavingQuickEdit" @click="saveQuickEdit">
            {{
              isSavingQuickEdit
                ? localeStore.currentLocale === 'ar'
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : localeStore.currentLocale === 'ar'
                  ? 'حفظ التعديلات'
                  : 'Save Quick Changes'
            }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.products-dashboard {
  padding: 32px;
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Title Bar */
.dash-title-bar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e5e0dc;
}

@media (min-width: 768px) {
  .dash-title-bar {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

.title-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.subtitle-badge {
  display: flex;
  align-items: center;
  gap: 8px;
}

.gold-dot {
  width: 8px;
  height: 8px;
  background-color: var(--color-accent, #c5a880);
}

.subtitle-text {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777777;
}

.dash-title {
  font-size: 26px;
  font-weight: 600;
  color: #111111;
  letter-spacing: -0.5px;
}

.dash-desc {
  font-size: 13px;
  color: #666666;
  max-width: 700px;
}

.action-buttons {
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
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 0;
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
  transition: all 0.2s ease;
  border-radius: 0;
}

.btn-secondary:hover {
  border-color: #111111;
  background-color: #f6f3f2;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 16px;
}

@media (min-width: 640px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.stat-card {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-radius: 0;
}

.stat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777777;
}

.stat-icon {
  font-size: 20px;
  color: var(--color-accent, #c5a880);
}

.stat-body {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-main {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.stat-num {
  font-size: 28px;
  font-weight: 700;
  color: #111111;
}

.stat-unit {
  font-size: 13px;
  color: #777777;
}

.stat-sub {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 8px;
  font-size: 11px;
  border: 1px solid #e5e0dc;
  background-color: #f6f3f2;
  color: #555555;
  width: fit-content;
  border-radius: 0;
}

.badge-emerald {
  background-color: #f0fdf4;
  border-color: #bbf7d0;
  color: #166534;
}

.badge-amber {
  background-color: #fffbeb;
  border-color: #fde68a;
  color: #92400e;
}

.badge-red {
  background-color: #fef2f2;
  border-color: #fecaca;
  color: #991b1b;
}

.text-gold {
  color: var(--color-accent, #c5a880);
}
.text-amber {
  color: #d97706;
}
.text-red {
  color: #dc2626;
}

/* Filter Toolbar */
.filter-toolbar {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  padding: 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-radius: 0;
}

.filters-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  width: 320px;
}

.search-icon {
  position: absolute;
  inset-inline-start: 12px;
  font-size: 18px;
  color: #888888;
  pointer-events: none;
}

.search-box input {
  width: 100%;
  height: 40px;
  padding-inline-start: 38px;
  padding-inline-end: 12px;
  border: 1px solid #e5e0dc;
  background-color: #f6f3f2;
  font-size: 12px;
  color: #111111;
  border-radius: 0;
}

.search-box input:focus {
  outline: none;
  border-color: var(--color-accent, #c5a880);
}

.filter-select {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  font-size: 12px;
  color: #111111;
  cursor: pointer;
  border-radius: 0;
}

.telemetry-pill {
  font-size: 11px;
  color: #777777;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 6px 12px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  border-radius: 0;
}

/* Table */
.table-frame {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0;
  overflow: hidden;
}

.table-container {
  overflow-x: auto;
}

.products-table {
  width: 100%;
  border-collapse: collapse;
  text-align: start;
  font-size: 12px;
}

.products-table thead {
  background-color: #f6f3f2;
  border-bottom: 1px solid #e5e0dc;
}

.products-table th {
  padding: 12px 16px;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777777;
  font-weight: 600;
}

.th-sort-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  background: transparent;
  border: none;
  padding: 0;
  font: inherit;
  text-transform: inherit;
  letter-spacing: inherit;
  color: inherit;
  cursor: pointer;
}

.sort-svg {
  flex-shrink: 0;
}

.th-sort-btn:hover,
.th-sort-btn.is-sorted {
  color: #111111;
}

.btn-reset-filters {
  padding: 8px 12px;
  background: #ffffff;
  border: 1px solid #d5cec6;
  color: #111111;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  border-radius: 0;
}

.btn-reset-filters:hover {
  border-color: #111111;
  background: #f6f3f2;
}

.badge-gray {
  background-color: #f6f3f2;
  border-color: #d5cec6;
  color: #555555;
}

.product-row {
  border-bottom: 1px solid #e5e0dc;
  transition: background-color 0.15s ease;
}

.product-row.is-clickable {
  cursor: pointer;
}

.product-row:hover {
  background-color: #faf8f7;
}

.products-table td {
  padding: 14px 16px;
  vertical-align: middle;
}

/* Cells */
.prod-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.prod-thumb {
  width: 48px;
  height: 48px;
  object-fit: cover;
  border: 1px solid #e5e0dc;
  background-color: #f6f3f2;
  border-radius: 0;
  flex-shrink: 0;
}

.prod-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.prod-title {
  font-weight: 600;
  color: #111111;
  font-size: 13px;
}

.prod-tags {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand-tag {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-accent, #c5a880);
}

.sku-tag {
  font-family: monospace;
  font-size: 11px;
  color: #888888;
}

.cat-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.cat-name {
  font-weight: 600;
  color: #111111;
}

.cat-tier {
  font-size: 10px;
  color: #888888;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.specs-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 220px;
}

.spec-chip {
  padding: 2px 6px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  font-size: 10px;
  text-transform: uppercase;
  color: #333333;
  border-radius: 0;
}

.stock-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.stock-total {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: #166534;
}

.stock-dot {
  width: 6px;
  height: 6px;
  background-color: #166534;
  border-radius: 0;
}

.stock-zero {
  color: #991b1b;
}
.stock-zero .stock-dot {
  background-color: #991b1b;
}

.stock-low {
  color: #92400e;
}
.stock-low .stock-dot {
  background-color: #92400e;
}

.stock-breakdown {
  font-size: 11px;
  color: #777777;
}

.stock-val {
  font-weight: 600;
  color: #111111;
}

.price-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.price-val {
  font-weight: 700;
  font-size: 14px;
  color: #111111;
}

.vat-sub {
  font-size: 10px;
  color: #888888;
  text-transform: uppercase;
}

.badge-status {
  display: inline-flex;
  padding: 3px 8px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-radius: 0;
}

.action-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-table-action {
  padding: 5px 10px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  font-size: 11px;
  font-weight: 600;
  color: #111111;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  border-radius: 0;
}

.btn-table-action:hover {
  background-color: #ffffff;
  border-color: #111111;
}

.btn-table-delete {
  padding: 4px;
  background: transparent;
  border: 1px solid transparent;
  color: #888888;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  border-radius: 0;
}

.btn-table-delete:hover {
  color: #991b1b;
  border-color: #e5e0dc;
  background-color: #ffffff;
}

/* Pagination */
.pagination-bar {
  padding: 14px 20px;
  background-color: #ffffff;
  border-top: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pagination-summary {
  font-size: 11px;
  color: #777777;
}

.pagination-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-btn {
  padding: 5px 12px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  font-size: 11px;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled) {
  background-color: #f6f3f2;
  border-color: #111111;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-current {
  padding: 5px 10px;
  background-color: var(--color-accent, #c5a880);
  color: #111111;
  font-weight: 700;
  font-size: 11px;
  border-radius: 0;
}

/* Empty & Loading States */
.empty-state,
.loading-state {
  padding: 64px 32px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #777777;
}

.empty-icon {
  font-size: 48px;
  color: #bbbbbb;
}

.spinner {
  font-size: 36px;
  animation: spin 1s linear infinite;
  color: var(--color-accent, #c5a880);
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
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
  max-width: 600px;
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

.close-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #777777;
  padding: 4px;
  border-radius: 0;
}

.close-btn:hover {
  color: #111111;
}

.modal-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-height: 60vh;
  overflow-y: auto;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.input-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #111111;
}

.modal-input {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #e5e0dc;
  background-color: #f6f3f2;
  font-size: 13px;
  color: #111111;
  border-radius: 0;
}

.modal-input:focus {
  outline: none;
  border-color: var(--color-accent, #c5a880);
}

.variants-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.variants-heading {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #777777;
  border-bottom: 1px solid #e5e0dc;
  padding-bottom: 6px;
}

.variants-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.variant-row {
  padding: 12px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 0;
}

.variant-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.variant-sku {
  font-family: monospace;
  font-size: 12px;
  font-weight: 700;
  color: #111111;
}

.variant-desc {
  font-size: 11px;
  color: #666666;
}

.variant-inputs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}

.empty-wh-note {
  padding: 10px 12px;
  background: #f9f7f5;
  border: 1px solid #e5e0dc;
  font-size: 12px;
  color: #5c544d;
  margin-bottom: 10px;
}

.stock-input-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stock-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #777777;
  font-weight: 600;
}

.stock-input {
  height: 36px;
  padding: 0 10px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  font-size: 12px;
  color: #111111;
  border-radius: 0;
}

.stock-input:focus {
  outline: none;
  border-color: var(--color-accent, #c5a880);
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

.icon-sm {
  font-size: 16px;
}
.icon-xs {
  font-size: 14px;
}
</style>
