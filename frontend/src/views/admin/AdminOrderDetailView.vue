<!--
  @view AdminOrderDetailView
  @description Staff & Manager fulfillment, OTO shipment booking, address verification, AWB printing,
  manual dispatch fallback, store payment collection, refund & credit note ledger, and cancel+restock console.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AdminConfirmModal from '@/components/admin/AdminConfirmModal.vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderRecord, OrderStatus } from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()

const orderNumber = computed(() =>
  String(route.params.orderNumber || '')
    .trim()
    .toUpperCase(),
)
const order = ref<OrderRecord | null>(null)
const carrierConfig = ref<{
  configured: string
  active: string
  otoCheck: { ok: boolean; missing: string[] }
} | null>(null)
const loading = ref(true)
const errorMsg = ref('')
const successMsg = ref('')
const busy = ref(false)

// Editable Delivery Address Review Fields
const editAddr = ref({
  city: '',
  district: '',
  street: '',
  buildingNumber: '',
  postCode: '',
  shortCode: '',
  notes: '',
})

// Manual Dispatch Form State
const showManualDispatch = ref(false)
const manualForm = ref({
  carrier: '',
  trackingNumber: '',
  trackingUrl: '',
})

// Refund Modal State
const refundModalOpen = ref(false)
const refundForm = ref({
  amount: 0,
  mode: 'gateway' as 'gateway' | 'bank_transfer' | 'store_credit' | 'cash_at_store',
  reason: '',
  reference: '',
  restock: false,
})

// Generic Confirm Modal State
const confirmState = ref<{
  open: boolean
  title: string
  message: string
  danger: boolean
  action: (() => Promise<void>) | null
}>({
  open: false,
  title: '',
  message: '',
  danger: false,
  action: null,
})

const maxRefundableSar = computed(() => {
  if (!order.value) return 0
  return Math.max(
    0,
    Math.round((order.value.pricing.total - order.value.payment.refundedAmount) * 100) / 100,
  )
})

async function fetchDetail() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await fetch(
      `${API_BASE}/api/admin/orders/${encodeURIComponent(orderNumber.value)}`,
      {
        headers: { Authorization: `Bearer ${authStore.token}` },
      },
    )
    const data = await res.json()
    if (!res.ok) throw new Error(data.message || 'Order not found')
    order.value = data.order as OrderRecord
    carrierConfig.value = data.carrierConfig || null

    if (order.value.deliveryAddress) {
      editAddr.value = {
        city: order.value.deliveryAddress.city || '',
        district: order.value.deliveryAddress.district || '',
        street: order.value.deliveryAddress.street || '',
        buildingNumber: order.value.deliveryAddress.buildingNumber || '',
        postCode: order.value.deliveryAddress.postCode || '',
        shortCode: order.value.deliveryAddress.shortCode || '',
        notes: order.value.deliveryAddress.notes || '',
      }
    }
    refundForm.value.amount = maxRefundableSar.value
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to load order'
  } finally {
    loading.value = false
  }
}

