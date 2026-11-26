/**
 * @file productController.js
 * @description Controller for lighting products, dynamic spec filter queries, live search typeahead,
 * multi-warehouse inventory calculation, and administrative specification management.
 */

import Product from '../models/product.model.js';
import Category from '../models/category.model.js';
import { queryCatalogWithFacets } from '../services/catalogFacetService.js';

/**
 * GET /api/products
 * Public & filtered product catalog query with optional disjunctive facets (`?includeFacets=true`)
 */
export const readProducts = async (req, res) => {
  try {
    const isStaff = Boolean(req.user && ['employee', 'manager', 'admin'].includes(req.user.role));
    const result = await queryCatalogWithFacets(req.query, isStaff);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProducts = readProducts;

/**
 * GET /api/products/search?q=...
 * Typeahead search overlay returning matching products & category chips
 */
export const searchProducts = async (req, res) => {
  try {
    const query = (req.query.q || req.query.query || '').trim();
    if (!query) {
      return res.status(200).json({ products: [], categories: [], totalMatches: 0 });
    }

    const regex = new RegExp(query, 'i');

    const [matchingCategories, matchingProducts] = await Promise.all([
      Category.find({
        $or: [{ 'name.ar': regex }, { 'name.en': regex }, { slug: regex }]
      })
        .limit(6)
        .select('name slug tier'),
      Product.find({
        status: 'active',
        $or: [
          { 'name.ar': regex },
          { 'name.en': regex },
          { 'description.ar': regex },
          { 'description.en': regex },
          { slug: regex }
        ]
      })
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .limit(10)
    ]);

    res.status(200).json({
      products: matchingProducts,
      categories: matchingCategories,
      totalMatches: matchingProducts.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET /api/products/:idOrSlug
 * Returns full active product details (or any status for authenticated staff).
 * Non-active products return 410 with minimal metadata so Phase 4 PDP can show unavailable state cleanly.
 */
export const readProduct = async (req, res) => {
  try {
    const param = req.params.productId || req.params.idOrSlug || req.params.id;
    let product;

    if (param.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(param)
        .populate('category', 'name slug tier parentCategory')
        .populate('brand', 'name slug logoUrl countryOfOrigin');
    } else {
      product = await Product.findOne({ slug: param.toLowerCase() })
        .populate('category', 'name slug tier parentCategory')
        .populate('brand', 'name slug logoUrl countryOfOrigin');
    }

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const isStaff = Boolean(req.user && ['employee', 'manager', 'admin'].includes(req.user.role));
    if (product.status !== 'active' && !isStaff) {
      return res.status(410).json({
        available: false,
        code: 'PRODUCT_UNAVAILABLE',
        status: product.status,
        message: 'Product no longer available',
        product: {
          _id: product._id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          brand: product.brand
        }
      });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProduct = readProduct;

/**
 * POST /api/products (Admin)
 */
export const createProduct = async (req, res) => {
  try {
    let body = req.body;
    // In case payload was sent as multipart form-data with JSON string fields
    if (typeof body.specs === 'string') {
      try {
        body.specs = JSON.parse(body.specs);
      } catch (_e) {}
    }
    if (typeof body.specs === 'string') {
      try {
        body.specs = JSON.parse(body.specs);
      } catch (_e) {}
    }
    if (typeof body.opticalSpecs === 'string') {
      try {
        body.opticalSpecs = JSON.parse(body.opticalSpecs);
      } catch (_e) {}
    }
    if (typeof body.variants === 'string') {
      try {
        body.variants = JSON.parse(body.variants);
      } catch (_e) {}
    }
    if (typeof body.gallery === 'string') {
      try {
        body.gallery = JSON.parse(body.gallery);
      } catch (_e) {}
    }
    if (typeof body.name === 'string' && body.name.startsWith('{')) {
      try {
        body.name = JSON.parse(body.name);
      } catch (_e) {}
    }
    if (typeof body.description === 'string' && body.description.startsWith('{')) {
      try {
        body.description = JSON.parse(body.description);
      } catch (_e) {}
    }

    const bilingualName = typeof body.name === 'string' ? { ar: body.name, en: body.name } : body.name;
    const bilingualDesc =
      typeof body.description === 'string' ? { ar: body.description, en: body.description } : body.description;

    let computedSlug = body.slug;
    if (!computedSlug && bilingualName?.en) {
      computedSlug = bilingualName.en
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    const image = req.processedImage || body.image || '';
    const thumbnail = req.processedThumbnail || body.thumbnail || image;
    const hoverImage = req.processedHoverImage || body.hoverImage || '';
    const enableHoverImage = body.enableHoverImage === true || body.enableHoverImage === 'true';
    const specSheetPdfUrl = req.processedSpecSheet || body.specSheetPdfUrl || '';

    const basePrice = Number(body.basePrice !== undefined ? body.basePrice : body.price || 0);

    const variants = Array.isArray(body.variants) ? body.variants : [];
    const specs = Array.isArray(body.specs) ? body.specs : [];
    const existingGallery = Array.isArray(body.gallery)
      ? body.gallery.map((u) => (typeof u === 'string' ? u.trim() : '')).filter(Boolean)
      : [];
    const uploadedGallery = Array.isArray(req.processedGalleryImages) ? req.processedGalleryImages : [];
    const gallery = Array.from(new Set([...existingGallery, ...uploadedGallery]));

    const newProduct = await Product.create({
      name: bilingualName,
      description: bilingualDesc || { ar: '', en: '' },
      slug: computedSlug || `product-${Date.now()}`,
      category: body.category,
      brand: body.brand,
      basePrice,
      price: basePrice,
      image,
      thumbnail,
      hoverImage,
      enableHoverImage,
      gallery,
      specSheetPdfUrl,
      opticalSpecs: body.opticalSpecs || {},
      specs,
      variants,
      isFeatured: body.isFeatured === true || body.isFeatured === 'true',
      featuredRank: body.featuredRank !== undefined ? Number(body.featuredRank) : 0,
      status: body.status || 'active'
    });

    res.status(201).json(newProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * PUT /api/products/:productId (Admin)
 */
export const updateProduct = async (req, res) => {
  try {
    const id = req.params.productId || req.params.id;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    let body = req.body;
    if (typeof body.specs === 'string') {
      try {
        body.specs = JSON.parse(body.specs);
      } catch (_e) {}
    }
    if (typeof body.opticalSpecs === 'string') {
      try {
        body.opticalSpecs = JSON.parse(body.opticalSpecs);
      } catch (_e) {}
    }
    if (typeof body.variants === 'string') {
      try {
        body.variants = JSON.parse(body.variants);
      } catch (_e) {}
    }
    if (typeof body.gallery === 'string') {
      try {
        body.gallery = JSON.parse(body.gallery);
      } catch (_e) {}
    }
    if (typeof body.name === 'string' && body.name.startsWith('{')) {
      try {
        body.name = JSON.parse(body.name);
      } catch (_e) {}
    }
    if (typeof body.description === 'string' && body.description.startsWith('{')) {
      try {
        body.description = JSON.parse(body.description);
      } catch (_e) {}
    }

    if (body.name) {
      product.name = typeof body.name === 'string' ? { ar: body.name, en: body.name } : body.name;
    }
    if (body.description !== undefined) {
      product.description =
        typeof body.description === 'string' ? { ar: body.description, en: body.description } : body.description;
    }
    if (body.slug) product.slug = body.slug.toLowerCase();
    if (body.category) product.category = body.category;
    if (body.brand) product.brand = body.brand;

    if (body.basePrice !== undefined || body.price !== undefined) {
      const p = Number(body.basePrice !== undefined ? body.basePrice : body.price);
      product.basePrice = p;
      product.price = p;
    }

    if (req.processedImage) {
      product.image = req.processedImage;
      product.thumbnail = req.processedThumbnail || req.processedImage;
    } else if (body.image !== undefined) {
      product.image = body.image;
      product.thumbnail = body.thumbnail !== undefined ? body.thumbnail : body.image;
    }

    if (req.processedHoverImage) {
      product.hoverImage = req.processedHoverImage;
    } else if (body.hoverImage !== undefined) {
      product.hoverImage = body.hoverImage;
    }

    if (body.enableHoverImage !== undefined) {
      product.enableHoverImage = body.enableHoverImage === true || body.enableHoverImage === 'true';
    }

    const uploadedGallery = Array.isArray(req.processedGalleryImages) ? req.processedGalleryImages : [];
    if (Array.isArray(body.gallery)) {
      const cleanedGallery = body.gallery
        .map((u) => (typeof u === 'string' ? u.trim() : ''))
        .filter(Boolean);
      product.gallery = Array.from(new Set([...cleanedGallery, ...uploadedGallery]));
    } else if (uploadedGallery.length > 0) {
      product.gallery = Array.from(new Set([...(product.gallery || []), ...uploadedGallery]));
    }

    if (req.processedSpecSheet) {
      product.specSheetPdfUrl = req.processedSpecSheet;
    } else if (body.specSheetPdfUrl !== undefined) {
      product.specSheetPdfUrl = body.specSheetPdfUrl;
    }

    if (Array.isArray(body.specs)) {
      product.specs = body.specs;
    }

    if (body.opticalSpecs) {
      product.opticalSpecs = { ...product.opticalSpecs, ...body.opticalSpecs };
    }

    if (body.variants !== undefined) {
      product.variants = body.variants;
    }

    if (body.isFeatured !== undefined) {
      product.isFeatured = body.isFeatured === true || body.isFeatured === 'true';
    }

    if (body.featuredRank !== undefined) {
      product.featuredRank = Number(body.featuredRank);
    }

    if (body.status) {
      product.status = body.status;
    }

    await product.save();
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * PATCH /api/products/:productId/quick-edit (Admin)
 * Quick price and warehouse stock editor for Admin Products Table
 */
export const quickUpdateProduct = async (req, res) => {
  try {
    const id = req.params.productId || req.params.id;
    const { basePrice, variants } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (basePrice !== undefined) {
      product.basePrice = Number(basePrice);
      product.price = Number(basePrice);
    }

    if (Array.isArray(variants)) {
      product.variants = variants;
    }

    await product.save();
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * DELETE /api/products/:productId (Admin)
 */
export const deleteProduct = async (req, res) => {
  try {
    const id = req.params.productId || req.params.id;
    const result = await Product.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
