<!--
  @component CheckoutOrderSummary
  @description Sticky right/end summary panel displaying live cart items, Option B KSA VAT
  extraction (items + shipping), free/flat shipping row, grand total in SAR, and ZATCA badge.
-->

<script setup lang="ts">
import { computed } from 'vue'
import { useLocaleStore } from '@/stores/locale'
import type { CartItem } from '@/types/cart'
import type { CheckoutQuoteResponse } from '@/types/order'

const props = defineProps<{
  items: CartItem[]
  totals: CheckoutQuoteResponse['totals'] | null
  loading?: boolean
}>()

const localeStore = useLocaleStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

function resolveImage(img?: string): string {
  if (!img) return ''
  if (img.startsWith('http://') || img.startsWith('https://')) return img
  return `${API_BASE}${img}`
}

const totalUnits = computed(() =>
  props.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
)
</script>

<template>
  <aside class="summary-card">
    <div class="summary-head">
      <h2>{{ localeStore.dict.checkout.summaryHeading }}</h2>
      <span class="items-badge"
        >{{ totalUnits }} {{ localeStore.dict.checkout.itemsCountLabel }}</span
      >
    </div>

    <div class="items-scroll">
      <div v-for="item in items" :key="`${item.productId}_${item.variantSku}`" class="summary-item">
        <div class="thumb-box">
          <img
            v-if="item.image"
            :src="resolveImage(item.image)"
            :alt="localeStore.localize(item.name)"
          />
          <div v-else class="thumb-empty">—</div>
        </div>
        <div class="item-meta">
          <div class="item-top-row">
            <span class="item-title">{{ localeStore.localize(item.name) }}</span>
            <strong class="item-price mono">{{ item.lineSubtotal.toFixed(2) }} ⃁</strong>
          </div>
          <p class="item-sku mono">SKU: {{ item.variantSku }}</p>
          <p v-if="item.selectedSpecDisplays?.length" class="item-specs">
            {{
              item.selectedSpecDisplays
                .map(
                  (s) => `${localeStore.localize(s.label)}: ${localeStore.localize(s.valueLabel)}`,
                )
                .join(' • ')
            }}
          </p>
          <p class="item-qty">{{ item.quantity }} × {{ item.unitPrice.toFixed(2) }} ⃁</p>
        </div>
      </div>
    </div>

    <div v-if="totals" class="totals-block">
      <div class="total-row">
        <span>{{ localeStore.dict.cart.subtotalExclVat }}</span>
        <span class="mono">{{ totals.subtotalExclVat.toFixed(2) }} ⃁</span>
      </div>
      <div class="total-row">
        <span>
          {{
            localeStore.dict.checkout.vatRowLabel.replace('{rate}', String(totals.taxRatePercent))
          }}
        </span>
        <span class="mono">{{ totals.vatAmount.toFixed(2) }} ⃁</span>
      </div>
      <div class="total-row">
        <span>{{ localeStore.dict.checkout.shippingRowLabel }}</span>
        <span class="mono" :class="{ 'free-txt': totals.shippingFee === 0 }">
          {{
            totals.shippingFee === 0
              ? localeStore.dict.cart.freeLabel
              : `${totals.shippingFee.toFixed(2)} ⃁`
          }}
        </span>
      </div>

      <div class="grand-total-row">
        <div>
          <strong class="grand-label">{{ localeStore.dict.checkout.totalPayableLabel }}</strong>
          <small class="vat-sub">{{ localeStore.dict.cart.allTaxesIncluded }}</small>
        </div>
        <strong class="grand-figure mono">{{ totals.total.toFixed(2) }} ⃁</strong>
      </div>
    </div>

    <div class="trust-badges">
      <div class="trust-item">✓ {{ localeStore.dict.checkout.zatcaCompliantBadge }}</div>
      <div class="trust-item">✓ {{ localeStore.dict.checkout.secureBadge }}</div>
      <div class="trust-item">✓ {{ localeStore.dict.cart.returnsBadge }}</div>
    </div>

    <slot name="actions" />
  </aside>
</template>

<style scoped>
.summary-card {
  position: sticky;
  top: 5.5rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.summary-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.summary-head h2 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--kz-obsidian, #0a0a0a);
}

.items-badge {
  padding: 0.2rem 0.55rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.78rem;
  font-weight: 600;
}

.items-scroll {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  max-height: 300px;
  overflow-y: auto;
}

.summary-item {
  display: flex;
  gap: 0.75rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid rgba(10, 10, 10, 0.08);
}

.thumb-box {
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  display: flex;
  align-items: center;
  justify-content: center;
}

.thumb-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-meta {
  flex: 1;
  min-width: 0;
}

.item-top-row {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
}

.item-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--kz-obsidian, #0a0a0a);
}

.item-price {
  font-size: 0.84rem;
  white-space: nowrap;
}

.item-sku,
.item-specs,
.item-qty {
  margin: 0.15rem 0 0;
  font-size: 0.74rem;
  color: var(--kz-text-secondary, #555555);
}

.totals-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
}

.total-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.84rem;
  color: var(--kz-text-secondary, #555555);
}

.free-txt {
  color: var(--kz-gold, #c5a059);
  font-weight: 700;
}

.grand-total-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding-top: 0.75rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
}

.grand-label {
  display: block;
  font-size: 0.92rem;
  color: var(--kz-obsidian, #0a0a0a);
}

.vat-sub {
  font-size: 0.72rem;
  color: var(--kz-text-muted, #777777);
}

.grand-figure {
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--kz-obsidian, #0a0a0a);
}

.trust-badges {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding-top: 0.65rem;
  border-top: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.76rem;
  color: var(--kz-text-secondary, #555555);
}
</style>
