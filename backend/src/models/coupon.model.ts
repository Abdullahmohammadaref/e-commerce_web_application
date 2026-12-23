/**
 * @file coupon.model.ts
 * @description Mongoose schema for promotional codes and single-use store-credit vouchers
 * generated from resolved return and 5-year warranty claims.
 */

import mongoose, { type HydratedDocument, type Model } from 'mongoose';
import type { ICoupon } from '../types/admin.ts';

export type CouponDocument = HydratedDocument<ICoupon>;

const couponSchema = new mongoose.Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    discountType: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0.01,
    },
    minOrderAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxUses: {
      type: Number,
      default: 0,
      min: 0,
    },
    usedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isStoreCredit: {
      type: Boolean,
      default: false,
      index: true,
    },
    issuedForClaim: {
      type: String,
      default: '',
      trim: true,
      uppercase: true,
    },
  },
  {
    timestamps: true,
    collection: 'coupons',
  },
);

const CouponModel: Model<ICoupon> =
  (mongoose.models.Coupon as Model<ICoupon> | undefined) ||
  mongoose.model<ICoupon>('Coupon', couponSchema);

export default CouponModel;
