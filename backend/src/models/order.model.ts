/**
 * @file order.model.ts
 * @description Mongoose Order model for the Phase 05 checkout pipeline: frozen item prices and VAT,
 * per-warehouse stock allocations, Saudi national address, payment provider record, fulfillment
 * status history, shipping/tracking, ZATCA invoice and credit note snapshots, and hashed tracking token.
 */

import mongoose, { type HydratedDocument, type Model } from 'mongoose';
import type { BilingualText } from '../types/catalog.ts';
import type {
  CancelReason,
  FulfillmentType,
  GeoPoint,
  OrderCreditNote,
  OrderCustomer,
  OrderInvoice,
  OrderPricing,
  OrderStatus,
} from '../types/order.ts';
import type { PaymentMethod, PaymentProviderId, PaymentStatus } from '../types/payment.ts';

export const ORDER_STATUSES: OrderStatus[] = [
  'pending_payment',
  'confirmed',
  'processing',
  'ready_for_pickup',
  'shipped',
  'delivered',
  'cancelled',
];

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'pending',
  'paid',
  'failed',
  'pay_on_collection',
  'refunded',
  'cancelled',
];

export interface OrderAllocationSubdoc {
  warehouseId: mongoose.Types.ObjectId | null;
  code: string;
  quantity: number;
}

export interface OrderItemSubdoc {
  product: mongoose.Types.ObjectId;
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
  allocations: OrderAllocationSubdoc[];
}

export interface OrderAddressSubdoc {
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

export interface OrderStatusHistorySubdoc {
  status: OrderStatus;
  at: Date;
  by: mongoose.Types.ObjectId | null;
  note: string;
}

export interface OrderPaymentSubdoc {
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

export interface OrderShippingSubdoc {
  carrier: string;
  trackingNumber: string;
  trackingUrl: string;
  labelUrl: string;
  dispatchedAt: Date | null;
  deliveredAt: Date | null;
}

export interface OrderFulfillmentSubdoc {
  type: FulfillmentType;
  warehouseId: mongoose.Types.ObjectId | null;
  warehouseCode: string;
  branchName: BilingualText;
  branchCity: BilingualText;
}

export interface OrderDoc {
  orderNumber: string;
  checkoutAttemptId: string;
  user: mongoose.Types.ObjectId;
  guestId: string;
  /** True when the order was placed without logging in. */
  guestCheckout: boolean;
  createdAccount: boolean;
  locale: 'ar' | 'en';
  customer: OrderCustomer;
  fulfillment: OrderFulfillmentSubdoc;
  address: OrderAddressSubdoc | null;
  items: OrderItemSubdoc[];
  pricing: OrderPricing;
  status: OrderStatus;
  statusHistory: OrderStatusHistorySubdoc[];
  cancelReason: CancelReason | null;
  payment: OrderPaymentSubdoc;
  reservationExpiresAt: Date | null;
  stockReleased: boolean;
  shipping: OrderShippingSubdoc;
  invoice: OrderInvoice | null;
  creditNote: OrderCreditNote | null;
  trackingTokenHash: string;
  /** Per-order random key; the raw tracking token is derived from it with ORDER_TOKEN_SECRET. */
  trackingKey: string;
  createdAt: Date;
  updatedAt: Date;
}

export type OrderDocument = HydratedDocument<OrderDoc>;

const bilingualSchema = new mongoose.Schema<BilingualText>(
  {
    ar: { type: String, default: '', trim: true },
    en: { type: String, default: '', trim: true },
  },
  { _id: false },
);

const allocationSchema = new mongoose.Schema<OrderAllocationSubdoc>(
  {
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', default: null },
    code: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderItemSchema = new mongoose.Schema<OrderItemSubdoc>(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    slug: { type: String, default: '' },
    name: { type: bilingualSchema, required: true },
    image: { type: String, default: '' },
    variantSku: { type: String, required: true },
    hasVariants: { type: Boolean, default: true },
    selectedSpecs: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
    lineVat: { type: Number, required: true, min: 0 },
    allocations: { type: [allocationSchema], default: () => [] },
  },
  { _id: false },
);

const geoPointSchema = new mongoose.Schema<GeoPoint>(
  {
    lat: { type: Number, required: true, min: -90, max: 90 },
    lng: { type: Number, required: true, min: -180, max: 180 },
  },
  { _id: false },
);

const addressSchema = new mongoose.Schema<OrderAddressSubdoc>(
  {
    shortCode: { type: String, required: true, uppercase: true, trim: true },
    city: { type: bilingualSchema, required: true },
    district: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    buildingNumber: { type: String, default: '', trim: true },
    postCode: { type: String, default: '', trim: true },
    additionalNumber: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true },
    location: { type: geoPointSchema, default: null },
  },
  { _id: false },
);

const pricingSchema = new mongoose.Schema<OrderPricing>(
  {
    itemsSubtotal: { type: Number, required: true },
    shippingFee: { type: Number, required: true },
    taxRatePercent: { type: Number, required: true },
    priceIncludesVat: { type: Boolean, required: true },
    vatAmount: { type: Number, required: true },
    subtotalExclVat: { type: Number, required: true },
    total: { type: Number, required: true },
    totalHalalas: { type: Number, required: true },
  },
  { _id: false },
);

const statusHistorySchema = new mongoose.Schema<OrderStatusHistorySubdoc>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, required: true, default: Date.now },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    note: { type: String, default: '' },
  },
  { _id: false },
);

