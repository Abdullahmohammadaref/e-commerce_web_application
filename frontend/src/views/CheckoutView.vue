<!--
  @view CheckoutView
  @description Enclosed 2-column Saudi retail checkout: Contact details, Delivery (Map + SPL Short Code + Manual fallback)
  or Store Pickup branch evaluation, live quote totals, and Moyasar / Mock / Pay-at-Store payment step.
-->

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import AddressFinder from '@/components/checkout/AddressFinder.vue'
import CheckoutOrderSummary from '@/components/checkout/CheckoutOrderSummary.vue'
import MockPaymentPanel from '@/components/checkout/MockPaymentPanel.vue'
import MoyasarPaymentForm from '@/components/checkout/MoyasarPaymentForm.vue'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useCatalogStore } from '@/stores/catalogStore'
import { useCheckoutStore } from '@/stores/checkoutStore'
import { useLocaleStore } from '@/stores/locale'
import type { FulfillmentType, OrderRecord, PaymentMethod } from '@/types/order'

const router = useRouter()
const localeStore = useLocaleStore()
const authStore = useAuthStore()
const cartStore = useCartStore()
const catalogStore = useCatalogStore()
const checkoutStore = useCheckoutStore()

const initializing = ref(true)
const errorBanner = ref('')
const awaitingPaymentOrder = ref<OrderRecord | null>(null)
const mockBusy = ref(false)

const isMaintenance = computed(() => Boolean(checkoutStore.paymentConfig?.maintenance?.enabled))
const maintenanceMessage = computed(() => {
  const msg = checkoutStore.paymentConfig?.maintenance?.message
  if (!msg) return localeStore.dict.checkout.maintenanceTitle
  return localeStore.localize(msg) || localeStore.dict.checkout.maintenanceTitle
})

const businessInfo = computed(() => catalogStore.storefrontSettings?.businessInfo || {})
const supportContact = computed(() => catalogStore.storefrontSettings?.supportContact || {})
const legalSellerName = computed(() => {
  const n = businessInfo.value.legalName
  return n ? localeStore.localize(n).trim() : 'Karizma Middle East'
})

const availablePaymentMethods = computed<PaymentMethod[]>(() => {
  const cfg = checkoutStore.paymentConfig
  if (!cfg) return ['card']
  const list: PaymentMethod[] = []
  if (cfg.onlinePaymentsAvailable) {
    if (cfg.methods.card) list.push('card')
    if (cfg.methods.applepay) list.push('applepay')
    if (cfg.methods.stcpay) list.push('stcpay')
  }
  if (checkoutStore.fulfillmentType === 'pickup' && cfg.methods.pay_at_store) {
    list.push('pay_at_store')
  }
  return list
})

const selectedPickupBranch = computed(() =>
  checkoutStore.quote?.pickupBranches.find((b) => b._id === checkoutStore.selectedBranchId),
)

const canSubmitOrder = computed(() => {
  if (isMaintenance.value) return false
  if (!checkoutStore.quote || checkoutStore.quote.items.length === 0) return false
  if (
    !checkoutStore.customer.name.trim() ||
    !checkoutStore.customer.email.trim() ||
    !checkoutStore.customer.phone.trim()
  ) {
    return false
  }
  if (checkoutStore.fulfillmentType === 'pickup') {
    if (!selectedPickupBranch.value || !selectedPickupBranch.value.allItemsAvailable) {
      return false
    }
  } else {
    const a = checkoutStore.deliveryAddress
    if (!a.city.trim()) return false
    if (!a.shortCode && !a.location && !a.street.trim() && !a.district.trim()) {
      return false
    }
  }
  return availablePaymentMethods.value.includes(checkoutStore.paymentMethod)
})

function ensureValidMethodSelection() {
  const valid = availablePaymentMethods.value
  if (valid.length > 0 && !valid.includes(checkoutStore.paymentMethod) && valid[0]) {
    checkoutStore.paymentMethod = valid[0]
  }
}

watch(availablePaymentMethods, () => {
  ensureValidMethodSelection()
})

