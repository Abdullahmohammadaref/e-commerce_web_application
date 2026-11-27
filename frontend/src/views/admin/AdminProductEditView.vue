<!--
  @view AdminProductEditView
  @description Staff product editor managing bilingual product details, dynamic category attributes,
  SKU variant options, local media uploads, and active warehouse inventory.
-->

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import AdminSelect from '@/components/admin/AdminSelect.vue'
import { useAuthStore } from '@/stores/authStore'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/localeStore'
import type {
  AttributeDefinition,
  Brand,
  Category,
  ProductSpecEntry,
  Variant,
  Warehouse,
} from '@/types/catalog'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()
const isAr = computed(() => localeStore.currentLocale === 'ar')

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const isEditMode = computed(() => !!route.params.productId)
const productId = computed(() => route.params.productId as string)

useHead({
  title: computed(() =>
    isEditMode.value ? 'تعديل المنتج | لوحة إدارة كاريزما' : 'إضافة منتج جديد | لوحة إدارة كاريزما',
  ),
})

// Dropdown & Store Data
const categories = ref<Category[]>([])
const brands = ref<Brand[]>([])
const warehouses = ref<Warehouse[]>([])
const isLoading = ref<boolean>(false)
const isSaving = ref<boolean>(false)

// Coupled Category * + Optional Subcategory selection
const selectedMainCategoryId = ref<string>('')
const selectedSubcategoryId = ref<string>('')

// Form state
const form = ref({
  name: { en: '', ar: '' },
  description: { en: '', ar: '' },
  slug: '',
  baseSku: '',
  category: '',
  brand: '',
  status: 'active' as 'active' | 'draft' | 'archived',
  isFeatured: false,
  featuredRank: 0,
  basePrice: 145,

  // Optical specs (populated dynamically from assigned category attributes on submit)
  opticalSpecs: {
    wattage: 0,
    lumens: 0,
    cri: '',
    ugr: 0,
    cutoutDiameter: '',
    ipRating: '',
  },

  // Media
  imageUrl: '',
  thumbnailUrl: '',
  hoverImageUrl: '',
  enableHoverImage: false,
  specSheetPdfUrl: '',

  // Matrix variants
  variants: [] as Variant[],
})

const effectiveAttributes = ref<AttributeDefinition[]>([])
const dynamicSpecs = ref<Record<string, string | number | boolean | string[]>>({})

function getCategoryParentId(cat: Category): string | null {
  if (!cat.parentCategory) return null
  return typeof cat.parentCategory === 'object'
    ? cat.parentCategory._id
    : String(cat.parentCategory)
}

function findRootAncestorId(catId: string): string {
  const byId = new Map(categories.value.map((c) => [c._id, c]))
  const visited = new Set<string>()
  let cur = byId.get(catId)
  while (cur && !visited.has(cur._id)) {
    visited.add(cur._id)
    const pId = getCategoryParentId(cur)
    if (!pId || !byId.has(pId)) {
      return cur._id
    }
    cur = byId.get(pId)
  }
  return catId
}

function getDescendantCategoryIds(rootId: string): Set<string> {
  const result = new Set<string>()
  let changed = true
  while (changed) {
    changed = false
    for (const c of categories.value) {
      const pId = getCategoryParentId(c)
      if (pId && (pId === rootId || result.has(pId)) && !result.has(c._id)) {
        result.add(c._id)
        changed = true
      }
    }
  }
  return result
}

const mainCategoryOptions = computed(() => {
  return categories.value
    .filter((c) => !getCategoryParentId(c))
    .map((c) => ({
      value: c._id,
      label:
        typeof c.name === 'object' ? (isAr.value ? c.name.ar || c.name.en : c.name.en) : c.name,
    }))
})

const subcategoryOptions = computed(() => {
  const allChildren = categories.value.filter((c) => Boolean(getCategoryParentId(c)))
  let pool = allChildren
  if (selectedMainCategoryId.value) {
    const desc = getDescendantCategoryIds(selectedMainCategoryId.value)
    pool = allChildren.filter((c) => desc.has(c._id))
  }
  return [
    {
      value: '',
      label: isAr.value ? '-- بدون تصنيف فرعي --' : '-- None (Use Main Category) --',
    },
    ...pool.map((c) => ({
      value: c._id,
      label:
        typeof c.name === 'object' ? (isAr.value ? c.name.ar || c.name.en : c.name.en) : c.name,
    })),
  ]
})

function onMainCategorySelect(val: string | number | boolean | null | undefined) {
  const nextMain = typeof val === 'string' ? val : ''
  selectedMainCategoryId.value = nextMain
  if (selectedSubcategoryId.value) {
    if (!nextMain || !getDescendantCategoryIds(nextMain).has(selectedSubcategoryId.value)) {
      selectedSubcategoryId.value = ''
    }
  }
  form.value.category = selectedSubcategoryId.value || selectedMainCategoryId.value
}

function onSubcategorySelect(val: string | number | boolean | null | undefined) {
  const nextSub = typeof val === 'string' ? val : ''
  selectedSubcategoryId.value = nextSub
  if (nextSub) {
    selectedMainCategoryId.value = findRootAncestorId(nextSub)
  }
  form.value.category = selectedSubcategoryId.value || selectedMainCategoryId.value
}

function syncCategorySelectorsFromProduct(catId: string) {
  if (!catId) {
    selectedMainCategoryId.value = ''
    selectedSubcategoryId.value = ''
    return
  }
  const rootId = findRootAncestorId(catId)
  selectedMainCategoryId.value = rootId
  selectedSubcategoryId.value = catId !== rootId ? catId : ''
}

function setDynamicSpecValue(code: string, val: string | number | boolean | null | undefined) {
  dynamicSpecs.value[code] = val ?? ''
}

function getMultiSpecValues(code: string): string[] {
  const cur = dynamicSpecs.value[code]
  if (Array.isArray(cur)) return cur.map(String)
  if (typeof cur === 'string' && cur.trim()) {
    return cur
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }
  return []
}

function isMultiSpecSelected(code: string, val: string): boolean {
  return getMultiSpecValues(code).includes(val)
}

function toggleMultiSpecValue(code: string, val: string) {
  const next = [...getMultiSpecValues(code)]
  const idx = next.indexOf(val)
  if (idx > -1) next.splice(idx, 1)
  else next.push(val)
  dynamicSpecs.value[code] = next
}

