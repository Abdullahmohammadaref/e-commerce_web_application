<!--
  @view ProductView
  @description Bilingual Product Detail Page (PDP) featuring gallery lightbox zoom,
  PDF spec sheet download, dynamic category-scoped variant selectors, live active-warehouse stock,
  technical specifications table, @unhead/vue schema.org JSON-LD, 410 unavailable guard, and related items.
-->

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useLocaleStore } from '@/stores/locale'
import { useAuthStore } from '@/stores/authStore'
import { useCatalogStore } from '@/stores/catalogStore'
import { useCartStore, computeVariantActiveStock } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import type {
  Product,
  ProductVariant,
  AttributeDefinition,
  Warehouse,
  Category,
  Brand,
} from '@/types/catalog'
import type { SelectedSpecDisplay } from '@/types/cart'
import ItemCard from '@/components/ItemCard.vue'
import IncrementOrDecrementButton from '@/components/IncrementOrDecrementButton.vue'
import NotFoundView from '@/views/404View.vue'
import noImage from '@/assets/images/no-image.svg'

interface UnavailableProductMeta {
  _id: string
  slug?: string
  name?: { ar?: string; en?: string } | string
  category?: Partial<Category> | null
  brand?: Partial<Brand> | null
}

interface VariantAxisOption {
  value: string
  label: { ar: string; en: string }
  colorHex?: string
  hasStock: boolean
}

interface VariantAxisGroup {
  code: string
  label: { ar: string; en: string }
  type: AttributeDefinition['type']
  options: VariantAxisOption[]
}

interface TechnicalSpecRow {
  code: string
  label: { ar: string; en: string }
  valueText: string
}

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const route = useRoute()
const localeStore = useLocaleStore()
const authStore = useAuthStore()
const catalogStore = useCatalogStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()

const isLoading = ref(true)
const isNotFound = ref(false)
const isUnavailable = ref(false)
const unavailableMeta = ref<UnavailableProductMeta | null>(null)
const product = ref<Product | null>(null)
const activeWarehouses = ref<Warehouse[]>([])
const effectiveAttributes = ref<AttributeDefinition[]>([])
const allAttributes = ref<AttributeDefinition[]>([])
const relatedProducts = ref<Product[]>([])

const selectedVariantSku = ref<string>('')
const quantity = ref(1)
const activeImageIndex = ref(0)
const isZoomOpen = ref(false)

const resolveAsset = (img?: string): string => {
  if (!img) return noImage
  if (img.startsWith('http') || img.startsWith('data:')) return img
  const normalized = img.startsWith('/') ? img : `/${img}`
  return `${API_BASE}${normalized}`
}

const readVariantSpecMap = (variant?: ProductVariant | null): Record<string, string> => {
  const result: Record<string, string> = {}
  if (!variant) return result

  const raw = (variant as unknown as { variantSpecs?: unknown }).variantSpecs
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (entry && typeof entry === 'object' && 'k' in entry && 'v' in entry) {
        const k = String((entry as { k: unknown }).k)
        const v = String((entry as { v: unknown }).v)
        if (k && v) result[k] = v
      }
    }
  } else if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (v !== undefined && v !== null && String(v) !== '') {
        result[k] = String(v)
      }
    }
  }

  const legacyVariant = variant as unknown as {
    finish?: string
    cct?: string
    beamAngle?: string
  }
  if (!result.finish && legacyVariant.finish) result.finish = legacyVariant.finish
  if (!result.cct && legacyVariant.cct) result.cct = legacyVariant.cct
  if (!result.beam_angle && legacyVariant.beamAngle) result.beam_angle = legacyVariant.beamAngle

  return result
}

const pickInitialVariant = (prod: Product, warehouses: Warehouse[]): ProductVariant | undefined => {
  const variants = prod.variants || []
  if (variants.length === 0) return undefined
  const inStock = variants.find((v) => computeVariantActiveStock(prod, v, warehouses) > 0)
  return inStock ?? variants[0]
}

const selectedVariant = computed<ProductVariant | undefined>(() => {
  const variants = product.value?.variants || []
  if (variants.length === 0) return undefined
  const found = variants.find((v) => v.sku === selectedVariantSku.value)
  return found ?? variants[0]
})

const attributeMap = computed<Map<string, AttributeDefinition>>(() => {
  const map = new Map<string, AttributeDefinition>()
  for (const attr of allAttributes.value) map.set(attr.code, attr)
  for (const attr of effectiveAttributes.value) map.set(attr.code, attr)
  return map
})

const selectedSpecMap = computed<Record<string, string>>(() =>
  readVariantSpecMap(selectedVariant.value),
)

const resolveOptionMeta = (
  code: string,
  value: string,
): { label: { ar: string; en: string }; colorHex?: string } => {
  const attr = attributeMap.value.get(code)
  const matchedOption = attr?.options?.find(
    (opt) => opt.value.toLowerCase() === value.toLowerCase(),
  )
  if (matchedOption) {
    return {
      label: matchedOption.label,
      ...(matchedOption.colorHex ? { colorHex: matchedOption.colorHex } : {}),
    }
  }
  const unitSuffix = attr?.unit ? ` ${localeStore.localize(attr.unit)}` : ''
  return {
    label: {
      ar: `${value}${unitSuffix}`,
      en: `${value}${unitSuffix}`,
    },
  }
}