async function switchFulfillment(next: FulfillmentType) {
  awaitingPaymentOrder.value = null
  errorBanner.value = ''
  await checkoutStore.fetchQuote(next)
  ensureValidMethodSelection()
}

async function handlePlaceOrder() {
  errorBanner.value = ''
  try {
    const res = await checkoutStore.placeOrder()
    if (checkoutStore.paymentMethod === 'pay_at_store') {
      await cartStore.fetchCart()
      await router.replace({
        path: '/checkout/success',
        query: {
          order: res.order.orderNumber,
          ...(res.trackingToken ? { token: res.trackingToken } : {}),
        },
      })
      return
    }
    awaitingPaymentOrder.value = res.order
  } catch (err) {
    errorBanner.value = err instanceof Error ? err.message : 'Unable to place order'
  }
}

function handlePaymentCompleted(transactionId: string, status: string) {
  if (!awaitingPaymentOrder.value) return
  router.push({
    path: '/checkout/callback',
    query: {
      order: awaitingPaymentOrder.value.orderNumber,
      id: transactionId,
      status,
    },
  })
}

async function handleMockPayment(txId: string) {
  if (!awaitingPaymentOrder.value) return
  mockBusy.value = true
  try {
    await router.push({
      path: '/checkout/callback',
      query: {
        order: awaitingPaymentOrder.value.orderNumber,
        id: txId,
        status: txId.startsWith('mock_paid_') ? 'paid' : 'failed',
      },
    })
  } finally {
    mockBusy.value = false
  }
}

onMounted(async () => {
  initializing.value = true
  try {
    if (!catalogStore.storefrontSettings) {
      await catalogStore.fetchStorefrontSettings()
    }
    await cartStore.fetchCart()
    checkoutStore.prefillCustomerFromAuth()
    await Promise.all([checkoutStore.fetchPaymentConfig(), checkoutStore.fetchQuote('delivery')])
    ensureValidMethodSelection()
  } catch (err) {
    errorBanner.value = err instanceof Error ? err.message : 'Failed to initialize checkout'
  } finally {
    initializing.value = false
  }
})
</script>

