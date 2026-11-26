/**
 * @file categoryController.js
 * @description Controller for the 2-tier catalog taxonomy tree (category -> subcategory).
 * Provides nested tree generation for MegaMenu and Admin Hub, plus CRUD operations.
 */

import Category from '../models/category.model.js';
import AttributeDefinition from '../models/attribute.model.js';
import Product from '../models/product.model.js';
import { resolveIntersectedSpecTemplate, syncProductSpecArrays } from '../utils/catalogSpecs.js';

/**
 * Builds a nested 2-tier tree from a flat list of categories
 * @param {Array} categories
 * @returns {Array} Tree rooted at top-level categories
 */
function buildCategoryTree(categories) {
  const map = new Map();
  const roots = [];

  // Clone objects and initialize children array
  categories.forEach((cat) => {
    const raw = cat.toObject ? cat.toObject() : { ...cat };
    raw.children = [];
    map.set(String(raw._id), raw);
  });

  categories.forEach((cat) => {
    const id = String(cat._id);
    const item = map.get(id);
    const parentId = cat.parentCategory ? String(cat.parentCategory._id || cat.parentCategory) : null;

    if (parentId && map.has(parentId)) {
      map.get(parentId).children.push(item);
    } else if (!parentId || cat.tier === 'category') {
      roots.push(item);
    }
  });

  return roots;
}

/**
 * GET /api/categories/tree
 * Returns the full 2-tier nested taxonomy tree
 */
