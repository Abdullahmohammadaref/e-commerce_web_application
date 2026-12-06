<!--
  @view CheckoutCallbackView
  @description Handles synchronous verification of Moyasar 3DS / redirect callbacks or mock gateway
  returns, polling/verifying transaction status with the backend before routing to success or failure.
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'

const route = useRoute()
const router = useRouter()
const localeStore = useLocaleStore()
const cartStore = useCartStore()
const checkoutStore = useCheckoutStore()

const errorMsg = ref('')

onMounted(async () => {
  const orderNumber = String(route.query.order || checkoutStore.activeOrderNumber || '')
    .trim()
    .toUpperCase()
  const transactionId = String(route.query.id || route.query.transactionId || '').trim()

  if (!orderNumber || !transactionId) {
    errorMsg.value = localeStore.dict.orders.callbackMissingParams
    return
  }

  try {
    const res = await checkoutStore.verifyOrderPayment(orderNumber, transactionId)
    if (res.verified) {
      await cartStore.fetchCart()
      await router.replace({
        path: '/checkout/success',
        query: {
          order: res.orderNumber,
          ...(res.trackingToken ? { token: res.trackingToken } : {}),
        },
      })
      return
    }

    await router.replace({
      path: '/checkout/failed',
      query: {
        order: res.orderNumber || orderNumber,
        reason: res.reason || '',
        canRetry: res.canRetry ? '1' : '0',
      },
    })
  } catch (err) {
    await router.replace({
      path: '/checkout/failed',
      query: {
        order: orderNumber,
        reason: err instanceof Error ? err.message : 'Payment verification failed',
        canRetry: '1',
      },
    })
  }
})
</script>

<template>
  <div class="callback-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="callback-card">
      <template v-if="!errorMsg">
        <div class="spinner-square" />
        <h1>{{ localeStore.dict.orders.callbackVerifying }}</h1>
        <p>{{ localeStore.dict.orders.callbackPleaseWait }}</p>
      </template>

      <template v-else>
        <h1>{{ localeStore.dict.orders.failedHeading }}</h1>
        <p class="err-text">{{ errorMsg }}</p>
        <div class="actions">
          <RouterLink to="/cart" class="btn-link">
            {{ localeStore.dict.checkout.returnToCart }}
          </RouterLink>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.callback-page {
  min-height: 75vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: var(--kz-canvas-bg, #faf9f6);
}

.callback-card {
  max-width: 480px;
  width: 100%;
  padding: 2.5rem 2rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
}

.spinner-square {
  width: 36px;
  height: 36px;
  border: 3px solid var(--kz-border, #e5e2dc);
  border-top-color: var(--kz-gold, #c5a059);
  animation: spinSq 0.9s linear infinite;
}

@keyframes spinSq {
  to {
    transform: rotate(360deg);
  }
}

.callback-card h1 {
  margin: 0;
  font-size: 1.25rem;
}

.callback-card p {
  margin: 0;
  font-size: 0.9rem;
  color: var(--kz-text-secondary, #555555);
}

.err-text {
  color: #991b1b !important;
}

.btn-link {
  display: inline-block;
  padding: 0.75rem 1.25rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  text-decoration: none;
  font-weight: 600;
}
</style>
