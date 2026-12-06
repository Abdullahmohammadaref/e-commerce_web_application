/**
 * @file order.model.ts
 * @description Mongoose schema and model for Karizma e-commerce orders covering fulfillment,
 * Saudi National Address capture, multi-warehouse stock allocations, Moyasar payments,
 * OTO/manual shipping, refund ledger, ZATCA Phase 1 invoices, credit notes, and status audit trail.
 */

import mongoose, { type Model, type HydratedDocument } from 'mongoose';
import type { IOrder } from '../types/order.ts';

export type OrderDocument = HydratedDocument<IOrder>;

const bilingualSchema = new mongoose.Schema(
  {
    ar: { type: String, default: '', trim: true },
    en: { type: String, default: '', trim: true },
  },
  { _id: false },
);

const geoPointSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false },
);

const deliveryAddressSchema = new mongoose.Schema(
  {
    shortCode: { type: String, default: '', trim: true, uppercase: true },
    city: { type: String, required: true, trim: true },
    district: { type: String, default: '', trim: true },
    street: { type: String, default: '', trim: true },
    buildingNumber: { type: String, default: '', trim: true },
    postCode: { type: String, default: '', trim: true },
    additionalNumber: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true },
    location: { type: geoPointSchema, default: null },
    verification: {
      type: String,
      enum: ['short_code', 'search', 'pin', 'manual'],
      default: 'manual',
    },
    needsReview: { type: Boolean, default: false },
  },
  { _id: false },
);

const pickupBranchSchema = new mongoose.Schema(
  {
    warehouseId: { type: String, required: true },
    code: { type: String, required: true },
    name: { type: bilingualSchema, required: true },
    shortCode: { type: String, default: '', trim: true, uppercase: true },
    city: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
    district: { type: String, default: '' },
    street: { type: String, default: '' },
    buildingNumber: { type: String, default: '' },
    postCode: { type: String, default: '' },
    additionalNumber: { type: String, default: '' },
    workingNotes: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
    location: { type: geoPointSchema, default: null },
  },
  { _id: false },
);

const warehouseAllocationSchema = new mongoose.Schema(
  {
    warehouseId: { type: String, required: true },
    warehouseCode: { type: String, required: true },
    warehouseName: { type: bilingualSchema, required: true },
    otoPickupLocationCode: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const selectedSpecDisplaySchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    value: { type: String, required: true },
    label: { type: bilingualSchema, required: true },
    valueLabel: { type: bilingualSchema, required: true },
    colorHex: { type: String },
  },
  { _id: false },
);

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true },
    slug: { type: String, default: '' },
    name: { type: bilingualSchema, required: true },
    brandName: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
    image: { type: String, default: '' },
    variantSku: { type: String, required: true },
    selectedSpecs: { type: mongoose.Schema.Types.Mixed, default: {} },
    selectedSpecDisplays: { type: [selectedSpecDisplaySchema], default: [] },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineSubtotal: { type: Number, required: true, min: 0 },
    allocations: { type: [warehouseAllocationSchema], default: [] },
  },
  { _id: false },
);

