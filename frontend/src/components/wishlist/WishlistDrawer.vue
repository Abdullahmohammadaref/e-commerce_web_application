<!--
  @component WishlistDrawer
  @description Slide-over saved items drawer supporting variant-aware Move to Cart,
  Add All to Cart, live stock badges, and Share Wishlist modal launch.
-->

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useLocaleStore } from '@/stores/locale'
import noImage from '@/assets/images/no-image.svg'

const router = useRouter()
const wishlistStore = useWishlistStore()
const localeStore = useLocaleStore()

const resolveImage = (img?: string): string => {
  if (!img) return noImage
  if (img.startsWith('http') || img.startsWith('data:')) return img
  const base = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
  const normalized = img.startsWith('/') ? img : `/${img}`
  return `${base}${normalized}`
}

const closeDrawer = () => {
  wishlistStore.toggleDrawer(false)
}

const goToRoute = (path: string) => {
  closeDrawer()
  router.push(path)
}

const openShare = () => {
  closeDrawer()
  wishlistStore.openShareModal('wishlist')
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && wishlistStore.isDrawerOpen) {
    closeDrawer()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="kz-fade">
      <div
        v-if="wishlistStore.isDrawerOpen"
        class="drawer-backdrop"
        aria-hidden="true"
        @click="closeDrawer"
      ></div>
    </Transition>

    <Transition :name="localeStore.isRtl ? 'kz-slide-rtl' : 'kz-slide-ltr'">
      <aside
        v-if="wishlistStore.isDrawerOpen"
        class="drawer-panel"
        :dir="localeStore.isRtl ? 'rtl' : 'ltr'"
        role="dialog"
        aria-modal="true"
        :aria-label="localeStore.dict.wishlist.drawerTitle"
      >
        <!-- Header -->
        <header class="drawer-header">
          <div class="drawer-title-group">
            <h2 class="drawer-title">{{ localeStore.dict.wishlist.drawerTitle }}</h2>
            <span class="drawer-count">({{ wishlistStore.totalCount }})</span>
          </div>
          <button
            type="button"
            class="close-btn"
            :aria-label="localeStore.dict.share.close"
            @click="closeDrawer"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <!-- Quick Actions Toolbar -->
        <div v-if="!wishlistStore.isEmpty" class="toolbar-row">
          <button type="button" class="toolbar-btn" @click="openShare">
            {{ localeStore.dict.wishlist.shareWishlist }}
          </button>
          <button type="button" class="toolbar-btn primary" @click="wishlistStore.addAllToCart()">
            {{ localeStore.dict.wishlist.addAllToCart }}
          </button>
        </div>

        <!-- Body -->
        <div class="drawer-body">
          <div v-if="wishlistStore.isEmpty" class="empty-state">
            <svg
              class="empty-icon"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.3"
            >
              <path
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              />
            </svg>
            <h3 class="empty-title">{{ localeStore.dict.wishlist.emptyTitle }}</h3>
            <p class="empty-desc">{{ localeStore.dict.wishlist.emptyDesc }}</p>
            <button type="button" class="btn-primary full-width" @click="goToRoute('/products')">
              {{ localeStore.dict.wishlist.exploreCatalogue }}
            </button>
          </div>

          <ul v-else class="drawer-items-list">
            <li
              v-for="item in wishlistStore.items"
              :key="`${item.productId}-${item.variantSku}`"
              class="drawer-item"
              :class="{ 'is-unavailable': !item.isAvailable }"
            >
              <RouterLink
                :to="`/product/${item.slug || item.productId}`"
                class="item-thumb"
                @click="closeDrawer"
              >
                <img :src="resolveImage(item.image)" :alt="localeStore.localize(item.name)" />
              </RouterLink>

              <div class="item-info">
                <div class="item-top-row">
                  <RouterLink
                    :to="`/product/${item.slug || item.productId}`"
                    class="item-name"
                    @click="closeDrawer"
                  >
                    {{ localeStore.localize(item.name) }}
                  </RouterLink>
                  <button
                    type="button"
                    class="remove-btn"
                    :aria-label="localeStore.dict.cart.remove"
                    @click="wishlistStore.removeWishlistEntry(item.productId, item.variantSku)"
                  >
                    <svg
                      width="15"
                      height="15"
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

                <div v-if="item.selectedSpecDisplays.length" class="item-specs">
                  <span
                    v-for="spec in item.selectedSpecDisplays"
                    :key="spec.code"
                    class="spec-chip"
                  >
                    <span
                      v-if="spec.colorHex"
                      class="spec-swatch"
                      :style="{ backgroundColor: spec.colorHex }"
                    ></span>
                    {{ localeStore.localize(spec.label) }}:
                    {{ localeStore.localize(spec.valueLabel) }}
                  </span>
                </div>

                <div class="item-meta-row">
                  <span class="item-price mono">{{ item.unitPrice.toFixed(2) }} ⃁</span>
                  <span v-if="!item.isAvailable" class="stock-badge unavailable">
                    {{ localeStore.dict.wishlist.unavailableNotice }}
                  </span>
                  <span v-else-if="!item.inStock" class="stock-badge oos">
                    {{ localeStore.dict.wishlist.outOfStock }}
                  </span>
                </div>

                <div class="item-actions">
                  <button
                    type="button"
                    class="move-btn"
                    :disabled="!item.isAvailable || !item.inStock"
                    @click="wishlistStore.moveToCart(item)"
                  >
                    {{ localeStore.dict.wishlist.moveToCart }}
                  </button>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <!-- Sticky Footer -->
        <footer v-if="!wishlistStore.isEmpty" class="drawer-footer">
          <button type="button" class="btn-secondary full-width" @click="goToRoute('/wishlist')">
            {{ localeStore.dict.wishlist.viewFullWishlist }}
          </button>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1050;
  background: rgba(10, 10, 10, 0.55);
}

