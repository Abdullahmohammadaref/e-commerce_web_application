<!--
  @view PurchasesView
  @description Authenticated customer purchase history view (/purchases) powered by
  GET /api/orders/mine with SAR pricing, status badges, order detail links, and ZATCA invoice links.
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderRecord, OrderStatus } from '@/types/order'

const localeStore = useLocaleStore()
const checkoutStore = useCheckoutStore()

const orders = ref<OrderRecord[]>([])
const loading = ref(true)
const errorMsg = ref('')

function formatStatus(status: OrderStatus): string {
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
  <section class="purchases-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="wrap">
      <header class="head-bar">
        <div>
          <h1>{{ localeStore.dict.orders.myOrdersHeading }}</h1>
          <p>{{ localeStore.dict.orders.myOrdersSubtitle }}</p>
        </div>
        <RouterLink to="/catalog" class="btn-outline">
          {{ localeStore.dict.cart.continueShopping }}
        </RouterLink>
      </header>

      <div v-if="loading" class="card-box">...</div>
      <div v-else-if="errorMsg" class="card-box err-txt">{{ errorMsg }}</div>

      <div v-else-if="orders.length === 0" class="card-box empty-state">
        <h2>{{ localeStore.dict.orders.noOrdersTitle }}</h2>
        <p>{{ localeStore.dict.orders.noOrdersDesc }}</p>
        <RouterLink to="/catalog" class="btn-obsidian">
          {{ localeStore.dict.cart.exploreCatalogue }}
        </RouterLink>
      </div>

      <div v-else class="orders-list">
        <article v-for="order in orders" :key="order._id" class="order-card">
          <div class="order-top">
            <div>
              <strong class="order-num mono">{{ order.orderNumber }}</strong>
              <span class="order-date mono">
                {{
                  new Date(order.createdAt).toLocaleDateString(
                    localeStore.currentLocale === 'ar' ? 'ar-SA' : 'en-US',
                  )
                }}
              </span>
            </div>
            <span class="status-tag">{{ formatStatus(order.status) }}</span>
          </div>

          <div class="order-mid">
            <span>
              {{ order.items.length }} {{ localeStore.dict.cart.itemsCount }} •
              {{
                order.fulfillmentType === 'pickup'
                  ? localeStore.dict.orders.fulfillmentPickupLabel
                  : localeStore.dict.orders.fulfillmentDeliveryLabel
              }}
            </span>
            <strong class="mono total-sar">{{ order.pricing.total.toFixed(2) }} ⃁</strong>
          </div>

          <div class="order-actions">
            <RouterLink :to="`/orders/${order.orderNumber}`" class="btn-obsidian">
              {{ localeStore.dict.orders.viewOrderBtn }}
            </RouterLink>
            <RouterLink :to="`/orders/${order.orderNumber}/invoice`" class="btn-outline">
              {{ localeStore.dict.orders.viewInvoiceBtn }}
            </RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.purchases-page {
  min-height: 75vh;
  background: var(--kz-canvas-bg, #faf9f6);
  padding: 2.5rem 1.25rem;
}

.wrap {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.head-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.head-bar h1 {
  margin: 0;
  font-size: 1.5rem;
}

.head-bar p {
  margin: 0.25rem 0 0;
  color: var(--kz-text-secondary, #555555);
  font-size: 0.9rem;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.order-card,
.card-box {
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  padding: 1.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.empty-state {
  align-items: center;
  text-align: center;
  padding: 3rem 1.5rem;
}

.order-top,
.order-mid {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.order-num {
  font-size: 1.05rem;
  margin-inline-end: 0.75rem;
}

.order-date {
  font-size: 0.82rem;
  color: var(--kz-text-muted, #777777);
}

.status-tag {
  padding: 0.25rem 0.65rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.8rem;
  font-weight: 700;
}

.total-sar {
  font-size: 1.1rem;
}

.order-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.btn-obsidian,
.btn-outline {
  display: inline-flex;
  padding: 0.65rem 1.05rem;
  border-radius: 0px !important;
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}

.btn-obsidian {
  background: #0a0a0a;
  color: #ffffff;
  border: 1px solid #0a0a0a;
}

.btn-outline {
  background: #ffffff;
  color: #0a0a0a;
  border: 1px solid var(--kz-border, #e5e2dc);
}

.err-txt {
  color: #991b1b;
}
</style>
