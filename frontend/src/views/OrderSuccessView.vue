<!--
  @view OrderSuccessView
  @description Order confirmation (Stitch sucess_order_page): order number, ZATCA invoice link with its QR,
  tracking link, next steps for delivery or pickup, and — only when this order created a brand-new
  account — a "set a password" box that uses the single-use claim token.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { toDataURL } from 'qrcode'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/locale'
import type { InvoiceResponse, OrderDetail, TrackedOrder } from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

const route = useRoute()
const checkout = useCheckoutStore()
const authStore = useAuthStore()
const localeStore = useLocaleStore()
const t = localeStore.t

const orderNumber = computed(() => (typeof route.query.order === 'string' ? route.query.order : ''))
const snapshot = computed(() =>
  checkout.attempt?.orderNumber === orderNumber.value ? checkout.attempt : null,
)
const trackingToken = ref<string | null>(null)
const order = ref<TrackedOrder | null>(null)
const qrDataUrl = ref('')

const password = ref('')
const confirmPassword = ref('')
const claimError = ref('')
const claimDone = ref(false)
const claiming = ref(false)

const trackLink = computed(() =>
  trackingToken.value
    ? { name: 'order-track', query: { order: orderNumber.value, token: trackingToken.value } }
    : { name: 'account-order', params: { orderNumber: orderNumber.value } },
)
const invoiceLink = computed(() => ({
  name: 'order-invoice',
  params: { orderNumber: orderNumber.value },
  query: trackingToken.value ? { token: trackingToken.value } : {},
}))

const showClaim = computed(
  () => Boolean(snapshot.value?.claimToken) && !claimDone.value && !authStore.isAuthenticated,
)
const showExistingNotice = computed(
  () => Boolean(snapshot.value?.existingAccount) && !authStore.isAuthenticated,
)
const showEmailedNotice = computed(
  () =>
    !snapshot.value?.claimToken &&
    !snapshot.value?.existingAccount &&
    !authStore.isAuthenticated &&
    Boolean(snapshot.value),
)

const title = computed(() =>
  order.value?.payment.status === 'pay_on_collection'
    ? t('orderCopy.successPickupTitle')
    : t('orderCopy.successTitle'),
)

const nextSteps = computed(() => {
  if (!order.value) return ''
  if (order.value.fulfillmentType === 'pickup') {
    return t('orderCopy.pickupNextSteps').replace(
      '{branch}',
      localeStore.localize(order.value.branchName),
    )
  }
  return t('orderCopy.deliveryNextSteps')
})

function money(amount: number): string {
  return `${amount.toFixed(2)} ⃁`
}

