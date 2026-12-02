/**
 * @file checkoutStore.ts
 * @description Pinia store for the enclosed 3-step checkout: customer + national address form, server quote
 * (re-priced from the server cart), payment config, idempotent order creation (checkout attempt id),
 * payment retry, mock payment completion, verification after the provider redirect, and the per-tab
 * attempt snapshot the callback / success / failed pages continue from.
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useAuthStore } from './authStore'
import { useCartStore } from './cartStore'
import { useLocaleStore } from './locale'
import { KSA_CITIES, findCityByName } from '@/constants/ksaCities'
import type {
  CheckoutAttemptSnapshot,
  CheckoutQuote,
  CreateOrderPayload,
  CreateOrderResponse,
  FulfillmentType,
  GeoPoint,
  NationalAddressLookup,
  PaymentClientConfig,
  PaymentConfig,
  PaymentMethod,
  VerifyPaymentResponse,
} from '@/types/order'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const ATTEMPT_KEY = 'kz_checkout_attempt'
const FORM_KEY = 'kz_checkout_form'

export interface CheckoutForm {
  name: string
  email: string
  phone: string
  shortCode: string
  cityCode: string
  district: string
  street: string
  buildingNumber: string
  postCode: string
  additionalNumber: string
  notes: string
  location: GeoPoint | null
}

export interface CheckoutApiError {
  code: string
  field: string
  message: string
}

const SHORT_CODE_PATTERN = /^[A-Z]{4}\d{4}$/

export function normalizeShortCode(raw: string): string {
  return raw.toUpperCase().replace(/[\s-]+/g, '')
}

export function normalizeSaudiMobile(raw: string): string | null {
  let digits = raw.replace(/[\s()-]/g, '')
  if (digits.startsWith('+')) digits = digits.slice(1)
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (!/^\d+$/.test(digits)) return null
  if (digits.startsWith('966')) digits = digits.slice(3)
  if (digits.startsWith('0')) digits = digits.slice(1)
  return /^5\d{8}$/.test(digits) ? `+966${digits}` : null
}

function emptyForm(): CheckoutForm {
  return {
    name: '',
    email: '',
    phone: '',
    shortCode: '',
    cityCode: '',
    district: '',
    street: '',
    buildingNumber: '',
    postCode: '',
    additionalNumber: '',
    notes: '',
    location: null,
  }
}

function readSession<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeSession(key: string, value: unknown): void {
  try {
    if (value === null) window.sessionStorage.removeItem(key)
    else window.sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage may be unavailable (private mode); the flow still works within the page.
  }
}

async function readJson(res: Response): Promise<Record<string, unknown>> {
  try {
    const data: unknown = await res.json()
    return data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

function toApiError(data: Record<string, unknown>, fallback: string): CheckoutApiError {
  return {
    code: typeof data.code === 'string' ? data.code : 'ERROR',
    field: typeof data.field === 'string' ? data.field : '',
    message: typeof data.message === 'string' ? data.message : fallback,
  }
}

export const useCheckoutStore = defineStore('checkout', () => {
  const authStore = useAuthStore()
  const cartStore = useCartStore()
  const localeStore = useLocaleStore()

  const step = ref<1 | 2 | 3>(1)
  const form = ref<CheckoutForm>({
    ...emptyForm(),
    ...readSession<Partial<CheckoutForm>>(FORM_KEY),
  })
  const fulfillmentType = ref<FulfillmentType>('delivery')
  const pickupWarehouseId = ref('')
  const paymentMethod = ref<PaymentMethod>('card')

  const quote = ref<CheckoutQuote | null>(null)
  const quoteLoading = ref(false)
  const paymentConfig = ref<PaymentConfig | null>(null)
  const attempt = ref<CheckoutAttemptSnapshot | null>(
    readSession<CheckoutAttemptSnapshot>(ATTEMPT_KEY),
  )
  const clientConfig = ref<PaymentClientConfig | null>(null)
  const placing = ref(false)
  const apiError = ref<CheckoutApiError | null>(null)

  const lookupStatus = ref<NationalAddressLookup['status'] | 'idle' | 'loading'>('idle')

  const selectedCity = computed(
    () => KSA_CITIES.find((c) => c.code === form.value.cityCode) ?? null,
  )
  const pricing = computed(() => quote.value?.pricing ?? null)
  const pickupBranches = computed(() => quote.value?.pickupBranches ?? [])
  const selectedBranch = computed(
    () => pickupBranches.value.find((b) => b.warehouseId === pickupWarehouseId.value) ?? null,
  )

  function persistForm(): void {
    writeSession(FORM_KEY, form.value)
  }

  function setAttempt(next: CheckoutAttemptSnapshot | null): void {
    attempt.value = next
    writeSession(ATTEMPT_KEY, next)
  }

  function prefillFromAccount(): void {
    const user = authStore.user
    if (!user) return
    if (!form.value.name)
      form.value.name = localeStore.currentLocale === 'ar' && user.nameAr ? user.nameAr : user.name
    if (!form.value.email) form.value.email = user.email
    if (!form.value.phone && user.phone) form.value.phone = user.phone
  }

  async function loadPaymentConfig(): Promise<void> {
    try {
      const res = await fetch(`${API_BASE}/api/orders/payment-config`)
      if (res.ok) paymentConfig.value = (await res.json()) as PaymentConfig
    } catch {
      paymentConfig.value = null
    }
  }

  async function refreshQuote(shownTotal?: number): Promise<CheckoutQuote | null> {
    quoteLoading.value = true
    try {
      const res = await fetch(`${API_BASE}/api/orders/quote`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({
          fulfillmentType: fulfillmentType.value,
          ...(shownTotal !== undefined ? { shownTotal } : {}),
        }),
      })
      authStore.captureGuestSession(res)
      if (res.ok) {
        quote.value = (await res.json()) as CheckoutQuote
      }
      return quote.value
    } catch {
      return quote.value
    } finally {
      quoteLoading.value = false
    }
  }

  /** Runs the existing cart sync so the server cart matches what the shopper sees, then prices it. */
  async function startCheckout(): Promise<void> {
    apiError.value = null
    prefillFromAccount()
    await Promise.all([cartStore.syncCart(), loadPaymentConfig()])
    await refreshQuote()
  }

  async function lookupShortCode(): Promise<NationalAddressLookup['status']> {
    const code = normalizeShortCode(form.value.shortCode)
    form.value.shortCode = code
    if (!SHORT_CODE_PATTERN.test(code)) {
      lookupStatus.value = 'invalid'
      return 'invalid'
    }
    lookupStatus.value = 'loading'
    try {
      const res = await fetch(
        `${API_BASE}/api/address/lookup?shortCode=${encodeURIComponent(code)}`,
        {
          headers: authStore.getSessionHeaders(),
        },
      )
      if (res.status === 429) {
        lookupStatus.value = 'rate_limited'
        return 'rate_limited'
      }
      const data = (await res.json()) as NationalAddressLookup
      lookupStatus.value = data.status
      if (data.status === 'found' && data.address) {
        const a = data.address
        const city = findCityByName(a.city.en) ?? findCityByName(a.city.ar)
        if (city) form.value.cityCode = city.code
        const isAr = localeStore.currentLocale === 'ar'
        form.value.district =
          (isAr ? a.district.ar : a.district.en) || a.district.en || a.district.ar
        form.value.street = (isAr ? a.street.ar : a.street.en) || a.street.en || a.street.ar
        form.value.buildingNumber = a.buildingNumber
        form.value.postCode = a.postCode
        form.value.additionalNumber = a.additionalNumber
        if (a.location && !form.value.location) form.value.location = a.location
        persistForm()
      }
      return data.status
    } catch {
      lookupStatus.value = 'unavailable'
      return 'unavailable'
    }
  }

  /** Map pin → address (the backend only answers when the SPL provider is on); fills empty fields only. */
  async function reverseLookup(point: GeoPoint): Promise<void> {
    persistForm()
    try {
      const res = await fetch(
        `${API_BASE}/api/address/reverse?lat=${encodeURIComponent(point.lat)}&lng=${encodeURIComponent(point.lng)}`,
        { headers: authStore.getSessionHeaders() },
      )
      if (!res.ok) return
      const data = (await res.json()) as NationalAddressLookup
      if (data.status !== 'found' || !data.address) return
      const a = data.address
      const isAr = localeStore.currentLocale === 'ar'
      const city = findCityByName(a.city.en) ?? findCityByName(a.city.ar)
      if (!form.value.cityCode && city) form.value.cityCode = city.code
      if (!form.value.district)
        form.value.district = (isAr ? a.district.ar : a.district.en) || a.district.ar
      if (!form.value.street) form.value.street = (isAr ? a.street.ar : a.street.en) || a.street.ar
      if (!form.value.buildingNumber) form.value.buildingNumber = a.buildingNumber
      if (!form.value.postCode) form.value.postCode = a.postCode
      persistForm()
    } catch {
      // Reverse lookup is a convenience only; manual entry always works.
    }
  }

  /** Client-side checks mirroring the server rules; returns the first problem field or ''. */
  function validateDetails(): string {
    const f = form.value
    if (f.name.trim().length < 2) return 'customer.name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) return 'customer.email'
    if (!normalizeSaudiMobile(f.phone)) return 'customer.phone'
    if (fulfillmentType.value === 'delivery') {
      if (!SHORT_CODE_PATTERN.test(normalizeShortCode(f.shortCode))) return 'address.shortCode'
      if (!selectedCity.value) return 'address.city'
      if (!f.district.trim()) return 'address.district'
      if (!f.street.trim()) return 'address.street'
    }
    return ''
  }

  function buildPayload(checkoutAttemptId: string): CreateOrderPayload {
    const f = form.value
    const city = selectedCity.value
    return {
      checkoutAttemptId,
      customer: {
        name: f.name.trim(),
        email: f.email.trim(),
        phone: normalizeSaudiMobile(f.phone) ?? f.phone,
      },
      fulfillmentType: fulfillmentType.value,
      ...(fulfillmentType.value === 'pickup'
        ? { pickupWarehouseId: pickupWarehouseId.value }
        : {
            address: {
              shortCode: normalizeShortCode(f.shortCode),
              city: city ? { ...city.name } : { ar: '', en: '' },
              district: f.district.trim(),
              street: f.street.trim(),
              buildingNumber: f.buildingNumber.trim(),
              postCode: f.postCode.trim(),
              additionalNumber: f.additionalNumber.trim(),
              notes: f.notes.trim(),
              location: f.location,
            },
          }),
      paymentMethod: paymentMethod.value,
      expectedTotal: quote.value?.pricing.total ?? 0,
      locale: localeStore.currentLocale,
    }
  }

  async function submitOrder(payload: CreateOrderPayload): Promise<CreateOrderResponse | null> {
    placing.value = true
    apiError.value = null
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify(payload),
      })
      authStore.captureGuestSession(res)
      const data = await readJson(res)
      if (!res.ok) {
        apiError.value = toApiError(data, 'Could not place the order')
        if (data.quote && typeof data.quote === 'object') quote.value = data.quote as CheckoutQuote
        return null
      }
      const response = data as unknown as CreateOrderResponse
      setAttempt({
        checkoutAttemptId: payload.checkoutAttemptId,
        orderNumber: response.order.orderNumber,
        trackingToken: response.trackingToken,
        claimToken: response.claimToken,
        existingAccount: response.existingAccount,
        email: payload.customer.email,
        payload,
      })
      clientConfig.value = response.payment.clientConfig
      return response
    } catch {
      apiError.value = { code: 'NETWORK', field: '', message: 'Network error' }
      return null
    } finally {
      placing.value = false
    }
  }

  /** Places the order (or reuses the same attempt id when the shopper presses Pay again). */
  async function placeOrder(): Promise<CreateOrderResponse | null> {
    // Reuse the stored attempt (same order, same stock hold) only when nothing the shopper entered
    // has changed; otherwise the server would hand back the old order with the old details.
    const fresh = buildPayload(crypto.randomUUID())
    const previous = attempt.value?.payload
    const sameDetails =
      previous !== undefined &&
      JSON.stringify({ ...previous, checkoutAttemptId: '', expectedTotal: 0, locale: 'ar' }) ===
        JSON.stringify({ ...fresh, checkoutAttemptId: '', expectedTotal: 0, locale: 'ar' })
    const payload =
      sameDetails && attempt.value
        ? { ...fresh, checkoutAttemptId: attempt.value.checkoutAttemptId }
        : fresh
    return submitOrder(payload)
  }

  /** Re-sends the stored attempt (same order) to get a fresh payment session after a decline. */
  async function retryPayment(): Promise<CreateOrderResponse | null> {
    if (!attempt.value) return null
    return submitOrder(attempt.value.payload)
  }

  /** Forget the current attempt so the next Pay creates a new order (after editing details). */
  function resetAttempt(): void {
    setAttempt(null)
    clientConfig.value = null
  }

  async function completeMockPayment(
    intentId: string,
    outcome: 'approve' | 'decline',
  ): Promise<string | null> {
    try {
      const res = await fetch(
        `${API_BASE}/api/payments/mock/${encodeURIComponent(intentId)}/complete`,
        {
          method: 'POST',
          headers: authStore.getSessionHeaders(true),
          body: JSON.stringify({ outcome }),
        },
      )
      const data = await readJson(res)
      return res.ok && typeof data.redirectPath === 'string' ? data.redirectPath : null
    } catch {
      return null
    }
  }

  async function verifyPayment(
    orderNumber: string,
    paymentId: string,
  ): Promise<VerifyPaymentResponse | CheckoutApiError> {
    try {
      const res = await fetch(
        `${API_BASE}/api/orders/${encodeURIComponent(orderNumber)}/verify-payment`,
        {
          method: 'POST',
          headers: authStore.getSessionHeaders(true),
          body: JSON.stringify({ paymentId }),
        },
      )
      const data = await readJson(res)
      if (!res.ok) return toApiError(data, 'Could not confirm the payment')
      const result = data as unknown as VerifyPaymentResponse
      if (result.result === 'confirmed' && attempt.value?.orderNumber === orderNumber) {
        setAttempt({
          ...attempt.value,
          trackingToken: result.trackingToken ?? attempt.value.trackingToken,
          claimToken: result.claimToken ?? attempt.value.claimToken,
          existingAccount: result.existingAccount,
        })
      }
      return result
    } catch {
      return { code: 'NETWORK', field: '', message: 'Network error' }
    }
  }

  /** After a confirmed order: empty the cart and the saved form, keep the attempt for the success page. */
  async function finishOrder(): Promise<void> {
    await cartStore.clearCart()
    form.value = emptyForm()
    writeSession(FORM_KEY, null)
    step.value = 1
    clientConfig.value = null
  }

  return {
    step,
    form,
    fulfillmentType,
    pickupWarehouseId,
    paymentMethod,
    quote,
    quoteLoading,
    paymentConfig,
    attempt,
    clientConfig,
    placing,
    apiError,
    lookupStatus,
    selectedCity,
    pricing,
    pickupBranches,
    selectedBranch,
    persistForm,
    startCheckout,
    loadPaymentConfig,
    refreshQuote,
    lookupShortCode,
    reverseLookup,
    validateDetails,
    placeOrder,
    retryPayment,
    resetAttempt,
    completeMockPayment,
    verifyPayment,
    finishOrder,
  }
})
