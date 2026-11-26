/**
 * @file attributeController.js
 * @description Controller managing reusable product specification attribute definitions
 * for zero-code admin category/product configuration and dynamic storefront filtering.
 */

import AttributeDefinition from '../models/attribute.model.js';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';

/**
 * GET /api/attributes
 */
export const readAttributes = async (_req, res) => {
  try {
    const attrs = await AttributeDefinition.find().sort({
      'filterConfig.sortOrder': 1,
      createdAt: 1
    });
    res.status(200).json(attrs);
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Attribute request failed' });
  }
};

/**
 * POST /api/attributes/seed-defaults (Staff)
 */
export const seedDefaultAttributesEndpoint = async (_req, res) => {
  try {
    await ensureDefaultAttributes();
    const attrs = await AttributeDefinition.find().sort({
      'filterConfig.sortOrder': 1,
      createdAt: 1
    });
    res.status(200).json(attrs);
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Attribute request failed' });
  }
};

const ALLOWED_WIDGETS_BY_TYPE = {
  enum: ['checkbox', 'swatch'],
  multi_enum: ['checkbox', 'swatch'],
  number: ['range', 'checkbox'],
  boolean: ['toggle', 'checkbox']
};

const DEFAULT_WIDGET_BY_TYPE = {
  enum: 'checkbox',
  multi_enum: 'checkbox',
  number: 'range',
  boolean: 'toggle'
};

