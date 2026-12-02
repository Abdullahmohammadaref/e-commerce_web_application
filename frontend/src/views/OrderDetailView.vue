<!--
  @view OrderDetailView
  @description Order details & live tracking (Stitch 7d627e52…): status stepper (delivery or pickup flow),
  courier and tracking number with carrier link, items and frozen totals, invoice link. Opened from the
  emailed token link (no login, masked phone, city + district only) or by the logged-in owner.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderDetail, OrderStatus, TrackedOrder } from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()
const t = localeStore.t

const order = ref<TrackedOrder | OrderDetail | null>(null)
const loading = ref(true)
const notFound = ref(false)
const token = ref('')

const isOwnerView = computed(() => route.name === 'account-order')
const orderNumber = computed(() =>
  isOwnerView.value
    ? String(route.params.orderNumber ?? '')
    : typeof route.query.order === 'string'
      ? route.query.order
      : '',
)
const detail = computed(() =>
  order.value && 'customer' in order.value ? (order.value as OrderDetail) : null,
)

const flow = computed<Array<{ key: OrderStatus | 'collected'; label: string }>>(() => {
  const pickup = order.value?.fulfillmentType === 'pickup'
  return pickup
    ? [
        { key: 'confirmed', label: t('orderStatus.confirmed') },
        { key: 'processing', label: t('orderStatus.processing') },
        { key: 'ready_for_pickup', label: t('orderStatus.ready_for_pickup') },
        { key: 'collected', label: t('orderStatus.collected') },
      ]
    : [
        { key: 'confirmed', label: t('orderStatus.confirmed') },
        { key: 'processing', label: t('orderStatus.processing') },
        { key: 'shipped', label: t('orderStatus.shipped') },
        { key: 'delivered', label: t('orderStatus.delivered') },
      ]
})

const currentIndex = computed(() => {
  const status = order.value?.status
  if (!status) return -1
  const key =
    status === 'delivered' && order.value?.fulfillmentType === 'pickup' ? 'collected' : status
  return flow.value.findIndex((s) => s.key === key)
})

const statusLabel = computed(() => {
  const o = order.value
  if (!o) return ''
  if (o.status === 'delivered' && o.fulfillmentType === 'pickup') return t('orderStatus.collected')
  return t(`orderStatus.${o.status}`)
})

const invoiceLink = computed(() => ({
  name: 'order-invoice',
  params: { orderNumber: orderNumber.value },
  query: token.value ? { token: token.value } : {},
}))

function money(amount: number): string {
  return `${amount.toFixed(2)} ⃁`
}

