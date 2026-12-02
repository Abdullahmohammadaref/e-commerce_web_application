<!--
  @view CheckoutView
  @description Enclosed 3-step checkout (Stitch checkout_page): 1) contact details + Saudi national short
  address (lookup, manual fallback, optional map pin), 2) express delivery or store pickup with per-branch
  availability, 3) Moyasar card / Mada / Apple Pay or pay at the store. Totals always come from the server.
-->

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useCheckoutStore, type CheckoutApiError } from '@/stores/checkoutStore'
import { useCartStore } from '@/stores/cartStore'
import { useLocaleStore } from '@/stores/locale'
import { KSA_CITIES } from '@/constants/ksaCities'
import CheckoutOrderSummary from '@/components/checkout/CheckoutOrderSummary.vue'
import AddressMapPicker from '@/components/checkout/AddressMapPicker.vue'
import MoyasarPaymentForm from '@/components/checkout/MoyasarPaymentForm.vue'
import MockPaymentPanel from '@/components/checkout/MockPaymentPanel.vue'
import type { FulfillmentType, PaymentMethod } from '@/types/order'

const router = useRouter()
const checkout = useCheckoutStore()
const cartStore = useCartStore()
const localeStore = useLocaleStore()
const t = localeStore.t

const ready = ref(false)
const fieldErrors = ref<Record<string, string>>({})
const generalError = ref('')
const branchError = ref('')

const FIELD_MESSAGES: Record<string, string> = {
  'customer.name': 'checkout.errorName',
  'customer.email': 'checkout.errorEmail',
  'customer.phone': 'checkout.errorPhone',
  'address.shortCode': 'checkout.errorShortCode',
  'address.city': 'checkout.errorCity',
  'address.district': 'checkout.errorDistrict',
  'address.street': 'checkout.errorStreet',
}

const steps = computed(() => [
  { n: 1 as const, label: t('checkout.stepDetails') },
  { n: 2 as const, label: t('checkout.stepDelivery') },
  { n: 3 as const, label: t('checkout.stepPayment') },
])

const hasItems = computed(() => (checkout.quote?.items ?? []).some((i) => i.isAvailable))

const lookupMessage = computed(() => {
  switch (checkout.lookupStatus) {
    case 'found':
      return t('checkout.lookupFound')
    case 'not_found':
      return t('checkout.lookupNotFound')
    case 'invalid':
      return t('checkout.lookupInvalid')
    case 'rate_limited':
      return t('checkout.lookupRateLimited')
    case 'unavailable':
    case 'disabled':
      return t('checkout.lookupUnavailable')
    default:
      return ''
  }
})

const deliveryFeeLabel = computed(() => {
  const fee =
    checkout.fulfillmentType === 'delivery' && checkout.pricing
      ? checkout.pricing.shippingFee
      : cartStore.shippingFee
  return fee > 0 ? money(fee) : t('checkout.free')
})

const deliveryTitle = computed(() =>
  deliveryFeeLabel.value === t('checkout.free')
    ? t('checkout.freeExpressDelivery')
    : t('checkout.expressDelivery'),
)

const availableMethods = computed(() => {
  const cfg = checkout.paymentConfig?.methods ?? { card: true, applepay: false, pay_at_store: true }
  const list: Array<{ id: PaymentMethod; title: string; desc: string }> = []
  if (cfg.card)
    list.push({ id: 'card', title: t('checkout.payByCard'), desc: t('checkout.payByCardDesc') })
  if (cfg.applepay)
    list.push({ id: 'applepay', title: t('checkout.applePay'), desc: t('checkout.applePayDesc') })
  if (cfg.pay_at_store && checkout.fulfillmentType === 'pickup') {
    list.push({
      id: 'pay_at_store',
      title: t('checkout.payAtStore'),
      desc: t('checkout.payAtStoreDesc'),
    })
  }
  return list
})

const reservationText = computed(() =>
  t('checkout.reservationNote').replace(
    '{minutes}',
    String(checkout.paymentConfig?.reservationMinutes ?? 30),
  ),
)

const payLabel = computed(() => {
  if (checkout.placing) return t('checkout.processing')
  if (checkout.paymentMethod === 'pay_at_store') return t('checkout.placeOrder')
  return checkout.pricing
    ? `${t('checkout.payNow')} · ${money(checkout.pricing.total)}`
    : t('checkout.payNow')
})

