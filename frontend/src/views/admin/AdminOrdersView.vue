<!--
  @view AdminOrdersView
  @description Staff & Manager Orders & Fulfillment Queue (/admin/orders):
  filter tabs by OrderStatus + Needs Attention queue, order/email/phone search, and tabular triage.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/localeStore'
import type { OrderRecord, OrderStatus } from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const authStore = useAuthStore()
const localeStore = useLocaleStore()

useHead({
  title: computed(() =>
    localeStore.currentLocale === 'ar'
      ? 'إدارة الطلبات والشحن | لوحة إدارة كاريزما'
      : 'Orders & Fulfillment | Karizma ME Admin',
  ),
})

const orders = ref<OrderRecord[]>([])
const loading = ref(true)
const errorMsg = ref('')
const activeFilter = ref<'all' | 'needs_attention' | OrderStatus>('all')
const searchQuery = ref('')
const attentionCount = ref(0)
const totalCount = ref(0)

const STATUS_TABS: ReadonlyArray<{
  key: 'all' | 'needs_attention' | OrderStatus
  labelKey: string
}> = [
  { key: 'all', labelKey: 'tabAll' },
  { key: 'needs_attention', labelKey: 'tabNeedsAttention' },
  { key: 'confirmed', labelKey: 'confirmed' },
  { key: 'processing', labelKey: 'processing' },
  { key: 'ready_for_pickup', labelKey: 'ready_for_pickup' },
  { key: 'shipped', labelKey: 'shipped' },
  { key: 'delivery_failed', labelKey: 'delivery_failed' },
  { key: 'delivered', labelKey: 'delivered' },
  { key: 'cancelled', labelKey: 'cancelled' },
]

function statusLabel(st: OrderStatus): string {
  const m: Record<OrderStatus, string> = {
    pending_payment: localeStore.dict.orders.statusPendingPayment,
    confirmed: localeStore.dict.orders.statusConfirmed,
    processing: localeStore.dict.orders.statusProcessing,
    ready_for_pickup: localeStore.dict.orders.statusReadyForPickup,
    shipped: localeStore.dict.orders.statusShipped,
    delivery_failed: localeStore.dict.orders.statusDeliveryFailed,
    delivered: localeStore.dict.orders.statusDelivered,
    cancelled: localeStore.dict.orders.statusCancelled,
  }
  return m[st] || st
}

function tabLabel(key: 'all' | 'needs_attention' | OrderStatus): string {
  if (key === 'all') return localeStore.dict.adminOrders.tabAll
  if (key === 'needs_attention') return localeStore.dict.adminOrders.tabNeedsAttention
  return statusLabel(key)
}

