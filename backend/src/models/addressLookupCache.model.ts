/**
 * @file addressLookupCache.model.ts
 * @description 30-day MongoDB TTL cache for Saudi National Address (SPL), OTO short-code,
 * and OSM Nominatim lookups to protect monthly API quotas and improve checkout latency.
 */

import mongoose, { type Model, type HydratedDocument } from 'mongoose';

export type AddressCacheKind = 'short_code' | 'reverse' | 'search';
export type AddressCacheSource = 'spl' | 'oto' | 'osm' | 'mock';

export interface IAddressLookupCache {
  _id?: mongoose.Types.ObjectId | string;
  cacheKey: string;
  kind: AddressCacheKind;
  source: AddressCacheSource;
  payload: Record<string, unknown>;
  expiresAt: Date;
  createdAt?: Date;
}

export type AddressLookupCacheDocument = HydratedDocument<IAddressLookupCache>;

const addressLookupCacheSchema = new mongoose.Schema<IAddressLookupCache>(
  {
    cacheKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    kind: {
      type: String,
      enum: ['short_code', 'reverse', 'search'],
      required: true,
    },
    source: {
      type: String,
      enum: ['spl', 'oto', 'osm', 'mock'],
      required: true,
    },
    payload: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      expires: 0,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

const AddressLookupCacheModel: Model<IAddressLookupCache> =
  (mongoose.models.AddressLookupCache as Model<IAddressLookupCache> | undefined) ||
  mongoose.model<IAddressLookupCache>('AddressLookupCache', addressLookupCacheSchema);

export default AddressLookupCacheModel;
