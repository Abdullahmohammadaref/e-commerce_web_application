/**
 * @file category.model.js
 * @description Mongoose schema for the 2-tier catalog taxonomy tree (category -> subcategory)
 * supporting bilingual Arabic/English names, hierarchical parent references, and display ordering.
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

const categorySpecTemplateItemSchema = new mongoose.Schema(
  {
    attributeCode: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    required: {
      type: Boolean,
      default: false
    },
    filterOrder: {
      type: Number,
      default: 0
    }
  },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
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
    tier: {
      type: String,
      enum: ['category', 'subcategory'],
      default: 'category',
      required: true
    },
    parentCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null
    },
    ancestors: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Category',
      default: []
    },
    specTemplate: {
      type: [categorySpecTemplateItemSchema],
      default: []
    },
    excludedAttributes: {
      type: [{ type: String, trim: true, lowercase: true }],
      default: []
    },
    image: {
      type: String,
      default: ''
    },
    displayOrder: {
      type: Number,
      default: 0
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

// Indexes
categorySchema.index({ tier: 1, displayOrder: 1 });
categorySchema.index({ parentCategory: 1 });
categorySchema.index({ ancestors: 1 });

// Compatibility helper to handle legacy plain string name in requests
categorySchema.pre('validate', function (next) {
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
  next();
});

// Maintain ordered ancestor ID array automatically from parentCategory chain
categorySchema.pre('save', async function () {
  if (!this.parentCategory) {
    this.ancestors = [];
    return;
  }

  const CategoryModel = mongoose.models.Category;
  if (!CategoryModel || String(this.parentCategory) === String(this._id)) {
    this.ancestors = [];
    return;
  }

  const parent = await CategoryModel.findById(this.parentCategory).select('_id ancestors').lean();
  if (!parent) {
    this.ancestors = [];
    return;
  }

  const chain = Array.isArray(parent.ancestors) ? parent.ancestors : [];
  const seen = new Set(chain.map((id) => String(id)));
  if (!seen.has(String(parent._id)) && String(parent._id) !== String(this._id)) {
    this.ancestors = [...chain, parent._id];
  } else {
    this.ancestors = chain;
  }
});

const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

export default Category;
