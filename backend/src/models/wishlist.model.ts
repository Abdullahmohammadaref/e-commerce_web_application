/**
 * @file wishlist.model.ts
 * @description Mongoose schema for Guest & User saved wishlists supporting variant-level
 * bookmarks and unique public share tokens.
 */

import mongoose, { type HydratedDocument, type Model } from 'mongoose';

export interface WishlistItemSubdoc {
  product: mongoose.Types.ObjectId;
  variantSku: string;
  addedAt: Date;
}

export interface WishlistDoc {
  guestId?: string;
  userId?: mongoose.Types.ObjectId | null;
  items: WishlistItemSubdoc[];
  shareToken?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type WishlistDocument = HydratedDocument<WishlistDoc>;

const wishlistItemSchema = new mongoose.Schema<WishlistItemSubdoc>(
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
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const wishlistSchema = new mongoose.Schema<WishlistDoc>(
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
      type: [wishlistItemSchema],
      default: () => [],
    },
    shareToken: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  },
);

export const WishlistModel: Model<WishlistDoc> =
  (mongoose.models.Wishlist as Model<WishlistDoc> | undefined) ||
  mongoose.model<WishlistDoc>('Wishlist', wishlistSchema);

export default WishlistModel;