function onMultiSpecCommaInput(code: string, event: Event) {
  const target = event.target as HTMLInputElement | null
  dynamicSpecs.value[code] = (target?.value || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

function onBooleanSpecInput(code: string, event: Event) {
  const target = event.target as HTMLInputElement | null
  dynamicSpecs.value[code] = Boolean(target?.checked)
}

function setProductStatus(val: string | number | boolean | null | undefined) {
  if (val === 'active' || val === 'draft' || val === 'archived') {
    form.value.status = val
  }
}

const productLevelAttributes = computed(() => {
  return effectiveAttributes.value.filter((a) => !a.variantAxis)
})

const variantAxisAttributes = computed(() => {
  return effectiveAttributes.value.filter((a) => a.variantAxis)
})

function formatAttrUnitSuffix(attr: AttributeDefinition): string {
  if (attr.type === 'boolean' || !attr.unit) return ''
  const unitText = (isAr.value ? attr.unit.ar || attr.unit.en : attr.unit.en).trim()
  if (!unitText) return ''
  const labelText = (isAr.value ? attr.label.ar || attr.label.en : attr.label.en).trim()
  if (labelText.toLowerCase().includes(unitText.toLowerCase())) return ''
  return unitText
}

function syncDynamicFromOptical() {
  const activeCodes = new Set(effectiveAttributes.value.map((a) => a.code))
  const op = form.value.opticalSpecs
  if (activeCodes.has('wattage') && dynamicSpecs.value.wattage === undefined && op.wattage) {
    dynamicSpecs.value.wattage = op.wattage
  }
  if (activeCodes.has('lumens') && dynamicSpecs.value.lumens === undefined && op.lumens) {
    dynamicSpecs.value.lumens = op.lumens
  }
  if (activeCodes.has('cri') && dynamicSpecs.value.cri === undefined && op.cri) {
    dynamicSpecs.value.cri = op.cri
  }
  if (activeCodes.has('ugr') && dynamicSpecs.value.ugr === undefined && op.ugr) {
    dynamicSpecs.value.ugr = String(op.ugr)
  }
  if (
    activeCodes.has('cutout_mm') &&
    dynamicSpecs.value.cutout_mm === undefined &&
    op.cutoutDiameter
  ) {
    dynamicSpecs.value.cutout_mm = op.cutoutDiameter
  }
  if (activeCodes.has('ip_rating') && dynamicSpecs.value.ip_rating === undefined && op.ipRating) {
    dynamicSpecs.value.ip_rating = op.ipRating
  }
}

async function loadEffectiveTemplate(categoryId: string) {
  if (!categoryId) {
    effectiveAttributes.value = []
    return
  }
  try {
    const res = await fetch(
      `${API_BASE}/api/categories/effective-template?categoryIds=${encodeURIComponent(categoryId)}`,
    )
    if (res.ok) {
      const data = await res.json()
      effectiveAttributes.value = Array.isArray(data.attributes) ? data.attributes : []
      syncDynamicFromOptical()
    }
  } catch (err) {
    console.error('Failed to load category spec template', err)
  }
}

watch(
  () => form.value.category,
  (newCatId) => {
    void loadEffectiveTemplate(newCatId || '')
  },
)

// File uploads
const primaryFileInput = ref<HTMLInputElement | null>(null)
const hoverFileInput = ref<HTMLInputElement | null>(null)
const pdfFileInput = ref<HTMLInputElement | null>(null)
const imageFile = ref<File | null>(null)
const imagePreview = ref<string>('')
const hoverImageFile = ref<File | null>(null)
const hoverImagePreview = ref<string>('')
const pdfFile = ref<File | null>(null)
const pdfFileName = ref<string>('')

interface GalleryItem {
  id: string
  url: string
  preview: string
  file: File | null
}
const galleryFileInput = ref<HTMLInputElement | null>(null)
const galleryUrlInput = ref<string>('')
const galleryItems = ref<GalleryItem[]>([])
let gallerySeq = 0

// VAT Computation driven by Store Tax Settings
const activeTaxRate = computed(() =>
  Number(catalogStore.storefrontSettings?.taxSettings?.taxRatePercent ?? 15),
)
const vatAmount = computed(() => {
  const rate = activeTaxRate.value
  if (rate <= 0) return 0
  return form.value.basePrice * (rate / (100 + rate))
})

function getVariantAxisValue(v: Variant, axis: AttributeDefinition): string {
  if (
    v.variantSpecs &&
    v.variantSpecs[axis.code] !== undefined &&
    v.variantSpecs[axis.code] !== null
  ) {
    return String(v.variantSpecs[axis.code])
  }
  if (axis.code === 'finish') return v.finish || ''
  if (axis.code === 'cct') return v.cct || ''
  if (axis.code === 'beam_angle') return v.beamAngle || ''
  return ''
}

function setVariantAxisValue(v: Variant, axis: AttributeDefinition, val: unknown) {
  const strVal = val === null || val === undefined ? '' : String(val)
  if (!v.variantSpecs) v.variantSpecs = {}
  v.variantSpecs[axis.code] = strVal
  if (axis.code === 'finish') v.finish = strVal
  if (axis.code === 'cct') v.cct = strVal
  if (axis.code === 'beam_angle') v.beamAngle = strVal
}

function onVariantAxisInput(v: Variant, axis: AttributeDefinition, event: Event) {
  const target = event.target as HTMLInputElement | null
  setVariantAxisValue(v, axis, target?.value ?? '')
}

function onVariantWarehouseStockInput(v: Variant, wh: Warehouse, event: Event) {
  const target = event.target as HTMLInputElement | null
  setVariantWarehouseQty(v, wh, Number(target?.value ?? 0))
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

function getWarehouseTotalStock(wh: Warehouse): number {
  return form.value.variants.reduce((acc, v) => acc + getVariantWarehouseQty(v, wh), 0)
}

// Total Stock Across Variants & Active Warehouses
const totalStockCalculated = computed(() => {
  if (warehouses.value.length === 0) return 0
  return warehouses.value.reduce((sum, wh) => sum + getWarehouseTotalStock(wh), 0)
})

// Auto-generate slug from English title
function onTitleChange() {
  if (!isEditMode.value && form.value.name.en) {
    form.value.slug = form.value.name.en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
  }
}

// Add default variant (0 stock per warehouse by default)
function addVariant() {
  const index = form.value.variants.length + 1
  const skuPrefix = form.value.baseSku || 'KZ-PROD'
  form.value.variants.push({
    sku: `${skuPrefix}-V${index}`,
    finish: '',
    cct: '',
    beamAngle: '',
    variantSpecs: {},
    priceAdjustment: 0,
    warehouseStock: warehouses.value.map((w) => ({
      warehouseId: w._id,
      code: w.code,
      quantity: 0,
    })),
    image: '',
  })
}

function removeVariant(index: number) {
  form.value.variants.splice(index, 1)
}

function resolvePreviewUrl(src: string): string {
  if (!src) return ''
  if (src.startsWith('http') || src.startsWith('blob:') || src.startsWith('data:')) return src
  return `${API_BASE}${src}`
}

const canSwapImages = computed(() => {
  return Boolean(
    imagePreview.value ||
    form.value.imageUrl ||
    hoverImagePreview.value ||
    form.value.hoverImageUrl,
  )
})

function swapPrimaryAndSecondaryImages() {
  const prevUrl = form.value.imageUrl
  const prevPreview = imagePreview.value
  const prevFile = imageFile.value

  form.value.imageUrl = form.value.hoverImageUrl
  form.value.thumbnailUrl = form.value.hoverImageUrl
  imagePreview.value = hoverImagePreview.value
  imageFile.value = hoverImageFile.value

  form.value.hoverImageUrl = prevUrl
  hoverImagePreview.value = prevPreview
  hoverImageFile.value = prevFile
}

function movePrimaryToGallery() {
  if (!imagePreview.value && !form.value.imageUrl && !imageFile.value) return
  galleryItems.value.unshift({
    id: `gal-${++gallerySeq}`,
    url: form.value.imageUrl,
    preview: imagePreview.value || form.value.imageUrl,
    file: imageFile.value,
  })
  form.value.imageUrl = ''
  form.value.thumbnailUrl = ''
  imagePreview.value = ''
  imageFile.value = null
}

function moveSecondaryToGallery() {
  if (!hoverImagePreview.value && !form.value.hoverImageUrl && !hoverImageFile.value) return
  galleryItems.value.unshift({
    id: `gal-${++gallerySeq}`,
    url: form.value.hoverImageUrl,
    preview: hoverImagePreview.value || form.value.hoverImageUrl,
    file: hoverImageFile.value,
  })
  form.value.hoverImageUrl = ''
  hoverImagePreview.value = ''
  hoverImageFile.value = null
}

function setGalleryItemAsPrimary(index: number) {
  const picked = galleryItems.value[index]
  if (!picked) return
  galleryItems.value.splice(index, 1)

  if (imagePreview.value || form.value.imageUrl || imageFile.value) {
    galleryItems.value.splice(index, 0, {
      id: `gal-${++gallerySeq}`,
      url: form.value.imageUrl,
      preview: imagePreview.value || form.value.imageUrl,
      file: imageFile.value,
    })
  }

  form.value.imageUrl = picked.url
  form.value.thumbnailUrl = picked.url
  imagePreview.value = picked.preview
  imageFile.value = picked.file
}

function setGalleryItemAsSecondary(index: number) {
  const picked = galleryItems.value[index]
  if (!picked) return
  galleryItems.value.splice(index, 1)

  if (hoverImagePreview.value || form.value.hoverImageUrl || hoverImageFile.value) {
    galleryItems.value.splice(index, 0, {
      id: `gal-${++gallerySeq}`,
      url: form.value.hoverImageUrl,
      preview: hoverImagePreview.value || form.value.hoverImageUrl,
      file: hoverImageFile.value,
    })
  }

  form.value.hoverImageUrl = picked.url
  hoverImagePreview.value = picked.preview
  hoverImageFile.value = picked.file
}

// File Handlers
function onImageSelected(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    imageFile.value = target.files[0]
    imagePreview.value = URL.createObjectURL(target.files[0])
  }
}

function onHoverImageSelected(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    hoverImageFile.value = target.files[0]
    hoverImagePreview.value = URL.createObjectURL(target.files[0])
  }
}

function onPrimaryUrlInput() {
  imageFile.value = null
  imagePreview.value = form.value.imageUrl
  form.value.thumbnailUrl = form.value.imageUrl
}

function onHoverUrlInput() {
  hoverImageFile.value = null
  hoverImagePreview.value = form.value.hoverImageUrl
}

function clearHoverImage() {
  hoverImageFile.value = null
  hoverImagePreview.value = ''
  form.value.hoverImageUrl = ''
}

function onPdfSelected(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    pdfFile.value = target.files[0]
    pdfFileName.value = target.files[0].name
  }
}

function onGalleryFilesSelected(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    for (const file of Array.from(target.files)) {
      galleryItems.value.push({
        id: `gal-${++gallerySeq}`,
        url: '',
        preview: URL.createObjectURL(file),
        file,
      })
    }
    target.value = ''
  }
}

