/**
 * @file catalogSpecs.js
 * @description Shared catalog specification normalization, default lighting/electrical attributes,
 * category template inheritance resolver, and idempotent backfill utilities.
 */

import AttributeDefinition from '../models/attribute.model.js';
import Category from '../models/category.model.js';
import Product from '../models/product.model.js';

/**
 * Canonical finish normalization mapping so seeded aliases ("White", "Black", "Gold")
 * resolve cleanly to consistent storefront swatches alongside custom finish names.
 */
const FINISH_ALIAS_MAP = {
  white: 'Matte White',
  'matte white': 'Matte White',
  black: 'Matte Black',
  'matte black': 'Matte Black',
  'brushed brass': 'Brushed Brass',
  gold: 'Brushed Brass',
  'champagne gold': 'Brushed Brass',
  'anodized bronze': 'Anodized Bronze',
  bronze: 'Anodized Bronze',
  silver: 'Silver',
  chrome: 'Silver'
};

/**
 * Returns normalized canonical finish label while preserving unrecognized custom finishes.
 * @param {string} rawFinish
 * @returns {string}
 */
export function normalizeFinishValue(rawFinish) {
  const trimmed = String(rawFinish || '').trim();
  if (!trimmed) return '';
  const mapped = FINISH_ALIAS_MAP[trimmed.toLowerCase()];
  return mapped || trimmed;
}

/**
 * Expands a canonical finish value back to matching legacy/canonical variants for DB queries.
 * @param {string} finishVal
 * @returns {string[]}
 */
