/**
 * @file product.model.js
 * @description Mongoose schema for lighting & electrical products with dynamic specification attributes,
 * bilingual Arabic/English details, and explicit SKU variant matrix with multi-warehouse stock.
 */

import mongoose from 'mongoose';
import { syncProductSpecArrays } from '../utils/catalogSpecs.js';

const bilingualRequiredSchema = new mongoose.Schema(
  {
    ar: { type: String, required: true, trim: true },
    en: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const bilingualOptionalSchema = new mongoose.Schema(
  {
    ar: { type: String, default: '', trim: true },
    en: { type: String, default: '', trim: true }
  },
  { _id: false }
);

const opticalSpecsSchema = new mongoose.Schema(
  {
    wattage: { type: Number, default: 0 },
    lumens: { type: Number, default: 0 },
    cri: { type: String, default: '' },
    ugr: { type: Number, default: 0 },
    cutoutDiameter: { type: String, default: '' },
    ipRating: { type: String, default: '' }
  },
  { _id: false }
);

const specEntrySchema = new mongoose.Schema(
  {
    k: { type: String, required: true, trim: true, lowercase: true },
    v: { type: mongoose.Schema.Types.Mixed }
  },
  { _id: false }
);

const variantWarehouseStockSchema = new mongoose.Schema(
  {
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse', required: true },
    code: { type: String, default: '', trim: true, lowercase: true },
    quantity: { type: Number, default: 0, min: 0 }
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true },
    finish: { type: String, default: '', trim: true },
    cct: { type: String, default: '', trim: true },
    beamAngle: { type: String, default: '', trim: true },
    variantSpecs: {
      type: [specEntrySchema],
      default: []
    },
    priceAdjustment: { type: Number, default: 0 },
    warehouseStock: {
      type: [variantWarehouseStockSchema],
      default: () => []
    },
    image: { type: String, default: '' }
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: bilingualRequiredSchema,
      required: true
    },
    description: {
      type: bilingualOptionalSchema,
      default: () => ({ ar: '', en: '' })
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true
    },
    categoryAncestors: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Category',
      default: []
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: true
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    effectiveMinPrice: {
      type: Number,
      min: 0,
      default: 0
    },
    // Backwards-compatible alias for basePrice
    price: {
      type: Number,
      min: 0,
      default: 0
    },
    image: {
      type: String,
      default: ''
    },
    thumbnail: {
      type: String,
      default: ''
    },
    hoverImage: {
      type: String,
      default: ''
    },
    enableHoverImage: {
      type: Boolean,
      default: false
    },
    gallery: {
      type: [String],
      default: []
    },
    specSheetPdfUrl: {
      type: String,
      default: ''
    },
    opticalSpecs: {
      type: opticalSpecsSchema,
      default: () => ({})
    },
    specs: {
      type: [specEntrySchema],
      default: []
    },
    variants: {
      type: [variantSchema],
      default: []
    },
    stock: {
      type: Number,
      default: 0,
      min: 0
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    featuredRank: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['active', 'draft', 'archived'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

// Search and filter indexes (omit duplicate slug: 1 index)
productSchema.index({
  'name.ar': 'text',
  'name.en': 'text',
  'description.ar': 'text',
  'description.en': 'text'
});
productSchema.index({ category: 1, status: 1 });
productSchema.index({ categoryAncestors: 1, status: 1 });
productSchema.index({ brand: 1, status: 1 });
productSchema.index({ basePrice: 1 });
productSchema.index({ effectiveMinPrice: 1 });
productSchema.index({ isFeatured: -1, featuredRank: -1 });
productSchema.index({ 'specs.k': 1, 'specs.v': 1 });
productSchema.index({ 'variants.variantSpecs.k': 1, 'variants.variantSpecs.v': 1 });
productSchema.index({ 'variants.cct': 1 });
productSchema.index({ 'variants.finish': 1 });
productSchema.index({ 'variants.beamAngle': 1 });
productSchema.index({ 'opticalSpecs.ugr': 1 });
productSchema.index({ 'opticalSpecs.cri': 1 });
productSchema.index({ 'opticalSpecs.cutoutDiameter': 1 });

// Pre-validate hook for slug, price, spec normalization, and stock synchronization
productSchema.pre('validate', function (next) {
  if (typeof this.name === 'string') {
    const val = this.name;
    this.name = { ar: val, en: val };
  }
  if (typeof this.description === 'string') {
    const val = this.description;
    this.description = { ar: val, en: val };
  }
  if (!this.slug && this.name?.en) {
    this.slug = this.name.en
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  if (this.basePrice === 0 && this.price > 0) {
    this.basePrice = this.price;
  } else if (this.price === 0 && this.basePrice > 0) {
    this.price = this.basePrice;
  }

  // Calculate total stock across dynamic warehouseStock entries
  if (Array.isArray(this.variants) && this.variants.length > 0) {
    this.stock = this.variants.reduce((acc, v) => {
      const entries = Array.isArray(v.warehouseStock) ? v.warehouseStock : [];
      const dynamicSum = entries.reduce(
        (s, entry) => s + Math.max(0, Number(entry.quantity) || 0),
        0
      );
      return acc + dynamicSum;
    }, 0);
  }

  syncProductSpecArrays(this);

  next();
});

// Pre-save hook to maintain full categoryAncestors array for instant tree queries
productSchema.pre('save', async function () {
  if (!this.category) {
    this.categoryAncestors = [];
    return;
  }
  const CategoryModel = mongoose.models.Category;
  if (!CategoryModel) {
    this.categoryAncestors = [this.category];
    return;
  }
  const cat = await CategoryModel.findById(this.category).select('_id ancestors').lean();
  if (cat) {
    const chain = Array.isArray(cat.ancestors) ? cat.ancestors : [];
    const seen = new Set(chain.map((id) => String(id)));
    if (!seen.has(String(cat._id))) {
      this.categoryAncestors = [...chain, cat._id];
    } else {
      this.categoryAncestors = chain;
    }
  } else {
    this.categoryAncestors = [this.category];
  }
});

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

export default Product;