const mockConfig = computed(() =>
  checkout.clientConfig?.kind === 'mock' ? checkout.clientConfig : null,
)
const moyasarConfig = computed(() =>
  checkout.clientConfig?.kind === 'moyasar' ? checkout.clientConfig : null,
)

function money(amount: number): string {
  return `${amount.toFixed(2)} ⃁`
}

function errorFor(field: string): string {
  return fieldErrors.value[field] ?? ''
}

function showFieldError(field: string, serverMessage = ''): void {
  const key = FIELD_MESSAGES[field]
  fieldErrors.value = { [field]: key ? t(key) : serverMessage || t('checkout.errorGeneric') }
}

onMounted(async () => {
  await checkout.startCheckout()
  if (!availableMethods.value.some((m) => m.id === checkout.paymentMethod)) {
    checkout.paymentMethod = availableMethods.value[0]?.id ?? 'card'
  }
  ready.value = true
})

function goTo(step: 1 | 2 | 3): void {
  if (step < checkout.step && checkout.attempt) checkout.resetAttempt()
  generalError.value = ''
  checkout.step = step
}

function continueFromDetails(): void {
  fieldErrors.value = {}
  const problem = checkout.validateDetails()
  if (problem) {
    showFieldError(problem)
    return
  }
  checkout.persistForm()
  goTo(2)
  void checkout.refreshQuote()
}

async function chooseFulfillment(type: FulfillmentType): Promise<void> {
  if (checkout.fulfillmentType === type) return
  checkout.fulfillmentType = type
  branchError.value = ''
  if (type === 'delivery' && checkout.paymentMethod === 'pay_at_store')
    checkout.paymentMethod = 'card'
  if (
    type === 'pickup' &&
    checkout.paymentConfig?.methods.pay_at_store &&
    !checkout.paymentConfig.methods.card
  ) {
    checkout.paymentMethod = 'pay_at_store'
  }
  await checkout.refreshQuote()
}

function continueFromDelivery(): void {
  if (checkout.fulfillmentType === 'delivery') {
    const problem = checkout.validateDetails()
    if (problem) {
      goTo(1)
      showFieldError(problem)
      return
    }
  } else if (!checkout.selectedBranch || !checkout.selectedBranch.hasAllItems) {
    branchError.value = t('checkout.errorBranch')
    return
  }
  if (!availableMethods.value.some((m) => m.id === checkout.paymentMethod)) {
    checkout.paymentMethod = availableMethods.value[0]?.id ?? 'card'
  }
  goTo(3)
}

function handleApiError(error: CheckoutApiError | null): void {
  if (!error) {
    generalError.value = t('checkout.errorGeneric')
    return
  }
  switch (error.code) {
    case 'VALIDATION':
      if (error.field === 'pickupWarehouseId') {
        goTo(2)
        branchError.value = t('checkout.errorBranch')
      } else if (error.field.startsWith('customer.') || error.field.startsWith('address.')) {
        goTo(1)
        showFieldError(error.field, error.message)
      } else {
        generalError.value = error.message
      }
      break
    case 'PRICE_CHANGED':
      generalError.value = t('checkout.errorPriceChanged')
      break
    case 'STOCK_CHANGED':
    case 'CART_CHANGED':
    case 'EMPTY_CART':
      generalError.value = t('checkout.errorStockChanged')
      break
    case 'BRANCH_UNAVAILABLE':
      goTo(2)
      branchError.value = t('checkout.errorBranch')
      break
    case 'PAYMENT_PROVIDER_ERROR':
      generalError.value = t('checkout.errorPaymentProvider')
      break
    case 'PAYMENT_METHOD_DISABLED':
      generalError.value = t('checkout.errorMethodDisabled')
      break
    default:
      generalError.value = t('checkout.errorGeneric')
  }
}

async function pay(): Promise<void> {
  generalError.value = ''
  const result = await checkout.placeOrder()
  if (!result) {
    handleApiError(checkout.apiError)
    return
  }
  if (result.order.status !== 'pending_payment') {
    const orderNumber = result.order.orderNumber
    await checkout.finishOrder()
    await router.push({ name: 'checkout-success', query: { order: orderNumber } })
  }
}

