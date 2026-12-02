<!--
  @view CheckoutCallbackView
  @description Landing page after the payment provider (Moyasar 3-D Secure or the mock panel) redirects
  back. Never trusts the query status: asks the backend to verify the payment, then routes to the
  success or failed page. Retries briefly while the provider still reports the payment as pending.
-->

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'

const route = useRoute()
const router = useRouter()
const checkout = useCheckoutStore()
const localeStore = useLocaleStore()
const t = localeStore.t

const message = ref(t('orderCopy.verifyingDesc'))
const MAX_ATTEMPTS = 5

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function queryString(key: string): string {
  const value = route.query[key]
  return typeof value === 'string' ? value : ''
}

onMounted(async () => {
  // The payment session that brought us here is finished; a retry always gets a fresh one.
  checkout.clientConfig = null
  const orderNumber = queryString('order')
  const paymentId = queryString('id')
  if (!orderNumber) {
    await router.replace({ name: 'checkout' })
    return
  }
  if (!paymentId) {
    await router.replace({
      name: 'checkout-failed',
      query: { order: orderNumber, reason: queryString('message') || 'MISSING_PAYMENT' },
    })
    return
  }

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const result = await checkout.verifyPayment(orderNumber, paymentId)
    if ('result' in result) {
      if (result.result === 'confirmed') {
        await checkout.finishOrder()
        await router.replace({ name: 'checkout-success', query: { order: orderNumber } })
        return
      }
      if (result.result === 'failed') {
        await router.replace({
          name: 'checkout-failed',
          query: { order: orderNumber, reason: result.reason },
        })
        return
      }
      message.value = t('orderCopy.verifyStillPending')
    }
    await wait(attempt * 1500)
  }
  await router.replace({
    name: 'checkout-failed',
    query: { order: orderNumber, reason: 'PENDING' },
  })
})
</script>

<template>
  <section class="callback-page" aria-live="polite">
    <div class="callback-card">
      <span class="spinner" aria-hidden="true"></span>
      <h1 class="callback-title">{{ t('orderCopy.verifyingTitle') }}</h1>
      <p class="callback-desc">{{ message }}</p>
    </div>
  </section>
</template>

<style scoped>
.callback-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: var(--kz-canvas-bg);
}

.callback-card {
  max-width: 460px;
  width: 100%;
  padding: 2.5rem 2rem;
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--kz-border);
  border-top-color: var(--kz-obsidian);
  animation: spin 0.9s linear infinite;
}

.callback-title {
  font-family: var(--kz-font-serif);
  font-size: 1.4rem;
}

.callback-desc {
  font-size: 0.9rem;
  color: var(--kz-text-secondary);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