const variantAxes = computed<VariantAxisGroup[]>(() => {
  const prod = product.value
  if (!prod || !prod.variants || prod.variants.length === 0) return []

  const keyValues = new Map<string, Set<string>>()
  const specsBySku = new Map<string, Record<string, string>>()

  for (const v of prod.variants) {
    const map = readVariantSpecMap(v)
    specsBySku.set(v.sku, map)
    for (const [k, val] of Object.entries(map)) {
      if (!val) continue
      const set = keyValues.get(k) ?? new Set<string>()
      set.add(val)
      keyValues.set(k, set)
    }
  }

  const orderedCodes: string[] = []
  for (const attr of effectiveAttributes.value) {
    if (keyValues.has(attr.code)) orderedCodes.push(attr.code)
  }
  for (const code of keyValues.keys()) {
    if (!orderedCodes.includes(code)) orderedCodes.push(code)
  }

  const fallbackAxisLabels: Record<string, { ar: string; en: string }> = {
    finish: { ar: 'اللون / التشطيب', en: 'Finish' },
    cct: { ar: 'درجة حرارة اللون', en: 'Color Temperature (CCT)' },
    beam_angle: { ar: 'زاوية الإضاءة', en: 'Beam Angle' },
    wattage: { ar: 'القدرة الكهربائية', en: 'Wattage' },
    size: { ar: 'المقاس', en: 'Size' },
  }

  return orderedCodes.map((code) => {
    const attr = attributeMap.value.get(code)
    const values = Array.from(keyValues.get(code) ?? [])
    const options: VariantAxisOption[] = values.map((val) => {
      const meta = resolveOptionMeta(code, val)
      const hasStock = prod.variants.some((v) => {
        const s = specsBySku.get(v.sku)
        return s?.[code] === val && computeVariantActiveStock(prod, v, activeWarehouses.value) > 0
      })
      return {
        value: val,
        label: meta.label,
        hasStock,
        ...(meta.colorHex ? { colorHex: meta.colorHex } : {}),
      }
    })

    const label = attr?.label ??
      fallbackAxisLabels[code] ?? {
        ar: code,
        en: code.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()),
      }

    return {
      code,
      label,
      type: attr?.type ?? 'select',
      options,
    }
  })
})

const selectAxisOption = (axisCode: string, value: string) => {
  const prod = product.value
  if (!prod || !prod.variants?.length) return

  const targetSpecs = { ...selectedSpecMap.value, [axisCode]: value }
  const variantsWithTarget = prod.variants.filter((v) => readVariantSpecMap(v)[axisCode] === value)
  if (variantsWithTarget.length === 0) return

  // Rank candidates by number of matching current specs, then active stock availability
  let best = variantsWithTarget[0]
  let bestScore = -1
  for (const candidate of variantsWithTarget) {
    const cSpecs = readVariantSpecMap(candidate)
    let score = 0
    for (const [k, v] of Object.entries(targetSpecs)) {
      if (cSpecs[k] === v) score += 2
    }
    if (computeVariantActiveStock(prod, candidate, activeWarehouses.value) > 0) {
      score += 1
    }
    if (score > bestScore) {
      bestScore = score
      best = candidate
    }
  }

  if (best) {
    selectedVariantSku.value = best.sku
  }
}

const activeStock = computed(() => {
  if (!product.value) return 0
  return computeVariantActiveStock(product.value, selectedVariant.value, activeWarehouses.value)
})

const activePrice = computed(() => {
  if (!product.value) return 0
  const base = Number(product.value.basePrice || product.value.price || 0)
  const variant = selectedVariant.value
  if (variant && typeof variant.price === 'number' && variant.price > 0) {
    return variant.price
  }
  const adj = Number((variant as { priceAdjustment?: number } | undefined)?.priceAdjustment || 0)
  return Math.max(0, base + adj)
})

const activeSku = computed(() => {
  if (selectedVariant.value?.sku) return selectedVariant.value.sku
  return product.value?.sku || ''
})

const showWarehouseBreakdown = computed(() => {
  return (
    Boolean(catalogStore.storefrontSettings?.showMultiWarehouseStock) &&
    activeWarehouses.value.length > 0
  )
})

const warehouseStockRows = computed(() => {
  const variant = selectedVariant.value
  return activeWarehouses.value.map((wh) => {
    const entry = variant?.warehouseStock?.find((ws) => {
      const wsWithId = ws as {
        warehouseId?: string | { _id?: string }
        code?: string
        warehouse?: string | { _id?: string }
      }
      const rawRef = wsWithId.warehouseId ?? wsWithId.warehouse
      const wsId = typeof rawRef === 'string' ? rawRef : rawRef?._id || ''
      if (wsId) return String(wsId) === String(wh._id)
      return Boolean(wsWithId.code && wsWithId.code.toLowerCase() === wh.code.toLowerCase())
    })
    return {
      warehouse: wh,
      quantity: entry ? Math.max(0, Number(entry.quantity || 0)) : 0,
    }
  })
})

const galleryImages = computed<string[]>(() => {
  const prod = product.value
  if (!prod) return [noImage]
  const legacyImages = (prod as Product & { images?: string[] }).images || []
  const raw = [
    selectedVariant.value?.image,
    prod.image || prod.thumbnail,
    prod.hoverImage,
    ...(prod.gallery || []),
    ...legacyImages,
  ].filter((item): item is string => Boolean(item && item.trim()))

  const unique: string[] = []
  for (const img of raw) {
    if (!unique.includes(img)) unique.push(img)
  }
  return unique.length > 0 ? unique : [noImage]
})

watch(selectedVariantSku, () => {
  const vImg = selectedVariant.value?.image
  if (vImg) {
    const idx = galleryImages.value.indexOf(vImg)
    activeImageIndex.value = idx >= 0 ? idx : 0
  } else {
    activeImageIndex.value = 0
  }
  if (activeStock.value > 0 && quantity.value > activeStock.value) {
    quantity.value = activeStock.value
  } else if (activeStock.value > 0 && quantity.value < 1) {
    quantity.value = 1
  }
})

const selectedSpecDisplays = computed<SelectedSpecDisplay[]>(() => {
  const result: SelectedSpecDisplay[] = []
  for (const axis of variantAxes.value) {
    const selectedVal = selectedSpecMap.value[axis.code]
    if (!selectedVal) continue
    const opt = axis.options.find((o) => o.value === selectedVal)
    result.push({
      code: axis.code,
      value: selectedVal,
      label: axis.label,
      valueLabel: opt?.label ?? { ar: selectedVal, en: selectedVal },
      ...(opt?.colorHex ? { colorHex: opt.colorHex } : {}),
    })
  }
  return result
})

const isWishlisted = computed(() => {
  if (!product.value?._id) return false
  return wishlistStore.isInWishlist(product.value._id, activeSku.value)
})