async function onMockComplete(outcome: 'approve' | 'decline'): Promise<void> {
  const config = mockConfig.value
  if (!config) return
  const path = await checkout.completeMockPayment(config.intentId, outcome)
  if (path) await router.push(path)
  else generalError.value = t('checkout.errorGeneric')
}

function onLookup(): void {
  void checkout.lookupShortCode()
}
</script>

<template>
  <div class="checkout-page">
    <header class="checkout-header">
      <RouterLink to="/" class="brand-link" aria-label="Karizma Middle East">
        <img src="@/assets/images/karizma_logo.svg" alt="Karizma Middle East" class="brand-logo" />
      </RouterLink>
      <p class="secure-badge">
        <span class="material-symbols-outlined" aria-hidden="true">lock</span>
        {{ t('checkout.secureCheckout') }}
      </p>
      <div class="header-actions">
        <button type="button" class="lang-btn" @click="localeStore.toggleLocale()">
          {{ localeStore.currentLocale === 'ar' ? 'English' : 'العربية' }}
        </button>
        <RouterLink to="/cart" class="back-link">{{ t('checkout.backToCart') }}</RouterLink>
      </div>
    </header>

    <ol class="stepper" aria-label="Checkout steps">
      <li
        v-for="s in steps"
        :key="s.n"
        class="step"
        :class="{ active: checkout.step === s.n, done: checkout.step > s.n }"
        :aria-current="checkout.step === s.n ? 'step' : undefined"
      >
        <span class="step-index mono">{{ s.n }}</span>
        <span class="step-label">{{ s.label }}</span>
      </li>
    </ol>

    <div class="checkout-grid">
      <main class="checkout-main">
        <p v-if="ready && !hasItems" class="panel empty-panel">
          {{ t('checkout.emptyCart') }}
          <RouterLink to="/products" class="inline-link">{{
            t('orderCopy.continueShopping')
          }}</RouterLink>
        </p>

        <p v-if="generalError" class="alert" role="alert">{{ generalError }}</p>

        <!-- STEP 1: details + national address -->
        <section v-show="checkout.step === 1" class="panel">
          <h2 class="panel-title">{{ t('checkout.contactTitle') }}</h2>
          <div class="field-grid two">
            <label class="field">
              <span class="field-label">{{ t('checkout.fullName') }}</span>
              <input
                v-model="checkout.form.name"
                type="text"
                autocomplete="name"
                :class="{ invalid: errorFor('customer.name') }"
              />
              <span v-if="errorFor('customer.name')" class="field-error">{{
                errorFor('customer.name')
              }}</span>
            </label>
            <label class="field">
              <span class="field-label">{{ t('checkout.mobile') }}</span>
              <input
                v-model="checkout.form.phone"
                type="tel"
                dir="ltr"
                inputmode="tel"
                autocomplete="tel"
                placeholder="05XXXXXXXX"
                :class="{ invalid: errorFor('customer.phone') }"
              />
              <span class="field-hint">{{ t('checkout.mobileHint') }}</span>
              <span v-if="errorFor('customer.phone')" class="field-error">{{
                errorFor('customer.phone')
              }}</span>
            </label>
          </div>
          <label class="field">
            <span class="field-label">{{ t('checkout.email') }}</span>
            <input
              v-model="checkout.form.email"
              type="email"
              dir="ltr"
              autocomplete="email"
              :class="{ invalid: errorFor('customer.email') }"
            />
            <span class="field-hint">{{ t('checkout.emailHint') }}</span>
            <span v-if="errorFor('customer.email')" class="field-error">{{
              errorFor('customer.email')
            }}</span>
          </label>

          <div class="segmented" role="radiogroup" :aria-label="t('checkout.deliveryTitle')">
            <button
              type="button"
              role="radio"
              :aria-checked="checkout.fulfillmentType === 'delivery'"
              :class="{ selected: checkout.fulfillmentType === 'delivery' }"
              @click="chooseFulfillment('delivery')"
            >
              <span class="material-symbols-outlined" aria-hidden="true">local_shipping</span>
              {{ t('checkout.expressDelivery') }}
            </button>
            <button
              type="button"
              role="radio"
              :aria-checked="checkout.fulfillmentType === 'pickup'"
              :class="{ selected: checkout.fulfillmentType === 'pickup' }"
              @click="chooseFulfillment('pickup')"
            >
              <span class="material-symbols-outlined" aria-hidden="true">storefront</span>
              {{ t('checkout.storePickup') }}
            </button>
          </div>

          <template v-if="checkout.fulfillmentType === 'delivery'">
            <h2 class="panel-title">{{ t('checkout.addressTitle') }}</h2>
            <p class="panel-note">{{ t('checkout.addressRequiredNote') }}</p>

            <div class="field">
              <span class="field-label">{{ t('checkout.shortCode') }}</span>
              <div class="inline-row">
                <input
                  v-model="checkout.form.shortCode"
                  type="text"
                  dir="ltr"
                  maxlength="10"
                  placeholder="RRRD2929"
                  class="mono uppercase"
                  :class="{ invalid: errorFor('address.shortCode') }"
                  @keydown.enter.prevent="onLookup"
                  @blur="checkout.persistForm()"
                />
                <button
                  type="button"
                  class="btn-secondary"
                  :disabled="checkout.lookupStatus === 'loading'"
                  @click="onLookup"
                >
                  {{ t('checkout.lookupButton') }}
                </button>
              </div>
              <span class="field-hint">{{ t('checkout.shortCodeHint') }}</span>
              <span
                v-if="lookupMessage"
                class="lookup-msg"
                :class="{ ok: checkout.lookupStatus === 'found' }"
                >{{ lookupMessage }}</span
              >
              <span v-if="errorFor('address.shortCode')" class="field-error">{{
                errorFor('address.shortCode')
              }}</span>
            </div>

            <div class="field-grid two">
              <label class="field">
                <span class="field-label">{{ t('checkout.city') }}</span>
                <select
                  v-model="checkout.form.cityCode"
                  :class="{ invalid: errorFor('address.city') }"
                >
                  <option value="" disabled>{{ t('checkout.cityPlaceholder') }}</option>
                  <option v-for="city in KSA_CITIES" :key="city.code" :value="city.code">
                    {{ localeStore.localize(city.name) }}
                  </option>
                </select>
                <span v-if="errorFor('address.city')" class="field-error">{{
                  errorFor('address.city')
                }}</span>
              </label>
              <label class="field">
                <span class="field-label">{{ t('checkout.district') }}</span>
                <input
                  v-model="checkout.form.district"
                  type="text"
                  :class="{ invalid: errorFor('address.district') }"
                />
                <span v-if="errorFor('address.district')" class="field-error">{{
                  errorFor('address.district')
                }}</span>
              </label>
            </div>
            <label class="field">
              <span class="field-label">{{ t('checkout.street') }}</span>
              <input
                v-model="checkout.form.street"
                type="text"
                autocomplete="address-line1"
                :class="{ invalid: errorFor('address.street') }"
              />
              <span v-if="errorFor('address.street')" class="field-error">{{
                errorFor('address.street')
              }}</span>
            </label>
            <div class="field-grid three">
              <label class="field">
                <span class="field-label"
                  >{{ t('checkout.buildingNumber') }} <em>({{ t('checkout.optional') }})</em></span
                >
                <input
                  v-model="checkout.form.buildingNumber"
                  type="text"
                  dir="ltr"
                  inputmode="numeric"
                  maxlength="10"
                />
              </label>
              <label class="field">
                <span class="field-label"
                  >{{ t('checkout.postCode') }} <em>({{ t('checkout.optional') }})</em></span
                >
                <input
                  v-model="checkout.form.postCode"
                  type="text"
                  dir="ltr"
                  inputmode="numeric"
                  maxlength="10"
                  autocomplete="postal-code"
                />
              </label>
              <label class="field">
                <span class="field-label"
                  >{{ t('checkout.additionalNumber') }}
                  <em>({{ t('checkout.optional') }})</em></span
                >
                <input
                  v-model="checkout.form.additionalNumber"
                  type="text"
                  dir="ltr"
                  inputmode="numeric"
                  maxlength="10"
                />
              </label>
            </div>
            <label class="field">
              <span class="field-label"
                >{{ t('checkout.notes') }} <em>({{ t('checkout.optional') }})</em></span
              >
              <textarea v-model="checkout.form.notes" rows="2" maxlength="300"></textarea>
            </label>

            <AddressMapPicker v-model="checkout.form.location" @pin="checkout.reverseLookup" />
          </template>

          <div class="panel-actions">
            <button
              type="button"
              class="btn-primary"
              :disabled="!hasItems"
              @click="continueFromDetails"
            >
              {{ t('checkout.continue') }}
            </button>
          </div>
        </section>

        <!-- STEP 2: delivery or pickup -->
        <section v-show="checkout.step === 2" class="panel">
          <div class="recap">
            <div>
              <p class="recap-strong">
                {{ checkout.form.name }} · <span dir="ltr">{{ checkout.form.phone }}</span>
              </p>
              <p v-if="checkout.fulfillmentType === 'delivery'" class="recap-muted">
                {{ checkout.form.shortCode }} — {{ checkout.form.street }},
                {{ checkout.form.district }},
                {{ checkout.selectedCity ? localeStore.localize(checkout.selectedCity.name) : '' }}
              </p>
            </div>
            <button type="button" class="text-btn" @click="goTo(1)">
              {{ t('checkout.edit') }}
            </button>
          </div>

          <h2 class="panel-title">{{ t('checkout.deliveryTitle') }}</h2>
          <div class="option-list" role="radiogroup">
            <button
              type="button"
              role="radio"
              class="option-card"
              :aria-checked="checkout.fulfillmentType === 'delivery'"
              :class="{ selected: checkout.fulfillmentType === 'delivery' }"
              @click="chooseFulfillment('delivery')"
            >
              <span class="option-radio" aria-hidden="true"></span>
              <span class="option-body">
                <span class="option-title">{{ deliveryTitle }}</span>
                <span class="option-desc">{{ t('checkout.expressDeliveryDesc') }}</span>
              </span>
              <span class="option-price mono">{{ deliveryFeeLabel }}</span>
            </button>
            <button
              type="button"
              role="radio"
              class="option-card"
              :aria-checked="checkout.fulfillmentType === 'pickup'"
              :class="{ selected: checkout.fulfillmentType === 'pickup' }"
              @click="chooseFulfillment('pickup')"
            >
              <span class="option-radio" aria-hidden="true"></span>
              <span class="option-body">
                <span class="option-title">{{ t('checkout.storePickup') }}</span>
                <span class="option-desc">{{ t('checkout.storePickupDesc') }}</span>
              </span>
              <span class="option-price mono">{{ t('checkout.free') }}</span>
            </button>
          </div>

          <div v-if="checkout.fulfillmentType === 'pickup'" class="branch-block">
            <h3 class="sub-title">{{ t('checkout.chooseBranch') }}</h3>
            <p v-if="checkout.pickupBranches.length === 0" class="panel-note">
              {{ t('checkout.noBranches') }}
            </p>
            <div class="option-list">
              <label
                v-for="branch in checkout.pickupBranches"
                :key="branch.warehouseId"
                class="option-card branch"
                :class="{
                  selected: checkout.pickupWarehouseId === branch.warehouseId,
                  disabled: !branch.hasAllItems,
                }"
              >
                <input
                  v-model="checkout.pickupWarehouseId"
                  type="radio"
                  name="branch"
                  class="sr-only"
                  :value="branch.warehouseId"
                  :disabled="!branch.hasAllItems"
                  @change="branchError = ''"
                />
                <span class="option-radio" aria-hidden="true"></span>
                <span class="option-body">
                  <span class="option-title">{{ localeStore.localize(branch.name) }}</span>
                  <span class="option-desc">{{ localeStore.localize(branch.city) }}</span>
                </span>
                <span class="stock-flag" :class="{ ok: branch.hasAllItems }">
                  {{
                    branch.hasAllItems
                      ? t('checkout.branchHasItems')
                      : t('checkout.branchMissingItems')
                  }}
                </span>
              </label>
            </div>
            <p v-if="branchError" class="field-error">{{ branchError }}</p>
          </div>

          <div class="panel-actions split">
            <button type="button" class="btn-secondary" @click="goTo(1)">
              {{ t('checkout.back') }}
            </button>
            <button type="button" class="btn-primary" @click="continueFromDelivery">
              {{ t('checkout.continue') }}
            </button>
          </div>
        </section>

        <!-- STEP 3: payment -->
        <section v-show="checkout.step === 3" class="panel">
          <div class="recap">
            <div>
              <p class="recap-strong">
                {{
                  checkout.fulfillmentType === 'pickup' ? t('checkout.storePickup') : deliveryTitle
                }}
              </p>
              <p class="recap-muted">
                <template v-if="checkout.fulfillmentType === 'pickup' && checkout.selectedBranch">
                  {{ localeStore.localize(checkout.selectedBranch.name) }}
                </template>
                <template v-else
                  >{{ checkout.form.shortCode }} — {{ checkout.form.district }}</template
                >
              </p>
            </div>
            <button type="button" class="text-btn" @click="goTo(2)">
              {{ t('checkout.edit') }}
            </button>
          </div>

          <h2 class="panel-title">{{ t('checkout.paymentTitle') }}</h2>

          <template v-if="!checkout.clientConfig || checkout.clientConfig.kind === 'store_counter'">
            <div class="option-list" role="radiogroup">
              <label
                v-for="method in availableMethods"
                :key="method.id"
                class="option-card"
                :class="{ selected: checkout.paymentMethod === method.id }"
              >
                <input
                  v-model="checkout.paymentMethod"
                  type="radio"
                  name="payment"
                  class="sr-only"
                  :value="method.id"
                />
                <span class="option-radio" aria-hidden="true"></span>
                <span class="option-body">
                  <span class="option-title">{{ method.title }}</span>
                  <span class="option-desc">{{ method.desc }}</span>
                </span>
                <span v-if="method.id === 'card'" class="card-marks mono">mada · VISA · MC</span>
              </label>
            </div>
            <p v-if="checkout.paymentMethod !== 'pay_at_store'" class="panel-note">
              {{ reservationText }}
            </p>
            <div class="panel-actions split">
              <button type="button" class="btn-secondary" @click="goTo(2)">
                {{ t('checkout.back') }}
              </button>
              <button
                type="button"
                class="btn-primary pay-btn"
                :disabled="checkout.placing || !hasItems || checkout.quoteLoading"
                @click="pay"
              >
                {{ payLabel }}
              </button>
            </div>
          </template>

          <div v-else class="payment-stage">
            <p class="panel-note">{{ reservationText }}</p>
            <MoyasarPaymentForm
              v-if="moyasarConfig"
              :config="moyasarConfig"
              @error="generalError = $event"
            />
            <MockPaymentPanel
              v-else-if="mockConfig"
              :config="mockConfig"
              @complete="onMockComplete"
            />
            <div class="panel-actions">
              <button type="button" class="btn-secondary" @click="goTo(2)">
                {{ t('checkout.back') }}
              </button>
            </div>
          </div>
        </section>
      </main>

      <CheckoutOrderSummary
        :quote="checkout.quote"
        :loading="checkout.quoteLoading"
        :fulfillment-type="checkout.fulfillmentType"
      />
    </div>
  </div>
