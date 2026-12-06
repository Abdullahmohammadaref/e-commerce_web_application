/**
 * @file catalog.ts
 * @description Frontend TypeScript contracts for products, optical filters, 2-tier taxonomy,
 * variants, and dynamic storefront settings.
 */

export interface BilingualText {
  ar: string
  en: string
}

export type CategoryTier = 'category' | 'subcategory'

export type AttributeValueType = 'enum' | 'multi_enum' | 'number' | 'boolean'
export type AttributeFilterWidget = 'checkbox' | 'swatch' | 'range' | 'toggle'
export type CatalogSortOption = 'featured' | 'newest' | 'price_asc' | 'price_desc'

export interface AttributeOption {
  value: string
  label: BilingualText
  colorHex?: string
  order: number
}

export interface AttributeDefinition {
  _id?: string
  code: string
  label: BilingualText
  type: AttributeValueType
  unit?: BilingualText
  options: AttributeOption[]
  filterConfig: {
    enabled: boolean
    widget: AttributeFilterWidget
    showCollapsed: boolean
    sortOrder: number
  }
  variantAxis: boolean
}

export interface CategorySpecTemplateItem {
  attributeCode: string
  required?: boolean
  filterOrder: number
}

export interface ProductSpecEntry {
  k: string
  v: string | number | boolean | string[]
}

export interface VariantWarehouseStock {
  warehouseId: string
  code?: string
  quantity: number
}

export interface Warehouse {
  _id: string
  code: string
  name: BilingualText
  city: BilingualText
  shortCode?: string
  district?: string
  street?: string
  buildingNumber?: string
  postCode?: string
  additionalNumber?: string
  workingNotes?: BilingualText
  location?: { lat: number; lng: number } | null
  otoPickupLocationCode?: string
  isActive: boolean
  sortOrder: number
}

export interface Category {
  _id: string
  name: BilingualText
  description?: BilingualText
  slug: string
  tier: CategoryTier
  parentCategory?: string | Category | null
  ancestors?: string[]
  specTemplate?: CategorySpecTemplateItem[]
  excludedAttributes?: string[]
  image?: string
  displayOrder: number
  isFeatured: boolean
  children?: Category[]
}

export interface Brand {
  _id: string
  name: BilingualText
  description?: BilingualText
  slug: string
  logoUrl?: string
  image?: string
  countryOfOrigin?: string
  isPartner: boolean
  isFeatured: boolean
}

export interface OpticalSpecs {
  wattage?: number
  lumens?: number
  cri?: string
  ugr?: number
  cutoutDiameter?: string
  ipRating?: string
}

export interface ProductVariant {
  sku: string
  finish: string
  cct: string
  beamAngle: string
  variantSpecs?: ProductSpecEntry[]
  priceAdjustment: number
  warehouseStock?: VariantWarehouseStock[]
  image?: string
}

export type Variant = ProductVariant

export interface Product {
  _id: string
  name: BilingualText
  description?: BilingualText
  slug: string
  category: Category | string
  categoryAncestors?: string[]
  brand: Brand | string
  basePrice: number
  effectiveMinPrice?: number
  price?: number
  image?: string
  thumbnail?: string
  hoverImage?: string
  enableHoverImage?: boolean
  gallery?: string[]
  specSheetPdfUrl?: string
  opticalSpecs: OpticalSpecs
  specs?: ProductSpecEntry[]
  variants: ProductVariant[]
  stock: number
  isFeatured: boolean
  featuredRank?: number
  status: 'active' | 'draft' | 'archived'
}

export interface HeroSlide {
  id: string
  title: BilingualText
  subtitle: BilingualText
  ctaLabel: BilingualText
  ctaUrl: string
  imageUrl: string
  active: boolean
}

export interface AnnouncementBar {
  enabled: boolean
  message: BilingualText
  linkText?: BilingualText
  linkUrl?: string
}

