/**
 * @file admin_dynamic_catalog.test.ts
 * @description Vitest integration suite verifying attribute auto-code uniqueness & type/widget validation,
 * category excludedAttributes overrides, multi_enum & boolean faceting, and Business Settings dynamic warehouses
 * including 0-warehouse graceful cold start and warehouse deletion stock recalculation.
 */

import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { app } from '../index.js';
import Brand from '../models/brand.model.js';
import Category from '../models/category.model.js';
import Product from '../models/product.model.js';
import WarehouseModel from '../src/models/warehouse.model.ts';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';

interface GenericDoc {
  _id: mongoose.Types.ObjectId;
  [key: string]: unknown;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;

describe('Admin Dynamic Catalog, Inheritance Overrides & Warehouses Engine', () => {
  let adminToken: string;
  let staffToken: string;
  let brandId: string;

  beforeAll(() => {
    adminToken = signJwtToken({
      userId: '507f191e810c19729de860aa',
      email: 'admin@karizma.sa',
      role: 'admin',
    });
    staffToken = signJwtToken({
      userId: '507f191e810c19729de860ab',
      email: 'staff@karizma.sa',
      role: 'employee',
    });
  });

  beforeEach(async () => {
    await ensureDefaultAttributes();
    const brand = await BrandModel.create({
      name: { ar: 'كاريزما', en: 'Karizma' },
      slug: 'karizma-brand',
    });
    brandId = String(brand._id);
  });

  it('auto-generates unique attribute codes, rejects explicit duplicate codes, and enforces type/widget rules', async () => {
    // 1. Auto-generate code twice for attributes with identical English label -> _2 suffix
    const firstAttr = await request(app)
      .post('/api/attributes')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        label: { ar: 'مستوى العزل', en: 'Isolation Grade' },
        type: 'enum',
        filterConfig: { widget: 'range' }, // invalid for enum -> normalized to checkbox
        options: [{ label: { ar: 'عالي', en: 'High' }, order: 1 }], // omitted value -> auto-derived from label.en
      });
    expect(firstAttr.status).toBe(201);
    expect(firstAttr.body.code).toBe('isolation_grade');
    expect(firstAttr.body.filterConfig.widget).toBe('checkbox');
    expect(firstAttr.body.options[0].value).toBe('high');

    const secondAttr = await request(app)
      .post('/api/attributes')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        label: { ar: 'مستوى عزل ثاني', en: 'Isolation Grade' },
        type: 'boolean',
        unit: { ar: 'واط', en: 'W' },
        filterConfig: { widget: 'swatch' }, // invalid for boolean -> toggle
        options: [{ value: 'bad', label: { ar: 'خطأ', en: 'Bad' }, order: 1 }], // stripped for boolean
      });
    expect(secondAttr.status).toBe(201);
    expect(secondAttr.body.code).toBe('isolation_grade_2');
    expect(secondAttr.body.filterConfig.widget).toBe('toggle');
    expect(secondAttr.body.options).toEqual([]);
    expect(secondAttr.body.unit).toEqual({ ar: '', en: '' });

