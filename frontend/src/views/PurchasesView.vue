<!--
  @view PurchasesView
  @description Temporary "My orders" list for logged-in customers (GET /api/orders/mine) linking to each
  order's tracking page. Replaced by OrdersView.vue in Phase 06.
-->

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderSummary } from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const authStore = useAuthStore()
const localeStore = useLocaleStore()
const t = localeStore.t

const orders = ref<OrderSummary[]>([])
const loading = ref(true)

function statusLabel(order: OrderSummary): string {
  if (order.status === 'delivered' && order.fulfillmentType === 'pickup')
    return t('orderStatus.collected')
  return t(`orderStatus.${order.status}`)
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(localeStore.currentLocale === 'ar' ? 'ar-SA' : 'en-GB', {
    dateStyle: 'medium',
  })
}

onMounted(async () => {
  try {
    const response = await fetch(`${API_BASE}/api/orders/mine`, {
      headers: authStore.getSessionHeaders(),
    })
    if (response.ok) {
      const data = (await response.json()) as { orders: OrderSummary[] }
      orders.value = data.orders
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="orders-page">
    <h1 class="title">{{ t('orderCopy.myOrdersTitle') }}</h1>
    <p v-if="loading" class="muted">{{ t('orderCopy.loading') }}</p>
    <p v-else-if="orders.length === 0" class="muted">{{ t('orderCopy.myOrdersEmpty') }}</p>
    <ul v-else class="order-list">
      <li v-for="order in orders" :key="order.orderNumber" class="order-row">
        <div>
          <p class="order-number mono">{{ order.orderNumber }}</p>
          <p class="muted">
            {{ formatDate(order.createdAt) }} · {{ order.itemCount }} {{ t('checkout.items') }}
          </p>
        </div>
        <span class="status">{{ statusLabel(order) }}</span>
        <span class="mono total">{{ order.total.toFixed(2) }} ⃁</span>
        <RouterLink
          :to="{ name: 'account-order', params: { orderNumber: order.orderNumber } }"
          class="view-link"
        >
          {{ t('orderCopy.viewOrder') }}
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.orders-page {
  max-width: 960px;
  margin: 0 auto;
  padding: 2.5rem clamp(1rem, 3vw, 2rem) 4rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.title {
  font-family: var(--kz-font-serif);
  font-size: 1.8rem;
}

.muted {
  color: var(--kz-text-secondary);
  font-size: 0.85rem;
}

.mono {
  font-family: var(--kz-font-mono);
}

.order-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-white);
}

.order-row {
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  align-items: center;
  gap: 1.25rem;
  padding: 1rem 1.25rem;
}

.order-row + .order-row {
  border-top: 1px solid var(--kz-border);
}

.order-number {
  font-weight: 700;
}

.status {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 0.3rem 0.6rem;
  border: 1px solid var(--kz-border);
}

.total {
  font-weight: 600;
}

.view-link {
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: underline;
}

@media (max-width: 640px) {
  .order-row {
    grid-template-columns: 1fr auto;
  }
}
</style>
