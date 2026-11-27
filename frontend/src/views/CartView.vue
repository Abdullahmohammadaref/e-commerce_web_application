<!--
  @view CartView
  @description Full Shopping Cart page implementing Option B ZATCA VAT math,
  configurable KSA shipping rules, stock clamping notices, promo UI, Share Cart, and empty recommendations.
-->

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useCartStore } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useLocaleStore } from '@/stores/locale'
import type { Product } from '@/types/catalog'
import type { CartItem } from '@/types/cart'
import IncrementOrDecrementButton from '@/components/IncrementOrDecrementButton.vue'
import ItemCard from '@/components/ItemCard.vue'
import noImage from '@/assets/images/no-image.svg'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const router = useRouter()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const localeStore = useLocaleStore()

useHead(() => ({
  title: `${localeStore.dict.cart.title} | Karizma Middle East`,
}))

const promoInput = ref(cartStore.promoCode || '')
const recommendedProducts = ref<Product[]>([])

const resolveImage = (img?: string): string => {
  if (!img) return noImage
  if (img.startsWith('http') || img.startsWith('data:')) return img
  const normalized = img.startsWith('/') ? img : `/${img}`
  return `${API_BASE}${normalized}`
}

const handleApplyPromo = () => {
  cartStore.applyPromoCode(promoInput.value)
}