.drawer-panel {
  position: fixed;
  top: 0;
  bottom: 0;
  inset-inline-end: 0;
  z-index: 1060;
  width: min(440px, 100vw);
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border-inline-start: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  display: flex;
  flex-direction: column;
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.14);
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.15rem 1.25rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.drawer-title-group {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.drawer-title {
  margin: 0;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.25rem;
  font-weight: 600;
}

.drawer-count {
  font-size: 0.85rem;
  color: var(--kz-text-muted, #777777);
}

.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  background: transparent;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  cursor: pointer;
}

.close-btn:hover {
  background: var(--kz-obsidian, #0a0a0a);
  border-color: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
}

.toolbar-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
  padding: 0.85rem 1.25rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.toolbar-btn {
  border-radius: 0px !important;
  padding: 0.55rem 0.75rem;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.toolbar-btn.primary {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
}

.toolbar-btn.primary:hover {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.25rem;
}

.empty-state {
  padding: 3rem 1rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.empty-icon {
  color: var(--kz-text-muted, #777777);
}

.empty-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 600;
}

.empty-desc {
  margin: 0 0 0.75rem;
  font-size: 0.88rem;
  color: var(--kz-text-secondary, #555555);
  line-height: 1.5;
}

.drawer-items-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.drawer-item {
  display: flex;
  gap: 0.85rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.drawer-item.is-unavailable {
  opacity: 0.72;
}

.item-thumb {
  width: 4.5rem;
  height: 4.5rem;
  flex-shrink: 0;
  border: 1px solid var(--kz-border, #e5e2dc);
  background: var(--kz-surface-stone, #f5f3ef);
  overflow: hidden;
}

.item-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-top-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
}

.item-name {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121212);
  text-decoration: none;
}

.item-name:hover {
  color: var(--kz-gold-hover, #b08d47);
}

.remove-btn {
  background: transparent;
  border: none;
  padding: 0.15rem;
  color: var(--kz-text-muted, #777777);
  cursor: pointer;
}

.remove-btn:hover {
  color: #b91c1c;
}

.item-sku {
  margin: 0.2rem 0 0;
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.75rem;
  color: var(--kz-text-muted, #777777);
}

.item-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.35rem;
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

.item-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.55rem;
}

.item-price {
  font-weight: 700;
  font-size: 0.92rem;
}

.mono {
  font-family: var(--kz-font-mono, monospace);
}

.stock-badge {
  padding: 0.15rem 0.45rem;
  font-size: 0.72rem;
  font-weight: 600;
  border-radius: 0px !important;
}

.stock-badge.in {
  background: #dcfce7;
  color: #166534;
}

.stock-badge.low {
  background: #fef3c7;
  color: #92400e;
}

.stock-badge.oos,
.stock-badge.unavailable {
  background: #fee2e2;
  color: #991b1b;
}

.item-actions {
  margin-top: 0.65rem;
}

.move-btn {
  width: 100%;
  border-radius: 0px !important;
  padding: 0.5rem 0.75rem;
  font-size: 0.82rem;
  font-weight: 600;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  cursor: pointer;
}

.move-btn:hover:not(:disabled) {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.move-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.drawer-footer {
  padding: 1rem 1.25rem 1.25rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
}

.btn-primary,
.btn-secondary {
  border-radius: 0px !important;
  padding: 0.8rem 1rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.full-width {
  width: 100%;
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

.btn-secondary:hover {
  background: var(--kz-surface-stone, #f5f3ef);
}

.kz-fade-enter-active,
.kz-fade-leave-active {
  transition: opacity 0.22s ease;
}
.kz-fade-enter-from,
.kz-fade-leave-to {
  opacity: 0;
}

.kz-slide-ltr-enter-active,
.kz-slide-ltr-leave-active,
.kz-slide-rtl-enter-active,
.kz-slide-rtl-leave-active {
  transition: transform 0.25s ease;
}

.kz-slide-ltr-enter-from,
.kz-slide-ltr-leave-to {
  transform: translateX(100%);
}

.kz-slide-rtl-enter-from,
.kz-slide-rtl-leave-to {
  transform: translateX(-100%);
}
</style>