export function expandFinishAliases(finishVal) {
  const canonical = normalizeFinishValue(finishVal);
  const aliases = new Set([String(finishVal).trim(), canonical]);
  for (const [alias, target] of Object.entries(FINISH_ALIAS_MAP)) {
    if (target === canonical) {
      aliases.add(alias);
      aliases.add(alias.replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }
  return Array.from(aliases).filter(Boolean);
}

/**
 * Bidirectional sync between legacy opticalSpecs/variant fields and Attribute Pattern
 * (`specs: [{ k, v }]` and `variants[].variantSpecs: [{ k, v }]`).
 * Preserves any custom non-optical specs stored on the product or variants.
 * @param {object} doc
 */
export function syncProductSpecArrays(doc) {
  const specMap = new Map();

  // 1. Existing arbitrary specs
  if (Array.isArray(doc.specs)) {
    for (const entry of doc.specs) {
      if (entry && entry.k !== undefined && entry.v !== undefined && entry.v !== '') {
        if (Array.isArray(entry.v) && entry.v.length === 0) continue;
        specMap.set(String(entry.k).trim().toLowerCase(), entry.v);
      }
    }
  }

  // 2. Sync opticalSpecs -> specs (opticalSpecs takes precedence if explicitly populated and spec absent)
  const optical = doc.opticalSpecs || {};
  const opticalMappings = [
    ['wattage', optical.wattage, (v) => Number(v) > 0],
    ['lumens', optical.lumens, (v) => Number(v) > 0],
    ['cri', optical.cri, (v) => String(v || '').trim() !== ''],
    ['ugr', optical.ugr, (v) => Number(v) > 0],
    ['cutout_mm', optical.cutoutDiameter, (v) => String(v || '').trim() !== ''],
    ['ip_rating', optical.ipRating, (v) => String(v || '').trim() !== '']
  ];

  for (const [key, val, isValid] of opticalMappings) {
    if (val !== undefined && val !== null && isValid(val)) {
      if (!specMap.has(key)) {
        specMap.set(key, val);
      }
    }
  }

  // Reverse populate opticalSpecs if set via specs directly
  if (specMap.has('wattage') && !optical.wattage) optical.wattage = Number(specMap.get('wattage'));
  if (specMap.has('lumens') && !optical.lumens) optical.lumens = Number(specMap.get('lumens'));
  if (specMap.has('cri') && !optical.cri) optical.cri = String(specMap.get('cri'));
  if (specMap.has('ugr') && !optical.ugr) optical.ugr = Number(specMap.get('ugr'));
  if (specMap.has('cutout_mm') && !optical.cutoutDiameter) {
    optical.cutoutDiameter = String(specMap.get('cutout_mm'));
  }
  if (specMap.has('ip_rating') && !optical.ipRating) {
    optical.ipRating = String(specMap.get('ip_rating'));
  }

  doc.specs = Array.from(specMap.entries()).map(([k, v]) => ({ k, v }));

  // 3. Variants bidirectional sync
  const basePrice = Number(doc.basePrice || doc.price || 0);
  if (Array.isArray(doc.variants) && doc.variants.length > 0) {
    const prices = [];
    for (const variant of doc.variants) {
      const vMap = new Map();
      if (Array.isArray(variant.variantSpecs)) {
        for (const ve of variant.variantSpecs) {
          if (ve && ve.k !== undefined && ve.v !== undefined && ve.v !== '') {
            vMap.set(String(ve.k).trim().toLowerCase(), ve.v);
          }
        }
      }
      if (variant.finish) {
        vMap.set('finish', normalizeFinishValue(variant.finish));
      } else if (vMap.has('finish')) {
        variant.finish = String(vMap.get('finish'));
      }
      if (variant.cct) {
        vMap.set('cct', String(variant.cct).trim());
      } else if (vMap.has('cct')) {
        variant.cct = String(vMap.get('cct'));
      }
      if (variant.beamAngle) {
        vMap.set('beam_angle', String(variant.beamAngle).trim());
      } else if (vMap.has('beam_angle')) {
        variant.beamAngle = String(vMap.get('beam_angle'));
      }

      variant.variantSpecs = Array.from(vMap.entries()).map(([k, v]) => ({ k, v }));
      prices.push(Math.max(0, basePrice + (Number(variant.priceAdjustment) || 0)));
    }
    doc.effectiveMinPrice = Math.min(...prices);
  } else {
    doc.effectiveMinPrice = Math.max(0, basePrice);
  }
}

/**
 * Default attribute registry supporting indoor lighting, outdoor lighting, and switches.
 */
export const DEFAULT_ATTRIBUTES = [
  {
    code: 'finish',
    label: { ar: 'اللون والهيكل', en: 'Color / Finish' },
    type: 'enum',
    unit: { ar: '', en: '' },
    variantAxis: true,
    filterConfig: { enabled: true, widget: 'swatch', showCollapsed: false, sortOrder: 1 },
    options: [
      { value: 'Matte White', label: { ar: 'أبيض مطفي', en: 'Matte White' }, colorHex: '#ffffff', order: 1 },
      { value: 'Soft White', label: { ar: 'أبيض ناعم', en: 'Soft White' }, colorHex: '#f5f2ed', order: 2 },
      { value: 'Matte Black', label: { ar: 'أسود مطفي', en: 'Matte Black' }, colorHex: '#121110', order: 3 },
      { value: 'Brushed Brass', label: { ar: 'نحاس ذهبي', en: 'Brushed Brass' }, colorHex: '#c5a880', order: 4 },
      { value: 'Anodized Bronze', label: { ar: 'برونز مؤكسد', en: 'Anodized Bronze' }, colorHex: '#7a5a3a', order: 5 },
      { value: 'Dark Bronze', label: { ar: 'برونز داكن', en: 'Dark Bronze' }, colorHex: '#4a3728', order: 6 },
      { value: 'Silver', label: { ar: 'فضي', en: 'Silver' }, colorHex: '#b8bcc2', order: 7 },
      { value: 'Anodized Silver', label: { ar: 'فضي مؤكسد', en: 'Anodized Silver' }, colorHex: '#c9ccd1', order: 8 }
    ]
  },
  {
    code: 'cct',
    label: { ar: 'درجة حرارة اللون', en: 'Color Temperature (CCT)' },
    type: 'enum',
    unit: { ar: 'كلفن', en: 'K' },
    variantAxis: true,
    filterConfig: { enabled: true, widget: 'checkbox', showCollapsed: false, sortOrder: 2 },
    options: [
      { value: '2700K', label: { ar: '2700K دافئ جداً', en: '2700K Very Warm' }, order: 1 },
      { value: '3000K', label: { ar: '3000K أبيض دافئ', en: '3000K Warm White' }, order: 2 },
      { value: '4000K', label: { ar: '4000K أبيض محايد', en: '4000K Neutral White' }, order: 3 },
      { value: '6000K', label: { ar: '6000K أبيض نهاري', en: '6000K Daylight' }, order: 4 }
    ]
  },
  {
    code: 'beam_angle',
    label: { ar: 'زاوية الإشعاع', en: 'Beam Angle' },
    type: 'enum',
    unit: { ar: '°', en: '°' },
    variantAxis: true,
    filterConfig: { enabled: true, widget: 'checkbox', showCollapsed: false, sortOrder: 3 },
    options: [
      { value: '15°', label: { ar: '15° مركز', en: '15° Narrow' }, order: 1 },
      { value: '24°', label: { ar: '24° متوسط', en: '24° Medium' }, order: 2 },
      { value: '36°', label: { ar: '36° عريض', en: '36° Wide' }, order: 3 },
      { value: '60°', label: { ar: '60° منتشر', en: '60° Diffuse' }, order: 4 },
      { value: '110°', label: { ar: '110° شامل', en: '110° Flood' }, order: 5 }
    ]
  },
  {
    code: 'cutout_mm',
    label: { ar: 'مقاس فتحة السقف', en: 'Cutout Size' },
    type: 'enum',
    unit: { ar: 'مم', en: 'mm' },
    variantAxis: false,
    filterConfig: { enabled: true, widget: 'checkbox', showCollapsed: false, sortOrder: 4 },
    options: [
      { value: 'Ø55mm', label: { ar: 'Ø55mm', en: 'Ø55mm' }, order: 1 },
      { value: 'Ø68mm', label: { ar: 'Ø68mm', en: 'Ø68mm' }, order: 2 },
      { value: 'Ø75mm', label: { ar: 'Ø75mm', en: 'Ø75mm' }, order: 3 },
      { value: 'Ø90mm', label: { ar: 'Ø90mm', en: 'Ø90mm' }, order: 4 },
      { value: 'Ø120mm', label: { ar: 'Ø120mm', en: 'Ø120mm' }, order: 5 }
    ]
  },
  {
    code: 'ugr',
    label: { ar: 'معدل التوهج (UGR)', en: 'Glare Rating (UGR)' },
    type: 'number',
    unit: { ar: '', en: 'UGR' },
    variantAxis: false,
    filterConfig: { enabled: true, widget: 'checkbox', showCollapsed: false, sortOrder: 5 },
    options: [
      { value: '10', label: { ar: 'UGR < 10 (راحة فائقة)', en: 'UGR < 10 (Ultra-Low Glare)' }, order: 1 },
      { value: '16', label: { ar: 'UGR < 16 (مريح للعين)', en: 'UGR < 16 (Visual Comfort)' }, order: 2 },
      { value: '19', label: { ar: 'UGR < 19 (قياسي)', en: 'UGR < 19 (Standard)' }, order: 3 }
    ]
  },
  {
    code: 'ip_rating',
    label: { ar: 'مقاومة الماء والغبار (IP)', en: 'IP Protection Rating' },
    type: 'enum',
    unit: { ar: '', en: '' },
    variantAxis: false,
    filterConfig: { enabled: true, widget: 'checkbox', showCollapsed: false, sortOrder: 6 },
    options: [
      { value: 'IP20', label: { ar: 'IP20 (داخلي جاف)', en: 'IP20 (Indoor Dry)' }, order: 1 },
      { value: 'IP44', label: { ar: 'IP44 (مقاوم للرطوبة)', en: 'IP44 (Damp / Bath)' }, order: 2 },
      { value: 'IP54', label: { ar: 'IP54 (مقاوم للرذاذ)', en: 'IP54 (Splash Proof)' }, order: 3 },
      { value: 'IP65', label: { ar: 'IP65 (خارجي مطر)', en: 'IP65 (Outdoor / Wet)' }, order: 4 },
      { value: 'IP67', label: { ar: 'IP67 (تحت الأرض/مغمور)', en: 'IP67 (Submersible)' }, order: 5 }
    ]
  },
  {
    code: 'wattage',
    label: { ar: 'القدرة الكهربائية (واط)', en: 'Power (Wattage)' },
    type: 'number',
    unit: { ar: 'واط', en: 'W' },
    variantAxis: false,
    filterConfig: { enabled: true, widget: 'range', showCollapsed: true, sortOrder: 7 },
    options: []
  },
  {
    code: 'cri',
    label: { ar: 'مؤشر وضوح الألوان (CRI)', en: 'Color Accuracy (CRI)' },
    type: 'enum',
    unit: { ar: '', en: '' },
    variantAxis: false,
    filterConfig: { enabled: true, widget: 'checkbox', showCollapsed: true, sortOrder: 8 },
    options: [
      { value: '80+', label: { ar: 'CRI 80+', en: 'CRI 80+' }, order: 1 },
      { value: '90+', label: { ar: 'CRI 90+', en: 'CRI 90+' }, order: 2 },
      { value: '95+', label: { ar: 'CRI 95+', en: 'CRI 95+' }, order: 3 },
      { value: '98+', label: { ar: 'CRI 98+', en: 'CRI 98+' }, order: 4 }
    ]
  },
  {
    code: 'switch_gang',
    label: { ar: 'عدد الأزرار / المخارج', en: 'Switch Gang / Outlets' },
    type: 'enum',
    unit: { ar: '', en: '' },
    variantAxis: false,
    filterConfig: { enabled: true, widget: 'checkbox', showCollapsed: false, sortOrder: 9 },
    options: [
      { value: '1 Gang', label: { ar: 'زر واحد (1 Gang)', en: '1 Gang' }, order: 1 },
      { value: '2 Gang', label: { ar: 'زرين (2 Gang)', en: '2 Gang' }, order: 2 },
      { value: '3 Gang', label: { ar: '3 أزرار (3 Gang)', en: '3 Gang' }, order: 3 },
      { value: '13A Socket', label: { ar: 'فيش ثلاثي 13A', en: '13A Wall Socket' }, order: 4 }
    ]
  },
  {
    code: 'amperage',
    label: { ar: 'القدرة بالامبير', en: 'Current Rating' },
    type: 'enum',
    unit: { ar: 'أمبير', en: 'A' },
    variantAxis: false,
    filterConfig: { enabled: true, widget: 'checkbox', showCollapsed: false, sortOrder: 10 },
    options: [
      { value: '10A', label: { ar: '10 أمبير', en: '10A' }, order: 1 },
      { value: '13A', label: { ar: '13 أمبير', en: '13A' }, order: 2 },
      { value: '20A', label: { ar: '20 أمبير', en: '20A' }, order: 3 },
      { value: '45A', label: { ar: '45 أمبير (مكيف/سخان)', en: '45A Heavy Duty' }, order: 4 }
    ]
  }
];

/**
 * Default category slug -> ordered spec codes applied when populating seed/missing templates.
 */
export const DEFAULT_CATEGORY_TEMPLATES = {
  'indoor-lighting': ['finish', 'cct', 'beam_angle', 'cutout_mm', 'ugr', 'ip_rating', 'wattage', 'cri'],
  'downlights-anti-glare': ['finish', 'cct', 'beam_angle', 'cutout_mm', 'ugr', 'ip_rating', 'wattage', 'cri'],
  'downlights-ceiling': ['finish', 'cct', 'beam_angle', 'cutout_mm', 'ugr', 'ip_rating', 'wattage'],
  'trimless-spots': ['finish', 'cct', 'beam_angle', 'cutout_mm', 'ugr', 'ip_rating', 'wattage'],
  'trimless-downlights': ['finish', 'cct', 'beam_angle', 'cutout_mm', 'ugr', 'ip_rating', 'wattage'],
  'magnetic-tracks-48v': ['finish', 'cct', 'beam_angle', 'ugr', 'wattage', 'cri'],
  'magnetic-spots': ['finish', 'cct', 'beam_angle', 'ugr', 'wattage', 'cri'],
  'outdoor-lighting': ['finish', 'ip_rating', 'cct', 'beam_angle', 'wattage'],
  'bollards-pathway': ['finish', 'ip_rating', 'cct', 'beam_angle', 'wattage'],
  'linear-profiles-led': ['finish', 'cct', 'ip_rating', 'wattage', 'cri'],
  switches: ['finish', 'switch_gang', 'amperage', 'ip_rating']
};

/**
 * Resolves the inherited spec template entries for a category node (walking ancestors down to leaf),
 * applying `excludedAttributes` at each descendant level so child categories can override parent defaults.
 * @param {Array} flatCategories
 * @param {string} categoryId
 * @returns {Array<{ attributeCode: string, required: boolean, filterOrder: number }>}
 */
export function resolveCategoryInheritedTemplate(flatCategories, categoryId) {
  const byId = new Map(flatCategories.map((c) => [String(c._id), c]));
  const chain = [];
  let cursor = byId.get(String(categoryId));
  const visited = new Set();

  while (cursor && !visited.has(String(cursor._id))) {
    visited.add(String(cursor._id));
    chain.unshift(cursor);
    const parentId = cursor.parentCategory ? String(cursor.parentCategory._id || cursor.parentCategory) : null;
    cursor = parentId ? byId.get(parentId) : undefined;
  }

  const merged = new Map();
  for (const node of chain) {
    if (Array.isArray(node.excludedAttributes)) {
      for (const excludedCode of node.excludedAttributes) {
        if (excludedCode) {
          merged.delete(String(excludedCode).trim().toLowerCase());
        }
      }
    }
    if (Array.isArray(node.specTemplate)) {
      for (const item of node.specTemplate) {
        if (item?.attributeCode) {
          merged.set(String(item.attributeCode).trim().toLowerCase(), {
            attributeCode: String(item.attributeCode).trim().toLowerCase(),
            required: Boolean(item.required),
            filterOrder: Number(item.filterOrder || 0)
          });
        }
      }
    }
  }

  return Array.from(merged.values()).sort((a, b) => a.filterOrder - b.filterOrder);
}

/**
 * Computes intersected spec codes across one or more target categories (so multi-category ticks
 * expose ONLY shared attributes across all selected categories).
 * @param {Array} flatCategories
 * @param {string[]} categoryIds
 * @returns {Array<{ attributeCode: string, required: boolean, filterOrder: number }>}
 */
export function resolveIntersectedSpecTemplate(flatCategories, categoryIds) {
  if (!Array.isArray(categoryIds) || categoryIds.length === 0) return [];
  const templates = categoryIds
    .map((id) => resolveCategoryInheritedTemplate(flatCategories, id))
    .filter((tpl) => tpl.length > 0);

  if (templates.length === 0) return [];
  if (templates.length === 1) return templates[0];

  const countMap = new Map();
  for (const tpl of templates) {
    const seenInCat = new Set();
    for (const item of tpl) {
      if (!seenInCat.has(item.attributeCode)) {
        seenInCat.add(item.attributeCode);
        const existing = countMap.get(item.attributeCode) || { count: 0, item };
        countMap.set(item.attributeCode, { count: existing.count + 1, item: existing.item });
      }
    }
  }

  const shared = [];
  for (const entry of countMap.values()) {
    if (entry.count === templates.length) {
      shared.push(entry.item);
    }
  }
  return shared.sort((a, b) => a.filterOrder - b.filterOrder);
}

/**
 * Recalculates category ancestors and product categoryAncestors/specs across a DB connection.
 */
export async function syncCatalogDerivedData() {
  const categories = await Category.find().lean();
  const byId = new Map(categories.map((c) => [String(c._id), c]));

  for (const cat of categories) {
    const ancestors = [];
    let parentId = cat.parentCategory ? String(cat.parentCategory) : null;
    const seen = new Set([String(cat._id)]);
    while (parentId && !seen.has(parentId) && byId.has(parentId)) {
      seen.add(parentId);
      const p = byId.get(parentId);
      ancestors.unshift(p._id);
      parentId = p.parentCategory ? String(p.parentCategory) : null;
    }

    const templateCodes = DEFAULT_CATEGORY_TEMPLATES[cat.slug];
    const updatePayload = { ancestors };
    if ((!cat.specTemplate || cat.specTemplate.length === 0) && Array.isArray(templateCodes)) {
      updatePayload.specTemplate = templateCodes.map((code, idx) => ({
        attributeCode: code,
        required: false,
        filterOrder: idx + 1
      }));
    }

    await Category.updateOne({ _id: cat._id }, { $set: updatePayload });
  }

  const refreshedCats = await Category.find().lean();
  const refreshedMap = new Map(refreshedCats.map((c) => [String(c._id), c]));

  const products = await Product.find().lean();
  for (const product of products) {
    const cat = refreshedMap.get(String(product.category));
    const categoryAncestors = cat
      ? [...(cat.ancestors || []), cat._id]
      : product.category
        ? [product.category]
        : [];
    syncProductSpecArrays(product);
    await Product.collection.updateOne(
      { _id: product._id },
      {
        $set: {
          categoryAncestors,
          specs: product.specs || [],
          variants: product.variants || [],
          effectiveMinPrice: product.effectiveMinPrice || 0
        }
      }
    );
  }
}

/**
 * Upserts default AttributeDefinitions cleanly without overwriting admin customizations.
 */
export async function ensureDefaultAttributes() {
  for (const attr of DEFAULT_ATTRIBUTES) {
    const existing = await AttributeDefinition.findOneAndUpdate(
      { code: attr.code },
      { $setOnInsert: attr },
      { upsert: true, new: true }
    );
    if (existing && Array.isArray(attr.options) && attr.options.length > 0) {
      const existingVals = new Set((existing.options || []).map((o) => String(o.value)));
      const missingOpts = attr.options.filter((o) => !existingVals.has(String(o.value)));
      if (missingOpts.length > 0) {
        await AttributeDefinition.updateOne(
          { _id: existing._id },
          { $push: { options: { $each: missingOpts } } }
        );
      }
    }
  }
}