</template>

<style scoped>
.checkout-page {
  min-height: 100vh;
  background: var(--kz-canvas-bg);
  padding-bottom: 4rem;
}

.checkout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem clamp(1rem, 4vw, 3rem);
  background: var(--kz-surface-white);
  border-bottom: 1px solid var(--kz-border);
}

.brand-logo {
  height: 34px;
  width: auto;
}

.secure-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.lang-btn,
.back-link {
  font-size: 0.82rem;
  color: var(--kz-text-secondary);
  text-decoration: underline;
}

.stepper {
  list-style: none;
  display: flex;
  justify-content: center;
  gap: clamp(0.5rem, 3vw, 2.5rem);
  padding: 1.5rem 1rem 0.5rem;
}

.step {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--kz-text-muted);
  font-size: 0.85rem;
}

.step-index {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-white);
}

.step.active,
.step.done {
  color: var(--kz-text-primary);
  font-weight: 600;
}

.step.active .step-index {
  background: var(--kz-obsidian);
  border-color: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.step.done .step-index {
  border-color: var(--kz-gold);
  background: var(--kz-gold);
  color: var(--kz-obsidian);
}

.checkout-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 2rem;
  max-width: 1180px;
  margin: 1.5rem auto 0;
  padding: 0 clamp(1rem, 3vw, 2rem);
  align-items: start;
}