const pricingSchema = new mongoose.Schema(
  {
    currency: { type: String, default: 'SAR' },
    itemsSubtotal: { type: Number, required: true, min: 0 },
    shippingFee: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    taxRatePercent: { type: Number, required: true, min: 0, max: 100 },
    priceIncludesVat: { type: Boolean, default: true },
    vatAmount: { type: Number, required: true, min: 0 },
    subtotalExclVat: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    totalHalalas: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const refundEntrySchema = new mongoose.Schema(
  {
    refundId: { type: String, required: true },
    mode: {
      type: String,
      enum: ['gateway', 'bank_transfer', 'store_credit', 'cash_at_store'],
      required: true,
    },
    provider: { type: String, enum: ['moyasar', 'mock', 'store_counter'] },
    amount: { type: Number, required: true, min: 0 },
    amountHalalas: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['succeeded', 'failed'], required: true },
    gatewayRefundId: { type: String },
    reference: { type: String },
    reason: { type: String, required: true },
    creditNoteNumber: { type: String },
    errorMessage: { type: String },
    actorId: { type: String },
    actorEmail: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const creditNoteSchema = new mongoose.Schema(
  {
    creditNoteNumber: { type: String, required: true },
    invoiceNumber: { type: String, required: true },
    issuedAt: { type: Date, required: true },
    reason: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    vatAmount: { type: Number, required: true, min: 0 },
    subtotalExclVat: { type: Number, required: true, min: 0 },
    sellerName: { type: String, default: '' },
    vatNumber: { type: String, default: '' },
    zatcaQrBase64: { type: String, default: '' },
    refundId: { type: String, required: true },
  },
  { _id: false },
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true },
    issuedAt: { type: Date, required: true },
    sellerName: { type: String, default: '' },
    sellerNameAr: { type: String, default: '' },
    vatNumber: { type: String, default: '' },
    crNumber: { type: String, default: '' },
    totalWithVat: { type: Number, required: true, min: 0 },
    vatAmount: { type: Number, required: true, min: 0 },
    subtotalExclVat: { type: Number, required: true, min: 0 },
    zatcaQrBase64: { type: String, default: '' },
    isSimplifiedTaxInvoice: { type: Boolean, default: false },
  },
  { _id: false },
);

const statusHistorySchema = new mongoose.Schema(
  {
    from: {
      type: String,
      enum: [
        'pending_payment',
        'confirmed',
        'processing',
        'ready_for_pickup',
        'shipped',
        'delivery_failed',
        'delivered',
        'cancelled',
      ],
    },
    to: {
      type: String,
      enum: [
        'pending_payment',
        'confirmed',
        'processing',
        'ready_for_pickup',
        'shipped',
        'delivery_failed',
        'delivered',
        'cancelled',
      ],
      required: true,
    },
    actorType: { type: String, enum: ['customer', 'staff', 'system', 'webhook'], required: true },
    actorId: { type: String },
    actorEmail: { type: String },
    note: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    guestId: {
      type: String,
      default: null,
      index: true,
    },
    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true, index: true },
      phone: { type: String, required: true, trim: true },
    },
    fulfillmentType: {
      type: String,
      enum: ['delivery', 'pickup'],
      required: true,
    },
    deliveryAddress: {
      type: deliveryAddressSchema,
      default: null,
    },
    pickupBranch: {
      type: pickupBranchSchema,
      default: null,
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
    pricing: {
      type: pricingSchema,
      required: true,
    },
    status: {
      type: String,
      enum: [
        'pending_payment',
        'confirmed',
        'processing',
        'ready_for_pickup',
        'shipped',
        'delivery_failed',
        'delivered',
        'cancelled',
      ],
      default: 'pending_payment',
      index: true,
    },
    needsReview: { type: Boolean, default: false, index: true },
    reviewReason: { type: String, default: '' },
    stockReserved: { type: Boolean, default: false },
    stockReleased: { type: Boolean, default: false },
    reservationExpiresAt: { type: Date, default: null, index: true },
    payment: {
      provider: { type: String, enum: ['moyasar', 'mock', 'store_counter'], required: true },
      method: { type: String, enum: ['card', 'applepay', 'stcpay', 'pay_at_store'], required: true },
      status: {
        type: String,
        enum: [
          'pending',
          'paid',
          'failed',
          'pay_on_collection',
          'partially_refunded',
          'refunded',
          'cancelled',
        ],
        default: 'pending',
      },
      intentId: { type: String, sparse: true, index: true },
      transactionId: { type: String, sparse: true, index: true },
      cardBrand: { type: String },
      last4: { type: String },
      paidAt: { type: Date },
      refundedAmount: { type: Number, default: 0, min: 0 },
      refundedHalalas: { type: Number, default: 0, min: 0 },
      refundError: { type: String },
      paymentUnconfirmed: { type: Boolean, default: false },
      reservationExtendedCount: { type: Number, default: 0 },
      webhookEventsProcessed: { type: [String], default: [] },
    },
    shipping: {
      provider: { type: String, enum: ['oto', 'manual', 'mock', 'pickup'], required: true },
      carrier: { type: String },
      providerOrderId: { type: String },
      providerShipmentId: { type: String },
      trackingNumber: { type: String },
      trackingUrl: { type: String },
      labelUrl: { type: String },
      pickupLocationCode: { type: String },
      lastSyncedStatus: { type: String },
      lastSyncedAt: { type: Date },
      shipmentError: { type: String },
      shippedAt: { type: Date },
      deliveredAt: { type: Date },
      deliveryFailedAt: { type: Date },
      deliveryFailedReason: { type: String },
    },
    invoice: {
      type: invoiceSchema,
      default: null,
    },
    creditNotes: {
      type: [creditNoteSchema],
      default: [],
    },
    refunds: {
      type: [refundEntrySchema],
      default: [],
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, reservationExpiresAt: 1 });
orderSchema.index({ 'shipping.provider': 1, status: 1 });

const OrderModel: Model<IOrder> =
  (mongoose.models.Order as Model<IOrder> | undefined) ||
  mongoose.model<IOrder>('Order', orderSchema);

export default OrderModel;
