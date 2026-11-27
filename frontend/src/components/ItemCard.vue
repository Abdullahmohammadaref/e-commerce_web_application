<!--
  @component ItemCard
  @description Product card with strict 90-degree edges,
  clean pricing in ⃁, wishlist bookmark trigger, and brand label.
-->

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/localeStore'
import { useWishlistStore } from '@/stores/wishlistStore'

const props = defineProps<{
  item: any
  contentType?: 'product' | 'category' | 'brand'
}>()

const emit = defineEmits<{
  (e: 'toggleWishlist', item: any): void
}>()

const localeStore = useLocaleStore()
const wishlistStore = useWishlistStore()
const isWishlisted = computed(() => {
  const id = props.item?._id ? String(props.item._id) : ''
  return id ? wishlistStore.isInWishlist(id) : false
})

const isProduct = computed(() => !props.contentType || props.contentType === 'product')

const localizedName = computed(() => {
  return localeStore.localize(props.item?.name, '')
})

const localizedBrandName = computed(() => {
  const brand = props.item?.brand
  if (!brand) return ''
  if (typeof brand === 'string') return brand
  return localeStore.localize(brand.name, '')
})

function resolveAssetUrl(img?: string): string {
  if (!img) return ''
  if (img.startsWith('http') || img.startsWith('data:')) return img
  const base = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
  return `${base}${img}`
}

const primaryImage = computed(() => {
  const img = props.item.thumbnail || props.item.image || props.item.logoUrl
  if (!img) {
    return 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80'
  }
  return resolveAssetUrl(img)
})

const secondaryHoverImage = computed(() => {
  if (!isProduct.value || !props.item?.enableHoverImage || !props.item?.hoverImage) {
    return ''
  }
  const resolved = resolveAssetUrl(props.item.hoverImage)
  return resolved && resolved !== primaryImage.value ? resolved : ''
})

const targetRoute = computed(() => {
  if (props.contentType === 'category') {
    return `/categories/${props.item.slug || props.item._id}`
  }
  if (props.contentType === 'brand') {
    return `/brands/${props.item.slug || props.item._id}`
  }
  return `/product/${props.item.slug || props.item._id}`
})

const priceSAR = computed(() => {
  const p = props.item.basePrice !== undefined ? props.item.basePrice : props.item.price || 0
  return Number(p).toFixed(2)
})

async function handleToggleWishlist(e: Event) {
  e.preventDefault()
  e.stopPropagation()
  if ((props.contentType === 'product' || !props.contentType) && props.item?._id) {
    await wishlistStore.toggleItem(props.item)
  }
  emit('toggleWishlist', props.item)
}
</script>

<template>
  <article class="kz-item-card">
    <RouterLink :to="targetRoute" class="kz-card-inner">
      <!-- Media Stage -->
      <div class="kz-card-media">
        <img
          :src="primaryImage"
          :alt="localizedName"
          class="kz-card-img kz-card-img--primary"
          :class="{ 'has-hover-swap': Boolean(secondaryHoverImage) }"
        />
        <img
          v-if="secondaryHoverImage"
          :src="secondaryHoverImage"
          :alt="localizedName"
          class="kz-card-img kz-card-img--secondary"
          aria-hidden="true"
          loading="lazy"
        />

        <!-- Wishlist Bookmark Button (Stitch prototype standard) -->
        <button
          v-if="isProduct"
          type="button"
          class="kz-wishlist-btn"
          :class="{ 'is-active': isWishlisted }"
          :aria-label="localeStore.currentLocale === 'ar' ? 'إضافة إلى المفضلة' : 'Add to Wishlist'"
          @click="handleToggleWishlist"
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            :fill="isWishlisted ? '#e11d48' : 'none'"
            :stroke="isWishlisted ? '#e11d48' : 'currentColor'"
            stroke-width="1.8"
            stroke-linecap="square"
            stroke-linejoin="miter"
            aria-hidden="true"
          >
            <path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
            />
          </svg>
        </button>
      </div>

      <!-- Card Information -->
      <div class="kz-card-body">
        <div v-if="localizedBrandName" class="kz-card-brand">
          {{ localizedBrandName }}
        </div>

        <h3 class="kz-card-title">{{ localizedName }}</h3>

        <!-- Price Section -->
        <div v-if="isProduct" class="kz-card-footer">
          <div class="kz-price-block">
            <span class="kz-price-amount">{{ priceSAR }} <span class="kz-currency">⃁</span></span>
          </div>
        </div>
      </div>
    </RouterLink>
  </article>
</template>

<style scoped>
.kz-item-card {
  width: 100%;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 0px !important;
  transition: all 0.25s ease;
  position: relative;
  overflow: hidden;
}

.kz-item-card:hover {
  border-color: var(--kz-gold, #c5a880);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}

.kz-card-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  text-decoration: none;
  color: inherit;
}

.kz-card-media {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  background: var(--kz-canvas-bg, #fcfbf9);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.kz-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition:
    transform 0.4s ease,
    opacity 0.35s ease;
}

.kz-card-img--primary {
  position: relative;
  z-index: 1;
}

.kz-card-img--secondary {
  position: absolute;
  inset: 0;
  z-index: 2;
  opacity: 0;
}

.kz-item-card:hover .kz-card-img--primary {
  transform: scale(1.04);
}

.kz-item-card:hover .kz-card-img--primary.has-hover-swap {
  opacity: 0;
}

.kz-item-card:hover .kz-card-img--secondary {
  opacity: 1;
  transform: scale(1.04);
}

/* Wishlist Bookmark Button */
.kz-wishlist-btn {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 5;
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid var(--kz-border, #e5e0dc);
  border-radius: 9999px !important;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--kz-text-secondary, #5c554e);
  cursor: pointer;
  transition: all 0.2s ease;
}

[dir='rtl'] .kz-wishlist-btn {
  right: auto;
  left: 0.75rem;
}

.kz-wishlist-btn:hover {
  color: #e11d48;
  border-color: #e11d48;
  background: #ffffff;
}

.kz-wishlist-btn.is-active {
  color: #e11d48;
  border-color: #e11d48;
  background: #ffffff;
}

.kz-card-body {
  padding: 1rem 1.125rem;
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: space-between;
  gap: 0.5rem;
}

.kz-card-brand {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--kz-text-muted, #8c827a);
}

.kz-card-title {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: 1.4;
  color: var(--kz-obsidian, #121110);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}

.kz-card-footer {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--kz-border-hairline, rgba(18, 17, 16, 0.08));
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.kz-price-block {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
}

.kz-price-amount {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--kz-obsidian, #121110);
}

.kz-currency {
  font-family: var(--kz-font-body, sans-serif);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--kz-obsidian, #121110);
}
</style>
