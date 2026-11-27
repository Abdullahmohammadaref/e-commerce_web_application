<!--
  @view SharedWishlistView
  @description Accountless public shared list view rendering either a Shared Wishlist
  (/wishlist/share/:token) or Shared Cart snapshot (/cart/share/:token), with live stock re-validation,
  disabled archived/draft item indicators, and one-click Copy All to My Cart.
-->

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useLocaleStore } from '@/stores/locale'
import { useCartStore } from '@/stores/cartStore'
import type { Product } from '@/types/catalog'
import type { CartItem, WishlistItem, SharedCollectionResponse } from '@/types/cart'
import noImage from '@/assets/images/no-image.svg'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const route = useRoute()
const localeStore = useLocaleStore()
const cartStore = useCartStore()

const isLoading = ref(true)
const isInvalid = ref(false)
const sharedData = ref<SharedCollectionResponse | null>(null)
const isCopyingAll = ref(false)

const shareKind = computed<'cart' | 'wishlist'>(() =>
  route.meta.shareType === 'cart' || route.path.startsWith('/cart/share') ? 'cart' : 'wishlist',
)

const resolveImage = (img?: string): string => {
  if (!img) return noImage
  if (img.startsWith('http') || img.startsWith('data:')) return img
  const normalized = img.startsWith('/') ? img : `/${img}`
  return `${API_BASE}${normalized}`
}

useHead(() => ({
  title: `${
    shareKind.value === 'cart'
      ? localeStore.dict.share.sharedCartHeader
      : localeStore.dict.share.sharedWishlistHeader
  } | Karizma Middle East`,
}))

const getItemQty = (item: CartItem | WishlistItem): number => {
  if ('quantity' in item && typeof item.quantity === 'number' && item.quantity > 0) {
    return item.quantity
  }
  return 1
}

const isItemInStock = (item: CartItem | WishlistItem): boolean => {
  if (!item.isAvailable) return false
  return item.availableStock > 0
}

const toMinimalProduct = (item: CartItem | WishlistItem): Product => ({
  _id: item.productId,
  sku: item.variantSku,
  slug: item.slug,
  name: item.name,
  description: { ar: '', en: '' },
  price: item.unitPrice,
  image: item.image,
  gallery: [],
  category: {
    _id: '',
    name: item.categoryName || { ar: '', en: '' },
    slug: item.categorySlug || '',
    tier: 'sub',
  },
  brand: {
    _id: '',
    name: item.brandName || { ar: '', en: '' },
    slug: item.brandSlug || '',
  },
  variants: [
    {
      sku: item.variantSku,
      price: item.unitPrice,
      stock: item.availableStock,
      warehouseStock: [],
      image: item.image,
    },
  ],
  status: 'published',
})

const addSingleItem = async (item: CartItem | WishlistItem) => {
  if (!isItemInStock(item)) return
  const minimal = toMinimalProduct(item)
  await cartStore.addItem(
    minimal,
    minimal.variants[0],
    getItemQty(item),
    item.selectedSpecDisplays,
    { openDrawer: true },
  )
}

const copyAllToCart = async () => {
  if (!sharedData.value || isCopyingAll.value) return
  isCopyingAll.value = true
  try {
    const validItems = sharedData.value.items.filter(isItemInStock)
    for (let i = 0; i < validItems.length; i += 1) {
      const item = validItems[i]
      if (!item) continue
      const minimal = toMinimalProduct(item)
      await cartStore.addItem(
        minimal,
        minimal.variants[0],
        getItemQty(item),
        item.selectedSpecDisplays,
        { openDrawer: i === validItems.length - 1 },
      )
    }
  } finally {
    isCopyingAll.value = false
  }
}

