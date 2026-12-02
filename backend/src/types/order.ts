/**
 * @file order.ts
 * @description Strict contracts for the Phase 05 orders pipeline: order records (items, warehouse
 * allocations, national address, frozen pricing, status history, ZATCA invoice, credit note) and the
 * quote / create / track / admin DTOs exchanged with the storefront and the admin console.
 */

import type { BilingualText } from './catalog.ts';
import type { UserRole } from './auth.ts';
import type { PaymentMethod, PaymentProviderId, PaymentStatus, PaymentClientConfig } from './payment.ts';

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type FulfillmentType = 'delivery' | 'pickup';

export type CancelReason = 'payment_timeout' | 'manual';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface OrderAllocation {
  /** Null for products without variants (stock is a single product-level counter). */
  warehouseId: string | null;
  code: string;
  quantity: number;
}

export interface OrderItemRecord {
  productId: string;
  slug: string;
  name: BilingualText;
  image: string;
  variantSku: string;
  hasVariants: boolean;
  selectedSpecs: Record<string, string | number | boolean>;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  lineVat: number;
  allocations: OrderAllocation[];
}

export interface OrderAddress {
  shortCode: string;
  city: BilingualText;
  district: string;
  street: string;
  buildingNumber: string;
  postCode: string;
  additionalNumber: string;
  notes: string;
  location: GeoPoint | null;
}

export interface OrderPricing {
  itemsSubtotal: number;
  shippingFee: number;
  taxRatePercent: number;
  priceIncludesVat: boolean;
  vatAmount: number;
  subtotalExclVat: number;
  total: number;
  totalHalalas: number;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  at: Date;
  by: string | null;
  note: string;
}

export interface SellerInfoSnapshot {
  legalName: BilingualText;
  vatNumber: string;
  crNumber: string;
  address: BilingualText;
}

export interface OrderInvoice {
  number: string;
  issuedAt: Date;
  seller: SellerInfoSnapshot;
  qrTlvBase64: string;
}

export interface OrderCreditNote {
  number: string;
  issuedAt: Date;
  amount: number;
}

export interface OrderPaymentRecord {
  method: PaymentMethod;
  provider: PaymentProviderId;
  status: PaymentStatus;
  intentIds: string[];
  transactionId: string | null;
  paidAt: Date | null;
  failureReason: string;
  refundedAt: Date | null;
  refundReference: string;
  refundAmountHalalas: number;
  refundPending: boolean;
}

export interface OrderShippingRecord {
  carrier: string;
  trackingNumber: string;
  trackingUrl: string;
  labelUrl: string;
  dispatchedAt: Date | null;
  deliveredAt: Date | null;
}

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface OrderFulfillment {
  type: FulfillmentType;
  warehouseId: string | null;
  warehouseCode: string;
  branchName: BilingualText;
  branchCity: BilingualText;
}

export interface OrderRecord {
  _id: string;
  orderNumber: string;
  checkoutAttemptId: string;
  user: string;
  guestId: string;
  guestCheckout: boolean;
  createdAccount: boolean;
  locale: 'ar' | 'en';
  customer: OrderCustomer;
  fulfillment: OrderFulfillment;
  address: OrderAddress | null;
  items: OrderItemRecord[];
  pricing: OrderPricing;
  status: OrderStatus;
  statusHistory: OrderStatusHistoryEntry[];
  cancelReason: CancelReason | null;
  payment: OrderPaymentRecord;
  reservationExpiresAt: Date | null;
  stockReleased: boolean;
  shipping: OrderShippingRecord;
  invoice: OrderInvoice | null;
  creditNote: OrderCreditNote | null;
  trackingTokenHash: string;
  createdAt: Date;
  updatedAt: Date;
}

// ---------------------------------------------------------------------------
// Request DTOs
// ---------------------------------------------------------------------------

export interface QuoteRequestDto {
  fulfillmentType?: FulfillmentType;
  pickupWarehouseId?: string;
  shownTotal?: number;
}

export interface CreateOrderAddressInput {
  shortCode?: string;
  city?: Partial<BilingualText>;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  notes?: string;
  location?: Partial<GeoPoint> | null;
}

export interface CreateOrderRequestDto {
  checkoutAttemptId?: string;
  customer?: Partial<OrderCustomer>;
  fulfillmentType?: FulfillmentType;
  pickupWarehouseId?: string;
  address?: CreateOrderAddressInput;
  paymentMethod?: PaymentMethod;
  expectedTotal?: number;
  locale?: 'ar' | 'en';
}

// ---------------------------------------------------------------------------
// Response DTOs
// ---------------------------------------------------------------------------

