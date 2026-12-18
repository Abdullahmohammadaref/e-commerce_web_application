/**
 * @file storefront_settings.model.js
 * @description Mongoose model for dynamic storefront settings, hero carousel slides,
 * announcement bar, pinned categories, partner brand strip, multi-warehouse stock toggle,
 * and isolated Draft/Publish workflow.
 */

import mongoose from 'mongoose';

const bilingualSchema = new mongoose.Schema(
  {
    ar: { type: String, default: '', trim: true },
    en: { type: String, default: '', trim: true }
  },
  { _id: false }
);

const heroSlideSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: bilingualSchema, required: true },
    subtitle: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
    ctaLabel: { type: bilingualSchema, default: () => ({ ar: 'تسوق الآن', en: 'Shop Now' }) },
    ctaUrl: { type: String, default: '/catalogue' },
    imageUrl: { type: String, required: true },
    active: { type: Boolean, default: true }
  },
  { _id: false }
);

const announcementBarSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    message: {
      type: bilingualSchema,
      default: () => ({
        ar: 'توصيل سريع لجميع مناطق المملكة للطلبات المؤهلة',
        en: 'Express KSA Delivery on Qualifying Orders'
      })
    },
    linkText: {
      type: bilingualSchema,
      default: () => ({ ar: 'تسوق التشكيلة', en: 'Explore Collection' })
    },
    linkUrl: { type: String, default: '/catalogue' }
  },
  { _id: false }
);

export const defaultPromoBar = {
  enabled: true,
  badgeLabel: {
    ar: 'عروض حصرية:',
    en: 'SPECIAL OFFER:'
  },
  message: {
    ar: 'خصم يصل إلى ٣٠٪ على باقات إنارة المنازل — لفترة محدودة',
    en: 'Up to 30% off home lighting packages — Limited time'
  },
  ctaLabel: {
    ar: 'تسوق الآن',
    en: 'Shop Now'
  },
  ctaUrl: '/catalogue'
};

const promoBarSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    badgeLabel: {
      type: bilingualSchema,
      default: () => ({ ...defaultPromoBar.badgeLabel })
    },
    message: {
      type: bilingualSchema,
      default: () => ({ ...defaultPromoBar.message })
    },
    ctaLabel: {
      type: bilingualSchema,
      default: () => ({ ...defaultPromoBar.ctaLabel })
    },
    ctaUrl: { type: String, default: '/catalogue' }
  },
  { _id: false }
);

const pinnedCategorySchema = new mongoose.Schema(
  {
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    customLabel: { type: bilingualSchema, default: null },
    imageUrl: { type: String, default: '' }
  },
  { _id: false }
);

const partnerBrandSchema = new mongoose.Schema(
  {
    brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
    featuredInStrip: { type: Boolean, default: true }
  },
  { _id: false }
);

const categoryShelfSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    categorySlug: { type: String, default: '' },
    title: { type: bilingualSchema, required: true },
    subtitle: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
    bannerImg: { type: String, required: true },
    categoryLink: { type: String, default: '/catalogue' },
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 }
  },
  { _id: false }
);

