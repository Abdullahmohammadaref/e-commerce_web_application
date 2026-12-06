/**
 * @file warehouse.model.ts
 * @description Mongoose model and TypeScript interface defining store warehouses and fulfillment
 * locations managed from Business Settings with bilingual EN/AR names and automatic slug codes.
 */

import mongoose, { type Model, type HydratedDocument } from 'mongoose';

export interface BilingualWarehouseText {
  ar: string;
  en: string;
}

export interface WarehouseLocationPoint {
  lat: number;
  lng: number;
}

export interface IWarehouse {
  _id?: mongoose.Types.ObjectId | string;
  code: string;
  name: BilingualWarehouseText;
  city: BilingualWarehouseText;
  shortCode?: string;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  workingNotes?: BilingualWarehouseText;
  location?: WarehouseLocationPoint | null;
  otoPickupLocationCode?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export type WarehouseDocument = HydratedDocument<IWarehouse>;

const bilingualRequiredSchema = new mongoose.Schema<BilingualWarehouseText>(
  {
    ar: { type: String, required: true, trim: true },
    en: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const bilingualOptionalSchema = new mongoose.Schema<BilingualWarehouseText>(
  {
    ar: { type: String, default: '', trim: true },
    en: { type: String, default: '', trim: true }
  },
  { _id: false }
);

const warehouseLocationSchema = new mongoose.Schema<WarehouseLocationPoint>(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  { _id: false }
);

const warehouseSchema = new mongoose.Schema<IWarehouse>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    name: {
      type: bilingualRequiredSchema,
      required: true
    },
    city: {
      type: bilingualOptionalSchema,
      default: () => ({ ar: '', en: '' })
    },
    shortCode: {
      type: String,
      default: '',
      trim: true,
      uppercase: true
    },
    district: {
      type: String,
      default: '',
      trim: true
    },
    street: {
      type: String,
      default: '',
      trim: true
    },
    buildingNumber: {
      type: String,
      default: '',
      trim: true
    },
    postCode: {
      type: String,
      default: '',
      trim: true
    },
    additionalNumber: {
      type: String,
      default: '',
      trim: true
    },
    workingNotes: {
      type: bilingualOptionalSchema,
      default: () => ({ ar: '', en: '' })
    },
    location: {
      type: warehouseLocationSchema,
      default: null
    },
    otoPickupLocationCode: {
      type: String,
      default: '',
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    sortOrder: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

warehouseSchema.index({ isActive: 1, sortOrder: 1 });

warehouseSchema.pre('validate', function () {
  if (!this.code && this.name?.en) {
    const generated = this.name.en
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s-]+/g, '_')
      .replace(/^_+|_+$/g, '');
    this.code = generated || `wh_${Date.now()}`;
  }
});

const WarehouseModel: Model<IWarehouse> =
  (mongoose.models.Warehouse as Model<IWarehouse> | undefined) ||
  mongoose.model<IWarehouse>('Warehouse', warehouseSchema);

export default WarehouseModel;