function addGalleryUrl() {
  const trimmed = galleryUrlInput.value.trim()
  if (!trimmed) return
  galleryItems.value.push({
    id: `gal-${++gallerySeq}`,
    url: trimmed,
    preview: trimmed,
    file: null,
  })
  galleryUrlInput.value = ''
}

function removeGalleryItem(index: number) {
  galleryItems.value.splice(index, 1)
}

function moveGalleryItem(index: number, delta: -1 | 1) {
  const nextIndex = index + delta
  if (nextIndex < 0 || nextIndex >= galleryItems.value.length) return
  const arr = galleryItems.value
  const current = arr[index]
  const swapped = arr[nextIndex]
  if (!current || !swapped) return
  arr[index] = swapped
  arr[nextIndex] = current
}

// Fetch initial categories, brands, and active warehouses
async function loadCategoriesAndBrands() {
  try {
    const [catRes, brandRes, whRes] = await Promise.allSettled([
      fetch(`${API_BASE}/api/categories`),
      fetch(`${API_BASE}/api/brands`),
      fetch(`${API_BASE}/api/settings/warehouses?activeOnly=true`, {
        headers: {
          Authorization: `Bearer ${authStore.token}`,
        },
      }),
    ])

    if (catRes.status === 'fulfilled' && catRes.value.ok) {
      categories.value = await catRes.value.json()
    }
    if (brandRes.status === 'fulfilled' && brandRes.value.ok) {
      brands.value = await brandRes.value.json()
    }
    if (whRes.status === 'fulfilled' && whRes.value.ok) {
      const whData = await whRes.value.json()
      warehouses.value = Array.isArray(whData) ? whData : []
    }

    if (!form.value.brand && brands.value.length > 0) {
      form.value.brand = brands.value[0]?._id ?? ''
    }
  } catch (err) {
    console.error('Failed to load initial catalog options', err)
  }
}

// Load existing product if edit mode
async function loadExistingProduct() {
  if (!isEditMode.value) {
    // Seed initial empty variant for new product
    addVariant()
    return
  }

  isLoading.value = true
  try {
    const res = await fetch(`${API_BASE}/api/products/${productId.value}`)
    if (res.ok) {
      const p = await res.json()
      form.value.name = typeof p.name === 'object' ? p.name : { en: p.name, ar: p.name }
      form.value.description =
        typeof p.description === 'object'
          ? p.description
          : { en: p.description || '', ar: p.description || '' }
      form.value.slug = p.slug
      form.value.baseSku = p.variants?.[0]?.sku?.split('-').slice(0, 3).join('-') || 'KZ-PROD'
      form.value.category = p.category?._id || p.category || ''
      syncCategorySelectorsFromProduct(form.value.category)
      form.value.brand = p.brand?._id || p.brand || ''
      form.value.status = p.status || 'active'
      form.value.isFeatured = !!p.isFeatured
      form.value.featuredRank = Number(p.featuredRank || 0)
      form.value.basePrice = p.basePrice || 145

      if (p.opticalSpecs) {
        form.value.opticalSpecs = {
          wattage: p.opticalSpecs.wattage ?? 0,
          lumens: p.opticalSpecs.lumens ?? 0,
          cri: p.opticalSpecs.cri || '',
          ugr: p.opticalSpecs.ugr ?? 0,
          cutoutDiameter: p.opticalSpecs.cutoutDiameter || '',
          ipRating: p.opticalSpecs.ipRating || '',
        }
      }

      if (Array.isArray(p.specs)) {
        const nextMap: Record<string, string | number | boolean | string[]> = {}
        for (const entry of p.specs as ProductSpecEntry[]) {
          if (entry && entry.k !== undefined && entry.v !== undefined) {
            nextMap[entry.k] = entry.k === 'ugr' ? String(entry.v) : entry.v
          }
        }
        dynamicSpecs.value = nextMap
      }

      if (form.value.category) {
        await loadEffectiveTemplate(form.value.category)
      }

      // Normalize multi_enum string values cleanly into string[] once template loaded
      for (const attr of effectiveAttributes.value) {
        if (attr.type === 'multi_enum') {
          const cur = dynamicSpecs.value[attr.code]
          if (cur !== undefined && !Array.isArray(cur)) {
            dynamicSpecs.value[attr.code] = getMultiSpecValues(attr.code)
          }
        }
      }

      form.value.imageUrl = p.image || ''
      form.value.thumbnailUrl = p.thumbnail || ''
      form.value.hoverImageUrl = p.hoverImage || ''
      form.value.enableHoverImage = !!p.enableHoverImage
      form.value.specSheetPdfUrl = p.specSheetPdfUrl || ''
      imagePreview.value = p.image || p.thumbnail || ''
      hoverImagePreview.value = p.hoverImage || ''
      galleryItems.value = Array.isArray(p.gallery)
        ? p.gallery
            .filter((u: unknown): u is string => typeof u === 'string' && u.trim().length > 0)
            .map((u: string) => ({
              id: `gal-${++gallerySeq}`,
              url: u.trim(),
              preview: u.trim(),
              file: null,
            }))
        : []

      if (p.variants && p.variants.length > 0) {
        form.value.variants = (p.variants as Variant[]).map((v) => ({
          ...v,
          variantSpecs: {
            ...v.variantSpecs,
            ...(v.finish && !v.variantSpecs?.finish ? { finish: v.finish } : {}),
            ...(v.cct && !v.variantSpecs?.cct ? { cct: v.cct } : {}),
            ...(v.beamAngle && !v.variantSpecs?.beam_angle ? { beam_angle: v.beamAngle } : {}),
          },
          warehouseStock: warehouses.value.map((wh) => ({
            warehouseId: wh._id,
            code: wh.code,
            quantity: getVariantWarehouseQty(v, wh),
          })),
        }))
      } else {
        addVariant()
      }
    }
  } catch (err) {
    console.error('Failed to load existing product', err)
  } finally {
    isLoading.value = false
  }
}

