<!--
  @view AdminOrderDetailView
  @description Staff fulfillment detail (Stitch Order Fulfillment Detail): customer, address or pickup branch,
  items with the warehouses their stock was reserved from, payment record, status history, and the actions
  the server allows for this role — next status, courier + tracking number, mark paid / collected, and
  manager-only cancellation (refund + stock return + credit note).
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import AdminSelect from '@/components/admin/AdminSelect.vue'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'
import { useToastStore } from '@/stores/toastStore'
import type { AdminOrderDetail, OrderStatus } from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const CARRIERS = ['SMSA', 'ARAMEX', 'SPL', 'OTO', 'OTHER']
const carrierOptions = CARRIERS.map((c) => ({ value: c, label: c }))

function setCarrier(val: unknown): void {
  carrier.value = typeof val === 'string' && val ? val : 'SMSA'
}

const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()
const toastStore = useToastStore()
const t = localeStore.t

const orderNumber = computed(() => String(route.params.orderNumber ?? ''))
const order = ref<AdminOrderDetail | null>(null)
const loading = ref(true)
const busy = ref(false)
const actionError = ref('')
const note = ref('')
const carrier = ref('SMSA')
const trackingNumber = ref('')
const showCancel = ref(false)
const cancelReason = ref('')

const isPickup = computed(() => order.value?.fulfillmentType === 'pickup')
const canEditTracking = computed(
  () =>
    order.value?.fulfillmentType === 'delivery' &&
    ['processing', 'shipped'].includes(order.value.status),
)
const mapUrl = computed(() => {
  const loc = order.value?.address?.location
  return loc
    ? `https://www.openstreetmap.org/?mlat=${loc.lat}&mlon=${loc.lng}#map=18/${loc.lat}/${loc.lng}`
    : ''
})

function statusLabel(status: OrderStatus): string {
  if (status === 'delivered' && isPickup.value) return t('orderStatus.collected')
  return t(`orderStatus.${status}`)
}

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

function allocationsFor(productId: string, sku: string): string {
  const entry = order.value?.itemAllocations.find(
    (a) => a.productId === productId && a.variantSku === sku,
  )
  return entry ? entry.allocations.map((a) => `${a.code} × ${a.quantity}`).join(' · ') : ''
}

async function load(): Promise<void> {
  loading.value = true
  try {
    const res = await fetch(
      `${API_BASE}/api/admin/orders/${encodeURIComponent(orderNumber.value)}`,
      {
        headers: authStore.getSessionHeaders(),
      },
    )
    order.value = res.ok ? ((await res.json()) as AdminOrderDetail) : null
    if (order.value?.shipping.carrier) carrier.value = order.value.shipping.carrier
    if (order.value?.shipping.trackingNumber)
      trackingNumber.value = order.value.shipping.trackingNumber
  } finally {
    loading.value = false
  }
}

async function send(
  path: string,
  method: 'PATCH' | 'PUT' | 'POST',
  body: Record<string, unknown>,
): Promise<void> {
  busy.value = true
  actionError.value = ''
  try {
    const res = await fetch(
      `${API_BASE}/api/admin/orders/${encodeURIComponent(orderNumber.value)}${path}`,
      {
        method,
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify(body),
      },
    )
    const data = (await res.json()) as AdminOrderDetail & { message?: string }
    if (!res.ok) {
      actionError.value = data.message || t('checkout.errorGeneric')
      return
    }
    order.value = data
    note.value = ''
    showCancel.value = false
    toastStore.showToast({
      type: 'info',
      title: t('adminOrders.updated'),
      subtitle: data.orderNumber,
    })
  } catch {
    actionError.value = t('checkout.errorGeneric')
  } finally {
    busy.value = false
  }
}

function moveTo(status: OrderStatus): void {
  const body: Record<string, unknown> = { status, note: note.value }
  if (status === 'shipped') {
    body.carrier = carrier.value
    body.trackingNumber = trackingNumber.value
  }
  void send('/status', 'PATCH', body)
}

function saveTracking(): void {
  void send('/tracking', 'PUT', { carrier: carrier.value, trackingNumber: trackingNumber.value })
}

function markPaid(collect: boolean): void {
  void send('/mark-paid', 'POST', { collect })
}

function confirmCancel(): void {
  void send('/cancel', 'POST', { reason: cancelReason.value })
}