const technicalSpecRows = computed<TechnicalSpecRow[]>(() => {
  const prod = product.value
  if (!prod) return []

  const rows: TechnicalSpecRow[] = []
  const seenCodes = new Set<string>()
  const specsRecord = (prod.specifications || {}) as Record<string, unknown>
  const variantSpecs = selectedSpecMap.value

  const formatSpecValue = (code: string, rawVal: unknown): string => {
    const attr = attributeMap.value.get(code)
    if (typeof rawVal === 'boolean') {
      return rawVal ? (localeStore.isRtl ? 'نعم' : 'Yes') : localeStore.isRtl ? 'لا' : 'No'
    }
    const strVal = String(rawVal)
    const option = attr?.options?.find((o) => o.value.toLowerCase() === strVal.toLowerCase())
    if (option) return localeStore.localize(option.label)
    const unit = attr?.unit ? ` ${localeStore.localize(attr.unit)}` : ''
    return `${strVal}${unit}`
  }

  for (const attr of effectiveAttributes.value) {
    const val = variantSpecs[attr.code] ?? specsRecord[attr.code]
    if (val === undefined || val === null || val === '') continue
    seenCodes.add(attr.code)
    rows.push({
      code: attr.code,
      label: attr.label,
      valueText: formatSpecValue(attr.code, val),
    })
  }

  for (const [k, v] of Object.entries(variantSpecs)) {
    if (seenCodes.has(k) || !v) continue
    seenCodes.add(k)
    const attr = attributeMap.value.get(k)
    rows.push({
      code: k,
      label: attr?.label ?? { ar: k, en: k.replace(/_/g, ' ') },
      valueText: formatSpecValue(k, v),
    })
  }

  for (const [k, v] of Object.entries(specsRecord)) {
    if (seenCodes.has(k) || v === undefined || v === null || v === '') continue
    seenCodes.add(k)
    const attr = attributeMap.value.get(k)
    rows.push({
      code: k,
      label: attr?.label ?? { ar: k, en: k.replace(/_/g, ' ') },
      valueText: formatSpecValue(k, v),
    })
  }

  const opt = prod.opticalSpecs
  if (opt) {
    const fallbacks: Array<{
      code: string
      val: string | number | undefined
      label: { ar: string; en: string }
      unit?: string
    }> = [
      {
        code: 'cct',
        val: opt.cct,
        label: { ar: 'درجة حرارة اللون', en: 'Color Temperature (CCT)' },
      },
      {
        code: 'lumen_output',
        val: opt.lumenOutput,
        label: { ar: 'التدفق الضوئي', en: 'Luminous Flux' },
        unit: 'lm',
      },
      { code: 'cri', val: opt.cri, label: { ar: 'مؤشر تجسيد الألوان', en: 'CRI (Ra)' } },
      {
        code: 'wattage',
        val: opt.wattage,
        label: { ar: 'القدرة الكهربائية', en: 'Wattage' },
        unit: 'W',
      },
      { code: 'ip_rating', val: opt.ipRating, label: { ar: 'معيار الحماية', en: 'IP Rating' } },
      { code: 'beam_angle', val: opt.beamAngle, label: { ar: 'زاوية الإضاءة', en: 'Beam Angle' } },
    ]
    for (const item of fallbacks) {
      if (item.val === undefined || item.val === '' || item.val === 0 || seenCodes.has(item.code))
        continue
      rows.push({
        code: item.code,
        label: item.label,
        valueText: item.unit ? `${item.val} ${item.unit}` : String(item.val),
      })
    }
  }

  return rows
})

const categoryBreadcrumbs = computed<Category[]>(() => {
  const cat = product.value?.category as Partial<Category> | undefined
  if (!cat || !cat._id) return []
  const chain: Category[] = []
  let cursor: Partial<Category> | undefined = cat
  const guard = new Set<string>()
  while (cursor && cursor._id && !guard.has(cursor._id)) {
    guard.add(cursor._id)
    chain.unshift(cursor as Category)
    cursor =
      cursor.parentCategory && typeof cursor.parentCategory === 'object'
        ? (cursor.parentCategory as Partial<Category>)
        : undefined
  }
  return chain
})

const productCategoryIdOrSlug = computed(() => {
  const cat = product.value?.category
  if (!cat) return ''
  return cat.slug || cat._id || ''
})

const productBrand = computed<Brand | null>(() => {
  const b = product.value?.brand
  return b && typeof b === 'object' ? (b as Brand) : null
})

const fetchProductData = async (idOrSlug: string) => {
  isLoading.value = true
  isNotFound.value = false
  isUnavailable.value = false
  unavailableMeta.value = null
  product.value = null
  relatedProducts.value = []
  effectiveAttributes.value = []

  try {
    const headers: Record<string, string> = {}
    if (authStore.token) {
      headers.Authorization = `Bearer ${authStore.token}`
    }

    const [prodRes, warehousesRes, attrsRes] = await Promise.all([
      fetch(`${API_BASE}/api/products/${encodeURIComponent(idOrSlug)}`, { headers }),
      fetch(`${API_BASE}/api/settings/warehouses?activeOnly=true`),
      fetch(`${API_BASE}/api/attributes`),
      !catalogStore.storefrontSettings ? catalogStore.fetchStorefrontSettings() : Promise.resolve(),
    ])

    if (warehousesRes.ok) {
      const wData = (await warehousesRes.json()) as { warehouses?: Warehouse[] } | Warehouse[]
      activeWarehouses.value = Array.isArray(wData) ? wData : wData.warehouses || []
    }

    if (attrsRes.ok) {
      const aData = (await attrsRes.json()) as
        | { attributes?: AttributeDefinition[] }
        | AttributeDefinition[]
      allAttributes.value = Array.isArray(aData) ? aData : aData.attributes || []
    }

    if (prodRes.status === 404) {
      isNotFound.value = true
      return
    }

    if (prodRes.status === 410) {
      const data410 = (await prodRes.json()) as { product?: UnavailableProductMeta }
      isUnavailable.value = true
      unavailableMeta.value = data410.product || null
      return
    }

    if (!prodRes.ok) {
      isNotFound.value = true
      return
    }

    const pData = (await prodRes.json()) as { product?: Product } | Product
    const loaded: Product | null =
      (pData as { product?: Product }).product ??
      ((pData as Product)._id ? (pData as Product) : null)

    if (!loaded) {
      isNotFound.value = true
      return
    }

    product.value = loaded
    const initVar = pickInitialVariant(loaded, activeWarehouses.value)
    selectedVariantSku.value = initVar?.sku || ''
    quantity.value = 1
    activeImageIndex.value = 0

    // Collect category chain IDs for effective template resolution + related products
    const cat = loaded.category as Partial<Category> | undefined
    const catIds: string[] = []
    if (cat?._id) catIds.push(cat._id)
    if (cat?.parentCategory) {
      const pId =
        typeof cat.parentCategory === 'string'
          ? cat.parentCategory
          : (cat.parentCategory as Partial<Category>)._id
      if (pId) catIds.push(pId)
    }

    const secondaryCalls: Promise<void>[] = []
    if (catIds.length > 0) {
      secondaryCalls.push(
        fetch(
          `${API_BASE}/api/categories/effective-template?categoryIds=${encodeURIComponent(catIds.join(','))}`,
        )
          .then(async (r) => {
            if (!r.ok) return
            const tData = (await r.json()) as { attributes?: AttributeDefinition[] }
            if (Array.isArray(tData.attributes)) {
              effectiveAttributes.value = tData.attributes
            }
          })
          .catch(() => undefined),
      )
    }

    const relatedCategoryFilter = cat?.slug || cat?._id
    if (relatedCategoryFilter) {
      secondaryCalls.push(
        fetch(
          `${API_BASE}/api/products?category=${encodeURIComponent(relatedCategoryFilter)}&status=published&limit=8`,
        )
          .then(async (r) => {
            if (!r.ok) return
            const rData = (await r.json()) as { products?: Product[] } | Product[]
            const list = Array.isArray(rData) ? rData : rData.products || []
            relatedProducts.value = list.filter((p) => p._id !== loaded._id).slice(0, 4)
          })
          .catch(() => undefined),
      )
    }

    await Promise.all(secondaryCalls)
  } finally {
    isLoading.value = false
  }
}

