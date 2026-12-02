<!--
  @view OrderFailedView
  @description Payment unsuccessful / order recovery page (Stitch 19a7a57af878…): shows the decline reason
  and lets the shopper retry on the same order while its stock reservation is still valid, or start a
  new checkout when the hold has ended.
-->

<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import MoyasarPaymentForm from '@/components/checkout/MoyasarPaymentForm.vue'
import MockPaymentPanel from '@/components/checkout/MockPaymentPanel.vue'

const route = useRoute()
const router = useRouter()
const checkout = useCheckoutStore()
const localeStore = useLocaleStore()
const t = localeStore.t

const orderNumber = computed(() => (typeof route.query.order === 'string' ? route.query.order : ''))
const rawReason = computed(() => (typeof route.query.reason === 'string' ? route.query.reason : ''))
const canRetry = computed(() => checkout.attempt?.orderNumber === orderNumber.value)
const retrying = ref(false)
const expired = ref(
  rawReason.value === 'RESERVATION_EXPIRED_REFUNDED' || rawReason.value === 'ORDER_CANCELLED',
)
const errorText = ref('')

const reasonText = computed(() => {
  switch (rawReason.value) {
    case 'RESERVATION_EXPIRED_REFUNDED':
      return t('orderCopy.lateRefunded')
    case 'ORDER_CANCELLED':
      return t('orderCopy.reservationExpired')
    case 'PAYMENT_MISMATCH':
    case 'MISSING_PAYMENT':
    case 'PENDING':
    case '':
      return t('checkout.errorGeneric')
    default:
      return rawReason.value
  }
})

const mockConfig = computed(() =>
  checkout.clientConfig?.kind === 'mock' ? checkout.clientConfig : null,
)
const moyasarConfig = computed(() =>
  checkout.clientConfig?.kind === 'moyasar' ? checkout.clientConfig : null,
)

async function retry(): Promise<void> {
  errorText.value = ''
  retrying.value = true
  const result = await checkout.retryPayment()
  retrying.value = false
  if (!result) {
    if (checkout.apiError?.code === 'RESERVATION_EXPIRED') {
      expired.value = true
      checkout.resetAttempt()
    } else {
      errorText.value = t('checkout.errorPaymentProvider')
    }
    return
  }
  if (result.order.status !== 'pending_payment') {
    await router.replace({ name: 'checkout-success', query: { order: result.order.orderNumber } })
  }
}

async function onMockComplete(outcome: 'approve' | 'decline'): Promise<void> {
  const config = mockConfig.value
  if (!config) return
  const path = await checkout.completeMockPayment(config.intentId, outcome)
  if (path) await router.push(path)
}

function startAgain(): void {
  checkout.resetAttempt()
  checkout.step = 1
  void router.push({ name: 'checkout' })
}

function chooseOtherMethod(): void {
  checkout.resetAttempt()
  checkout.step = 3
  void router.push({ name: 'checkout' })
}
</script>

<template>
  <section class="failed-page">
    <header class="mini-header">
      <RouterLink to="/"
        ><img src="@/assets/images/karizma_logo.svg" alt="Karizma Middle East" class="brand-logo"
      /></RouterLink>
    </header>

    <div class="failed-card">
      <span class="material-symbols-outlined fail-icon" aria-hidden="true">error</span>
      <h1 class="failed-title">{{ t('orderCopy.failedTitle') }}</h1>
      <p v-if="orderNumber" class="muted">
        {{ t('orderCopy.orderNumber') }}: <strong class="mono">{{ orderNumber }}</strong>
      </p>
      <p class="muted">
        {{ expired ? t('orderCopy.reservationExpired') : t('orderCopy.failedSubtitle') }}
      </p>

      <div class="reason-box">
        <span class="reason-label">{{ t('orderCopy.failedReason') }}</span>
        <span>{{ reasonText }}</span>
      </div>

      <p v-if="errorText" class="error">{{ errorText }}</p>

      <div v-if="checkout.clientConfig && !expired" class="retry-stage">
        <MoyasarPaymentForm
          v-if="moyasarConfig"
          :config="moyasarConfig"
          @error="errorText = $event"
        />
        <MockPaymentPanel v-else-if="mockConfig" :config="mockConfig" @complete="onMockComplete" />
      </div>

      <div class="actions">
        <button
          v-if="canRetry && !expired && !checkout.clientConfig"
          type="button"
          class="btn-primary"
          :disabled="retrying"
          @click="retry"
        >
          {{ retrying ? t('checkout.processing') : t('orderCopy.retryPayment') }}
        </button>
        <button
          v-if="canRetry && !expired"
          type="button"
          class="btn-secondary"
          @click="chooseOtherMethod"
        >
          {{ t('orderCopy.otherMethod') }}
        </button>
        <button v-if="expired || !canRetry" type="button" class="btn-primary" @click="startAgain">
          {{ t('orderCopy.startAgain') }}
        </button>
      </div>
      <p class="muted small">{{ t('orderCopy.needHelp') }}</p>
    </div>
  </section>
</template>

<style scoped>
.failed-page {
  min-height: 100vh;
  background: var(--kz-canvas-bg);
  padding-bottom: 3rem;
}

.mini-header {
  padding: 1rem clamp(1rem, 4vw, 3rem);
  background: var(--kz-surface-white);
  border-bottom: 1px solid var(--kz-border);
}

.brand-logo {
  height: 34px;
}

.failed-card {
  max-width: 600px;
  margin: 2.5rem auto 0;
  padding: clamp(1.5rem, 4vw, 2.5rem);
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 1rem;
}

.fail-icon {
  font-size: 52px;
  color: #c62828;
}

.failed-title {
  font-family: var(--kz-font-serif);
  font-size: clamp(1.4rem, 3vw, 1.8rem);
}

.mono {
  font-family: var(--kz-font-mono);
}

.muted {
  font-size: 0.9rem;
  color: var(--kz-text-secondary);
}

.small {
  font-size: 0.78rem;
}

.reason-box {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.9rem 1rem;
  background: #ffebee;
  border: 1px solid #f3c2c2;
  text-align: start;
  font-size: 0.88rem;
}

.reason-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #8e1c1c;
}

.retry-stage {
  width: 100%;
  text-align: start;
}

.actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: center;
}

.btn-primary,
.btn-secondary {
  padding: 0.85rem 1.3rem;
  font-weight: 600;
  font-size: 0.92rem;
  border: 1px solid var(--kz-obsidian);
}

.btn-primary {
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.btn-primary:disabled {
  opacity: 0.5;
}

.btn-secondary {
  background: var(--kz-surface-white);
  color: var(--kz-obsidian);
}

.error {
  color: #c62828;
  font-size: 0.85rem;
}
</style>