function normalizeAttrCode(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

async function generateUniqueAttrCode(baseName) {
  const base = normalizeAttrCode(baseName) || `attr_${Date.now()}`;
  let candidate = base;
  let suffix = 2;
  while (await AttributeDefinition.exists({ code: candidate })) {
    candidate = `${base}_${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function normalizeOptionKey(rawLabel, fallbackIndex) {
  const rawTrimmed = String(rawLabel || '').trim();
  if (!/[a-zA-Z0-9]/.test(rawTrimmed)) {
    return `opt_${fallbackIndex + 1}`;
  }
  const cleaned = rawTrimmed
    .toLowerCase()
    .replace(/&/g, '_and_')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || `opt_${fallbackIndex + 1}`;
}

function sanitizeExplicitOptionValue(rawVal) {
  return String(rawVal || '')
    .trim()
    .replace(/&/g, '_and_')
    .replace(/[,?#=]/g, '_')
    .replace(/\s+/g, ' ');
}

function normalizeAttrConfig(type, rawFilterConfig, rawUnit, rawOptions) {
  const safeType = ALLOWED_WIDGETS_BY_TYPE[type] ? type : 'enum';
  const allowedWidgets = ALLOWED_WIDGETS_BY_TYPE[safeType];
  const requestedWidget = rawFilterConfig?.widget;
  const widget = allowedWidgets.includes(requestedWidget)
    ? requestedWidget
    : DEFAULT_WIDGET_BY_TYPE[safeType];

  const filterConfig = {
    enabled: rawFilterConfig?.enabled !== false,
    widget,
    showCollapsed: Boolean(rawFilterConfig?.showCollapsed),
    sortOrder: Number.isFinite(Number(rawFilterConfig?.sortOrder))
      ? Number(rawFilterConfig.sortOrder)
      : 0
  };

  const unit =
    safeType === 'boolean'
      ? { ar: '', en: '' }
      : {
          ar: typeof rawUnit?.ar === 'string' ? rawUnit.ar.trim() : '',
          en: typeof rawUnit?.en === 'string' ? rawUnit.en.trim() : ''
        };

  const usedValues = new Set();
  const options = [];

  if (safeType !== 'boolean' && Array.isArray(rawOptions)) {
    rawOptions.forEach((o, idx) => {
      if (!o || typeof o !== 'object') return;
      const rawEn = typeof o?.label?.en === 'string' ? o.label.en.trim() : '';
      const rawAr = typeof o?.label?.ar === 'string' ? o.label.ar.trim() : '';
      const explicitVal = sanitizeExplicitOptionValue(o?.value);

      if (!explicitVal && !rawEn && !rawAr) return;

      let baseVal;
      if (safeType === 'number') {
        const numSource = explicitVal || rawEn || rawAr;
        const parsedNum = Number(numSource);
        if (!Number.isFinite(parsedNum)) return;
        baseVal = String(parsedNum);
      } else {
        baseVal = explicitVal || normalizeOptionKey(rawEn || rawAr, idx);
      }

      let uniqueVal = baseVal;
      let dup = 2;
      while (usedValues.has(uniqueVal)) {
        uniqueVal = `${baseVal}_${dup}`;
        dup += 1;
      }
      usedValues.add(uniqueVal);

      options.push({
        value: uniqueVal,
        label: {
          en: rawEn || uniqueVal,
          ar: rawAr || rawEn || uniqueVal
        },
        colorHex: widget === 'swatch' && typeof o?.colorHex === 'string' ? o.colorHex.trim() : '',
        order: Number.isFinite(Number(o?.order)) ? Number(o.order) : idx + 1
      });
    });
  }

  return { safeType, filterConfig, unit, options };
}

/**
 * POST /api/attributes (Staff)
 */
export const createAttribute = async (req, res) => {
  try {
    const { code, label, type, unit, options, filterConfig, variantAxis } = req.body;

    const bilingualLabel =
      typeof label === 'string'
        ? { ar: label.trim(), en: label.trim() }
        : {
            ar: typeof label?.ar === 'string' ? label.ar.trim() : '',
            en: typeof label?.en === 'string' ? label.en.trim() : ''
          };
    if (!bilingualLabel.en || !bilingualLabel.ar) {
      return res.status(400).json({ message: 'Bilingual attribute label (ar & en) is required' });
    }

    const explicitCode = normalizeAttrCode(code);
    let finalCode;
    if (explicitCode) {
      const exists = await AttributeDefinition.exists({ code: explicitCode });
      if (exists) {
        return res.status(400).json({ message: `Attribute code "${explicitCode}" already exists` });
      }
      finalCode = explicitCode;
    } else {
      finalCode = await generateUniqueAttrCode(bilingualLabel.en);
    }

    const normalized = normalizeAttrConfig(type || 'enum', filterConfig, unit, options);

    const attr = await AttributeDefinition.create({
      code: finalCode,
      label: bilingualLabel,
      type: normalized.safeType,
      unit: normalized.unit,
      options: normalized.options,
      filterConfig: normalized.filterConfig,
      variantAxis: Boolean(variantAxis)
    });

    res.status(201).json(attr);
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Attribute request failed' });
  }
};

/**
 * PUT /api/attributes/:idOrCode (Staff)
 */
export const updateAttribute = async (req, res) => {
  try {
    const param = String(req.params.idOrCode || '');
    const query = param.match(/^[0-9a-fA-F]{24}$/) ? { _id: param } : { code: param.toLowerCase() };
    const attr = await AttributeDefinition.findOne(query);

    if (!attr) {
      return res.status(404).json({ message: 'Attribute definition not found' });
    }

    const { label, type, unit, options, filterConfig, variantAxis } = req.body;
    if (label) {
      const nextLabel =
        typeof label === 'string'
          ? { ar: label.trim(), en: label.trim() }
          : {
              ar: typeof label?.ar === 'string' ? label.ar.trim() : attr.label.ar,
              en: typeof label?.en === 'string' ? label.en.trim() : attr.label.en
            };
      if (!nextLabel.en || !nextLabel.ar) {
        return res.status(400).json({ message: 'Bilingual attribute label (ar & en) is required' });
      }
      attr.label = nextLabel;
    }

    const targetType = type || attr.type;
    const mergedFilter = filterConfig
      ? { ...(attr.filterConfig || {}), ...filterConfig }
      : attr.filterConfig;
    const targetUnit = unit !== undefined ? unit : attr.unit;
    const targetOptions = Array.isArray(options) ? options : attr.options;

    const normalized = normalizeAttrConfig(targetType, mergedFilter, targetUnit, targetOptions);
    attr.type = normalized.safeType;
    attr.filterConfig = normalized.filterConfig;
    attr.unit = normalized.unit;
    attr.options = normalized.options;
    if (variantAxis !== undefined) attr.variantAxis = Boolean(variantAxis);

    await attr.save();
    res.status(200).json(attr);
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Attribute request failed' });
  }
};

/**
 * DELETE /api/attributes/:idOrCode (Staff)
 */
export const deleteAttribute = async (req, res) => {
  try {
    const param = String(req.params.idOrCode || '');
    const query = param.match(/^[0-9a-fA-F]{24}$/) ? { _id: param } : { code: param.toLowerCase() };
    const deleted = await AttributeDefinition.findOneAndDelete(query);

    if (!deleted) {
      return res.status(404).json({ message: 'Attribute definition not found' });
    }

    res.status(200).json({ message: 'Attribute definition deleted successfully' });
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Attribute request failed' });
  }
};