async function postAction(
  path: string,
  method: 'POST' | 'PATCH',
  body: Record<string, unknown> = {},
) {
  busy.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    const res = await fetch(
      `${API_BASE}/api/admin/orders/${encodeURIComponent(orderNumber.value)}${path}`,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authStore.token}`,
        },
        body: JSON.stringify(body),
      },
    )
    const data = await res.json()
    if (!res.ok) {
      if (data.fallbackManualAvailable) {
        showManualDispatch.value = true
      }
      throw new Error(data.message || 'Action failed')
    }
    if (data.order) {
      order.value = data.order as OrderRecord
    }
    successMsg.value = data.message || '✓ Updated'
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Operation failed'
  } finally {
    busy.value = false
  }
}

async function handleVerifyAddress() {
  await postAction('/verify-address', 'POST', editAddr.value)
}

function promptTransition(nextStatus: OrderStatus, title: string) {
  confirmState.value = {
    open: true,
    title,
    message: `${orderNumber.value} → ${nextStatus}`,
    danger: false,
    action: async () => {
      await postAction('/status', 'PATCH', { status: nextStatus })
    },
  }
}

async function handleBookOtoShipment() {
  await postAction('/shipment', 'POST', { providerMode: 'auto' })
}

async function handleManualShipment() {
  await postAction('/shipment', 'POST', {
    providerMode: 'manual',
    carrier: manualForm.value.carrier,
    trackingNumber: manualForm.value.trackingNumber,
    trackingUrl: manualForm.value.trackingUrl,
  })
}

async function handleMarkPaidAtStore() {
  await postAction('/mark-paid', 'POST', {})
}

function promptCancelOrder() {
  confirmState.value = {
    open: true,
    title: localeStore.dict.adminOrders.cancelBtn,
    message: `${orderNumber.value} — ${localeStore.dict.adminOrders.cancelBtn}?`,
    danger: true,
    action: async () => {
      await postAction('/cancel', 'POST', { reason: 'Cancelled by staff' })
    },
  }
}

async function handleConfirmModalProceed() {
  if (!confirmState.value.action) return
  try {
    await confirmState.value.action()
  } finally {
    confirmState.value.open = false
    confirmState.value.action = null
  }
}

async function handleSubmitRefund() {
  await postAction('/refund', 'POST', {
    amount: Number(refundForm.value.amount),
    mode: refundForm.value.mode,
    reason: refundForm.value.reason,
    reference: refundForm.value.reference,
    restock: refundForm.value.restock,
  })
  if (!errorMsg.value) {
    refundModalOpen.value = false
  }
}

onMounted(() => {
  fetchDetail()
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[
      { label: localeStore.dict.adminOrders.pageTitle, to: '/admin/orders' },
      { label: orderNumber },
    ]"
    active-nav="orders"
  >
    <div class="detail-page">
      <div class="top-nav-row">
        <RouterLink to="/admin/orders" class="back-btn">
          ← {{ localeStore.dict.adminOrders.detailBack }}
        </RouterLink>
        <RouterLink v-if="order" :to="`/orders/${order.orderNumber}/invoice`" class="btn-outline">
          {{ localeStore.dict.orders.viewInvoiceBtn }}
        </RouterLink>
      </div>

      <div v-if="errorMsg" class="alert alert-error">{{ errorMsg }}</div>
      <div v-if="successMsg" class="alert alert-ok">{{ successMsg }}</div>

      <div v-if="loading" class="card">...</div>

      <template v-else-if="order">
        <!-- Needs Review Alert -->
        <div v-if="order.needsReview" class="alert alert-warn">
          ⚠ {{ localeStore.dict.adminOrders.needsReviewBanner }} — {{ order.reviewReason }}
        </div>

        <!-- Header Card + Workflow Action Buttons -->
        <section class="card head-card">
          <div>
            <h1 class="mono">{{ order.orderNumber }}</h1>
            <p class="sub">
              {{ order.customer.name }} • {{ order.customer.email }} •
              <span class="mono">{{ order.customer.phone }}</span>
            </p>
            <div class="badges-row">
              <span class="pill mono">{{ order.status }}</span>
              <span class="pill mono">{{ order.payment.method }} / {{ order.payment.status }}</span>
              <span class="pill mono">{{ order.pricing.total.toFixed(2) }} SAR</span>
              <span v-if="order.payment.refundedAmount > 0" class="pill warn mono">
                Refunded: {{ order.payment.refundedAmount.toFixed(2) }} SAR
              </span>
            </div>
          </div>

          <div class="action-cluster">
            <button
              v-if="order.status === 'confirmed'"
              type="button"
              class="btn-outline"
              :disabled="busy"
              @click="promptTransition('processing', localeStore.dict.orders.statusProcessing)"
            >
              → {{ localeStore.dict.orders.statusProcessing }}
            </button>

            <button
              v-if="
                order.fulfillmentType === 'pickup' &&
                ['confirmed', 'processing'].includes(order.status)
              "
              type="button"
              class="btn-gold"
              :disabled="busy"
              @click="
                promptTransition('ready_for_pickup', localeStore.dict.orders.statusReadyForPickup)
              "
            >
              → {{ localeStore.dict.orders.statusReadyForPickup }}
            </button>

            <button
              v-if="order.fulfillmentType === 'pickup' && order.status === 'ready_for_pickup'"
              type="button"
              class="btn-obsidian"
              :disabled="busy"
              @click="promptTransition('delivered', localeStore.dict.orders.statusDelivered)"
            >
              → {{ localeStore.dict.orders.statusDelivered }}
            </button>

            <button
              v-if="order.fulfillmentType === 'delivery' && order.status === 'shipped'"
              type="button"
              class="btn-obsidian"
              :disabled="busy"
              @click="promptTransition('delivered', localeStore.dict.orders.statusDelivered)"
            >
              → {{ localeStore.dict.orders.statusDelivered }}
            </button>

            <button
              v-if="order.payment.method === 'pay_at_store' && order.payment.status !== 'paid'"
              type="button"
              class="btn-gold"
              :disabled="busy"
              @click="handleMarkPaidAtStore"
            >
              {{ localeStore.dict.adminOrders.markPaidAtStoreBtn }}
            </button>

            <button
              v-if="
                authStore.isManager &&
                (order.payment.status === 'paid' ||
                  order.payment.status === 'partially_refunded') &&
                maxRefundableSar > 0
              "
              type="button"
              class="btn-outline"
              :disabled="busy"
              @click="refundModalOpen = true"
            >
              {{ localeStore.dict.adminOrders.refundBtn }}
            </button>

            <button
              v-if="!['delivered', 'cancelled'].includes(order.status)"
              type="button"
              class="btn-danger-outline"
              :disabled="busy"
              @click="promptCancelOrder"
            >
              {{ localeStore.dict.adminOrders.cancelBtn }}
            </button>
          </div>
        </section>

        <div class="grid-2">
          <!-- Fulfillment / Address Verification -->
          <section class="card">
            <h2>
              {{
                order.fulfillmentType === 'pickup'
                  ? localeStore.dict.orders.pickupAddressLabel
                  : localeStore.dict.orders.deliveryAddressLabel
              }}
            </h2>

            <template v-if="order.fulfillmentType === 'pickup' && order.pickupBranch">
              <p>
                <strong>{{ localeStore.localize(order.pickupBranch.name) }}</strong>
              </p>
              <p class="sub">{{ localeStore.localize(order.pickupBranch.city) }}</p>
              <p class="sub mono">{{ order.pickupBranch.shortCode }}</p>
            </template>

            <template v-else>
              <div class="form-grid">
                <div class="f-col">
                  <label>{{ localeStore.dict.checkout.shortCodeLabel }}</label>
                  <input v-model="editAddr.shortCode" type="text" class="f-input mono" />
                </div>
                <div class="f-col">
                  <label>{{ localeStore.dict.checkout.cityLabel }}</label>
                  <input v-model="editAddr.city" type="text" class="f-input" />
                </div>
                <div class="f-col">
                  <label>{{ localeStore.dict.checkout.districtLabel }}</label>
                  <input v-model="editAddr.district" type="text" class="f-input" />
                </div>
                <div class="f-col">
                  <label>{{ localeStore.dict.checkout.streetLabel }}</label>
                  <input v-model="editAddr.street" type="text" class="f-input" />
                </div>
                <div class="f-col">
                  <label>{{ localeStore.dict.checkout.buildingNumberLabel }}</label>
                  <input v-model="editAddr.buildingNumber" type="text" class="f-input mono" />
                </div>
                <div class="f-col">
                  <label>{{ localeStore.dict.checkout.postCodeLabel }}</label>
                  <input v-model="editAddr.postCode" type="text" class="f-input mono" />
                </div>
              </div>
              <div class="f-actions">
                <span v-if="!order.deliveryAddress?.needsReview" class="ok-badge">
                  ✓ {{ localeStore.dict.adminOrders.addressVerifiedBadge }}
                </span>
                <button
                  type="button"
                  class="btn-outline"
                  :disabled="busy"
                  @click="handleVerifyAddress"
                >
                  {{ localeStore.dict.adminOrders.verifyAddressBtn }}
                </button>
              </div>
            </template>
          </section>

          <!-- Carrier / OTO Shipment Booking -->
          <section v-if="order.fulfillmentType === 'delivery'" class="card">
            <h2>OTO / Carrier Dispatch</h2>
            <p class="sub">
              Active Carrier Mode:
              <strong class="mono">{{ carrierConfig?.active || order.shipping.provider }}</strong>
            </p>

            <div v-if="order.shipping.trackingNumber" class="ship-meta">
              <p><strong>Carrier:</strong> {{ order.shipping.carrier }}</p>
              <p>
                <strong>Tracking #:</strong>
                <span class="mono">{{ order.shipping.trackingNumber }}</span>
              </p>
              <div class="ship-links">
                <a
                  v-if="order.shipping.trackingUrl"
                  :href="order.shipping.trackingUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-outline"
                >
                  {{ localeStore.dict.orders.openCarrierTrackingBtn }} ↗
                </a>
                <a
                  v-if="order.shipping.labelUrl"
                  :href="order.shipping.labelUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-obsidian"
                >
                  {{ localeStore.dict.adminOrders.printWaybillBtn }}
                </a>
              </div>
            </div>

            <div
              v-if="['confirmed', 'processing', 'delivery_failed'].includes(order.status)"
              class="dispatch-actions"
            >
              <button
                type="button"
                class="btn-obsidian"
                :disabled="busy"
                @click="handleBookOtoShipment"
              >
                {{ localeStore.dict.adminOrders.bookOtoBtn }}
              </button>
              <button
                type="button"
                class="btn-outline"
                @click="showManualDispatch = !showManualDispatch"
              >
                {{ localeStore.dict.adminOrders.manualDispatchBtn }}
              </button>
            </div>

            <form
              v-if="showManualDispatch"
              class="manual-dispatch-form"
              @submit.prevent="handleManualShipment"
            >
              <input
                v-model="manualForm.carrier"
                type="text"
                required
                class="f-input"
                :placeholder="localeStore.dict.adminOrders.manualCarrierLabel"
              />
              <input
                v-model="manualForm.trackingNumber"
                type="text"
                required
                class="f-input mono"
                :placeholder="localeStore.dict.adminOrders.manualTrackingLabel"
              />
              <input
                v-model="manualForm.trackingUrl"
                type="url"
                class="f-input"
                :placeholder="localeStore.dict.adminOrders.manualTrackingUrlLabel"
              />
              <button type="submit" class="btn-obsidian" :disabled="busy">
                {{ localeStore.dict.adminOrders.manualDispatchBtn }}
              </button>
            </form>
          </section>
        </div>

        <!-- Audit Timeline -->
        <section class="card">
          <h2>{{ localeStore.dict.adminOrders.timelineHeading }}</h2>
          <ul class="timeline-list">
            <li v-for="(entry, i) in order.statusHistory" :key="i">
              <strong class="mono">{{ entry.to }}</strong>
              <span class="sub"> • {{ entry.actorType }} {{ entry.actorEmail || '' }}</span>
              <span class="sub mono"> • {{ new Date(entry.createdAt).toLocaleString() }}</span>
              <p v-if="entry.note" class="note-line">{{ entry.note }}</p>
            </li>
          </ul>
        </section>

        <!-- Refund Modal (Managers Only) -->
        <div v-if="refundModalOpen" class="modal-backdrop" @click.self="refundModalOpen = false">
          <div class="modal-card">
            <div class="modal-head">
              <h3>{{ localeStore.dict.adminOrders.refundBtn }}</h3>
              <button type="button" class="close-x" @click="refundModalOpen = false">✕</button>
            </div>
            <form class="modal-body" @submit.prevent="handleSubmitRefund">
              <div v-if="errorMsg" class="alert alert-error">{{ errorMsg }}</div>
              <label class="f-label">{{ localeStore.dict.adminOrders.refundAmountLabel }}</label>
              <input
                v-model.number="refundForm.amount"
                type="number"
                step="0.01"
                min="0.01"
                :max="maxRefundableSar"
                required
                class="f-input mono"
              />

              <label class="f-label">{{ localeStore.dict.adminOrders.refundModeLabel }}</label>
              <select v-model="refundForm.mode" class="f-input">
                <option value="gateway">Moyasar Gateway Refund</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="store_credit">Store Credit</option>
                <option value="cash_at_store">Cash at Store</option>
              </select>

              <label class="f-label">{{ localeStore.dict.adminOrders.refundReasonLabel }}</label>
              <input v-model="refundForm.reason" type="text" required class="f-input" />

              <label class="f-label">{{ localeStore.dict.adminOrders.refundReferenceLabel }}</label>
              <input v-model="refundForm.reference" type="text" class="f-input mono" />

              <label class="check-row">
                <input v-model="refundForm.restock" type="checkbox" />
                <span>{{ localeStore.dict.adminOrders.refundRestockLabel }}</span>
              </label>

              <div class="modal-foot">
                <button type="button" class="btn-outline" @click="refundModalOpen = false">
                  {{ localeStore.dict.adminOrders.confirmCancelBtn }}
                </button>
                <button type="submit" class="btn-obsidian" :disabled="busy">
                  {{ localeStore.dict.adminOrders.confirmProceedBtn }}
                </button>
              </div>
            </form>
          </div>
        </div>

        <AdminConfirmModal
          :open="confirmState.open"
          :title="confirmState.title"
          :message="confirmState.message"
          :danger="confirmState.danger"
          :busy="busy"
          @cancel="confirmState.open = false"
          @confirm="handleConfirmModalProceed"
        />
      </template>
    </div>
  </AdminLayout>
</template>

<style scoped>
.detail-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.top-nav-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.back-btn {
  text-decoration: none;
  color: #0a0a0a;
  font-weight: 600;
}

.card {
  background: #ffffff;
  border: 1px solid #e5e2dc;
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.head-card {
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
}

.head-card h1 {
  margin: 0;
  font-size: 1.4rem;
}

.sub {
  margin: 0.25rem 0 0;
  color: #555555;
  font-size: 0.85rem;
}

.badges-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: 0.6rem;
}

.pill {
  padding: 0.25rem 0.6rem;
  background: #f5f3ef;
  border: 1px solid #e5e2dc;
  font-size: 0.78rem;
  font-weight: 700;
}

.pill.warn {
  background: #fffbeb;
  border-color: #fcd34d;
  color: #92400e;
}

.action-cluster {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.f-col {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.78rem;
  font-weight: 600;
}

.f-input {
  padding: 0.55rem 0.65rem;
  border: 1px solid #e5e2dc;
  border-radius: 0px !important;
  font-size: 0.86rem;
}

.f-actions,
.dispatch-actions,
.ship-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
}

.ok-badge {
  color: #166534;
  font-size: 0.82rem;
  font-weight: 700;
}

.manual-dispatch-form {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding-top: 0.75rem;
  border-top: 1px solid #e5e2dc;
}

.timeline-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.timeline-list li {
  padding-bottom: 0.65rem;
  border-bottom: 1px solid #e5e2dc;
}

.note-line {
  margin: 0.2rem 0 0;
  font-size: 0.82rem;
  color: #444444;
}

.btn-obsidian,
.btn-gold,
.btn-outline,
.btn-danger-outline {
  display: inline-flex;
  padding: 0.55rem 0.9rem;
  border-radius: 0px !important;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.btn-obsidian {
  background: #0a0a0a;
  color: #ffffff;
  border: 1px solid #0a0a0a;
}

.btn-gold {
  background: #c5a059;
  color: #0a0a0a;
  border: 1px solid #c5a059;
}

.btn-outline {
  background: #ffffff;
  color: #0a0a0a;
  border: 1px solid #e5e2dc;
}

.btn-danger-outline {
  background: #ffffff;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.alert {
  padding: 0.75rem 1rem;
  border: 1px solid;
  font-size: 0.86rem;
}

.alert-error {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #991b1b;
}

.alert-warn {
  background: #fffbeb;
  border-color: #fcd34d;
  color: #92400e;
}

.alert-ok {
  background: #f0fdf4;
  border-color: #86efac;
  color: #166534;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 10, 0.55);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-card {
  width: 100%;
  max-width: 460px;
  background: #ffffff;
  border: 1px solid #0a0a0a;
}

.modal-head {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e5e2dc;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-body {
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.f-label {
  font-size: 0.8rem;
  font-weight: 600;
}

.check-row {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.84rem;
}

.modal-foot {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 0.5rem;
}

.close-x {
  background: none;
  border: none;
  cursor: pointer;
}

@media (max-width: 820px) {
  .grid-2,
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
