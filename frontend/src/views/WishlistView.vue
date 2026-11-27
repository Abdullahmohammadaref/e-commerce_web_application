<!--
  @view WishlistView
  @description Full Saved Items / Wishlist page with variant-specific Move to Cart,
  Add All to Cart, live stock badges, Share Wishlist modal, and empty recommended shelf.
-->

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useLocaleStore } from '@/stores/locale'
import type { Product } from '@/types/catalog'
import ItemCard from '@/components/ItemCard.vue'
import noImage from '@/assets/images/no-image.svg'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const wishlistStore = useWishlistStore()
const localeStore = useLocaleStore()

useHead(() => ({
  title: `${localeStore.dict.wishlist.title} | Karizma Middle East`,
}))

const recommendedProducts = ref<Product[]>([])

const resolveImage = (img?: string): string => {
  if (!img) return noImage
  if (img.startsWith('http') || img.startsWith('data:')) return img
  const normalized = img.startsWith('/') ? img : `/${img}`
  return `${API_BASE}${normalized}`
}

const fetchRecommended = async () => {
  try {
    const res = await fetch(`${API_BASE}/api/products?status=published&limit=4`)
    if (!res.ok) return
    const data = (await res.json()) as { products?: Product[] } | Product[]
    recommendedProducts.value = (Array.isArray(data) ? data : data.products || []).slice(0, 4)
  } catch {
    recommendedProducts.value = []
  }
}

onMounted(() => {
  fetchRecommended()
})
</script>