async function loadOrder(): Promise<void> {
  trackingToken.value = snapshot.value?.trackingToken ?? null
  try {
    if (trackingToken.value) {
      const res = await fetch(
        `${API_BASE}/api/orders/track?order=${encodeURIComponent(orderNumber.value)}&token=${encodeURIComponent(trackingToken.value)}`,
      )
      if (res.ok) order.value = (await res.json()) as TrackedOrder
    } else if (authStore.isAuthenticated) {
      const res = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(orderNumber.value)}`, {
        headers: authStore.getSessionHeaders(),
      })
      if (res.ok) {
        const detail = (await res.json()) as OrderDetail
        order.value = detail
        trackingToken.value = detail.trackingToken ?? null
      }
    }
    if (order.value?.invoice.available) {
      const query = trackingToken.value ? `?token=${encodeURIComponent(trackingToken.value)}` : ''
      const res = await fetch(
        `${API_BASE}/api/orders/${encodeURIComponent(orderNumber.value)}/invoice${query}`,
        {
          headers: authStore.getSessionHeaders(),
        },
      )
      if (res.ok) {
        const invoice = (await res.json()) as InvoiceResponse
        if (invoice.invoice)
          qrDataUrl.value = await toDataURL(invoice.invoice.qrTlvBase64, { margin: 1, width: 132 })
      }
    }
  } catch {
    // The confirmation still shows the order number and links if the details fail to load.
  }
}

async function claim(): Promise<void> {
  claimError.value = ''
  if (password.value !== confirmPassword.value) {
    claimError.value = t('claim.passwordMismatch')
    return
  }
  const token = snapshot.value?.claimToken
  if (!token) return
  claiming.value = true
  try {
    await authStore.claimAccount(token, password.value)
    claimDone.value = true
  } catch (error) {
    const code = (error as { code?: string }).code
    claimError.value =
      code === 'CLAIM_TOKEN_INVALID'
        ? t('claim.invalidLink')
        : error instanceof Error
          ? error.message
          : t('checkout.errorGeneric')
  } finally {
    claiming.value = false
  }
}

onMounted(() => {
  void loadOrder()
})
</script>

<template>
  <section class="success-page">
    <header class="mini-header">
      <RouterLink to="/"
        ><img src="@/assets/images/karizma_logo.svg" alt="Karizma Middle East" class="brand-logo"
      /></RouterLink>
    </header>

    <div class="success-card">
      <span class="material-symbols-outlined check-icon" aria-hidden="true">check_circle</span>
      <h1 class="success-title">{{ title }}</h1>
      <p class="order-number">
        {{ t('orderCopy.orderNumber') }}: <strong class="mono">{{ orderNumber }}</strong>
      </p>
      <p v-if="snapshot?.email" class="muted">
        {{ t('orderCopy.emailSent').replace('{email}', snapshot.email) }}
      </p>

      <div v-if="order" class="order-facts">
        <p>{{ nextSteps }}</p>
        <p v-if="order.payment.status === 'pay_on_collection'" class="strong">
          {{ t('orderCopy.payOnCollectionNote').replace('{total}', money(order.pricing.total)) }}
        </p>
      </div>

      <div class="link-row">
        <RouterLink :to="trackLink" class="btn-primary">{{ t('orderCopy.trackOrder') }}</RouterLink>
        <RouterLink
          v-if="order?.invoice.available"
          :to="invoiceLink"
          class="btn-secondary invoice-link"
        >
          <img v-if="qrDataUrl" :src="qrDataUrl" alt="ZATCA QR" class="qr-thumb" />
          <span>{{ t('orderCopy.viewInvoice') }}</span>
        </RouterLink>
      </div>
      <p v-if="order?.invoice.available" class="muted small">{{ t('orderCopy.invoiceQrNote') }}</p>

      <div v-if="showClaim" class="claim-box">
        <h2 class="claim-title">{{ t('orderCopy.claimTitle') }}</h2>
        <p class="muted">{{ t('orderCopy.claimDesc') }}</p>
        <form class="claim-form" @submit.prevent="claim">
          <label class="field">
            <span>{{ t('claim.password') }}</span>
            <input v-model="password" type="password" autocomplete="new-password" required />
          </label>
          <label class="field">
            <span>{{ t('claim.confirmPassword') }}</span>
            <input v-model="confirmPassword" type="password" autocomplete="new-password" required />
          </label>
          <p class="muted small">{{ t('claim.passwordRules') }}</p>
          <p v-if="claimError" class="error">{{ claimError }}</p>
          <button type="submit" class="btn-primary" :disabled="claiming">
            {{ t('claim.submit') }}
          </button>
        </form>
      </div>
      <p v-if="claimDone" class="notice ok">
        {{ t('claim.success') }}
        <RouterLink to="/purchases" class="inline-link">{{ t('claim.goToOrders') }}</RouterLink>
      </p>
      <p v-if="showExistingNotice" class="notice">
        {{ t('orderCopy.existingAccountNotice') }}
        <RouterLink
          :to="{ name: 'login', query: { redirect: `/account/orders/${orderNumber}` } }"
          class="inline-link"
        >
          {{ t('orderCopy.logIn') }}
        </RouterLink>
      </p>
      <p v-if="showEmailedNotice" class="notice">{{ t('orderCopy.claimEmailedNotice') }}</p>

      <RouterLink to="/products" class="continue-link">{{
        t('orderCopy.continueShopping')
      }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.success-page {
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

.success-card {
  max-width: 640px;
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

.check-icon {
  font-size: 56px;
  color: #2e7d32;
}

.success-title {
  font-family: var(--kz-font-serif);
  font-size: clamp(1.4rem, 3vw, 1.9rem);
}

.order-number {
  font-size: 1rem;
}

.mono {
  font-family: var(--kz-font-mono);
}

.muted {
  color: var(--kz-text-secondary);
  font-size: 0.88rem;
}

.small {
  font-size: 0.75rem;
}

.strong {
  font-weight: 700;
}

.order-facts {
  width: 100%;
  padding: 1rem;
  background: var(--kz-surface-stone);
  border: 1px solid var(--kz-border);
  font-size: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.link-row {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: center;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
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

.qr-thumb {
  width: 44px;
  height: 44px;
}

.claim-box {
  width: 100%;
  margin-top: 0.5rem;
  padding: 1.25rem;
  border: 1px solid var(--kz-gold);
  text-align: start;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.claim-title {
  font-size: 1.05rem;
  font-weight: 700;
}

.claim-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.82rem;
  font-weight: 600;
}

.field input {
  padding: 0.75rem;
  border: 1px solid var(--kz-border);
  font-size: 0.95rem;
}

.error {
  color: #c62828;
  font-size: 0.82rem;
}

.notice {
  width: 100%;
  padding: 0.85rem 1rem;
  background: var(--kz-surface-stone);
  border-inline-start: 3px solid var(--kz-gold);
  font-size: 0.88rem;
  text-align: start;
}

.notice.ok {
  border-inline-start-color: #2e7d32;
}

.inline-link {
  text-decoration: underline;
  font-weight: 600;
  margin-inline-start: 0.35rem;
}

.continue-link {
  font-size: 0.85rem;
  text-decoration: underline;
  color: var(--kz-text-secondary);
}
</style>
