<!--
  @view OrderDetailView
  @description Customer & guest order tracking view (/orders/track & /orders/:orderNumber):
  live status timeline, opaque carrier tracking URL link, branch pickup/delivery info, credit notes,
  and tax invoice shortcut.
-->

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderRecord, OrderStatus } from '@/types/order'
import type { ReturnClaimRecord } from '@/types/support'

const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()
const checkoutStore = useCheckoutStore()
const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const order = ref<OrderRecord | null>(null)
const claims = ref<ReturnClaimRecord[]>([])
const loading = ref(false)
const errorMsg = ref('')

const trackOrderNum = ref(String(route.query.order || '').trim())
const trackEmail = ref(String(route.query.email || '').trim())
const trackingSubmitting = ref(false)

const isTrackLookupMode = computed(() => route.path === '/orders/track' && !order.value)
const routeOrderNumber = computed(() =>
  String(route.params.orderNumber || '')
    .trim()
    .toUpperCase(),
)
const tokenQuery = computed(() =>
  String(route.query.token || checkoutStore.trackingToken || '').trim(),
)

function formatStatusLabel(status: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    pending_payment: localeStore.dict.orders.statusPendingPayment,
    confirmed: localeStore.dict.orders.statusConfirmed,
    processing: localeStore.dict.orders.statusProcessing,
    ready_for_pickup: localeStore.dict.orders.statusReadyForPickup,
    shipped: localeStore.dict.orders.statusShipped,
    delivery_failed: localeStore.dict.orders.statusDeliveryFailed,
    delivered: localeStore.dict.orders.statusDelivered,
    cancelled: localeStore.dict.orders.statusCancelled,
  }
  return map[status] || status
}

const timelineSteps = computed(() => {
  if (!order.value) return []
  const isPickup = order.value.fulfillmentType === 'pickup'
  const orderedSteps: OrderStatus[] = isPickup
    ? ['confirmed', 'processing', 'ready_for_pickup', 'delivered']
    : ['confirmed', 'processing', 'shipped', 'delivered']

  const currentIdx = orderedSteps.indexOf(order.value.status)
  return orderedSteps.map((st, idx) => ({
    status: st,
    label: formatStatusLabel(st),
    done:
      order.value?.status === 'cancelled'
        ? false
        : currentIdx >= idx || (order.value?.status === 'delivery_failed' && st === 'shipped'),
    current: order.value?.status === st,
  }))
})

async function loadOrderFromRoute() {
  if (!routeOrderNumber.value) return
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await checkoutStore.fetchOrderDetail(routeOrderNumber.value, tokenQuery.value)
    order.value = res.order
    if (authStore.isAuthenticated) {
      const claimRes = await fetch(
        `${API_BASE}/api/returns?orderNumber=${encodeURIComponent(res.order.orderNumber)}`,
        { headers: authStore.getSessionHeaders(false) },
      )
      if (claimRes.ok) {
        const claimData = await claimRes.json()
        claims.value = Array.isArray(claimData.claims)
          ? (claimData.claims as ReturnClaimRecord[])
          : []
      }
    }
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to load order'
  } finally {
    loading.value = false
  }
}

async function handleTrackLookup() {
  if (!trackOrderNum.value.trim() || !trackEmail.value.trim()) return
  trackingSubmitting.value = true
  errorMsg.value = ''
  try {
    const res = await checkoutStore.trackGuestOrder(trackOrderNum.value, trackEmail.value)
    order.value = res.order
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Order not found'
  } finally {
    trackingSubmitting.value = false
  }
}

onMounted(() => {
  if (routeOrderNumber.value) {
    loadOrderFromRoute()
  }
})

watch(routeOrderNumber, (next) => {
  if (next) loadOrderFromRoute()
  else order.value = null
})
</script>