export const getCategoriesTree = async (_req, res) => {
  try {
    const categories = await Category.find({
      'name.ar': { $exists: true, $ne: '' }
    }).sort({ displayOrder: 1, createdAt: 1 });
    const tree = buildCategoryTree(categories);
    res.status(200).json(tree);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET /api/categories (and legacy readCategories)
 * Returns flat category list with optional filtering by tier, parentCategory, isFeatured
 */
export const readCategories = async (req, res) => {
  try {
    const filter = {};
    if (req.query.tier) {
      filter.tier = req.query.tier;
    }
    if (req.query.parentCategory) {
      filter.parentCategory = req.query.parentCategory === 'null' ? null : req.query.parentCategory;
    }
    if (req.query.isFeatured !== undefined) {
      filter.isFeatured = req.query.isFeatured === 'true';
    }

    const categories = await Category.find(filter).sort({ displayOrder: 1, createdAt: 1 });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCategories = readCategories;

/**
 * GET /api/categories/:idOrSlug
 */
export const readCategory = async (req, res) => {
  try {
    const param = req.params.categoryId || req.params.idOrSlug;
    let category;

    if (param.match(/^[0-9a-fA-F]{24}$/)) {
      category = await Category.findById(param).populate('parentCategory');
    } else {
      category = await Category.findOne({ slug: param.toLowerCase() }).populate('parentCategory');
    }

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Also fetch immediate subcategories
    const subcategories = await Category.find({ parentCategory: category._id }).sort({ displayOrder: 1 });

    res.status(200).json({
      ...category.toObject(),
      subcategories
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCategory = readCategory;

/**
 * GET /api/categories/effective-template?categoryIds=id1,id2
 * Computes inherited (single) or intersected (multi) spec template hydrated with AttributeDefinitions.
 */
export const getEffectiveTemplate = async (req, res) => {
  try {
    const raw = String(req.query.categoryIds || req.query.categories || '');
    const tokens = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (tokens.length === 0) {
      return res.status(200).json({ template: [], attributes: [] });
    }

    const flatCategories = await Category.find().lean();
    const byId = new Map(flatCategories.map((c) => [String(c._id), c]));
    const bySlug = new Map(flatCategories.map((c) => [String(c.slug).toLowerCase(), c]));

    const resolvedIds = tokens
      .map((t) => byId.get(t)?._id || bySlug.get(t.toLowerCase())?._id)
      .filter(Boolean)
      .map(String);

    const template = resolveIntersectedSpecTemplate(flatCategories, resolvedIds);
    const attrDefs = await AttributeDefinition.find({
      code: { $in: template.map((t) => t.attributeCode) }
    }).lean();
    const attrByCode = new Map(attrDefs.map((a) => [a.code, a]));

    const attributes = template
      .map((t) => attrByCode.get(t.attributeCode))
      .filter(Boolean);

    res.status(200).json({ template, attributes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

function parseBilingualField(raw) {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (_e) {
        // Fallback to plain string
      }
    }
    return { ar: trimmed, en: trimmed };
  }
  return raw;
}

function normalizeParentId(raw) {
  if (raw === undefined || raw === null || raw === '' || raw === 'null') return null;
  return raw;
}

/**
 * POST /api/categories (Admin)
 */
export const createCategory = async (req, res) => {
  try {
    const {
      name,
      description,
      slug,
      tier,
      parentCategory,
      image,
      displayOrder,
      isFeatured,
      specTemplate,
      excludedAttributes
    } = req.body;

    // Format bilingual name/description (supports both JSON & FormData)
    const bilingualName = parseBilingualField(name);
    const bilingualDesc = parseBilingualField(description);

    let computedSlug = slug;
    if (!computedSlug && bilingualName?.en) {
      computedSlug = bilingualName.en
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    let parsedTemplate = specTemplate;
    if (typeof parsedTemplate === 'string') {
      try {
        parsedTemplate = JSON.parse(parsedTemplate);
      } catch (_e) {
        parsedTemplate = [];
      }
    }

    let parsedExcluded = excludedAttributes;
    if (typeof parsedExcluded === 'string') {
      try {
        parsedExcluded = JSON.parse(parsedExcluded);
      } catch (_e) {
        parsedExcluded = [];
      }
    }

    const cleanExcluded = Array.isArray(parsedExcluded)
      ? parsedExcluded.map((c) => String(c || '').trim().toLowerCase()).filter(Boolean)
      : [];

    const cleanParent = normalizeParentId(parentCategory);
    const newCategory = await Category.create({
      name: bilingualName,
      description: bilingualDesc || { ar: '', en: '' },
      slug: computedSlug || `cat-${Date.now()}`,
      tier: tier || (cleanParent ? 'subcategory' : 'category'),
      parentCategory: cleanParent,
      specTemplate: Array.isArray(parsedTemplate) ? parsedTemplate : [],
      excludedAttributes: cleanExcluded,
      image: req.processedImage || image || '',
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
      isFeatured: isFeatured === true || isFeatured === 'true'
    });

    res.status(201).json(newCategory);
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Failed to create category' });
  }
};

/**
 * Cascades ancestor recalculation down child categories and their products after reparenting.
 */
async function cascadeAncestorSync(rootCatId) {
  const queue = [String(rootCatId)];
  const visited = new Set();

  while (queue.length > 0) {
    const curId = queue.shift();
    if (!curId || visited.has(curId)) continue;
    visited.add(curId);

    const cat = await Category.findById(curId);
    if (!cat) continue;
    await cat.save();

    const affectedProducts = await Product.find({ category: cat._id }).lean();
    for (const p of affectedProducts) {
      const nextAncestors = [...(cat.ancestors || []), cat._id];
      syncProductSpecArrays(p);
      await Product.collection.updateOne(
        { _id: p._id },
        {
          $set: {
            categoryAncestors: nextAncestors,
            specs: p.specs || [],
            variants: p.variants || [],
            effectiveMinPrice: p.effectiveMinPrice || 0
          }
        }
      );
    }

    const children = await Category.find({ parentCategory: cat._id }).select('_id').lean();
    for (const child of children) {
      queue.push(String(child._id));
    }
  }
}

/**
 * PUT /api/categories/:categoryId (Admin)
 */
export const updateCategory = async (req, res) => {
  try {
    const id = req.params.categoryId || req.params.id;
    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const {
      name,
      description,
      slug,
      tier,
      parentCategory,
      image,
      displayOrder,
      isFeatured,
      specTemplate,
      excludedAttributes
    } = req.body;

    const prevParent = category.parentCategory ? String(category.parentCategory) : null;

    const parsedName = parseBilingualField(name);
    if (parsedName) {
      category.name = parsedName;
    }
    if (description !== undefined) {
      category.description = parseBilingualField(description) || { ar: '', en: '' };
    }
    if (slug) category.slug = slug.toLowerCase();
    if (parentCategory !== undefined) {
      category.parentCategory = normalizeParentId(parentCategory);
    }
    if (tier) {
      category.tier = tier;
    } else if (parentCategory !== undefined) {
      category.tier = category.parentCategory ? 'subcategory' : 'category';
    }
    if (specTemplate !== undefined) {
      let parsedTemplate = specTemplate;
      if (typeof parsedTemplate === 'string') {
        try {
          parsedTemplate = JSON.parse(parsedTemplate);
        } catch (_e) {
          parsedTemplate = [];
        }
      }
      if (Array.isArray(parsedTemplate)) {
        category.specTemplate = parsedTemplate;
      }
    }
    if (excludedAttributes !== undefined) {
      let parsedExcluded = excludedAttributes;
      if (typeof parsedExcluded === 'string') {
        try {
          parsedExcluded = JSON.parse(parsedExcluded);
        } catch (_e) {
          parsedExcluded = [];
        }
      }
      if (Array.isArray(parsedExcluded)) {
        category.excludedAttributes = parsedExcluded
          .map((c) => String(c || '').trim().toLowerCase())
          .filter(Boolean);
      }
    }
    if (image !== undefined) category.image = image;
    if (req.processedImage) category.image = req.processedImage;
    if (displayOrder !== undefined) category.displayOrder = Number(displayOrder);
    if (isFeatured !== undefined) category.isFeatured = isFeatured === true || isFeatured === 'true';

    await category.save();

    const nextParent = category.parentCategory ? String(category.parentCategory) : null;
    if (prevParent !== nextParent) {
      await cascadeAncestorSync(category._id);
    }

    res.status(200).json(category);
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Failed to update category' });
  }
};

/**
 * DELETE /api/categories/:categoryId (Admin)
 */
export const deleteCategory = async (req, res) => {
  try {
    const id = req.params.categoryId || req.params.id;
    // Check if category has children
    const childCount = await Category.countDocuments({ parentCategory: id });
    if (childCount > 0) {
      return res.status(400).json({
        message: 'Cannot delete category with existing sub-categories. Please reassign or delete sub-categories first.'
      });
    }

    const result = await Category.findByIdAndDelete(id);
    if (!result) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.status(200).json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