async function fetchOrders() {
  loading.value = true
  errorMsg.value = ''
  try {
    const qs = new URLSearchParams()
    if (activeFilter.value === 'needs_attention') {
      qs.set('needsAttention', 'true')
    } else if (activeFilter.value !== 'all') {
      qs.set('status', activeFilter.value)
    }
    if (searchQuery.value.trim()) {
      qs.set('search', searchQuery.value.trim())
    }
    const res = await fetch(`${API_BASE}/api/admin/orders?${qs.toString()}`, {
      headers: { Authorization: `Bearer ${authStore.token}` },
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Failed to load orders')
    }
    orders.value = (data.orders || []) as OrderRecord[]
    attentionCount.value = Number(data.attentionCount || 0)
    totalCount.value = Number(data.total || 0)
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to fetch orders'
  } finally {
    loading.value = false
  }
}

function selectTab(key: 'all' | 'needs_attention' | OrderStatus) {
  activeFilter.value = key
  fetchOrders()
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[{ label: localeStore.dict.adminOrders.pageTitle }]"
    active-nav="orders"
  >
    <div class="orders-admin-page">
      <div class="page-head">
        <div>
          <h1 class="page-title">{{ localeStore.dict.adminOrders.pageTitle }}</h1>
          <p class="page-sub">{{ localeStore.dict.adminOrders.pageSubtitle }}</p>
        </div>
        <form class="search-form" @submit.prevent="fetchOrders">
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            :placeholder="localeStore.dict.adminOrders.searchPlaceholder"
          />
          <button type="submit" class="btn-obsidian">🔍</button>
        </form>
      </div>

      <!-- Filter Tabs -->
      <div class="tabs-bar">
        <button
          v-for="tab in STATUS_TABS"
          :key="tab.key"
          type="button"
          class="tab-btn"
          :class="{ active: activeFilter === tab.key }"
          @click="selectTab(tab.key)"
        >
          <span>{{ tabLabel(tab.key) }}</span>
          <span
            v-if="tab.key === 'needs_attention' && attentionCount > 0"
            class="attention-badge mono"
          >
            {{ attentionCount }}
          </span>
        </button>
      </div>

      <div v-if="errorMsg" class="alert-error">{{ errorMsg }}</div>
      <div v-if="loading" class="state-box">...</div>
      <div v-else-if="orders.length === 0" class="state-box">
        {{ localeStore.dict.adminOrders.noOrdersMatch }}
      </div>

      <div v-else class="table-card">
        <div class="table-scroll">
          <table class="orders-table">
            <thead>
              <tr>
                <th>{{ localeStore.dict.adminOrders.colOrder }}</th>
                <th>{{ localeStore.dict.adminOrders.colCustomer }}</th>
                <th>{{ localeStore.dict.adminOrders.colFulfillment }}</th>
                <th>{{ localeStore.dict.adminOrders.colPayment }}</th>
                <th>{{ localeStore.dict.adminOrders.colStatus }}</th>
                <th>{{ localeStore.dict.adminOrders.colTotal }}</th>
                <th>{{ localeStore.dict.adminOrders.colActions }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in orders" :key="order._id">
                <td>
                  <strong class="mono">{{ order.orderNumber }}</strong>
                  <div class="sub-txt mono">
                    {{ new Date(order.createdAt).toLocaleDateString() }}
                  </div>
                  <span v-if="order.needsReview" class="flag-badge">
                    ⚠ {{ order.reviewReason || 'Review' }}
                  </span>
                </td>
                <td>
                  <strong>{{ order.customer.name }}</strong>
                  <div class="sub-txt">{{ order.customer.email }}</div>
                  <div class="sub-txt mono">{{ order.customer.phone }}</div>
                </td>
                <td>
                  <span>
                    {{
                      order.fulfillmentType === 'pickup'
                        ? localeStore.dict.orders.fulfillmentPickupLabel
                        : localeStore.dict.orders.fulfillmentDeliveryLabel
                    }}
                  </span>
                  <div
                    v-if="order.fulfillmentType === 'pickup' && order.pickupBranch"
                    class="sub-txt"
                  >
                    {{ localeStore.localize(order.pickupBranch.name) }}
                  </div>
                  <div v-else-if="order.deliveryAddress" class="sub-txt">
                    {{
                      [order.deliveryAddress.city, order.deliveryAddress.shortCode]
                        .filter(Boolean)
                        .join(' • ')
                    }}
                  </div>
                </td>
                <td>
                  <span class="mono uppercase">{{ order.payment.method }}</span>
                  <div class="sub-txt mono">{{ order.payment.status }}</div>
                </td>
                <td>
                  <span class="st-pill" :class="`st-${order.status}`">
                    {{ statusLabel(order.status) }}
                  </span>
                </td>
                <td class="mono">
                  <strong>{{ order.pricing.total.toFixed(2) }} ⃁</strong>
                </td>
                <td>
                  <RouterLink :to="`/admin/orders/${order.orderNumber}`" class="btn-outline">
                    {{ localeStore.dict.orders.viewOrderBtn }}
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.orders-admin-page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 1rem;
}

.page-title {
  margin: 0;
  font-size: 1.45rem;
}

.page-sub {
  margin: 0.2rem 0 0;
  font-size: 0.88rem;
  color: #555555;
}

.search-form {
  display: flex;
  gap: 0.4rem;
}

.search-input {
  min-width: 250px;
  padding: 0.55rem 0.75rem;
  border: 1px solid #e5e2dc;
  border-radius: 0px !important;
  background: #ffffff;
}

.btn-obsidian {
  padding: 0.55rem 0.9rem;
  background: #0a0a0a;
  color: #ffffff;
  border: 1px solid #0a0a0a;
  border-radius: 0px !important;
  cursor: pointer;
}

.tabs-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  border-bottom: 1px solid #e5e2dc;
  padding-bottom: 0.75rem;
}

.tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.85rem;
  background: #ffffff;
  border: 1px solid #e5e2dc;
  border-radius: 0px !important;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.tab-btn.active {
  background: #0a0a0a;
  color: #ffffff;
  border-color: #0a0a0a;
}

.attention-badge {
  padding: 0.1rem 0.4rem;
  background: #b91c1c;
  color: #ffffff;
  font-size: 0.74rem;
}

.table-card,
.state-box {
  background: #ffffff;
  border: 1px solid #e5e2dc;
}

.state-box {
  padding: 2.5rem;
  text-align: center;
  color: #555555;
}

.table-scroll {
  overflow-x: auto;
}

.orders-table {
  width: 100%;
  border-collapse: collapse;
}

.orders-table th,
.orders-table td {
  padding: 0.85rem;
  border-bottom: 1px solid #e5e2dc;
  text-align: start;
  font-size: 0.85rem;
  vertical-align: top;
}

.orders-table th {
  background: #f5f3ef;
  font-size: 0.76rem;
  text-transform: uppercase;
  color: #555555;
}

.sub-txt {
  font-size: 0.76rem;
  color: #666666;
  margin-top: 0.15rem;
}

.flag-badge {
  display: inline-block;
  margin-top: 0.35rem;
  padding: 0.15rem 0.45rem;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  color: #92400e;
  font-size: 0.72rem;
}

.st-pill {
  display: inline-block;
  padding: 0.25rem 0.6rem;
  border: 1px solid #e5e2dc;
  background: #f5f3ef;
  font-size: 0.76rem;
  font-weight: 700;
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

.btn-outline {
  display: inline-block;
  padding: 0.4rem 0.75rem;
  border: 1px solid #0a0a0a;
  color: #0a0a0a;
  text-decoration: none;
  font-size: 0.78rem;
  font-weight: 600;
}

.alert-error {
  padding: 0.75rem;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
}

.uppercase {
  text-transform: uppercase;
}
</style>