onMounted(() => {
  void load()
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[{ label: t('adminOrders.title'), to: '/admin/orders' }, { label: orderNumber }]"
    active-nav="orders"
  >
    <div class="detail-page">
      <RouterLink to="/admin/orders" class="back-link"
        >← {{ t('adminOrders.backToOrders') }}</RouterLink
      >
      <p v-if="loading" class="muted">{{ t('orderCopy.loading') }}</p>
      <p v-else-if="!order" class="muted">{{ t('adminOrders.notFound') }}</p>

      <template v-else>
        <header class="detail-head">
          <div>
            <h1 class="detail-title mono">{{ order.orderNumber }}</h1>
            <p class="muted">
              {{ formatDate(order.createdAt) }} ·
              {{ isPickup ? t('adminOrders.pickup') : t('adminOrders.delivery') }}
            </p>
          </div>
          <span class="status-chip" :class="`status-${order.status}`">{{
            statusLabel(order.status)
          }}</span>
        </header>

        <p v-if="order.invoiceWarning" class="warn-banner">{{ t('adminOrders.invoiceWarning') }}</p>
        <p
          v-if="order.status === 'pending_payment' && order.reservationExpiresAt"
          class="info-banner"
        >
          {{
            t('adminOrders.reservationUntil').replace(
              '{time}',
              formatDate(order.reservationExpiresAt),
            )
          }}
        </p>

        <div class="layout">
          <div class="col-main">
            <section class="card">
              <h2 class="card-title">{{ t('adminOrders.itemsTitle') }}</h2>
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
                  <div>
                    <p class="strong">{{ localeStore.localize(item.name) }}</p>
                    <p class="muted mono">{{ item.variantSku }} · × {{ item.quantity }}</p>
                    <p class="alloc mono">{{ allocationsFor(item.productId, item.variantSku) }}</p>
                  </div>
                  <span class="mono">{{ money(item.lineTotal) }}</span>
                </li>
              </ul>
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
                  <dd class="mono">{{ money(order.pricing.shippingFee) }}</dd>
                </div>
                <div class="total">
                  <dt>{{ t('checkout.total') }}</dt>
                  <dd class="mono">{{ money(order.pricing.total) }}</dd>
                </div>
              </dl>
            </section>

            <section class="card">
              <h2 class="card-title">{{ t('adminOrders.timeline') }}</h2>
              <ul class="timeline">
                <li v-for="(entry, idx) in order.adminTimeline" :key="idx">
                  <div>
                    <p class="strong">{{ statusLabel(entry.status) }}</p>
                    <p v-if="entry.note" class="muted">{{ entry.note }}</p>
                  </div>
                  <div class="timeline-meta">
                    <p class="muted">{{ formatDate(entry.at) }}</p>
                    <p class="muted mono">{{ entry.byEmail || t('adminOrders.system') }}</p>
                  </div>
                </li>
              </ul>
            </section>
          </div>

          <div class="col-side">
            <section class="card actions-card">
              <h2 class="card-title">{{ t('adminOrders.actionsTitle') }}</h2>
              <p v-if="actionError" class="error">{{ actionError }}</p>

              <template v-if="order.allowedTransitions.includes('shipped') || canEditTracking">
                <div class="field">
                  <span>{{ t('adminOrders.carrier') }}</span>
                  <AdminSelect
                    :model-value="carrier"
                    :options="carrierOptions"
                    :aria-label="t('adminOrders.carrier')"
                    @update:model-value="setCarrier"
                  />
                </div>
                <label class="field">
                  <span>{{ t('adminOrders.trackingNumber') }}</span>
                  <input
                    v-model="trackingNumber"
                    type="text"
                    dir="ltr"
                    class="mono"
                    placeholder="SMSA-98124012"
                  />
                </label>
                <button
                  v-if="canEditTracking && order.status === 'shipped'"
                  type="button"
                  class="btn-secondary"
                  :disabled="busy"
                  @click="saveTracking"
                >
                  {{ t('adminOrders.saveTracking') }}
                </button>
              </template>

              <label v-if="order.allowedTransitions.length > 0" class="field">
                <span>{{ t('adminOrders.note') }}</span>
                <textarea v-model="note" rows="2" maxlength="500"></textarea>
              </label>

              <button
                v-for="next in order.allowedTransitions"
                :key="next"
                type="button"
                class="btn-primary"
                :disabled="
                  busy ||
                  (next === 'delivered' &&
                    order.status === 'ready_for_pickup' &&
                    order.payment.status !== 'paid')
                "
                @click="moveTo(next)"
              >
                {{ t('adminOrders.moveTo').replace('{status}', statusLabel(next)) }}
              </button>

              <template v-if="order.canMarkPaid">
                <button
                  v-if="order.status === 'ready_for_pickup'"
                  type="button"
                  class="btn-primary gold"
                  :disabled="busy"
                  @click="markPaid(true)"
                >
                  {{ t('adminOrders.markPaidCollect') }}
                </button>
                <button
                  type="button"
                  class="btn-secondary"
                  :disabled="busy"
                  @click="markPaid(false)"
                >
                  {{ t('adminOrders.markPaid') }}
                </button>
              </template>

              <p
                v-if="
                  order.allowedTransitions.length === 0 && !order.canMarkPaid && !order.canCancel
                "
                class="muted"
              >
                {{ t('adminOrders.noActions') }}
              </p>

              <template v-if="order.canCancel">
                <button
                  v-if="!showCancel"
                  type="button"
                  class="btn-danger"
                  :disabled="busy"
                  @click="showCancel = true"
                >
                  {{ t('adminOrders.cancelOrder') }}
                </button>
                <div v-else class="cancel-box">
                  <p>{{ t('adminOrders.cancelConfirm').replace('{order}', order.orderNumber) }}</p>
                  <label class="field">
                    <span>{{ t('adminOrders.cancelReason') }}</span>
                    <input v-model="cancelReason" type="text" maxlength="500" />
                  </label>
                  <div class="row">
                    <button
                      type="button"
                      class="btn-danger"
                      :disabled="busy"
                      @click="confirmCancel"
                    >
                      {{ t('adminOrders.confirmCancel') }}
                    </button>
                    <button
                      type="button"
                      class="btn-secondary"
                      :disabled="busy"
                      @click="showCancel = false"
                    >
                      {{ t('adminOrders.keepOrder') }}
                    </button>
                  </div>
                </div>
              </template>
              <p
                v-else-if="
                  !authStore.isManager &&
                  order.status !== 'cancelled' &&
                  order.status !== 'delivered' &&
                  order.status !== 'shipped'
                "
                class="muted small"
              >
                {{ t('adminOrders.managerOnly') }}
              </p>

              <div class="links">
                <RouterLink
                  v-if="order.invoice.available"
                  :to="{ name: 'order-invoice', params: { orderNumber: order.orderNumber } }"
                  class="text-link"
                >
                  {{ t('adminOrders.openInvoice') }}
                </RouterLink>
                <RouterLink
                  :to="{ name: 'account-order', params: { orderNumber: order.orderNumber } }"
                  class="text-link"
                >
                  {{ t('adminOrders.openTracking') }}
                </RouterLink>
              </div>
            </section>

            <section class="card">
              <h2 class="card-title">{{ t('adminOrders.customerTitle') }}</h2>
              <p class="strong">{{ order.customer.name }}</p>
              <p class="mono" dir="ltr">{{ order.customer.phone }}</p>
              <p class="mono">{{ order.customer.email }}</p>
              <p class="badges">
                <span v-if="order.guestCheckout" class="badge">{{
                  t('adminOrders.guestCheckout')
                }}</span>
                <span v-if="order.createdAccount" class="badge">{{
                  t('adminOrders.newAccount')
                }}</span>
              </p>
            </section>

            <section class="card">
              <h2 class="card-title">
                {{ isPickup ? t('adminOrders.pickupBranch') : t('adminOrders.addressTitle') }}
              </h2>
              <template v-if="isPickup">
                <p class="strong">{{ localeStore.localize(order.branchName) }}</p>
              </template>
              <template v-else-if="order.address">
                <p class="mono strong">{{ order.address.shortCode }}</p>
                <p>
                  {{ order.address.street
                  }}<template v-if="order.address.buildingNumber">
                    · {{ order.address.buildingNumber }}</template
                  >
                </p>
                <p>{{ order.address.district }}, {{ localeStore.localize(order.address.city) }}</p>
                <p
                  v-if="order.address.postCode || order.address.additionalNumber"
                  class="mono muted"
                >
                  {{ order.address.postCode }} {{ order.address.additionalNumber }}
                </p>
                <p v-if="order.address.notes" class="muted">{{ order.address.notes }}</p>
                <a
                  v-if="mapUrl"
                  :href="mapUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-link"
                  >{{ t('adminOrders.mapLink') }}</a
                >
              </template>
            </section>

            <section class="card">
              <h2 class="card-title">{{ t('adminOrders.paymentTitle') }}</h2>
              <p>
                {{ t(`paymentMethod.${order.payment.method}`) }} ·
                <strong>{{ t(`paymentStatus.${order.payment.status}`) }}</strong>
              </p>
              <p class="muted">
                {{ t('adminOrders.provider') }}:
                <span class="mono">{{ order.paymentProvider }}</span>
              </p>
              <p v-if="order.transactionId" class="muted">
                {{ t('adminOrders.transaction') }}:
                <span class="mono">{{ order.transactionId }}</span>
              </p>
              <p v-if="order.refundReference" class="muted">
                {{ t('adminOrders.refund') }}: <span class="mono">{{ order.refundReference }}</span>
              </p>
              <p v-if="order.shipping.trackingNumber" class="muted">
                {{ order.shipping.carrier }} ·
                <span class="mono">{{ order.shipping.trackingNumber }}</span>
              </p>
            </section>
          </div>
        </div>
      </template>
    </div>
  </AdminLayout>
</template>

<style scoped>
.detail-page {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.back-link {
  font-size: 0.85rem;
  color: var(--kz-text-secondary);
}

.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.detail-title {
  font-size: 1.7rem;
  font-weight: 700;
}

.mono {
  font-family: var(--kz-font-mono);
}

.muted {
  color: var(--kz-text-secondary);
  font-size: 0.84rem;
}

.small {
  font-size: 0.75rem;
}

.strong {
  font-weight: 700;
}

.status-chip {
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--kz-obsidian);
  font-weight: 700;
  font-size: 0.82rem;
}

.status-cancelled {
  color: #c62828;
  border-color: #c62828;
}

.status-delivered {
  color: #2e7d32;
  border-color: #2e7d32;
}

.warn-banner {
  padding: 0.8rem 1rem;
  background: #fff8e1;
  border: 1px solid #f0d58c;
  font-size: 0.86rem;
}

.info-banner {
  padding: 0.8rem 1rem;
  background: var(--kz-surface-stone);
  border-inline-start: 3px solid var(--kz-gold);
  font-size: 0.86rem;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 1.25rem;
  align-items: start;
}

.col-main,
.col-side {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.card {
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  font-size: 0.88rem;
}

.card-title {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--kz-text-muted);
  margin-bottom: 0.35rem;
}

.items {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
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

.alloc {
  font-size: 0.75rem;
  color: var(--kz-gold-hover);
}

.totals {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--kz-border);
}

.totals div {
  display: flex;
  justify-content: space-between;
}

.totals .total {
  font-weight: 700;
}

.timeline {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.timeline li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid var(--kz-border-hairline);
}

.timeline-meta {
  text-align: end;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.8rem;
  font-weight: 600;
}

.field input,
.field select,
.field textarea {
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--kz-border);
  font-size: 0.88rem;
  background: var(--kz-surface-white);
}

.btn-primary,
.btn-secondary,
.btn-danger {
  padding: 0.7rem 1rem;
  font-weight: 600;
  font-size: 0.86rem;
  border: 1px solid var(--kz-obsidian);
}

.btn-primary {
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.btn-primary.gold {
  background: var(--kz-gold);
  border-color: var(--kz-gold);
  color: var(--kz-obsidian);
}

.btn-secondary {
  background: var(--kz-surface-white);
  color: var(--kz-obsidian);
}

.btn-danger {
  background: var(--kz-surface-white);
  border-color: #c62828;
  color: #c62828;
}

.btn-primary:disabled,
.btn-secondary:disabled,
.btn-danger:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cancel-box {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 0.85rem;
  border: 1px solid #f3c2c2;
  background: #fff5f5;
}

.row {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.error {
  color: #c62828;
  font-size: 0.84rem;
}

.links {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
}

.text-link {
  font-size: 0.84rem;
  font-weight: 600;
  text-decoration: underline;
}

.badges {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.badge {
  padding: 0.15rem 0.5rem;
  font-size: 0.72rem;
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-stone);
}

@media (max-width: 1100px) {
  .layout {
    grid-template-columns: 1fr;
  }
}

.thumb-empty {
  display: block;
  background: var(--kz-surface-stone);
}
</style>
