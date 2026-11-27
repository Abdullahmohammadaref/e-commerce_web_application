/**
 * @file cart.model.ts
 * @description Mongoose models for Guest & User shopping carts and immutable Shared Cart snapshots,
 * storing variant SKU, dynamic selectedSpecs, quantities, and priceAtAddition.
 */

import mongoose, { type HydratedDocument, type Model } from 'mongoose';

export interface CartItemSubdoc {
  product: mongoose.Types.ObjectId;
  variantSku: string;
  selectedSpecs: Record<string, string | number | boolean>;
  quantity: number;
  priceAtAddition: number;
}

export interface CartDoc {
  guestId?: string;
  userId?: mongoose.Types.ObjectId | null;
  items: CartItemSubdoc[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SharedCartDoc {
  shareToken: string;
  createdByGuestId?: string;
  createdByUserId?: mongoose.Types.ObjectId | null;
  items: CartItemSubdoc[];
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CartDocument = HydratedDocument<CartDoc>;
export type SharedCartDocument = HydratedDocument<SharedCartDoc>;

const cartItemSchema = new mongoose.Schema<CartItemSubdoc>(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    variantSku: {
      type: String,
      required: true,
      trim: true,
    },
    selectedSpecs: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({}),
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    priceAtAddition: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  { _id: false },
);

const cartSchema = new mongoose.Schema<CartDoc>(
  {
    guestId: {
      type: String,
      trim: true,
      index: true,
      sparse: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      sparse: true,
      default: null,
    },
    items: {
      type: [cartItemSchema],
      default: () => [],
    },
  },
  {
    timestamps: true,
  },
);

const sharedCartSchema = new mongoose.Schema<SharedCartDoc>(
  {
    shareToken: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    createdByGuestId: {
      type: String,
      trim: true,
      default: '',
    },
    createdByUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    items: {
      type: [cartItemSchema],
      default: () => [],
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  },
  {
    timestamps: true,
  },
);

sharedCartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const CartModel: Model<CartDoc> =
  (mongoose.models.Cart as Model<CartDoc> | undefined) ||
  mongoose.model<CartDoc>('Cart', cartSchema);

export const SharedCartModel: Model<SharedCartDoc> =
  (mongoose.models.SharedCart as Model<SharedCartDoc> | undefined) ||
  mongoose.model<SharedCartDoc>('SharedCart', sharedCartSchema);

export default CartModel;