export const defaultCategoryShelves = [
  {
    id: 'shelf-magnetic-tracks',
    categorySlug: 'magnetic-tracks',
    title: {
      ar: 'أنظمة المسارات المغناطيسية 48V',
      en: 'Magnetic Track Systems'
    },
    subtitle: {
      ar: 'مسارات مغناطيسية 48V بجهد منخفض مع وحدات سبوت لايت وإنارة خطية سهلة التركيب والتوجيه.',
      en: 'Modular 48V low-voltage rails with tool-free magnetic click-in spots, linear diffusers, and pendant lights.'
    },
    bannerImg: 'https://lh3.googleusercontent.com/aida/AEtjO1XQjtoVVb8B13WCY5VJVysTtnmTuQOB9Vbh4DsuIIB5wKQVw9SkYw4OnO1BccMrmr9iR5p0E4wxCcBGnZU9e2ZzbQahcNumm6hQXdEOqusNeBs_mVDUAeG1lddmocFLKljTO1C5KBgoNY78ZJJoMFkcxKlmpUAumDZ0viJVBXZVuY1LuBpnsvA74SrM7TmnTinETjhvmlh9HVnbCTJpMnqf2v8Nk-cO6YlBgh0GNxZZ9sw-xAz3mse7Z7Q',
    categoryLink: '/catalogue?category=magnetic-tracks-48v',
    active: true,
    displayOrder: 0
  },
  {
    id: 'shelf-downlights',
    categorySlug: 'downlights',
    title: {
      ar: 'سبوت لايت غاطس مانع للتوهج',
      en: 'Deep Cut-Off Downlights'
    },
    subtitle: {
      ar: 'وحدات إنارة غاطسة مع عدسات مضادة للتوهج UGR < 10 لراحة بصرية فائقة وتركيز الضوء على المساحات.',
      en: 'Anti-glare downlights with clean optical cut-offs (UGR < 10) for everyday visual comfort.'
    },
    bannerImg: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAqYOyr1xDFhhQUYQDZ2iSp8qncSer-bXhTKudmd9Plcj_wAXUmDYEv__1G74DUM1HgM-hrUsEeOXafZZjR3peCh6_OJrDurjqAkTZd0twD6_MlrbYrQqyq8KIsFEGBYbrXcPqNKG8SCOLND4JpXoTaaQ2nSDOkLQHPxi8cVkNLf9CFT84gp_Xv03TY2Pc7ciAkTwMzVl5anpT04UC9INcyaTLOzdQPHdJphdvboWASOrL7wI2YQwNX_qnD3EIXYUyMOch-lGUqJiHsEQ',
    categoryLink: '/catalogue?category=indoor-lighting',
    active: true,
    displayOrder: 1
  },
  {
    id: 'shelf-led-profiles',
    categorySlug: 'led-profiles',
    title: {
      ar: 'بروفايلات وشرائط LED',
      en: 'LED Profiles & Strips'
    },
    subtitle: {
      ar: 'شرائط COB متصلة بدون نقاط وبروفايلات ألمنيوم غاطسة للإضاءة المخفية في الأسقف والجبس.',
      en: 'Dot-free continuous COB LED strips and recessed drywall aluminum channels for modern cove ambiance.'
    },
    bannerImg: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDaGTT5dFJDoY3flv9tyrbQtDXU5p8RxBf1auXFyNfgx_frcaW11I9na5Af89Waxkn91KRNwoKeKEJcjvlZ-WJvV5bB3MWLXH-tkakiQ4E6xMf5TxktJALASpVO-Eu__hKis2yrmLn3fD1qQCvL0OWZRCvsy2fcC932Dlh8s6U76b61yYu7KfoVZkl7x9gCSgcVLldjlpmatpOJi_R9mrvxEhEHZa3ggFEj502ezuAOPho9K-pH1ZUdjDkBcyWVLcis8PmqzYcfQHIp4g',
    categoryLink: '/catalogue?category=linear-profiles-led',
    active: true,
    displayOrder: 2
  },
  {
    id: 'shelf-switches',
    categorySlug: 'switches-sockets',
    title: {
      ar: 'مفاتيح وأفياش كهربائية',
      en: 'Switches & Sockets'
    },
    subtitle: {
      ar: 'مفاتيح إضاءة بملمس معدني أنيق ومخفتات إضاءة وأفياش جدارية عصرية مع منافذ شحن سريعة.',
      en: 'Precision-machined metal rocker plates, rotary dimmers, and fast-charging USB outlets for modern interiors.'
    },
    bannerImg: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBxaW95noRDxdXXPDJLUdM80XkcHaJ1ouq3PfaDbXHT00uRASPL_hM2Si5f2tY97j4X51PlCE3jrm9KUA8tuHRXjKj2Rezk-3TfrlAKwF3Mo29wEfcdEOAxRLRACvDPMGM9UyI4S_7mNxW0Xg18KiBs8Qek4ttfQSmAyGfKNtzm7w3AXg1WzxTEVa6w8iqy2pvcRR-Ic0uE8ykNKtQJmk0qn5sDTvMKwaN4mCMmciS6f9DSCpMfF2GWb0mH37TtaeasZppYCFBsrE99NQ',
    categoryLink: '/catalogue?category=switches',
    active: true,
    displayOrder: 3
  },
  {
    id: 'shelf-outdoor',
    categorySlug: 'outdoor-lighting',
    title: {
      ar: 'إنارة خارجية وحدائق',
      en: 'Outdoor Lighting'
    },
    subtitle: {
      ar: 'وحدات إنارة خارجية مقاومة للعوامل الجوية IP65/IP67 وأعمدة حدائق وكشافات واجهات لمناخ المملكة.',
      en: 'Weatherproof IP65/IP67 outdoor projectors, pathway bollards, and step lights built for the Saudi climate.'
    },
    bannerImg: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDteVe6b7eItQydFR5dBOEFeK5Zbxe2KZqB4j1UjDtiQ7wDRlJPs26Wgq4FHS-s-_CSxWOpngTZFQVqILQe5Qp1PzsUmy4dkDrrJ5jbiGwdLRBPi2gYfrkVXGTJTSGga8_psYM2qHwZj9l3QtLOVx8LkrmpoF7GTWa0C9Xo_682itCjM_YiOuTnjZyRis1VFVt4c9GQyRhSiPdcQXKkgBb6xkcTY_6CjlnpOtUPx6nhQyVrDQieW2YLicnLiBvVtwj_ow',
    categoryLink: '/catalogue?category=outdoor-lighting',
    active: true,
    displayOrder: 4
  }
];

