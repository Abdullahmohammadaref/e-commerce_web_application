/**
 * @file brandController.js
 * @description Controller for manufacturer brands and certified partners,
 * supporting partner strip queries and admin brand catalog management.
 */

import Brand from '../models/brand.model.js';

/**
 * GET /api/brands
 */
export const readBrands = async (req, res) => {
  try {
    const filter = {};
    if (req.query.isPartner !== undefined) {
      filter.isPartner = req.query.isPartner === 'true';
    }
    if (req.query.isFeatured !== undefined) {
      filter.isFeatured = req.query.isFeatured === 'true';
    }

    const brands = await Brand.find(filter).sort({ name: 1, createdAt: -1 }).lean();
    res.status(200).json(brands);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBrands = readBrands;

/**
 * GET /api/brands/:idOrSlug
 */
export const readBrand = async (req, res) => {
  try {
    const param = req.params.brandId || req.params.idOrSlug;
    let brand;

    if (param.match(/^[0-9a-fA-F]{24}$/)) {
      brand = await Brand.findById(param);
    } else {
      brand = await Brand.findOne({ slug: param.toLowerCase() });
    }

    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }

    res.status(200).json(brand);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBrand = readBrand;

/**
 * POST /api/brands (Admin)
 */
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

/**
 * POST /api/brands (Admin)
 */
export const createBrand = async (req, res) => {
  try {
    const { name, description, slug, logoUrl, image, countryOfOrigin, isPartner, isFeatured } = req.body;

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

    const uploadedOrUrlLogo = req.processedImage || logoUrl || image || '';
    const uploadedOrUrlImage = req.processedImage || image || logoUrl || '';

    const newBrand = await Brand.create({
      name: bilingualName,
      description: bilingualDesc || { ar: '', en: '' },
      slug: computedSlug || `brand-${Date.now()}`,
      logoUrl: uploadedOrUrlLogo,
      image: uploadedOrUrlImage,
      countryOfOrigin: countryOfOrigin || '',
      isPartner: isPartner === true || isPartner === 'true',
      isFeatured: isFeatured === true || isFeatured === 'true'
    });

    res.status(201).json(newBrand);
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Failed to create brand' });
  }
};

/**
 * PUT /api/brands/:brandId (Admin)
 */
export const updateBrand = async (req, res) => {
  try {
    const id = req.params.brandId || req.params.id;
    const brand = await Brand.findById(id);

    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }

    const { name, description, slug, logoUrl, image, countryOfOrigin, isPartner, isFeatured } = req.body;

    const parsedName = parseBilingualField(name);
    if (parsedName) {
      brand.name = parsedName;
    }
    if (description !== undefined) {
      brand.description = parseBilingualField(description) || { ar: '', en: '' };
    }
    if (slug) brand.slug = slug.toLowerCase();
    if (logoUrl !== undefined) brand.logoUrl = logoUrl;
    if (image !== undefined) brand.image = image;
    if (req.processedImage) {
      brand.logoUrl = req.processedImage;
      brand.image = req.processedImage;
    }
    if (countryOfOrigin !== undefined) brand.countryOfOrigin = countryOfOrigin;
    if (isPartner !== undefined) brand.isPartner = isPartner === true || isPartner === 'true';
    if (isFeatured !== undefined) brand.isFeatured = isFeatured === true || isFeatured === 'true';

    await brand.save();
    res.status(200).json(brand);
  } catch (error) {
    const status = error?.name === 'ValidationError' || error?.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: error?.message || 'Failed to update brand' });
  }
};

/**
 * DELETE /api/brands/:brandId (Admin)
 */
export const deleteBrand = async (req, res) => {
  try {
    const id = req.params.brandId || req.params.id;
    const result = await Brand.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({ message: 'Brand not found' });
    }

    res.status(200).json({ message: 'Brand deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
