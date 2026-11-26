/**
 * @file catalog.test.ts
 * @description Vitest test suite for Phase 03: Catalog Discovery, 2-Tier Taxonomy,
 * Optical Filter Engine, Multi-Warehouse Stock, and Storefront Draft/Publish CMS.
 */

import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import request from 'supertest';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { app } from '../index.js';
import User from '../models/user.model.js';
import Category from '../models/category.model.js';
import Brand from '../models/brand.model.js';
import Product from '../models/product.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import WarehouseModel from '../src/models/warehouse.model.ts';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';

describe('Phase 03: Catalog Taxonomy, Product CRUD & Dynamic Storefront CMS', () => {
  let employeeToken: string;
  let managerToken: string;
  let customerToken: string;

  let testCategoryId: string;
  let testSubcategoryId: string;
  let testBrandId: string;
  let testWarehouseId: string;
  let testWarehouseCode: string;

  beforeAll(async () => {
    // Generate valid tokens for role-based security checks
    employeeToken = signJwtToken({
      userId: '507f191e810c19729de860ea',
      email: 'employee@karizma.sa',
      role: 'employee'
    });

    managerToken = signJwtToken({
      userId: '507f191e810c19729de860eb',
      email: 'manager@karizma.sa',
      role: 'manager'
    });

    customerToken = signJwtToken({
      userId: '507f191e810c19729de860ec',
      email: 'customer@karizma.sa',
      role: 'customer'
    });
  });

  beforeEach(async () => {
    // Seed initial 2-tier taxonomy tree (category -> subcategory)
    const cat = await (Category as any).create({
      name: { ar: 'إنارة داخلية', en: 'Indoor Lighting' },
      slug: 'indoor-lighting',
      tier: 'category',
      parentCategory: null,
      displayOrder: 1
    });
    testCategoryId = String(cat._id);

    const subcat = await (Category as any).create({
      name: { ar: 'سبوت لايت بدون إطار', en: 'Trimless Downlights' },
      slug: 'trimless-downlights',
      tier: 'subcategory',
      parentCategory: cat._id,
      displayOrder: 1
    });
    testSubcategoryId = String(subcat._id);

    // Seed brand
    const brand = await (Brand as any).create({
      name: { ar: 'هيلومين', en: 'Hylumen' },
      slug: 'hylumen',
      isPartner: true,
      countryOfOrigin: 'Saudi Arabia'
    });
    testBrandId = String(brand._id);

    // Seed active warehouse
    const wh = await WarehouseModel.create({
      code: 'jeddah_main',
      name: { ar: 'مستودع جدة الرئيسي', en: 'Jeddah Main Warehouse' },
      city: { ar: 'جدة', en: 'Jeddah' },
      isActive: true,
      sortOrder: 1
    });
    testWarehouseId = String(wh._id);
    testWarehouseCode = wh.code;
  });

  describe('1. 2-Tier Catalog Taxonomy Tree', () => {
    it('creates and returns a nested 2-tier category tree via /api/categories/tree', async () => {
      const res = await request(app).get('/api/categories/tree');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);

      const cat = res.body.find((d: any) => d.slug === 'indoor-lighting');
      expect(cat).toBeDefined();
      expect(cat.tier).toBe('category');
      expect(cat.children).toBeDefined();
      expect(cat.children.length).toBe(1);

      const subcat = cat.children[0];
      expect(subcat.slug).toBe('trimless-downlights');
      expect(subcat.tier).toBe('subcategory');
    });

    it('rejects deprecated "department" tier enum value with 400 validation error', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          name: { ar: 'اختبار', en: 'Legacy Tier Test' },
          slug: 'legacy-tier-test',
          tier: 'department'
        });

      expect(res.status).toBe(400);
    });

    it('prevents deleting a category that has active child subcategories', async () => {
      const res = await request(app)
        .delete(`/api/categories/${testCategoryId}`)
        .set('Authorization', `Bearer ${managerToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Cannot delete category with existing sub-categories');
    });
  });

  describe('2. Product Matrix Creation & Optical Specification Attributes', () => {
    it('creates a fixture with bilingual fields, optical specs, and variant matrix', async () => {
      const productPayload = {
        name: {
          ar: 'سبوت لايت مضاد للتوهج هيلومين',
          en: 'Hylumen Deep Anti-Glare Downlight'
        },
        description: {
          ar: 'وحدة إضاءة غائرة عالية الكفاءة مع راحة بصرية فائقة ومقاومة للوهج',
          en: 'Deep recessed anti-glare downlight with visual comfort and ultra-low glare'
        },
        slug: 'hylumen-deep-anti-glare-downlight',
        category: testSubcategoryId,
        brand: testBrandId,
        basePrice: 145,
        opticalSpecs: {
          wattage: 12,
          lumens: 1100,
          cri: '95+',
          ugr: 10,
          cutoutDiameter: 'Ø75mm',
          ipRating: 'IP44'
        },
        variants: [
          {
            sku: 'HYL-75-W-30K-24',
            finish: 'Matte White',
            cct: '3000K',
            beamAngle: '24°',
            priceAdjustment: 0,
            warehouseStock: [{ warehouseId: testWarehouseId, code: testWarehouseCode, quantity: 30 }]
          },
          {
            sku: 'HYL-75-B-40K-36',
            finish: 'Matte Black',
            cct: '4000K',
            beamAngle: '36°',
            priceAdjustment: 10,
            warehouseStock: [{ warehouseId: testWarehouseId, code: testWarehouseCode, quantity: 20 }]
          }
        ]
      };

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send(productPayload);

      expect(res.status).toBe(201);
      expect(res.body.slug).toBe('hylumen-deep-anti-glare-downlight');
      expect(res.body.opticalSpecs.ugr).toBe(10);
      expect(res.body.opticalSpecs.cutoutDiameter).toBe('Ø75mm');
      expect(res.body.variants.length).toBe(2);

      // Total stock automatically aggregated: 20 + 10 + 15 + 5 = 50
      expect(res.body.stock).toBe(50);
    });

    it('rejects product creation when unauthenticated or from regular customer account', async () => {
      const resCustomer = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({
          name: { ar: 'كشاف', en: 'Spotlight' },
          category: testSubcategoryId,
          brand: testBrandId,
          basePrice: 100
        });

      expect(resCustomer.status).toBe(403);
    });

    it('supports per-product primary/secondary hover image configuration and swapping', async () => {
      const createRes = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          name: { ar: 'سبوت ثنائي الصور', en: 'Dual Image Downlight' },
          category: testSubcategoryId,
          brand: testBrandId,
          basePrice: 160,
          image: 'https://example.com/primary-front.webp',
          hoverImage: 'https://example.com/secondary-lit.webp',
          enableHoverImage: true,
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.image).toBe('https://example.com/primary-front.webp');
      expect(createRes.body.hoverImage).toBe('https://example.com/secondary-lit.webp');
      expect(createRes.body.enableHoverImage).toBe(true);

      // Update: swap primary & secondary images and toggle enableHoverImage off
      const updateRes = await request(app)
        .put(`/api/products/${createRes.body._id}`)
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          image: 'https://example.com/secondary-lit.webp',
          thumbnail: 'https://example.com/secondary-lit.webp',
          hoverImage: 'https://example.com/primary-front.webp',
          enableHoverImage: false,
        });

      expect(updateRes.status).toBe(200);
      expect(updateRes.body.image).toBe('https://example.com/secondary-lit.webp');
      expect(updateRes.body.thumbnail).toBe('https://example.com/secondary-lit.webp');
      expect(updateRes.body.hoverImage).toBe('https://example.com/primary-front.webp');
      expect(updateRes.body.enableHoverImage).toBe(false);
    });

    it('supports unlimited additional gallery images via multipart uploads and URL arrays', async () => {
      const tinyPng = await sharp({
        create: { width: 20, height: 20, channels: 3, background: { r: 197, g: 168, b: 128 } }
      })
        .png()
        .toBuffer();

      const createdFiles: string[] = [];
      try {
        const createRes = await request(app)
          .post('/api/products')
          .set('Authorization', `Bearer ${employeeToken}`)
          .field('name', JSON.stringify({ ar: 'منتج متعدد الصور', en: 'Multi Gallery Downlight' }))
          .field('category', testSubcategoryId)
          .field('brand', testBrandId)
          .field('basePrice', '175')
          .field('image', 'https://example.com/main.webp')
          .field('hoverImage', 'https://example.com/hover.webp')
          .field('gallery', JSON.stringify(['https://example.com/gal-url-1.webp']))
          .attach('galleryFiles', tinyPng, 'angle-2.png')
          .attach('galleryFiles', tinyPng, 'angle-3.png');

        expect(createRes.status).toBe(201);
        expect(createRes.body.gallery.length).toBe(3);
        expect(createRes.body.gallery[0]).toBe('https://example.com/gal-url-1.webp');
        expect(createRes.body.gallery[1]).toMatch(/^\/uploads\/products\/.*\.webp$/);
        expect(createRes.body.gallery[2]).toMatch(/^\/uploads\/products\/.*\.webp$/);

        for (const relUrl of createRes.body.gallery) {
          if (typeof relUrl === 'string' && relUrl.startsWith('/uploads/')) {
            const fullPath = path.resolve(process.cwd(), relUrl.replace(/^\//, ''));
            createdFiles.push(fullPath, fullPath.replace(/\.webp$/, '_thumb.webp'));
          }
        }

        // Update: remove first URL and append a fourth external angle
        const updatedGalleryList = [
          createRes.body.gallery[1],
          createRes.body.gallery[2],
          'https://example.com/gal-url-4.webp'
        ];
        const updateRes = await request(app)
          .put(`/api/products/${createRes.body._id}`)
          .set('Authorization', `Bearer ${employeeToken}`)
          .field('gallery', JSON.stringify(updatedGalleryList));

        expect(updateRes.status).toBe(200);
        expect(updateRes.body.gallery).toEqual(updatedGalleryList);
      } finally {
        await Promise.all(createdFiles.map((f) => fs.unlink(f).catch(() => undefined)));
      }
    });
  });

  describe('3. Optical Filtering & Catalog Query Engine', () => {
    beforeEach(async () => {
      // Seed two fixtures with contrasting optical specifications
      await (Product as any).create({
        name: { ar: 'سبوت لايت دافئ', en: 'Warm Low-Glare Spot' },
        slug: 'warm-low-glare-spot',
        category: testSubcategoryId,
        brand: testBrandId,
        basePrice: 120,
        opticalSpecs: {
          wattage: 10,
          lumens: 950,
          cri: '98+',
          ugr: 8,
          cutoutDiameter: 'Ø75mm',
          ipRating: 'IP20'
        },
        variants: [
          {
            sku: 'WARM-75-W-3K',
            finish: 'Matte White',
            cct: '3000K',
            beamAngle: '24°',
            warehouseStock: [{ warehouseId: testWarehouseId, code: testWarehouseCode, quantity: 25 }]
          }
        ],
        status: 'active'
      });

      await (Product as any).create({
        name: { ar: 'كشاف نهاري عريض', en: 'Daylight Wide Spot' },
        slug: 'daylight-wide-spot',
        category: testSubcategoryId,
        brand: testBrandId,
        basePrice: 220,
        opticalSpecs: {
          wattage: 18,
          lumens: 1800,
          cri: '90+',
          ugr: 19,
          cutoutDiameter: 'Ø90mm',
          ipRating: 'IP65'
        },
        variants: [
          {
            sku: 'DAY-90-B-6K',
            finish: 'Matte Black',
            cct: '6000K',
            beamAngle: '60°',
            warehouseStock: [{ warehouseId: testWarehouseId, code: testWarehouseCode, quantity: 5 }]
          }
        ],
        status: 'active'
      });
    });

    it('filters by CCT color temperature', async () => {
      const res = await request(app).get('/api/products?cct=3000K');
      expect(res.status).toBe(200);
      expect(res.body.products.length).toBe(1);
      expect(res.body.products[0].slug).toBe('warm-low-glare-spot');
    });

    it('filters by low-glare threshold (UGR <= 10)', async () => {
      const res = await request(app).get('/api/products?ugrMax=10');
      expect(res.status).toBe(200);
      expect(res.body.products.length).toBe(1);
      expect(res.body.products[0].slug).toBe('warm-low-glare-spot');
    });

    it('filters by cutout diameter and finish', async () => {
      const res = await request(app).get('/api/products?cutout=Ø90mm&finish=Matte Black');
      expect(res.status).toBe(200);
      expect(res.body.products.length).toBe(1);
      expect(res.body.products[0].slug).toBe('daylight-wide-spot');
    });

    it('filters by parent category including all child subcategories', async () => {
      // Products are assigned to testSubcategoryId; querying testCategoryId must return them
      const res = await request(app).get(`/api/products?category=${testCategoryId}`);
      expect(res.status).toBe(200);
      expect(res.body.products.length).toBe(2);
    });

    it('sorts fixtures by price ascending and descending', async () => {
      const resAsc = await request(app).get('/api/products?sort=price_asc');
      expect(resAsc.status).toBe(200);
      expect(resAsc.body.products[0].basePrice).toBe(120);

      const resDesc = await request(app).get('/api/products?sort=price_desc');
      expect(resDesc.status).toBe(200);
      expect(resDesc.body.products[0].basePrice).toBe(220);
    });
  });

  describe('4. Live Search Typeahead', () => {
    beforeEach(async () => {
      await (Product as any).create({
        name: { ar: 'سبوت لايت دائري كلاسيكي', en: 'Classic Round Downlight' },
        slug: 'classic-round-downlight',
        category: testSubcategoryId,
        brand: testBrandId,
        basePrice: 95,
        opticalSpecs: { cri: '90+', ugr: 16 },
        status: 'active'
      });
    });

    it('returns matching products and category suggestions for search query', async () => {
      const res = await request(app).get('/api/products/search?q=downlight');
      expect(res.status).toBe(200);
      expect(res.body.products.length).toBeGreaterThanOrEqual(1);
      expect(res.body.categories.length).toBeGreaterThanOrEqual(1);
      expect(res.body.products[0].name.en).toContain('Downlight');
    });

    it('returns empty lists for empty or whitespace query', async () => {
      const res = await request(app).get('/api/products/search?q=   ');
      expect(res.status).toBe(200);
      expect(res.body.products.length).toBe(0);
      expect(res.body.categories.length).toBe(0);
    });
  });

  describe('5. Dynamic Storefront CMS & Draft/Publish Workflow', () => {
    it('returns default active singleton settings to public shoppers', async () => {
      const res = await request(app).get('/api/settings/storefront');
      expect(res.status).toBe(200);
      expect(res.body.heroSlides).toBeDefined();
      expect(res.body.heroSlides.length).toBeGreaterThanOrEqual(1);
      expect(res.body.isPreview).toBe(false);
      expect(res.body.draft).toBeUndefined(); // Internal draft omitted from public output
    });

    it('allows staff to save draft changes without affecting public storefront', async () => {
      const draftPayload = {
        heroSlides: [
          {
            id: 'slide-draft-1',
            title: { ar: 'عرض الصيف الحصري', en: 'Exclusive Summer Lighting' },
            subtitle: { ar: 'وفر حتى 30%', en: 'Save up to 30%' },
            ctaLabel: { ar: 'تسوق الآن', en: 'Shop Now' },
            ctaUrl: '/catalogue',
            imageUrl: 'https://example.com/summer-hero.jpg',
            active: true
          }
        ],
        showMultiWarehouseStock: true
      };

      // 1. Save draft as employee
      const saveRes = await request(app)
        .put('/api/settings/storefront/draft')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send(draftPayload);

      expect(saveRes.status).toBe(200);
      expect(saveRes.body.draft.heroSlides[0].title.en).toBe('Exclusive Summer Lighting');

      // 2. Public shopper still sees original published headline
      const publicRes = await request(app).get('/api/settings/storefront');
      expect(publicRes.status).toBe(200);
      expect(publicRes.body.heroSlides[0].title.en).toBe('Modern Lighting for Every Space');
      expect(publicRes.body.isPreview).toBe(false);

      // 3. Authenticated staff with ?preview=true sees draft settings
      const previewRes = await request(app)
        .get('/api/settings/storefront?preview=true')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(previewRes.status).toBe(200);
      expect(previewRes.body.isPreview).toBe(true);
      expect(previewRes.body.heroSlides[0].title.en).toBe('Exclusive Summer Lighting');
    });

    it('allows manager to publish draft changes live to all customers', async () => {
      // 1. Save draft changes first
      await request(app)
        .put('/api/settings/storefront/draft')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          heroSlides: [
            {
              id: 'slide-published-1',
              title: { ar: 'عرض الصيف الحصري', en: 'Exclusive Summer Lighting' },
              subtitle: { ar: 'وفر حتى 30%', en: 'Save up to 30%' },
              ctaLabel: { ar: 'تسوق الآن', en: 'Shop Now' },
              ctaUrl: '/catalogue',
              imageUrl: 'https://example.com/summer-hero.jpg',
              active: true
            }
          ]
        });

      // 2. Publish draft as manager
      const publishRes = await request(app)
        .post('/api/settings/storefront/publish')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ force: true });

      expect(publishRes.status).toBe(200);
      expect(publishRes.body.message).toContain('Storefront settings published live');

      // 3. Public shopper now sees the published headline
      const publicRes = await request(app).get('/api/settings/storefront');
      expect(publicRes.status).toBe(200);
      expect(publicRes.body.heroSlides[0].title.en).toBe('Exclusive Summer Lighting');
    });

    it('saves category shelves in draft and publishes them live', async () => {
      // 1. Save custom category shelves in draft
      const saveRes = await request(app)
        .put('/api/settings/storefront/draft')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          categoryShelves: [
            {
              id: 'custom-shelf-1',
              categorySlug: 'smart-fixtures',
              title: { ar: 'وحدات إنارة ذكية', en: 'Smart Connected Fixtures' },
              subtitle: { ar: 'تحكم ذكي عبر التطبيق', en: 'Smart IoT App Control' },
              bannerImg: 'https://example.com/banner.webp',
              categoryLink: '/catalogue?category=smart',
              active: true,
              displayOrder: 0
            }
          ]
        });

      expect(saveRes.status).toBe(200);
      expect(saveRes.body.draft.categoryShelves[0].title.en).toBe('Smart Connected Fixtures');

      // 2. Publish as manager
      const publishRes = await request(app)
        .post('/api/settings/storefront/publish')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ force: true });

      expect(publishRes.status).toBe(200);

      // 3. Verify public endpoint now has the published category shelf
      const publicRes = await request(app).get('/api/settings/storefront');
      expect(publicRes.status).toBe(200);
      expect(publicRes.body.categoryShelves[0].id).toBe('custom-shelf-1');
      expect(publicRes.body.categoryShelves[0].title.en).toBe('Smart Connected Fixtures');
    });

    it('customizes promotional offer strip (promoBar) in draft and publishes live', async () => {
      // 1. Default promoBar is enabled with bilingual copy
      const initialPublic = await request(app).get('/api/settings/storefront');
      expect(initialPublic.status).toBe(200);
      expect(initialPublic.body.promoBar).toBeDefined();
      expect(initialPublic.body.promoBar.enabled).toBe(true);
      expect(initialPublic.body.promoBar.badgeLabel.ar).toBe('عروض حصرية:');

      // 2. Save modified promoBar in draft (disabled with custom promo text)
      const saveRes = await request(app)
        .put('/api/settings/storefront/draft')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          promoBar: {
            enabled: false,
            badgeLabel: { ar: 'تخفيضات نهاية العام:', en: 'YEAR-END SALE:' },
            message: { ar: 'وفر ٢٥٪ على كافة المسارات المغناطيسية', en: 'Save 25% on 48V tracks' },
            ctaLabel: { ar: 'تصفح العروض', en: 'View Deals' },
            ctaUrl: '/categories/magnetic-tracks-48v'
          }
        });

      expect(saveRes.status).toBe(200);
      expect(saveRes.body.draft.promoBar.enabled).toBe(false);
      expect(saveRes.body.draft.promoBar.badgeLabel.en).toBe('YEAR-END SALE:');

      // 3. Public shoppers still see previous active promoBar until published
      const stillActiveRes = await request(app).get('/api/settings/storefront');
      expect(stillActiveRes.status).toBe(200);
      expect(stillActiveRes.body.promoBar.enabled).toBe(true);

      // 4. Manager publishes draft live
      const publishRes = await request(app)
        .post('/api/settings/storefront/publish')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ force: true });
      expect(publishRes.status).toBe(200);

      // 5. Public shoppers now see updated promoBar state
      const publishedRes = await request(app).get('/api/settings/storefront');
      expect(publishedRes.status).toBe(200);
      expect(publishedRes.body.promoBar.enabled).toBe(false);
      expect(publishedRes.body.promoBar.badgeLabel.en).toBe('YEAR-END SALE:');
      expect(publishedRes.body.promoBar.ctaUrl).toBe('/categories/magnetic-tracks-48v');
    });

    it('updates operational shipping and multi-warehouse settings immediately and preserves them across draft publishes', async () => {
      // Employee cannot update operational store settings (Manager only)
      const forbiddenRes = await request(app)
        .put('/api/settings/storefront/operations')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({ showMultiWarehouseStock: true });
      expect(forbiddenRes.status).toBe(403);

      // Negative fee or out-of-range tax rate validation returns 400
      const invalidRes = await request(app)
        .put('/api/settings/storefront/operations')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ shippingSettings: { flatShippingFee: -10 } });
      expect(invalidRes.status).toBe(400);

      const invalidTaxRes = await request(app)
        .put('/api/settings/storefront/operations')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ taxSettings: { taxRatePercent: 120 } });
      expect(invalidTaxRes.status).toBe(400);

      // Save an open homepage draft first to confirm operational save syncs into draft
      await request(app)
        .put('/api/settings/storefront/draft')
        .set('Authorization', `Bearer ${employeeToken}`)
        .send({
          heroSlides: [
            {
              id: 'slide-op-check',
              title: { ar: 'شريحة تجريبية', en: 'Draft Check' },
              subtitle: { ar: '', en: '' },
              ctaLabel: { ar: 'تسوق', en: 'Shop' },
              ctaUrl: '/catalogue',
              imageUrl: 'https://example.com/hero.jpg',
              active: true
            }
          ]
        });

      const opsRes = await request(app)
        .put('/api/settings/storefront/operations')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          showMultiWarehouseStock: true,
          shippingSettings: {
            freeShippingEnabled: false,
            freeShippingThreshold: 800,
            flatShippingFee: 35
          },
          taxSettings: {
            taxRatePercent: 20,
            priceIncludesVat: true
          }
        });
      expect(opsRes.status).toBe(200);
      expect(opsRes.body.showMultiWarehouseStock).toBe(true);
      expect(opsRes.body.shippingSettings.freeShippingEnabled).toBe(false);
      expect(opsRes.body.shippingSettings.freeShippingThreshold).toBe(800);
      expect(opsRes.body.shippingSettings.flatShippingFee).toBe(35);
      expect(opsRes.body.taxSettings.taxRatePercent).toBe(20);
      expect(opsRes.body.taxSettings.priceIncludesVat).toBe(true);

      // Publish pending draft and confirm operational settings remain intact
      const pubRes = await request(app)
        .post('/api/settings/storefront/publish')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({ force: true });
      expect(pubRes.status).toBe(200);

      const publicRes = await request(app).get('/api/settings/storefront');
      expect(publicRes.status).toBe(200);
      expect(publicRes.body.showMultiWarehouseStock).toBe(true);
      expect(publicRes.body.shippingSettings.freeShippingEnabled).toBe(false);
      expect(publicRes.body.shippingSettings.freeShippingThreshold).toBe(800);
      expect(publicRes.body.shippingSettings.flatShippingFee).toBe(35);
      expect(publicRes.body.taxSettings.taxRatePercent).toBe(20);
      expect(publicRes.body.taxSettings.priceIncludesVat).toBe(true);
    });
  });

  describe('6. Inactive Product Visibility Guard (410 vs 404 vs Staff 200)', () => {
    it('blocks non-staff requests to draft or archived products with 410 while allowing staff inspection', async () => {
      const archivedProd = await (Product as any).create({
        name: { ar: 'منتج متوقف', en: 'Discontinued Spot' },
        slug: 'discontinued-spot',
        category: testSubcategoryId,
        brand: testBrandId,
        basePrice: 199,
        variants: [
          {
            sku: 'DISC-01',
            finish: 'Matte Black',
            cct: '3000K',
            warehouseStock: [{ warehouseId: testWarehouseId, code: testWarehouseCode, quantity: 4 }]
          }
        ],
        status: 'archived'
      });

      const draftProd = await (Product as any).create({
        name: { ar: 'مسودة منتج', en: 'Unpublished Draft Spot' },
        slug: 'unpublished-draft-spot',
        category: testSubcategoryId,
        brand: testBrandId,
        basePrice: 249,
        status: 'draft'
      });

      // Public request to archived slug -> 410 with safe metadata only
      const pubArchivedRes = await request(app).get('/api/products/discontinued-spot');
      expect(pubArchivedRes.status).toBe(410);
      expect(pubArchivedRes.body.available).toBe(false);
      expect(pubArchivedRes.body.message).toBe('Product no longer available');
      expect(pubArchivedRes.body.product.slug).toBe('discontinued-spot');
      expect(pubArchivedRes.body.product.basePrice).toBeUndefined();
      expect(pubArchivedRes.body.product.variants).toBeUndefined();

      // Authenticated customer to draft ObjectId -> 410
      const custDraftRes = await request(app)
        .get(`/api/products/${draftProd._id}`)
        .set('Authorization', `Bearer ${customerToken}`);
      expect(custDraftRes.status).toBe(410);

      // Authenticated staff -> 200 with full product
      const staffRes = await request(app)
        .get(`/api/products/${archivedProd._id}`)
        .set('Authorization', `Bearer ${employeeToken}`);
      expect(staffRes.status).toBe(200);
      expect(staffRes.body.slug).toBe('discontinued-spot');
      expect(staffRes.body.basePrice).toBe(199);

      // Non-existent product -> 404
      const missingRes = await request(app).get('/api/products/nonexistent-product-slug');
      expect(missingRes.status).toBe(404);
    });
  });
});
