/**
 * @file order.ts
 * @description Client-side TypeScript contracts for checkout quotes, National Address lookup,
 * Moyasar payment config & intents, order lifecycle records, ZATCA invoices, and credit notes.
 */

import type { BilingualText } from './catalog'
import type { CartItem } from './cart'

export type FulfillmentType = 'delivery' | 'pickup'
export type PaymentMethod = 'card' | 'applepay' | 'stcpay' | 'pay_at_store'
export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'shipped'
  | 'delivery_failed'
  | 'delivered'
  | 'cancelled'

export type AddressVerificationMode = 'short_code' | 'search' | 'pin' | 'manual'

export interface PublicPaymentConfig {
  provider: 'moyasar' | 'mock'
  publishableKey?: string
  onlinePaymentsAvailable: boolean
  methods: {
    card: boolean
    applepay: boolean
    stcpay: boolean
    pay_at_store: boolean
  }
  maintenance: {
    enabled: boolean
    message: BilingualText
  }
  returnWindowDays: number
}

export interface PickupBranchMissingItem {
  productId: string
  variantSku: string
  name: BilingualText
  required: number
  available: number
}

export interface PickupBranchEvaluation {
  _id: string
  code: string
  name: BilingualText
  shortCode: string
  city: BilingualText
  district: string
  street: string
  buildingNumber: string
  postCode: string
  additionalNumber: string
  workingNotes: BilingualText
  location: { lat: number; lng: number } | null
  allItemsAvailable: boolean
  missingItems: PickupBranchMissingItem[]
}

export interface CheckoutQuoteResponse {
  fulfillmentType: FulfillmentType
  items: CartItem[]
  totals: {
    itemCount: number
    itemsSubtotal: number
    taxRatePercent: number
    priceIncludesVat: boolean
    vatAmount: number
    subtotalExclVat: number
    shippingFee: number
    freeShippingEnabled: boolean
    freeShippingThreshold: number
    flatShippingFee: number
    amountToFreeShipping: number
    freeShippingQualified: boolean
    total: number
  }
  warnings: string[]
  pickupBranches: PickupBranchEvaluation[]
}

export interface NormalizedAddressResult {
  shortCode?: string
  buildingNumber: string
  street: BilingualText
  district: BilingualText
  city: BilingualText
  postCode: string
  additionalNumber: string
  region?: BilingualText
  lat: number
  lng: number
  source: 'spl' | 'oto' | 'osm' | 'mock'
}

export interface AddressLookupOutcome {
  status: 'ok' | 'not_found' | 'outside_ksa' | 'error'
  source?: 'spl' | 'oto' | 'osm' | 'mock'
  address?: NormalizedAddressResult
  results?: NormalizedAddressResult[]
  message?: string
}

export interface OrderDeliveryAddress {
  shortCode?: string
  city: string
  district: string
  street: string
  buildingNumber?: string
  postCode?: string
  additionalNumber?: string
  notes?: string
  location?: { lat: number; lng: number } | null
  verification: AddressVerificationMode
  needsReview: boolean
}

export interface OrderPricingSnapshot {
  currency: 'SAR'
  itemsSubtotal: number
  shippingFee: number
  discountAmount: number
  taxRatePercent: number
  priceIncludesVat: boolean
  vatAmount: number
  subtotalExclVat: number
  total: number
  totalHalalas: number
}

export interface OrderLineItemRecord {
  productId: string
  slug?: string
  name: BilingualText
  brandName?: BilingualText
  image?: string
  variantSku: string
  selectedSpecs?: Record<string, string | number | boolean>
  unitPrice: number
  quantity: number
  lineSubtotal: number
  allocations?: Array<{
    warehouseId: string
    warehouseCode: string
    otoPickupLocationCode?: string
    quantity: number
  }>
}

export interface CreditNoteRecord {
  creditNoteNumber: string
  amount: number
  amountHalalas: number
  vatAmount: number
  reason: string
  issuedAt: string
  zatcaQrBase64?: string
}

export interface RefundLedgerRecord {
  amount: number
  amountHalalas: number
  mode: 'gateway' | 'bank_transfer' | 'store_credit' | 'cash_at_store'
  reason: string
  reference?: string
  gatewayRefundId?: string
  restocked: boolean
  actorEmail?: string
  createdAt: string
}

export interface OrderRecord {
  _id: string
  orderNumber: string
  createdAt: string
  updatedAt?: string
  customer: {
    name: string
    email: string
    phone: string
  }
  fulfillmentType: FulfillmentType
  deliveryAddress?: OrderDeliveryAddress | null
  pickupBranch?: {
    warehouseId: string
    code: string
    name: BilingualText
    city: BilingualText
    shortCode?: string
    district?: string
    street?: string
    buildingNumber?: string
    workingNotes?: BilingualText
    location?: { lat: number; lng: number } | null
  } | null
  items: OrderLineItemRecord[]
  pricing: OrderPricingSnapshot
  status: OrderStatus
  needsReview: boolean
  reviewReason?: string
  stockReserved: boolean
  stockReleased: boolean
  reservationExpiresAt?: string | null
  payment: {
    provider: 'moyasar' | 'mock' | 'pickup_cash'
    method: PaymentMethod
    status: 'pending' | 'pay_on_collection' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
    intentId?: string
    transactionId?: string
    cardBrand?: string
    cardLast4?: string
    refundedAmount: number
    refundedHalalas: number
    paidAt?: string
  }
  shipping: {
    provider: 'oto' | 'manual' | 'mock' | 'pickup'
    carrier?: string
    providerOrderId?: string
    providerShipmentId?: string
    trackingNumber?: string
    trackingUrl?: string
    labelUrl?: string
    pickupLocationCode?: string
    lastSyncedStatus?: string
    lastSyncedAt?: string
    shipmentError?: string
    deliveryFailedReason?: string
  }
  invoice?: {
    invoiceNumber: string
    issuedAt: string
    sellerName: string
    vatNumber: string
    crNumber: string
    isSimplifiedTaxInvoice: boolean
    zatcaQrBase64: string
  } | null
  creditNotes: CreditNoteRecord[]
  refunds: RefundLedgerRecord[]
  statusHistory: Array<{
    from?: OrderStatus
    to: OrderStatus
    actorType: 'customer' | 'staff' | 'system' | 'webhook'
    actorEmail?: string
    note?: string
    createdAt: string
  }>
}
