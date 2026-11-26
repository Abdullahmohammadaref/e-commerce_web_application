/**
 * @file attribute.model.js
 * @description Mongoose schema defining reusable, store-managed product specification attributes
 * (types, units, fixed ordered options, swatches, and storefront filter configuration).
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

const attributeOptionSchema = new mongoose.Schema(
  {
    value: { type: String, required: true, trim: true },
    label: {
      type: bilingualRequiredSchema,
      required: true
    },
    colorHex: { type: String, default: '', trim: true },
    order: { type: Number, default: 0 }
  },
  { _id: false }
);

const attributeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    label: {
      type: bilingualRequiredSchema,
      required: true
    },
    type: {
      type: String,
      enum: ['enum', 'multi_enum', 'number', 'boolean'],
      default: 'enum',
      required: true
    },
    unit: {
      type: bilingualOptionalSchema,
      default: () => ({ ar: '', en: '' })
    },
    options: {
      type: [attributeOptionSchema],
      default: []
    },
    filterConfig: {
      enabled: { type: Boolean, default: true },
      widget: {
        type: String,
        enum: ['checkbox', 'swatch', 'range', 'toggle'],
        default: 'checkbox'
      },
      showCollapsed: { type: Boolean, default: false },
      sortOrder: { type: Number, default: 0 }
    },
    variantAxis: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

attributeSchema.index({ 'filterConfig.enabled': 1, 'filterConfig.sortOrder': 1 });

attributeSchema.pre('validate', function () {
  if (!this.code && this.label?.en) {
    this.code = this.label.en
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s-]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }
});

const AttributeDefinition =
  mongoose.models.AttributeDefinition || mongoose.model('AttributeDefinition', attributeSchema);

export default AttributeDefinition;