.panel {
  background: var(--kz-surface-white);
  border: 1px solid var(--kz-border);
  padding: clamp(1.25rem, 3vw, 2rem);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.empty-panel {
  display: block;
  margin-bottom: 1rem;
}

.panel-title {
  font-family: var(--kz-font-serif);
  font-size: 1.2rem;
  font-weight: 600;
  margin-top: 0.5rem;
}

.sub-title {
  font-size: 0.95rem;
  font-weight: 700;
}

.panel-note {
  font-size: 0.82rem;
  color: var(--kz-text-secondary);
  line-height: 1.6;
}

.field-grid {
  display: grid;
  gap: 1rem;
}

.field-grid.two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.field-grid.three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--kz-text-secondary);
}

.field-label em {
  font-style: normal;
  font-weight: 400;
  color: var(--kz-text-muted);
}

.field input,
.field select,
.field textarea,
.inline-row input {
  width: 100%;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-white);
  font-size: 0.95rem;
  color: var(--kz-text-primary);
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  outline: 2px solid var(--kz-gold);
  outline-offset: -1px;
}

.field .invalid,
.inline-row .invalid {
  border-color: #c62828;
}

.field-hint {
  font-size: 0.75rem;
  color: var(--kz-text-muted);
}

.field-error {
  font-size: 0.78rem;
  color: #c62828;
}

