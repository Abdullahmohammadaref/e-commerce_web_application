/**
 * @file catalogFacetService.js
 * @description Unified query builder, MongoDB variant $elemMatch compiler, disjunctive facet
 * aggregation engine, inherited/intersected spec resolver, and retail sort compiler.
 */

import mongoose from 'mongoose';
import AttributeDefinition from '../models/attribute.model.js';
import Brand from '../models/brand.model.js';
import Category from '../models/category.model.js';
import Product from '../models/product.model.js';
import {
  expandFinishAliases,
  normalizeFinishValue,
  resolveCategoryInheritedTemplate,
  resolveIntersectedSpecTemplate
} from '../utils/catalogSpecs.js';

/**
 * Normalizes a comma-separated query param or array into clean trimmed values.
 * @param {unknown} val
 * @returns {string[]}
 */
export function toValueArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.flatMap((v) => String(v).split(',')).map((s) => s.trim()).filter(Boolean);
  }
  return String(val)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Builds nested CategoryFacetNode tree from flat categories + aggregated counts.
 */
function buildCategoryFacetTree(flatCategories, countById, options = {}) {
  const { scopeRootId = null, trimEmpty = false, selectedSet = new Set() } = options;

  const nodeMap = new Map();
  for (const cat of flatCategories) {
    const id = String(cat._id);
    nodeMap.set(id, {
      _id: id,
      slug: cat.slug,
      name: cat.name,
      tier: cat.tier,
      displayOrder: cat.displayOrder || 0,
      count: countById.get(id) || 0,
      parentId: cat.parentCategory ? String(cat.parentCategory._id || cat.parentCategory) : null,
      children: []
    });
  }

  const roots = [];
  for (const node of nodeMap.values()) {
    if (node.parentId && nodeMap.has(node.parentId)) {
      nodeMap.get(node.parentId).children.push(node);
    } else {
      roots.push(node);
    }
  }

  const pruneTree = (nodes) => {
    const result = [];
    for (const n of nodes) {
      const prunedChildren = pruneTree(n.children);
      n.children = prunedChildren.sort((a, b) => a.displayOrder - b.displayOrder);
      const isSelected = selectedSet.has(n._id) || selectedSet.has(n.slug);
      if (!trimEmpty || n.count > 0 || prunedChildren.length > 0 || isSelected) {
        result.push({
          _id: n._id,
          slug: n.slug,
          name: n.name,
          tier: n.tier,
          count: n.count,
          children: n.children
        });
      }
    }
    return result;
  };

  if (scopeRootId && nodeMap.has(String(scopeRootId))) {
    const scopedRoot = nodeMap.get(String(scopeRootId));
    return pruneTree(scopedRoot.children);
  }

  return pruneTree(roots).sort((a, b) => {
    const da = nodeMap.get(a._id)?.displayOrder || 0;
    const db = nodeMap.get(b._id)?.displayOrder || 0;
    return da - db;
  });
}

/**
 * Resolves ObjectIds for a list of category slugs or ObjectIds.
 */
async function resolveCategoryDocs(rawTokens, flatCategories) {
  const byId = new Map(flatCategories.map((c) => [String(c._id), c]));
  const bySlug = new Map(flatCategories.map((c) => [String(c.slug).toLowerCase(), c]));
  const resolved = [];
  for (const token of rawTokens) {
    const key = String(token).trim();
    if (!key) continue;
    if (byId.has(key)) {
      resolved.push(byId.get(key));
    } else if (bySlug.has(key.toLowerCase())) {
      resolved.push(bySlug.get(key.toLowerCase()));
    } else if (mongoose.Types.ObjectId.isValid(key)) {
      resolved.push({ _id: new mongoose.Types.ObjectId(key), slug: key, ancestors: [] });
    }
  }
  return resolved;
}

/**
 * Resolves ObjectIds for brand slugs or ObjectIds.
 */
async function resolveBrandIds(rawTokens, allBrands) {
  const byId = new Map(allBrands.map((b) => [String(b._id), b._id]));
  const bySlug = new Map(allBrands.map((b) => [String(b.slug).toLowerCase(), b._id]));
  const ids = [];
  for (const token of rawTokens) {
    const key = String(token).trim();
    if (!key) continue;
    if (byId.has(key)) ids.push(byId.get(key));
    else if (bySlug.has(key.toLowerCase())) ids.push(bySlug.get(key.toLowerCase()));
    else if (mongoose.Types.ObjectId.isValid(key)) ids.push(new mongoose.Types.ObjectId(key));
  }
  return ids;
}