export interface PickupBranchDto {
  warehouseId: string;
  code: string;
  name: BilingualText;
  city: BilingualText;
  hasAllItems: boolean;
}

export interface QuoteItemDto {
  productId: string;
  slug: string;
  name: BilingualText;
  image: string;
  variantSku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  isAvailable: boolean;
  priceChanged: boolean;
}

export interface QuoteResponseDto {
  items: QuoteItemDto[];
  pricing: OrderPricing;
  fulfillmentType: FulfillmentType;
  freeShippingThreshold: number;
  freeShippingEnabled: boolean;
  priceChanged: boolean;
  cartChanged: boolean;
  warnings: string[];
  pickupBranches: PickupBranchDto[];
}

export interface PaymentConfigDto {
  cardProvider: 'moyasar' | 'mock';
  moyasarPublishableKey: string;
  currency: 'SAR';
  reservationMinutes: number;
  methods: {
    card: boolean;
    applepay: boolean;
    pay_at_store: boolean;
  };
}

export interface OrderItemDto {
  productId: string;
  slug: string;
  name: BilingualText;
  image: string;
  variantSku: string;
  selectedSpecs: Record<string, string | number | boolean>;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  lineVat: number;
}

export interface OrderTimelineEntryDto {
  status: OrderStatus;
  at: string;
  note: string;
}

export interface OrderSummaryDto {
  orderNumber: string;
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  total: number;
  itemCount: number;
  customerName: string;
  createdAt: string;
}

export interface OrderShippingDto {
  carrier: string;
  trackingNumber: string;
  trackingUrl: string;
  dispatchedAt: string | null;
  deliveredAt: string | null;
}

export interface OrderInvoiceRefDto {
  available: boolean;
  number: string;
  creditNoteNumber: string;
}

/** Public tracking view (token link): no full street, masked phone. */
export interface TrackedOrderDto {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  fulfillmentType: FulfillmentType;
  branchName: BilingualText;
  customerName: string;
  phoneMasked: string;
  city: BilingualText;
  district: string;
  items: OrderItemDto[];
  pricing: OrderPricing;
  payment: { method: PaymentMethod; status: PaymentStatus };
  timeline: OrderTimelineEntryDto[];
  shipping: OrderShippingDto;
  invoice: OrderInvoiceRefDto;
  cancelReason: CancelReason | null;
}

/** Owner / staff view: full address and contact details. */
export interface OrderDetailDto extends TrackedOrderDto {
  customer: OrderCustomer;
  address: OrderAddress | null;
  reservationExpiresAt: string | null;
}

export interface AdminTimelineEntryDto extends OrderTimelineEntryDto {
  byEmail: string;
}

export interface AdminOrderDetailDto extends OrderDetailDto {
  guestCheckout: boolean;
  createdAccount: boolean;
  paymentProvider: PaymentProviderId;
  transactionId: string | null;
  refundReference: string;
  refundedAt: string | null;
  adminTimeline: AdminTimelineEntryDto[];
  allowedTransitions: OrderStatus[];
  canCancel: boolean;
  canMarkPaid: boolean;
  invoiceWarning: string;
  /** Where each line's stock was reserved, so staff know which warehouse to pick from. */
  itemAllocations: Array<{ productId: string; variantSku: string; allocations: Array<{ code: string; quantity: number }> }>;
}

export interface CreateOrderResponseDto {
  order: OrderDetailDto;
  payment: {
    provider: PaymentProviderId;
    nextStep: 'requires_action' | 'pay_on_collection' | 'none';
    clientConfig: PaymentClientConfig | null;
  };
  trackingToken: string | null;
  claimToken: string | null;
  existingAccount: boolean;
}

export interface VerifyPaymentResponseDto {
  result: 'confirmed' | 'failed' | 'pending';
  reason: string;
  canRetry: boolean;
  order: OrderDetailDto | null;
  trackingToken: string | null;
  claimToken: string | null;
  existingAccount: boolean;
}

export interface InvoiceResponseDto {
  orderNumber: string;
  canIssue: boolean;
  reason: string;
  invoice: {
    number: string;
    issuedAt: string;
    seller: SellerInfoSnapshot;
    qrTlvBase64: string;
  } | null;
  creditNote: { number: string; issuedAt: string; amount: number } | null;
  customerName: string;
  items: OrderItemDto[];
  pricing: OrderPricing;
  fulfillmentType: FulfillmentType;
}

export interface AdminOrderListResponseDto {
  orders: OrderSummaryDto[];
  total: number;
  page: number;
  pages: number;
  statusCounts: Partial<Record<OrderStatus, number>>;
}

export interface OrderActor {
  userId: string;
  role: UserRole;
}
