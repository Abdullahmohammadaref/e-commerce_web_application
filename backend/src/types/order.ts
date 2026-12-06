/**
 * @file order.ts
 * @description Strictly typed domain contracts for Karizma orders, fulfillment, Saudi National
 * Address capture, ZATCA Phase 1 invoices & credit notes, refund ledger, and carrier tracking.
 */

import type { BilingualText } from './catalog.ts';
import type { SelectedSpecDisplay } from './cart.ts';
import type { PaymentMethod, PaymentProviderId, PaymentStatus } from './payment.ts';

export type OrderStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'processing'
  | 'ready_for_pickup'
  | 'shipped'
  | 'delivery_failed'
  | 'delivered'
  | 'cancelled';

export type FulfillmentType = 'delivery' | 'pickup';

export type AddressVerificationType = 'short_code' | 'search' | 'pin' | 'manual';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface OrderDeliveryAddress {
  shortCode?: string;
  city: string;
  district: string;
  street: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  notes?: string;
  location?: GeoPoint | null;
  verification: AddressVerificationType;
  needsReview: boolean;
}

export interface OrderPickupBranchSnapshot {
  warehouseId: string;
  code: string;
  name: BilingualText;
  shortCode?: string;
  city: BilingualText;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  workingNotes?: BilingualText;
  location?: GeoPoint | null;
}

export interface OrderWarehouseAllocation {
  warehouseId: string;
  warehouseCode: string;
  warehouseName: BilingualText;
  otoPickupLocationCode?: string;
  quantity: number;
}

export interface OrderLineItem {
  productId: string;
  slug: string;
  name: BilingualText;
  brandName: BilingualText;
  image: string;
  variantSku: string;
  selectedSpecs: Record<string, string | number | boolean>;
  selectedSpecDisplays: SelectedSpecDisplay[];
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
  allocations: OrderWarehouseAllocation[];
}

export interface OrderPricingSnapshot {
  currency: 'SAR';
  itemsSubtotal: number;
  shippingFee: number;
  discountAmount: number;
  taxRatePercent: number;
  priceIncludesVat: boolean;
  vatAmount: number;
  subtotalExclVat: number;
  total: number;
  totalHalalas: number;
}

export type RefundMode = 'gateway' | 'bank_transfer' | 'store_credit' | 'cash_at_store';

export interface RefundLedgerEntry {
  refundId: string;
  mode: RefundMode;
  provider?: PaymentProviderId;
  amount: number;
  amountHalalas: number;
  status: 'succeeded' | 'failed';
  gatewayRefundId?: string;
  reference?: string;
  reason: string;
  creditNoteNumber?: string;
  errorMessage?: string;
  actorId?: string;
  actorEmail?: string;
  createdAt: Date;
}

export interface CreditNoteSnapshot {
  creditNoteNumber: string;
  invoiceNumber: string;
  issuedAt: Date;
  reason: string;
  amount: number;
  vatAmount: number;
  subtotalExclVat: number;
  sellerName: string;
  vatNumber: string;
  zatcaQrBase64: string;
  refundId: string;
}

export interface ZatcaInvoiceSnapshot {
  invoiceNumber: string;
  issuedAt: Date;
  sellerName: string;
  sellerNameAr?: string;
  vatNumber: string;
  crNumber?: string;
  totalWithVat: number;
  vatAmount: number;
  subtotalExclVat: number;
  zatcaQrBase64: string;
  isSimplifiedTaxInvoice: boolean;
}

export interface OrderStatusHistoryEntry {
  from?: OrderStatus;
  to: OrderStatus;
  actorType: 'customer' | 'staff' | 'system' | 'webhook';
  actorId?: string;
  actorEmail?: string;
  note?: string;
  createdAt: Date;
}

export type CarrierProviderId = 'oto' | 'manual' | 'mock' | 'pickup';

export interface OrderShippingDetails {
  provider: CarrierProviderId;
  carrier?: string;
  providerOrderId?: string;
  providerShipmentId?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  labelUrl?: string;
  pickupLocationCode?: string;
  lastSyncedStatus?: string;
  lastSyncedAt?: Date;
  shipmentError?: string;
  shippedAt?: Date;
  deliveredAt?: Date;
  deliveryFailedAt?: Date;
  deliveryFailedReason?: string;
}

export interface OrderPaymentDetails {
  provider: PaymentProviderId;
  method: PaymentMethod;
  status: PaymentStatus;
  intentId?: string;
  transactionId?: string;
  cardBrand?: string;
  last4?: string;
  paidAt?: Date;
  refundedAmount: number;
  refundedHalalas: number;
  refundError?: string;
  paymentUnconfirmed?: boolean;
  reservationExtendedCount?: number;
  webhookEventsProcessed: string[];
}

export interface OrderCustomerInfo {
  name: string;
  email: string;
  phone: string;
}

export interface IOrder {
  _id?: string;
  orderNumber: string;
  userId?: string | null;
  guestId?: string | null;
  customer: OrderCustomerInfo;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: OrderDeliveryAddress | null;
  pickupBranch?: OrderPickupBranchSnapshot | null;
  items: OrderLineItem[];
  pricing: OrderPricingSnapshot;
  status: OrderStatus;
  needsReview: boolean;
  reviewReason?: string;
  stockReserved: boolean;
  stockReleased: boolean;
  reservationExpiresAt?: Date | null;
  payment: OrderPaymentDetails;
  shipping: OrderShippingDetails;
  invoice?: ZatcaInvoiceSnapshot | null;
  creditNotes: CreditNoteSnapshot[];
  refunds: RefundLedgerEntry[];
  statusHistory: OrderStatusHistoryEntry[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CheckoutQuoteRequest {
  fulfillmentType: FulfillmentType;
  items?: Array<{
    productId: string;
    variantSku: string;
    quantity: number;
  }>;
  pickupWarehouseId?: string;
}

export interface CreateOrderRequest {
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod;
  customer: OrderCustomerInfo;
  deliveryAddress?: OrderDeliveryAddress;
  pickupWarehouseId?: string;
  saveAddressToProfile?: boolean;
  addressLabel?: string;
  items?: Array<{
    productId: string;
    variantSku: string;
    quantity: number;
  }>;
}
