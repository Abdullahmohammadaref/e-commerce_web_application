<!--
  @view OrdersView
  @description Customer Orders Hub (/account/orders) replacing PurchasesView.vue.
  Shows status filter tabs, product thumbnails, frozen VAT-inclusive totals, tracking links, and invoice shortcuts.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderRecord, OrderStatus } from '@/types/order'

const checkoutStore = useCheckoutStore()
const localeStore = useLocaleStore()

const orders = ref<OrderRecord[]>([])
const loading = ref(true)
const errorMsg = ref('')
const activeTab = ref<'all' | OrderStatus>('all')

const tabs = computed<Array<{ id: 'all' | OrderStatus; label: string }>>(() => [
  { id: 'all', label: localeStore.isRtl ? 'الكل' : 'All' },
  { id: 'confirmed', label: localeStore.dict.orders.statusConfirmed },
  { id: 'processing', label: localeStore.dict.orders.statusProcessing },
  { id: 'shipped', label: localeStore.dict.orders.statusShipped },
  { id: 'delivery_failed', label: localeStore.dict.orders.statusDeliveryFailed },
  { id: 'delivered', label: localeStore.dict.orders.statusDelivered },
  { id: 'cancelled', label: localeStore.dict.orders.statusCancelled },
])

const filteredOrders = computed(() => {
  if (activeTab.value === 'all') return orders.value
  return orders.value.filter((o) => o.status === activeTab.value)
})

function statusLabel(st: OrderStatus): string {
  const found = tabs.value.find((t) => t.id === st)
  return found ? found.label : st
}

