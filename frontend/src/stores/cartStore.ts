/**
 * @file cartStore.ts
 * @description Strictly typed Pinia cart store with 0ms localStorage reactivity, live Option B ZATCA VAT
 * extraction (items + VAT-inclusive shipping, same formula as the backend), configurable
 * StorefrontSettings shipping rules, active-warehouse stock clamping,
 * slide-over drawer control, and asynchronous guest/JWT MongoDB synchronization.
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './authStore'
import { useCatalogStore } from './catalogStore'
import { useLocaleStore } from './localeStore'
import { useToastStore } from './toastStore'
import type { Product, ProductVariant, Warehouse } from '@/types/catalog'
import type { CartItem, CartResponse, SelectedSpecDisplay, SharePayload } from '@/types/cart'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const STORAGE_KEY = 'kz_cart_items'

function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

function loadStoredCart(): CartItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('cart')
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((entry) => entry && (entry.productId || entry._id))
      .map((entry) => ({
        productId: String(entry.productId || entry._id),
        slug: String(entry.slug || ''),
        name:
          typeof entry.name === 'object' && entry.name
            ? entry.name
            : { ar: String(entry.name || ''), en: String(entry.name || '') },
        brandName:
          typeof entry.brandName === 'object' && entry.brandName
            ? entry.brandName
            : { ar: '', en: '' },
        brandSlug: entry.brandSlug,
        categoryName: entry.categoryName,
        categorySlug: entry.categorySlug,
        image: String(entry.image || entry.thumbnail || ''),
        variantSku: String(entry.variantSku || entry.slug || entry._id || ''),
        selectedSpecs:
          entry.selectedSpecs && typeof entry.selectedSpecs === 'object' ? entry.selectedSpecs : {},
        selectedSpecDisplays: Array.isArray(entry.selectedSpecDisplays)
          ? entry.selectedSpecDisplays
          : [],
        unitPrice: Number(entry.unitPrice ?? entry.price ?? entry.basePrice ?? 0) || 0,
        lineSubtotal:
          Number(
            entry.lineSubtotal ??
              (Number(entry.unitPrice ?? entry.price ?? entry.basePrice ?? 0) || 0) *
                (Number(entry.quantity) || 1),
          ) || 0,
        quantity: Math.max(1, Math.floor(Number(entry.quantity) || 1)),
        requestedQuantity: Math.max(
          1,
          Math.floor(Number(entry.requestedQuantity ?? entry.quantity) || 1),
        ),
        availableStock: Math.max(
          0,
          Math.floor(Number(entry.availableStock ?? entry.stock ?? 99) || 0),
        ),
        clamped: Boolean(entry.clamped),
        isAvailable: entry.isAvailable !== false,
        ...(entry.unavailableReason ? { unavailableReason: entry.unavailableReason } : {}),
      }))
  } catch {
    return []
  }
}

function saveStoredCart(items: CartItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    window.localStorage.removeItem('cart')
  } catch {
    // Ignore storage quota issues gracefully
  }
}

function extractVariantSpecs(
  variant?: ProductVariant | null,
): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {}
  if (!variant) return out
  const raw = variant.variantSpecs as unknown
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (entry && typeof entry === 'object' && 'k' in entry && 'v' in entry) {
        const k = String((entry as { k: string }).k)
          .trim()
          .toLowerCase()
        const v = (entry as { v: unknown }).v
        if (k && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')) {
          out[k] = v
        }
      }
    }
  } else if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
        out[k.trim().toLowerCase()] = v
      }
    }
  }
  if (variant.finish && out.finish === undefined) out.finish = variant.finish
  if (variant.cct && out.cct === undefined) out.cct = variant.cct
  if (variant.beamAngle && out.beam_angle === undefined) out.beam_angle = variant.beamAngle
  return out
}

export function computeVariantActiveStock(
  product: Product,
  variant?: ProductVariant | null,
  activeWarehouses?: Warehouse[],
): number {
  if (!variant) {
    return Math.max(0, Math.floor(Number(product.stock) || 0))
  }
  const wsEntries = Array.isArray(variant.warehouseStock) ? variant.warehouseStock : []
  if (activeWarehouses && activeWarehouses.length > 0) {
    const activeIds = new Set(activeWarehouses.map((w) => String(w._id)))
    const activeCodes = new Set(activeWarehouses.map((w) => w.code.trim().toLowerCase()))
    return wsEntries.reduce((sum, entry) => {
      const idMatch = entry.warehouseId && activeIds.has(String(entry.warehouseId))
      const codeMatch =
        !entry.warehouseId && entry.code && activeCodes.has(entry.code.trim().toLowerCase())
      if (!idMatch && !codeMatch) return sum
      return sum + Math.max(0, Math.floor(Number(entry.quantity) || 0))
    }, 0)
  }
  if (wsEntries.length > 0) {
    return wsEntries.reduce(
      (sum, entry) => sum + Math.max(0, Math.floor(Number(entry.quantity) || 0)),
      0,
    )
  }
  return Math.max(0, Math.floor(Number(product.stock) || 0))
}

export const useCartStore = defineStore('cart', () => {
  const authStore = useAuthStore()
  const catalogStore = useCatalogStore()
  const localeStore = useLocaleStore()
  const toastStore = useToastStore()

  const items = ref<CartItem[]>(loadStoredCart())
  const isDrawerOpen = ref(false)
  const isLoading = ref(false)
  const isSyncing = ref(false)
  const lastWarnings = ref<string[]>([])
  const promoCode = ref('')
  const promoFeedback = ref('')
  const initialized = ref(false)

  // Live settings getters from StorefrontSettings (zero hardcoded values)
  const taxRatePercent = computed<number>(() => {
    const raw = Number(catalogStore.storefrontSettings?.taxSettings?.taxRatePercent ?? 15)
    return Number.isFinite(raw) && raw >= 0 && raw <= 100 ? raw : 15
  })

  const priceIncludesVat = computed<boolean>(() => {
    return catalogStore.storefrontSettings?.taxSettings?.priceIncludesVat !== false
  })

  const freeShippingEnabled = computed<boolean>(() => {
    const cfg = catalogStore.storefrontSettings?.shippingSettings
    return cfg?.freeShippingEnabled !== undefined ? Boolean(cfg.freeShippingEnabled) : true
  })

  const freeShippingThreshold = computed<number>(() => {
    const val = Number(
      catalogStore.storefrontSettings?.shippingSettings?.freeShippingThreshold ?? 500,
    )
    return Number.isFinite(val) && val >= 0 ? val : 500
  })

  const flatShippingFee = computed<number>(() => {
    const val = Number(catalogStore.storefrontSettings?.shippingSettings?.flatShippingFee ?? 25)
    return Number.isFinite(val) && val >= 0 ? val : 25
  })

  // Computed financial breakdown (Option B VAT-inclusive extraction)
  const availableItems = computed(() => items.value.filter((i) => i.isAvailable && i.quantity > 0))

  const totalItems = computed<number>(() => {
    return availableItems.value.reduce((acc, item) => acc + item.quantity, 0)
  })

  const isEmpty = computed<boolean>(() => items.value.length === 0)

  const itemsSubtotal = computed<number>(() => {
    return roundMoney(
      availableItems.value.reduce(
        (sum, item) => sum + roundMoney(item.unitPrice * item.quantity),
        0,
      ),
    )
  })

  const freeShippingQualified = computed<boolean>(() => {
    return (
      itemsSubtotal.value > 0 &&
      freeShippingEnabled.value &&
      itemsSubtotal.value >= freeShippingThreshold.value
    )
  })

  const amountToFreeShipping = computed<number>(() => {
    if (!freeShippingEnabled.value) return 0
    if (itemsSubtotal.value <= 0) return freeShippingThreshold.value
    return roundMoney(Math.max(0, freeShippingThreshold.value - itemsSubtotal.value))
  })

  const freeShippingProgressPercent = computed<number>(() => {
    if (!freeShippingEnabled.value || freeShippingThreshold.value <= 0) return 0
    return Math.min(100, Math.round((itemsSubtotal.value / freeShippingThreshold.value) * 100))
  })

  const shippingFee = computed<number>(() => {
    if (itemsSubtotal.value <= 0) return 0
    if (freeShippingQualified.value) return 0
    return roundMoney(flatShippingFee.value)
  })

  // Phase 05: mirrors backend computeSharedTotals — the shipping fee is VAT-inclusive like product
  // prices, so VAT is computed on items + shipping.
  const vatAmount = computed<number>(() => {
    const taxable = roundMoney(itemsSubtotal.value + shippingFee.value)
    if (taxable <= 0 || taxRatePercent.value <= 0) return 0
    const rate = taxRatePercent.value
    if (priceIncludesVat.value) {
      return roundMoney(taxable * (rate / (100 + rate)))
    }
    return roundMoney(taxable * (rate / 100))
  })

  const grandTotal = computed<number>(() => {
    if (priceIncludesVat.value) {
      return roundMoney(itemsSubtotal.value + shippingFee.value)
    }
    return roundMoney(itemsSubtotal.value + shippingFee.value + vatAmount.value)
  })

  const subtotalExclVat = computed<number>(() => roundMoney(grandTotal.value - vatAmount.value))

  const tabbyInstallment = computed<number>(() => roundMoney(grandTotal.value / 4))

  // Backward compatibility alias for existing references
  const products = items

  function applyServerPayload(data: CartResponse) {
    if (Array.isArray(data.items)) {
      items.value = data.items
      saveStoredCart(data.items)
    }
    if (Array.isArray(data.warnings)) {
      lastWarnings.value = data.warnings
    }
  }

  function toggleDrawer(open?: boolean) {
    isDrawerOpen.value = open !== undefined ? open : !isDrawerOpen.value
  }

  async function initCart(): Promise<void> {
    if (initialized.value) return
    initialized.value = true
    if (items.value.length > 0) {
      await syncCart()
    } else {
      await fetchCart()
    }
  }

  async function fetchCart(): Promise<void> {
    isLoading.value = true
    try {
      const res = await fetch(`${API_BASE}/api/cart`, {
        headers: authStore.getSessionHeaders(),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as CartResponse
        applyServerPayload(data)
      }
    } catch {
      // Keep localStorage cart offline gracefully
    } finally {
      isLoading.value = false
    }
  }

  async function syncCart(): Promise<void> {
    isSyncing.value = true
    try {
      const res = await fetch(`${API_BASE}/api/cart/sync`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({
          items: items.value.map((i) => ({
            productId: i.productId,
            variantSku: i.variantSku,
            quantity: i.quantity,
            selectedSpecs: i.selectedSpecs,
          })),
        }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as CartResponse
        applyServerPayload(data)
      }
    } catch {
      // Retain local cart silently
    } finally {
      isSyncing.value = false
    }
  }

  async function addItem(
    product: Product,
    variant?: ProductVariant | null,
    quantity = 1,
    specDisplays: SelectedSpecDisplay[] = [],
    options: { openDrawer?: boolean; activeWarehouses?: Warehouse[] } = {},
  ): Promise<boolean> {
    const activeVariant = variant || product.variants?.[0] || null
    const variantSku = activeVariant?.sku || product.slug || product._id
    const availableStock = computeVariantActiveStock(
      product,
      activeVariant,
      options.activeWarehouses,
    )

    const isAr = localeStore.currentLocale === 'ar'
    if (availableStock <= 0) {
      toastStore.showToast({
        type: 'warning',
        title: isAr ? 'المنتج غير متوفر حالياً' : 'Currently Out of Stock',
        subtitle: localeStore.localize(product.name, ''),
      })
      return false
    }

    const basePrice = Number(product.basePrice || product.price || 0)
    const unitPrice = roundMoney(
      Math.max(0, basePrice + Number(activeVariant?.priceAdjustment || 0)),
    )
    const reqQty = Math.max(1, Math.floor(quantity))
    const selectedSpecs = extractVariantSpecs(activeVariant)

    const brandObj = typeof product.brand === 'object' && product.brand ? product.brand : null
    const catObj =
      typeof product.category === 'object' && product.category ? product.category : null
    const itemImage =
      activeVariant?.image || product.thumbnail || product.image || product.gallery?.[0] || ''

    // Optimistic 0ms update
    const existing = items.value.find(
      (i) => i.productId === product._id && i.variantSku.toLowerCase() === variantSku.toLowerCase(),
    )
    if (existing) {
      const nextQty = Math.min(existing.quantity + reqQty, availableStock)
      existing.quantity = nextQty
      existing.unitPrice = unitPrice
      existing.availableStock = availableStock
      existing.lineSubtotal = roundMoney(unitPrice * nextQty)
      existing.isAvailable = true
      if (specDisplays.length > 0) existing.selectedSpecDisplays = specDisplays
    } else {
      const clampedQty = Math.min(reqQty, availableStock)
      items.value.push({
        productId: product._id,
        slug: product.slug,
        name: product.name,
        brandName: brandObj?.name || { ar: '', en: '' },
        ...(brandObj?.slug ? { brandSlug: brandObj.slug } : {}),
        ...(catObj?.name ? { categoryName: catObj.name } : {}),
        ...(catObj?.slug ? { categorySlug: catObj.slug } : {}),
        image: itemImage,
        variantSku,
        selectedSpecs,
        selectedSpecDisplays: specDisplays,
        unitPrice,
        lineSubtotal: roundMoney(unitPrice * clampedQty),
        quantity: clampedQty,
        requestedQuantity: reqQty,
        availableStock,
        clamped: reqQty > availableStock,
        isAvailable: true,
      })
    }
    saveStoredCart(items.value)

    if (options.openDrawer !== false) {
      isDrawerOpen.value = true
    }

    toastStore.showToast({
      type: 'cart',
      title: isAr ? 'تمت الإضافة إلى السلة' : 'Added to Cart',
      subtitle: `${localeStore.localize(product.name, '')} • ${reqQty}x`,
      image: itemImage,
      actionLabel: isAr ? 'عرض السلة' : 'View Cart',
      actionRoute: '/cart',
    })

    // Sync asynchronously with server
    try {
      const res = await fetch(`${API_BASE}/api/cart/items`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({
          productId: product._id,
          variantSku,
          quantity: reqQty,
          selectedSpecs,
        }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as CartResponse
        applyServerPayload(data)
      }
    } catch {
      // Optimistic state stays intact offline
    }

    return true
  }

  async function updateQuantity(
    productId: string,
    variantSku: string,
    nextQuantity: number,
  ): Promise<void> {
    const idx = items.value.findIndex(
      (i) => i.productId === productId && i.variantSku.toLowerCase() === variantSku.toLowerCase(),
    )
    if (idx === -1) return

    const item = items.value[idx]
    if (!item) return

    if (nextQuantity <= 0) {
      await removeItem(productId, variantSku)
      return
    }

    const clamped = Math.min(
      Math.max(1, Math.floor(nextQuantity)),
      Math.max(1, item.availableStock),
    )
    item.quantity = clamped
    item.lineSubtotal = roundMoney(item.unitPrice * clamped)
    saveStoredCart(items.value)

    try {
      const res = await fetch(`${API_BASE}/api/cart/items/${encodeURIComponent(variantSku)}`, {
        method: 'PUT',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({ productId, variantSku, quantity: clamped }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as CartResponse
        applyServerPayload(data)
      }
    } catch {
      // Keep local update offline
    }
  }

  async function incrementQuantity(item: CartItem): Promise<void> {
    if (!item.isAvailable || item.quantity >= item.availableStock) return
    await updateQuantity(item.productId, item.variantSku, item.quantity + 1)
  }

  async function decrementQuantity(item: CartItem): Promise<void> {
    if (item.quantity <= 1) {
      await removeItem(item.productId, item.variantSku)
      return
    }
    await updateQuantity(item.productId, item.variantSku, item.quantity - 1)
  }

  async function removeItem(productId: string, variantSku?: string): Promise<void> {
    items.value = items.value.filter(
      (i) =>
        !(
          i.productId === productId &&
          (!variantSku || i.variantSku.toLowerCase() === variantSku.toLowerCase())
        ),
    )
    saveStoredCart(items.value)

    if (!variantSku) return
    try {
      const res = await fetch(
        `${API_BASE}/api/cart/items/${encodeURIComponent(variantSku)}?productId=${encodeURIComponent(productId)}`,
        {
          method: 'DELETE',
          headers: authStore.getSessionHeaders(),
        },
      )
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as CartResponse
        applyServerPayload(data)
      }
    } catch {
      // Optimistic removal stays intact
    }
  }

  async function clearCart(): Promise<void> {
    items.value = []
    saveStoredCart([])
    try {
      const res = await fetch(`${API_BASE}/api/cart`, {
        method: 'DELETE',
        headers: authStore.getSessionHeaders(),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as CartResponse
        applyServerPayload(data)
      }
    } catch {
      // Ignored
    }
  }

  function reset(): void {
    void clearCart()
  }

  function applyPromoCode(code: string): void {
    const trimmed = code.trim().toUpperCase()
    promoCode.value = trimmed
    const isAr = localeStore.currentLocale === 'ar'
    if (!trimmed) {
      promoFeedback.value = isAr ? 'الرجاء إدخال كود الخصم.' : 'Please enter a promo code.'
      return
    }
    promoFeedback.value = isAr
      ? 'كود الخصم غير صالح أو غير مفعل حالياً.'
      : 'Invalid or inactive promo code.'
  }

  async function createShareLink(): Promise<SharePayload> {
    await syncCart()
    const res = await fetch(`${API_BASE}/api/cart/share`, {
      method: 'POST',
      headers: authStore.getSessionHeaders(true),
    })
    authStore.captureGuestSession(res)
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Failed to generate cart share link')
    }
    return {
      type: 'cart',
      shareToken: data.shareToken,
      shareUrl: data.shareUrl,
      itemsCount: data.itemsCount,
    }
  }

  return {
    items,
    products,
    isDrawerOpen,
    isLoading,
    isSyncing,
    lastWarnings,
    promoCode,
    promoFeedback,
    taxRatePercent,
    priceIncludesVat,
    freeShippingEnabled,
    freeShippingThreshold,
    flatShippingFee,
    availableItems,
    totalItems,
    isEmpty,
    itemsSubtotal,
    vatAmount,
    subtotalExclVat,
    freeShippingQualified,
    amountToFreeShipping,
    freeShippingProgressPercent,
    shippingFee,
    grandTotal,
    tabbyInstallment,
    toggleDrawer,
    initCart,
    fetchCart,
    syncCart,
    addItem,
    updateQuantity,
    incrementQuantity,
    decrementQuantity,
    removeItem,
    clearCart,
    reset,
    applyPromoCode,
    createShareLink,
  }
})
