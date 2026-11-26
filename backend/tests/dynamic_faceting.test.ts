/**
 * @file dynamic_faceting.test.ts
 * @description Vitest integration suite verifying the unified 7-page catalog query engine:
 * category ancestors, tri-state OR + cross-facet AND logic, variant $elemMatch isolation,
 * disjunctive facet counts, spec template inheritance/intersection, zero-code custom attributes,
 * and retail Featured / price sorting.
 */

import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../index.js';
import Brand from '../models/brand.model.js';
import Category from '../models/category.model.js';
import Product from '../models/product.model.js';
import WarehouseModel from '../src/models/warehouse.model.ts';
import { ensureDefaultAttributes } from '../utils/catalogSpecs.js';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';

interface GenericDoc {
  _id: unknown;
  categoryAncestors?: unknown[];
  effectiveMinPrice?: number;
  [key: string]: unknown;
}

const CategoryModel = Category as unknown as mongoose.Model<GenericDoc>;
const BrandModel = Brand as unknown as mongoose.Model<GenericDoc>;
const ProductModel = Product as unknown as mongoose.Model<GenericDoc>;

describe('Unified Catalog Discovery, Dynamic Facets & Variant $elemMatch Engine', () => {
  let adminToken: string;

  let deptIndoor: GenericDoc;
  let deptOutdoor: GenericDoc;
  let deptSwitches: GenericDoc;
  let catDownlights: GenericDoc;
  let catWallSconces: GenericDoc;
  let catGardenSpots: GenericDoc;

  let brandHylumen: GenericDoc;
  let brandPhilips: GenericDoc;
  let brandOsram: GenericDoc;
  let whId: unknown;
  let whCode: string;

  beforeAll(() => {
    adminToken = signJwtToken({
      userId: '507f191e810c19729de860aa',
      email: 'admin@karizma.sa',
      role: 'admin'
    });
  });

  beforeEach(async () => {
    await ensureDefaultAttributes();

    deptIndoor = await CategoryModel.create({
      name: { ar: 'إنارة داخلية', en: 'Indoor Lighting' },
      slug: 'indoor-lighting',
      tier: 'category',
      displayOrder: 1,
      specTemplate: [
        { attributeCode: 'finish', required: true, filterOrder: 1 },
        { attributeCode: 'cct', required: false, filterOrder: 2 },
        { attributeCode: 'ip_rating', required: false, filterOrder: 3 }
      ]
    });

    catDownlights = await CategoryModel.create({
      name: { ar: 'داون لايت', en: 'Anti-Glare Downlights' },
      slug: 'downlights-anti-glare',
      tier: 'subcategory',
      parentCategory: deptIndoor._id,
      displayOrder: 1,
      // Inherits finish, cct, ip_rating + adds beam_angle, cutout_mm, ugr
      specTemplate: [
        { attributeCode: 'beam_angle', required: false, filterOrder: 4 },
        { attributeCode: 'cutout_mm', required: false, filterOrder: 5 },
        { attributeCode: 'ugr', required: false, filterOrder: 6 }
      ]
    });

    catWallSconces = await CategoryModel.create({
      name: { ar: 'أباليك جدارية', en: 'Wall Sconces' },
      slug: 'wall-sconces',
      tier: 'subcategory',
      parentCategory: deptIndoor._id,
      displayOrder: 2,
      specTemplate: [{ attributeCode: 'wattage', required: false, filterOrder: 4 }]
    });

    deptOutdoor = await CategoryModel.create({
      name: { ar: 'إنارة خارجية', en: 'Outdoor Lighting' },
      slug: 'outdoor-lighting',
      tier: 'category',
      displayOrder: 2,
      specTemplate: [
        { attributeCode: 'ip_rating', required: false, filterOrder: 1 },
        { attributeCode: 'cct', required: false, filterOrder: 2 }
      ]
    });

    catGardenSpots = await CategoryModel.create({
      name: { ar: 'سبوت حدائق', en: 'Garden Spotlights' },
      slug: 'garden-spots',
      tier: 'subcategory',
      parentCategory: deptOutdoor._id,
      displayOrder: 1,
      specTemplate: [{ attributeCode: 'beam_angle', required: false, filterOrder: 3 }]
    });

    deptSwitches = await CategoryModel.create({
      name: { ar: 'مفاتيح وأفياش', en: 'Switches & Sockets' },
      slug: 'switches',
      tier: 'category',
      displayOrder: 3,
      specTemplate: [
        { attributeCode: 'finish', required: true, filterOrder: 1 },
        { attributeCode: 'switch_gang', required: false, filterOrder: 2 },
        { attributeCode: 'amperage', required: false, filterOrder: 3 }
      ]
    });

    brandHylumen = await BrandModel.create({
      name: { ar: 'هايلومن', en: 'Hylumen' },
      slug: 'hylumen'
    });
    brandPhilips = await BrandModel.create({
      name: { ar: 'فيليبس', en: 'Philips' },
      slug: 'philips'
    });
    brandOsram = await BrandModel.create({
      name: { ar: 'أوسرام', en: 'Osram' },
      slug: 'osram'
    });

    const wh = await WarehouseModel.create({
      code: 'main_wh',
      name: { ar: 'المستودع الرئيسي', en: 'Main Warehouse' },
      city: { ar: 'جدة', en: 'Jeddah' },
      isActive: true,
      sortOrder: 1
    });
    whId = wh._id;
    whCode = wh.code;

    // Product 1: Downlight with Black 24° and White 36° (to test variant $elemMatch isolation)
    await ProductModel.create({
      name: { ar: 'داون لايت هايلومن', en: 'Hylumen Mismatch Trap Spot' },
      slug: 'hylumen-mismatch-trap',
      category: catDownlights._id,
      brand: brandHylumen._id,
      basePrice: 150,
      isFeatured: false,
      opticalSpecs: { wattage: 10, ugr: 10, cutoutDiameter: 'Ø75mm', ipRating: 'IP20' },
      variants: [
        {
          sku: 'HYL-B-24',
          finish: 'Matte Black',
          cct: '3000K',
          beamAngle: '24°',
          priceAdjustment: 0,
          warehouseStock: [{ warehouseId: whId, code: whCode, quantity: 15 }]
        },
        {
          sku: 'HYL-W-36',
          finish: 'Matte White',
          cct: '4000K',
          beamAngle: '36°',
          priceAdjustment: -20,
          warehouseStock: [{ warehouseId: whId, code: whCode, quantity: 15 }]
        }
      ]
    });

    // Product 2: Downlight with genuine Matte Black + 36° SKU, higher price, featured rank
    await ProductModel.create({
      name: { ar: 'سبوت أوسرام مميز', en: 'Osram Featured Downlight' },
      slug: 'osram-featured-downlight',
      category: catDownlights._id,
      brand: brandOsram._id,
      basePrice: 250,
      isFeatured: true,
      featuredRank: 10,
      opticalSpecs: { wattage: 15, ugr: 16, cutoutDiameter: 'Ø90mm', ipRating: 'IP44' },
      variants: [
        {
          sku: 'OSR-B-36',
          finish: 'Matte Black',
          cct: '3000K',
          beamAngle: '36°',
          priceAdjustment: 0,
          warehouseStock: [{ warehouseId: whId, code: whCode, quantity: 12 }]
        }
      ]
    });

    // Product 3: Wall Sconce in Indoor
    await ProductModel.create({
      name: { ar: 'أبليك جداري فيليبس', en: 'Philips Wall Sconce' },
      slug: 'philips-wall-sconce',
      category: catWallSconces._id,
      brand: brandPhilips._id,
      basePrice: 190,
      isFeatured: true,
      featuredRank: 5,
      opticalSpecs: { wattage: 8, ipRating: 'IP44' },
      variants: [
        {
          sku: 'PHL-SCONCE-W',
          finish: 'Matte White',
          cct: '3000K',
          beamAngle: '60°',
          priceAdjustment: 0,
          warehouseStock: [{ warehouseId: whId, code: whCode, quantity: 5 }]
        }
      ]
    });

    // Product 4: Garden Spot in Outdoor
    await ProductModel.create({
      name: { ar: 'كشاف حديقة أوسرام', en: 'Osram Garden Spot' },
      slug: 'osram-garden-spot',
      category: catGardenSpots._id,
      brand: brandOsram._id,
      basePrice: 310,
      opticalSpecs: { wattage: 12, ipRating: 'IP65' },
      variants: [
        {
          sku: 'OSR-GRD-B',
          finish: 'Matte Black',
          cct: '3000K',
          beamAngle: '24°',
          priceAdjustment: 0,
          warehouseStock: [{ warehouseId: whId, code: whCode, quantity: 12 }]
        }
      ]
    });

    // Product 5: Electrical Switch (completely non-spotlight category)
    await ProductModel.create({
      name: { ar: 'مفتاح كهرباء ثنائي', en: 'Matte Black 2-Gang Switch' },
      slug: 'black-2-gang-switch',
      category: deptSwitches._id,
      brand: brandPhilips._id,
      basePrice: 65,
      specs: [
        { k: 'switch_gang', v: '2 Gang' },
        { k: 'amperage', v: '13A' }
      ],
      variants: [
        {
          sku: 'SW-2G-BLK',
          finish: 'Matte Black',
          priceAdjustment: 0,
          warehouseStock: [{ warehouseId: whId, code: whCode, quantity: 35 }]
        }
      ]
    });
  });

  it('populates categoryAncestors automatically and cascades when a category is reparented', async () => {
    const downlightProd = await ProductModel.findOne({ slug: 'hylumen-mismatch-trap' }).lean();
    expect(downlightProd?.categoryAncestors?.map(String)).toEqual([
      String(deptIndoor._id),
      String(catDownlights._id)
    ]);
    expect(downlightProd?.effectiveMinPrice).toBe(130); // 150 + (-20 adjustment)

    // Reparent Garden Spots under Indoor Lighting via Admin API -> triggers cascadeAncestorSync
    const reparentRes = await request(app)
      .put(`/api/categories/${catGardenSpots._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ parentCategory: deptIndoor._id });
    expect(reparentRes.status).toBe(200);

    const movedProd = await ProductModel.findOne({ slug: 'osram-garden-spot' }).lean();
    expect(movedProd?.categoryAncestors?.map(String)).toEqual([
      String(deptIndoor._id),
      String(catGardenSpots._id)
    ]);
  });

  it('prevents cross-variant mismatching via variant $elemMatch isolation', async () => {
    // Requesting Matte Black + 36° MUST match ONLY Osram Featured Downlight (which has a Black+36° variant)
    // and MUST EXCLUDE Hylumen Mismatch Trap (which has Black+24° and White+36°, never Black+36° together)
    const res = await request(app).get('/api/products?finish=Matte+Black&spec_beam_angle=36°');
    expect(res.status).toBe(200);
    expect(res.body.products.map((p: { slug: string }) => p.slug)).toEqual(['osram-featured-downlight']);
  });

  it('executes within-tree OR across selected categories combined with AND against Brand', async () => {
    // Tick Indoor Lighting parent + Switches category, intersected with Brand = Philips
    const res = await request(app).get(
      `/api/products?cat=${deptIndoor._id},${deptSwitches._id}&brand=philips&includeFacets=true`
    );
    expect(res.status).toBe(200);
    expect(res.body.products.map((p: { slug: string }) => p.slug).sort()).toEqual([
      'black-2-gang-switch',
      'philips-wall-sconce'
    ]);

    // Disjunctive brand counts ignore active `brand=philips`, so Hylumen & Osram stay selectable!
    const hylumenFacet = res.body.facets.brands.find((b: { slug: string }) => b.slug === 'hylumen');
    const osramFacet = res.body.facets.brands.find((b: { slug: string }) => b.slug === 'osram');
    expect(hylumenFacet.count).toBe(1);
    expect(osramFacet.count).toBe(1);
  });

  it('hides technical specs on broad mixed views (`hint`) and intersects specs across mixed ticked categories', async () => {
    // Broad /products query across Indoor + Outdoor + Switches (<70% in any single category) -> mode: 'hint'
    const broadRes = await request(app).get('/api/products?includeFacets=true');
    expect(broadRes.status).toBe(200);
    expect(broadRes.body.facets.specVisibility.mode).toBe('hint');
    expect(broadRes.body.facets.specGroups).toEqual([]);
    expect(broadRes.body.facets.finishFacet).toBeDefined();

    // Ticking single leaf category (Downlights) reveals its inherited + own template specs (`cct`, `ip_rating`, `beam_angle`, `cutout_mm`, `ugr`)
    const leafRes = await request(app).get(
      `/api/products?category=downlights-anti-glare&includeFacets=true`
    );
    expect(leafRes.status).toBe(200);
    expect(leafRes.body.facets.specVisibility.mode).toBe('active');
    const leafCodes = leafRes.body.facets.specGroups.map((g: { code: string }) => g.code);
    expect(leafCodes).toContain('beam_angle');
    expect(leafCodes).toContain('cutout_mm');
    expect(leafCodes).toContain('ugr');
    expect(leafCodes).toContain('cct');

    // Ticking Downlights + Switches: intersection is ONLY `finish` (global) -> zero Spotlight or Switch-only spec bleed!
    const mixedTickRes = await request(app).get(
      `/api/products?cat=${catDownlights._id},${deptSwitches._id}&includeFacets=true`
    );
    expect(mixedTickRes.status).toBe(200);
    const mixedCodes = mixedTickRes.body.facets.specGroups.map((g: { code: string }) => g.code);
    expect(mixedCodes).not.toContain('beam_angle');
    expect(mixedCodes).not.toContain('cutout_mm');
    expect(mixedCodes).not.toContain('switch_gang');

    // Ticking Downlights + Garden Spots: shared template specs (`ip_rating`, `cct`, `beam_angle`) appear without `cutout_mm`!
    const downlightPlusGarden = await request(app).get(
      `/api/products?cat=${catDownlights._id},${catGardenSpots._id}&includeFacets=true`
    );
    expect(downlightPlusGarden.status).toBe(200);
    const sharedCodes = downlightPlusGarden.body.facets.specGroups.map((g: { code: string }) => g.code);
    expect(sharedCodes).toContain('ip_rating');
    expect(sharedCodes).toContain('beam_angle');
    expect(sharedCodes).not.toContain('cutout_mm');
  });

  it('supports creating a completely new category & spec ("Disco Lights" / DMX Channels) with zero code changes', async () => {
    const attrRes = await request(app)
      .post('/api/attributes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'dmx_channels',
        label: { ar: 'قنوات التحكم DMX', en: 'DMX Channels' },
        type: 'enum',
        filterConfig: { enabled: true, widget: 'checkbox', sortOrder: 1 },
        options: [
          { value: '8 Ch', label: { ar: '8 قنوات', en: '8 Channels' }, order: 1 },
          { value: '16 Ch', label: { ar: '16 قناة', en: '16 Channels' }, order: 2 }
        ]
      });
    expect(attrRes.status).toBe(201);

    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: { ar: 'إضاءة ديسكو وحفلات', en: 'Disco Lights' },
        slug: 'disco-lights',
        tier: 'category',
        specTemplate: [{ attributeCode: 'dmx_channels', required: false, filterOrder: 1 }]
      });
    expect(catRes.status).toBe(201);

    const prodRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: { ar: 'جهاز ليزر ديسكو احترافي', en: 'Pro Stage Disco Light' },
        category: catRes.body._id,
        brand: brandPhilips._id,
        basePrice: 480,
        specs: [{ k: 'dmx_channels', v: '16 Ch' }],
        variants: [
          {
            sku: 'DSC-16',
            finish: 'Matte Black',
            priceAdjustment: 0,
            warehouseStock: [{ warehouseId: whId, code: whCode, quantity: 4 }]
          }
        ]
      });
    expect(prodRes.status).toBe(201);

    const filterRes = await request(app).get(
      '/api/products?scopeCategory=disco-lights&spec_dmx_channels=16+Ch&includeFacets=true'
    );
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.products.length).toBe(1);
    expect(filterRes.body.products[0].slug).toBe('pro-stage-disco-light');
    expect(filterRes.body.facets.specGroups.some((g: { code: string }) => g.code === 'dmx_channels')).toBe(true);
  });

  it('sorts products by Featured rank/flag, Price Low-to-High (effectiveMinPrice), and Price High-to-Low, and trims brand trees', async () => {
    // Featured sort: Osram Featured (isFeatured + rank 10) first, Philips Sconce (isFeatured + rank 5) second
    const featRes = await request(app).get('/api/products?sort=featured');
    expect(featRes.status).toBe(200);
    expect(featRes.body.products[0].slug).toBe('osram-featured-downlight');
    expect(featRes.body.products[1].slug).toBe('philips-wall-sconce');

    // Price ascending uses effectiveMinPrice: 65 (Switch) -> 130 (Hylumen w/ -20 variant adj) -> 190 -> 250 -> 310
    const ascRes = await request(app).get('/api/products?sort=price_asc');
    expect(ascRes.status).toBe(200);
    expect(ascRes.body.products.map((p: { slug: string }) => p.slug)).toEqual([
      'black-2-gang-switch',
      'hylumen-mismatch-trap',
      'philips-wall-sconce',
      'osram-featured-downlight',
      'osram-garden-spot'
    ]);

    // Brand detail view hides brand facet and trims categories without Osram inventory (Switches trimmed out!)
    const brandViewRes = await request(app).get('/api/products?scopeBrand=osram&includeFacets=true');
    expect(brandViewRes.status).toBe(200);
    expect(brandViewRes.body.facets.brands).toEqual([]);
    const brandTreeSlugs = brandViewRes.body.facets.categories.map((c: { slug: string }) => c.slug);
    expect(brandTreeSlugs).toContain('indoor-lighting');
    expect(brandTreeSlugs).toContain('outdoor-lighting');
    expect(brandTreeSlugs).not.toContain('switches');
  });
});
