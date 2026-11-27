/**
 * @file wishlistStore.ts
 * @description Pinia store managing saved wishlist items (variant-aware), ItemCard heart sync,
 * slide-over WishlistDrawer, universal ShareModal state, move-to-cart actions, and guest/JWT sync.
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './authStore'
import { useCartStore, computeVariantActiveStock } from './cartStore'
import { useLocaleStore } from './localeStore'
import { useToastStore } from './toastStore'
import type { Product, ProductVariant, Warehouse } from '@/types/catalog'
import type { SharePayload, WishlistItem, WishlistResponse } from '@/types/cart'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const STORAGE_KEY = 'kz_wishlist_items'

function loadStoredWishlist(): WishlistItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((i) => i && i.productId)
  } catch {
    return []
  }
}

function saveStoredWishlist(items: WishlistItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage errors cleanly
  }
}

function pickDefaultProductVariant(product: Product): ProductVariant | null {
  const variants = Array.isArray(product.variants) ? product.variants : []
  if (variants.length === 0) return null
  for (const v of variants) {
    if (computeVariantActiveStock(product, v) > 0) return v
  }
  return variants[0] || null
}

export const useWishlistStore = defineStore('wishlist', () => {
  const authStore = useAuthStore()
  const cartStore = useCartStore()
  const localeStore = useLocaleStore()
  const toastStore = useToastStore()

  const items = ref<WishlistItem[]>(loadStoredWishlist())
  const shareToken = ref<string>('')
  const isDrawerOpen = ref(false)
  const isShareModalOpen = ref(false)
  const shareTargetType = ref<'wishlist' | 'cart'>('wishlist')
  const isLoading = ref(false)
  const initialized = ref(false)

  const totalCount = computed<number>(() => items.value.length)
  const isEmpty = computed<boolean>(() => items.value.length === 0)

  function isInWishlist(productId: string, variantSku?: string): boolean {
    if (!productId) return false
    if (variantSku) {
      const target = variantSku.trim().toLowerCase()
      return items.value.some(
        (i) => i.productId === productId && i.variantSku.toLowerCase() === target,
      )
    }
    return items.value.some((i) => i.productId === productId)
  }

  function applyServerPayload(data: WishlistResponse) {
    if (Array.isArray(data.items)) {
      items.value = data.items
      saveStoredWishlist(data.items)
    }
    if (data.shareToken) {
      shareToken.value = data.shareToken
    }
  }

  function toggleDrawer(open?: boolean) {
    isDrawerOpen.value = open !== undefined ? open : !isDrawerOpen.value
  }

  function openShareModal(type: 'wishlist' | 'cart' = 'wishlist') {
    shareTargetType.value = type
    isShareModalOpen.value = true
  }

  function closeShareModal() {
    isShareModalOpen.value = false
  }

  async function initWishlist(): Promise<void> {
    if (initialized.value) return
    initialized.value = true
    if (items.value.length > 0) {
      await syncWishlist()
    } else {
      await fetchWishlist()
    }
  }

  async function fetchWishlist(): Promise<void> {
    isLoading.value = true
    try {
      const res = await fetch(`${API_BASE}/api/wishlist`, {
        headers: authStore.getSessionHeaders(),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as WishlistResponse
        applyServerPayload(data)
      }
    } catch {
      // Keep local items offline
    } finally {
      isLoading.value = false
    }
  }

  async function syncWishlist(): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/api/wishlist/sync`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({
          items: items.value.map((i) => ({
            productId: i.productId,
            variantSku: i.variantSku,
          })),
        }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as WishlistResponse
        applyServerPayload(data)
      }
    } catch {
      // Keep local items offline
    }
  }

  async function toggleItem(
    product: Product,
    explicitVariant?: ProductVariant | null,
    activeWarehouses?: Warehouse[],
  ): Promise<'added' | 'removed'> {
    const productId = product._id
    const isAr = localeStore.currentLocale === 'ar'

    // Card-level toggle (no explicit variant): remove all saved entries for this product if already saved
    if (!explicitVariant && isInWishlist(productId)) {
      items.value = items.value.filter((i) => i.productId !== productId)
      saveStoredWishlist(items.value)
      try {
        const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
          method: 'POST',
          headers: authStore.getSessionHeaders(true),
          body: JSON.stringify({ productId, removeAllForProduct: true }),
        })
        authStore.captureGuestSession(res)
        if (res.ok) {
          const data = (await res.json()) as WishlistResponse
          applyServerPayload(data)
        }
      } catch {
        // Offline optimistic removal retained
      }
      return 'removed'
    }

    const chosenVariant = explicitVariant || pickDefaultProductVariant(product)
    const variantSku = chosenVariant?.sku || product.slug || product._id

    // Exact variant toggle
    if (isInWishlist(productId, variantSku)) {
      items.value = items.value.filter(
        (i) =>
          !(i.productId === productId && i.variantSku.toLowerCase() === variantSku.toLowerCase()),
      )
      saveStoredWishlist(items.value)
      try {
        const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
          method: 'POST',
          headers: authStore.getSessionHeaders(true),
          body: JSON.stringify({ productId, variantSku }),
        })
        authStore.captureGuestSession(res)
        if (res.ok) {
          const data = (await res.json()) as WishlistResponse
          applyServerPayload(data)
        }
      } catch {
        // Offline optimistic removal retained
      }
      return 'removed'
    }

    // Add to wishlist (allowed even when out of stock)
    const stock = computeVariantActiveStock(product, chosenVariant, activeWarehouses)
    const basePrice = Number(product.basePrice || product.price || 0)
    const unitPrice = Math.max(0, basePrice + Number(chosenVariant?.priceAdjustment || 0))
    const brandObj = typeof product.brand === 'object' && product.brand ? product.brand : null
    const catObj =
      typeof product.category === 'object' && product.category ? product.category : null
    const itemImage =
      chosenVariant?.image || product.thumbnail || product.image || product.gallery?.[0] || ''

    items.value.push({
      productId,
      slug: product.slug,
      name: product.name,
      brandName: brandObj?.name || { ar: '', en: '' },
      ...(brandObj?.slug ? { brandSlug: brandObj.slug } : {}),
      ...(catObj?.name ? { categoryName: catObj.name } : {}),
      ...(catObj?.slug ? { categorySlug: catObj.slug } : {}),
      image: itemImage,
      variantSku,
      selectedSpecDisplays: [],
      unitPrice,
      availableStock: stock,
      inStock: stock > 0,
      isAvailable: product.status === 'active',
    })
    saveStoredWishlist(items.value)

    toastStore.showToast({
      type: 'wishlist',
      title: isAr ? 'تم الحفظ في المفضلة' : 'Saved to Wishlist',
      subtitle: localeStore.localize(product.name, ''),
      image: itemImage,
      actionLabel: isAr ? 'عرض المفضلة' : 'View Wishlist',
      actionRoute: '/wishlist',
    })

    try {
      const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({ productId, variantSku }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as WishlistResponse
        applyServerPayload(data)
      }
    } catch {
      // Offline optimistic save retained
    }
    return 'added'
  }

  async function removeWishlistEntry(productId: string, variantSku: string): Promise<void> {
    items.value = items.value.filter(
      (i) =>
        !(i.productId === productId && i.variantSku.toLowerCase() === variantSku.toLowerCase()),
    )
    saveStoredWishlist(items.value)
    try {
      const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({ productId, variantSku }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = (await res.json()) as WishlistResponse
        applyServerPayload(data)
      }
    } catch {
      // Keep local removal
    }
  }

  async function moveToCart(item: WishlistItem): Promise<boolean> {
    const isAr = localeStore.currentLocale === 'ar'
    if (!item.isAvailable || !item.inStock || item.availableStock <= 0) {
      toastStore.showToast({
        type: 'warning',
        title: isAr ? 'غير متوفر للنقل للسلة' : 'Item Unavailable for Cart',
        subtitle: localeStore.localize(item.name, ''),
      })
      return false
    }

    try {
      const res = await fetch(`${API_BASE}/api/wishlist/move-to-cart`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({
          productId: item.productId,
          variantSku: item.variantSku,
        }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = await res.json()
        if (data.wishlist) applyServerPayload(data.wishlist)
        if (data.cart) {
          cartStore.items = data.cart.items
        }
        isDrawerOpen.value = false
        cartStore.toggleDrawer(true)
        return true
      }
    } catch {
      // Fallback to fetching product and adding directly if server unreachable
    }
    return false
  }

  async function addAllToCart(): Promise<number> {
    const isAr = localeStore.currentLocale === 'ar'
    try {
      const res = await fetch(`${API_BASE}/api/wishlist/move-to-cart`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({ moveAll: true }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        const data = await res.json()
        if (data.wishlist) applyServerPayload(data.wishlist)
        if (data.cart) {
          cartStore.items = data.cart.items
        }
        const moved = Number(data.movedCount || 0)
        if (moved > 0) {
          isDrawerOpen.value = false
          cartStore.toggleDrawer(true)
        } else {
          toastStore.showToast({
            type: 'warning',
            title: isAr ? 'لا توجد منتجات متوفرة في المخزون' : 'No in-stock items to add',
          })
        }
        return moved
      }
    } catch {
      // Ignore network errors
    }
    return 0
  }

  async function createShareLink(): Promise<SharePayload> {
    await syncWishlist()
    const res = await fetch(`${API_BASE}/api/wishlist/share`, {
      method: 'POST',
      headers: authStore.getSessionHeaders(true),
    })
    authStore.captureGuestSession(res)
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Failed to generate wishlist share link')
    }
    shareToken.value = data.shareToken
    return {
      type: 'wishlist',
      shareToken: data.shareToken,
      shareUrl: data.shareUrl,
      itemsCount: data.itemsCount,
    }
  }

  return {
    items,
    shareToken,
    isDrawerOpen,
    isShareModalOpen,
    shareTargetType,
    isLoading,
    totalCount,
    isEmpty,
    isInWishlist,
    toggleDrawer,
    openShareModal,
    closeShareModal,
    initWishlist,
    fetchWishlist,
    syncWishlist,
    toggleItem,
    removeWishlistEntry,
    moveToCart,
    addAllToCart,
    createShareLink,
  }
})