.lookup-msg {
  font-size: 0.8rem;
  color: #b26a00;
}

.lookup-msg.ok {
  color: #2e7d32;
}

.inline-row {
  display: flex;
  gap: 0.6rem;
}

.uppercase {
  text-transform: uppercase;
}

.mono {
  font-family: var(--kz-font-mono);
}

.segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border: 1px solid var(--kz-border);
  margin-top: 0.5rem;
}

.segmented button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.85rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--kz-text-secondary);
  background: var(--kz-surface-white);
}

.segmented button + button {
  border-inline-start: 1px solid var(--kz-border);
}

.segmented button.selected {
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.option-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.option-card {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  width: 100%;
  padding: 1rem;
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-white);
  text-align: start;
  cursor: pointer;
}

.option-card.selected {
  border-color: var(--kz-obsidian);
  box-shadow: inset 0 0 0 1px var(--kz-obsidian);
}

.option-card.disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.option-radio {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  border: 1px solid var(--kz-text-muted);
}

.option-card.selected .option-radio {
  background: var(--kz-obsidian);
  border-color: var(--kz-obsidian);
  box-shadow: inset 0 0 0 3px var(--kz-surface-white);
}

.option-body {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  flex: 1 1 auto;
}

.option-title {
  font-size: 0.95rem;
  font-weight: 700;
}