export interface PromoBar {
  enabled: boolean
  badgeLabel: BilingualText
  message: BilingualText
  ctaLabel?: BilingualText
  ctaUrl?: string
}

export interface PinnedCategory {
  categoryId: string
  customLabel?: BilingualText
  imageUrl?: string
  categoryData?: Category
}

export interface PartnerBrandSetting {
  brandId: string
  featuredInStrip: boolean
  brandData?: Brand
}

export interface CategoryShelf {
  id: string
  categorySlug: string
  title: BilingualText
  subtitle?: BilingualText
  bannerImg: string
  categoryLink: string
  active: boolean
  displayOrder: number
}

export interface ShippingSettings {
  freeShippingEnabled: boolean
  freeShippingThreshold: number
  flatShippingFee: number
}

export interface TaxSettings {
  taxRatePercent: number
  priceIncludesVat: boolean
}

export interface PaymentSettings {
  onlinePaymentProvider?: 'moyasar' | 'mock'
  methods?: {
    card?: boolean
    applepay?: boolean
    stcpay?: boolean
    pay_at_store?: boolean
  }
  maintenanceMode?: {
    enabled?: boolean
    message?: BilingualText
  }
  returnWindowDays?: number
}

export interface BusinessInfoSettings {
  legalName?: BilingualText
  vatNumber?: string
  crNumber?: string
  nationalAddressShortCode?: string
  addressLine?: BilingualText
}

export interface SupportContactSettings {
  phone?: string
  whatsapp?: string
  email?: string
  workingHours?: BilingualText
}

export interface StorefrontSettings {
  _id?: string
  heroSlides: HeroSlide[]
  announcementBar: AnnouncementBar
  promoBar?: PromoBar
  pinnedCategories: PinnedCategory[]
  partnerBrands: PartnerBrandSetting[]
  categoryShelves?: CategoryShelf[]
  showMultiWarehouseStock: boolean
  shippingSettings?: ShippingSettings
  taxSettings?: TaxSettings
  paymentSettings?: PaymentSettings
  businessInfo?: BusinessInfoSettings
  supportContact?: SupportContactSettings
  staffAlertEmail?: string
  draft?: Partial<StorefrontSettings>
  publishedAt?: string
  updatedBy?: string
}

export interface FacetValueCount {
  value: string
  label: BilingualText
  colorHex?: string
  count: number
  selected: boolean
}

export interface DynamicFacetGroup {
  code: string
  label: BilingualText
  type: AttributeValueType
  widget: AttributeFilterWidget
  unit?: BilingualText
  showCollapsed: boolean
  variantAxis: boolean
  values: FacetValueCount[]
  rangeBounds?: { min: number; max: number }
}

export interface CategoryFacetNode {
  _id: string
  slug: string
  name: BilingualText
  tier: CategoryTier
  count: number
  children: CategoryFacetNode[]
}

export interface BrandFacetItem {
  _id: string
  slug: string
  name: BilingualText
  count: number
  selected: boolean
}

export interface CatalogFacetsResponse {
  categories: CategoryFacetNode[]
  brands: BrandFacetItem[]
  finishFacet: DynamicFacetGroup | null
  specGroups: DynamicFacetGroup[]
  specVisibility: {
    mode: 'active' | 'hint'
    categoryTitle?: BilingualText
  }
  priceBounds: { min: number; max: number }
}

export interface SpecFilterSelection {
  values?: string[]
  min?: number | null
  max?: number | null
}

export interface FilterState {
  categories: string[]
  brands: string[]
  finish: string[]
  specs: Record<string, SpecFilterSelection>
  // Legacy convenience arrays preserved for backwards compatibility
  cct: string[]
  ugrMax: number | null
  beamAngle: string[]
  cutoutDiameter: string[]
  minPrice: number | null
  maxPrice: number | null
  inStockOnly: boolean
  sort: CatalogSortOption
}

export interface SearchTypeaheadResult {
  products: Product[]
  categories: Category[]
  totalMatches: number
}
