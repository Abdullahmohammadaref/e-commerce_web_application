/**
 * @file checkoutStore.ts
 * @description Pinia store orchestrating checkout payment-config loading, live delivery/pickup quotes,
 * National Address lookup (SPL/OTO/OSM), atomic order submission, payment verification & retry,
 * guest tracking lookup, and ZATCA tax invoice retrieval.
 */

import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  AddressLookupOutcome,
  CheckoutQuoteResponse,
  FulfillmentType,
  OrderDeliveryAddress,
  OrderRecord,
  PaymentMethod,
  PublicPaymentConfig,
} from '@/types/order'
import { useAuthStore } from './authStore'

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''
const SESSION_TRACKING_KEY = 'kz_active_order_ctx'

interface PersistedOrderContext {
  orderNumber: string
  trackingToken: string
  claimToken?: string
  claimUrl?: string
}

export interface PlaceOrderResponse {
  order: OrderRecord
  trackingToken: string
  paymentIntent?: {
    id: string
    clientSecret: string
    expiresAt: string
  }
  claimToken?: string
  claimUrl?: string
}

export interface VerifyPaymentResponse {
  verified: boolean
  alreadyConfirmed?: boolean
  orderNumber: string
  order?: OrderRecord
  trackingToken?: string
  claimToken?: string
  claimUrl?: string
  status?: string
  reason?: string
  canRetry?: boolean
  reservationExpiresAt?: string | null
}

function readOrderCtx(): PersistedOrderContext | null {
  try {
    const raw = sessionStorage.getItem(SESSION_TRACKING_KEY)
    return raw ? (JSON.parse(raw) as PersistedOrderContext) : null
  } catch {
    return null
  }
}

