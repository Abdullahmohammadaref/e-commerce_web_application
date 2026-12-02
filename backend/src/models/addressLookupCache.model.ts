/**
 * @file addressLookupCache.model.ts
 * @description MongoDB cache of normalized Saudi National Address lookups keyed by short address code,
 * so repeated checkouts with the same code never spend the SPL API quota twice.
 */

import mongoose, { type Model } from 'mongoose';
import type { NormalizedNationalAddress } from '../services/address/AddressLookupService.ts';

export interface AddressLookupCacheDoc {
  shortCode: string;
  provider: string;
  address: NormalizedNationalAddress;
  createdAt?: Date;
  updatedAt?: Date;
}

const addressLookupCacheSchema = new mongoose.Schema<AddressLookupCacheDoc>(
  {
    shortCode: { type: String, required: true, trim: true, uppercase: true },
    provider: { type: String, required: true, trim: true },
    address: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

addressLookupCacheSchema.index({ shortCode: 1, provider: 1 }, { unique: true });

export const AddressLookupCacheModel: Model<AddressLookupCacheDoc> =
  (mongoose.models.AddressLookupCache as Model<AddressLookupCacheDoc> | undefined) ||
  mongoose.model<AddressLookupCacheDoc>('AddressLookupCache', addressLookupCacheSchema);

export default AddressLookupCacheModel;
