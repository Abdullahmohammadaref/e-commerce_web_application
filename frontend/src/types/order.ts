/**
 * @file order.ts
 * @description Client-side contracts for the Phase 05 checkout and orders API (quote, create, verify,
 * payment config, tracking, invoice, admin console) mirroring backend/src/types/order.ts DTOs.
 */

import type { BilingualText } from './catalog'

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type FulfillmentType = 'delivery' | 'pickup'
export type PaymentMethod = 'card' | 'applepay' | 'pay_at_store'
export type PaymentProviderId = 'moyasar' | 'mock' | 'store_counter'
export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'pay_on_collection'
  | 'refunded'
  | 'cancelled'

export interface GeoPoint {
  lat: number
  lng: number
}

export interface OrderPricing {
  itemsSubtotal: number
  shippingFee: number
  taxRatePercent: number
  priceIncludesVat: boolean
  vatAmount: number
  subtotalExclVat: number
  total: number
  totalHalalas: number
}

export interface PickupBranch {
  warehouseId: string
  code: string
  name: BilingualText
  city: BilingualText
  hasAllItems: boolean
}

export interface QuoteItem {
  productId: string
  slug: string
  name: BilingualText
  image: string
  variantSku: string
  quantity: number
  unitPrice: number
  lineTotal: number
  isAvailable: boolean
  priceChanged: boolean
}

export interface CheckoutQuote {
  items: QuoteItem[]
  pricing: OrderPricing
  fulfillmentType: FulfillmentType
  freeShippingThreshold: number
  freeShippingEnabled: boolean
  priceChanged: boolean
  cartChanged: boolean
  warnings: string[]
  pickupBranches: PickupBranch[]
}

export interface PaymentConfig {
  cardProvider: 'moyasar' | 'mock'
  moyasarPublishableKey: string
  currency: 'SAR'
  reservationMinutes: number
  methods: { card: boolean; applepay: boolean; pay_at_store: boolean }
}

export interface MoyasarClientConfig {
  kind: 'moyasar'
  intentId: string
  clientSecret: string
  publishableKey: string
  amountHalalas: number
  currency: 'SAR'
  description: string
  callbackUrl: string
  methods: Array<'creditcard' | 'applepay'>
  supportedNetworks: Array<'mada' | 'visa' | 'mastercard'>
  metadata: Record<string, string>
}

export interface MockClientConfig {
  kind: 'mock'
  intentId: string
  amountHalalas: number
  currency: 'SAR'
  callbackUrl: string
}

export type PaymentClientConfig = MoyasarClientConfig | MockClientConfig | { kind: 'store_counter' }

export interface OrderAddress {
  shortCode: string
  city: BilingualText
  district: string
  street: string
  buildingNumber: string
  postCode: string
  additionalNumber: string
  notes: string
  location: GeoPoint | null
}

export interface OrderItem {
  productId: string
  slug: string
  name: BilingualText
  image: string
  variantSku: string
  selectedSpecs: Record<string, string | number | boolean>
  quantity: number
  unitPrice: number
  lineTotal: number
  lineVat: number
}

export interface OrderTimelineEntry {
  status: OrderStatus
  at: string
  note: string
}

export interface OrderShipping {
  carrier: string
  trackingNumber: string
  trackingUrl: string
  dispatchedAt: string | null
  deliveredAt: string | null
}

export interface TrackedOrder {
  orderNumber: string
  status: OrderStatus
  createdAt: string
  fulfillmentType: FulfillmentType
  branchName: BilingualText
  customerName: string
  phoneMasked: string
  city: BilingualText
  district: string
  items: OrderItem[]
  pricing: OrderPricing
  payment: { method: PaymentMethod; status: PaymentStatus }
  timeline: OrderTimelineEntry[]
  shipping: OrderShipping
  invoice: { available: boolean; number: string; creditNoteNumber: string }
  cancelReason: 'payment_timeout' | 'manual' | null
}

export interface OrderDetail extends TrackedOrder {
  customer: { name: string; email: string; phone: string }
  address: OrderAddress | null
  reservationExpiresAt: string | null
  trackingToken?: string | null
}

export interface OrderSummary {
  orderNumber: string
  status: OrderStatus
  fulfillmentType: FulfillmentType
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  total: number
  itemCount: number
  customerName: string
  createdAt: string
}

export interface CreateOrderPayload {
  checkoutAttemptId: string
  customer: { name: string; email: string; phone: string }
  fulfillmentType: FulfillmentType
  pickupWarehouseId?: string
  address?: {
    shortCode: string
    city: BilingualText
    district: string
    street: string
    buildingNumber: string
    postCode: string
    additionalNumber: string
    notes: string
    location: GeoPoint | null
  }
  paymentMethod: PaymentMethod
  expectedTotal: number
  locale: 'ar' | 'en'
}

export interface CreateOrderResponse {
  order: OrderDetail
  payment: {
    provider: PaymentProviderId
    nextStep: 'requires_action' | 'pay_on_collection' | 'none'
    clientConfig: PaymentClientConfig | null
  }
  trackingToken: string | null
  claimToken: string | null
  existingAccount: boolean
}

export interface VerifyPaymentResponse {
  result: 'confirmed' | 'failed' | 'pending'
  reason: string
  canRetry: boolean
  order: OrderDetail | null
  trackingToken: string | null
  claimToken: string | null
  existingAccount: boolean
}

export interface SellerInfo {
  legalName: BilingualText
  vatNumber: string
  crNumber: string
  address: BilingualText
}

export interface InvoiceResponse {
  orderNumber: string
  canIssue: boolean
  reason: string
  invoice: { number: string; issuedAt: string; seller: SellerInfo; qrTlvBase64: string } | null
  creditNote: { number: string; issuedAt: string; amount: number } | null
  customerName: string
  items: OrderItem[]
  pricing: OrderPricing
  fulfillmentType: FulfillmentType
}

export interface NationalAddressLookup {
  provider: 'spl' | 'mock'
  status: 'found' | 'not_found' | 'invalid' | 'unavailable' | 'disabled' | 'rate_limited'
  cached?: boolean
  address?: {
    shortCode: string
    buildingNumber: string
    street: BilingualText
    district: BilingualText
    city: BilingualText
    region: BilingualText
    postCode: string
    additionalNumber: string
    location: GeoPoint | null
  }
}

export interface AdminTimelineEntry extends OrderTimelineEntry {
  byEmail: string
}

export interface AdminOrderDetail extends OrderDetail {
  guestCheckout: boolean
  createdAccount: boolean
  paymentProvider: PaymentProviderId
  transactionId: string | null
  refundReference: string
  refundedAt: string | null
  adminTimeline: AdminTimelineEntry[]
  allowedTransitions: OrderStatus[]
  canCancel: boolean
  canMarkPaid: boolean
  invoiceWarning: string
  itemAllocations: Array<{
    productId: string
    variantSku: string
    allocations: Array<{ code: string; quantity: number }>
  }>
}

export interface AdminOrderList {
  orders: OrderSummary[]
  total: number
  page: number
  pages: number
  statusCounts: Partial<Record<OrderStatus, number>>
}

/** Snapshot persisted per browser tab so the callback / success / failed pages can continue. */
export interface CheckoutAttemptSnapshot {
  checkoutAttemptId: string
  orderNumber: string
  trackingToken: string | null
  claimToken: string | null
  existingAccount: boolean
  email: string
  payload: CreateOrderPayload
}
