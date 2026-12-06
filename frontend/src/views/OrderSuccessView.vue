<!--
  @view OrderSuccessView
  @description Enclosed post-checkout confirmation view presenting order number, ZATCA invoice & tracking links,
  and inline single-use password setup (guest account claim) when a new guest account was created.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import type { OrderRecord } from '@/types/order'

const route = useRoute()
const localeStore = useLocaleStore()
const authStore = useAuthStore()
const checkoutStore = useCheckoutStore()

const order = ref<OrderRecord | null>(null)
const loading = ref(true)
const errorMsg = ref('')

const claimPassword = ref('')
const claiming = ref(false)
const claimSuccess = ref(false)
const claimError = ref('')

const orderNumber = computed(() =>
  String(route.query.order || checkoutStore.activeOrderNumber || '')
    .trim()
    .toUpperCase(),
)

const tokenParam = computed(() =>
  String(route.query.token || checkoutStore.trackingToken || '').trim(),
)

const showClaimBanner = computed(
  () => Boolean(checkoutStore.claimToken) && !authStore.isAuthenticated && !claimSuccess.value,
)

async function handleClaimAccount() {
  if (!checkoutStore.claimToken) return
  claimError.value = ''
  claiming.value = true
  try {
    await authStore.claimAccount(checkoutStore.claimToken, claimPassword.value)
    claimSuccess.value = true
    checkoutStore.claimToken = ''
  } catch (err) {
    claimError.value = err instanceof Error ? err.message : 'Account activation failed'
  } finally {
    claiming.value = false
  }
}

onMounted(async () => {
  loading.value = true
  try {
    if (checkoutStore.activeOrder && checkoutStore.activeOrder.orderNumber === orderNumber.value) {
      order.value = checkoutStore.activeOrder
    } else if (orderNumber.value) {
      const data = await checkoutStore.fetchOrderDetail(orderNumber.value, tokenParam.value)
      order.value = data.order
    }
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to load confirmed order'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="success-page" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <div class="success-container">
      <div v-if="loading" class="card-box">...</div>

      <div v-else-if="errorMsg" class="card-box">
        <h1>{{ localeStore.dict.orders.detailHeading }}</h1>
        <p class="err-txt">{{ errorMsg }}</p>
        <RouterLink to="/orders/track" class="btn-primary">
          {{ localeStore.dict.orders.trackTitle }}
        </RouterLink>
      </div>

      <template v-else-if="order">
        <div class="hero-card">
          <div class="check-square">✓</div>
          <h1>{{ localeStore.dict.orders.successHeading }}</h1>
          <p class="subtitle">{{ localeStore.dict.orders.successSubtitle }}</p>
          <div class="order-pill">
            <span>{{ localeStore.dict.orders.orderNumberLabel }}:</span>
            <strong class="mono">{{ order.orderNumber }}</strong>
          </div>
        </div>

        <!-- Inline Guest Account Claim CTA (shown only if claimToken was returned) -->
        <div v-if="showClaimBanner" class="claim-card">
          <h2>{{ localeStore.dict.orders.claimBannerTitle }}</h2>
          <p>{{ localeStore.dict.orders.claimBannerDesc }}</p>
          <form class="claim-form" @submit.prevent="handleClaimAccount">
            <input
              v-model="claimPassword"
              type="password"
              required
              minlength="8"
              class="claim-input"
              :placeholder="localeStore.dict.orders.claimPasswordPlaceholder"
            />
            <button type="submit" class="btn-gold" :disabled="claiming">
              {{ claiming ? '...' : localeStore.dict.orders.claimSubmitBtn }}
            </button>
          </form>
          <p v-if="claimError" class="err-txt">{{ claimError }}</p>
        </div>

        <div v-if="claimSuccess" class="claim-done-card">
          ✓ {{ localeStore.dict.orders.claimDoneMsg }}
        </div>

        <!-- Summary Box -->
        <div class="summary-box">
          <div class="info-grid">
            <div>
              <small>{{ localeStore.dict.checkout.fulfillmentHeading }}</small>
              <strong>
                {{
                  order.fulfillmentType === 'pickup'
                    ? localeStore.dict.orders.fulfillmentPickupLabel
                    : localeStore.dict.orders.fulfillmentDeliveryLabel
                }}
              </strong>
            </div>
            <div>
              <small>{{ localeStore.dict.checkout.paymentHeading }}</small>
              <strong class="mono">{{ order.payment.method.toUpperCase() }}</strong>
            </div>
            <div>
              <small>{{ localeStore.dict.checkout.totalPayableLabel }}</small>
              <strong class="mono">{{ order.pricing.total.toFixed(2) }} ⃁</strong>
            </div>
          </div>

          <div class="action-links">
            <RouterLink
              :to="{
                path: `/orders/${order.orderNumber}`,
                query: tokenParam ? { token: tokenParam } : {},
              }"
              class="btn-primary"
            >
              {{ localeStore.dict.orders.viewOrderBtn }}
            </RouterLink>
            <RouterLink
              :to="{
                path: `/orders/${order.orderNumber}/invoice`,
                query: tokenParam ? { token: tokenParam } : {},
              }"
              class="btn-outline"
            >
              {{ localeStore.dict.orders.viewInvoiceBtn }}
            </RouterLink>
            <RouterLink to="/catalog" class="btn-outline">
              {{ localeStore.dict.cart.continueShopping }}
            </RouterLink>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.success-page {
  min-height: 85vh;
  background: var(--kz-canvas-bg, #faf9f6);
  padding: 2.5rem 1.25rem;
}

.success-container {
  max-width: 760px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.hero-card,
.claim-card,
.summary-box,
.card-box {
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  padding: 2rem;
}

.hero-card {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.check-square {
  width: 44px;
  height: 44px;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-gold, #c5a059);
  font-size: 1.4rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-card h1 {
  margin: 0;
  font-size: 1.45rem;
}

.subtitle {
  margin: 0;
  color: var(--kz-text-secondary, #555555);
  max-width: 520px;
}

.order-pill {
  padding: 0.55rem 1rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  display: inline-flex;
  gap: 0.5rem;
}

.claim-card {
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-gold, #c5a059);
}

.claim-card h2 {
  margin: 0 0 0.35rem;
  font-size: 1.05rem;
}

.claim-card p {
  margin: 0 0 0.85rem;
  font-size: 0.86rem;
  color: var(--kz-text-secondary, #555555);
}

.claim-form {
  display: flex;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.claim-input {
  flex: 1;
  min-width: 220px;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  background: #ffffff;
}

.btn-gold {
  padding: 0.65rem 1.15rem;
  background: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
  border: 1px solid var(--kz-gold, #c5a059);
  border-radius: 0px !important;
  font-weight: 700;
  cursor: pointer;
}

.claim-done-card {
  padding: 1rem;
  background: #f0fdf4;
  border: 1px solid #86efac;
  color: #166534;
  font-weight: 700;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.info-grid small {
  display: block;
  font-size: 0.74rem;
  color: var(--kz-text-muted, #777777);
  margin-bottom: 0.25rem;
}

.action-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.btn-primary {
  padding: 0.8rem 1.25rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.88rem;
}

.btn-outline {
  padding: 0.8rem 1.15rem;
  background: #ffffff;
  color: var(--kz-obsidian, #0a0a0a);
  border: 1px solid var(--kz-border, #e5e2dc);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.88rem;
}

.err-txt {
  margin-top: 0.5rem;
  color: #991b1b;
  font-size: 0.85rem;
}

@media (max-width: 640px) {
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