.option-desc {
  font-size: 0.8rem;
  color: var(--kz-text-secondary);
}

.option-price {
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
}

.card-marks {
  font-size: 0.7rem;
  color: var(--kz-text-muted);
  white-space: nowrap;
}

.stock-flag {
  font-size: 0.75rem;
  color: #b26a00;
  text-align: end;
}

.stock-flag.ok {
  color: #2e7d32;
}

.branch-block {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.recap {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 1rem;
  background: var(--kz-surface-stone);
  border: 1px solid var(--kz-border);
}

.recap-strong {
  font-weight: 700;
  font-size: 0.9rem;
}

.recap-muted {
  font-size: 0.82rem;
  color: var(--kz-text-secondary);
  margin-top: 0.2rem;
}

.text-btn {
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: underline;
  align-self: flex-start;
}

.panel-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.panel-actions.split {
  justify-content: space-between;
}

.btn-primary,
.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.85rem 1.4rem;
  font-size: 0.92rem;
  font-weight: 600;
  border: 1px solid var(--kz-obsidian);
  white-space: nowrap;
}

.btn-primary {
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
}

.btn-primary:hover:not(:disabled) {
  background: var(--kz-gold);
  border-color: var(--kz-gold);
  color: var(--kz-obsidian);
}

.btn-secondary {
  background: var(--kz-surface-white);
  color: var(--kz-obsidian);
}

.btn-primary:disabled,
.btn-secondary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.pay-btn {
  min-width: 220px;
}

.payment-stage {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.alert {
  padding: 0.85rem 1rem;
  margin-bottom: 1rem;
  background: #ffebee;
  border: 1px solid #f3c2c2;
  color: #8e1c1c;
  font-size: 0.88rem;
}

.inline-link {
  text-decoration: underline;
  font-weight: 600;
  margin-inline-start: 0.35rem;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (max-width: 960px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .field-grid.two,
  .field-grid.three {
    grid-template-columns: 1fr;
  }

  .secure-badge {
    display: none;
  }

  .step-label {
    display: none;
  }

  .panel-actions.split {
    flex-direction: column-reverse;
  }
}
</style>