function formatDate(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleString(localeStore.currentLocale === 'ar' ? 'ar-SA' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function stepAt(key: string): string {
  const entry = order.value?.timeline.find(
    (h) => h.status === (key === 'collected' ? 'delivered' : key),
  )
  return entry ? formatDate(entry.at) : ''
}

onMounted(async () => {
  try {
    if (isOwnerView.value) {
      const res = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(orderNumber.value)}`, {
        headers: authStore.getSessionHeaders(),
      })
      if (res.ok) {
        const data = (await res.json()) as OrderDetail
        order.value = data
        token.value = data.trackingToken ?? ''
      } else notFound.value = true
    } else {
      token.value = typeof route.query.token === 'string' ? route.query.token : ''
      const res = await fetch(
        `${API_BASE}/api/orders/track?order=${encodeURIComponent(orderNumber.value)}&token=${encodeURIComponent(token.value)}`,
      )
      if (res.ok) order.value = (await res.json()) as TrackedOrder
      else notFound.value = true
    }
  } catch {
    notFound.value = true
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="order-page">
    <p v-if="loading" class="state-msg">{{ t('orderCopy.loading') }}</p>
    <p v-else-if="notFound || !order" class="state-msg">{{ t('orderCopy.trackingNotFound') }}</p>

    <template v-else>
      <header class="order-head">
        <div>
          <p class="eyebrow">{{ t('orderCopy.trackingTitle') }}</p>
          <h1 class="order-title mono">{{ order.orderNumber }}</h1>
          <p class="muted">{{ t('orderCopy.placedOn') }}: {{ formatDate(order.createdAt) }}</p>
        </div>
        <span class="status-chip" :class="`status-${order.status}`">{{ statusLabel }}</span>
      </header>

      <p v-if="order.status === 'cancelled'" class="banner">
        {{ t('orderCopy.cancelledNotice') }}
        <template v-if="order.invoice.creditNoteNumber">
          {{ t('orderCopy.creditNoteAvailable') }}</template
        >
      </p>
      <p v-else-if="order.status === 'pending_payment'" class="banner">
        {{ t('orderStatus.pending_payment') }}
      </p>

      <ol v-if="order.status !== 'cancelled' && order.status !== 'pending_payment'" class="tracker">
        <li
          v-for="(step, index) in flow"
          :key="step.key"
          class="tracker-step"
          :class="{ done: index <= currentIndex, current: index === currentIndex }"
        >
          <span class="tracker-dot" aria-hidden="true"></span>
          <span class="tracker-label">{{ step.label }}</span>
          <span class="tracker-date">{{ stepAt(step.key) }}</span>
        </li>
      </ol>

      <div class="grid">
        <div class="card">
          <h2 class="card-title">
            {{
              order.fulfillmentType === 'pickup'
                ? t('orderCopy.collectFrom')
                : t('orderCopy.deliverTo')
            }}
          </h2>
          <template v-if="order.fulfillmentType === 'pickup'">
            <p class="strong">{{ localeStore.localize(order.branchName) }}</p>
          </template>
          <template v-else-if="detail?.address">
            <p class="strong">{{ detail.customer.name }}</p>
            <p>{{ detail.address.street }}, {{ detail.address.district }}</p>
            <p>
              {{ localeStore.localize(detail.address.city) }} ·
              <span class="mono">{{ detail.address.shortCode }}</span>
            </p>
          </template>
          <template v-else>
            <p class="strong">{{ order.customerName }}</p>
            <p>{{ order.district }}, {{ localeStore.localize(order.city) }}</p>
          </template>
          <p class="muted">
            {{ t('orderCopy.phone') }}:
            <span dir="ltr" class="mono">{{
              detail ? detail.customer.phone : order.phoneMasked
            }}</span>
          </p>

          <div v-if="order.shipping.trackingNumber" class="shipment">
            <p>
              {{ t('orderCopy.carrier') }}: <strong>{{ order.shipping.carrier }}</strong>
            </p>
            <p>
              {{ t('orderCopy.trackingNumber') }}:
              <strong class="mono" dir="ltr">{{ order.shipping.trackingNumber }}</strong>
            </p>
            <a
              v-if="order.shipping.trackingUrl"
              :href="order.shipping.trackingUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-secondary"
            >
              {{ t('orderCopy.trackWithCarrier') }}
            </a>
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">{{ t('orderCopy.paymentLabel') }}</h2>
          <p>
            {{ t(`paymentMethod.${order.payment.method}`) }} ·
            {{ t(`paymentStatus.${order.payment.status}`) }}
          </p>
          <dl class="totals">
            <div>
              <dt>{{ t('checkout.subtotalExclVat') }}</dt>
              <dd class="mono">{{ money(order.pricing.subtotalExclVat) }}</dd>
            </div>
            <div>
              <dt>{{ t('checkout.vat') }} ({{ order.pricing.taxRatePercent }}%)</dt>
              <dd class="mono">{{ money(order.pricing.vatAmount) }}</dd>
            </div>
            <div>
              <dt>{{ t('checkout.shipping') }}</dt>
              <dd class="mono">
                {{
                  order.pricing.shippingFee > 0
                    ? money(order.pricing.shippingFee)
                    : t('checkout.free')
                }}
              </dd>
            </div>
            <div class="total">
              <dt>{{ t('checkout.total') }}</dt>
              <dd class="mono">{{ money(order.pricing.total) }}</dd>
            </div>
          </dl>
          <RouterLink v-if="order.invoice.available" :to="invoiceLink" class="btn-primary">{{
            t('orderCopy.viewInvoice')
          }}</RouterLink>
        </div>
      </div>

      <div class="card">
        <h2 class="card-title">{{ t('orderCopy.itemsTitle') }}</h2>
        <ul class="items">
          <li
            v-for="item in order.items"
            :key="`${item.productId}-${item.variantSku}`"
            class="item"
          >
            <img
              v-if="item.image"
              :src="item.image"
              :alt="localeStore.localize(item.name)"
              class="thumb"
            />
            <span v-else class="thumb thumb-empty" aria-hidden="true"></span>
            <div class="item-info">
              <RouterLink :to="`/product/${item.slug}`" class="strong">{{
                localeStore.localize(item.name)
              }}</RouterLink>
              <p class="muted mono">
                {{ item.variantSku }} · {{ t('orderCopy.qty') }} {{ item.quantity }}
              </p>
            </div>
            <span class="mono">{{ money(item.lineTotal) }}</span>
          </li>
        </ul>
      </div>

      <div class="card">
        <h2 class="card-title">{{ t('orderCopy.timelineTitle') }}</h2>
        <ul class="timeline">
          <li v-for="(entry, idx) in order.timeline" :key="idx">
            <span class="strong">{{ t(`orderStatus.${entry.status}`) }}</span>
            <span class="muted">{{ formatDate(entry.at) }}</span>
          </li>
        </ul>
      </div>
    </template>
  </section>
</template>

<style scoped>
.order-page {
  max-width: 1040px;
  margin: 0 auto;
  padding: 2rem clamp(1rem, 3vw, 2rem) 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.state-msg {
  padding: 3rem 0;
  text-align: center;
  color: var(--kz-text-secondary);
}

.order-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}

.eyebrow {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--kz-text-muted);
}

.order-title {
  font-size: 1.8rem;
  font-weight: 700;
}

.mono {
  font-family: var(--kz-font-mono);
}

.muted {
  color: var(--kz-text-secondary);
  font-size: 0.85rem;
}

.strong {
  font-weight: 700;
}

.status-chip {
  padding: 0.45rem 0.85rem;
  border: 1px solid var(--kz-obsidian);
  font-size: 0.82rem;
  font-weight: 700;
}

.status-cancelled {
  border-color: #c62828;
  color: #c62828;
}

.status-delivered {
  border-color: #2e7d32;
  color: #2e7d32;
}

.banner {
  padding: 0.85rem 1rem;
  background: var(--kz-surface-stone);
  border-inline-start: 3px solid var(--kz-gold);
  font-size: 0.9rem;
}

.tracker {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  padding: 1.25rem;
}

.tracker-step {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  text-align: center;
  color: var(--kz-text-muted);
  font-size: 0.82rem;
}

.tracker-step::before {
  content: '';
  position: absolute;
  top: 8px;
  inset-inline-start: -50%;
  width: 100%;
  height: 2px;
  background: var(--kz-border);
}

.tracker-step:first-child::before {
  display: none;
}

.tracker-step.done::before {
  background: var(--kz-obsidian);
}

.tracker-dot {
  position: relative;
  z-index: 1;
  width: 18px;
  height: 18px;
  border: 2px solid var(--kz-border);
  background: var(--kz-surface-white);
}

.tracker-step.done {
  color: var(--kz-text-primary);
}

.tracker-step.done .tracker-dot {
  background: var(--kz-obsidian);
  border-color: var(--kz-obsidian);
}

.tracker-step.current .tracker-dot {
  background: var(--kz-gold);
  border-color: var(--kz-gold);
}

.tracker-label {
  font-weight: 600;
}

.tracker-date {
  font-size: 0.72rem;
  color: var(--kz-text-muted);
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}

.card {
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.card-title {
  font-family: var(--kz-font-serif);
  font-size: 1.1rem;
  margin-bottom: 0.25rem;
}

.shipment {
  margin-top: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--kz-border);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.totals {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin: 0.5rem 0;
}

.totals div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  color: var(--kz-text-secondary);
}

.totals .total {
  font-weight: 700;
  color: var(--kz-text-primary);
  border-top: 1px solid var(--kz-border);
  padding-top: 0.5rem;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  justify-content: center;
  padding: 0.75rem 1.1rem;
  font-weight: 600;
  font-size: 0.88rem;
  border: 1px solid var(--kz-obsidian);
  align-self: flex-start;
}

.btn-primary {
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.btn-secondary {
  background: var(--kz-surface-white);
  color: var(--kz-obsidian);
}

.items {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.item {
  display: grid;
  grid-template-columns: 56px 1fr auto;
  gap: 0.75rem;
  align-items: center;
}

.thumb {
  width: 56px;
  height: 56px;
  object-fit: cover;
  border: 1px solid var(--kz-border);
}

.timeline {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.timeline li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--kz-border-hairline);
}

@media (max-width: 760px) {
  .grid {
    grid-template-columns: 1fr;
  }

  .tracker {
    grid-template-columns: repeat(2, 1fr);
    row-gap: 1rem;
  }

  .tracker-step::before {
    display: none;
  }
}

.thumb-empty {
  display: block;
  background: var(--kz-surface-stone);
}
</style>