<template>
  <div class="order-detail-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="page-wrap">
      <!-- Guest Lookup Form when at /orders/track -->
      <section v-if="isTrackLookupMode" class="track-card">
        <h1>{{ localeStore.dict.orders.trackTitle }}</h1>
        <p class="muted">{{ localeStore.dict.orders.trackSubtitle }}</p>

        <form class="track-form" @submit.prevent="handleTrackLookup">
          <div class="field-col">
            <label>{{ localeStore.dict.orders.orderNumberLabel }}</label>
            <input
              v-model="trackOrderNum"
              type="text"
              required
              placeholder="KZM-2026-00001"
              class="t-input mono uppercase"
            />
          </div>
          <div class="field-col">
            <label>{{ localeStore.dict.orders.trackEmailLabel }}</label>
            <input v-model="trackEmail" type="email" required class="t-input" />
          </div>
          <button type="submit" class="btn-obsidian" :disabled="trackingSubmitting">
            {{ trackingSubmitting ? '...' : localeStore.dict.orders.trackSubmitBtn }}
          </button>
        </form>

        <p v-if="errorMsg" class="err-box">{{ errorMsg }}</p>
      </section>

      <div v-else-if="loading" class="track-card">...</div>
      <div v-else-if="errorMsg && !order" class="track-card">
        <h1>{{ localeStore.dict.orders.detailHeading }}</h1>
        <p class="err-box">{{ errorMsg }}</p>
      </div>

      <!-- Full Order View -->
      <template v-else-if="order">
        <div class="header-card">
          <div>
            <small class="muted">{{ localeStore.dict.orders.detailHeading }}</small>
            <h1 class="mono">{{ order.orderNumber }}</h1>
            <span class="date-txt mono">
              {{
                new Date(order.createdAt).toLocaleString(
                  localeStore.currentLocale === 'ar' ? 'ar-SA' : 'en-US',
                )
              }}
            </span>
          </div>

          <div class="header-actions">
            <span class="status-pill" :class="`st-${order.status}`">
              {{ formatStatusLabel(order.status) }}
            </span>
            <RouterLink
              :to="{
                path: `/orders/${order.orderNumber}/invoice`,
                query: tokenQuery ? { token: tokenQuery } : {},
              }"
              class="btn-outline"
            >
              {{ localeStore.dict.orders.viewInvoiceBtn }}
            </RouterLink>
            <RouterLink
              v-if="order.status === 'delivered'"
              :to="`/account/orders/${order.orderNumber}/return`"
              class="btn-outline"
            >
              {{ localeStore.isRtl ? 'طلب استرجاع / ضمان' : 'Request Return / Warranty' }}
            </RouterLink>
          </div>
        </div>

        <!-- Linear Progress Timeline -->
        <div class="timeline-card" v-if="order.status !== 'cancelled'">
          <div class="steps-row">
            <div
              v-for="step in timelineSteps"
              :key="step.status"
              class="step-col"
              :class="{ done: step.done, current: step.current }"
            >
              <span class="step-dot">{{ step.done ? '✓' : '•' }}</span>
              <span class="step-label">{{ step.label }}</span>
            </div>
          </div>
        </div>

        <div class="two-cols">
          <!-- Fulfillment & Live Tracking Card -->
          <section class="panel-card">
            <h2>
              {{
                order.fulfillmentType === 'pickup'
                  ? localeStore.dict.orders.pickupAddressLabel
                  : localeStore.dict.orders.deliveryAddressLabel
              }}
            </h2>

            <template v-if="order.fulfillmentType === 'pickup' && order.pickupBranch">
              <p class="strong-line">{{ localeStore.localize(order.pickupBranch.name) }}</p>
              <p class="muted">
                {{ localeStore.localize(order.pickupBranch.city) }}
                {{
                  [
                    order.pickupBranch.district,
                    order.pickupBranch.street,
                    order.pickupBranch.buildingNumber,
                    order.pickupBranch.shortCode,
                  ]
                    .filter(Boolean)
                    .join(' • ')
                }}
              </p>
              <p
                v-if="
                  order.pickupBranch.workingNotes &&
                  localeStore.localize(order.pickupBranch.workingNotes)
                "
              >
                {{ localeStore.localize(order.pickupBranch.workingNotes) }}
              </p>
            </template>

            <template v-else-if="order.deliveryAddress">
              <p class="strong-line">{{ order.deliveryAddress.city }}</p>
              <p class="muted">
                {{
                  [
                    order.deliveryAddress.shortCode,
                    order.deliveryAddress.district,
                    order.deliveryAddress.street,
                    order.deliveryAddress.buildingNumber,
                    order.deliveryAddress.postCode,
                  ]
                    .filter(Boolean)
                    .join(' • ')
                }}
              </p>
              <p v-if="order.deliveryAddress.notes" class="muted">
                {{ order.deliveryAddress.notes }}
              </p>
            </template>

            <div
              v-if="order.shipping.trackingNumber || order.shipping.trackingUrl"
              class="tracking-strip"
            >
              <div v-if="order.shipping.carrier">
                <small>{{ localeStore.dict.orders.carrierLabel }}</small>
                <strong>{{ order.shipping.carrier }}</strong>
              </div>
              <div v-if="order.shipping.trackingNumber">
                <small>{{ localeStore.dict.orders.trackingNumberLabel }}</small>
                <strong class="mono">{{ order.shipping.trackingNumber }}</strong>
              </div>
              <a
                v-if="order.shipping.trackingUrl"
                :href="order.shipping.trackingUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-obsidian track-ext-btn"
              >
                {{ localeStore.dict.orders.openCarrierTrackingBtn }} ↗
              </a>
            </div>
          </section>

          <!-- Pricing & Credit Notes Card -->
          <section class="panel-card">
            <h2>{{ localeStore.dict.checkout.summaryHeading }}</h2>
            <div class="sum-line">
              <span>{{ localeStore.dict.cart.subtotalExclVat }}</span>
              <span class="mono">{{ order.pricing.subtotalExclVat.toFixed(2) }} ⃁</span>
            </div>
            <div class="sum-line">
              <span>
                {{
                  localeStore.dict.checkout.vatRowLabel.replace(
                    '{rate}',
                    String(order.pricing.taxRatePercent),
                  )
                }}
              </span>
              <span class="mono">{{ order.pricing.vatAmount.toFixed(2) }} ⃁</span>
            </div>
            <div class="sum-line">
              <span>{{ localeStore.dict.checkout.shippingRowLabel }}</span>
              <span class="mono">{{ order.pricing.shippingFee.toFixed(2) }} ⃁</span>
            </div>
            <div class="sum-total">
              <strong>{{ localeStore.dict.checkout.totalPayableLabel }}</strong>
              <strong class="mono">{{ order.pricing.total.toFixed(2) }} ⃁</strong>
            </div>
          </section>
        </div>

        <!-- Linked Return / Warranty Claims -->
        <section v-if="claims.length > 0" class="panel-card">
          <h2>
            {{ localeStore.isRtl ? 'طلبات الاسترجاع والضمان' : 'Return & Warranty Requests' }}
          </h2>
          <div v-for="c in claims" :key="c.claimNumber" class="sum-line">
            <span>
              <strong class="mono">{{ c.claimNumber }}</strong>
              •
              {{
                c.type === 'return'
                  ? localeStore.isRtl
                    ? 'استرجاع'
                    : 'Return'
                  : localeStore.isRtl
                    ? 'ضمان'
                    : 'Warranty'
              }}
              • {{ c.items.map((i) => `${i.variantSku} × ${i.quantity}`).join(', ') }}
            </span>
            <span class="status-pill">{{ c.status }}</span>
          </div>
        </section>

        <!-- Purchased Line Items -->
        <section class="panel-card">
          <h2>{{ localeStore.dict.orders.detailHeading }} ({{ order.items.length }})</h2>
          <div class="items-table-wrap">
            <table class="items-table">
              <tbody>
                <tr v-for="item in order.items" :key="`${item.productId}_${item.variantSku}`">
                  <td>
                    <strong>{{ localeStore.localize(item.name) }}</strong>
                    <div class="muted mono">SKU: {{ item.variantSku }}</div>
                  </td>
                  <td class="mono">{{ item.quantity }} × {{ item.unitPrice.toFixed(2) }} ⃁</td>
                  <td class="mono text-end">
                    <strong>{{ item.lineSubtotal.toFixed(2) }} ⃁</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- Credit Notes / Refunds -->
        <section v-if="order.creditNotes?.length" class="panel-card">
          <h2>{{ localeStore.dict.orders.creditNotesHeading }}</h2>
          <div v-for="cn in order.creditNotes" :key="cn.creditNoteNumber" class="cn-row">
            <div>
              <strong class="mono">{{ cn.creditNoteNumber }}</strong>
              <p class="muted">{{ cn.reason }}</p>
            </div>
            <strong class="mono">−{{ cn.amount.toFixed(2) }} ⃁</strong>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.order-detail-page {
  min-height: 75vh;
  background: var(--kz-canvas-bg, #faf9f6);
  padding: 2rem 1.25rem 4rem;
}

.page-wrap {
  max-width: 1020px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.track-card,
.header-card,
.timeline-card,
.panel-card {
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  padding: 1.5rem;
}

.track-card {
  max-width: 560px;
  margin: 1rem auto;
}

.track-form {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  margin-top: 1rem;
}

.field-col {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.85rem;
  font-weight: 600;
}

.t-input {
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
}

.uppercase {
  text-transform: uppercase;
}

.header-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.header-card h1 {
  margin: 0.15rem 0;
  font-size: 1.45rem;
}

.header-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.status-pill {
  padding: 0.4rem 0.85rem;
  font-size: 0.82rem;
  font-weight: 700;
  border: 1px solid var(--kz-border, #e5e2dc);
  background: var(--kz-surface-stone, #f5f3ef);
}

.st-delivered {
  background: #f0fdf4;
  border-color: #86efac;
  color: #166534;
}

.st-cancelled,
.st-delivery_failed {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #991b1b;
}

.steps-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
}

.step-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.4rem;
  opacity: 0.45;
}

.step-col.done,
.step-col.current {
  opacity: 1;
}

.step-dot {
  width: 28px;
  height: 28px;
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.step-col.done .step-dot {
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-gold, #c5a059);
}

.step-label {
  font-size: 0.8rem;
  font-weight: 600;
}

.two-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.panel-card h2 {
  margin: 0 0 0.85rem;
  font-size: 1rem;
  font-weight: 700;
  padding-bottom: 0.55rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.strong-line {
  margin: 0 0 0.25rem;
  font-weight: 700;
}

.muted {
  color: var(--kz-text-secondary, #555555);
  font-size: 0.86rem;
}

.tracking-strip {
  margin-top: 1rem;
  padding: 0.85rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.tracking-strip small {
  display: block;
  font-size: 0.72rem;
  color: var(--kz-text-muted, #777777);
}

.sum-line,
.sum-total,
.cn-row {
  display: flex;
  justify-content: space-between;
  padding: 0.45rem 0;
  font-size: 0.88rem;
}

.sum-total {
  border-top: 1px solid var(--kz-border, #e5e2dc);
  margin-top: 0.4rem;
  padding-top: 0.75rem;
  font-size: 1rem;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
}

.items-table td {
  padding: 0.75rem 0.5rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.text-end {
  text-align: end;
}

.btn-obsidian {
  display: inline-flex;
  justify-content: center;
  padding: 0.75rem 1.15rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: #ffffff;
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.86rem;
  cursor: pointer;
}

.btn-outline {
  display: inline-flex;
  padding: 0.55rem 0.95rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  color: var(--kz-obsidian, #0a0a0a);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.84rem;
}

.err-box {
  margin-top: 0.75rem;
  padding: 0.65rem;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  font-size: 0.85rem;
}

@media (max-width: 720px) {
  .two-cols,
  .steps-row {
    grid-template-columns: 1fr;
  }
}
</style>