<template>
  <div class="wishlist-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="wishlist-container">
      <header class="page-header">
        <div class="title-block">
          <h1 class="page-title">{{ localeStore.dict.wishlist.title }}</h1>
          <span class="count-badge mono">({{ wishlistStore.totalCount }})</span>
        </div>

        <div v-if="!wishlistStore.isEmpty" class="header-actions">
          <button
            type="button"
            class="btn-secondary"
            @click="wishlistStore.openShareModal('wishlist')"
          >
            {{ localeStore.dict.wishlist.shareWishlist }}
          </button>
          <button type="button" class="btn-primary" @click="wishlistStore.addAllToCart()">
            {{ localeStore.dict.wishlist.addAllToCart }}
          </button>
        </div>
      </header>

      <!-- Empty State + Recommended Shelf -->
      <section v-if="wishlistStore.isEmpty" class="empty-section">
        <div class="empty-card">
          <svg
            class="empty-icon"
            width="56"
            height="56"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.3"
          >
            <path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
            />
          </svg>
          <h2 class="empty-title">{{ localeStore.dict.wishlist.emptyTitle }}</h2>
          <p class="empty-desc">{{ localeStore.dict.wishlist.emptyDesc }}</p>
          <RouterLink to="/products" class="btn-primary">
            {{ localeStore.dict.wishlist.exploreCatalogue }}
          </RouterLink>
        </div>

        <div v-if="recommendedProducts.length > 0" class="recommended-section">
          <h2 class="section-heading">{{ localeStore.dict.wishlist.recommendedTitle }}</h2>
          <div class="cards-grid">
            <ItemCard
              v-for="prod in recommendedProducts"
              :key="prod._id"
              :item="prod"
              contentType="product"
            />
          </div>
        </div>
      </section>

      <!-- Populated 4-Column Wishlist Grid -->
      <div v-else class="cards-grid">
        <article
          v-for="item in wishlistStore.items"
          :key="`${item.productId}-${item.variantSku}`"
          class="wish-card"
          :class="{ 'is-unavailable': !item.isAvailable }"
        >
          <div class="wish-media">
            <RouterLink :to="`/product/${item.slug || item.productId}`" class="wish-img-link">
              <img :src="resolveImage(item.image)" :alt="localeStore.localize(item.name)" />
            </RouterLink>
            <button
              type="button"
              class="remove-corner-btn"
              :aria-label="localeStore.dict.cart.remove"
              @click="wishlistStore.removeWishlistEntry(item.productId, item.variantSku)"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div class="wish-body">
            <p v-if="localeStore.localize(item.brandName)" class="wish-brand">
              {{ localeStore.localize(item.brandName) }}
            </p>
            <RouterLink :to="`/product/${item.slug || item.productId}`" class="wish-title">
              {{ localeStore.localize(item.name) }}
            </RouterLink>

            <div v-if="item.selectedSpecDisplays.length" class="wish-specs">
              <span v-for="spec in item.selectedSpecDisplays" :key="spec.code" class="spec-chip">
                <span
                  v-if="spec.colorHex"
                  class="spec-swatch"
                  :style="{ backgroundColor: spec.colorHex }"
                ></span>
                {{ localeStore.localize(spec.valueLabel) }}
              </span>
            </div>

            <div class="wish-price-row">
              <span class="wish-price mono">{{ item.unitPrice.toFixed(2) }} ⃁</span>
              <span v-if="!item.isAvailable" class="stock-pill unavailable">
                {{ localeStore.dict.wishlist.unavailableNotice }}
              </span>
              <span v-else-if="!item.inStock" class="stock-pill oos">
                {{ localeStore.dict.wishlist.outOfStock }}
              </span>
            </div>

            <button
              type="button"
              class="btn-primary move-full-btn"
              :disabled="!item.isAvailable || !item.inStock"
              @click="wishlistStore.moveToCart(item)"
            >
              {{ localeStore.dict.wishlist.moveToCart }}
            </button>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wishlist-page {
  background: var(--kz-canvas-bg, #faf9f6);
  color: var(--kz-text-primary, #121212);
  min-height: 75vh;
  padding: 2rem 1.5rem 4.5rem;
}

.wishlist-container {
  max-width: 1320px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
  margin-bottom: 2rem;
}

.title-block {
  display: flex;
  align-items: baseline;
  gap: 0.6rem;
}

.page-title {
  margin: 0;
  font-family: var(--kz-font-serif, serif);
  font-size: clamp(1.6rem, 2.6vw, 2.2rem);
  font-weight: 600;
}

.count-badge {
  color: var(--kz-text-muted, #777777);
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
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

.wish-card {
  display: flex;
  flex-direction: column;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
}

.wish-card.is-unavailable {
  opacity: 0.72;
}

.wish-media {
  position: relative;
  aspect-ratio: 1 / 1;
  background: var(--kz-surface-stone, #f5f3ef);
  overflow: hidden;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.wish-img-link {
  display: block;
  width: 100%;
  height: 100%;
}

.wish-img-link img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.remove-corner-btn {
  position: absolute;
  top: 0.65rem;
  inset-inline-end: 0.65rem;
  width: 2rem;
  height: 2rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  cursor: pointer;
}

.remove-corner-btn:hover {
  border-color: #991b1b;
  color: #991b1b;
}

.wish-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1rem;
}

.wish-brand {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--kz-text-muted, #777777);
}

.wish-title {
  font-size: 0.96rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121212);
  text-decoration: none;
  line-height: 1.35;
}

.wish-title:hover {
  color: var(--kz-gold-hover, #b08d47);
}

.wish-sku {
  margin: 0;
  font-size: 0.74rem;
  color: var(--kz-text-muted, #777777);
}

.wish-specs {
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

.spec-swatch {
  width: 0.65rem;
  height: 0.65rem;
  border: 1px solid rgba(0, 0, 0, 0.25);
  display: inline-block;
}

.wish-price-row {
  margin-top: auto;
  padding-top: 0.6rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.wish-price {
  font-weight: 700;
  font-size: 1rem;
}

.stock-pill {
  padding: 0.15rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 600;
}

.stock-pill.in {
  background: #dcfce7;
  color: #166534;
}

.stock-pill.low {
  background: #fef3c7;
  color: #92400e;
}

.stock-pill.oos,
.stock-pill.unavailable {
  background: #fee2e2;
  color: #991b1b;
}

.btn-primary,
.btn-secondary {
  border-radius: 0px !important;
  padding: 0.72rem 1.15rem;
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.btn-primary {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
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

.btn-secondary {
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.move-full-btn {
  width: 100%;
  margin-top: 0.5rem;
}

.empty-card {
  padding: 3.5rem 2rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  text-align: center;
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
}

.empty-icon {
  color: var(--kz-text-muted, #777777);
}

.empty-title {
  margin: 0;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.45rem;
}

.empty-desc {
  margin: 0 0 0.5rem;
  color: var(--kz-text-secondary, #555555);
  line-height: 1.55;
}

.recommended-section {
  margin-top: 3.5rem;
}

.section-heading {
  margin: 0 0 1.25rem;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.45rem;
}

.mono {
  font-family: var(--kz-font-mono, monospace);
}
</style>
