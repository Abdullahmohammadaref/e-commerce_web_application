/**
 * @file catalog.ts
 * @description TypeScript definitions and interfaces for the Karizma catalog engine,
 * covering 2-tier taxonomy, product matrix variants, optical specs, and dynamic storefront CMS.
 */

export interface BilingualText {
  ar: string;
  en: string;
}

export type CategoryTier = 'category' | 'subcategory';

export type AttributeValueType = 'enum' | 'multi_enum' | 'number' | 'boolean';
export type AttributeFilterWidget = 'checkbox' | 'swatch' | 'range' | 'toggle';
export type CatalogSortOption = 'featured' | 'newest' | 'price_asc' | 'price_desc';

export interface IAttributeOption {
  value: string;
  label: BilingualText;
  colorHex?: string;
  order: number;
}

export interface IAttributeDefinition {
  _id?: string;
  code: string;
  label: BilingualText;
  type: AttributeValueType;
  unit?: BilingualText;
  options: IAttributeOption[];
  filterConfig: {
    enabled: boolean;
    widget: AttributeFilterWidget;
    showCollapsed: boolean;
    sortOrder: number;
  };
  variantAxis: boolean;
}

export interface ICategorySpecTemplateItem {
  attributeCode: string;
  required?: boolean;
  filterOrder: number;
}

export interface ICategory {
  _id: string;
  name: BilingualText;
  description?: BilingualText;
  slug: string;
  tier: CategoryTier;
  parentCategory?: string | ICategory | null;
  ancestors?: string[];
  specTemplate?: ICategorySpecTemplateItem[];
  excludedAttributes?: string[];
  image?: string;
  displayOrder: number;
  isFeatured: boolean;
  children?: ICategory[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IWarehouse {
  _id: string;
  code: string;
  name: BilingualText;
  city: BilingualText;
  shortCode?: string;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  workingNotes?: BilingualText;
  location?: { lat: number; lng: number } | null;
  otoPickupLocationCode?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IVariantWarehouseStock {
  warehouseId: string;
  code?: string;
  quantity: number;
}

export interface IBrand {
  _id: string;
  name: BilingualText;
  description?: BilingualText;
  slug: string;
  logoUrl?: string;
  countryOfOrigin?: string;
  isPartner: boolean;
  isFeatured: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IOpticalSpecs {
  wattage?: number;
  lumens?: number;
  cri?: string;
  ugr?: number;
  cutoutDiameter?: string;
  ipRating?: string;
}

export interface IProductSpecEntry {
  k: string;
  v: string | number | boolean | string[];
}

export interface IProductVariant {
  sku: string;
  finish: string;
  cct: string;
  beamAngle: string;
  variantSpecs?: IProductSpecEntry[];
  priceAdjustment: number;
  warehouseStock?: IVariantWarehouseStock[];
  image?: string;
}

export interface IProduct {
  _id: string;
  name: BilingualText;
  description?: BilingualText;
  slug: string;
  category: string | ICategory;
  categoryAncestors?: string[];
  brand: string | IBrand;
  basePrice: number;
  effectiveMinPrice?: number;
  image?: string;
  thumbnail?: string;
  hoverImage?: string;
  enableHoverImage?: boolean;
  gallery?: string[];
  specSheetPdfUrl?: string;
  opticalSpecs: IOpticalSpecs;
  specs?: IProductSpecEntry[];
  variants: IProductVariant[];
  stock: number;
  isFeatured: boolean;
  featuredRank?: number;
  status: 'active' | 'draft' | 'archived';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IHeroSlide {
  id: string;
  title: BilingualText;
  subtitle: BilingualText;
  ctaLabel: BilingualText;
  ctaUrl: string;
  imageUrl: string;
  active: boolean;
}

export interface IAnnouncementBar {
  enabled: boolean;
  message: BilingualText;
  linkText?: BilingualText;
  linkUrl?: string;
}

export interface IPromoBar {
  enabled: boolean;
  badgeLabel: BilingualText;
  message: BilingualText;
  ctaLabel?: BilingualText;
  ctaUrl?: string;
}

export interface IPinnedCategory {
  categoryId: string;
  customLabel?: BilingualText;
  imageUrl?: string;
}

export interface IPartnerBrandSetting {
  brandId: string;
  featuredInStrip: boolean;
}

export interface ICategoryShelf {
  id: string;
  categorySlug: string;
  title: BilingualText;
  subtitle?: BilingualText;
  bannerImg: string;
  categoryLink: string;
  active: boolean;
  displayOrder: number;
}

export interface IShippingSettings {
  freeShippingEnabled: boolean;
  freeShippingThreshold: number;
  flatShippingFee: number;
}

export interface ITaxSettings {
  taxRatePercent: number;
  priceIncludesVat: boolean;
}

export interface IPaymentSettingsConfig {
  cardEnabled: boolean;
  applePayEnabled: boolean;
  stcPayEnabled: boolean;
  payAtStoreEnabled: boolean;
  maintenance: {
    enabled: boolean;
    message: BilingualText;
  };
  returnWindowDays: number;
}

export interface IBusinessInfoConfig {
  legalName: BilingualText;
  vatNumber: string;
  crNumber: string;
}

export interface ISupportContactConfig {
  phone: string;
  whatsapp: string;
  email: string;
  workingHours: BilingualText;
}

export interface IStorefrontSettingsPayload {
  heroSlides: IHeroSlide[];
  announcementBar: IAnnouncementBar;
  promoBar?: IPromoBar;
  pinnedCategories: IPinnedCategory[];
  partnerBrands: IPartnerBrandSetting[];
  categoryShelves?: ICategoryShelf[];
  showMultiWarehouseStock: boolean;
  shippingSettings?: IShippingSettings;
  taxSettings?: ITaxSettings;
  paymentSettings?: IPaymentSettingsConfig;
  businessInfo?: IBusinessInfoConfig;
  supportContact?: ISupportContactConfig;
  staffAlertEmail?: string;
}

export interface IStorefrontSettings extends IStorefrontSettingsPayload {
  _id?: string;
  draft?: Partial<IStorefrontSettingsPayload>;
  publishedAt?: Date;
  updatedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IProductFilterQuery {
  category?: string;
  brand?: string;
  cct?: string | string[];
  ugr?: number | string;
  beamAngle?: string | string[];
  cutout?: string | string[];
  finish?: string | string[];
  minPrice?: number | string;
  maxPrice?: number | string;
  search?: string;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'cri_desc' | 'ugr_asc';
  page?: number | string;
  limit?: number | string;
}
