/**
 * @file backend/scripts/seedDevData.js
 * @description Comprehensive database seeder populating admin/staff credentials,
 * 2-tier lighting taxonomy, certified brand partners, active warehouse, storefront settings
 * (incl. payment toggles and sample invoice seller info), and sample lighting fixtures with
 * dynamic optical specs and warehouseStock.
 */

import dotenv from 'dotenv';
import { existsSync } from 'fs';
dotenv.config({ path: existsSync('./backend/.env') ? './backend/.env' : './.env' });
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

import User from '../models/user.model.js';
import Category from '../models/category.model.js';
import Brand from '../models/brand.model.js';
import Product from '../models/product.model.js';
import StorefrontSettings from '../models/storefront_settings.model.js';
import Warehouse from '../src/models/warehouse.model.ts';
import { ensureDefaultAttributes, syncCatalogDerivedData } from '../utils/catalogSpecs.js';

const MONGODB_URI =
  process.env.MONGODB_CONNECTION_STRING ||
  'mongodb://localhost:27017/ecommerce_karizma';

async function seedDatabase() {
  console.log('⚡ Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB successfully.');

  // Drop obsolete legacy indexes from older schema versions if present
  try {
    const userIndexes = await User.collection.indexes();
    const hasUsernameIndex = userIndexes.some((idx) => idx.name === 'username_1');
    if (hasUsernameIndex) {
      await User.collection.dropIndex('username_1');
      console.log('  🧹 Dropped legacy unique index: username_1');
    }
  } catch (err) {
    console.log('  ℹ Note on user indexes:', err.message);
  }

  try {
    // -----------------------------------------------------------------
    // 1. Seed Staff Accounts (Admin & Employee)
    // -----------------------------------------------------------------
    console.log('\n👤 Seeding Staff Accounts...');
    const adminPasswordHash = await bcrypt.hash('Admin@123456', 10);
    const staffPasswordHash = await bcrypt.hash('Staff@123456', 10);

    const adminUser = await User.findOneAndUpdate(
      { email: 'admin@karizma.sa' },
      {
        name: 'System Admin',
        nameAr: 'مدير النظام',
        email: 'admin@karizma.sa',
        password: adminPasswordHash,
        role: 'admin',
        phone: '+966501234567',
      },
      { upsert: true, new: true }
    );
    console.log(`  ✓ Super Admin created: ${adminUser.email} (Password: Admin@123456)`);

    const staffUser = await User.findOneAndUpdate(
      { email: 'staff@karizma.sa' },
      {
        name: 'Store Employee',
        nameAr: 'موظف المتجر',
        email: 'staff@karizma.sa',
        password: staffPasswordHash,
        role: 'employee',
        phone: '+966509876543',
      },
      { upsert: true, new: true }
    );
    console.log(`  ✓ Store Employee created: ${staffUser.email} (Password: Staff@123456)`);

    // -----------------------------------------------------------------
    // 2. Seed 2-Tier Lighting Taxonomy
    // -----------------------------------------------------------------
    console.log('\n📁 Seeding 2-Tier Lighting Taxonomy...');

    // Root Categories
    const deptIndoor = await Category.findOneAndUpdate(
      { slug: 'indoor-lighting' },
      {
        name: { ar: 'الإنارة الداخلية والسبوت لايت', en: 'Indoor Lighting & Downlights' },
        description: {
          ar: 'وحدات إنارة سقفية، سبوت لايت عميق مضاد للتوهج، وثريات حديثة لكافة الغرف.',
          en: 'Ceiling lights, deep anti-glare downlights, and modern home lighting.'
        },
        slug: 'indoor-lighting',
        tier: 'category',
        parentCategory: null,
        displayOrder: 1,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80'
      },
      { upsert: true, new: true }
    );

    const deptMagnetic = await Category.findOneAndUpdate(
      { slug: 'magnetic-tracks-48v' },
      {
        name: { ar: 'أنظمة المسارات المغناطيسية 48V', en: 'Magnetic Tracks 48V' },
        description: {
          ar: 'مسارات مغناطيسية آمنة 48V غاطسة ومعلقة مع تشكيلة وحدات سبوت وخطية متعددة.',
          en: '48V low voltage recessed and surface magnetic track rails and modules.'
        },
        slug: 'magnetic-tracks-48v',
        tier: 'category',
        parentCategory: null,
        displayOrder: 2,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80'
      },
      { upsert: true, new: true }
    );

    const deptOutdoor = await Category.findOneAndUpdate(
      { slug: 'outdoor-lighting' },
      {
        name: { ar: 'الإنارة الخارجية والحدائق', en: 'Outdoor & Garden Lighting' },
        description: {
          ar: 'وحدات إنارة مقاومة للماء والغبار IP65/IP67 للواجهات، الحدائق، والممرات.',
          en: 'Waterproof IP65/IP67 bollards, wall lights, and outdoor garden spots.'
        },
        slug: 'outdoor-lighting',
        tier: 'category',
        parentCategory: null,
        displayOrder: 3,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=600&q=80'
      },
      { upsert: true, new: true }
    );

    const deptLinear = await Category.findOneAndUpdate(
      { slug: 'linear-profiles-led' },
      {
        name: { ar: 'بروفايلات وأشرطة LED', en: 'LED Linear & Aluminum Profiles' },
        description: {
          ar: 'بروفايلات ألمنيوم مخفية وأشرطة LED عالية الكثافة بإضاءة متجانسة وضمان معتمد.',
          en: 'Recessed and surface aluminum profiles with continuous dotless LED strips.'
        },
        slug: 'linear-profiles-led',
        tier: 'category',
        parentCategory: null,
        displayOrder: 4,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=600&q=80'
      },
      { upsert: true, new: true }
    );

    // Tier 2 Subcategories
    const catDownlights = await Category.findOneAndUpdate(
      { slug: 'downlights-anti-glare' },
      {
        name: { ar: 'سبوت لايت مضاد للتوهج (Deep)', en: 'Anti-Glare Deep Downlights' },
        description: { ar: 'راحة بصرية UGR < 10، فتحات Ø75mm القياسية.', en: 'Visual comfort UGR < 10, Ø75mm standard cutout.' },
        slug: 'downlights-anti-glare',
        tier: 'subcategory',
        parentCategory: deptIndoor._id,
        displayOrder: 1,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80'
      },
      { upsert: true, new: true }
    );

    const catTrimless = await Category.findOneAndUpdate(
      { slug: 'trimless-spots' },
      {
        name: { ar: 'سبوت لايت بدون إطار (جبس مخفي)', en: 'Trimless Plaster-In Spots' },
        description: { ar: 'تركيب مدمج مع الجبس بمظهر ناعم وجميل.', en: 'Flush plaster-in installation with seamless ceiling finish.' },
        slug: 'trimless-spots',
        tier: 'subcategory',
        parentCategory: deptIndoor._id,
        displayOrder: 2,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=600&q=80'
      },
      { upsert: true, new: true }
    );

    const catMagSpots = await Category.findOneAndUpdate(
      { slug: 'magnetic-spots' },
      {
        name: { ar: 'وحدات سبوت لايت مسارات مغناطيسية', en: 'Magnetic Spot Modules' },
        description: { ar: 'سهلة الفك والتركيب والتوجيه على المسار 48V.', en: 'Click-in adjustable spots for 48V track systems.' },
        slug: 'magnetic-spots',
        tier: 'subcategory',
        parentCategory: deptMagnetic._id,
        displayOrder: 1,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80'
      },
      { upsert: true, new: true }
    );

    const catBollards = await Category.findOneAndUpdate(
      { slug: 'bollards-pathway' },
      {
        name: { ar: 'أعمدة ومسارات إنارة خارجية IP65', en: 'Garden Bollards & Pathway IP65' },
        description: { ar: 'مقاومة للعوامل الجوية وحرارة الصيف العالية.', en: 'Weatherproof high heat resistant garden pathway bollards.' },
        slug: 'bollards-pathway',
        tier: 'subcategory',
        parentCategory: deptOutdoor._id,
        displayOrder: 1,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=600&q=80'
      },
      { upsert: true, new: true }
    );

    const deptSwitches = await Category.findOneAndUpdate(
      { slug: 'switches' },
      {
        name: { ar: 'مفاتيح وأفياش كهربائية', en: 'Switches & Sockets' },
        description: {
          ar: 'مفاتيح إضاءة بتشطيب معدني أنيق ومخفتات إضاءة وأفياش جدارية عصرية.',
          en: 'Modern metal wall switches, rotary dimmers, and fast-charging power sockets.'
        },
        slug: 'switches',
        tier: 'category',
        parentCategory: null,
        displayOrder: 5,
        isFeatured: true,
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80'
      },
      { upsert: true, new: true }
    );

    console.log('  ✓ 5 Root Categories and 4 Subcategories created.');

    // -----------------------------------------------------------------
    // 3. Seed Certified Lighting Brands
    // -----------------------------------------------------------------
    console.log('\n🏷️ Seeding Certified Lighting Brands...');

    const brandHylumen = await Brand.findOneAndUpdate(
      { slug: 'hylumen' },
      {
        name: { ar: 'هايلومن', en: 'Hylumen' },
        description: {
          ar: 'ماركة رائدة متخصصة في وحدات الإنارة العملية ومضادة للتوهج UGR < 10 بأعلى معايير الجودة والأداء.',
          en: 'Precision optical lighting fixtures and downlights with UGR < 10.'
        },
        slug: 'hylumen',
        countryOfOrigin: 'Germany',
        isPartner: true,
        isFeatured: true,
        logoUrl: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=200&q=80'
      },
      { upsert: true, new: true }
    );

    const brandPhilips = await Brand.findOneAndUpdate(
      { slug: 'philips' },
      {
        name: { ar: 'فيليبس', en: 'Philips' },
        description: {
          ar: 'حلول إنارة عالمية موثوقة وموفرة للطاقة للاستخدامات المنزلية والتجارية.',
          en: 'World-renowned lighting solutions known for efficiency and reliability.'
        },
        slug: 'philips',
        countryOfOrigin: 'Netherlands',
        isPartner: true,
        isFeatured: true,
        logoUrl: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=200&q=80'
      },
      { upsert: true, new: true }
    );

    const brandOsram = await Brand.findOneAndUpdate(
      { slug: 'osram' },
      {
        name: { ar: 'أوسرام', en: 'Osram' },
        description: {
          ar: 'شرائح LED وتقنيات إلكترونية وبصرية متقدمة ذات عمر افتراضي طويل.',
          en: 'High performance optical semiconductor and LED fixture technologies.'
        },
        slug: 'osram',
        countryOfOrigin: 'Germany',
        isPartner: true,
        isFeatured: true,
        logoUrl: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=200&q=80'
      },
      { upsert: true, new: true }
    );

    console.log('  ✓ 3 Certified Brands created: Hylumen, Philips, Osram.');

    // -----------------------------------------------------------------
    // 4. Seed Storefront Settings & Hero Slides
    // -----------------------------------------------------------------
    console.log('\n🎨 Seeding Storefront CMS Settings...');
    const storefront = await StorefrontSettings.findOneAndUpdate(
      {},
      {
        heroSlides: [
          {
            id: 'slide-1',
            title: {
              ar: 'إضاءة عصرية لكل منزل ومساحة',
              en: 'Modern Lighting for Every Space'
            },
            subtitle: {
              ar: 'تشكيلة متكاملة من السبوت لايت المضاد للتوهج UGR < 10، والمسارات المغناطيسية الحديثة مع ضمان 5 سنوات وتوصيل سريع لكافة مدن المملكة.',
              en: 'Comprehensive range of anti-glare downlights, 48V magnetic tracks, and LED fixtures with 5-year warranty across Saudi Arabia.'
            },
            ctaLabel: {
              ar: 'استكشف التشكيلة',
              en: 'Explore Collection'
            },
            ctaUrl: '/catalogue',
            imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1600&q=80',
            active: true
          },
          {
            id: 'slide-2',
            title: {
              ar: 'أنظمة المسارات المغناطيسية 48V',
              en: '48V Magnetic Track Systems'
            },
            subtitle: {
              ar: 'مرونة فائقة في إعادة الترتيب والإضافة دون الحاجة لفني كهربائي. إضاءة متطورة وآمنة تناسب الصالات وغرف المعيشة والمكاتب.',
              en: 'Ultimate design flexibility with safe 48V magnetic click-in modules for living rooms, salons, and offices.'
            },
            ctaLabel: {
              ar: 'تسوق المسارات المغناطيسية',
              en: 'Shop Magnetic Tracks'
            },
            ctaUrl: '/categories/magnetic-tracks-48v',
            imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1600&q=80',
            active: true
          }
        ],
        announcementBar: {
          enabled: true,
          message: {
            ar: 'شحن سريع لكافة مناطق المملكة • جميع الأسعار شاملة ضريبة القيمة المضافة',
            en: 'Fast express delivery across KSA • All prices include ZATCA VAT'
          },
          linkText: {
            ar: 'تسوق الآن',
            en: 'Shop Now'
          },
          linkUrl: '/catalogue'
        },
        pinnedCategories: [
          { categoryId: deptIndoor._id, imageUrl: deptIndoor.image },
          { categoryId: deptMagnetic._id, imageUrl: deptMagnetic.image },
          { categoryId: deptOutdoor._id, imageUrl: deptOutdoor.image },
          { categoryId: deptLinear._id, imageUrl: deptLinear.image }
        ],
        partnerBrands: [
          { brandId: brandHylumen._id, featuredInStrip: true },
          { brandId: brandPhilips._id, featuredInStrip: true },
          { brandId: brandOsram._id, featuredInStrip: true }
        ],
        showMultiWarehouseStock: false,
        // Phase 05: checkout payment method toggles + SAMPLE seller info for dev invoices only.
        // Replace with Karizma's real legal names, VAT and CR numbers in Business Settings.
        paymentSettings: { cardEnabled: true, applePayEnabled: false, payAtStoreEnabled: true },
        businessInfo: {
          legalName: { ar: 'كاريزما الشرق الأوسط (بيانات تجريبية)', en: 'Karizma Middle East (SAMPLE DATA)' },
          vatNumber: '399999999900003',
          crNumber: '1010000000',
          address: { ar: 'الرياض، المملكة العربية السعودية (عنوان تجريبي)', en: 'Riyadh, Saudi Arabia (sample address)' }
        },
        publishedAt: new Date()
      },
      { upsert: true, new: true }
    );
    console.log('  ✓ Storefront settings published with 2 hero slides and announcement bar.');
    console.log('  ✓ Sample seller VAT number 399999999900003 set for dev invoices (replace before going live).');

    // -----------------------------------------------------------------
    // 4b. Ensure Primary Active Warehouse Exists
    // -----------------------------------------------------------------
    let primaryWarehouse = await Warehouse.findOne({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 });
    if (!primaryWarehouse) {
      primaryWarehouse = await Warehouse.findOneAndUpdate(
        { code: 'jeddah1' },
        {
          code: 'jeddah1',
          name: { ar: 'جدة1', en: 'Jeddah1' },
          city: { ar: 'جدة', en: 'Jeddah' },
          isActive: true,
          sortOrder: 1
        },
        { upsert: true, new: true }
      );
    }
    const whStock = (quantity) => [
      {
        warehouseId: primaryWarehouse._id,
        code: primaryWarehouse.code,
        quantity
      }
    ];
    console.log(`  ✓ Active warehouse ready: ${primaryWarehouse.name.en} (${primaryWarehouse.code})`);

    // -----------------------------------------------------------------
    // 5. Seed Lighting Products with Optical Specs & Variants
    // -----------------------------------------------------------------
    console.log('\n💡 Seeding Lighting Fixtures with Optical Specs...');

    const productsData = [
      {
        name: {
          ar: 'سبوت لايت هايلومن عميق مضاد للتوهج Ø75mm 12W',
          en: 'Hylumen Deep Anti-Glare Downlight Ø75mm 12W'
        },
        description: {
          ar: 'سبوت لايت سقف بتصميم عميق يمنع الوهج تماماً UGR < 10. شريحة LED ألمانية عالية النقاء اللوني CRI 90+، مناسب للصالات وغرف النوم والمجالس.',
          en: 'Deep-set ceiling downlight preventing glare with UGR < 10. High color fidelity CRI 90+ German LED chip, ideal for living spaces and bedrooms.'
        },
        slug: 'hylumen-deep-anti-glare-downlight-75mm-12w',
        category: catDownlights._id,
        brand: brandHylumen._id,
        basePrice: 145,
        opticalSpecs: {
          wattage: 12,
          lumens: 1050,
          cri: '90+',
          ugr: 9,
          cutoutDiameter: 'Ø75mm',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            sku: 'HY-DL75-W-30K-24',
            finish: 'White',
            cct: '3000K',
            beamAngle: '24°',
            priceAdjustment: 0,
            warehouseStock: whStock(65)
          },
          {
            sku: 'HY-DL75-B-30K-24',
            finish: 'Black',
            cct: '3000K',
            beamAngle: '24°',
            priceAdjustment: 10,
            warehouseStock: whStock(45)
          },
          {
            sku: 'HY-DL75-W-40K-36',
            finish: 'White',
            cct: '4000K',
            beamAngle: '36°',
            priceAdjustment: 0,
            warehouseStock: whStock(75)
          }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'سبوت لايت هايلومن مخفي بدون إطار جبس Ø75mm 15W',
          en: 'Hylumen Trimless Plaster-In Deep Downlight Ø75mm 15W'
        },
        description: {
          ar: 'يتم تركيبه مسبقاً داخل الجبس للحصول على مظهر انسيابياً بدون أي إطار مرئي. مقاوم للرطوبة IP44 ويوفر راحة بصرية فائقة UGR < 8.',
          en: 'Seamless plaster-in downlight with completely hidden rim. IP44 moisture resistant with superior visual comfort UGR < 8.'
        },
        slug: 'hylumen-trimless-plaster-in-downlight-75mm-15w',
        category: catTrimless._id,
        brand: brandHylumen._id,
        basePrice: 185,
        opticalSpecs: {
          wattage: 15,
          lumens: 1350,
          cri: '95+',
          ugr: 8,
          cutoutDiameter: 'Ø75mm',
          ipRating: 'IP44'
        },
        images: [
          'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            sku: 'HY-TR75-W-30K-36',
            finish: 'White',
            cct: '3000K',
            beamAngle: '36°',
            priceAdjustment: 0,
            warehouseStock: whStock(50)
          },
          {
            sku: 'HY-TR75-W-40K-36',
            finish: 'White',
            cct: '4000K',
            beamAngle: '36°',
            priceAdjustment: 0,
            warehouseStock: whStock(30)
          }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'وحدة إضاءة مسار مغناطيسي أوسرام 48V قابلة للتوجيه 10W',
          en: 'Osram Magnetic Track 48V Directional Spot Module 10W'
        },
        description: {
          ar: 'وحدة سبوت لايت تركب بنقرة مغناطيسية على مسارات 48V، قابلة للتدوير 360 درجة والإمالة 90 درجة مع زاوية تركيز 24 درجة.',
          en: 'Magnetic 48V click-in spot module, 360° rotation and 90° tilt with 24° precision optical lens.'
        },
        slug: 'osram-magnetic-track-48v-directional-spot-10w',
        category: catMagSpots._id,
        brand: brandOsram._id,
        basePrice: 195,
        opticalSpecs: {
          wattage: 10,
          lumens: 900,
          cri: '90+',
          ugr: 12,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            sku: 'OS-MAG10-B-30K-24',
            finish: 'Black',
            cct: '3000K',
            beamAngle: '24°',
            priceAdjustment: 0,
            warehouseStock: whStock(100)
          },
          {
            sku: 'OS-MAG10-B-40K-24',
            finish: 'Black',
            cct: '4000K',
            beamAngle: '24°',
            priceAdjustment: 0,
            warehouseStock: whStock(60)
          }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'عمود إنارة حدائق فيليبس ألمنيوم مقاوم للماء IP65 18W',
          en: 'Philips Outdoor Garden Bollard IP65 18W'
        },
        description: {
          ar: 'عمود إنارة ممرات حدائق من الألمنيوم المصبوب مع دهان حراري مقاوم للشمس ورذاذ الماء والغبار IP65 وإضاءة دافئة 3000K.',
          en: 'Die-cast aluminum pathway bollard light, powder-coated against harsh climate with IP65 water protection and warm 3000K light.'
        },
        slug: 'philips-outdoor-garden-bollard-ip65-18w',
        category: catBollards._id,
        brand: brandPhilips._id,
        basePrice: 240,
        opticalSpecs: {
          wattage: 18,
          lumens: 1600,
          cri: '80+',
          ugr: 16,
          cutoutDiameter: '',
          ipRating: 'IP65'
        },
        images: [
          'https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            sku: 'PH-BOL18-D-30K-120',
            finish: 'Dark Bronze',
            cct: '3000K',
            beamAngle: '120°',
            priceAdjustment: 0,
            warehouseStock: whStock(40)
          }
        ],
        status: 'active',
        isFeatured: true
      },
      // --- Additional Magnetic Track Products ---
      {
        name: {
          ar: 'مسار مغناطيسي 48V غاطس في الجبس 2 متر',
          en: '2M Recessed Magnetic Track Rail 48V'
        },
        description: {
          ar: 'مسار مغناطيسي بدون إطار مرئي مدمج في ألواح الجبس، يوفر مظهراً انسيابياً لتوزيع وحدات الإضاءة.',
          en: 'Flangeless plaster-in aluminum track rail, 48V low voltage safety.'
        },
        slug: 'recessed-magnetic-track-rail-2m',
        category: catMagSpots._id,
        brand: brandOsram._id,
        basePrice: 320,
        opticalSpecs: {
          wattage: 0,
          lumens: 0,
          cri: '',
          ugr: 0,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'MAG-RAIL-2M-B', finish: 'Black', cct: '', beamAngle: '', priceAdjustment: 0, warehouseStock: whStock(45) }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'وحدة إضاءة خطية منتشرة للمسار المغناطيسي 30cm 12W',
          en: 'Magnetic Track Linear Diffuser 30cm 12W'
        },
        description: {
          ar: 'وحدة إنارة خطية ناشرة للضوء بتركيب مغناطيسي فوري، تمنح إضاءة عامة ناعمة وخالية من الظلال.',
          en: '12W Opal continuous ambient glow module for 48V magnetic rails.'
        },
        slug: 'magnetic-track-linear-diffuser-30cm',
        category: catMagSpots._id,
        brand: brandOsram._id,
        basePrice: 165,
        opticalSpecs: {
          wattage: 12,
          lumens: 1100,
          cri: '90+',
          ugr: 16,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'MAG-DIFF-30-30K', finish: 'Black', cct: '3000K', beamAngle: '110°', priceAdjustment: 0, warehouseStock: whStock(60) }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'سبوت شبكي مانع للتوهج 6 خلايا لمسار 48V 12W',
          en: 'Magnetic Dark-Light Grille Spot 6-Cell 12W'
        },
        description: {
          ar: 'عدسات خلايا سوداء مانعة للتوهج UGR < 8، تمنح تركيزاً دقيقاً على الطاولات واللوحات الجدارية.',
          en: 'Ultra-low glare UGR < 8 black baffle 6-cell spotlight for 48V magnetic tracks.'
        },
        slug: 'magnetic-dark-light-grille-spot-6cell',
        category: catMagSpots._id,
        brand: brandOsram._id,
        basePrice: 240,
        opticalSpecs: {
          wattage: 12,
          lumens: 1050,
          cri: '95+',
          ugr: 7,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'MAG-GRL6-B-30K', finish: 'Black', cct: '3000K', beamAngle: '36°', priceAdjustment: 0, warehouseStock: whStock(50) }
        ],
        status: 'active',
        isFeatured: true
      },

      // --- Additional Downlights ---
      {
        name: {
          ar: 'سبوت لايت هايلومن مع خلية عسلية مانعة للتوهج 10W',
          en: 'Honeycomb Anti-Glare Spotlight 10W'
        },
        description: {
          ar: 'مزود بفلتر قرص العسل (Honeycomb Louvre) لتشتيت الوهج وزاوية تركيز 15 درجة.',
          en: 'Integrated louvre with deep-set optics and 15° beam angle, UGR < 10.'
        },
        slug: 'honeycomb-anti-glare-spotlight-10w',
        category: catDownlights._id,
        brand: brandHylumen._id,
        basePrice: 160,
        opticalSpecs: {
          wattage: 10,
          lumens: 850,
          cri: '95+',
          ugr: 8,
          cutoutDiameter: 'Ø75mm',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'HY-HC10-W-30K', finish: 'White', cct: '3000K', beamAngle: '15°', priceAdjustment: 0, warehouseStock: whStock(60) }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'سبوت لايت مقاوم للرطوبة IP54 لدورات المياه 12W',
          en: 'IP54 Moisture-Proof Downlight 12W'
        },
        description: {
          ar: 'حماية معتمدة ضد الرطوبة ورذاذ الماء IP54 مناسب للمطابخ ودورات المياه بمظهر عصري.',
          en: 'Sealed IP54 moisture-proof downlight for modern bathrooms and kitchens.'
        },
        slug: 'ip54-moisture-proof-downlight-12w',
        category: catDownlights._id,
        brand: brandHylumen._id,
        basePrice: 180,
        opticalSpecs: {
          wattage: 12,
          lumens: 1100,
          cri: '90+',
          ugr: 12,
          cutoutDiameter: 'Ø75mm',
          ipRating: 'IP54'
        },
        images: [
          'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'HY-IP54-W-40K', finish: 'White', cct: '4000K', beamAngle: '36°', priceAdjustment: 0, warehouseStock: whStock(75) }
        ],
        status: 'active',
        isFeatured: true
      },

      // --- LED Profiles & Strips ---
      {
        name: {
          ar: 'شريط LED فائق النعومة 24V COB بطول 5 متر 2700K',
          en: '24V COB LED Strip 2700K 5M'
        },
        description: {
          ar: '480 دايود في المتر الواحد بإضاءة مستمرة بدون أي نقاط أو تقطيع، مثالي للجبس والإنارة المخفية.',
          en: '480 LEDs/meter dot-free continuous warm glow output for modern linear lighting.'
        },
        slug: 'cob-led-strip-24v-2700k-5m',
        category: deptLinear._id,
        brand: brandOsram._id,
        basePrice: 95,
        opticalSpecs: {
          wattage: 12,
          lumens: 1200,
          cri: '90+',
          ugr: 0,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'COB-24V-27K', finish: 'White', cct: '2700K', beamAngle: '140°', priceAdjustment: 0, warehouseStock: whStock(90) }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'بروفايل ألمنيوم غاطس للجبس بدون حواف 2 متر',
          en: 'Plaster-In Trimless Aluminum Profile 2M'
        },
        description: {
          ar: 'قناة ألمنيوم مع غطاء أوبال مشتت للضوء يتم دمجها مع الجبس لبناء خطوط ضوء مخفية.',
          en: 'Drywall seamless recessed plaster-in aluminum channel with opal diffuser.'
        },
        slug: 'plaster-in-trimless-profile-2m',
        category: deptLinear._id,
        brand: brandHylumen._id,
        basePrice: 115,
        opticalSpecs: {
          wattage: 0,
          lumens: 0,
          cri: '',
          ugr: 0,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'PRF-PLAS-2M', finish: 'Anodized Silver', cct: '', beamAngle: '', priceAdjustment: 0, warehouseStock: whStock(70) }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'محول ترانس 24V ذكي DALI-2 لشرائط LED بقدرة 100W',
          en: 'DALI-2 Constant Voltage Driver 24V 100W'
        },
        description: {
          ar: 'محول إلكتروني معتمد لتعتيم ناعم 0.1% بدون أي وميض أو صوت، متوافق مع كافة أنظمة التحكم.',
          en: '0.1% flicker-free smooth dimming certified DALI-2 constant voltage driver.'
        },
        slug: 'dali2-constant-voltage-driver-24v',
        category: deptLinear._id,
        brand: brandOsram._id,
        basePrice: 265,
        opticalSpecs: {
          wattage: 100,
          lumens: 0,
          cri: '',
          ugr: 0,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'DRV-DALI-100W', finish: 'White', cct: '', beamAngle: '', priceAdjustment: 0, warehouseStock: whStock(45) }
        ],
        status: 'active',
        isFeatured: true
      },

      // --- Switches & Sockets ---
      {
        name: {
          ar: 'مخفت إضاءة دوار نحاسي محبب ذهبي شامبانيا',
          en: 'Knurled Rotary Dimmer Champagne Gold'
        },
        description: {
          ar: 'لوحة تحكم معدنية صلبة مع مقبض دوار محبب لملمس عملي وتحكم دقيق في شدة الإضاءة.',
          en: 'Solid machined brass plate with precision knurled rotary knob for modern home interiors.'
        },
        slug: 'knurled-rotary-dimmer-champagne-gold',
        category: deptSwitches._id,
        brand: brandHylumen._id,
        basePrice: 185,
        opticalSpecs: {
          wattage: 0,
          lumens: 0,
          cri: '',
          ugr: 0,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'SW-ROT-GOLD', finish: 'Champagne Gold', cct: '', beamAngle: '', priceAdjustment: 0, warehouseStock: whStock(60) }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'مفتاح إضاءة خطي ثنائي أسود مطفي ألمنيوم صلب',
          en: '2-Gang Rocker Switch Matte Black'
        },
        description: {
          ar: 'تصميم مسطح بدون حواف من الألمنيوم المؤكسد الأسود مع نقرة ميكانيكية فائقة النعومة.',
          en: 'Anodized solid aluminum rocker plate with quiet micro-travel soft click mechanism.'
        },
        slug: '2gang-rocker-switch-matte-black',
        category: deptSwitches._id,
        brand: brandHylumen._id,
        basePrice: 135,
        opticalSpecs: {
          wattage: 0,
          lumens: 0,
          cri: '',
          ugr: 0,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'SW-2G-BLK', finish: 'Matte Black', cct: '', beamAngle: '', priceAdjustment: 0, warehouseStock: whStock(85) }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'فيش جداري متعدد مع منفذي شحن سريع USB-C 45W',
          en: 'Frameless Multi-Standard Power Socket Dual USB-C'
        },
        description: {
          ar: 'مقبس كهربائي بدون إطار مدمج بشاحن سريع فائق القوة 45W يدعم أجهزة اللابتوب والهواتف الذكية.',
          en: 'Frameless wall outlet with built-in dual 45W USB-C Fast Power Delivery ports.'
        },
        slug: 'frameless-power-socket-dual-usbc',
        category: deptSwitches._id,
        brand: brandHylumen._id,
        basePrice: 120,
        opticalSpecs: {
          wattage: 0,
          lumens: 0,
          cri: '',
          ugr: 0,
          cutoutDiameter: '',
          ipRating: 'IP20'
        },
        images: [
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'SKT-USBC-WHT', finish: 'Soft White', cct: '', beamAngle: '', priceAdjustment: 0, warehouseStock: whStock(95) }
        ],
        status: 'active',
        isFeatured: true
      },

      // --- Additional Outdoor ---
      {
        name: {
          ar: 'كشاف إضاءة واجهات خارجية مقاوم للماء IP65 15W',
          en: 'IP65 Exterior Wall Washer Facade Light 15W'
        },
        description: {
          ar: 'إنارة عمودية متجانسة لجدران الواجهات والمنازل مع حماية قصوى ضد درجات الحرارة والرطوبة والأمطار.',
          en: 'Uniform vertical facade illumination with IP65 weatherproofing for exterior walls and gardens.'
        },
        slug: 'ip65-exterior-wall-washer-facade-light',
        category: catBollards._id,
        brand: brandPhilips._id,
        basePrice: 190,
        opticalSpecs: {
          wattage: 15,
          lumens: 1400,
          cri: '85+',
          ugr: 14,
          cutoutDiameter: '',
          ipRating: 'IP65'
        },
        images: [
          'https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'WW-EXT-15W-30K', finish: 'Dark Bronze', cct: '3000K', beamAngle: '45°', priceAdjustment: 0, warehouseStock: whStock(55) }
        ],
        status: 'active',
        isFeatured: true
      },
      {
        name: {
          ar: 'سبوت حدائق وممرات غرس في التربة IP65 8W',
          en: 'Garden Pathway Spike Spot IP65 8W'
        },
        description: {
          ar: 'سبوت أرضي يغرس في التراب لإضاءة الأشجار والورود وتزيين الممرات الخارجية برأس متحرك 360 درجة.',
          en: 'Garden ground spike spotlight with 360° directional aiming for landscape and foliage lighting.'
        },
        slug: 'garden-pathway-spike-spot-ip65',
        category: catBollards._id,
        brand: brandPhilips._id,
        basePrice: 125,
        opticalSpecs: {
          wattage: 8,
          lumens: 700,
          cri: '80+',
          ugr: 12,
          cutoutDiameter: '',
          ipRating: 'IP65'
        },
        images: [
          'https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          { sku: 'SPK-GRD-8W-30K', finish: 'Matte Black', cct: '3000K', beamAngle: '24°', priceAdjustment: 0, warehouseStock: whStock(65) }
        ],
        status: 'active',
        isFeatured: true
      }
    ];

    for (const p of productsData) {
      const firstImage =
        p.image || p.thumbnail || (Array.isArray(p.images) ? p.images[0] : '') || '';
      const gallery =
        Array.isArray(p.gallery) && p.gallery.length > 0
          ? p.gallery
          : Array.isArray(p.images)
            ? p.images
            : firstImage
              ? [firstImage]
              : [];

      const existing = await Product.findOne({ slug: p.slug });
      const doc = existing || new Product();
      doc.set({
        ...p,
        image: firstImage,
        thumbnail: p.thumbnail || firstImage,
        gallery,
        price: p.price !== undefined ? p.price : p.basePrice || 0,
      });
      await doc.save();
      console.log(`  ✓ Product seeded: ${p.name.ar} (${p.slug})`);
    }

    await ensureDefaultAttributes();
    await syncCatalogDerivedData();
    console.log('  ✓ Attributes, category spec templates, ancestors & normalized specs synced.');

    console.log('\n======================================================');
    console.log('🎉 Database seeding completed successfully!');
    console.log('======================================================');
    console.log('Staff Credentials:');
    console.log('  👑 Admin:    admin@karizma.sa / Admin@123456');
    console.log('  👨‍💼 Employee: staff@karizma.sa / Staff@123456');
    console.log('======================================================\n');
  } catch (err) {
    console.error('❌ Error seeding database:', err);
    throw err;
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB.');
  }
}

seedDatabase()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