<template>
  <div class="checkout-shell" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
    <!-- Enclosed Minimal Checkout Header -->
    <header class="enclosed-header">
      <div class="header-inner">
        <div class="header-start">
          <RouterLink to="/cart" class="back-link">
            <span>←</span>
            <span>{{ localeStore.dict.checkout.returnToCart }}</span>
          </RouterLink>
        </div>

        <RouterLink to="/" class="brand-center">
          <img src="@/assets/images/karizma_logo.svg" alt="Karizma Middle East" class="logo-img" />
        </RouterLink>

        <div class="header-end">
          <button type="button" class="lang-switch-btn" @click="localeStore.toggleLocale()">
            {{ localeStore.currentLocale === 'ar' ? 'English' : 'العربية' }}
          </button>
          <span class="ssl-pill">{{ localeStore.dict.checkout.secureBadge }}</span>
        </div>
      </div>
    </header>

    <main class="checkout-main">
      <!-- Loading / Empty Guard -->
      <div v-if="initializing" class="state-card">...</div>

      <div
        v-else-if="!cartStore.availableItems.length && !awaitingPaymentOrder"
        class="state-card empty-box"
      >
        <h1>{{ localeStore.dict.cart.emptyTitle }}</h1>
        <p>{{ localeStore.dict.cart.emptyDesc }}</p>
        <RouterLink to="/catalog" class="btn-obsidian">
          {{ localeStore.dict.cart.exploreCatalogue }}
        </RouterLink>
      </div>

      <div v-else class="checkout-grid">
        <!-- Left / Start Column: 3-Section Progressive Flow -->
        <div class="forms-col">
          <!-- Maintenance Banner -->
          <div v-if="isMaintenance" class="alert-banner alert-warn">
            <strong>{{ localeStore.dict.checkout.maintenanceTitle }}</strong>
            <p>{{ maintenanceMessage }}</p>
          </div>

          <div v-if="errorBanner" class="alert-banner alert-error">
            {{ errorBanner }}
          </div>

          <!-- SECTION 01: Fulfillment & Address / Pickup Branch (Fulfillment-First) -->
          <section class="checkout-section">
            <div class="section-head">
              <span class="step-num mono">01</span>
              <h2>{{ localeStore.dict.checkout.fulfillmentHeading }}</h2>
            </div>

            <div class="fulfillment-options">
              <button
                type="button"
                class="fulfill-card"
                :class="{ active: checkoutStore.fulfillmentType === 'delivery' }"
                :disabled="Boolean(awaitingPaymentOrder)"
                @click="switchFulfillment('delivery')"
              >
                <div class="fulfill-top">
                  <strong>{{ localeStore.dict.checkout.deliveryOptionTitle }}</strong>
                </div>
                <p>{{ localeStore.dict.checkout.deliveryOptionDesc }}</p>
              </button>

              <button
                type="button"
                class="fulfill-card"
                :class="{ active: checkoutStore.fulfillmentType === 'pickup' }"
                :disabled="Boolean(awaitingPaymentOrder)"
                @click="switchFulfillment('pickup')"
              >
                <div class="fulfill-top">
                  <strong>{{ localeStore.dict.checkout.pickupOptionTitle }}</strong>
                  <span class="free-tag">{{ localeStore.dict.cart.freeLabel }}</span>
                </div>
                <p>{{ localeStore.dict.checkout.pickupOptionDesc }}</p>
              </button>
            </div>

            <!-- Delivery Address Finder -->
            <div
              v-if="checkoutStore.fulfillmentType === 'delivery' && !awaitingPaymentOrder"
              class="address-block"
            >
              <h3 class="sub-heading">{{ localeStore.dict.checkout.addressHeading }}</h3>
              <AddressFinder v-model="checkoutStore.deliveryAddress" />

              <label v-if="authStore.isAuthenticated" class="checkbox-row">
                <input v-model="checkoutStore.saveAddressToProfile" type="checkbox" />
                <span>{{ localeStore.dict.checkout.saveAddressCheckbox }}</span>
              </label>
            </div>

            <!-- Pickup Branch Selector -->
            <div v-else-if="checkoutStore.fulfillmentType === 'pickup'" class="pickup-block">
              <h3 class="sub-heading">{{ localeStore.dict.checkout.pickupSelectBranch }}</h3>
              <p v-if="!checkoutStore.quote?.pickupBranches.length" class="f-hint">
                {{ localeStore.dict.checkout.pickupNoBranches }}
              </p>

              <div class="branch-list">
                <label
                  v-for="branch in checkoutStore.quote?.pickupBranches || []"
                  :key="branch._id"
                  class="branch-card"
                  :class="{
                    active: checkoutStore.selectedBranchId === branch._id,
                    disabled: !branch.allItemsAvailable,
                  }"
                >
                  <input
                    v-model="checkoutStore.selectedBranchId"
                    type="radio"
                    name="pickupBranch"
                    :value="branch._id"
                    :disabled="!branch.allItemsAvailable || Boolean(awaitingPaymentOrder)"
                  />
                  <div class="branch-info">
                    <div class="branch-top">
                      <strong>{{ localeStore.localize(branch.name) }}</strong>
                      <span class="mono">{{ localeStore.localize(branch.city) }}</span>
                    </div>
                    <p class="branch-addr">
                      {{
                        [branch.district, branch.street, branch.buildingNumber, branch.shortCode]
                          .filter(Boolean)
                          .join(' • ')
                      }}
                    </p>
                    <p v-if="localeStore.localize(branch.workingNotes)" class="branch-hours">
                      {{ localeStore.localize(branch.workingNotes) }}
                    </p>
                    <p v-if="branch.allItemsAvailable" class="branch-ok">
                      ✓ {{ localeStore.dict.checkout.pickupAllAvailable }}
                    </p>
                    <div v-else class="branch-missing">
                      <span>{{ localeStore.dict.checkout.pickupMissingItems }}</span>
                      <ul>
                        <li v-for="m in branch.missingItems" :key="m.variantSku">
                          {{ localeStore.localize(m.name) }} ({{ m.available }}/{{ m.required }})
                        </li>
                      </ul>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </section>

          <!-- SECTION 02: Contact Details -->
          <section class="checkout-section">
            <div class="section-head">
              <span class="step-num mono">02</span>
              <h2>{{ localeStore.dict.checkout.contactHeading }}</h2>
            </div>

            <div class="grid-2">
              <div class="field-col">
                <label class="f-label">{{ localeStore.dict.checkout.fullNameLabel }}</label>
                <input
                  v-model="checkoutStore.customer.name"
                  type="text"
                  class="f-input"
                  :disabled="Boolean(awaitingPaymentOrder)"
                />
              </div>
              <div class="field-col">
                <label class="f-label">{{ localeStore.dict.checkout.phoneLabel }}</label>
                <input
                  v-model="checkoutStore.customer.phone"
                  type="tel"
                  class="f-input mono"
                  :placeholder="localeStore.dict.checkout.phonePlaceholder"
                  :disabled="Boolean(awaitingPaymentOrder)"
                />
              </div>
            </div>

            <div class="field-col">
              <label class="f-label">{{ localeStore.dict.checkout.emailLabel }}</label>
              <input
                v-model="checkoutStore.customer.email"
                type="email"
                class="f-input"
                :disabled="Boolean(awaitingPaymentOrder)"
              />
              <small class="f-hint">{{ localeStore.dict.checkout.emailInvoiceHint }}</small>
            </div>
          </section>

          <!-- SECTION 03: Payment Method & Gateway Mount -->
          <section class="checkout-section">
            <div class="section-head">
              <span class="step-num mono">03</span>
              <h2>{{ localeStore.dict.checkout.paymentHeading }}</h2>
            </div>

            <div
              v-if="
                !checkoutStore.paymentConfig?.onlinePaymentsAvailable &&
                checkoutStore.fulfillmentType === 'delivery'
              "
              class="alert-banner alert-warn"
            >
              {{ localeStore.dict.checkout.noOnlinePaymentNotice }}
            </div>

            <div v-if="!awaitingPaymentOrder" class="payment-options">
              <label
                v-if="availablePaymentMethods.includes('card')"
                class="pay-option"
                :class="{ active: checkoutStore.paymentMethod === 'card' }"
              >
                <input v-model="checkoutStore.paymentMethod" type="radio" value="card" />
                <div>
                  <strong>{{ localeStore.dict.checkout.methodCard }}</strong>
                  <p>{{ localeStore.dict.checkout.methodCardDesc }}</p>
                </div>
              </label>

              <label
                v-if="availablePaymentMethods.includes('applepay')"
                class="pay-option"
                :class="{ active: checkoutStore.paymentMethod === 'applepay' }"
              >
                <input v-model="checkoutStore.paymentMethod" type="radio" value="applepay" />
                <div>
                  <strong>{{ localeStore.dict.checkout.methodApplePay }}</strong>
                  <p>{{ localeStore.dict.checkout.methodApplePayDesc }}</p>
                </div>
              </label>

              <label
                v-if="availablePaymentMethods.includes('stcpay')"
                class="pay-option"
                :class="{ active: checkoutStore.paymentMethod === 'stcpay' }"
              >
                <input v-model="checkoutStore.paymentMethod" type="radio" value="stcpay" />
                <div>
                  <strong>{{ localeStore.dict.checkout.methodStcPay }}</strong>
                  <p>{{ localeStore.dict.checkout.methodStcPayDesc }}</p>
                </div>
              </label>

              <label
                v-if="availablePaymentMethods.includes('pay_at_store')"
                class="pay-option"
                :class="{ active: checkoutStore.paymentMethod === 'pay_at_store' }"
              >
                <input v-model="checkoutStore.paymentMethod" type="radio" value="pay_at_store" />
                <div>
                  <strong>{{ localeStore.dict.checkout.methodPayAtStore }}</strong>
                  <p>{{ localeStore.dict.checkout.methodPayAtStoreDesc }}</p>
                </div>
              </label>
            </div>

            <!-- Mounted Active Payment Gateway Widget once order reservation created -->
            <div v-else class="active-gateway-box">
              <div class="reserved-order-bar">
                <span>{{ localeStore.dict.orders.orderNumberLabel }}:</span>
                <strong class="mono">{{ awaitingPaymentOrder.orderNumber }}</strong>
              </div>

              <MockPaymentPanel
                v-if="checkoutStore.paymentConfig?.provider === 'mock'"
                :order-number="awaitingPaymentOrder.orderNumber"
                :amount-sar="awaitingPaymentOrder.pricing.total"
                :busy="mockBusy"
                @simulate-paid="handleMockPayment"
                @simulate-failed="handleMockPayment"
              />

              <MoyasarPaymentForm
                v-else-if="checkoutStore.paymentConfig"
                :order-number="awaitingPaymentOrder.orderNumber"
                :order-id="awaitingPaymentOrder._id"
                :amount-halalas="awaitingPaymentOrder.pricing.totalHalalas"
                :payment-method="checkoutStore.paymentMethod"
                :payment-config="checkoutStore.paymentConfig"
                :seller-label="legalSellerName"
                @payment-completed="handlePaymentCompleted"
                @payment-error="(msg) => (errorBanner = msg)"
              />
            </div>
          </section>
        </div>

        <!-- Right / End Column: Summary + Primary CTA -->
        <div class="summary-col">
          <CheckoutOrderSummary
            :items="checkoutStore.quote?.items || cartStore.availableItems"
            :totals="checkoutStore.quote?.totals || null"
            :loading="checkoutStore.loadingQuote"
          >
            <template #actions>
              <button
                v-if="!awaitingPaymentOrder"
                type="button"
                class="btn-obsidian submit-cta"
                :disabled="!canSubmitOrder || checkoutStore.placingOrder"
                @click="handlePlaceOrder"
              >
                <span v-if="checkoutStore.placingOrder">
                  {{ localeStore.dict.checkout.placingOrderBtn }}
                </span>
                <span v-else-if="checkoutStore.paymentMethod === 'pay_at_store'">
                  {{ localeStore.dict.checkout.confirmPickupBtn }}
                </span>
                <span v-else>
                  {{ localeStore.dict.checkout.proceedToPaymentBtn }}
                </span>
              </button>
            </template>
          </CheckoutOrderSummary>
        </div>
      </div>
    </main>

    <!-- Minimal Grounded Checkout Footer -->
    <footer class="enclosed-footer">
      <div class="footer-inner">
        <span>© {{ new Date().getFullYear() }} {{ legalSellerName }}</span>
        <span v-if="businessInfo.crNumber" class="mono">
          {{ localeStore.dict.footer.crLabel }} {{ businessInfo.crNumber }}
        </span>
        <span v-if="businessInfo.vatNumber" class="mono">
          {{ localeStore.dict.footer.vatLabel }} {{ businessInfo.vatNumber }}
        </span>
        <span v-if="supportContact.phone" class="mono">{{ supportContact.phone }}</span>
        <span v-if="supportContact.email">{{ supportContact.email }}</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.checkout-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--kz-canvas-bg, #faf9f6);
  color: var(--kz-obsidian, #0a0a0a);
}

