<!--
  @component CartDrawer
  @description Slide-over shopping cart drawer with dynamic configurable free-shipping progress bar,
  Option B VAT-inclusive totals, variant specs, and active-warehouse clamped steppers.
-->

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useLocaleStore } from '@/stores/locale'
import IncrementOrDecrementButton from '@/components/IncrementOrDecrementButton.vue'
import noImage from '@/assets/images/no-image.svg'

const router = useRouter()
const cartStore = useCartStore()
const localeStore = useLocaleStore()

const resolveImage = (img?: string): string => {
  if (!img) return noImage
  if (img.startsWith('http') || img.startsWith('data:')) return img
  const base = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
  const normalized = img.startsWith('/') ? img : `/${img}`
  return `${base}${normalized}`
}

const closeDrawer = () => {
  cartStore.toggleDrawer(false)
}

const goToRoute = (path: string) => {
  closeDrawer()
  router.push(path)
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && cartStore.isDrawerOpen) {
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
        v-if="cartStore.isDrawerOpen"
        class="drawer-backdrop"
        aria-hidden="true"
        @click="closeDrawer"
      ></div>
    </Transition>

    <Transition :name="localeStore.isRtl ? 'kz-slide-rtl' : 'kz-slide-ltr'">
      <aside
        v-if="cartStore.isDrawerOpen"
        class="drawer-panel"
        :dir="localeStore.isRtl ? 'rtl' : 'ltr'"
        role="dialog"
        aria-modal="true"
        :aria-label="localeStore.dict.cart.drawerTitle"
      >
        <!-- Header -->
        <header class="drawer-header">
          <div class="drawer-title-group">
            <h2 class="drawer-title">{{ localeStore.dict.cart.drawerTitle }}</h2>
            <span class="drawer-count">
              ({{ cartStore.totalItems }} {{ localeStore.dict.cart.itemsCount }})
            </span>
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

        <!-- Dynamic Shipping Progress / Fee Notice -->
        <div v-if="!cartStore.isEmpty" class="shipping-banner">
          <template v-if="cartStore.freeShippingEnabled">
            <p class="shipping-copy">
              <span v-if="cartStore.freeShippingQualified" class="unlocked-text">
                {{ localeStore.dict.cart.freeShippingUnlocked }}
              </span>
              <span v-else>
                {{
                  localeStore.dict.cart.addMoreForFreeShipping.replace(
                    '{amount}',
                    cartStore.amountToFreeShipping.toFixed(2),
                  )
                }}
              </span>
            </p>
            <div class="progress-track">
              <div
                class="progress-fill"
                :style="{ width: `${cartStore.freeShippingProgressPercent}%` }"
              ></div>
            </div>
          </template>
          <p v-else class="shipping-copy">
            {{
              localeStore.dict.cart.standardDeliveryNotice.replace(
                '{fee}',
                cartStore.flatShippingFee.toFixed(2),
              )
            }}
          </p>
        </div>

        <!-- Cart Items Scroll Area -->
        <div class="drawer-body">
          <div v-if="cartStore.isEmpty" class="empty-state">
            <svg
              class="empty-icon"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.3"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <h3 class="empty-title">{{ localeStore.dict.cart.emptyTitle }}</h3>
            <p class="empty-desc">{{ localeStore.dict.cart.emptyDesc }}</p>
            <button type="button" class="btn-primary full-width" @click="goToRoute('/products')">
              {{ localeStore.dict.cart.exploreCatalogue }}
            </button>
          </div>

          <ul v-else class="drawer-items-list">
            <li
              v-for="item in cartStore.items"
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
                    :title="localeStore.dict.cart.remove"
                    @click="cartStore.removeItem(item.productId, item.variantSku)"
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

                <p v-if="!item.isAvailable" class="item-warning error">
                  {{
                    item.unavailableReason === 'out_of_stock'
                      ? localeStore.dict.cart.outOfStockNotice
                      : localeStore.dict.cart.unavailableNotice
                  }}
                </p>
                <p v-else-if="item.clamped" class="item-warning">
                  {{ localeStore.dict.cart.clampedNotice }}
                </p>

                <div class="item-bottom-row">
                  <div class="qty-group">
                    <IncrementOrDecrementButton
                      :disabled="item.quantity <= 1 || !item.isAvailable"
                      aria-label="-"
                      @click="cartStore.decrementQuantity(item)"
                    >
                      −
                    </IncrementOrDecrementButton>
                    <span class="qty-value">{{ item.quantity }}</span>
                    <IncrementOrDecrementButton
                      :disabled="!item.isAvailable || item.quantity >= item.availableStock"
                      aria-label="+"
                      @click="cartStore.incrementQuantity(item)"
                    >
                      +
                    </IncrementOrDecrementButton>
                  </div>

                  <div class="item-price-col">
                    <span class="line-total">{{ item.lineSubtotal.toFixed(2) }} ⃁</span>
                    <span class="unit-note">
                      {{ item.unitPrice.toFixed(2) }} ⃁ / {{ localeStore.dict.cart.each }}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <!-- Sticky Summary Footer -->
        <footer v-if="!cartStore.isEmpty" class="drawer-footer">
          <div class="summary-rows">
            <div class="summary-row">
              <span>{{ localeStore.dict.cart.subtotalExclVat }}</span>
              <span class="mono">{{ cartStore.subtotalExclVat.toFixed(2) }} ⃁</span>
            </div>
            <div class="summary-row">
              <span>
                {{
                  localeStore.dict.cart.includedVat.replace(
                    '{rate}',
                    String(cartStore.taxRatePercent),
                  )
                }}
              </span>
              <span class="mono">{{ cartStore.vatAmount.toFixed(2) }} ⃁</span>
            </div>
            <div class="summary-row">
              <span>{{ localeStore.dict.cart.shippingLabel }}</span>
              <span class="mono">
                {{
                  cartStore.shippingFee === 0
                    ? localeStore.dict.cart.freeLabel
                    : `${cartStore.shippingFee.toFixed(2)} ⃁`
                }}
              </span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-row total-row">
              <div>
                <strong>{{ localeStore.dict.cart.totalLabel }}</strong>
                <span class="vat-caption">{{ localeStore.dict.cart.allTaxesIncluded }}</span>
              </div>
              <strong class="total-amount mono">{{ cartStore.grandTotal.toFixed(2) }} ⃁</strong>
            </div>
          </div>

          <div class="drawer-actions">
            <button type="button" class="btn-primary full-width" @click="goToRoute('/checkout')">
              {{ localeStore.dict.cart.proceedToCheckout }}
            </button>
            <button type="button" class="btn-secondary full-width" @click="goToRoute('/cart')">
              {{ localeStore.dict.cart.viewFullCart }}
            </button>
          </div>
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
  background: var(--kz-surface-white, #ffffff);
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
  color: var(--kz-text-primary, #121212);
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
  color: var(--kz-text-primary, #121212);
  cursor: pointer;
}

.close-btn:hover {
  background: var(--kz-obsidian, #0a0a0a);
  border-color: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
}

.shipping-banner {
  padding: 0.85rem 1.25rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.shipping-copy {
  margin: 0;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--kz-text-primary, #121212);
}

.unlocked-text {
  color: #166534;
  font-weight: 600;
}

.progress-track {
  margin-top: 0.5rem;
  width: 100%;
  height: 5px;
  background: var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--kz-gold, #c5a059);
  transition: width 0.25s ease;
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
  line-height: 1.3;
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
  border-radius: 0px !important;
}

.spec-swatch {
  width: 0.65rem;
  height: 0.65rem;
  border: 1px solid rgba(0, 0, 0, 0.25);
  display: inline-block;
}

.item-warning {
  margin: 0.35rem 0 0;
  font-size: 0.76rem;
  color: #b45309;
  font-weight: 500;
}

.item-warning.error {
  color: #b91c1c;
}

.item-bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.65rem;
}

.qty-group {
  display: inline-flex;
  align-items: center;
}

.qty-value {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.25rem;
  height: 2.25rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.88rem;
  font-weight: 600;
}

.item-price-col {
  text-align: end;
}

.line-total {
  display: block;
  font-family: var(--kz-font-mono, monospace);
  font-size: 0.92rem;
  font-weight: 700;
}

.unit-note {
  display: block;
  font-size: 0.74rem;
  color: var(--kz-text-muted, #777777);
}

.drawer-footer {
  padding: 1rem 1.25rem 1.25rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
  background: var(--kz-surface-white, #ffffff);
}

.summary-rows {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-bottom: 1rem;
  font-size: 0.86rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  color: var(--kz-text-secondary, #555555);
}

.summary-divider {
  border-top: 1px solid var(--kz-border, #e5e2dc);
  margin: 0.25rem 0;
}

.total-row {
  color: var(--kz-text-primary, #121212);
  font-size: 1rem;
}

.vat-caption {
  display: block;
  font-size: 0.73rem;
  font-weight: 400;
  color: var(--kz-text-muted, #777777);
}

.total-amount {
  font-size: 1.15rem;
}

.mono {
  font-family: var(--kz-font-mono, monospace);
}

.drawer-actions {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.btn-primary,
.btn-secondary {
  border-radius: 0px !important;
  padding: 0.8rem 1rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
}

.full-width {
  width: 100%;
}

.btn-primary {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
}

.btn-primary:hover {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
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
