<!--
  @view AdminOrdersView
  @description Staff orders hub (Stitch Orders & Logistics Hub): status tabs with live counts, fulfillment
  filter, search by order number / customer / email / mobile, paginated order table, and a warning banner
  while the store VAT number needed for tax invoices is missing.
-->

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useHead } from '@unhead/vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import AdminSelect from '@/components/admin/AdminSelect.vue'
import { useAuthStore } from '@/stores/authStore'
import { useCatalogStore } from '@/stores/catalogStore'
import { useLocaleStore } from '@/stores/locale'
import type { AdminOrderList, OrderStatus, OrderSummary } from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const STATUSES: OrderStatus[] = [
  'pending_payment',
  'confirmed',
  'processing',
  'ready_for_pickup',
  'shipped',
  'delivered',
  'cancelled',
]

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const catalogStore = useCatalogStore()
const localeStore = useLocaleStore()
const t = localeStore.t

useHead({
  title: computed(() =>
    localeStore.currentLocale === 'ar'
      ? `${t('adminOrders.title')} | لوحة إدارة كاريزما`
      : `${t('adminOrders.title')} | Karizma ME Admin`,
  ),
})

const fulfillmentOptions = computed(() => [
  { value: '', label: t('adminOrders.allFulfillment') },
  { value: 'delivery', label: t('adminOrders.delivery') },
  { value: 'pickup', label: t('adminOrders.pickup') },
])

function setFulfillment(val: unknown): void {
  if (val === 'delivery' || val === 'pickup' || val === '') {
    fulfillment.value = val
  } else {
    fulfillment.value = ''
  }
}

function onOrderRowClick(order: OrderSummary, event: MouseEvent): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = event.target as HTMLElement | null
  if (target?.closest('a, button, input, select, textarea, label')) return
  void router.push({ name: 'orderAdmin', params: { orderNumber: order.orderNumber } })
}

const initialStatus =
  typeof route.query.status === 'string' && (STATUSES as string[]).includes(route.query.status)
    ? (route.query.status as OrderStatus)
    : ''
const status = ref<OrderStatus | ''>(initialStatus)
const fulfillment = ref<'' | 'delivery' | 'pickup'>('')
const search = ref('')
const page = ref(1)
const data = ref<AdminOrderList | null>(null)
const loading = ref(false)
const error = ref('')
let searchTimer: ReturnType<typeof setTimeout> | null = null

const vatMissing = computed(() => {
  const info = catalogStore.storefrontSettings?.businessInfo
  return catalogStore.storefrontSettings !== null && !info?.vatNumber
})

const totalAll = computed(() =>
  Object.values(data.value?.statusCounts ?? {}).reduce((sum, n) => sum + (n ?? 0), 0),
)

function statusLabel(order: OrderSummary): string {
  if (order.status === 'delivered' && order.fulfillmentType === 'pickup')
    return t('orderStatus.collected')
  return t(`orderStatus.${order.status}`)
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(localeStore.currentLocale === 'ar' ? 'ar-SA' : 'en-GB', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

async function load(): Promise<void> {
  loading.value = true
  error.value = ''
  const params = new URLSearchParams({ page: String(page.value), limit: '20' })
  if (status.value) params.set('status', status.value)
  if (fulfillment.value) params.set('fulfillment', fulfillment.value)
  if (search.value.trim()) params.set('q', search.value.trim())
  try {
    const res = await fetch(`${API_BASE}/api/admin/orders?${params.toString()}`, {
      headers: authStore.getSessionHeaders(),
    })
    if (!res.ok) throw new Error('load failed')
    data.value = (await res.json()) as AdminOrderList
  } catch {
    error.value = t('adminOrders.loadError')
  } finally {
    loading.value = false
  }
}

function setStatus(next: OrderStatus | ''): void {
  status.value = next
  page.value = 1
  void load()
}

watch(fulfillment, () => {
  page.value = 1
  void load()
})

watch(search, () => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    void load()
  }, 350)
})

function goPage(next: number): void {
  page.value = next
  void load()
}

onMounted(() => {
  void load()
})
</script>