export const defaultShippingSettings = {
  freeShippingEnabled: true,
  freeShippingThreshold: 500,
  flatShippingFee: 25
};

export const defaultTaxSettings = {
  taxRatePercent: 15,
  priceIncludesVat: true
};

export const defaultPaymentSettings = {
  cardEnabled: true,
  applePayEnabled: false,
  stcPayEnabled: false,
  payAtStoreEnabled: true,
  maintenance: {
    enabled: false,
    message: { ar: '', en: '' }
  },
  returnWindowDays: 15
};

export const defaultBusinessInfo = {
  legalName: { ar: '', en: '' },
  vatNumber: '',
  crNumber: '',
  nationalAddressShortCode: '',
  addressLine: { ar: '', en: '' }
};

export const defaultSupportContact = {
  phone: '',
  whatsapp: '',
  email: '',
  workingHours: { ar: '', en: '' }
};

const shippingSettingsSchema = new mongoose.Schema(
  {
    freeShippingEnabled: { type: Boolean, default: true },
    freeShippingThreshold: { type: Number, default: 500, min: 0 },
    flatShippingFee: { type: Number, default: 25, min: 0 }
  },
  { _id: false }
);

const taxSettingsSchema = new mongoose.Schema(
  {
    taxRatePercent: { type: Number, default: 15, min: 0, max: 100 },
    priceIncludesVat: { type: Boolean, default: true }
  },
  { _id: false }
);

const paymentSettingsSchema = new mongoose.Schema(
  {
    cardEnabled: { type: Boolean, default: true },
    applePayEnabled: { type: Boolean, default: false },
    stcPayEnabled: { type: Boolean, default: false },
    payAtStoreEnabled: { type: Boolean, default: true },
    maintenance: {
      enabled: { type: Boolean, default: false },
      message: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) }
    },
    returnWindowDays: { type: Number, default: 15, min: 1, max: 365 }
  },
  { _id: false }
);

const businessInfoSchema = new mongoose.Schema(
  {
    legalName: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) },
    vatNumber: { type: String, default: '', trim: true },
    crNumber: { type: String, default: '', trim: true },
    nationalAddressShortCode: { type: String, default: '', trim: true, uppercase: true },
    addressLine: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) }
  },
  { _id: false }
);

const supportContactSchema = new mongoose.Schema(
  {
    phone: { type: String, default: '', trim: true },
    whatsapp: { type: String, default: '', trim: true },
    email: { type: String, default: '', trim: true, lowercase: true },
    workingHours: { type: bilingualSchema, default: () => ({ ar: '', en: '' }) }
  },
  { _id: false }
);

const storefrontConfigSchema = new mongoose.Schema(
  {
    heroSlides: { type: [heroSlideSchema], default: [] },
    announcementBar: { type: announcementBarSchema, default: () => ({}) },
    promoBar: { type: promoBarSchema, default: () => ({}) },
    pinnedCategories: { type: [pinnedCategorySchema], default: [] },
    partnerBrands: { type: [partnerBrandSchema], default: [] },
    categoryShelves: { type: [categoryShelfSchema], default: () => defaultCategoryShelves },
    showMultiWarehouseStock: { type: Boolean, default: false },
    shippingSettings: { type: shippingSettingsSchema, default: () => ({ ...defaultShippingSettings }) },
    taxSettings: { type: taxSettingsSchema, default: () => ({ ...defaultTaxSettings }) },
    paymentSettings: { type: paymentSettingsSchema, default: () => ({ ...defaultPaymentSettings }) },
    businessInfo: { type: businessInfoSchema, default: () => ({ ...defaultBusinessInfo }) },
    supportContact: { type: supportContactSchema, default: () => ({ ...defaultSupportContact }) },
    staffAlertEmail: { type: String, default: '', trim: true, lowercase: true }
  },
  { _id: false }
);