const handleMoveToWishlist = async (item: CartItem) => {
  const minimalProduct: Product = {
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
  }

  if (!wishlistStore.isInWishlist(item.productId, item.variantSku)) {
    await wishlistStore.toggleItem(minimalProduct, minimalProduct.variants[0])
  }
  await cartStore.removeItem(item.productId, item.variantSku)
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
  <div class="cart-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="cart-container">
      <!-- Page Header -->
      <header class="page-header">
        <div class="title-block">
          <h1 class="page-title">{{ localeStore.dict.cart.title }}</h1>
          <span class="items-badge mono">
            ({{ cartStore.totalItems }} {{ localeStore.dict.cart.itemsCount }})
          </span>
        </div>

        <div class="header-actions">
          <RouterLink to="/products" class="action-link">
            {{ localeStore.dict.cart.continueShopping }}
          </RouterLink>
          <button
            v-if="!cartStore.isEmpty"
            type="button"
            class="action-btn share-cart-btn"
            @click="wishlistStore.openShareModal('cart')"
          >
            <span>{{ localeStore.dict.cart.shareCart }}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </button>
          <button
            v-if="!cartStore.isEmpty"
            type="button"
            class="action-btn danger"
            @click="cartStore.clearCart()"
          >
            {{ localeStore.dict.cart.clearCart }}
          </button>
        </div>
      </header>

      <!-- Empty Cart View + Recommended Shelf -->
      <section v-if="cartStore.isEmpty" class="empty-section">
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
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          <h2 class="empty-title">{{ localeStore.dict.cart.emptyTitle }}</h2>
          <p class="empty-desc">{{ localeStore.dict.cart.emptyDesc }}</p>
          <RouterLink to="/products" class="btn-primary">
            {{ localeStore.dict.cart.exploreCatalogue }}
          </RouterLink>
        </div>

        <div v-if="recommendedProducts.length > 0" class="recommended-section">
          <h2 class="section-heading">{{ localeStore.dict.cart.recommendedTitle }}</h2>
          <div class="recommended-grid">
            <ItemCard
              v-for="prod in recommendedProducts"
              :key="prod._id"
              :item="prod"
              contentType="product"
            />
          </div>
        </div>
      </section>

      <!-- 2-Column Populated Cart -->
      <div v-else class="cart-grid">
        <!-- Items List Column -->
        <div class="items-column">
          <!-- Free Shipping Threshold Bar -->
          <div class="shipping-card">
            <template v-if="cartStore.freeShippingEnabled">
              <p class="shipping-text">
                <strong v-if="cartStore.freeShippingQualified" class="unlocked">
                  {{ localeStore.dict.cart.freeShippingUnlocked }}
                </strong>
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
            <p v-else class="shipping-text">
              {{
                localeStore.dict.cart.standardDeliveryNotice.replace(
                  '{fee}',
                  cartStore.flatShippingFee.toFixed(2),
                )
              }}
            </p>
          </div>

          <ul class="cart-items-list">
            <li
              v-for="item in cartStore.items"
              :key="`${item.productId}-${item.variantSku}`"
              class="cart-row"
              :class="{ 'is-unavailable': !item.isAvailable }"
            >
              <RouterLink :to="`/product/${item.slug || item.productId}`" class="item-thumb">
                <img :src="resolveImage(item.image)" :alt="localeStore.localize(item.name)" />
              </RouterLink>

              <div class="item-main">
                <div class="item-head">
                  <div>
                    <p v-if="localeStore.localize(item.brandName)" class="item-brand">
                      {{ localeStore.localize(item.brandName) }}
                    </p>
                    <RouterLink :to="`/product/${item.slug || item.productId}`" class="item-title">
                      {{ localeStore.localize(item.name) }}
                    </RouterLink>
                  </div>

                  <div class="item-pricing">
                    <span class="line-price mono">{{ item.lineSubtotal.toFixed(2) }} ⃁</span>
                    <span class="unit-price mono">
                      {{ item.unitPrice.toFixed(2) }} ⃁ / {{ localeStore.dict.cart.each }}
                    </span>
                    <span class="vat-note">{{ localeStore.dict.cart.vatIncluded }}</span>
                  </div>
                </div>

                <div v-if="item.selectedSpecDisplays.length" class="specs-row">
                  <span
                    v-for="spec in item.selectedSpecDisplays"
                    :key="spec.code"
                    class="spec-badge"
                  >
                    <span
                      v-if="spec.colorHex"
                      class="swatch-dot"
                      :style="{ backgroundColor: spec.colorHex }"
                    ></span>
                    {{ localeStore.localize(spec.label) }}:
                    {{ localeStore.localize(spec.valueLabel) }}
                  </span>
                </div>

                <p v-if="!item.isAvailable" class="notice-banner error">
                  {{
                    item.unavailableReason === 'out_of_stock'
                      ? localeStore.dict.cart.outOfStockNotice
                      : localeStore.dict.cart.unavailableNotice
                  }}
                </p>
                <p v-else-if="item.clamped" class="notice-banner">
                  {{ localeStore.dict.cart.clampedNotice }}
                </p>

                <div class="item-footer">
                  <div class="stepper-wrap">
                    <IncrementOrDecrementButton
                      :disabled="item.quantity <= 1 || !item.isAvailable"
                      aria-label="-"
                      @click="cartStore.decrementQuantity(item)"
                    >
                      −
                    </IncrementOrDecrementButton>
                    <span class="qty-box mono">{{ item.quantity }}</span>
                    <IncrementOrDecrementButton
                      :disabled="!item.isAvailable || item.quantity >= item.availableStock"
                      aria-label="+"
                      @click="cartStore.incrementQuantity(item)"
                    >
                      +
                    </IncrementOrDecrementButton>
                  </div>

                  <div class="item-row-actions">
                    <button
                      type="button"
                      class="icon-action-btn wishlist-action"
                      :aria-label="localeStore.dict.cart.moveToWishlist"
                      :title="localeStore.dict.cart.moveToWishlist"
                      @click="handleMoveToWishlist(item)"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.9"
                        aria-hidden="true"
                      >
                        <path
                          d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                        />
                      </svg>
                    </button>
                    <button
                      type="button"
                      class="icon-action-btn danger"
                      :aria-label="localeStore.dict.cart.remove"
                      :title="localeStore.dict.cart.remove"
                      @click="cartStore.removeItem(item.productId, item.variantSku)"
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        aria-hidden="true"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <!-- Sticky Summary Sidebar -->
        <aside class="summary-column">
          <div class="summary-card">
            <h2 class="summary-heading">{{ localeStore.dict.cart.orderSummary }}</h2>

            <div class="summary-lines">
              <div class="summary-line">
                <span>{{ localeStore.dict.cart.subtotalExclVat }}</span>
                <span class="mono">{{ cartStore.subtotalExclVat.toFixed(2) }} ⃁</span>
              </div>
              <div class="summary-line">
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
              <div class="summary-line">
                <span>{{ localeStore.dict.cart.shippingLabel }}</span>
                <span class="mono" :class="{ unlocked: cartStore.shippingFee === 0 }">
                  {{
                    cartStore.shippingFee === 0
                      ? localeStore.dict.cart.freeLabel
                      : `${cartStore.shippingFee.toFixed(2)} ⃁`
                  }}
                </span>
              </div>
            </div>

            <div class="summary-total">
              <div>
                <strong>{{ localeStore.dict.cart.totalLabel }}</strong>
                <span class="total-sub">{{ localeStore.dict.cart.allTaxesIncluded }}</span>
              </div>
              <strong class="total-figure mono">{{ cartStore.grandTotal.toFixed(2) }} ⃁</strong>
            </div>

            <!-- Promo Code Form -->
            <form class="promo-form" @submit.prevent="handleApplyPromo">
              <input
                v-model="promoInput"
                type="text"
                class="promo-input"
                :placeholder="localeStore.dict.cart.promoPlaceholder"
              />
              <button type="submit" class="promo-btn">
                {{ localeStore.dict.cart.applyPromo }}
              </button>
            </form>
            <p v-if="cartStore.promoFeedback" class="promo-feedback">
              {{ cartStore.promoFeedback }}
            </p>

            <!-- Tabby Split Line -->
            <div class="tabby-box">
              <span class="payment-pill tabby">tabby</span>
              <span class="tabby-desc">
                {{ localeStore.dict.pdp.installmentPrefix }}
                <strong class="mono">{{ cartStore.tabbyInstallment.toFixed(2) }} ⃁</strong>
              </span>
            </div>

            <button
              type="button"
              class="btn-primary checkout-btn"
              :disabled="cartStore.availableItems.length === 0"
              @click="router.push('/checkout')"
            >
              {{ localeStore.dict.cart.proceedToCheckout }}
            </button>

            <!-- Trust & Payment Rails -->
            <div class="trust-list">
              <p>{{ localeStore.dict.cart.secureCheckoutBadge }}</p>
              <p>{{ localeStore.dict.cart.warrantyBadge }}</p>
              <p>{{ localeStore.dict.cart.returnsBadge }}</p>
            </div>

            <div class="payment-strip">
              <span class="payments-caption">{{ localeStore.dict.cart.acceptedPayments }}</span>
              <div class="payment-pills">
                <span class="payment-pill mada">mada</span>
                <span class="payment-pill visa">VISA</span>
                <span class="payment-pill mastercard">MC</span>
                <span class="payment-pill applepay">Apple Pay</span>
                <span class="payment-pill tabby">tabby</span>
                <span class="payment-pill tamara">tamara</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-page {
  background: var(--kz-canvas-bg, #faf9f6);
  color: var(--kz-text-primary, #121212);
  min-height: 75vh;
  padding: 2rem 1.5rem 4.5rem;
}

.cart-container {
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
  gap: 0.65rem;
}

.page-title {
  margin: 0;
  font-family: var(--kz-font-serif, serif);
  font-size: clamp(1.6rem, 2.6vw, 2.2rem);
  font-weight: 600;
}

.items-badge {
  font-size: 0.9rem;
  color: var(--kz-text-muted, #777777);
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.action-link,
.action-btn {
  padding: 0.55rem 0.95rem;
  background: var(--kz-surface-white, #ffffff);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-size: 0.84rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.action-btn:hover,
.action-link:hover {
  border-color: var(--kz-obsidian, #0a0a0a);
}

.action-btn.danger:hover {
  border-color: #991b1b;
  color: #991b1b;
}

.cart-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(300px, 1fr);
  gap: 2rem;
  align-items: start;
}

@media (max-width: 960px) {
  .cart-grid {
    grid-template-columns: 1fr;
  }
}

.shipping-card {
  padding: 1rem 1.25rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  margin-bottom: 1.25rem;
}

.shipping-text {
  margin: 0;
  font-size: 0.9rem;
}

.unlocked {
  color: #166534;
}

.progress-track {
  margin-top: 0.6rem;
  width: 100%;
  height: 6px;
  background: var(--kz-surface-stone, #f5f3ef);
}

.progress-fill {
  height: 100%;
  background: var(--kz-gold, #c5a059);
  transition: width 0.25s ease;
}

.cart-items-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cart-row {
  display: flex;
  gap: 1.15rem;
  padding: 1.25rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.cart-row.is-unavailable {
  opacity: 0.72;
}

@media (max-width: 560px) {
  .cart-row {
    flex-direction: column;
  }
}

.item-thumb {
  width: 6.5rem;
  height: 6.5rem;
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

.item-main {
  flex: 1;
  min-width: 0;
}

.item-head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.item-brand {
  margin: 0 0 0.2rem;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--kz-text-muted, #777777);
}

.item-title {
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--kz-text-primary, #121212);
  text-decoration: none;
}

.item-title:hover {
  color: var(--kz-gold-hover, #b08d47);
}

.item-sku {
  margin: 0.25rem 0 0;
  font-size: 0.78rem;
  color: var(--kz-text-muted, #777777);
}

.item-pricing {
  text-align: end;
  flex-shrink: 0;
}

.line-price {
  display: block;
  font-size: 1.08rem;
  font-weight: 700;
}

.unit-price {
  display: block;
  font-size: 0.76rem;
  color: var(--kz-text-secondary, #555555);
}

.vat-note {
  display: block;
  font-size: 0.72rem;
  color: var(--kz-text-muted, #777777);
}

.specs-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 0.65rem;
}

.spec-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.5rem;
  font-size: 0.78rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
}

.swatch-dot {
  width: 0.7rem;
  height: 0.7rem;
  border: 1px solid rgba(0, 0, 0, 0.25);
  display: inline-block;
}

.notice-banner {
  margin: 0.65rem 0 0;
  padding: 0.45rem 0.65rem;
  background: #fef3c7;
  color: #92400e;
  font-size: 0.8rem;
  font-weight: 500;
}

.notice-banner.error {
  background: #fee2e2;
  color: #991b1b;
}

.item-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
}

.stepper-wrap {
  display: inline-flex;
  align-items: center;
}

.qty-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.5rem;
  height: 2.25rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
  font-weight: 700;
}

.share-cart-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.item-row-actions {
  display: flex;
  gap: 0.5rem;
}

.icon-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  color: var(--kz-text-secondary, #555555);
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
}

.icon-action-btn.wishlist-action:hover {
  border-color: var(--kz-gold-hover, #b08d47);
  color: var(--kz-gold-hover, #b08d47);
  background: var(--kz-surface-stone, #f5f3ef);
}

.icon-action-btn.danger:hover {
  border-color: #991b1b;
  color: #991b1b;
  background: #fef2f2;
}

.summary-column {
  position: sticky;
  top: 5.5rem;
}

.summary-card {
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  padding: 1.5rem;
}

.summary-heading {
  margin: 0 0 1.15rem;
  font-family: var(--kz-font-serif, serif);
  font-size: 1.35rem;
  font-weight: 600;
}

.summary-lines {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  font-size: 0.9rem;
  color: var(--kz-text-secondary, #555555);
}

.summary-line {
  display: flex;
  justify-content: space-between;
}

.summary-total {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 1.1rem;
}

.total-sub {
  display: block;
  font-size: 0.74rem;
  font-weight: 400;
  color: var(--kz-text-muted, #777777);
}

.total-figure {
  font-size: 1.35rem;
}

.promo-form {
  display: flex;
  margin-top: 1.15rem;
}

.promo-input {
  flex: 1;
  min-width: 0;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-size: 0.85rem;
}

.promo-btn {
  padding: 0.65rem 1rem;
  background: var(--kz-surface-stone, #f5f3ef);
  color: var(--kz-text-primary, #121212);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-inline-start: none;
  border-radius: 0px !important;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.promo-feedback {
  margin: 0.45rem 0 0;
  font-size: 0.78rem;
  color: #b45309;
}

.tabby-box {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: 1.15rem;
  padding: 0.75rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.82rem;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.9rem 1.25rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  font-size: 0.94rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.checkout-btn {
  width: 100%;
  margin-top: 1.15rem;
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

.trust-list {
  margin-top: 1rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.trust-list p {
  margin: 0;
  font-size: 0.78rem;
  color: var(--kz-text-secondary, #555555);
}

.payment-strip {
  margin-top: 1rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
}

.payments-caption {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.74rem;
  color: var(--kz-text-muted, #777777);
}

.payment-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.payment-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.5rem;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  background: var(--kz-surface-white, #ffffff);
}

.payment-pill.mada {
  background: #004e59;
  color: #ffffff;
  border-color: #004e59;
}

.payment-pill.visa {
  color: #1a1f71;
}

.payment-pill.mastercard {
  color: #eb001b;
}

.payment-pill.applepay {
  background: #0a0a0a;
  color: #ffffff;
  border-color: #0a0a0a;
}

.payment-pill.tabby {
  background: #3bffc5;
  color: #0a0a0a;
  border-color: #3bffc5;
}

.payment-pill.tamara {
  background: #f4d3b8;
  color: #111111;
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

.recommended-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
}

@media (max-width: 1024px) {
  .recommended-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .recommended-grid {
    grid-template-columns: 1fr;
  }
}

.mono {
  font-family: var(--kz-font-mono, monospace);
}
</style>