const incrementQty = () => {
  if (quantity.value < activeStock.value) {
    quantity.value += 1
  }
}

const decrementQty = () => {
  if (quantity.value > 1) {
    quantity.value -= 1
  }
}

const handleAddToCart = async () => {
  if (!product.value || activeStock.value <= 0) return
  await cartStore.addItem(
    product.value,
    selectedVariant.value,
    quantity.value,
    selectedSpecDisplays.value,
    {
      openDrawer: true,
      activeWarehouses: activeWarehouses.value,
    },
  )
}

const handleToggleWishlist = async () => {
  if (!product.value) return
  await wishlistStore.toggleItem(product.value, selectedVariant.value, activeWarehouses.value)
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isZoomOpen.value) {
    isZoomOpen.value = false
  } else if (galleryImages.value.length > 1) {
    if (e.key === 'ArrowRight') {
      if (localeStore.isRtl) prevGalleryImage()
      else nextGalleryImage()
    } else if (e.key === 'ArrowLeft') {
      if (localeStore.isRtl) nextGalleryImage()
      else prevGalleryImage()
    }
  }
}

const touchStartX = ref<number | null>(null)

const prevGalleryImage = () => {
  const total = galleryImages.value.length
  if (total <= 1) return
  activeImageIndex.value = (activeImageIndex.value - 1 + total) % total
}

const nextGalleryImage = () => {
  const total = galleryImages.value.length
  if (total <= 1) return
  activeImageIndex.value = (activeImageIndex.value + 1) % total
}

const onGalleryTouchStart = (e: TouchEvent) => {
  touchStartX.value = e.touches[0]?.clientX ?? null
}

const onGalleryTouchEnd = (e: TouchEvent) => {
  if (touchStartX.value === null || galleryImages.value.length <= 1) return
  const endX = e.changedTouches[0]?.clientX
  if (endX === undefined) return
  const delta = endX - touchStartX.value
  touchStartX.value = null
  if (Math.abs(delta) < 40) return
  if (localeStore.isRtl) {
    if (delta > 0) nextGalleryImage()
    else prevGalleryImage()
  } else {
    if (delta < 0) nextGalleryImage()
    else prevGalleryImage()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

watch(
  () => String(route.params.idOrSlug || route.params.productId || ''),
  (param) => {
    if (param) {
      fetchProductData(param)
    }
  },
  { immediate: true },
)

// Schema.org JSON-LD & Bilingual SEO via @unhead/vue
useHead(() => {
  const prod = product.value
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const canonicalUrl = `${origin}/product/${prod?.slug || prod?._id || route.params.idOrSlug || ''}`

  if (!prod) {
    return {
      title: isUnavailable.value
        ? `${localeStore.dict.pdp.unavailableTitle} | Karizma`
        : 'Karizma Middle East',
    }
  }

  const localizedTitle = localeStore.localize(prod.name)
  const localizedDesc = localeStore.localize(prod.description) || localizedTitle
  const primaryImage = resolveAsset(galleryImages.value[0])

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: localizedTitle,
    description: localizedDesc,
    sku: activeSku.value,
    image: galleryImages.value.map(resolveAsset),
    brand: productBrand.value
      ? {
          '@type': 'Brand',
          name: localeStore.localize(productBrand.value.name),
        }
      : undefined,
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'SAR',
      price: activePrice.value.toFixed(2),
      availability:
        activeStock.value > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: localeStore.isRtl ? 'الرئيسية' : 'Home',
        item: `${origin}/`,
      },
      ...categoryBreadcrumbs.value.map((cat, index) => ({
        '@type': 'ListItem',
        position: index + 2,
        name: localeStore.localize(cat.name),
        item: `${origin}/products?category=${cat.slug || cat._id}`,
      })),
      {
        '@type': 'ListItem',
        position: categoryBreadcrumbs.value.length + 2,
        name: localizedTitle,
        item: canonicalUrl,
      },
    ],
  }

  return {
    title: `${localizedTitle} | Karizma Middle East`,
    meta: [
      { name: 'description', content: localizedDesc },
      { property: 'og:title', content: localizedTitle },
      { property: 'og:description', content: localizedDesc },
      { property: 'og:image', content: primaryImage },
      { property: 'og:type', content: 'product' },
    ],
    link: [{ rel: 'canonical', href: canonicalUrl }],
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify([productSchema, breadcrumbSchema]),
      },
    ],
  }
})
</script>