    // 2. Explicit duplicate code rejected cleanly with 400
    const dupRes = await request(app)
      .post('/api/attributes')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'isolation_grade',
        label: { ar: 'مكرر', en: 'Duplicate' },
      });
    expect(dupRes.status).toBe(400);
    expect(dupRes.body.message).toContain('already exists');
  });

  it('honors child category excludedAttributes when unchecking inherited parent specs', async () => {
    const parent = await CategoryModel.create({
      name: { ar: 'إنارة خارجية', en: 'Outdoor Lighting' },
      slug: 'outdoor-parent',
      tier: 'category',
      specTemplate: [
        { attributeCode: 'ip_rating', required: false, filterOrder: 1 },
        { attributeCode: 'wattage', required: false, filterOrder: 2 },
        { attributeCode: 'cct', required: false, filterOrder: 3 },
      ],
    });

    const child = await CategoryModel.create({
      name: { ar: 'محولات وإكسسوارات', en: 'Drivers & Accessories' },
      slug: 'outdoor-accessories',
      tier: 'subcategory',
      parentCategory: parent._id,
      specTemplate: [],
      excludedAttributes: ['ip_rating', 'wattage'],
    });

    // Parent keeps ip_rating & wattage
    const parentTplRes = await request(app).get(
      `/api/categories/effective-template?categoryIds=${String(parent._id)}`,
    );
    expect(parentTplRes.status).toBe(200);
    const parentCodes = parentTplRes.body.template.map(
      (t: { attributeCode: string }) => t.attributeCode,
    );
    expect(parentCodes).toEqual(['ip_rating', 'wattage', 'cct']);

    // Child excludes ip_rating & wattage cleanly while keeping cct
    const childTplRes = await request(app).get(
      `/api/categories/effective-template?categoryIds=${String(child._id)}`,
    );
    expect(childTplRes.status).toBe(200);
    const childCodes = childTplRes.body.template.map(
      (t: { attributeCode: string }) => t.attributeCode,
    );
    expect(childCodes).toEqual(['cct']);
  });

  it('supports multi_enum array values and localized boolean labels in catalog faceting', async () => {
    await request(app)
      .post('/api/attributes')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'dimming_protocol',
        label: { ar: 'بروتوكول التعتيم', en: 'Dimming Protocol' },
        type: 'multi_enum',
        filterConfig: { widget: 'checkbox', sortOrder: 1 },
        options: [
          { value: 'Triac', label: { ar: 'ترياك', en: 'Triac' }, order: 1 },
          { value: 'DALI', label: { ar: 'دالي', en: 'DALI' }, order: 2 },
        ],
      });

    await request(app)
      .post('/api/attributes')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        code: 'dimmable',
        label: { ar: 'قابل للتعتيم', en: 'Dimmable' },
        type: 'boolean',
        filterConfig: { widget: 'toggle', sortOrder: 2 },
      });

    const cat = await CategoryModel.create({
      name: { ar: 'كشافات ذكية', en: 'Smart Downlights' },
      slug: 'smart-downlights',
      tier: 'category',
      specTemplate: [
        { attributeCode: 'dimming_protocol', filterOrder: 1 },
        { attributeCode: 'dimmable', filterOrder: 2 },
      ],
    });

    await ProductModel.create({
      name: { ar: 'داون لايت دالي و ترياك', en: 'Hybrid Dimming Downlight' },
      slug: 'hybrid-dimming-downlight',
      category: cat._id,
      brand: brandId,
      basePrice: 199,
      specs: [
        { k: 'dimming_protocol', v: ['Triac', 'DALI'] },
        { k: 'dimmable', v: true },
      ],
      variants: [{ sku: 'HYB-1', finish: 'Matte White', priceAdjustment: 0, warehouseStock: [] }],
    });

    const facetRes = await request(app).get(
      '/api/products?scopeCategory=smart-downlights&spec_dimming_protocol=DALI&includeFacets=true',
    );
    expect(facetRes.status).toBe(200);
    expect(facetRes.body.products.length).toBe(1);

    const dimmingFacet = facetRes.body.facets.specGroups.find(
      (g: { code: string }) => g.code === 'dimming_protocol',
    );
    expect(dimmingFacet).toBeDefined();
    expect(dimmingFacet.values.map((v: { value: string }) => v.value).sort()).toEqual([
      'DALI',
      'Triac',
    ]);

    const boolFacet = facetRes.body.facets.specGroups.find(
      (g: { code: string }) => g.code === 'dimmable',
    );
    expect(boolFacet).toBeDefined();
    expect(boolFacet.widget).toBe('toggle');
    expect(boolFacet.values[0].label).toEqual({ ar: 'نعم', en: 'Yes' });
  });

  it('handles 0 warehouses on cold start, dynamic warehouse stock aggregation, and stock recalculation on delete', async () => {
    // 1. Fresh deploy: 0 warehouses exist cleanly
    const initialList = await request(app)
      .get('/api/settings/warehouses')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(initialList.status).toBe(200);
    expect(initialList.body).toEqual([]);

    const cat = await CategoryModel.create({
      name: { ar: 'مسارات', en: 'Tracks' },
      slug: 'tracks-wh-test',
      tier: 'category',
    });

    // 2. Adding a product with 0 warehouses sets stock = 0 (out of stock) without crashing
    const coldProdRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        name: { ar: 'مسار اختباري', en: 'Cold Start Track' },
        category: String(cat._id),
        brand: brandId,
        basePrice: 110,
        variants: [{ sku: 'TRK-COLD', priceAdjustment: 0, warehouseStock: [] }],
      });
    expect(coldProdRes.status).toBe(201);
    expect(coldProdRes.body.stock).toBe(0);

    // 3. Manager creates two dynamic warehouses in Business Settings (Staff role blocked from write)
    const staffDenied = await request(app)
      .post('/api/settings/warehouses')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ name: { ar: 'الدمام', en: 'Dammam Warehouse' } });
    expect(staffDenied.status).toBe(403);

    const whDammam = await request(app)
      .post('/api/settings/warehouses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: { ar: 'مستودع الدمام', en: 'Dammam Branch' },
        city: { ar: 'الدمام', en: 'Dammam' },
      });
    expect(whDammam.status).toBe(201);
    expect(whDammam.body.code).toBe('dammam_branch');

    const whKhobar = await request(app)
      .post('/api/settings/warehouses')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: { ar: 'مستودع الخبر', en: 'Khobar Branch' },
        city: { ar: 'الخبر', en: 'Khobar' },
      });
    expect(whKhobar.status).toBe(201);

    // 4. Update product variants with dynamic warehouse stock -> total stock = 12 + 8 = 20
    const updRes = await request(app)
      .put(`/api/products/${coldProdRes.body._id}`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        variants: [
          {
            sku: 'TRK-COLD',
            priceAdjustment: 0,
            warehouseStock: [
              { warehouseId: whDammam.body._id, code: whDammam.body.code, quantity: 12 },
              { warehouseId: whKhobar.body._id, code: whKhobar.body.code, quantity: 8 },
            ],
          },
        ],
      });
    expect(updRes.status).toBe(200);
    expect(updRes.body.stock).toBe(20);

    // 5. Delete Dammam warehouse -> product variant stock cleaned up and recalculated to 8
    const delWh = await request(app)
      .delete(`/api/settings/warehouses/${whDammam.body._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delWh.status).toBe(200);

    const remainingWarehouses = await WarehouseModel.countDocuments();
    expect(remainingWarehouses).toBe(1);

    const reloadedProd = await ProductModel.findById(coldProdRes.body._id).lean();
    expect(reloadedProd?.stock).toBe(8);
  });

  it('supports staff optionalAuth status filtering, stockState filtering, SKU search, and column sorting', async () => {
    const wh = await WarehouseModel.create({
      code: 'jeddah_wh',
      name: { ar: 'مستودع جدة', en: 'Jeddah Warehouse' },
      city: { ar: 'جدة', en: 'Jeddah' },
      isActive: true,
      sortOrder: 1,
    });

    const cat = await CategoryModel.create({
      name: { ar: 'مفاتيح', en: 'Switches' },
      slug: 'switches-sort-test',
      tier: 'category',
    });

    await ProductModel.create([
      {
        name: { ar: 'منتج ألفا', en: 'Alpha Product' },
        slug: 'alpha-product',
        category: cat._id,
        brand: brandId,
        basePrice: 50,
        status: 'active',
        variants: [
          {
            sku: 'SKU-ALPHA-1',
            priceAdjustment: 0,
            warehouseStock: [{ warehouseId: wh._id, code: wh.code, quantity: 2 }],
          },
        ],
      },
      {
        name: { ar: 'منتج بيتا مسودة', en: 'Beta Draft' },
        slug: 'beta-draft',
        category: cat._id,
        brand: brandId,
        basePrice: 120,
        status: 'draft',
        variants: [
          {
            sku: 'SKU-BETA-9',
            priceAdjustment: 0,
            warehouseStock: [{ warehouseId: wh._id, code: wh.code, quantity: 0 }],
          },
        ],
      },
    ]);

    // Unauthenticated shoppers never see draft products
    const anonRes = await request(app).get('/api/products?category=switches-sort-test');
    expect(anonRes.status).toBe(200);
    expect(anonRes.body.products.length).toBe(1);

    // Authenticated staff can see both and filter by SKU, stockState, status, and sort
    const staffAll = await request(app)
      .get('/api/products?category=switches-sort-test&sort=stock_asc')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(staffAll.status).toBe(200);
    expect(staffAll.body.products.length).toBe(2);
    expect(staffAll.body.products[0].slug).toBe('beta-draft');

    const skuSearch = await request(app)
      .get('/api/products?search=SKU-ALPHA-1')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(skuSearch.status).toBe(200);
    expect(skuSearch.body.products.length).toBe(1);
    expect(skuSearch.body.products[0].slug).toBe('alpha-product');

    const lowStock = await request(app)
      .get('/api/products?category=switches-sort-test&stockState=low')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(lowStock.status).toBe(200);
    expect(lowStock.body.products.map((p: { slug: string }) => p.slug)).toEqual(['alpha-product']);
  });

  it('sanitizes option keys with ampersands, symbols, collisions, and non-numeric guards safely', async () => {
    const specialAttrRes = await request(app)
      .post('/api/attributes')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        label: { ar: 'تشطيب خاص', en: 'Special Finish & Trim' },
        type: 'enum',
        filterConfig: { widget: 'swatch' },
        options: [
          { label: { ar: 'أسود وذهبي', en: 'Black & Gold' }, colorHex: '#121110', order: 1 },
          { label: { ar: 'أسود / ذهبي', en: 'Black / Gold' }, colorHex: '#c5a880', order: 2 },
          { label: { ar: 'رموز فقط', en: '&&&' }, order: 3 },
          { label: { ar: 'مكرر', en: 'Black & Gold' }, order: 4 },
          null,
        ],
      });
    expect(specialAttrRes.status).toBe(201);
    const values = specialAttrRes.body.options.map((o: { value: string }) => o.value);
    expect(values).toEqual(['black_and_gold', 'black_gold', 'opt_3', 'black_and_gold_2']);

    const numAttrRes = await request(app)
      .post('/api/attributes')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        label: { ar: 'زاوية خاصة', en: 'Custom Angle' },
        type: 'number',
        filterConfig: { widget: 'checkbox' },
        options: [
          { value: '15', label: { ar: '15', en: '15' } },
          { value: 'not-a-number', label: { ar: 'bad', en: 'bad' } },
        ],
      });
    expect(numAttrRes.status).toBe(201);
    expect(numAttrRes.body.options.map((o: { value: string }) => o.value)).toEqual(['15']);
  });

  it('uploads and optimizes category and brand images to local WebP via Multer and Sharp', async () => {
    const pngBuffer = await sharp({
      create: {
        width: 16,
        height: 16,
        channels: 3,
        background: { r: 197, g: 168, b: 128 },
      },
    })
      .png()
      .toBuffer();

    const createdFiles: string[] = [];
    try {
      const brandRes = await request(app)
        .post('/api/brands')
        .set('Authorization', `Bearer ${staffToken}`)
        .field('name', JSON.stringify({ ar: 'نور حديث', en: 'Modern Light' }))
        .field('description', JSON.stringify({ ar: '', en: '' }))
        .field('slug', 'modern-light')
        .field('isPartner', 'true')
        .attach('image', pngBuffer, 'brand-logo.png');

      expect(brandRes.status).toBe(201);
      expect(brandRes.body.name).toEqual({ ar: 'نور حديث', en: 'Modern Light' });
      expect(brandRes.body.logoUrl).toMatch(/^\/uploads\/products\/prod_.*\.webp$/);
      createdFiles.push(brandRes.body.logoUrl);

      const catRes = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${staffToken}`)
        .field('name', JSON.stringify({ ar: 'إضاءة ذكية', en: 'Smart Lighting' }))
        .field('description', JSON.stringify({ ar: '', en: '' }))
        .field('slug', 'smart-lighting')
        .field('tier', 'category')
        .field('parentCategory', '')
        .attach('image', pngBuffer, 'cat-thumb.png');

      expect(catRes.status).toBe(201);
      expect(catRes.body.name).toEqual({ ar: 'إضاءة ذكية', en: 'Smart Lighting' });
      expect(catRes.body.parentCategory).toBeNull();
      expect(catRes.body.image).toMatch(/^\/uploads\/products\/prod_.*\.webp$/);
      createdFiles.push(catRes.body.image);
    } finally {
      for (const rel of createdFiles) {
        const base = path.basename(rel);
        const thumb = base.replace(/\.webp$/, '_thumb.webp');
        await fs.unlink(path.resolve(process.cwd(), 'uploads/products', base)).catch(() => {});
        await fs.unlink(path.resolve(process.cwd(), 'uploads/products', thumb)).catch(() => {});
      }
    }
  });
});