const fetchSharedList = async (token: string) => {
  isLoading.value = true
  isInvalid.value = false
  sharedData.value = null
  try {
    const endpoint =
      shareKind.value === 'cart'
        ? `${API_BASE}/api/cart/share/${encodeURIComponent(token)}`
        : `${API_BASE}/api/wishlist/share/${encodeURIComponent(token)}`
    const res = await fetch(endpoint)
    if (!res.ok) {
      isInvalid.value = true
      return
    }
    const data = (await res.json()) as SharedCollectionResponse
    sharedData.value = data
  } catch {
    isInvalid.value = true
  } finally {
    isLoading.value = false
  }
}

watch(
  () => [String(route.params.token || ''), shareKind.value] as const,
  ([token]) => {
    if (token) {
      fetchSharedList(token)
    } else {
      isInvalid.value = true
      isLoading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="shared-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="shared-container">
      <!-- Invalid / Expired Token -->
      <section v-if="isInvalid" class="invalid-card">
        <h1 class="invalid-title">{{ localeStore.dict.share.invalidShareTitle }}</h1>
        <p class="invalid-desc">{{ localeStore.dict.share.invalidShareDesc }}</p>
        <RouterLink to="/products" class="btn-primary">
          {{ localeStore.dict.pdp.browseCatalogue }}
        </RouterLink>
      </section>

      <!-- Loading -->
      <section v-else-if="isLoading" class="loading-box">
        <div class="spinner"></div>
      </section>

      <!-- Loaded Shared Collection -->
      <template v-else-if="sharedData">
        <header class="page-header">
          <div>
            <p class="eyebrow">KARIZMA MIDDLE EAST</p>
            <h1 class="page-title">
              {{
                shareKind === 'cart'
                  ? localeStore.dict.share.sharedCartHeader
                  : localeStore.dict.share.sharedWishlistHeader
              }}
            </h1>
            <p class="count-sub">
              <strong class="mono">{{ sharedData.availableCount }}</strong>
              {{ localeStore.dict.share.availableItemsLabel }}
            </p>
          </div>

          <button
            v-if="sharedData.availableCount > 0"
            type="button"
            class="btn-primary"
            :disabled="isCopyingAll"
            @click="copyAllToCart"
          >
            {{ localeStore.dict.share.copyAllToCart }}
          </button>
        </header>

        <div class="cards-grid">
          <article
            v-for="item in sharedData.items"
            :key="`${item.productId}-${item.variantSku}`"
            class="shared-card"
            :class="{ 'is-unavailable': !item.isAvailable }"
          >
            <div class="card-media">
              <RouterLink
                v-if="item.isAvailable"
                :to="`/product/${item.slug || item.productId}`"
                class="img-link"
              >
                <img :src="resolveImage(item.image)" :alt="localeStore.localize(item.name)" />
              </RouterLink>
              <div v-else class="img-link disabled">
                <img :src="resolveImage(item.image)" :alt="localeStore.localize(item.name)" />
              </div>

              <span v-if="shareKind === 'cart'" class="qty-pill mono">
                × {{ getItemQty(item) }}
              </span>
            </div>

            <div class="card-body">
              <p v-if="localeStore.localize(item.brandName)" class="item-brand">
                {{ localeStore.localize(item.brandName) }}
              </p>

              <RouterLink
                v-if="item.isAvailable"
                :to="`/product/${item.slug || item.productId}`"
                class="item-title"
              >
                {{ localeStore.localize(item.name) }}
              </RouterLink>
              <p v-else class="item-title muted">{{ localeStore.localize(item.name) }}</p>

              <div v-if="item.selectedSpecDisplays.length" class="specs-list">
                <span v-for="spec in item.selectedSpecDisplays" :key="spec.code" class="spec-chip">
                  <span
                    v-if="spec.colorHex"
                    class="swatch"
                    :style="{ backgroundColor: spec.colorHex }"
                  ></span>
                  {{ localeStore.localize(spec.valueLabel) }}
                </span>
              </div>

              <div class="price-row">
                <span class="price-val mono">{{ item.unitPrice.toFixed(2) }} ⃁</span>
                <span v-if="!item.isAvailable" class="status-tag unavailable">
                  {{ localeStore.dict.share.unavailableItemNotice }}
                </span>
                <span v-else-if="item.availableStock <= 0" class="status-tag oos">
                  {{ localeStore.dict.wishlist.outOfStock }}
                </span>
              </div>

              <button
                type="button"
                class="btn-primary card-add-btn"
                :disabled="!isItemInStock(item)"
                @click="addSingleItem(item)"
              >
                {{ localeStore.dict.share.addToMyCart }}
              </button>
            </div>
          </article>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.shared-page {
  background: var(--kz-canvas-bg, #faf9f6);
  color: var(--kz-text-primary, #121212);
  min-height: 75vh;
  padding: 2rem 1.5rem 4.5rem;
}

.shared-container {
  max-width: 1320px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
  margin-bottom: 2rem;
}

.eyebrow {
  margin: 0 0 0.35rem;
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  color: var(--kz-gold-hover, #b08d47);
}

.page-title {
  margin: 0;
  font-family: var(--kz-font-serif, serif);
  font-size: clamp(1.6rem, 2.6vw, 2.2rem);
  font-weight: 600;
}

.count-sub {
  margin: 0.35rem 0 0;
  font-size: 0.9rem;
  color: var(--kz-text-secondary, #555555);
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
}

@media (max-width: 1080px) {
  .cards-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .cards-grid {
    grid-template-columns: 1fr;
  }
}

.shared-card {
  display: flex;
  flex-direction: column;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
}

.shared-card.is-unavailable {
  opacity: 0.65;
  background: var(--kz-surface-stone, #f5f3ef);
}

.card-media {
  position: relative;
  aspect-ratio: 1 / 1;
  background: var(--kz-surface-stone, #f5f3ef);
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
  overflow: hidden;
}

.img-link {
  display: block;
  width: 100%;
  height: 100%;
}

.img-link.disabled {
  filter: grayscale(100%);
}

.img-link img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.qty-pill {
  position: absolute;
  bottom: 0.65rem;
  inset-inline-start: 0.65rem;
  padding: 0.25rem 0.55rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  font-size: 0.8rem;
  font-weight: 700;
}

.card-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1rem;
}

.item-brand {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--kz-text-muted, #777777);
}

.item-title {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121212);
  text-decoration: none;
  line-height: 1.35;
}

.item-title:hover {
  color: var(--kz-gold-hover, #b08d47);
}

.item-title.muted {
  color: var(--kz-text-muted, #777777);
}

.item-sku {
  margin: 0;
  font-size: 0.74rem;
  color: var(--kz-text-muted, #777777);
}

.specs-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.spec-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.12rem 0.4rem;
  font-size: 0.74rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.swatch {
  width: 0.65rem;
  height: 0.65rem;
  border: 1px solid rgba(0, 0, 0, 0.25);
  display: inline-block;
}

.price-row {
  margin-top: auto;
  padding-top: 0.65rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.price-val {
  font-size: 1rem;
  font-weight: 700;
}

.status-tag {
  padding: 0.15rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 600;
}

.status-tag.ok {
  background: #dcfce7;
  color: #166534;
}

.status-tag.oos,
.status-tag.unavailable {
  background: #fee2e2;
  color: #991b1b;
}

.btn-primary {
  border-radius: 0px !important;
  padding: 0.78rem 1.25rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.btn-primary:hover:not(:disabled) {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.btn-primary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.card-add-btn {
  width: 100%;
  margin-top: 0.5rem;
}

.invalid-card {
  max-width: 560px;
  margin: 3rem auto;
  padding: 2.75rem 2rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  text-align: center;
}

.invalid-title {
  margin: 0 0 0.75rem;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.55rem;
}

.invalid-desc {
  margin: 0 0 1.5rem;
  color: var(--kz-text-secondary, #555555);
  line-height: 1.55;
}

.loading-box {
  min-height: 45vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner {
  width: 2.25rem;
  height: 2.25rem;
  border: 2px solid var(--kz-border, #e5e2dc);
  border-top-color: var(--kz-obsidian, #0a0a0a);
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.mono {
  font-family: var(--kz-font-mono, monospace);
}
</style>