function saveOrderCtx(ctx: PersistedOrderContext | null): void {
  try {
    if (!ctx) {
      sessionStorage.removeItem(SESSION_TRACKING_KEY)
    } else {
      sessionStorage.setItem(SESSION_TRACKING_KEY, JSON.stringify(ctx))
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export const useCheckoutStore = defineStore('checkout', () => {
  const authStore = useAuthStore()

  const paymentConfig = ref<PublicPaymentConfig | null>(null)
  const quote = ref<CheckoutQuoteResponse | null>(null)
  const loadingQuote = ref(false)
  const placingOrder = ref(false)

  const fulfillmentType = ref<FulfillmentType>('delivery')
  const selectedBranchId = ref<string>('')
  const paymentMethod = ref<PaymentMethod>('card')
  const saveAddressToProfile = ref<boolean>(true)

  const customer = ref({
    name: '',
    email: '',
    phone: '',
  })

  const deliveryAddress = ref<OrderDeliveryAddress>({
    shortCode: '',
    city: 'Riyadh',
    district: '',
    street: '',
    buildingNumber: '',
    postCode: '',
    additionalNumber: '',
    notes: '',
    location: null,
    verification: 'pin',
    needsReview: false,
  })

  const activeOrder = ref<OrderRecord | null>(null)
  const trackingToken = ref<string>(readOrderCtx()?.trackingToken || '')
  const activeOrderNumber = ref<string>(readOrderCtx()?.orderNumber || '')
  const paymentIntent = ref<{ id: string; clientSecret: string; expiresAt: string } | null>(null)
  const claimToken = ref<string>(readOrderCtx()?.claimToken || '')
  const claimUrl = ref<string>(readOrderCtx()?.claimUrl || '')

  function prefillCustomerFromAuth() {
    if (authStore.user) {
      if (!customer.value.name) customer.value.name = authStore.user.name || ''
      if (!customer.value.email) customer.value.email = authStore.user.email || ''
      if (!customer.value.phone && authStore.user.phone) {
        customer.value.phone = authStore.user.phone
      }
      const defAddr =
        authStore.user.addresses?.find((a) => a.isDefault) || authStore.user.addresses?.[0]
      if (defAddr && !deliveryAddress.value.city && !deliveryAddress.value.street) {
        deliveryAddress.value = {
          shortCode: defAddr.shortCode || '',
          city: defAddr.city,
          district: defAddr.district || '',
          street: defAddr.street || '',
          buildingNumber: defAddr.buildingNumber || '',
          postCode: defAddr.postCode || '',
          additionalNumber: defAddr.additionalNumber || '',
          notes: defAddr.notes || '',
          location: defAddr.location || null,
          verification: defAddr.verification || 'manual',
          needsReview: Boolean(defAddr.needsReview),
        }
      }
    }
  }

  async function fetchPaymentConfig(): Promise<PublicPaymentConfig> {
    const res = await fetch(`${API_BASE}/api/orders/payment-config`, {
      headers: authStore.getSessionHeaders(false),
    })
    authStore.captureGuestSession(res)
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Failed to load payment configuration')
    }
    paymentConfig.value = data as PublicPaymentConfig
    return paymentConfig.value
  }

  async function fetchQuote(
    nextFulfillment: FulfillmentType = fulfillmentType.value,
  ): Promise<CheckoutQuoteResponse> {
    loadingQuote.value = true
    fulfillmentType.value = nextFulfillment
    try {
      const res = await fetch(`${API_BASE}/api/orders/quote`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({ fulfillmentType: nextFulfillment }),
      })
      authStore.captureGuestSession(res)
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Failed to calculate quote')
      }
      quote.value = data as CheckoutQuoteResponse

      // Pick first eligible pickup branch automatically when none chosen
      if (nextFulfillment === 'pickup' && quote.value.pickupBranches.length > 0) {
        const currentValid = quote.value.pickupBranches.find(
          (b) => b._id === selectedBranchId.value && b.allItemsAvailable,
        )
        if (!currentValid) {
          const firstReady =
            quote.value.pickupBranches.find((b) => b.allItemsAvailable) ||
            quote.value.pickupBranches[0]
          if (firstReady) {
            selectedBranchId.value = firstReady._id
          }
        }
      }
      return quote.value
    } finally {
      loadingQuote.value = false
    }
  }

  async function lookupShortCode(code: string): Promise<AddressLookupOutcome> {
    const res = await fetch(
      `${API_BASE}/api/address/lookup?code=${encodeURIComponent(code.trim())}`,
      { headers: authStore.getSessionHeaders(false) },
    )
    authStore.captureGuestSession(res)
    const data = (await res.json()) as AddressLookupOutcome
    if (!res.ok && data.status !== 'not_found') {
      throw new Error(data.message || 'Address short-code lookup failed')
    }
    return data
  }

  async function reverseGeocode(lat: number, lng: number): Promise<AddressLookupOutcome> {
    const res = await fetch(
      `${API_BASE}/api/address/reverse?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`,
      { headers: authStore.getSessionHeaders(false) },
    )
    authStore.captureGuestSession(res)
    const data = (await res.json()) as AddressLookupOutcome
    if (!res.ok) {
      throw new Error(data.message || 'Map pin lookup failed')
    }
    return data
  }

  async function searchAddress(params: {
    q?: string
    city?: string
    district?: string
    street?: string
    buildingNumber?: string
    postCode?: string
    additionalNumber?: string
  }): Promise<AddressLookupOutcome> {
    const qs = new URLSearchParams()
    for (const [k, v] of Object.entries(params)) {
      if (v && v.trim()) qs.set(k, v.trim())
    }
    const res = await fetch(`${API_BASE}/api/address/search?${qs.toString()}`, {
      headers: authStore.getSessionHeaders(false),
    })
    authStore.captureGuestSession(res)
    const data = (await res.json()) as AddressLookupOutcome
    if (!res.ok) {
      throw new Error(data.message || 'Address verification search failed')
    }
    return data
  }

  async function placeOrder(): Promise<PlaceOrderResponse> {
    placingOrder.value = true
    try {
      const payload: Record<string, unknown> = {
        fulfillmentType: fulfillmentType.value,
        paymentMethod: paymentMethod.value,
        customer: { ...customer.value },
      }

      if (fulfillmentType.value === 'pickup') {
        payload.pickupWarehouseId = selectedBranchId.value
      } else {
        payload.deliveryAddress = { ...deliveryAddress.value }
        payload.saveAddressToProfile = Boolean(
          authStore.isAuthenticated && saveAddressToProfile.value,
        )
      }

      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify(payload),
      })
      authStore.captureGuestSession(res)
      const data = await res.json()
      if (!res.ok) {
        const err = new Error(data.message || 'Failed to place order') as Error & {
          code?: string
          status?: number
        }
        err.code = data.code
        err.status = res.status
        throw err
      }

      const parsed = data as PlaceOrderResponse
      activeOrder.value = parsed.order
      trackingToken.value = parsed.trackingToken
      activeOrderNumber.value = parsed.order.orderNumber
      paymentIntent.value = parsed.paymentIntent || null
      claimToken.value = parsed.claimToken || ''
      claimUrl.value = parsed.claimUrl || ''

      saveOrderCtx({
        orderNumber: parsed.order.orderNumber,
        trackingToken: parsed.trackingToken,
        ...(parsed.claimToken ? { claimToken: parsed.claimToken } : {}),
        ...(parsed.claimUrl ? { claimUrl: parsed.claimUrl } : {}),
      })

      return parsed
    } finally {
      placingOrder.value = false
    }
  }

  async function verifyOrderPayment(
    orderNumber: string,
    transactionId: string,
    explicitToken?: string,
  ): Promise<VerifyPaymentResponse> {
    const tokenToSend = explicitToken || trackingToken.value
    const res = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(orderNumber)}/verify`, {
      method: 'POST',
      headers: authStore.getSessionHeaders(true),
      body: JSON.stringify({
        transactionId,
        ...(tokenToSend ? { trackingToken: tokenToSend } : {}),
      }),
    })
    authStore.captureGuestSession(res)
    const data = (await res.json()) as VerifyPaymentResponse & { message?: string }

    if (res.status === 402) {
      return data
    }
    if (!res.ok) {
      throw new Error(data.message || 'Payment verification failed')
    }

    if (data.order) {
      activeOrder.value = data.order
    }
    if (data.trackingToken) {
      trackingToken.value = data.trackingToken
    }
    activeOrderNumber.value = data.orderNumber
    if (data.claimToken) claimToken.value = data.claimToken
    if (data.claimUrl) claimUrl.value = data.claimUrl

    saveOrderCtx({
      orderNumber: data.orderNumber,
      trackingToken: trackingToken.value,
      ...(claimToken.value ? { claimToken: claimToken.value } : {}),
      ...(claimUrl.value ? { claimUrl: claimUrl.value } : {}),
    })

    return data
  }

  async function retryPayment(
    orderNumber: string,
    method?: PaymentMethod,
  ): Promise<{
    order: OrderRecord
    paymentIntent: { id: string; clientSecret: string; expiresAt: string }
  }> {
    const tokenParam = trackingToken.value
      ? `?token=${encodeURIComponent(trackingToken.value)}`
      : ''
    const res = await fetch(
      `${API_BASE}/api/orders/${encodeURIComponent(orderNumber)}/retry-payment${tokenParam}`,
      {
        method: 'POST',
        headers: authStore.getSessionHeaders(true),
        body: JSON.stringify({
          ...(method ? { paymentMethod: method } : {}),
          ...(trackingToken.value ? { trackingToken: trackingToken.value } : {}),
        }),
      },
    )
    authStore.captureGuestSession(res)
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Could not re-initialize payment')
    }
    activeOrder.value = data.order
    paymentIntent.value = data.paymentIntent
    return data
  }

  async function fetchOrderDetail(
    orderNumber: string,
    explicitToken?: string,
  ): Promise<{ order: OrderRecord; trackingToken?: string }> {
    const tok = explicitToken || trackingToken.value
    const qs = tok ? `?token=${encodeURIComponent(tok)}` : ''
    const res = await fetch(`${API_BASE}/api/orders/${encodeURIComponent(orderNumber)}${qs}`, {
      headers: authStore.getSessionHeaders(false),
    })
    authStore.captureGuestSession(res)
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Order not found or access denied')
    }
    activeOrder.value = data.order as OrderRecord
    if (data.trackingToken) {
      trackingToken.value = data.trackingToken
      activeOrderNumber.value = data.order.orderNumber
      saveOrderCtx({
        orderNumber: data.order.orderNumber,
        trackingToken: data.trackingToken,
      })
    }
    return data
  }

  async function trackGuestOrder(
    orderNumber: string,
    email: string,
  ): Promise<{ order: OrderRecord; trackingToken: string }> {
    const res = await fetch(
      `${API_BASE}/api/orders/track?order=${encodeURIComponent(orderNumber.trim())}&email=${encodeURIComponent(email.trim())}`,
      { headers: authStore.getSessionHeaders(false) },
    )
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'No matching order found')
    }
    activeOrder.value = data.order as OrderRecord
    trackingToken.value = data.trackingToken
    activeOrderNumber.value = data.order.orderNumber
    saveOrderCtx({
      orderNumber: data.order.orderNumber,
      trackingToken: data.trackingToken,
    })
    return data
  }

  async function fetchMyOrders(): Promise<OrderRecord[]> {
    const res = await fetch(`${API_BASE}/api/orders/mine`, {
      headers: authStore.getSessionHeaders(false),
    })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Failed to load orders')
    }
    return (data.orders || []) as OrderRecord[]
  }

  async function fetchInvoice(orderNumber: string, explicitToken?: string): Promise<OrderRecord> {
    const tok = explicitToken || trackingToken.value
    const qs = tok ? `?token=${encodeURIComponent(tok)}` : ''
    const res = await fetch(
      `${API_BASE}/api/orders/${encodeURIComponent(orderNumber)}/invoice${qs}`,
      { headers: authStore.getSessionHeaders(false) },
    )
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Invoice not accessible')
    }
    return data as OrderRecord
  }

  function clearOrderContext() {
    activeOrder.value = null
    activeOrderNumber.value = ''
    trackingToken.value = ''
    paymentIntent.value = null
    claimToken.value = ''
    claimUrl.value = ''
    saveOrderCtx(null)
  }

  return {
    paymentConfig,
    quote,
    loadingQuote,
    placingOrder,
    fulfillmentType,
    selectedBranchId,
    paymentMethod,
    saveAddressToProfile,
    customer,
    deliveryAddress,
    activeOrder,
    activeOrderNumber,
    trackingToken,
    paymentIntent,
    claimToken,
    claimUrl,
    prefillCustomerFromAuth,
    fetchPaymentConfig,
    fetchQuote,
    lookupShortCode,
    reverseGeocode,
    searchAddress,
    placeOrder,
    verifyOrderPayment,
    retryPayment,
    fetchOrderDetail,
    trackGuestOrder,
    fetchMyOrders,
    fetchInvoice,
    clearOrderContext,
  }
})
