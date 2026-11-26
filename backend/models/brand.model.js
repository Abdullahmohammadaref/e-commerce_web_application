/**
 * @file brand.model.js
 * @description Mongoose schema for lighting manufacturer brands and certified partners,
 * with bilingual details, logo assets, country of origin, and partner strip display.
 */

import mongoose from 'mongoose';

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

const brandSchema = new mongoose.Schema(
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
    logoUrl: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: ''
    },
    countryOfOrigin: {
      type: String,
      default: ''
    },
    isPartner: {
      type: Boolean,
      default: false
    },
    isFeatured: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

brandSchema.index({ isPartner: 1 });

brandSchema.pre('validate', function (next) {
  if (typeof this.name === 'string') {
    const val = this.name;
    this.name = { ar: val, en: val };
  }
  if (!this.slug && this.name?.en) {
    this.slug = this.name.en
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  if (!this.logoUrl && this.image) {
    this.logoUrl = this.image;
  }
  next();
});

const Brand = mongoose.models.Brand || mongoose.model('Brand', brandSchema);

export default Brand;