.enclosed-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--kz-surface-white, #ffffff);
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.header-inner {
  max-width: 1320px;
  margin: 0 auto;
  padding: 0.9rem 1.25rem;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 1rem;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--kz-obsidian, #0a0a0a);
  text-decoration: none;
  font-size: 0.86rem;
  font-weight: 600;
}

.logo-img {
  height: 30px;
  width: auto;
  display: block;
}

.header-end {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.65rem;
}

.lang-switch-btn {
  padding: 0.35rem 0.65rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.ssl-pill {
  padding: 0.35rem 0.65rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.74rem;
  font-weight: 600;
}

.checkout-main {
  flex: 1;
  max-width: 1320px;
  width: 100%;
  margin: 0 auto;
  padding: 2rem 1.25rem 3.5rem;
  box-sizing: border-box;
}

.state-card {
  padding: 3rem 1.5rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  text-align: center;
}

.checkout-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(320px, 1fr);
  gap: 2rem;
  align-items: start;
}

.forms-col {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.checkout-section {
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--kz-border, #e5e2dc);
}

.step-num {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-gold, #c5a059);
  font-size: 0.82rem;
  font-weight: 700;
}

.section-head h2 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.field-col {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.f-label {
  font-size: 0.8rem;
  font-weight: 600;
}

.f-input {
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  font-size: 0.9rem;
}

.f-input:focus {
  outline: none;
  border-color: var(--kz-gold, #c5a059);
}

.f-hint {
  font-size: 0.75rem;
  color: var(--kz-text-muted, #777777);
}

.fulfillment-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.fulfill-card {
  padding: 0.95rem;
  background: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  text-align: start;
  cursor: pointer;
}

.fulfill-card.active {
  border: 2px solid var(--kz-gold, #c5a059);
  background: var(--kz-surface-stone, #f5f3ef);
}

.fulfill-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}

.fulfill-card p {
  margin: 0;
  font-size: 0.78rem;
  color: var(--kz-text-secondary, #555555);
}

.free-tag {
  padding: 0.15rem 0.45rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-gold, #c5a059);
  font-size: 0.72rem;
  font-weight: 700;
}

.sub-heading {
  margin: 0 0 0.75rem;
  font-size: 0.92rem;
  font-weight: 700;
}

.checkbox-row {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.85rem;
  font-size: 0.82rem;
  cursor: pointer;
}

.branch-list,
.payment-options {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.branch-card,
.pay-option {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.9rem;
  border: 1px solid var(--kz-border, #e5e2dc);
  background: var(--kz-surface-white, #ffffff);
  cursor: pointer;
}

.branch-card.active,
.pay-option.active {
  border-color: var(--kz-gold, #c5a059);
  background: var(--kz-surface-stone, #f5f3ef);
}

.branch-card.disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.branch-info {
  flex: 1;
}

.branch-top {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
}

.branch-addr,
.branch-hours,
.pay-option p {
  margin: 0.25rem 0 0;
  font-size: 0.78rem;
  color: var(--kz-text-secondary, #555555);
}

.branch-ok {
  margin: 0.35rem 0 0;
  font-size: 0.78rem;
  font-weight: 700;
  color: #166534;
}

.branch-missing {
  margin-top: 0.35rem;
  font-size: 0.76rem;
  color: #991b1b;
}

.branch-missing ul {
  margin: 0.2rem 0 0;
  padding-inline-start: 1.1rem;
}

.active-gateway-box {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.reserved-order-bar {
  display: flex;
  justify-content: space-between;
  padding: 0.65rem 0.85rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  font-size: 0.86rem;
}

.btn-obsidian {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 0.95rem 1.25rem;
  background: var(--kz-obsidian, #0a0a0a);
  color: var(--kz-surface-white, #ffffff);
  border: 1px solid var(--kz-obsidian, #0a0a0a);
  border-radius: 0px !important;
  font-size: 0.95rem;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.btn-obsidian:hover:not(:disabled) {
  background: var(--kz-gold, #c5a059);
  border-color: var(--kz-gold, #c5a059);
  color: var(--kz-obsidian, #0a0a0a);
}

.btn-obsidian:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.submit-cta {
  width: 100%;
}

.alert-banner {
  padding: 0.85rem 1rem;
  border: 1px solid;
  font-size: 0.86rem;
}

.alert-warn {
  background: #fffbeb;
  border-color: #fcd34d;
  color: #92400e;
}

.alert-error {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #991b1b;
}

.enclosed-footer {
  background: var(--kz-surface-white, #ffffff);
  border-top: 1px solid var(--kz-border, #e5e2dc);
  padding: 1rem 1.25rem;
}

.footer-inner {
  max-width: 1320px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem 1.5rem;
  font-size: 0.78rem;
  color: var(--kz-text-secondary, #555555);
}

@media (max-width: 960px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }
  .ssl-pill {
    display: none;
  }
}

@media (max-width: 640px) {
  .grid-2,
  .fulfillment-options {
    grid-template-columns: 1fr;
  }
}
</style>
