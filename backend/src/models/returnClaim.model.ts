/**
 * @file returnClaim.model.ts
 * @description Mongoose schema for Phase 06 return & 5-year warranty claims.
 * Claims live separately from orders so submitting a claim never mutates order.status.
 */

import mongoose, { type HydratedDocument, type Model } from 'mongoose';
import type { IReturnClaim } from '../types/support.ts';

export type ReturnClaimDocument = HydratedDocument<IReturnClaim>;

const claimItemSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, trim: true },
    variantSku: { type: String, required: true, trim: true },
    nameAr: { type: String, default: '', trim: true },
    nameEn: { type: String, default: '', trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    reason: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const pickupShipmentSchema = new mongoose.Schema(
  {
    provider: { type: String, enum: ['oto', 'manual', 'mock'], default: 'manual' },
    carrier: { type: String, default: '', trim: true },
    trackingNumber: { type: String, default: '', trim: true },
    trackingUrl: { type: String, default: '', trim: true },
    bookedAt: { type: Date, default: null },
  },
  { _id: false },
);

const returnClaimSchema = new mongoose.Schema<IReturnClaim>(
  {
    claimNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    type: {
      type: String,
      enum: ['return', 'warranty'],
      required: true,
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    orderNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [claimItemSchema],
      required: true,
      validate: {
        validator: (val: unknown[]) => Array.isArray(val) && val.length > 0,
        message: 'At least one item is required in a claim',
      },
    },
    customerNote: { type: String, default: '', trim: true },
    evidencePhotos: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['requested', 'approved', 'rejected', 'resolved'],
      default: 'requested',
      required: true,
      index: true,
    },
    resolution: {
      type: String,
      enum: [
        'refund_gateway',
        'refund_bank_transfer',
        'store_credit',
        'replacement_shipment',
        'repair',
        'rejected',
      ],
      default: undefined,
    },
    staffNote: { type: String, default: '', trim: true },
    pickupShipment: { type: pickupShipmentSchema, default: undefined },
    refundReference: { type: String, default: '', trim: true },
  },
  {
    timestamps: true,
    collection: 'return_claims',
  },
);

returnClaimSchema.index({ user: 1, createdAt: -1 });
returnClaimSchema.index({ orderNumber: 1, type: 1 });

const ReturnClaimModel: Model<IReturnClaim> =
  (mongoose.models.ReturnClaim as Model<IReturnClaim> | undefined) ||
  mongoose.model<IReturnClaim>('ReturnClaim', returnClaimSchema);

export default ReturnClaimModel;
