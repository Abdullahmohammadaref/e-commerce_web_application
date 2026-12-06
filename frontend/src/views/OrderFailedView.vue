<!--
  @view OrderFailedView
  @description Payment recovery view showing decline reason, reservation expiry countdown, and clean
  retry flow (Moyasar or Mock) preserving the pending order stock reservation without duplicating orders.
-->

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import MockPaymentPanel from '@/components/checkout/MockPaymentPanel.vue'
import MoyasarPaymentForm from '@/components/checkout/MoyasarPaymentForm.vue'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderRecord, PaymentMethod } from '@/types/order'

const route = useRoute()
const router = useRouter()
const localeStore = useLocaleStore()
const checkoutStore = useCheckoutStore()

const order = ref<OrderRecord | null>(null)
const retryActive = ref(false)
const selectedMethod = ref<PaymentMethod>('card')
const retryError = ref('')
const nowMs = ref(Date.now())
let ticker: ReturnType<typeof setInterval> | null = null

const orderNumber = computed(() =>
  String(route.query.order || checkoutStore.activeOrderNumber || '')
    .trim()
    .toUpperCase(),
)

const failureReason = computed(() => String(route.query.reason || '').trim())

const secondsLeft = computed(() => {
  const exp = order.value?.reservationExpiresAt
  if (!exp) return route.query.canRetry === '1' ? 600 : 0
  return Math.max(0, Math.floor((new Date(exp).getTime() - nowMs.value) / 1000))
})

const canRetry = computed(() => order.value?.status === 'pending_payment' && secondsLeft.value > 0)

const formattedCountdown = computed(() => {
  const mins = Math.floor(secondsLeft.value / 60)
  const secs = secondsLeft.value % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
})

async function startRetry() {
  if (!order.value) return
  retryError.value = ''
  try {
    const res = await checkoutStore.retryPayment(order.value.orderNumber, selectedMethod.value)
    order.value = res.order
    retryActive.value = true
  } catch (err) {
    retryError.value = err instanceof Error ? err.message : 'Unable to start payment retry'
  }
}

function handlePaymentCompleted(transactionId: string, status: string) {
  if (!order.value) return
  router.push({
    path: '/checkout/callback',
    query: { order: order.value.orderNumber, id: transactionId, status },
  })
}

onMounted(async () => {
  ticker = setInterval(() => {
    nowMs.value = Date.now()
  }, 1000)

  try {
    await checkoutStore.fetchPaymentConfig()
    if (orderNumber.value) {
      const data = await checkoutStore.fetchOrderDetail(orderNumber.value)
      order.value = data.order
    }
  } catch (err) {
    retryError.value = err instanceof Error ? err.message : 'Unable to load order'
  }
})

onUnmounted(() => {
  if (ticker) clearInterval(ticker)
})
</script>

<template>
  <div class="failed-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="failed-container">
      <div class="alert-card">
        <span class="fail-badge">!</span>
        <h1>{{ localeStore.dict.orders.failedHeading }}</h1>
        <p v-if="orderNumber" class="order-ref mono">
          {{ localeStore.dict.orders.orderNumberLabel }}: {{ orderNumber }}
        </p>

        <p v-if="failureReason" class="reason-box">
          <strong>{{ localeStore.dict.orders.failedReasonLabel }}</strong> {{ failureReason }}
        </p>

        <p v-if="canRetry" class="timer-box">
          {{ localeStore.dict.orders.reservationExpiresLabel }}
          <strong class="mono">{{ formattedCountdown }}</strong>
        </p>
        <p v-else class="expired-box">
          {{ localeStore.dict.orders.reservationExpiredNotice }}
        </p>

        <p v-if="retryError" class="reason-box">{{ retryError }}</p>

        <!-- Retry Widget Area -->
        <div v-if="canRetry && !retryActive" class="retry-controls">
          <div v-if="checkoutStore.paymentConfig?.onlinePaymentsAvailable" class="method-switch">
            <span>{{ localeStore.dict.orders.switchMethodLabel }}</span>
            <select v-model="selectedMethod" class="method-select">
              <option v-if="checkoutStore.paymentConfig.methods.card" value="card">
                {{ localeStore.dict.checkout.methodCard }}
              </option>
              <option v-if="checkoutStore.paymentConfig.methods.stcpay" value="stcpay">
                {{ localeStore.dict.checkout.methodStcPay }}
              </option>
            </select>
          </div>

          <button type="button" class="btn-retry" @click="startRetry">
            {{ localeStore.dict.orders.retryPaymentBtn }}
          </button>
        </div>

        <div v-else-if="retryActive && order" class="retry-widget">
          <MockPaymentPanel
            v-if="checkoutStore.paymentConfig?.provider === 'mock'"
            :order-number="order.orderNumber"
            :amount-sar="order.pricing.total"
            @simulate-paid="(tx) => handlePaymentCompleted(tx, 'paid')"
            @simulate-failed="(tx) => handlePaymentCompleted(tx, 'failed')"
          />

          <MoyasarPaymentForm
            v-else-if="checkoutStore.paymentConfig"
            :order-number="order.orderNumber"
            :order-id="order._id"
            :amount-halalas="order.pricing.totalHalalas"
            :payment-method="selectedMethod"
            :payment-config="checkoutStore.paymentConfig"
            @payment-completed="handlePaymentCompleted"
            @payment-error="(msg) => (retryError = msg)"
          />
        </div>

        <div class="bottom-links">
          <RouterLink to="/cart" class="btn-outline">
            {{ localeStore.dict.checkout.returnToCart }}
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.failed-page {
  min-height: 80vh;
  background: var(--kz-canvas-bg, #faf9f6);
  padding: 2.5rem 1.25rem;
}

.failed-container {
  max-width: 640px;
  margin: 0 auto;
}

.alert-card {
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.fail-badge {
  width: 40px;
  height: 40px;
  background: #991b1b;
  color: #ffffff;
  font-size: 1.25rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.alert-card h1 {
  margin: 0;
  font-size: 1.35rem;
}

.order-ref {
  margin: 0;
  font-size: 0.9rem;
}

.reason-box {
  margin: 0;
  padding: 0.75rem;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  font-size: 0.86rem;
}

.timer-box {
  margin: 0;
  padding: 0.75rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.88rem;
}

.expired-box {
  margin: 0;
  padding: 0.75rem;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  color: #92400e;
  font-size: 0.86rem;
}

.retry-controls {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.method-switch {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.84rem;
}

.method-select {
  padding: 0.65rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
}

.btn-retry {
  padding: 0.9rem 1.25rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: #ffffff;
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  font-weight: 700;
  cursor: pointer;
}

.btn-outline {
  display: inline-block;
  padding: 0.75rem 1.15rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  color: var(--kz-obsidian, #0a0a0a);
  text-decoration: none;
  font-size: 0.86rem;
  font-weight: 600;
}
</style>