const storefrontSettingsSchema = new mongoose.Schema(
  {
    heroSlides: { type: [heroSlideSchema], default: [] },
    announcementBar: { type: announcementBarSchema, default: () => ({}) },
    promoBar: { type: promoBarSchema, default: () => ({}) },
    pinnedCategories: { type: [pinnedCategorySchema], default: [] },
    partnerBrands: { type: [partnerBrandSchema], default: [] },
    categoryShelves: { type: [categoryShelfSchema], default: () => defaultCategoryShelves },
    showMultiWarehouseStock: { type: Boolean, default: false },
    shippingSettings: { type: shippingSettingsSchema, default: () => ({ ...defaultShippingSettings }) },
    taxSettings: { type: taxSettingsSchema, default: () => ({ ...defaultTaxSettings }) },
    paymentSettings: { type: paymentSettingsSchema, default: () => ({ ...defaultPaymentSettings }) },
    businessInfo: { type: businessInfoSchema, default: () => ({ ...defaultBusinessInfo }) },
    supportContact: { type: supportContactSchema, default: () => ({ ...defaultSupportContact }) },
    staffAlertEmail: { type: String, default: '', trim: true, lowercase: true },

    // Isolated Draft configuration for previewing changes prior to public publish
    draft: {
      type: storefrontConfigSchema,
      default: null
    },

    publishedAt: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  {
    timestamps: true
  }
);

/**
 * Returns the singleton storefront settings document, creating default seed data if nonexistent.
 */
storefrontSettingsSchema.statics.getOrCreateSingleton = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({
      heroSlides: [
        {
          id: 'slide-1',
          title: {
            ar: 'إضاءة عصرية لكل منزل',
            en: 'Modern Lighting for Every Space'
          },
          subtitle: {
            ar: 'تشكيلة واسعة من وحدات الإنارة والسبوت لايت بأحدث المواصفات الهندسية وأعلى درجات الراحة البصرية',
            en: 'Wide selection of lighting products and anti-glare downlights with high CRI and low glare'
          },
          ctaLabel: {
            ar: 'استكشف التشكيلة',
            en: 'Explore Collection'
          },
          ctaUrl: '/catalogue',
          imageUrl: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1600&q=80',
          active: true
        }
      ],
      announcementBar: {
        enabled: true,
        message: {
          ar: 'توصيل سريع لجميع مناطق المملكة للطلبات المؤهلة',
          en: 'Express KSA Delivery on Qualifying Orders'
        },
        linkText: {
          ar: 'تسوق التشكيلة',
          en: 'Explore Collection'
        },
        linkUrl: '/catalogue'
      },
      promoBar: defaultPromoBar,
      pinnedCategories: [],
      partnerBrands: [],
      categoryShelves: defaultCategoryShelves,
      showMultiWarehouseStock: false,
      shippingSettings: { ...defaultShippingSettings },
      taxSettings: { ...defaultTaxSettings },
      paymentSettings: {
        ...defaultPaymentSettings,
        maintenance: { enabled: false, message: { ar: '', en: '' } }
      },
      businessInfo: {
        legalName: { ar: '', en: '' },
        vatNumber: '',
        crNumber: ''
      },
      supportContact: {
        phone: '',
        whatsapp: '',
        email: '',
        workingHours: { ar: '', en: '' }
      },
      staffAlertEmail: ''
    });
  } else if (!settings.categoryShelves || settings.categoryShelves.length === 0) {
    settings.categoryShelves = defaultCategoryShelves;
    await settings.save();
  }
  return settings;
};

const StorefrontSettings =
  mongoose.models.StorefrontSettings || mongoose.model('StorefrontSettings', storefrontSettingsSchema);

export default StorefrontSettings;
