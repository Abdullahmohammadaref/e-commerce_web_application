<!--
  @component CheckoutOrderSummary
  @description Sticky checkout order summary rendered only from the server quote: items, subtotal excl.
  VAT, VAT (extracted from items + delivery), delivery or pickup fee, and total, with price-change notices.
-->

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useLocaleStore } from '@/stores/locale'
import type { CheckoutQuote, FulfillmentType } from '@/types/order'

const props = defineProps<{
  quote: CheckoutQuote | null
  loading: boolean
  fulfillmentType: FulfillmentType
}>()

const localeStore = useLocaleStore()
const t = localeStore.t

const payableItems = computed(() => (props.quote?.items ?? []).filter((i) => i.isAvailable))
const itemCount = computed(() => payableItems.value.reduce((sum, i) => sum + i.quantity, 0))

function money(amount: number): string {
  return `${amount.toFixed(2)} ⃁`
}
</script>

<template>
  <aside class="summary-card" aria-live="polite">
    <header class="summary-head">
      <h2 class="summary-title">{{ t('checkout.summaryTitle') }}</h2>
      <span class="summary-count">{{ itemCount }} {{ t('checkout.items') }}</span>
    </header>

    <p v-if="loading && !quote" class="summary-muted">{{ t('checkout.loadingQuote') }}</p>
    <p v-else-if="quote && payableItems.length === 0" class="summary-muted">
      {{ t('checkout.emptyCart') }}
    </p>

    <template v-if="quote && payableItems.length > 0">
      <ul class="summary-items">
        <li
          v-for="item in payableItems"
          :key="`${item.productId}-${item.variantSku}`"
          class="summary-item"
        >
          <img
            v-if="item.image"
            :src="item.image"
            :alt="localeStore.localize(item.name)"
            class="item-thumb"
          />
          <span v-else class="item-thumb thumb-empty" aria-hidden="true"></span>
          <div class="item-info">
            <p class="item-name">{{ localeStore.localize(item.name) }}</p>
            <p class="item-meta mono">{{ item.variantSku }} · × {{ item.quantity }}</p>
          </div>
          <span class="item-total mono">{{ money(item.lineTotal) }}</span>
        </li>
      </ul>

      <dl class="summary-lines">
        <div class="line">
          <dt>{{ t('checkout.subtotalExclVat') }}</dt>
          <dd class="mono">{{ money(quote.pricing.subtotalExclVat) }}</dd>
        </div>
        <div class="line">
          <dt>{{ t('checkout.vat') }} ({{ quote.pricing.taxRatePercent }}%)</dt>
          <dd class="mono">{{ money(quote.pricing.vatAmount) }}</dd>
        </div>
        <div class="line">
          <dt>
            {{ fulfillmentType === 'pickup' ? t('checkout.pickupFee') : t('checkout.shipping') }}
          </dt>
          <dd class="mono">
            {{
              quote.pricing.shippingFee > 0 ? money(quote.pricing.shippingFee) : t('checkout.free')
            }}
          </dd>
        </div>
        <div class="line total-line">
          <dt>{{ t('checkout.total') }}</dt>
          <dd class="mono">{{ money(quote.pricing.total) }}</dd>
        </div>
      </dl>
      <p v-if="quote.pricing.priceIncludesVat" class="summary-muted small">
        {{ t('checkout.vatIncludedNote') }}
      </p>

      <p v-if="quote.priceChanged" class="summary-notice">{{ t('checkout.priceChangedNotice') }}</p>
      <p v-if="quote.cartChanged" class="summary-notice">
        {{ t('checkout.cartChangedNotice') }}
        <RouterLink to="/cart" class="notice-link">{{ t('checkout.reviewCart') }}</RouterLink>
      </p>
    </template>
  </aside>
</template>

<style scoped>
.summary-card {
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  padding: 1.5rem;
  position: sticky;
  top: 1.5rem;
}

.summary-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--kz-border);
}

.summary-title {
  font-family: var(--kz-font-serif);
  font-size: 1.25rem;
  font-weight: 600;
}

.summary-count {
  font-size: 0.8rem;
  color: var(--kz-text-muted);
}

.summary-items {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1rem 0;
  border-bottom: 1px solid var(--kz-border);
  max-height: 320px;
  overflow-y: auto;
}

.summary-item {
  display: grid;
  grid-template-columns: 56px 1fr auto;
  gap: 0.75rem;
  align-items: center;
}

.item-thumb {
  width: 56px;
  height: 56px;
  object-fit: cover;
  background: var(--kz-surface-stone);
  border: 1px solid var(--kz-border);
}

.item-name {
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.35;
}

.item-meta {
  font-size: 0.72rem;
  color: var(--kz-text-muted);
}

.item-total {
  font-size: 0.85rem;
  white-space: nowrap;
}

.summary-lines {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: 1rem 0 0.5rem;
}

.line {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.88rem;
  color: var(--kz-text-secondary);
}

.total-line {
  margin-top: 0.4rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--kz-border);
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--kz-text-primary);
}

.mono {
  font-family: var(--kz-font-mono);
}

.summary-muted {
  font-size: 0.85rem;
  color: var(--kz-text-muted);
  padding: 0.75rem 0;
}

.summary-muted.small {
  font-size: 0.75rem;
  padding: 0;
}

.summary-notice {
  margin-top: 0.85rem;
  padding: 0.7rem 0.8rem;
  background: var(--kz-surface-stone);
  border-inline-start: 3px solid var(--kz-gold);
  font-size: 0.8rem;
  line-height: 1.5;
}

.notice-link {
  text-decoration: underline;
  font-weight: 600;
  margin-inline-start: 0.35rem;
}

.thumb-empty {
  display: block;
  background: var(--kz-surface-stone);
}
</style>