// Save / Submit
async function handleSubmit() {
  if (!form.value.name.en || !form.value.name.ar) {
    alert('Please provide both English and Arabic product titles.')
    return
  }
  if (!form.value.category) {
    alert('Please select a main category.')
    return
  }
  if (!form.value.brand) {
    alert('Please select a brand.')
    return
  }
  if (form.value.variants.length === 0) {
    alert('Please add at least one variant SKU.')
    return
  }

  isSaving.value = true
  try {
    const formData = new FormData()
    formData.append('name', JSON.stringify(form.value.name))
    formData.append('description', JSON.stringify(form.value.description))
    formData.append('slug', form.value.slug)
    formData.append('category', form.value.category)
    formData.append('brand', form.value.brand)
    formData.append('basePrice', String(form.value.basePrice))
    formData.append('status', form.value.status)

    // Filter specs strictly to active attributes for this category
    const activeAttrsByCode = new Map(effectiveAttributes.value.map((a) => [a.code, a]))
    const ds = dynamicSpecs.value
    const specsPayload: ProductSpecEntry[] = []

    for (const [k, rawV] of Object.entries(ds)) {
      const attrDef = activeAttrsByCode.get(k)
      if (!attrDef || attrDef.variantAxis) continue
      if (rawV === '' || rawV === null || rawV === undefined) continue
      if (Array.isArray(rawV)) {
        if (rawV.length > 0) specsPayload.push({ k, v: rawV })
      } else if (attrDef.type === 'number') {
        const num = Number(rawV)
        if (!Number.isNaN(num)) specsPayload.push({ k, v: num })
      } else {
        specsPayload.push({ k, v: rawV })
      }
    }

    // Build clean opticalSpecs strictly from active specs (clears removed legacy values)
    const cleanOpticalSpecs = {
      wattage:
        activeAttrsByCode.has('wattage') && ds.wattage !== undefined && ds.wattage !== ''
          ? Number(ds.wattage)
          : 0,
      lumens:
        activeAttrsByCode.has('lumens') && ds.lumens !== undefined && ds.lumens !== ''
          ? Number(ds.lumens)
          : 0,
      cri: activeAttrsByCode.has('cri') && ds.cri !== undefined ? String(ds.cri) : '',
      ugr:
        activeAttrsByCode.has('ugr') && ds.ugr !== undefined && ds.ugr !== '' ? Number(ds.ugr) : 0,
      cutoutDiameter:
        activeAttrsByCode.has('cutout_mm') && ds.cutout_mm !== undefined
          ? String(ds.cutout_mm)
          : '',
      ipRating:
        activeAttrsByCode.has('ip_rating') && ds.ip_rating !== undefined
          ? String(ds.ip_rating)
          : '',
    }

    const activeVariantAxisCodes = new Set(variantAxisAttributes.value.map((a) => a.code))
    const sanitizedVariants = form.value.variants.map((v) => {
      const nextSpecs: Record<string, string | number | boolean> = {}
      if (v.variantSpecs) {
        for (const [k, val] of Object.entries(v.variantSpecs)) {
          if (activeVariantAxisCodes.has(k) && val !== '' && val !== null && val !== undefined) {
            nextSpecs[k] = val
          }
        }
      }
      return {
        ...v,
        finish: activeVariantAxisCodes.has('finish') ? v.finish || '' : '',
        cct: activeVariantAxisCodes.has('cct') ? v.cct || '' : '',
        beamAngle: activeVariantAxisCodes.has('beam_angle') ? v.beamAngle || '' : '',
        variantSpecs: nextSpecs,
        warehouseStock: warehouses.value.map((wh) => ({
          warehouseId: wh._id,
          code: wh.code,
          quantity: getVariantWarehouseQty(v, wh),
        })),
      }
    })

    formData.append('isFeatured', String(form.value.isFeatured))
    formData.append('featuredRank', String(form.value.featuredRank || 0))
    formData.append('opticalSpecs', JSON.stringify(cleanOpticalSpecs))
    formData.append('specs', JSON.stringify(specsPayload))
    formData.append('variants', JSON.stringify(sanitizedVariants))
    formData.append('enableHoverImage', String(form.value.enableHoverImage))

    if (imageFile.value) {
      formData.append('image', imageFile.value)
    } else {
      formData.append('image', form.value.imageUrl || '')
      formData.append('thumbnail', form.value.imageUrl || '')
    }
    if (hoverImageFile.value) {
      formData.append('hoverImage', hoverImageFile.value)
    } else {
      formData.append('hoverImage', form.value.hoverImageUrl || '')
    }

    const keptGalleryUrls = galleryItems.value
      .filter((item) => !item.file && item.url.trim())
      .map((item) => item.url.trim())
    formData.append('gallery', JSON.stringify(keptGalleryUrls))
    for (const item of galleryItems.value) {
      if (item.file) {
        formData.append('galleryFiles', item.file)
      }
    }
    if (pdfFile.value) {
      formData.append('specSheet', pdfFile.value)
    }

    const url = isEditMode.value
      ? `${API_BASE}/api/products/${productId.value}`
      : `${API_BASE}/api/products`
    const method = isEditMode.value ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
      body: formData,
    })

    if (res.ok) {
      router.push('/admin/products')
    } else {
      const err = await res.json()
      alert(err.message || 'Failed to save product specification')
    }
  } catch (err) {
    console.error('Save failed', err)
    alert('An unexpected error occurred while saving.')
  } finally {
    isSaving.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    loadCategoriesAndBrands(),
    catalogStore.storefrontSettings ? Promise.resolve() : catalogStore.fetchStorefrontSettings(),
  ])
  await loadExistingProduct()
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[
      { label: isAr ? 'الكتالوج' : 'Catalog', to: '/admin/products' },
      { label: isAr ? 'المنتجات' : 'Products', to: '/admin/products' },
      {
        label: isEditMode
          ? isAr
            ? 'تعديل المنتج'
            : 'Edit Product'
          : isAr
            ? 'منتج جديد'
            : 'New Product',
      },
    ]"
    active-nav="products"
  >
    <div class="product-editor-page">
      <!-- Title & Action Bar -->
      <div class="editor-header">
        <div class="header-details">
          <h1 class="page-title">
            {{
              isEditMode
                ? isAr
                  ? 'تعديل المنتج'
                  : 'Edit Product'
                : isAr
                  ? 'إضافة منتج جديد للكتالوج'
                  : 'New Product'
            }}
          </h1>
          <p v-if="isEditMode && (form.name.en || form.name.ar)" class="page-product-subtitle">
            {{ isAr ? form.name.ar || form.name.en : form.name.en || form.name.ar }}
          </p>
        </div>

        <div class="header-actions">
          <RouterLink
            v-if="isEditMode && (form.slug || productId)"
            :to="`/product/${form.slug || productId}`"
            target="_blank"
            class="btn-secondary"
          >
            <span class="material-symbols-outlined icon-sm">open_in_new</span>
            <span>{{ isAr ? 'عرض في المتجر' : 'View in Store' }}</span>
          </RouterLink>

          <RouterLink to="/admin/products" class="btn-secondary">
            <span class="material-symbols-outlined icon-sm">close</span>
            <span>{{ isAr ? 'تراجع' : 'Discard' }}</span>
          </RouterLink>

          <button class="btn-primary" :disabled="isSaving" @click="handleSubmit">
            <span class="material-symbols-outlined icon-sm">publish</span>
            <span>{{
              isSaving
                ? isAr
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : isAr
                  ? 'حفظ ونشر المنتج'
                  : 'Save & Publish Product'
            }}</span>
          </button>
        </div>
      </div>

      <div v-if="isLoading" class="loading-state">
        <span class="material-symbols-outlined spinner">progress_activity</span>
        <span>{{ isAr ? 'جاري تحميل تفاصيل المنتج...' : 'Loading product details...' }}</span>
      </div>

      <div v-else class="editor-grid">
        <!-- Main Form Column (Left) -->
        <div class="form-main-col">
          <!-- 1. Core Identity & Hierarchy -->
          <div class="form-card">
            <div class="card-header">
              <div class="card-title-wrap">
                <span class="accent-bar"></span>
                <h2 class="card-title">
                  {{ isAr ? '1. البيانات الأساسية والتصنيف' : '1. Core Details & Category' }}
                </h2>
              </div>
            </div>

            <div class="card-body">
              <div class="fields-grid">
                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'اسم المنتج [الإنجليزية] *' : 'Product Title [English] *'
                  }}</label>
                  <input
                    v-model="form.name.en"
                    type="text"
                    placeholder="e.g. Hylumen 10W Deep Anti-Glare Downlight"
                    class="text-input"
                    @input="onTitleChange"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'اسم المنتج [العربية] *' : 'Product Title [Arabic] *'
                  }}</label>
                  <input
                    v-model="form.name.ar"
                    type="text"
                    dir="rtl"
                    placeholder="مثال: سبوت لايت مانع للتوهج هيلومين 10 واط"
                    class="text-input text-right"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{ isAr ? 'العلامة التجارية *' : 'Brand *' }}</label>
                  <AdminSelect
                    :model-value="form.brand"
                    :placeholder="isAr ? 'اختر الماركة' : 'Select brand'"
                    :options="
                      brands.map((b) => ({
                        value: b._id,
                        label:
                          typeof b.name === 'object'
                            ? isAr
                              ? b.name.ar || b.name.en
                              : b.name.en
                            : b.name,
                      }))
                    "
                    @update:model-value="form.brand = String($event ?? '')"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{ isAr ? 'التصنيف الرئيسي *' : 'Category *' }}</label>
                  <AdminSelect
                    :model-value="selectedMainCategoryId"
                    :placeholder="isAr ? 'اختر التصنيف الرئيسي' : 'Select category'"
                    :options="mainCategoryOptions"
                    @update:model-value="onMainCategorySelect"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'التصنيف الفرعي (اختياري)' : 'Subcategory (Optional)'
                  }}</label>
                  <AdminSelect
                    :model-value="selectedSubcategoryId"
                    :placeholder="isAr ? '-- بدون تصنيف فرعي --' : '-- Optional subcategory --'"
                    :options="subcategoryOptions"
                    @update:model-value="onSubcategorySelect"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'رمز الموديل الأساسي (SKU)' : 'Base Model SKU Code'
                  }}</label>
                  <input
                    v-model="form.baseSku"
                    type="text"
                    placeholder="KZ-HYL-10W"
                    class="text-input font-mono"
                  />
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'الرابط الدائم (Slug) *' : 'Storefront URL Slug *'
                  }}</label>
                  <input
                    v-model="form.slug"
                    type="text"
                    placeholder="hylumen-10w-deep-anti-glare"
                    class="text-input font-mono"
                  />
                </div>
              </div>

              <div class="textarea-grid mt-4">
                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'وصف المنتج [الإنجليزية]' : 'Product Description [English]'
                  }}</label>
                  <textarea
                    v-model="form.description.en"
                    rows="3"
                    class="textarea-input"
                    placeholder="Deep recessed anti-glare downlight for residential and commercial lighting..."
                  ></textarea>
                </div>

                <div class="input-block">
                  <label class="field-label">{{
                    isAr ? 'وصف المنتج [العربية]' : 'Product Description [Arabic]'
                  }}</label>
                  <textarea
                    v-model="form.description.ar"
                    rows="3"
                    dir="rtl"
                    class="textarea-input text-right"
                    placeholder="داون لايت غاطس مانع للتوهج مصمم لتوفير راحة بصرية فائقة للمنازل والمحلات التجارية..."
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- 2. Category & Technical Specifications -->
          <div class="form-card">
            <div class="card-header">
              <div class="card-title-wrap">
                <span class="accent-bar"></span>
                <h2 class="card-title">
                  {{
                    isAr
                      ? '2. المواصفات الفنية المرتبطة بالتصنيف'
                      : '2. Category & Technical Specifications'
                  }}
                </h2>
              </div>
            </div>

            <div class="card-body">
              <div v-if="!form.category" class="spec-empty-state">
                {{
                  isAr
                    ? 'اختر التصنيف الرئيسي أو الفرعي أعلاه لعرض مواصفات هذا القسم.'
                    : 'Select a category above to display the specification fields for this product.'
                }}
              </div>

              <div v-else-if="productLevelAttributes.length > 0" class="fields-grid">
                <div v-for="attr in productLevelAttributes" :key="attr.code" class="input-block">
                  <label class="field-label">
                    {{ isAr ? attr.label.ar : attr.label.en }}
                    <span v-if="formatAttrUnitSuffix(attr)">
                      ({{ formatAttrUnitSuffix(attr) }})
                    </span>
                  </label>

                  <!-- Multi-Value List (Checkboxes) -->
                  <div v-if="attr.type === 'multi_enum'" class="multi-enum-box">
                    <div v-if="attr.options.length > 0" class="multi-enum-grid">
                      <label
                        v-for="opt in attr.options"
                        :key="opt.value"
                        class="multi-enum-chip"
                        :class="{ 'is-checked': isMultiSpecSelected(attr.code, opt.value) }"
                      >
                        <input
                          type="checkbox"
                          class="cb-input"
                          :checked="isMultiSpecSelected(attr.code, opt.value)"
                          @change="toggleMultiSpecValue(attr.code, opt.value)"
                        />
                        <span>{{ isAr ? opt.label.ar || opt.label.en : opt.label.en }}</span>
                      </label>
                    </div>
                    <input
                      v-else
                      type="text"
                      class="text-input"
                      :placeholder="
                        isAr ? 'أدخل القيم مفصولة بفاصلة...' : 'Comma-separated values...'
                      "
                      :value="getMultiSpecValues(attr.code).join(', ')"
                      @change="onMultiSpecCommaInput(attr.code, $event)"
                    />
                  </div>

                  <!-- Single Option List (Enum) -->
                  <AdminSelect
                    v-else-if="
                      (attr.type === 'enum' || attr.code === 'ugr') && attr.options.length > 0
                    "
                    :model-value="String(dynamicSpecs[attr.code] ?? '')"
                    :placeholder="isAr ? '-- غير محدد --' : '-- Not Set --'"
                    :options="[
                      { value: '', label: isAr ? '-- غير محدد --' : '-- Not Set --' },
                      ...attr.options.map((opt) => ({
                        value: opt.value,
                        label: isAr ? opt.label.ar || opt.label.en : opt.label.en,
                      })),
                    ]"
                    @update:model-value="setDynamicSpecValue(attr.code, $event)"
                  />

                  <!-- Boolean (Yes / No) -->
                  <label v-else-if="attr.type === 'boolean'" class="checkbox-label mt-2">
                    <input
                      :checked="Boolean(dynamicSpecs[attr.code])"
                      type="checkbox"
                      class="cb-input"
                      @change="onBooleanSpecInput(attr.code, $event)"
                    />
                    <span>{{
                      Boolean(dynamicSpecs[attr.code]) ? (isAr ? 'نعم' : 'Yes') : isAr ? 'لا' : 'No'
                    }}</span>
                  </label>

                  <!-- Numeric (pure number input + optional unit suffix badge) -->
                  <div v-else-if="attr.type === 'number'" class="input-with-unit">
                    <input
                      v-model.number="dynamicSpecs[attr.code]"
                      type="number"
                      step="any"
                      min="0"
                      class="text-input flex-1"
                    />
                    <span
                      v-if="attr.unit && (isAr ? attr.unit.ar || attr.unit.en : attr.unit.en)"
                      class="unit-suffix"
                    >
                      {{ isAr ? attr.unit.ar || attr.unit.en : attr.unit.en }}
                    </span>
                  </div>

                  <input v-else v-model="dynamicSpecs[attr.code]" type="text" class="text-input" />
                </div>
              </div>

              <div v-else class="spec-empty-state">
                <span>
                  {{
                    isAr
                      ? 'لا توجد مواصفات مسندة لهذا التصنيف حتى الآن.'
                      : 'No product-level specifications assigned to this category yet.'
                  }}
                </span>
                <RouterLink to="/admin/categories" class="spec-manage-link">
                  {{ isAr ? 'إدارة خصائص التصنيف ←' : 'Configure Category Specs →' }}
                </RouterLink>
              </div>
            </div>
          </div>

          <!-- 3. Dynamic Variant Matrix Table -->
          <div class="form-card">
            <div class="card-header">
              <div class="card-title-wrap">
                <span class="accent-bar"></span>
                <h2 class="card-title">
                  {{
                    isAr
                      ? '3. خيارات المنتج ومخزون المستودعات'
                      : '3. Product Variants & Warehouse Stock'
                  }}
                </h2>
              </div>
              <button class="btn-secondary btn-sm" @click="addVariant">
                <span class="material-symbols-outlined icon-xs">add</span>
                <span>{{ isAr ? '+ إضافة خيار (SKU)' : 'Add Variant SKU' }}</span>
              </button>
            </div>

            <div class="card-body">
              <div v-if="warehouses.length === 0" class="warehouse-empty-banner">
                <span>
                  {{
                    isAr
                      ? 'لا توجد مستودعات مضافة بعد. سيتم احتساب مخزون المنتج 0 (غير متوفر) حتى تضيف مستودعاً.'
                      : 'No warehouses configured yet. Stock totals default to 0 (Out of Stock) until you add a warehouse.'
                  }}
                </span>
                <RouterLink to="/admin/settings/business" class="spec-manage-link">
                  {{ isAr ? 'إدارة المستودعات ←' : 'Configure Warehouses →' }}
                </RouterLink>
              </div>

              <div v-if="form.variants.length === 0" class="empty-variants">
                {{
                  isAr
                    ? 'لم تتم إضافة أي خيارات. انقر على "+ إضافة خيار (SKU)" لتهيئة الخيارات المتاحة.'
                    : 'No variants added. Click "Add Variant SKU" to configure SKU options.'
                }}
              </div>

              <div v-else class="variants-table-wrap">
                <table class="variants-table">
                  <thead>
                    <tr>
                      <th class="col-sku">{{ isAr ? 'رمز SKU' : 'SKU Code' }}</th>
                      <th v-for="axis in variantAxisAttributes" :key="axis.code" class="col-axis">
                        {{ isAr ? axis.label.ar || axis.label.en : axis.label.en }}
                        <span v-if="formatAttrUnitSuffix(axis)">
                          ({{ formatAttrUnitSuffix(axis) }})
                        </span>
                      </th>
                      <th class="col-num">{{ isAr ? 'فرق السعر' : 'Price Adj.' }}</th>
                      <th v-for="wh in warehouses" :key="wh._id" class="col-wh">
                        {{ localeStore.localize(wh.name, wh.code) }}
                      </th>
                      <th class="col-act">{{ isAr ? 'حذف' : 'Action' }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(v, idx) in form.variants" :key="idx">
                      <td>
                        <input
                          v-model="v.sku"
                          type="text"
                          class="table-input table-sku font-mono"
                        />
                      </td>
                      <td v-for="axis in variantAxisAttributes" :key="axis.code">
                        <AdminSelect
                          v-if="axis.type === 'boolean'"
                          :model-value="getVariantAxisValue(v, axis)"
                          size="sm"
                          :min-menu-width="140"
                          style="min-width: 120px"
                          :options="[
                            { value: '', label: isAr ? 'غير محدد' : 'N/A' },
                            { value: 'true', label: isAr ? 'نعم' : 'Yes' },
                            { value: 'false', label: isAr ? 'لا' : 'No' },
                          ]"
                          @update:model-value="setVariantAxisValue(v, axis, $event)"
                        />
                        <AdminSelect
                          v-else-if="axis.options && axis.options.length > 0"
                          :model-value="getVariantAxisValue(v, axis)"
                          size="sm"
                          :min-menu-width="165"
                          style="min-width: 135px"
                          :options="[
                            { value: '', label: isAr ? 'غير محدد' : 'N/A' },
                            ...axis.options.map((opt) => ({
                              value: opt.value,
                              label: isAr ? opt.label.ar || opt.label.en : opt.label.en,
                            })),
                          ]"
                          @update:model-value="setVariantAxisValue(v, axis, $event)"
                        />
                        <input
                          v-else
                          :type="axis.type === 'number' ? 'number' : 'text'"
                          class="table-input table-axis-input"
                          :value="getVariantAxisValue(v, axis)"
                          @input="onVariantAxisInput(v, axis, $event)"
                        />
                      </td>
                      <td>
                        <input
                          v-model.number="v.priceAdjustment"
                          type="number"
                          class="table-input table-num-input"
                        />
                      </td>
                      <td v-for="wh in warehouses" :key="wh._id">
                        <input
                          :value="getVariantWarehouseQty(v, wh)"
                          type="number"
                          min="0"
                          class="table-input table-num-input font-semibold"
                          @input="onVariantWarehouseStockInput(v, wh, $event)"
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          class="btn-del-variant"
                          :title="isAr ? 'حذف الخيار' : 'Remove Variant'"
                          @click="removeVariant(idx)"
                        >
                          <span class="material-symbols-outlined icon-xs">close</span>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- 4. Media & Specifier Downloads -->
          <div class="form-card">
            <div class="card-header">
              <div class="card-title-wrap">
                <span class="accent-bar"></span>
                <h2 class="card-title">
                  {{
                    isAr
                      ? '4. وسائط المنتج وملف المواصفات الفنية'
                      : '4. Media & Technical Specifier Downloads'
                  }}
                </h2>
              </div>
            </div>

            <div class="card-body">
              <!-- Optional Hover Secondary Image Feature & Swap Controls -->
              <div class="hover-feature-bar">
                <label class="checkbox-label">
                  <input v-model="form.enableHoverImage" type="checkbox" class="cb-input" />
                  <span class="hover-toggle-label">
                    {{
                      isAr
                        ? 'تفعيل تبديل الصورة الثانوية عند التمرير بالماوس على بطاقة المنتج'
                        : 'Enable Secondary Hover Image Swap on Product Card'
                    }}
                  </span>
                </label>

                <button
                  type="button"
                  class="btn-secondary btn-sm"
                  :disabled="!canSwapImages"
                  @click="swapPrimaryAndSecondaryImages"
                >
                  <span class="material-symbols-outlined icon-xs">swap_horiz</span>
                  <span>{{ isAr ? 'تبديل الرئيسية ⇄ الثانوية' : 'Swap Primary ⇄ Secondary' }}</span>
                </button>
              </div>

              <div class="media-grid">
                <!-- Primary Image Upload & URL -->
                <div class="media-box">
                  <div class="media-box-header">
                    <span class="media-title">{{
                      isAr ? 'الصورة الرئيسية للمنتج' : 'Primary Image (Default Display)'
                    }}</span>
                    <span class="media-role-badge media-role-badge--primary">{{
                      isAr ? 'أساسية' : 'PRIMARY'
                    }}</span>
                  </div>
                  <div class="image-drop-area">
                    <img
                      v-if="imagePreview"
                      :src="resolvePreviewUrl(imagePreview)"
                      class="preview-img"
                      alt="Primary Image Preview"
                    />
                    <div v-else class="drop-placeholder">
                      <span class="material-symbols-outlined drop-icon">image</span>
                      <span>{{
                        isAr
                          ? 'اختر صورة للمنتج (تُحفظ بصيغة WebP)'
                          : 'Upload 1600px WebP render or paste URL'
                      }}</span>
                    </div>
                  </div>
                  <input
                    v-model="form.imageUrl"
                    type="text"
                    class="text-input font-mono"
                    :placeholder="
                      isAr
                        ? 'رابط الصورة الرئيسية (URL)...'
                        : 'Primary image URL (https://... or /uploads/...)'
                    "
                    @input="onPrimaryUrlInput"
                  />
                  <div class="upload-trigger-row">
                    <input
                      ref="primaryFileInput"
                      type="file"
                      accept="image/*"
                      class="sr-file-input"
                      @change="onImageSelected"
                    />
                    <button
                      type="button"
                      class="btn-upload-square"
                      @click="primaryFileInput?.click()"
                    >
                      <span class="material-symbols-outlined icon-xs">upload</span>
                      <span>{{ isAr ? 'اختيار صورة من الجهاز' : 'Upload Image File' }}</span>
                    </button>
                    <button
                      v-if="imagePreview || form.imageUrl"
                      type="button"
                      class="btn-upload-square"
                      :title="isAr ? 'نقل إلى المعرض' : 'Move to Gallery'"
                      @click="movePrimaryToGallery"
                    >
                      <span>{{ isAr ? 'إلى المعرض' : 'To Gallery' }}</span>
                    </button>
                    <span v-if="imageFile" class="file-picked-name">{{ imageFile.name }}</span>
                  </div>
                </div>

                <!-- Secondary Hover Image Upload & URL -->
                <div class="media-box">
                  <div class="media-box-header">
                    <span class="media-title">{{
                      isAr ? 'الصورة الثانوية (عند التمرير)' : 'Secondary Image (On Hover)'
                    }}</span>
                    <span
                      class="media-role-badge"
                      :class="
                        form.enableHoverImage ? 'media-role-badge--active' : 'media-role-badge--off'
                      "
                    >
                      {{
                        form.enableHoverImage
                          ? isAr
                            ? 'التبديل مفعل'
                            : 'HOVER ON'
                          : isAr
                            ? 'معطل'
                            : 'HOVER OFF'
                      }}
                    </span>
                  </div>
                  <div class="image-drop-area">
                    <img
                      v-if="hoverImagePreview"
                      :src="resolvePreviewUrl(hoverImagePreview)"
                      class="preview-img"
                      alt="Secondary Hover Image Preview"
                    />
                    <div v-else class="drop-placeholder">
                      <span class="material-symbols-outlined drop-icon">flip</span>
                      <span>{{
                        isAr
                          ? 'صورة إضافية تظهر عند تمرير المؤشر على البطاقة'
                          : 'Optional alternate angle shown when hovering card'
                      }}</span>
                    </div>
                  </div>
                  <div class="url-clear-row">
                    <input
                      v-model="form.hoverImageUrl"
                      type="text"
                      class="text-input font-mono flex-1"
                      :placeholder="
                        isAr
                          ? 'رابط الصورة الثانوية (URL)...'
                          : 'Secondary image URL (https://... or /uploads/...)'
                      "
                      @input="onHoverUrlInput"
                    />
                    <button
                      v-if="hoverImagePreview || form.hoverImageUrl"
                      type="button"
                      class="btn-clear-media"
                      :title="isAr ? 'مسح الصورة الثانوية' : 'Clear secondary image'"
                      @click="clearHoverImage"
                    >
                      ✕
                    </button>
                  </div>
                  <div class="upload-trigger-row">
                    <input
                      ref="hoverFileInput"
                      type="file"
                      accept="image/*"
                      class="sr-file-input"
                      @change="onHoverImageSelected"
                    />
                    <button
                      type="button"
                      class="btn-upload-square"
                      @click="hoverFileInput?.click()"
                    >
                      <span class="material-symbols-outlined icon-xs">upload</span>
                      <span>{{ isAr ? 'اختيار صورة من الجهاز' : 'Upload Hover Image' }}</span>
                    </button>
                    <button
                      v-if="hoverImagePreview || form.hoverImageUrl"
                      type="button"
                      class="btn-upload-square"
                      :title="isAr ? 'نقل إلى المعرض' : 'Move to Gallery'"
                      @click="moveSecondaryToGallery"
                    >
                      <span>{{ isAr ? 'إلى المعرض' : 'To Gallery' }}</span>
                    </button>
                    <span v-if="hoverImageFile" class="file-picked-name">{{
                      hoverImageFile.name
                    }}</span>
                  </div>
                </div>
              </div>

              <!-- Additional Product Gallery Images (Unlimited for Product Page) -->
              <div class="media-box gallery-manager-box">
                <div class="media-box-header">
                  <span class="media-title">{{
                    isAr
                      ? `صور المعرض الإضافية (${galleryItems.length})`
                      : `Additional Gallery Images (${galleryItems.length})`
                  }}</span>
                  <span class="media-role-badge media-role-badge--off">{{
                    isAr ? 'صفحة المنتج' : 'PRODUCT PAGE GALLERY'
                  }}</span>
                </div>
                <p class="gallery-hint">
                  {{
                    isAr
                      ? 'أضف أي عدد من الصور الإضافية ليتمكن العملاء من تصفح جميع زوايا المنتج في صفحته.'
                      : 'Add as many extra photos as needed so shoppers can browse all product angles on the product page.'
                  }}
                </p>

                <div class="gallery-controls-row">
                  <input
                    ref="galleryFileInput"
                    type="file"
                    accept="image/*"
                    multiple
                    class="sr-file-input"
                    @change="onGalleryFilesSelected"
                  />
                  <button
                    type="button"
                    class="btn-upload-square"
                    @click="galleryFileInput?.click()"
                  >
                    <span class="material-symbols-outlined icon-xs">add_photo_alternate</span>
                    <span>{{ isAr ? 'رفع صور متعددة' : 'Upload Gallery Images' }}</span>
                  </button>

                  <div class="url-clear-row flex-1">
                    <input
                      v-model="galleryUrlInput"
                      type="text"
                      class="text-input font-mono flex-1"
                      :placeholder="
                        isAr
                          ? 'أو الصق رابط صورة إضافية (URL)...'
                          : 'Or paste gallery image URL (https://... or /uploads/...)'
                      "
                      @keydown.enter.prevent="addGalleryUrl"
                    />
                    <button type="button" class="btn-secondary btn-sm" @click="addGalleryUrl">
                      {{ isAr ? 'إضافة رابط' : 'Add URL' }}
                    </button>
                  </div>
                </div>

                <div v-if="galleryItems.length > 0" class="gallery-thumb-grid">
                  <div
                    v-for="(item, idx) in galleryItems"
                    :key="item.id"
                    class="gallery-thumb-card"
                  >
                    <div class="gallery-thumb-frame">
                      <img
                        :src="resolvePreviewUrl(item.preview)"
                        :alt="`Gallery image ${idx + 1}`"
                        class="gallery-thumb-img"
                      />
                      <span class="gallery-index-badge">#{{ idx + 1 }}</span>
                    </div>
                    <div class="gallery-thumb-actions">
                      <button
                        type="button"
                        class="btn-gal-step"
                        :title="isAr ? 'تعيين كصورة رئيسية (الأولى)' : 'Set as Primary (1st)'"
                        @click="setGalleryItemAsPrimary(idx)"
                      >
                        {{ isAr ? 'رئيسية' : '1st' }}
                      </button>
                      <button
                        type="button"
                        class="btn-gal-step"
                        :title="
                          isAr ? 'تعيين كصورة ثانوية (عند التمرير)' : 'Set as Secondary Hover'
                        "
                        @click="setGalleryItemAsSecondary(idx)"
                      >
                        {{ isAr ? 'ثانوية' : '2nd' }}
                      </button>
                      <button
                        type="button"
                        class="btn-gal-step"
                        :disabled="idx === 0"
                        :title="isAr ? 'نقل للأمام' : 'Move earlier'"
                        @click="moveGalleryItem(idx, -1)"
                      >
                        {{ isAr ? '→' : '←' }}
                      </button>
                      <button
                        type="button"
                        class="btn-gal-step"
                        :disabled="idx === galleryItems.length - 1"
                        :title="isAr ? 'نقل للخلف' : 'Move later'"
                        @click="moveGalleryItem(idx, 1)"
                      >
                        {{ isAr ? '←' : '→' }}
                      </button>
                      <button
                        type="button"
                        class="btn-gal-del"
                        :title="isAr ? 'حذف الصورة' : 'Remove image'"
                        @click="removeGalleryItem(idx)"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- PDF Cut-sheet Upload -->
              <div class="media-box">
                <span class="media-title">{{
                  isAr ? 'نشرة المواصفات والكتالوج الفني (PDF)' : 'Product Data Sheet (PDF)'
                }}</span>
                <div class="pdf-drop-area">
                  <span class="material-symbols-outlined drop-icon text-gold">picture_as_pdf</span>
                  <span v-if="pdfFileName || form.specSheetPdfUrl" class="pdf-file-name">
                    {{ pdfFileName || form.specSheetPdfUrl }}
                  </span>
                  <span v-else class="pdf-hint">{{
                    isAr
                      ? 'أرفق ملف المواصفات الفنية للمنتج بصيغة PDF'
                      : 'Attach technical product specification sheet (PDF)'
                  }}</span>
                </div>
                <div class="upload-trigger-row mt-2">
                  <input
                    ref="pdfFileInput"
                    type="file"
                    accept="application/pdf"
                    class="sr-file-input"
                    @change="onPdfSelected"
                  />
                  <button type="button" class="btn-upload-square" @click="pdfFileInput?.click()">
                    <span class="material-symbols-outlined icon-xs">upload_file</span>
                    <span>{{ isAr ? 'اختيار ملف PDF' : 'Upload PDF File' }}</span>
                  </button>
                  <span v-if="pdfFileName" class="file-picked-name">{{ pdfFileName }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar Summary Column (Right) -->
        <div class="form-side-col">
          <!-- Pricing & Tax Compliance -->
          <div class="side-card">
            <div class="side-header">
              <div class="side-title-wrap">
                <span class="accent-bar"></span>
                <h3 class="side-title">
                  {{ isAr ? 'التسعير وضريبة القيمة المضافة' : 'Pricing & Saudi Tax' }}
                </h3>
              </div>
            </div>

            <div class="side-body">
              <div class="input-block">
                <label class="field-label">{{
                  isAr ? 'السعر الأساسي شامل الضريبة (ر.س) *' : 'Base Retail List Price (SAR) *'
                }}</label>
                <input
                  v-model.number="form.basePrice"
                  type="number"
                  min="0"
                  step="0.01"
                  class="text-input font-price"
                />
              </div>

              <div class="vat-info-box">
                <span class="vat-label">{{
                  isAr
                    ? `ضريبة القيمة المضافة ${activeTaxRate}% (هيئة الزكاة والضريبة والجمارك)`
                    : `${activeTaxRate}% Standard ZATCA VAT`
                }}</span>
                <span class="vat-val"
                  >{{ vatAmount.toFixed(2) }}
                  {{ isAr ? 'ر.س محتسبة ضمن السعر الإجمالي' : 'SAR included in list price' }}</span
                >
              </div>
            </div>
          </div>

          <!-- Store Warehouse Allocations -->
          <div class="side-card">
            <div class="side-header">
              <div class="side-title-wrap">
                <span class="accent-bar"></span>
                <h3 class="side-title">
                  {{ isAr ? 'توزيع المخزون في المستودعات' : 'Warehouse Stock Summary' }}
                </h3>
              </div>
            </div>

            <div class="side-body">
              <div v-for="wh in warehouses" :key="wh._id" class="hub-row">
                <div class="hub-meta">
                  <span class="hub-name">{{ localeStore.localize(wh.name, wh.code) }}</span>
                  <span v-if="wh.city?.en || wh.city?.ar" class="hub-tag">
                    {{ localeStore.localize(wh.city, wh.city?.en || wh.city?.ar || '') }}
                  </span>
                </div>
                <span class="hub-count">
                  {{ getWarehouseTotalStock(wh) }} {{ isAr ? 'قطعة' : 'Units' }}
                </span>
              </div>

              <div v-if="warehouses.length === 0" class="warehouse-empty-side">
                {{
                  isAr
                    ? 'لا توجد مستودعات نشطة. أضف مستودعاً في إعدادات العمل.'
                    : 'No active warehouses configured.'
                }}
              </div>

              <div class="total-stock-banner">
                <span>{{
                  isAr ? 'إجمالي المخزون المتاح للبيع:' : 'Total Available Inventory:'
                }}</span>
                <span class="total-stock-num"
                  >{{ totalStockCalculated }} {{ isAr ? 'قطعة' : 'Units' }}</span
                >
              </div>
            </div>
          </div>

          <!-- Publication Status -->
          <div class="side-card">
            <div class="side-header">
              <div class="side-title-wrap">
                <span class="accent-bar"></span>
                <h3 class="side-title">
                  {{ isAr ? 'حالة الظهور والنشر' : 'Visibility & Lifecycle' }}
                </h3>
              </div>
            </div>

            <div class="side-body">
              <div class="input-block">
                <label class="field-label">{{
                  isAr ? 'حالة النشر في المتجر' : 'Publication Status'
                }}</label>
                <AdminSelect
                  :model-value="form.status"
                  :options="[
                    {
                      value: 'active',
                      label: isAr
                        ? 'نشط (معروض في المتجر للعملاء)'
                        : 'Active (Visible in Storefront)',
                    },
                    {
                      value: 'draft',
                      label: isAr ? 'مسودة (خاص بالموظفين)' : 'Draft (Staff Only)',
                    },
                    {
                      value: 'archived',
                      label: isAr ? 'مؤرشف (غير معروض)' : 'Archived (Unlisted)',
                    },
                  ]"
                  @update:model-value="setProductStatus"
                />
              </div>

              <label class="checkbox-label mt-3">
                <input v-model="form.isFeatured" type="checkbox" class="cb-input" />
                <span>{{
                  isAr
                    ? 'منتج مميز (إبراز في المقدمة)'
                    : 'Featured Item (Pin in Featured Sort & Home)'
                }}</span>
              </label>

              <div class="input-block mt-3">
                <label class="field-label">{{
                  isAr ? 'أولوية الظهور في المميز' : 'Featured Display Priority'
                }}</label>
                <input
                  v-model.number="form.featuredRank"
                  type="number"
                  min="0"
                  class="text-input font-mono"
                  placeholder="0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.product-editor-page {
  padding: 32px;
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.editor-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e5e0dc;
}