<template>
  <div class="pdp-wrapper" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <!-- 404 Not Found -->
    <NotFoundView v-if="isNotFound" />

    <!-- 410 Discontinued / Draft / Archived Guard -->
    <section v-else-if="isUnavailable" class="unavailable-shell">
      <div class="unavailable-card">
        <span class="unavailable-code">410</span>
        <h1 class="unavailable-title">{{ localeStore.dict.pdp.unavailableTitle }}</h1>
        <p v-if="unavailableMeta?.name" class="unavailable-product-name">
          {{ localeStore.localize(unavailableMeta.name) }}
        </p>
        <p class="unavailable-desc">{{ localeStore.dict.pdp.unavailableDesc }}</p>

        <div class="unavailable-actions">
          <RouterLink
            v-if="unavailableMeta?.category"
            :to="`/products?category=${unavailableMeta.category.slug || unavailableMeta.category._id}`"
            class="btn-primary"
          >
            {{ localeStore.dict.pdp.browseCategory }}
          </RouterLink>
          <RouterLink
            v-if="unavailableMeta?.brand"
            :to="`/products?brand=${unavailableMeta.brand.slug || unavailableMeta.brand._id}`"
            class="btn-secondary"
          >
            {{ localeStore.dict.pdp.browseBrand }}
          </RouterLink>
          <RouterLink to="/products" class="btn-secondary">
            {{ localeStore.dict.pdp.browseCatalogue }}
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Loading Skeleton -->
    <section v-else-if="isLoading" class="pdp-container pdp-skeleton">
      <div class="skeleton-grid">
        <div class="skeleton-box gallery-sk"></div>
        <div class="skeleton-col">
          <div class="skeleton-line short"></div>
          <div class="skeleton-line tall"></div>
          <div class="skeleton-line med"></div>
          <div class="skeleton-box block-sk"></div>
        </div>
      </div>
    </section>

    <!-- Live Product Detail Page -->
    <article v-else-if="product" class="pdp-container">
      <!-- Breadcrumbs -->
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <RouterLink to="/">{{ localeStore.isRtl ? 'الرئيسية' : 'Home' }}</RouterLink>
        <span aria-hidden="true">/</span>
        <RouterLink to="/products">{{ localeStore.dict.pdp.browseCatalogue }}</RouterLink>
        <template v-for="cat in categoryBreadcrumbs" :key="cat._id">
          <span aria-hidden="true">/</span>
          <RouterLink :to="`/products?category=${cat.slug || cat._id}`">
            {{ localeStore.localize(cat.name) }}
          </RouterLink>
        </template>
        <span aria-hidden="true">/</span>
        <span class="crumb-current">{{ localeStore.localize(product.name) }}</span>
      </nav>

      <!-- Main Split Layout -->
      <div class="pdp-main-grid">
        <!-- Media Gallery Column -->
        <div class="gallery-col">
          <div
            class="main-image-frame"
            @touchstart.passive="onGalleryTouchStart"
            @touchend.passive="onGalleryTouchEnd"
          >
            <img
              :src="resolveAsset(galleryImages[activeImageIndex])"
              :alt="localeStore.localize(product.name)"
              class="main-image"
              @click="isZoomOpen = true"
            />

            <button
              v-if="galleryImages.length > 1"
              type="button"
              class="gallery-arrow-btn prev"
              :aria-label="localeStore.isRtl ? 'الصورة السابقة' : 'Previous image'"
              @click.stop="prevGalleryImage"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
              >
                <polyline :points="localeStore.isRtl ? '9 18 15 12 9 6' : '15 18 9 12 15 6'" />
              </svg>
            </button>

            <button
              v-if="galleryImages.length > 1"
              type="button"
              class="gallery-arrow-btn next"
              :aria-label="localeStore.isRtl ? 'الصورة التالية' : 'Next image'"
              @click.stop="nextGalleryImage"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
              >
                <polyline :points="localeStore.isRtl ? '15 18 9 12 15 6' : '9 18 15 12 9 6'" />
              </svg>
            </button>

            <button
              type="button"
              class="media-heart-btn"
              :class="{ active: isWishlisted }"
              :aria-label="localeStore.dict.pdp.saveToWishlist"
              @click="handleToggleWishlist"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                :fill="isWishlisted ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path
                  d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                />
              </svg>
            </button>

            <button
              type="button"
              class="zoom-trigger-btn"
              :aria-label="localeStore.dict.pdp.zoomHint"
              @click="isZoomOpen = true"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                <line x1="11" y1="8" x2="11" y2="14" />
                <line x1="8" y1="11" x2="14" y2="11" />
              </svg>
              <span>{{ localeStore.dict.pdp.zoomHint }}</span>
            </button>
          </div>

          <div v-if="galleryImages.length > 1" class="thumb-strip">
            <button
              v-for="(imgUrl, idx) in galleryImages"
              :key="`${imgUrl}-${idx}`"
              type="button"
              class="thumb-btn"
              :class="{ active: idx === activeImageIndex }"
              @click="activeImageIndex = idx"
            >
              <img
                :src="resolveAsset(imgUrl)"
                :alt="`${localeStore.localize(product.name)} ${idx + 1}`"
              />
            </button>
          </div>
        </div>

        <!-- Product Configuration & Actions Column -->
        <div class="info-col">
          <div class="meta-top-row">
            <div class="meta-badges-left">
              <RouterLink
                v-if="productBrand"
                :to="`/products?brand=${productBrand.slug || productBrand._id}`"
                class="brand-badge"
              >
                {{ localeStore.localize(productBrand.name) }}
              </RouterLink>
              <RouterLink
                v-if="authStore.isStaff && product._id"
                :to="`/admin/products/${product._id}`"
                class="staff-edit-link"
              >
                <span aria-hidden="true">✎</span>
                <span>{{ localeStore.isRtl ? 'تعديل في الإدارة' : 'Edit in Admin' }}</span>
              </RouterLink>
            </div>
            <span class="sku-label">
              {{ localeStore.dict.pdp.sku }}: <strong>{{ activeSku }}</strong>
            </span>
          </div>

          <h1 class="product-title">{{ localeStore.localize(product.name) }}</h1>

          <p v-if="localeStore.localize(product.description)" class="product-desc">
            {{ localeStore.localize(product.description) }}
          </p>

          <!-- Pricing & Tabby Split Block -->
          <div class="pricing-panel">
            <div class="price-main-row">
              <span class="price-amount mono">{{ activePrice.toFixed(2) }} ⃁</span>
              <span class="vat-pill">
                {{
                  localeStore.dict.pdp.vatIncludedRate.replace(
                    '{rate}',
                    String(cartStore.taxRatePercent),
                  )
                }}
              </span>
            </div>

            <div class="tabby-row">
              <span class="tabby-tag">tabby</span>
              <span class="tabby-copy">
                {{ localeStore.dict.pdp.installmentPrefix }}
                <strong class="mono">{{ (activePrice / 4).toFixed(2) }} ⃁</strong>
                {{ localeStore.dict.pdp.installmentSuffix }}
              </span>
            </div>
          </div>

          <!-- Dynamic Category-Scoped Variant Pickers -->
          <div v-if="variantAxes.length > 0" class="variants-panel">
            <p class="section-eyebrow">{{ localeStore.dict.pdp.selectOptions }}</p>

            <div v-for="axis in variantAxes" :key="axis.code" class="axis-group">
              <div class="axis-header">
                <span class="axis-name">{{ localeStore.localize(axis.label) }}</span>
                <span v-if="selectedSpecMap[axis.code]" class="axis-current">
                  {{
                    localeStore.localize(
                      axis.options.find((o) => o.value === selectedSpecMap[axis.code])?.label,
                    ) || selectedSpecMap[axis.code]
                  }}
                </span>
              </div>

              <div class="axis-options">
                <button
                  v-for="opt in axis.options"
                  :key="opt.value"
                  type="button"
                  class="option-btn"
                  :class="{
                    selected: selectedSpecMap[axis.code] === opt.value,
                    'is-oos': !opt.hasStock,
                  }"
                  @click="selectAxisOption(axis.code, opt.value)"
                >
                  <span
                    v-if="opt.colorHex"
                    class="color-square"
                    :style="{ backgroundColor: opt.colorHex }"
                  ></span>
                  <span>{{ localeStore.localize(opt.label) }}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Active Warehouse Stock Status & Branch Breakdown -->
          <div class="stock-panel">
            <div class="stock-headline" :class="activeStock > 0 ? 'in-stock' : 'out-of-stock'">
              <span class="stock-dot" aria-hidden="true"></span>
              <span v-if="activeStock > 0">
                {{ localeStore.dict.pdp.inStockCount }} —
                <strong class="mono">{{ activeStock }}</strong>
                {{ localeStore.dict.pdp.branchStockCount }}
              </span>
              <span v-else>{{ localeStore.dict.pdp.outOfStock }}</span>
            </div>

            <div v-if="showWarehouseBreakdown" class="warehouse-breakdown">
              <p class="breakdown-title">{{ localeStore.dict.pdp.warehouseAvailability }}</p>
              <ul class="warehouse-list">
                <li
                  v-for="row in warehouseStockRows"
                  :key="row.warehouse._id"
                  class="warehouse-row"
                >
                  <span class="wh-name">
                    {{ localeStore.localize(row.warehouse.name) }}
                    <span v-if="row.warehouse.city" class="wh-city">
                      ({{ localeStore.localize(row.warehouse.city) }})
                    </span>
                  </span>
                  <span class="wh-qty mono" :class="{ empty: row.quantity <= 0 }">
                    {{
                      row.quantity > 0
                        ? `${row.quantity} ${localeStore.dict.pdp.branchStockCount}`
                        : localeStore.dict.pdp.branchOutOfStock
                    }}
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <!-- Quantity Stepper & Primary CTAs -->
          <div class="purchase-controls">
            <div class="qty-selector">
              <IncrementOrDecrementButton
                :disabled="activeStock <= 0 || quantity <= 1"
                aria-label="-"
                @click="decrementQty"
              >
                −
              </IncrementOrDecrementButton>
              <span class="qty-display mono">{{ activeStock > 0 ? quantity : 0 }}</span>
              <IncrementOrDecrementButton
                :disabled="activeStock <= 0 || quantity >= activeStock"
                aria-label="+"
                @click="incrementQty"
              >
                +
              </IncrementOrDecrementButton>
            </div>

            <button
              type="button"
              class="btn-primary add-cart-btn"
              :disabled="activeStock <= 0 || cartStore.isSyncing"
              @click="handleAddToCart"
            >
              {{ localeStore.dict.pdp.addToCart }}
            </button>

            <button
              type="button"
              class="btn-secondary wishlist-btn"
              :class="{ saved: isWishlisted }"
              @click="handleToggleWishlist"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                :fill="isWishlisted ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path
                  d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                />
              </svg>
              <span>
                {{
                  isWishlisted
                    ? localeStore.dict.pdp.savedInWishlist
                    : localeStore.dict.pdp.saveToWishlist
                }}
              </span>
            </button>
          </div>

          <!-- Dynamic Storefront Shipping & Warranty Notices -->
          <div class="assurances-panel">
            <p class="assurance-line">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              <span>
                {{
                  cartStore.freeShippingEnabled
                    ? localeStore.dict.pdp.freeShippingOver.replace(
                        '{threshold}',
                        String(cartStore.freeShippingThreshold),
                      )
                    : localeStore.dict.pdp.flatShippingNotice.replace(
                        '{fee}',
                        String(cartStore.flatShippingFee),
                      )
                }}
              </span>
            </p>
            <p class="assurance-line">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>{{ localeStore.dict.pdp.warrantyNote }}</span>
            </p>
            <p class="assurance-line">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <polyline points="1 4 1 10 7 10" />
                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
              </svg>
              <span>{{ localeStore.dict.pdp.returnsNote }}</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Technical Specifications Matrix -->
      <section v-if="technicalSpecRows.length > 0 || product.specSheetPdfUrl" class="specs-section">
        <div class="specs-header-row">
          <h2 class="section-heading">{{ localeStore.dict.pdp.specsHeading }}</h2>
          <a
            v-if="product.specSheetPdfUrl"
            :href="resolveAsset(product.specSheetPdfUrl)"
            target="_blank"
            rel="noopener noreferrer"
            class="pdf-inline-btn"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <polyline points="9 15 12 18 15 15" />
            </svg>
            <span>{{ localeStore.dict.pdp.downloadSpecSheet }}</span>
          </a>
        </div>
        <div v-if="technicalSpecRows.length > 0" class="specs-table-wrap">
          <table class="specs-table">
            <tbody>
              <tr v-for="row in technicalSpecRows" :key="row.code">
                <th scope="row">{{ localeStore.localize(row.label) }}</th>
                <td>{{ row.valueText }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Related Category Shelf -->
      <section v-if="relatedProducts.length > 0" class="related-section">
        <div class="related-header">
          <h2 class="section-heading">{{ localeStore.dict.pdp.relatedHeading }}</h2>
          <RouterLink
            v-if="productCategoryIdOrSlug"
            :to="`/products?category=${productCategoryIdOrSlug}`"
            class="view-all-link"
          >
            {{ localeStore.dict.pdp.viewAllCategory }}
          </RouterLink>
        </div>

        <div class="related-grid">
          <ItemCard
            v-for="rel in relatedProducts"
            :key="rel._id"
            :item="rel"
            contentType="product"
          />
        </div>
      </section>
    </article>

    <!-- Fullscreen Image Zoom Lightbox -->
    <Teleport to="body">
      <div
        v-if="isZoomOpen && product"
        class="zoom-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="localeStore.localize(product.name)"
        @click.self="isZoomOpen = false"
      >
        <button
          type="button"
          class="zoom-close-btn"
          :aria-label="localeStore.dict.pdp.closeZoom"
          @click="isZoomOpen = false"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        <button
          v-if="galleryImages.length > 1"
          type="button"
          class="zoom-arrow-btn prev"
          :aria-label="localeStore.isRtl ? 'الصورة السابقة' : 'Previous image'"
          @click.stop="prevGalleryImage"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
          >
            <polyline :points="localeStore.isRtl ? '9 18 15 12 9 6' : '15 18 9 12 15 6'" />
          </svg>
        </button>

        <img
          :src="resolveAsset(galleryImages[activeImageIndex])"
          :alt="localeStore.localize(product.name)"
          class="zoom-full-image"
          @touchstart.passive="onGalleryTouchStart"
          @touchend.passive="onGalleryTouchEnd"
        />

        <button
          v-if="galleryImages.length > 1"
          type="button"
          class="zoom-arrow-btn next"
          :aria-label="localeStore.isRtl ? 'الصورة التالية' : 'Next image'"
          @click.stop="nextGalleryImage"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
          >
            <polyline :points="localeStore.isRtl ? '15 18 9 12 15 6' : '9 18 15 12 9 6'" />
          </svg>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pdp-wrapper {
  background: var(--kz-canvas-bg, #faf9f6);
  color: var(--kz-text-primary, #121212);
  min-height: 75vh;
}

.pdp-container {
  max-width: 1320px;
  margin: 0 auto;
  padding: 1.5rem 1.5rem 4rem;
}

.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.82rem;
  color: var(--kz-text-muted, #777777);
  margin-bottom: 1.5rem;
}

.breadcrumbs a {
  color: var(--kz-text-secondary, #555555);
  text-decoration: none;
}

.breadcrumbs a:hover {
  color: var(--kz-obsidian, #0a0a0a);
  text-decoration: underline;
}

.crumb-current {
  color: var(--kz-text-primary, #121212);
  font-weight: 600;
}

.pdp-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 3rem;
  align-items: start;
}

@media (max-width: 960px) {
  .pdp-main-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}

.gallery-col {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.main-image-frame {
  position: relative;
  aspect-ratio: 1 / 1;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  overflow: hidden;
}

.main-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  cursor: zoom-in;
}

.media-heart-btn {
  position: absolute;
  top: 0.9rem;
  inset-inline-end: 0.9rem;
  width: 2.5rem;
  height: 2.5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  cursor: pointer;
}

.media-heart-btn.active {
  color: var(--kz-gold-hover, #b08d47);
  border-color: var(--kz-gold, #c5a059);
}

.zoom-trigger-btn {
  position: absolute;
  bottom: 0.9rem;
  inset-inline-end: 0.9rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.7rem;
  background: rgba(255, 255, 255, 0.92);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
}

.gallery-arrow-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 2.35rem;
  height: 2.35rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.92);
  color: var(--kz-obsidian, #0a0a0a);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  cursor: pointer;
  z-index: 2;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
}

.gallery-arrow-btn:hover {
  background: var(--kz-obsidian, #0a0a0a);
  border-color: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
}

.gallery-arrow-btn.prev {
  inset-inline-start: 0.75rem;
}

.gallery-arrow-btn.next {
  inset-inline-end: 0.75rem;
}

.meta-badges-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.staff-edit-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.65rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-gold, #c5a059);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  font-size: 0.76rem;
  font-weight: 700;
  text-decoration: none;
  border-radius: 0px !important;
}

.staff-edit-link:hover {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.thumb-strip {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.75rem, 1fr));
  gap: 0.65rem;
}

.thumb-btn {
  aspect-ratio: 1 / 1;
  padding: 0;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  overflow: hidden;
  cursor: pointer;
}

.thumb-btn.active {
  border: 2px solid var(--kz-obsidian, #0a0a0a);
}

.thumb-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.pdf-sheet-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  padding: 0.85rem 1rem;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
}

.pdf-sheet-link:hover {
  background: var(--kz-surface-stone, #f5f3ef);
}

.info-col {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.meta-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.brand-badge {
  display: inline-block;
  padding: 0.25rem 0.65rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  color: var(--kz-text-primary, #121212);
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-decoration: none;
}

.sku-label {
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.82rem;
  color: var(--kz-text-muted, #777777);
}

.product-title {
  margin: 0;
  font-family: var(--kz-font-serif, serif);
  font-size: clamp(1.65rem, 2.6vw, 2.25rem);
  font-weight: 600;
  line-height: 1.2;
}

.product-desc {
  margin: 0;
  font-size: 0.96rem;
  line-height: 1.65;
  color: var(--kz-text-secondary, #555555);
}

.pricing-panel {
  padding: 1.15rem 1.25rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
}

.price-main-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.price-amount {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--kz-obsidian, #0a0a0a);
}

.vat-pill {
  padding: 0.2rem 0.55rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.78rem;
  font-weight: 600;
}

.tabby-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.84rem;
  color: var(--kz-text-secondary, #555555);
}

.tabby-tag {
  padding: 0.15rem 0.5rem;
  background: #3bffc5;
  color: #0a0a0a;
  font-weight: 800;
  font-size: 0.76rem;
  letter-spacing: 0.02em;
}

.variants-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-top: 0.5rem;
}

.section-eyebrow {
  margin: 0;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--kz-text-muted, #777777);
}

.axis-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.axis-header {
  display: flex;
  justify-content: space-between;
  font-size: 0.86rem;
}

.axis-name {
  font-weight: 600;
}

.axis-current {
  color: var(--kz-text-secondary, #555555);
}

.axis-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.option-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.85rem;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
}

.option-btn.selected {
  border: 2px solid var(--kz-obsidian, #0a0a0a);
  font-weight: 700;
}

.option-btn.is-oos {
  opacity: 0.65;
  border-style: dashed;
}

.color-square {
  width: 0.9rem;
  height: 0.9rem;
  border: 1px solid rgba(0, 0, 0, 0.25);
  display: inline-block;
}

.stock-panel {
  padding: 0.95rem 1.15rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.stock-headline {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.stock-dot {
  width: 0.55rem;
  height: 0.55rem;
  display: inline-block;
}

.stock-headline.in-stock {
  color: #166534;
}

.stock-headline.in-stock .stock-dot {
  background: #16a34a;
}

.stock-headline.out-of-stock {
  color: #991b1b;
}

.stock-headline.out-of-stock .stock-dot {
  background: #dc2626;
}

.warehouse-breakdown {
  margin-top: 0.85rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
}

.breakdown-title {
  margin: 0 0 0.5rem;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--kz-text-muted, #777777);
}

.warehouse-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.warehouse-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.84rem;
}

.wh-city {
  color: var(--kz-text-muted, #777777);
}

.wh-qty {
  font-weight: 600;
  color: #166534;
}

.wh-qty.empty {
  color: #991b1b;
}

.purchase-controls {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.75rem;
}

.qty-selector {
  display: inline-flex;
  align-items: center;
}

.qty-display {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  height: 2.25rem;
  background: var(--kz-surface-white, #ffffff);
  border-top: 1px solid var(--kz-border, #e5e2dc);
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
  font-weight: 700;
}

.add-cart-btn,
.wishlist-btn {
  border-radius: 0px !important;
  padding: 0.9rem 1.25rem;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
}

.add-cart-btn {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.add-cart-btn:hover:not(:disabled) {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.add-cart-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.wishlist-btn {
  grid-column: 1 / -1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.wishlist-btn.saved {
  border-color: var(--kz-gold-hover, #b08d47);
  background: var(--kz-surface-stone, #f5f3ef);
}

.assurances-panel {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 1rem 1.15rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.assurance-line {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.84rem;
  color: var(--kz-text-secondary, #555555);
}

.specs-section,
.related-section {
  margin-top: 3.5rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
}

.section-heading {
  margin: 0 0 1.25rem;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.5rem;
  font-weight: 600;
}

.specs-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.specs-header-row .section-heading {
  margin: 0;
}

.pdf-inline-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.9rem;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
}

.pdf-inline-btn:hover {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
}

.specs-table-wrap {
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.specs-table {
  width: 100%;
  border-collapse: collapse;
}

.specs-table tr {
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.specs-table tr:last-child {
  border-bottom: none;
}

.specs-table th,
.specs-table td {
  padding: 0.9rem 1.25rem;
  font-size: 0.9rem;
  text-align: start;
}

.specs-table th {
  width: 34%;
  background: var(--kz-surface-stone, #f5f3ef);
  font-weight: 600;
  color: var(--kz-text-primary, #121212);
}

.related-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.related-header .section-heading {
  margin-bottom: 0;
}

.view-all-link {
  color: var(--kz-text-primary, #121212);
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: underline;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
}

@media (max-width: 1024px) {
  .related-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .related-grid {
    grid-template-columns: 1fr;
  }
}

.unavailable-shell {
  min-height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.5rem;
}

.unavailable-card {
  width: min(560px, 100%);
  padding: 2.5rem 2rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  text-align: center;
}

.unavailable-code {
  display: inline-block;
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.85rem;
  font-weight: 700;
  padding: 0.25rem 0.65rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  margin-bottom: 0.9rem;
}

.unavailable-title {
  margin: 0 0 0.5rem;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.6rem;
}

.unavailable-product-name {
  margin: 0 0 0.75rem;
  font-weight: 600;
}

.unavailable-desc {
  margin: 0 0 1.5rem;
  color: var(--kz-text-secondary, #555555);
  line-height: 1.55;
}

.unavailable-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

.btn-primary,
.btn-secondary {
  border-radius: 0px !important;
  padding: 0.8rem 1.25rem;
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.btn-primary {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.btn-secondary {
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.mono {
  font-family: var(--kz-font-mono, monospace);
}

.zoom-modal {
  position: fixed;
  inset: 0;
  z-index: 1250;
  background: rgba(10, 10, 10, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.zoom-close-btn {
  position: fixed;
  top: 1.5rem;
  inset-inline-end: 1.5rem;
  width: 2.75rem;
  height: 2.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-obsidian, #0a0a0a);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  cursor: pointer;
}

.zoom-full-image {
  max-width: 92vw;
  max-height: 88vh;
  object-fit: contain;
}

.zoom-arrow-btn {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  width: 2.75rem;
  height: 2.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-obsidian, #0a0a0a);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  cursor: pointer;
  z-index: 10;
}

.zoom-arrow-btn.prev {
  inset-inline-start: 1.5rem;
}

.zoom-arrow-btn.next {
  inset-inline-end: 1.5rem;
}

.pdp-skeleton .skeleton-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2.5rem;
}

.skeleton-box,
.skeleton-line {
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.gallery-sk {
  aspect-ratio: 1 / 1;
}

.skeleton-col {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.skeleton-line.short {
  width: 35%;
  height: 1.25rem;
}

.skeleton-line.tall {
  width: 80%;
  height: 2.5rem;
}

.skeleton-line.med {
  width: 60%;
  height: 1.5rem;
}

.block-sk {
  height: 12rem;
}
</style>