/**
 * Parses request query parameters into normalized base scope + structured user filter dimensions.
 */
function parseQueryFilters(query, attrDefs) {
  const attrByCode = new Map(attrDefs.map((a) => [a.code, a]));

  // Scope params (fixed navigation route context vs interactive cat filter)
  const scopeCategoryTokens = toValueArray(query.scopeCategory || query.department || query.category);
  const userCategoryTokens = toValueArray(query.cat);
  const scopeBrandTokens = toValueArray(query.scopeBrand);
  const userBrandTokens = toValueArray(query.brand);

  const specs = {};

  // Legacy optical params mapped seamlessly into specs
  const cctVals = toValueArray(query.cct);
  if (cctVals.length > 0) specs.cct = { values: cctVals };

  const beamVals = toValueArray(query.beamAngle);
  if (beamVals.length > 0) specs.beam_angle = { values: beamVals };

  const cutoutVals = toValueArray(query.cutoutDiameter || query.cutout);
  if (cutoutVals.length > 0) specs.cutout_mm = { values: cutoutVals };

  const finishVals = toValueArray(query.finish).map(normalizeFinishValue).filter(Boolean);
  if (finishVals.length > 0) specs.finish = { values: finishVals };

  const ugrRaw = query.ugrMax !== undefined && query.ugrMax !== '' ? query.ugrMax : query.ugr;
  if (ugrRaw !== undefined && ugrRaw !== '') {
    const ugrNums = toValueArray(ugrRaw).map(Number).filter((n) => !Number.isNaN(n));
    if (ugrNums.length > 0) {
      specs.ugr = { max: Math.max(...ugrNums), values: ugrNums.map(String) };
    }
  }

  // Dynamic spec_<code > / spec_<code >_min / spec_<code >_max params
  for (const [key, rawVal] of Object.entries(query)) {
    if (!key.startsWith('spec_') || rawVal === undefined || rawVal === '') continue;
    if (key.endsWith('_min')) {
      const code = key.slice(5, -4).toLowerCase();
      const num = Number(rawVal);
      if (!Number.isNaN(num)) {
        specs[code] = { ...(specs[code] || {}), min: num };
      }
    } else if (key.endsWith('_max')) {
      const code = key.slice(5, -4).toLowerCase();
      const num = Number(rawVal);
      if (!Number.isNaN(num)) {
        specs[code] = { ...(specs[code] || {}), max: num };
      }
    } else {
      const code = key.slice(5).toLowerCase();
      const vals = toValueArray(rawVal);
      if (vals.length > 0) {
        if (code === 'finish') {
          specs.finish = { values: vals.map(normalizeFinishValue) };
        } else if (code === 'ugr') {
          const ugrNums = vals.map(Number).filter((n) => !Number.isNaN(n));
          if (ugrNums.length > 0) {
            specs.ugr = { max: Math.max(...ugrNums), values: ugrNums.map(String) };
          }
        } else {
          const attr = attrByCode.get(code);
          if (attr?.type === 'boolean') {
            specs[code] = { values: vals };
          } else {
            specs[code] = { ...(specs[code] || {}), values: vals };
          }
        }
      }
    }
  }

  return {
    scopeCategoryTokens,
    userCategoryTokens,
    scopeBrandTokens,
    userBrandTokens,
    specs,
    minPrice: query.minPrice !== undefined && query.minPrice !== '' ? Number(query.minPrice) : null,
    maxPrice: query.maxPrice !== undefined && query.maxPrice !== '' ? Number(query.maxPrice) : null,
    inStockOnly: query.inStockOnly === 'true' || query.inStockOnly === true,
    stockState: query.stockState ? String(query.stockState) : null,
    isFeatured: query.isFeatured !== undefined ? query.isFeatured === 'true' || query.isFeatured === true : undefined,
    searchQuery: String(query.search || query.q || '').trim(),
    sort: String(query.sort || 'featured'),
    status: query.status ? String(query.status) : null,
    includeFacets: query.includeFacets === 'true' || query.includeFacets === true,
    page: Math.max(1, parseInt(String(query.page || '1'), 10) || 1),
    limit: Math.max(1, Math.min(100, parseInt(String(query.limit || '24'), 10) || 24)),
    attrByCode
  };
}