const paymentSchema = new mongoose.Schema<OrderPaymentSubdoc>(
  {
    method: { type: String, enum: ['card', 'applepay', 'pay_at_store'], required: true },
    provider: { type: String, enum: ['moyasar', 'mock', 'store_counter'], required: true },
    status: { type: String, enum: PAYMENT_STATUSES, required: true, default: 'pending' },
    intentIds: { type: [String], default: () => [] },
    transactionId: { type: String, default: null },
    paidAt: { type: Date, default: null },
    failureReason: { type: String, default: '' },
    refundedAt: { type: Date, default: null },
    refundReference: { type: String, default: '' },
    refundAmountHalalas: { type: Number, default: 0 },
    refundPending: { type: Boolean, default: false },
  },
  { _id: false },
);

const shippingSchema = new mongoose.Schema<OrderShippingSubdoc>(
  {
    carrier: { type: String, default: '' },
    trackingNumber: { type: String, default: '' },
    trackingUrl: { type: String, default: '' },
    labelUrl: { type: String, default: '' },
    dispatchedAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
  },
  { _id: false },
);

const fulfillmentSchema = new mongoose.Schema<OrderFulfillmentSubdoc>(
  {
    type: { type: String, enum: ['delivery', 'pickup'], required: true },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', default: null },
    warehouseCode: { type: String, default: '' },
    branchName: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
    branchCity: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
  },
  { _id: false },
);

const sellerSchema = new mongoose.Schema(
  {
    legalName: { type: bilingualSchema, required: true },
    vatNumber: { type: String, required: true },
    crNumber: { type: String, default: '' },
    address: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
  },
  { _id: false },
);

const invoiceSchema = new mongoose.Schema(
  {
    number: { type: String, required: true },
    issuedAt: { type: Date, required: true },
    seller: { type: sellerSchema, required: true },
    qrTlvBase64: { type: String, required: true },
  },
  { _id: false },
);

const creditNoteSchema = new mongoose.Schema(
  {
    number: { type: String, required: true },
    issuedAt: { type: Date, required: true },
    amount: { type: Number, required: true },
  },
  { _id: false },
);

const customerSchema = new mongoose.Schema<OrderCustomer>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema<OrderDoc>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    checkoutAttemptId: { type: String, required: true, trim: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    guestId: { type: String, default: '' },
    guestCheckout: { type: Boolean, default: true },
    createdAccount: { type: Boolean, default: false },
    locale: { type: String, enum: ['ar', 'en'], default: 'ar' },
    customer: { type: customerSchema, required: true },
    fulfillment: { type: fulfillmentSchema, required: true },
    address: { type: addressSchema, default: null },
    items: { type: [orderItemSchema], default: () => [] },
    pricing: { type: pricingSchema, required: true },
    status: { type: String, enum: ORDER_STATUSES, required: true, default: 'pending_payment' },
    statusHistory: { type: [statusHistorySchema], default: () => [] },
    cancelReason: { type: String, enum: ['payment_timeout', 'manual', null], default: null },
    payment: { type: paymentSchema, required: true },
    reservationExpiresAt: { type: Date, default: null },
    stockReleased: { type: Boolean, default: false },
    shipping: { type: shippingSchema, default: () => ({}) },
    invoice: { type: invoiceSchema, default: null },
    creditNote: { type: creditNoteSchema, default: null },
    trackingTokenHash: { type: String, required: true },
    trackingKey: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

orderSchema.index({ checkoutAttemptId: 1 }, { unique: true, sparse: true });
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ reservationExpiresAt: 1 });
orderSchema.index({ trackingTokenHash: 1 });
orderSchema.index(
  { 'payment.transactionId': 1 },
  { unique: true, partialFilterExpression: { 'payment.transactionId': { $type: 'string' } } },
);

export const OrderModel: Model<OrderDoc> =
  (mongoose.models.Order as Model<OrderDoc> | undefined) ||
  mongoose.model<OrderDoc>('Order', orderSchema);

export default OrderModel;