onMounted(async () => {
  loading.value = true
  try {
    orders.value = await checkoutStore.fetchMyOrders()
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to load orders'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="orders-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <header class="page-head">
      <div>
        <h1>{{ localeStore.isRtl ? 'طلباتي' : 'My Orders' }}</h1>
        <p class="sub">
          {{
            localeStore.isRtl
              ? 'تتبع طلباتك، الفواتير الضريبية، وطلبات الاسترجاع والضمان'
              : 'Track your orders, tax invoices, and return or warranty requests'
          }}
        </p>
      </div>
      <RouterLink to="/account/profile" class="btn-outline">
        {{ localeStore.isRtl ? 'حسابي والعناوين' : 'Profile & Addresses' }}
      </RouterLink>
    </header>

    <div class="tabs-row">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="tab-btn"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <div v-if="errorMsg" class="err-box">{{ errorMsg }}</div>
    <div v-else-if="loading" class="empty-card">...</div>

    <div v-else-if="filteredOrders.length === 0" class="empty-card">
      <p>
        {{
          localeStore.isRtl
            ? 'لا توجد طلبات في هذا القسم حالياً.'
            : 'No orders found in this view yet.'
        }}
      </p>
      <RouterLink to="/catalogue" class="btn-solid">
        {{ localeStore.isRtl ? 'تصفح المنتجات' : 'Browse Lighting' }}
      </RouterLink>
    </div>

    <div v-else class="order-list">
      <article v-for="ord in filteredOrders" :key="ord.orderNumber" class="order-card">
        <div class="ord-top">
          <div>
            <strong class="mono ord-num">{{ ord.orderNumber }}</strong>
            <span class="ord-date">{{ new Date(ord.createdAt).toLocaleDateString() }}</span>
          </div>
          <span class="status-pill">{{ statusLabel(ord.status) }}</span>
        </div>

        <div class="ord-items">
          <div v-for="item in ord.items.slice(0, 3)" :key="item.variantSku" class="thumb-item">
            <img v-if="item.image" :src="item.image" :alt="item.name.en" class="thumb" />
            <div v-else class="thumb placeholder"></div>
            <div>
              <div class="item-name">{{ localeStore.isRtl ? item.name.ar : item.name.en }}</div>
              <div class="item-meta mono">{{ item.variantSku }} × {{ item.quantity }}</div>
            </div>
          </div>
        </div>

        <div class="ord-foot">
          <div class="ord-total">
            <span>{{ localeStore.isRtl ? 'الإجمالي شامل الضريبة:' : 'Total (VAT Incl.):' }}</span>
            <strong class="mono">{{ ord.pricing.total.toFixed(2) }} SAR</strong>
          </div>
          <div class="ord-actions">
            <a
              v-if="ord.shipping?.trackingUrl"
              :href="ord.shipping.trackingUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-outline"
            >
              {{ localeStore.isRtl ? 'تتبع الشحنة ↗' : 'Track Shipment ↗' }}
            </a>
            <RouterLink :to="`/orders/${ord.orderNumber}/invoice`" class="btn-outline">
              {{ localeStore.dict.orders.viewInvoiceBtn }}
            </RouterLink>
            <RouterLink
              v-if="ord.status === 'delivered'"
              :to="`/account/orders/${ord.orderNumber}/return`"
              class="btn-outline"
            >
              {{ localeStore.isRtl ? 'استرجاع / ضمان' : 'Return / Warranty' }}
            </RouterLink>
            <RouterLink :to="`/orders/${ord.orderNumber}`" class="btn-solid">
              {{ localeStore.isRtl ? 'التفاصيل' : 'View Details' }}
            </RouterLink>
          </div>
        </div>
      </article>
    </div>
  </main>
</template>

<style scoped>
.orders-page {
  max-width: 1120px;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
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
  border-bottom: 1px solid #e5e2dc;
  padding-bottom: 1rem;
}

.page-head h1 {
  margin: 0;
  font-size: 1.6rem;
}

.sub {
  margin: 0.3rem 0 0;
  color: #5c554e;
  font-size: 0.9rem;
}

.tabs-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.tab-btn {
  padding: 0.5rem 0.9rem;
  border: 1px solid #d4cfc7;
  background: #ffffff;
  color: #0a0a0a;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.tab-btn.active {
  background: #0a0a0a;
  color: #ffffff;
  border-color: #0a0a0a;
}

.err-box {
  padding: 0.9rem;
  border: 1px solid #b91c1c;
  background: #fef2f2;
  color: #991b1b;
}

.empty-card {
  border: 1px solid #e5e2dc;
  background: #fcfbf9;
  padding: 2.5rem 1rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.order-card {
  border: 1px solid #e5e2dc;
  background: #ffffff;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.ord-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f0ede7;
  padding-bottom: 0.75rem;
}

.ord-num {
  font-size: 1rem;
  margin-inline-end: 0.75rem;
}

.ord-date {
  font-size: 0.82rem;
  color: #5c554e;
}

.status-pill {
  padding: 0.2rem 0.65rem;
  border: 1px solid #0a0a0a;
  font-size: 0.78rem;
  font-weight: 700;
  background: #f5f3ef;
}

.ord-items {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.thumb-item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.thumb {
  width: 52px;
  height: 52px;
  object-fit: cover;
  border: 1px solid #e5e2dc;
  background: #f5f3ef;
}

.item-name {
  font-size: 0.88rem;
  font-weight: 600;
}

.item-meta {
  font-size: 0.78rem;
  color: #5c554e;
}

.ord-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  border-top: 1px solid #f0ede7;
  padding-top: 0.85rem;
}

.ord-total {
  display: flex;
  gap: 0.4rem;
  font-size: 0.92rem;
}

.ord-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.btn-outline {
  display: inline-block;
  padding: 0.5rem 0.9rem;
  border: 1px solid #0a0a0a;
  background: #ffffff;
  color: #0a0a0a;
  text-decoration: none;
  font-size: 0.84rem;
  font-weight: 600;
}

.btn-solid {
  display: inline-block;
  padding: 0.5rem 0.95rem;
  border: 1px solid #0a0a0a;
  background: #0a0a0a;
  color: #ffffff;
  text-decoration: none;
  font-size: 0.84rem;
  font-weight: 600;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
</style>