/**
 * Builds MongoDB $match criteria cleanly allowing exclusion of specific dimensions
 * for disjunctive facet counting.
 */
function buildMatchCriteria(parsed, resolved, flatCategories, omit = {}) {
  const andClauses = [];

  // 1. Visibility status
  if (parsed.status) {
    andClauses.push({ status: parsed.status });
  } else if (!resolved.isStaff) {
    andClauses.push({ status: 'active' });
  }

  // 2. Helper: build category tree condition across descendants + categoryAncestors
  const buildCategoryOrClause = (catDocs) => {
    const targetIds = new Set();
    const byParent = new Map();
    for (const c of flatCategories) {
      const pId = c.parentCategory ? String(c.parentCategory._id || c.parentCategory) : null;
      if (pId) {
        if (!byParent.has(pId)) byParent.set(pId, []);
        byParent.get(pId).push(c._id);
      }
    }
    const stack = catDocs.map((c) => c._id);
    while (stack.length > 0) {
      const cur = stack.pop();
      const s = String(cur);
      if (targetIds.has(s)) continue;
      targetIds.add(s);
      const children = byParent.get(s) || [];
      children.forEach((childId) => stack.push(childId));
    }
    const objectIds = Array.from(targetIds).map((id) =>
      mongoose.Types.ObjectId.isValid(id) ? new mongoose.Types.ObjectId(id) : id
    );
    return {
      $or: [{ categoryAncestors: { $in: objectIds } }, { category: { $in: objectIds } }]
    };
  };

  if (resolved.scopeCategories.length > 0) {
    andClauses.push(buildCategoryOrClause(resolved.scopeCategories));
  }
  if (!omit.categories && resolved.userCategories.length > 0) {
    andClauses.push(buildCategoryOrClause(resolved.userCategories));
  }

  // 3. Brands (URL brand scope + interactive multi-select brands)
  if (resolved.scopeBrandIds.length > 0) {
    andClauses.push({ brand: { $in: resolved.scopeBrandIds } });
  }
  if (!omit.brands && resolved.userBrandIds.length > 0) {
    andClauses.push({ brand: { $in: resolved.userBrandIds } });
  }

  // 4. Price (prefers effectiveMinPrice with fallback support)
  if (!omit.price && (parsed.minPrice !== null || parsed.maxPrice !== null)) {
    const rangeCond = {};
    if (parsed.minPrice !== null && !Number.isNaN(parsed.minPrice)) rangeCond.$gte = parsed.minPrice;
    if (parsed.maxPrice !== null && !Number.isNaN(parsed.maxPrice)) rangeCond.$lte = parsed.maxPrice;
    andClauses.push({
      $or: [{ effectiveMinPrice: rangeCond }, { basePrice: rangeCond }]
    });
  }

  // 5. Availability (In Stock Only / Staff stockState)
  if (parsed.stockState === 'out') {
    andClauses.push({ stock: 0 });
  } else if (parsed.stockState === 'low') {
    andClauses.push({ stock: { $gt: 0, $lt: 10 } });
  } else if (parsed.inStockOnly || parsed.stockState === 'in_stock') {
    andClauses.push({ stock: { $gt: 0 } });
  }

  // 6. Featured filter
  if (parsed.isFeatured !== undefined) {
    andClauses.push({ isFeatured: parsed.isFeatured });
  }

  // 7. Text search query (including variant SKU codes)
  if (parsed.searchQuery) {
    const regex = new RegExp(parsed.searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    andClauses.push({
      $or: [
        { 'name.ar': regex },
        { 'name.en': regex },
        { 'description.ar': regex },
        { 'description.en': regex },
        { slug: regex },
        { 'variants.sku': regex }
      ]
    });
  }

  // 8. Specifications & Variant-Axis $elemMatch
  const variantElemAnd = [];
  const defaultVariantAxes = new Set(['finish', 'cct', 'beam_angle']);

  for (const [code, selection] of Object.entries(parsed.specs)) {
    if (omit.specCode === code) continue;
    const attrDef = parsed.attrByCode.get(code);
    const isVariantAxis = attrDef ? Boolean(attrDef.variantAxis) : defaultVariantAxes.has(code);

    if (isVariantAxis) {
      const vals = selection.values || [];
      if (vals.length === 0) continue;

      if (code === 'finish') {
        const expanded = Array.from(new Set(vals.flatMap(expandFinishAliases)));
        variantElemAnd.push({
          $or: [
            { variantSpecs: { $elemMatch: { k: 'finish', v: { $in: expanded } } } },
            { finish: { $in: expanded } }
          ]
        });
      } else if (code === 'cct') {
        variantElemAnd.push({
          $or: [
            { variantSpecs: { $elemMatch: { k: 'cct', v: { $in: vals } } } },
            { cct: { $in: vals } }
          ]
        });
      } else if (code === 'beam_angle') {
        variantElemAnd.push({
          $or: [
            { variantSpecs: { $elemMatch: { k: 'beam_angle', v: { $in: vals } } } },
            { beamAngle: { $in: vals } }
          ]
        });
      } else {
        variantElemAnd.push({
          variantSpecs: { $elemMatch: { k: code, v: { $in: coerceSpecValues(vals, attrDef?.type) } } }
        });
      }
      continue;
    }

    // Product-level specifications
    if (code === 'ugr' && (selection.max !== undefined || (selection.values && selection.values.length > 0))) {
      const maxVal =
        selection.max !== undefined && selection.max !== null
          ? Number(selection.max)
          : Math.max(...selection.values.map(Number).filter((n) => !Number.isNaN(n)));
      if (!Number.isNaN(maxVal)) {
        andClauses.push({
          $or: [
            { specs: { $elemMatch: { k: 'ugr', v: { $lte: maxVal } } } },
            { 'opticalSpecs.ugr': { $lte: maxVal } }
          ]
        });
      }
      continue;
    }

    if (selection.min !== undefined || selection.max !== undefined) {
      const rangeCond = {};
      if (selection.min !== undefined && selection.min !== null) rangeCond.$gte = Number(selection.min);
      if (selection.max !== undefined && selection.max !== null) rangeCond.$lte = Number(selection.max);
      const legacyField =
        code === 'wattage'
          ? 'opticalSpecs.wattage'
          : code === 'lumens'
            ? 'opticalSpecs.lumens'
            : null;
      if (legacyField) {
        andClauses.push({
          $or: [{ specs: { $elemMatch: { k: code, v: rangeCond } } }, { [legacyField]: rangeCond }]
        });
      } else {
        andClauses.push({ specs: { $elemMatch: { k: code, v: rangeCond } } });
      }
      continue;
    }

    if (selection.values && selection.values.length > 0) {
      const coerced = coerceSpecValues(selection.values, attrDef?.type);
      const legacyField =
        code === 'cutout_mm'
          ? 'opticalSpecs.cutoutDiameter'
          : code === 'ip_rating'
            ? 'opticalSpecs.ipRating'
            : code === 'cri'
              ? 'opticalSpecs.cri'
              : null;
      if (legacyField) {
        andClauses.push({
          $or: [{ specs: { $elemMatch: { k: code, v: { $in: coerced } } } }, { [legacyField]: { $in: coerced } }]
        });
      } else {
        andClauses.push({ specs: { $elemMatch: { k: code, v: { $in: coerced } } } });
      }
    }
  }

  if (variantElemAnd.length > 0) {
    andClauses.push({ variants: { $elemMatch: { $and: variantElemAnd } } });
  }

  if (andClauses.length === 0) return {};
  return andClauses.length === 1 ? andClauses[0] : { $and: andClauses };
}

function coerceSpecValues(vals, attrType) {
  if (attrType === 'number') {
    const res = [];
    for (const v of vals) {
      const n = Number(v);
      res.push(v);
      if (!Number.isNaN(n)) res.push(n);
    }
    return Array.from(new Set(res));
  }
  if (attrType === 'boolean') {
    const res = [];
    for (const v of vals) {
      if (v === 'true' || v === true) res.push(true, 'true');
      else if (v === 'false' || v === false) res.push(false, 'false');
      else res.push(v);
    }
    return Array.from(new Set(res));
  }
  return vals;
}

/**
 * Executes catalog query, sorting, and (when requested) full disjunctive facet aggregation.
 */
export async function queryCatalogWithFacets(query, isStaff = false) {
  const [flatCategories, allBrands, attrDefs] = await Promise.all([
    Category.find().sort({ displayOrder: 1, createdAt: 1 }).lean(),
    Brand.find().sort({ 'name.en': 1, createdAt: -1 }).lean(),
    AttributeDefinition.find({ 'filterConfig.enabled': true }).sort({ 'filterConfig.sortOrder': 1, createdAt: 1 }).lean()
  ]);

  const parsed = parseQueryFilters(query, attrDefs);
  const [scopeCategories, userCategories, scopeBrandIds, userBrandIds] = await Promise.all([
    resolveCategoryDocs(parsed.scopeCategoryTokens, flatCategories),
    resolveCategoryDocs(parsed.userCategoryTokens, flatCategories),
    resolveBrandIds(parsed.scopeBrandTokens, allBrands),
    resolveBrandIds(parsed.userBrandTokens, allBrands)
  ]);

  const resolved = {
    isStaff,
    scopeCategories,
    userCategories,
    scopeBrandIds,
    userBrandIds
  };

  const fullMatch = buildMatchCriteria(parsed, resolved, flatCategories);
  const skip = (parsed.page - 1) * parsed.limit;

  // Retail & Admin sort stages
  let sortStage = { isFeatured: -1, featuredRank: -1, inStockSort: -1, createdAt: -1, _id: 1 };
  if (parsed.sort === 'newest') sortStage = { createdAt: -1, _id: 1 };
  else if (parsed.sort === 'oldest') sortStage = { createdAt: 1, _id: 1 };
  else if (parsed.sort === 'price_asc') sortStage = { sortPrice: 1, _id: 1 };
  else if (parsed.sort === 'price_desc') sortStage = { sortPrice: -1, _id: 1 };
  else if (parsed.sort === 'stock_asc') sortStage = { stock: 1, _id: 1 };
  else if (parsed.sort === 'stock_desc') sortStage = { stock: -1, _id: 1 };
  else if (parsed.sort === 'name_asc') sortStage = { 'name.en': 1, _id: 1 };
  else if (parsed.sort === 'name_desc') sortStage = { 'name.en': -1, _id: 1 };
  else if (parsed.sort === 'status_asc') sortStage = { status: 1, stock: -1, _id: 1 };
  else if (parsed.sort === 'status_desc') sortStage = { status: -1, stock: 1, _id: 1 };
  else if (parsed.sort === 'cri_desc') sortStage = { 'opticalSpecs.cri': -1, _id: 1 };
  else if (parsed.sort === 'ugr_asc') sortStage = { 'opticalSpecs.ugr': 1, _id: 1 };

  const productPipeline = [
    { $match: fullMatch },
    {
      $addFields: {
        inStockSort: { $cond: [{ $gt: ['$stock', 0] }, 1, 0] },
        sortPrice: {
          $cond: [
            { $gt: ['$effectiveMinPrice', 0] },
            '$effectiveMinPrice',
            '$basePrice'
          ]
        }
      }
    },
    { $sort: sortStage },
    { $skip: skip },
    { $limit: parsed.limit },
    { $project: { inStockSort: 0, sortPrice: 0 } }
  ];

  const [rawProducts, total] = await Promise.all([
    Product.aggregate(productPipeline),
    Product.countDocuments(fullMatch)
  ]);

  const products = await Product.populate(rawProducts, [
    { path: 'category', select: 'name slug tier parentCategory' },
    { path: 'brand', select: 'name slug logoUrl countryOfOrigin' }
  ]);

  if (!parsed.includeFacets) {
    return {
      products,
      total,
      page: parsed.page,
      totalPages: Math.max(1, Math.ceil(total / parsed.limit)),
      limit: parsed.limit
    };
  }

  // --- Disjunctive Facet Computation ---
  const facets = await computeDisjunctiveFacets(
    parsed,
    resolved,
    flatCategories,
    allBrands,
    attrDefs
  );

  return {
    products,
    total,
    page: parsed.page,
    totalPages: Math.max(1, Math.ceil(total / parsed.limit)),
    limit: parsed.limit,
    facets
  };
}

/**
 * Computes category tree counts, brand counts, finish counts, price bounds, and dynamic spec facets.
 */
async function computeDisjunctiveFacets(parsed, resolved, flatCategories, allBrands, attrDefs) {
  const catMatch = buildMatchCriteria(parsed, resolved, flatCategories, { categories: true });
  const brandMatch = buildMatchCriteria(parsed, resolved, flatCategories, { brands: true });
  const baseScopeOnlyMatch = buildMatchCriteria(
    { ...parsed, specs: {} },
    { ...resolved, userCategories: [], userBrandIds: [] },
    flatCategories,
    { categories: true, brands: true, price: true }
  );

  // Run category counts, brand counts, and price bounds in parallel
  const [catCountRows, brandCountRows, priceBoundRows, baseDistRows] = await Promise.all([
    Product.aggregate([
      { $match: catMatch },
      {
        $project: {
          catIds: {
            $cond: [
              { $gt: [{ $size: { $ifNull: ['$categoryAncestors', []] } }, 0] },
              '$categoryAncestors',
              ['$category']
            ]
          }
        }
      },
      { $unwind: '$catIds' },
      { $group: { _id: '$catIds', count: { $sum: 1 } } }
    ]),
    Product.aggregate([
      { $match: brandMatch },
      { $group: { _id: '$brand', count: { $sum: 1 } } }
    ]),
    Product.aggregate([
      { $match: baseScopeOnlyMatch },
      {
        $group: {
          _id: null,
          minPrice: { $min: { $cond: [{ $gt: ['$effectiveMinPrice', 0] }, '$effectiveMinPrice', '$basePrice'] } },
          maxPrice: { $max: { $cond: [{ $gt: ['$effectiveMinPrice', 0] }, '$effectiveMinPrice', '$basePrice'] } }
        }
      }
    ]),
    Product.aggregate([
      { $match: buildMatchCriteria(parsed, resolved, flatCategories) },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ])
  ]);

  const catCountMap = new Map(catCountRows.map((r) => [String(r._id), r.count]));
  const selectedCatTokenSet = new Set([
    ...parsed.userCategoryTokens,
    ...resolved.userCategories.map((c) => String(c._id))
  ]);

  const scopeRootId =
    resolved.scopeCategories.length === 1 ? String(resolved.scopeCategories[0]._id) : null;
  const categories = buildCategoryFacetTree(flatCategories, catCountMap, {
    scopeRootId,
    trimEmpty: resolved.scopeBrandIds.length > 0,
    selectedSet: selectedCatTokenSet
  });

  const brandCountMap = new Map(brandCountRows.map((r) => [String(r._id), r.count]));
  const selectedBrandIdsSet = new Set(resolved.userBrandIds.map(String));
  const brands =
    resolved.scopeBrandIds.length > 0
      ? []
      : allBrands
          .map((b) => {
            const id = String(b._id);
            return {
              _id: id,
              slug: b.slug,
              name: b.name,
              count: brandCountMap.get(id) || 0,
              selected: selectedBrandIdsSet.has(id)
            };
          })
          .filter((b) => b.count > 0 || b.selected);

  const priceBounds = priceBoundRows[0]
    ? {
        min: Math.floor(priceBoundRows[0].minPrice || 0),
        max: Math.ceil(priceBoundRows[0].maxPrice || 0)
      }
    : { min: 0, max: 0 };

  // --- Tier 1 Finish Facet (Always active if values exist) ---
  const finishAttr = attrDefs.find((a) => a.code === 'finish');
  const finishFacet = finishAttr
    ? await computeAttributeFacetGroup(finishAttr, parsed, resolved, flatCategories)
    : null;

  // --- Tier 2 Dynamic Specs Visibility (Scoped / Intersection / >= 70% Rule) ---
  let targetSpecCategoryIds = [];
  let specVisibility = { mode: 'hint' };

  if (resolved.userCategories.length > 0) {
    targetSpecCategoryIds = resolved.userCategories.map((c) => String(c._id));
    specVisibility = {
      mode: 'active',
      categoryTitle:
        resolved.userCategories.length === 1 ? resolved.userCategories[0].name : undefined
    };
  } else if (resolved.scopeCategories.length > 0) {
    const scopeCat = resolved.scopeCategories[0];
    // Leaf subcategory directly -> active full template
    const hasChildren = flatCategories.some(
      (c) => String(c.parentCategory?._id || c.parentCategory) === String(scopeCat._id)
    );
    if (!hasChildren) {
      targetSpecCategoryIds = [String(scopeCat._id)];
      specVisibility = { mode: 'active', categoryTitle: scopeCat.name };
    } else {
      // Parent group: intersect active children that actually contain products (or parent itself)
      const activeChildIds = flatCategories
        .filter(
          (c) =>
            String(c.parentCategory?._id || c.parentCategory) === String(scopeCat._id) &&
            (catCountMap.get(String(c._id)) || 0) > 0
        )
        .map((c) => String(c._id));
      targetSpecCategoryIds = activeChildIds.length > 0 ? activeChildIds : [String(scopeCat._id)];
      specVisibility = { mode: 'active', categoryTitle: scopeCat.name };
    }
  } else {
    // Broad view: check 70% single-category concentration rule
    const totalCurrent = baseDistRows.reduce((sum, r) => sum + r.count, 0);
    if (totalCurrent > 0 && baseDistRows[0] && baseDistRows[0].count / totalCurrent >= 0.7) {
      const domCat = flatCategories.find((c) => String(c._id) === String(baseDistRows[0]._id));
      if (domCat) {
        targetSpecCategoryIds = [String(domCat._id)];
        specVisibility = { mode: 'active', categoryTitle: domCat.name };
      }
    }
  }

  let specGroups = [];
  if (specVisibility.mode === 'active' && targetSpecCategoryIds.length > 0) {
    const templateItems = resolveIntersectedSpecTemplate(flatCategories, targetSpecCategoryIds);
    const orderedAttrCodes = templateItems.map((t) => t.attributeCode).filter((c) => c !== 'finish');

    let candidateAttrs = [];
    if (orderedAttrCodes.length > 0) {
      const attrMap = new Map(attrDefs.map((a) => [a.code, a]));
      candidateAttrs = orderedAttrCodes.map((code) => attrMap.get(code)).filter(Boolean);
    } else if (targetSpecCategoryIds.length === 1) {
      // Fallback for newly created category without explicit template yet: infer non-finish attrs from AttrDefs
      candidateAttrs = attrDefs.filter((a) => a.code !== 'finish');
    }

    const groupResults = await Promise.all(
      candidateAttrs.map((attr) => computeAttributeFacetGroup(attr, parsed, resolved, flatCategories))
    );
    specGroups = groupResults.filter(Boolean);

    if (specGroups.length === 0 && resolved.userCategories.length === 0 && resolved.scopeCategories.length === 0) {
      specVisibility = { mode: 'hint' };
    }
  }

  return {
    categories,
    brands,
    finishFacet,
    specGroups,
    specVisibility,
    priceBounds
  };
}

/**
 * Computes a single disjunctive facet group (checkbox/swatch counts or numeric min/max range).
 */
async function computeAttributeFacetGroup(attrDef, parsed, resolved, flatCategories) {
  const code = attrDef.code;
  const disjunctiveMatch = buildMatchCriteria(parsed, resolved, flatCategories, {
    specCode: code
  });

  const selectedSpec = parsed.specs[code];
  const selectedValuesSet = new Set(selectedSpec?.values || []);

  // Threshold filter handling specifically for UGR pills (`<= 10`, `<= 16`, `<= 19`)
  if (code === 'ugr' && attrDef.filterConfig?.widget !== 'range') {
    const counts = await Promise.all(
      attrDef.options.map(async (opt) => {
        const threshold = Number(opt.value);
        const count = await Product.countDocuments({
          $and: [
            disjunctiveMatch,
            {
              $or: [
                { specs: { $elemMatch: { k: 'ugr', v: { $lte: threshold } } } },
                { 'opticalSpecs.ugr': { $lte: threshold } }
              ]
            }
          ]
        });
        return {
          value: opt.value,
          label: opt.label,
          count,
          selected: selectedValuesSet.has(opt.value) || String(selectedSpec?.max ?? '') === opt.value
        };
      })
    );
    const filteredValues = counts.filter((v) => v.count > 0 || v.selected);
    if (filteredValues.length === 0) return null;

    return {
      code,
      label: attrDef.label,
      type: attrDef.type,
      widget: attrDef.filterConfig?.widget || 'checkbox',
      unit: attrDef.unit,
      showCollapsed: Boolean(attrDef.filterConfig?.showCollapsed),
      variantAxis: Boolean(attrDef.variantAxis),
      values: filteredValues
    };
  }

  // Range widget for continuous numbers (wattage, lumens, etc.)
  if (attrDef.type === 'number' && attrDef.filterConfig?.widget === 'range') {
    const rows = await Product.aggregate([
      { $match: disjunctiveMatch },
      {
        $project: {
          val: {
            $let: {
              vars: {
                matched: {
                  $first: {
                    $filter: {
                      input: { $ifNull: ['$specs', []] },
                      as: 's',
                      cond: { $eq: ['$$s.k', code] }
                    }
                  }
                }
              },
              in: '$$matched.v'
            }
          }
        }
      },
      { $match: { val: { $gt: 0 } } },
      { $group: { _id: null, min: { $min: '$val' }, max: { $max: '$val' } } }
    ]);

    if (!rows[0] && selectedSpec?.min === undefined && selectedSpec?.max === undefined) {
      return null;
    }

    return {
      code,
      label: attrDef.label,
      type: attrDef.type,
      widget: 'range',
      unit: attrDef.unit,
      showCollapsed: Boolean(attrDef.filterConfig?.showCollapsed),
      variantAxis: Boolean(attrDef.variantAxis),
      values: [],
      rangeBounds: rows[0] ? { min: rows[0].min, max: rows[0].max } : { min: 0, max: 0 }
    };
  }

  // Distinct product count per value (variant-level or product-level)
  let rawCountRows = [];
  if (attrDef.variantAxis) {
    rawCountRows = await Product.aggregate([
      { $match: disjunctiveMatch },
      { $unwind: { path: '$variants', preserveNullAndEmptyArrays: false } },
      {
        $project: {
          prodId: '$_id',
          vSpecVal: {
            $let: {
              vars: {
                matched: {
                  $first: {
                    $filter: {
                      input: { $ifNull: ['$variants.variantSpecs', []] },
                      as: 's',
                      cond: { $eq: ['$$s.k', code] }
                    }
                  }
                }
              },
              in: '$$matched.v'
            }
          },
          legacyVal:
            code === 'finish'
              ? '$variants.finish'
              : code === 'cct'
                ? '$variants.cct'
                : code === 'beam_angle'
                  ? '$variants.beamAngle'
                  : null
        }
      },
      {
        $project: {
          prodId: 1,
          val: { $ifNull: ['$vSpecVal', '$legacyVal'] }
        }
      },
      { $match: { val: { $nin: [null, ''] } } },
      { $group: { _id: { prodId: '$prodId', val: '$val' } } },
      { $group: { _id: '$_id.val', count: { $sum: 1 } } }
    ]);
  } else {
    rawCountRows = await Product.aggregate([
      { $match: disjunctiveMatch },
      { $unwind: { path: '$specs', preserveNullAndEmptyArrays: false } },
      { $match: { 'specs.k': code, 'specs.v': { $nin: [null, ''] } } },
      { $unwind: { path: '$specs.v', preserveNullAndEmptyArrays: false } },
      { $group: { _id: { prodId: '$_id', val: '$specs.v' } } },
      { $group: { _id: '$_id.val', count: { $sum: 1 } } }
    ]);
  }

  const countMap = new Map();
  for (const row of rawCountRows) {
    let rawKey;
    if (code === 'finish') {
      rawKey = normalizeFinishValue(row._id);
    } else if (attrDef.type === 'boolean') {
      if (row._id === true || row._id === 'true') rawKey = 'true';
      else if (row._id === false || row._id === 'false') rawKey = 'false';
      else rawKey = String(row._id);
    } else {
      rawKey = String(row._id);
    }
    if (!rawKey) continue;
    countMap.set(rawKey, (countMap.get(rawKey) || 0) + row.count);
  }

  const optionByVal = new Map((attrDef.options || []).map((o) => [String(o.value), o]));
  const allValues = new Set([...optionByVal.keys(), ...countMap.keys(), ...selectedValuesSet]);

  const facetValues = Array.from(allValues)
    .map((val) => {
      const opt = optionByVal.get(val);
      const count = countMap.get(val) || 0;
      const selected = selectedValuesSet.has(val);
      let label = opt?.label;
      if (!label) {
        if (attrDef.type === 'boolean') {
          label =
            val === 'true'
              ? { ar: 'نعم', en: 'Yes' }
              : val === 'false'
                ? { ar: 'لا', en: 'No' }
                : { ar: val, en: val };
        } else {
          label = { ar: val, en: val };
        }
      }
      return {
        value: val,
        label,
        colorHex: opt?.colorHex || undefined,
        order: opt?.order ?? 999,
        count,
        selected
      };
    })
    .filter((item) => item.count > 0 || item.selected)
    .sort((a, b) => a.order - b.order || a.value.localeCompare(b.value))
    .map(({ order: _order, ...rest }) => rest);

  if (facetValues.length === 0) return null;

  return {
    code,
    label: attrDef.label,
    type: attrDef.type,
    widget: attrDef.filterConfig?.widget || 'checkbox',
    unit: attrDef.unit,
    showCollapsed: Boolean(attrDef.filterConfig?.showCollapsed),
    variantAxis: Boolean(attrDef.variantAxis),
    values: facetValues
  };
}