<template>
  <AdminLayout :breadcrumbs="[{ label: t('adminOrders.title') }]" active-nav="orders">
    <div class="orders-hub">
      <header class="hub-head">
        <div>
          <h1 class="hub-title">{{ t('adminOrders.title') }}</h1>
          <p class="hub-subtitle">{{ t('adminOrders.subtitle') }}</p>
        </div>
      </header>

      <p v-if="vatMissing" class="warn-banner">
        {{ t('adminOrders.vatMissingBanner') }}
        <RouterLink to="/admin/settings/business" class="inline-link">{{
          t('adminOrders.openSettings')
        }}</RouterLink>
      </p>

      <nav class="status-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="status === ''"
          :class="{ active: status === '' }"
          @click="setStatus('')"
        >
          {{ t('adminOrders.all') }} <span class="count">{{ totalAll }}</span>
        </button>
        <button
          v-for="s in STATUSES"
          :key="s"
          type="button"
          role="tab"
          :aria-selected="status === s"
          :class="{ active: status === s }"
          @click="setStatus(s)"
        >
          {{ t(`orderStatus.${s}`) }} <span class="count">{{ data?.statusCounts[s] ?? 0 }}</span>
        </button>
      </nav>

      <div class="filters">
        <input
          v-model="search"
          type="search"
          class="search"
          :placeholder="t('adminOrders.searchPlaceholder')"
        />
        <AdminSelect
          :model-value="fulfillment"
          :options="fulfillmentOptions"
          size="toolbar"
          :min-menu-width="180"
          :aria-label="t('adminOrders.allFulfillment')"
          @update:model-value="setFulfillment"
        />
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <div class="table-wrap">
        <table class="orders-table">
          <thead>
            <tr>
              <th>{{ t('adminOrders.colOrder') }}</th>
              <th>{{ t('adminOrders.colCustomer') }}</th>
              <th>{{ t('adminOrders.colDate') }}</th>
              <th>{{ t('adminOrders.colFulfillment') }}</th>
              <th>{{ t('adminOrders.colItems') }}</th>
              <th>{{ t('adminOrders.colTotal') }}</th>
              <th>{{ t('adminOrders.colPayment') }}</th>
              <th>{{ t('adminOrders.colStatus') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading && !data">
              <td colspan="8" class="empty">{{ t('orderCopy.loading') }}</td>
            </tr>
            <tr v-else-if="data && data.orders.length === 0">
              <td colspan="8" class="empty">{{ t('adminOrders.empty') }}</td>
            </tr>
            <tr
              v-for="order in data?.orders ?? []"
              :key="order.orderNumber"
              class="clickable-row"
              @click="onOrderRowClick(order, $event)"
            >
              <td>
                <RouterLink
                  :to="{ name: 'orderAdmin', params: { orderNumber: order.orderNumber } }"
                  class="order-link mono"
                >
                  {{ order.orderNumber }}
                </RouterLink>
              </td>
              <td>{{ order.customerName }}</td>
              <td class="nowrap">{{ formatDate(order.createdAt) }}</td>
              <td>
                {{
                  order.fulfillmentType === 'pickup'
                    ? t('adminOrders.pickup')
                    : t('adminOrders.delivery')
                }}
              </td>
              <td class="mono">{{ order.itemCount }}</td>
              <td class="mono nowrap">{{ order.total.toFixed(2) }} ⃁</td>
              <td>
                <span class="pay-chip" :class="`pay-${order.paymentStatus}`">{{
                  t(`paymentStatus.${order.paymentStatus}`)
                }}</span>
                <span class="sub">{{ t(`paymentMethod.${order.paymentMethod}`) }}</span>
              </td>
              <td>
                <span class="status-chip" :class="`status-${order.status}`">{{
                  statusLabel(order)
                }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="data && data.pages > 1" class="pager">
        <button type="button" class="pager-btn" :disabled="page <= 1" @click="goPage(page - 1)">
          {{ t('adminOrders.prev') }}
        </button>
        <span>{{
          t('adminOrders.pageOf')
            .replace('{page}', String(data.page))
            .replace('{pages}', String(data.pages))
        }}</span>
        <button
          type="button"
          class="pager-btn"
          :disabled="page >= data.pages"
          @click="goPage(page + 1)"
        >
          {{ t('adminOrders.next') }}
        </button>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.orders-hub {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.hub-title {
  font-family: var(--kz-font-serif);
  font-size: 1.8rem;
}

.hub-subtitle {
  color: var(--kz-text-secondary);
  font-size: 0.9rem;
}

.warn-banner {
  padding: 0.85rem 1rem;
  background: #fff8e1;
  border: 1px solid #f0d58c;
  font-size: 0.88rem;
}

.inline-link {
  font-weight: 700;
  margin-inline-start: 0.35rem;
}

.status-tabs {
  display: flex;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--kz-border);
}

.status-tabs button {
  padding: 0.7rem 1rem;
  font-size: 0.85rem;
  color: var(--kz-text-secondary);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}

.status-tabs button.active {
  color: var(--kz-text-primary);
  font-weight: 700;
  border-bottom-color: var(--kz-obsidian);
}

.count {
  display: inline-block;
  min-width: 22px;
  padding: 0 0.35rem;
  margin-inline-start: 0.35rem;
  background: var(--kz-surface-stone);
  font-size: 0.75rem;
  text-align: center;
}

.filters {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.search {
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-white);
  font-size: 0.88rem;
  flex: 1 1 320px;
}

.clickable-row {
  cursor: pointer;
  transition: background-color 0.14s ease;
}

.clickable-row:hover {
  background: var(--kz-surface-stone, #f5f2ed);
}

.error {
  color: #c62828;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-white);
}

.orders-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.86rem;
}

.orders-table th,
.orders-table td {
  padding: 0.75rem 0.9rem;
  text-align: start;
  border-bottom: 1px solid var(--kz-border);
}

.orders-table th {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--kz-text-muted);
  background: var(--kz-surface-container-low);
}

.empty {
  text-align: center;
  color: var(--kz-text-muted);
  padding: 2rem;
}

.order-link {
  font-weight: 700;
  text-decoration: underline;
  white-space: nowrap;
}

.mono {
  font-family: var(--kz-font-mono);
}

.nowrap {
  white-space: nowrap;
}

.sub {
  display: block;
  font-size: 0.72rem;
  color: var(--kz-text-muted);
}

.status-chip,
.pay-chip {
  display: inline-block;
  padding: 0.2rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid var(--kz-border);
  white-space: nowrap;
}

.status-confirmed,
.status-processing {
  border-color: var(--kz-gold);
}

.status-shipped,
.status-ready_for_pickup {
  background: var(--kz-surface-stone);
  border-color: var(--kz-obsidian);
}

.status-delivered,
.pay-paid {
  color: #2e7d32;
  border-color: #2e7d32;
}

.status-cancelled,
.pay-failed,
.pay-refunded {
  color: #c62828;
  border-color: #c62828;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  font-size: 0.85rem;
}

.pager-btn {
  padding: 0.5rem 0.9rem;
  border: 1px solid var(--kz-obsidian);
}

.pager-btn:disabled {
  opacity: 0.4;
}
</style>