@media (min-width: 768px) {
  .editor-header {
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
  margin: 0;
}

.page-product-subtitle {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: #5c554e;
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
  text-decoration: none;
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

/* Layout Grid */
.editor-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

@media (min-width: 1024px) {
  .editor-grid {
    grid-template-columns: 8fr 4fr;
  }
}

.form-main-col {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-side-col {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Cards */
.form-card,
.side-card {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.card-header,
.side-header {
  padding: 16px 20px;
  border-bottom: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title-wrap,
.side-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.accent-bar {
  width: 4px;
  height: 16px;
  background-color: var(--color-accent, #c5a880);
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #111111;
}

.side-title {
  font-size: 14px;
  font-weight: 600;
  color: #111111;
}

.req-badge {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 2px 8px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  color: #777777;
}

.card-body,
.side-body {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Form Controls */
.fields-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 640px) {
  .fields-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.textarea-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 640px) {
  .textarea-grid {
    grid-template-columns: 1fr 1fr;
  }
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

.text-input,
.select-input {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #e5e0dc;
  background-color: #f6f3f2;
  font-size: 12px;
  color: #111111;
  border-radius: 0;
}

.text-input:focus,
.select-input:focus,
.textarea-input:focus {
  outline: none;
  border-color: var(--color-accent, #c5a880);
}

.textarea-input {
  padding: 10px 12px;
  border: 1px solid #e5e0dc;
  background-color: #f6f3f2;
  font-size: 12px;
  color: #111111;
  resize: vertical;
  border-radius: 0;
}

.font-price {
  font-size: 16px;
  font-weight: 700;
}

.text-right {
  text-align: right;
}

/* Variants Table */
.variants-table-wrap {
  overflow-x: auto;
}

.variants-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
  text-align: start;
}

.variants-table thead {
  background-color: #f6f3f2;
  border-bottom: 1px solid #e5e0dc;
}

.variants-table th {
  padding: 10px 10px;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #777777;
  white-space: nowrap;
}

.variants-table td {
  padding: 10px 8px;
  border-bottom: 1px solid #e5e0dc;
  vertical-align: middle;
}

.col-sku {
  min-width: 155px;
}

.col-axis {
  min-width: 140px;
}

.col-num,
.col-wh {
  min-width: 108px;
}

.col-act {
  width: 54px;
}

.table-input {
  width: 100%;
  min-width: 96px;
  height: 34px;
  padding: 0 10px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  font-size: 12px;
  border-radius: 0;
}

.table-sku {
  min-width: 150px;
}

.table-num-input {
  min-width: 96px;
}

.table-axis-input {
  min-width: 120px;
}

.spec-empty-state,
.warehouse-empty-banner {
  padding: 14px 16px;
  background: #f9f7f5;
  border: 1px solid #e5e0dc;
  font-size: 12px;
  color: #5c544d;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.warehouse-empty-side {
  font-size: 12px;
  color: #6b635b;
  padding: 8px 0;
}

.spec-manage-link {
  color: #121110;
  font-weight: 700;
  text-decoration: underline;
}

.multi-enum-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.multi-enum-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid #d5cec6;
  background: #ffffff;
  font-size: 12px;
  cursor: pointer;
  border-radius: 0;
}

.multi-enum-chip.is-checked {
  border-color: #121110;
  background: #f5f2ed;
  font-weight: 600;
}

.input-with-unit {
  display: flex;
  align-items: stretch;
}

.input-with-unit .text-input {
  flex: 1;
  min-width: 0;
}

.unit-suffix {
  display: inline-flex;
  align-items: center;
  padding: 0 10px;
  background: #ece7e2;
  border: 1px solid #e5e0dc;
  border-inline-start: none;
  font-size: 11px;
  font-weight: 700;
  color: #4b443e;
}

.upload-trigger-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.sr-file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.btn-upload-square {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background-color: #ffffff;
  color: #121110;
  border: 1px solid #121110;
  border-radius: 0;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.btn-upload-square:hover {
  background-color: #f5f2ed;
}

.file-picked-name {
  font-family: monospace;
  font-size: 11px;
  color: #2f5e2e;
  background: #f4f7f2;
  border: 1px solid #b4c9aa;
  padding: 4px 8px;
}

.btn-del-variant {
  background: transparent;
  border: none;
  color: #991b1b;
  cursor: pointer;
  padding: 4px;
}

/* Media Uploads */
.hover-feature-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  border-radius: 0;
}

.hover-toggle-label {
  font-size: 12px;
  font-weight: 600;
  color: #111111;
}

.media-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 640px) {
  .media-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.media-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.media-box-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.media-role-badge {
  font-size: 9px;
  font-weight: 700;
  padding: 2px 6px;
  letter-spacing: 0.5px;
  border-radius: 0;
}

.media-role-badge--primary {
  background-color: #111111;
  color: #ffffff;
}

.media-role-badge--active {
  background-color: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.media-role-badge--off {
  background-color: #f3f4f6;
  color: #6b7280;
  border: 1px solid #e5e7eb;
}

.url-clear-row {
  display: flex;
  gap: 6px;
  align-items: stretch;
}

.flex-1 {
  flex: 1;
  min-width: 0;
}

.btn-clear-media {
  width: 38px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  color: #991b1b;
  cursor: pointer;
  border-radius: 0;
}

.media-title {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #111111;
}

.image-drop-area,
.pdf-drop-area {
  height: 140px;
  border: 2px dashed #e5e0dc;
  background-color: #f6f3f2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  text-align: center;
}

.preview-img {
  max-height: 100%;
  max-width: 100%;
  object-fit: contain;
}

.drop-icon {
  font-size: 32px;
  color: #888888;
}

.pdf-file-name {
  font-family: monospace;
  font-size: 11px;
  color: #166534;
  word-break: break-all;
}

.pdf-hint {
  font-size: 11px;
  color: #777777;
}

.gallery-manager-box {
  padding-top: 12px;
  border-top: 1px solid #e5e0dc;
}

.gallery-hint {
  font-size: 11px;
  color: #6b635b;
  margin: 0;
}

.gallery-controls-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.gallery-thumb-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 10px;
  margin-top: 8px;
}

.gallery-thumb-card {
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
}

.gallery-thumb-frame {
  position: relative;
  height: 92px;
  background-color: #f6f3f2;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.gallery-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gallery-index-badge {
  position: absolute;
  top: 4px;
  inset-inline-start: 4px;
  background-color: #111111;
  color: #ffffff;
  font-size: 9px;
  font-weight: 700;
  padding: 1px 5px;
}

.gallery-thumb-actions {
  display: flex;
  border-top: 1px solid #e5e0dc;
}

.btn-gal-step,
.btn-gal-del {
  flex: 1;
  border: none;
  background-color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 0;
  cursor: pointer;
}

.btn-gal-step + .btn-gal-step,
.btn-gal-step + .btn-gal-del {
  border-inline-start: 1px solid #e5e0dc;
}

.btn-gal-step:hover:not(:disabled) {
  background-color: #f6f3f2;
}

.btn-gal-step:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.btn-gal-del {
  color: #991b1b;
}

.btn-gal-del:hover {
  background-color: #fef2f2;
}

.file-input {
  font-size: 11px;
}

/* Side Card Items */
.badge-zatca {
  font-size: 10px;
  font-weight: 700;
  background-color: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
  padding: 2px 6px;
}

.vat-info-box {
  padding: 10px 12px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.vat-label {
  font-size: 10px;
  text-transform: uppercase;
  color: #777777;
  font-weight: 600;
}

.vat-val {
  font-size: 12px;
  color: #111111;
  font-weight: 600;
}

.hub-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
}

.hub-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.hub-name {
  font-size: 12px;
  font-weight: 600;
  color: #111111;
}

.hub-tag {
  font-size: 10px;
  color: #777777;
  text-transform: uppercase;
}

.hub-count {
  font-size: 14px;
  font-weight: 700;
  color: #111111;
}

.total-stock-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background-color: #fcf9f8;
  border: 1px solid var(--color-accent, #c5a880);
  font-size: 12px;
  font-weight: 600;
}

.total-stock-num {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-accent, #c5a880);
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

.icon-sm {
  font-size: 16px;
}
.icon-xs {
  font-size: 14px;
}
.text-gold {
  color: var(--color-accent, #c5a880);
}
</style>
