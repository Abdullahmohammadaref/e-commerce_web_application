/**
 * @file cartPricingService.ts
 * @description Shared backend domain service for resolving Cart and Wishlist items against live
 * Product status, active Warehouse stock, AttributeDefinition bilingual labels, Option B ZATCA VAT,
 * and configurable StorefrontSettings shipping rules.
 */

import mongoose from 'mongoose';
import Product from '../../models/product.model.js';
import AttributeDefinition from '../../models/attribute.model.js';
import StorefrontSettings, {
  defaultShippingSettings,
  defaultTaxSettings,
} from '../../models/storefront_settings.model.js';
import WarehouseModel, { type IWarehouse } from '../models/warehouse.model.ts';
import { ShippingService } from './shipping/ShippingService.ts';
import type { IAttributeDefinition, BilingualText } from '../types/catalog.ts';
import type { FulfillmentType, OrderPricing } from '../types/order.ts';
import type {
  CartTotalsDto,
  ResolvedCartItemDto,
  ResolvedWishlistItemDto,
  SelectedSpecDisplay,
} from '../types/cart.ts';

export interface ProductVariantLean {
  _id?: mongoose.Types.ObjectId | string;
  sku: string;
  finish?: string;
  cct?: string;
  beamAngle?: string;
  variantSpecs?: Array<{ k: string; v: unknown }> | Record<string, unknown>;
  priceAdjustment?: number;
  warehouseStock?: Array<{
    warehouseId?: mongoose.Types.ObjectId | string;
    code?: string;
    quantity?: number;
  }>;
  image?: string;
}

export interface PopulatedRefLean {
  _id?: mongoose.Types.ObjectId | string;
  name?: BilingualText | string;
  slug?: string;
}

export interface ProductLean {
  _id: mongoose.Types.ObjectId | string;
  name: BilingualText | string;
  slug: string;
  category?: PopulatedRefLean | mongoose.Types.ObjectId | string;
  brand?: PopulatedRefLean | mongoose.Types.ObjectId | string;
  basePrice?: number;
  price?: number;
  image?: string;
  thumbnail?: string;
  gallery?: string[];
  variants?: ProductVariantLean[];
  stock?: number;
  status?: 'active' | 'draft' | 'archived';
}

export interface RawSettingsDoc {
  shippingSettings?: {
    freeShippingEnabled?: boolean;
    freeShippingThreshold?: number;
    flatShippingFee?: number;
  };
  taxSettings?: {
    taxRatePercent?: number;
    priceIncludesVat?: boolean;
  };
  paymentSettings?: {
    cardEnabled?: boolean;
    applePayEnabled?: boolean;
    payAtStoreEnabled?: boolean;
  };
  businessInfo?: {
    legalName?: { ar?: string; en?: string };
    vatNumber?: string;
    crNumber?: string;
    address?: { ar?: string; en?: string };
  };
}

interface SettingsStaticModel {
  getOrCreateSingleton(): Promise<RawSettingsDoc>;
}

const ProductModel = Product as unknown as mongoose.Model<ProductLean>;
const AttributeModel = AttributeDefinition as unknown as mongoose.Model<IAttributeDefinition>;
const StorefrontSettingsModel = StorefrontSettings as unknown as SettingsStaticModel;

export function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function normalizeBilingual(raw: BilingualText | string | undefined, fallback = ''): BilingualText {
  if (!raw) return { ar: fallback, en: fallback };
  if (typeof raw === 'string') return { ar: raw, en: raw };
  return {
    ar: typeof raw.ar === 'string' && raw.ar.trim() ? raw.ar : raw.en || fallback,
    en: typeof raw.en === 'string' && raw.en.trim() ? raw.en : raw.ar || fallback,
  };
}

/**
 * Extracts a normalized key->value record from a product variant's variantSpecs
 * (supporting both array [{k, v}] and plain object formats) plus legacy finish/cct/beamAngle fields.
 */
export function extractVariantSpecsMap(
  variant?: ProductVariantLean | null,
): Record<string, string | number | boolean> {
  const result: Record<string, string | number | boolean> = {};
  if (!variant) return result;

  if (Array.isArray(variant.variantSpecs)) {
    for (const entry of variant.variantSpecs) {
      if (entry && entry.k && entry.v !== undefined && entry.v !== null && entry.v !== '') {
        const key = String(entry.k).trim().toLowerCase();
        if (typeof entry.v === 'string' || typeof entry.v === 'number' || typeof entry.v === 'boolean') {
          result[key] = entry.v;
        }
      }
    }
  } else if (variant.variantSpecs && typeof variant.variantSpecs === 'object') {
    for (const [rawKey, rawVal] of Object.entries(variant.variantSpecs)) {
      if (rawVal !== undefined && rawVal !== null && rawVal !== '') {
        const key = String(rawKey).trim().toLowerCase();
        if (typeof rawVal === 'string' || typeof rawVal === 'number' || typeof rawVal === 'boolean') {
          result[key] = rawVal;
        }
      }
    }
  }

  if (variant.finish && result.finish === undefined) result.finish = variant.finish;
  if (variant.cct && result.cct === undefined) result.cct = variant.cct;
  if (variant.beamAngle && result.beam_angle === undefined) result.beam_angle = variant.beamAngle;

  return result;
}

/**
 * Computes localized display entries for selected variant specifications using AttributeDefinitions.
 */
export function buildSelectedSpecDisplays(
  specs: Record<string, string | number | boolean>,
  attrByCode: Map<string, IAttributeDefinition>,
): SelectedSpecDisplay[] {
  const displays: SelectedSpecDisplay[] = [];
  for (const [rawKey, rawVal] of Object.entries(specs)) {
    if (rawVal === undefined || rawVal === null || rawVal === '') continue;
    const code = rawKey.trim().toLowerCase();
    const valStr = String(rawVal).trim();
    if (!valStr) continue;

    const attr = attrByCode.get(code);
    const label: BilingualText = attr
      ? normalizeBilingual(attr.label, code)
      : { ar: code, en: code };

    const opt = attr?.options?.find(
      (o) => o.value.toLowerCase() === valStr.toLowerCase(),
    );
    const valueLabel: BilingualText = opt
      ? normalizeBilingual(opt.label, valStr)
      : { ar: valStr, en: valStr };

    const display: SelectedSpecDisplay = {
      code,
      value: valStr,
      label,
      valueLabel,
    };
    if (opt?.colorHex) {
      display.colorHex = opt.colorHex;
    }
    displays.push(display);
  }
  return displays;
}

/**
 * Computes real-time available stock for a product variant across ONLY active Warehouse records.
 * Returns null if the product has variants and the requested SKU does not exist.
 */
export function computeActiveVariantStock(
  product: ProductLean,
  variantSku: string,
  activeWarehouses: IWarehouse[],
): { variant: ProductVariantLean | null; availableStock: number; variantExists: boolean } {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (variants.length === 0) {
    return {
      variant: null,
      availableStock: Math.max(0, Math.floor(Number(product.stock) || 0)),
      variantExists: true,
    };
  }

  const normalizedSku = variantSku.trim().toLowerCase();
  const matched = variants.find((v) => v.sku.trim().toLowerCase() === normalizedSku);
  if (!matched) {
    return {
      variant: null,
      availableStock: 0,
      variantExists: false,
    };
  }

  const activeIds = new Set(activeWarehouses.map((w) => String(w._id)));
  const activeCodes = new Set(activeWarehouses.map((w) => w.code.trim().toLowerCase()));

  const entries = Array.isArray(matched.warehouseStock) ? matched.warehouseStock : [];
  const totalActive = entries.reduce((sum, entry) => {
    const whId = entry.warehouseId ? String(entry.warehouseId) : '';
    const whCode = entry.code ? entry.code.trim().toLowerCase() : '';
    const isActiveMatch =
      (whId && activeIds.has(whId)) || (!whId && whCode && activeCodes.has(whCode));
    if (!isActiveMatch) return sum;
    return sum + Math.max(0, Math.floor(Number(entry.quantity) || 0));
  }, 0);

  return {
    variant: matched,
    availableStock: totalActive,
    variantExists: true,
  };
}

/**
 * Picks a sensible default variant SKU for a product (preferring the first variant with active-warehouse stock > 0).
 */
export function pickDefaultVariant(
  product: ProductLean,
  activeWarehouses: IWarehouse[],
): { sku: string; variant: ProductVariantLean | null; availableStock: number } {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (variants.length === 0) {
    return {
      sku: product.slug || String(product._id),
      variant: null,
      availableStock: Math.max(0, Math.floor(Number(product.stock) || 0)),
    };
  }

  for (const v of variants) {
    const check = computeActiveVariantStock(product, v.sku, activeWarehouses);
    if (check.availableStock > 0) {
      return { sku: v.sku, variant: v, availableStock: check.availableStock };
    }
  }

  const first = variants[0];
  if (!first) {
    return { sku: product.slug || String(product._id), variant: null, availableStock: 0 };
  }
  const firstCheck = computeActiveVariantStock(product, first.sku, activeWarehouses);
  return { sku: first.sku, variant: first, availableStock: firstCheck.availableStock };
}

export interface NormalizedTaxSettings {
  taxRatePercent: number;
  priceIncludesVat: boolean;
}

export function normalizeTaxSettings(raw: RawSettingsDoc['taxSettings']): NormalizedTaxSettings {
  const taxCfg = raw || defaultTaxSettings;
  const taxRatePercentRaw = Number(taxCfg.taxRatePercent ?? 15);
  const taxRatePercent =
    Number.isFinite(taxRatePercentRaw) && taxRatePercentRaw >= 0 && taxRatePercentRaw <= 100
      ? taxRatePercentRaw
      : 15;
  return { taxRatePercent, priceIncludesVat: taxCfg.priceIncludesVat !== false };
}

/**
 * VAT on a taxable amount (items + shipping). VAT-inclusive prices extract `r / (100 + r)`;
 * VAT-exclusive prices add `r / 100` on top.
 */
export function computeVatOn(amount: number, tax: NormalizedTaxSettings): number {
  if (amount <= 0 || tax.taxRatePercent <= 0) return 0;
  const r = tax.taxRatePercent;
  return tax.priceIncludesVat ? roundMoney((amount * r) / (100 + r)) : roundMoney((amount * r) / 100);
}

export interface SharedTotalsResult {
  itemsSubtotal: number;
  shippingFee: number;
  taxRatePercent: number;
  priceIncludesVat: boolean;
  vatAmount: number;
  subtotalExclVat: number;
  total: number;
  freeShippingEnabled: boolean;
  freeShippingThreshold: number;
  flatShippingFee: number;
  amountToFreeShipping: number;
  freeShippingQualified: boolean;
}

/**
 * The one totals formula shared by cart, checkout quote and order (spec §2.5). Shipping is decided by
 * ShippingService and is VAT-inclusive like product prices, so VAT is computed on items + shipping.
 */
export function computeSharedTotals(
  itemsSubtotalRaw: number,
  fulfillmentType: FulfillmentType,
  settingsDoc: RawSettingsDoc,
): SharedTotalsResult {
  const itemsSubtotal = roundMoney(Math.max(0, itemsSubtotalRaw));
  const tax = normalizeTaxSettings(settingsDoc.taxSettings);
  const shipping = ShippingService.calculateFee({
    fulfillmentType,
    itemsSubtotal,
    settings: settingsDoc.shippingSettings || defaultShippingSettings,
  });

  const taxable = roundMoney(itemsSubtotal + shipping.shippingFee);
  const vatAmount = computeVatOn(taxable, tax);
  const total = tax.priceIncludesVat ? taxable : roundMoney(taxable + vatAmount);

  return {
    itemsSubtotal,
    shippingFee: shipping.shippingFee,
    taxRatePercent: tax.taxRatePercent,
    priceIncludesVat: tax.priceIncludesVat,
    vatAmount,
    subtotalExclVat: roundMoney(total - vatAmount),
    total,
    freeShippingEnabled: shipping.settings.freeShippingEnabled,
    freeShippingThreshold: shipping.settings.freeShippingThreshold,
    flatShippingFee: shipping.settings.flatShippingFee,
    amountToFreeShipping: shipping.amountToFreeShipping,
    freeShippingQualified: shipping.freeShippingQualified,
  };
}

/**
 * Immutable order pricing snapshot (spec §2.5) built from the shared totals formula.
 */
export function computeOrderPricing(
  itemsSubtotal: number,
  fulfillmentType: FulfillmentType,
  settingsDoc: RawSettingsDoc,
): OrderPricing {
  const t = computeSharedTotals(itemsSubtotal, fulfillmentType, settingsDoc);
  return {
    itemsSubtotal: t.itemsSubtotal,
    shippingFee: t.shippingFee,
    taxRatePercent: t.taxRatePercent,
    priceIncludesVat: t.priceIncludesVat,
    vatAmount: t.vatAmount,
    subtotalExclVat: t.subtotalExclVat,
    total: t.total,
    totalHalalas: Math.round(t.total * 100),
  };
}

/**
 * Loads the singleton StorefrontSettings document (tax, shipping, payment, business info).
 */
export async function loadStoreSettings(): Promise<RawSettingsDoc> {
  return StorefrontSettingsModel.getOrCreateSingleton();
}

/**
 * Computes ZATCA Option B VAT-inclusive totals and dynamic shipping fee from live StorefrontSettings.
 * The cart always estimates home delivery; checkout re-prices for the chosen fulfillment type.
 */
export function computeCartTotals(
  items: ResolvedCartItemDto[],
  settingsDoc: RawSettingsDoc,
): CartTotalsDto {
  const payableItems = items.filter((i) => i.isAvailable && i.quantity > 0);
  const itemCount = payableItems.reduce((sum, item) => sum + item.quantity, 0);
  const itemsSubtotal = roundMoney(
    payableItems.reduce((sum, item) => sum + item.lineSubtotal, 0),
  );

  const t = computeSharedTotals(itemsSubtotal, 'delivery', settingsDoc);

  return {
    itemCount,
    itemsSubtotal: t.itemsSubtotal,
    taxRatePercent: t.taxRatePercent,
    priceIncludesVat: t.priceIncludesVat,
    vatAmount: t.vatAmount,
    subtotalExclVat: t.subtotalExclVat,
    shippingFee: t.shippingFee,
    freeShippingEnabled: t.freeShippingEnabled,
    freeShippingThreshold: t.freeShippingThreshold,
    flatShippingFee: t.flatShippingFee,
    amountToFreeShipping: t.amountToFreeShipping,
    freeShippingQualified: t.freeShippingQualified,
    total: t.total,
  };
}

export interface RawCartResolutionInput {
  product: mongoose.Types.ObjectId | string;
  variantSku: string;
  selectedSpecs?: Record<string, string | number | boolean>;
  quantity: number;
  priceAtAddition?: number;
}

export interface ResolvedCartResult {
  items: ResolvedCartItemDto[];
  totals: CartTotalsDto;
  warnings: string[];
  clampedUpdates: Array<{ productId: string; variantSku: string; nextQuantity: number }>;
}

/**
 * Resolves a list of raw cart items against live DB products, active warehouses, attributes, and settings.
 */
export async function resolveCartItemsAndTotals(
  rawItems: RawCartResolutionInput[],
): Promise<ResolvedCartResult> {
  const [activeWarehouses, settingsDoc, attrDefs] = await Promise.all([
    WarehouseModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
    StorefrontSettingsModel.getOrCreateSingleton(),
    AttributeModel.find().lean(),
  ]);

  const attrByCode = new Map(attrDefs.map((a) => [a.code.toLowerCase(), a]));
  const productIds = Array.from(
    new Set(
      rawItems
        .map((r) => String(r.product))
        .filter((id) => mongoose.Types.ObjectId.isValid(id)),
    ),
  );

  const products =
    productIds.length > 0
      ? await ProductModel.find({ _id: { $in: productIds } })
          .populate('category', 'name slug')
          .populate('brand', 'name slug')
          .lean()
      : [];

  const productById = new Map(products.map((p) => [String(p._id), p]));
  const warnings: string[] = [];
  const clampedUpdates: Array<{ productId: string; variantSku: string; nextQuantity: number }> = [];

  const resolvedItems: ResolvedCartItemDto[] = rawItems.map((raw) => {
    const productId = String(raw.product);
    const requestedQuantity = Math.max(1, Math.floor(Number(raw.quantity) || 1));
    const product = productById.get(productId);

    if (!product) {
      warnings.push(`Product ${productId} is no longer available`);
      return {
        productId,
        slug: '',
        name: { ar: 'منتج غير متوفر', en: 'Product no longer available' },
        brandName: { ar: '', en: '' },
        image: '',
        variantSku: raw.variantSku,
        selectedSpecs: raw.selectedSpecs || {},
        selectedSpecDisplays: buildSelectedSpecDisplays(raw.selectedSpecs || {}, attrByCode),
        unitPrice: 0,
        lineSubtotal: 0,
        quantity: requestedQuantity,
        requestedQuantity,
        availableStock: 0,
        clamped: false,
        isAvailable: false,
        unavailableReason: 'deleted',
      };
    }

    const brandObj =
      product.brand && typeof product.brand === 'object' ? (product.brand as PopulatedRefLean) : null;
    const catObj =
      product.category && typeof product.category === 'object'
        ? (product.category as PopulatedRefLean)
        : null;

    const baseDto = {
      productId: String(product._id),
      slug: product.slug,
      name: normalizeBilingual(product.name, product.slug),
      brandName: brandObj ? normalizeBilingual(brandObj.name, '') : { ar: '', en: '' },
      ...(brandObj?.slug ? { brandSlug: brandObj.slug } : {}),
      ...(catObj ? { categoryName: normalizeBilingual(catObj.name, '') } : {}),
      ...(catObj?.slug ? { categorySlug: catObj.slug } : {}),
      image: product.thumbnail || product.image || product.gallery?.[0] || '',
      variantSku: raw.variantSku,
    };

    if (product.status !== 'active') {
      warnings.push(`${baseDto.name.en} is no longer available`);
      return {
        ...baseDto,
        selectedSpecs: raw.selectedSpecs || {},
        selectedSpecDisplays: buildSelectedSpecDisplays(raw.selectedSpecs || {}, attrByCode),
        unitPrice: 0,
        lineSubtotal: 0,
        quantity: requestedQuantity,
        requestedQuantity,
        availableStock: 0,
        clamped: false,
        isAvailable: false,
        unavailableReason: product.status === 'draft' ? 'draft' : 'archived',
      };
    }

    const stockInfo = computeActiveVariantStock(product, raw.variantSku, activeWarehouses);
    const mergedSpecs = {
      ...(raw.selectedSpecs || {}),
      ...extractVariantSpecsMap(stockInfo.variant),
    };
    const specDisplays = buildSelectedSpecDisplays(mergedSpecs, attrByCode);
    const itemImage = stockInfo.variant?.image || baseDto.image;

    if (!stockInfo.variantExists) {
      warnings.push(`Variant ${raw.variantSku} for ${baseDto.name.en} is no longer available`);
      return {
        ...baseDto,
        image: itemImage,
        selectedSpecs: mergedSpecs,
        selectedSpecDisplays: specDisplays,
        unitPrice: 0,
        lineSubtotal: 0,
        quantity: requestedQuantity,
        requestedQuantity,
        availableStock: 0,
        clamped: false,
        isAvailable: false,
        unavailableReason: 'variant_missing',
      };
    }

    const basePrice = Number(product.basePrice !== undefined ? product.basePrice : product.price || 0);
    const adj = Number(stockInfo.variant?.priceAdjustment || 0);
    const unitPrice = roundMoney(Math.max(0, basePrice + adj));

    if (stockInfo.availableStock <= 0) {
      warnings.push(`${baseDto.name.en} (${raw.variantSku}) is currently out of stock`);
      return {
        ...baseDto,
        image: itemImage,
        selectedSpecs: mergedSpecs,
        selectedSpecDisplays: specDisplays,
        unitPrice,
        lineSubtotal: 0,
        quantity: requestedQuantity,
        requestedQuantity,
        availableStock: 0,
        clamped: false,
        isAvailable: false,
        unavailableReason: 'out_of_stock',
      };
    }

    const clampedQty = Math.min(requestedQuantity, stockInfo.availableStock);
    const clamped = clampedQty < requestedQuantity;
    if (clamped) {
      warnings.push(
        `Adjusted quantity for ${baseDto.name.en} (${raw.variantSku}) to ${clampedQty} based on active stock`,
      );
      clampedUpdates.push({
        productId,
        variantSku: stockInfo.variant?.sku || raw.variantSku,
        nextQuantity: clampedQty,
      });
    }

    return {
      ...baseDto,
      variantSku: stockInfo.variant?.sku || raw.variantSku,
      image: itemImage,
      selectedSpecs: mergedSpecs,
      selectedSpecDisplays: specDisplays,
      unitPrice,
      lineSubtotal: roundMoney(unitPrice * clampedQty),
      quantity: clampedQty,
      requestedQuantity,
      availableStock: stockInfo.availableStock,
      clamped,
      isAvailable: true,
    };
  });

  const totals = computeCartTotals(resolvedItems, settingsDoc);
  return {
    items: resolvedItems,
    totals,
    warnings,
    clampedUpdates,
  };
}

/**
 * Resolves a list of raw wishlist items against live products and active-warehouse inventory.
 * Active out-of-stock items remain visible and marked `inStock: false`, while draft/archived/deleted
 * items are flagged `isAvailable: false` with zero pricing exposed.
 */
export async function resolveWishlistItems(
  rawItems: Array<{ product: mongoose.Types.ObjectId | string; variantSku: string; addedAt?: Date }>,
): Promise<ResolvedWishlistItemDto[]> {
  const [activeWarehouses, attrDefs] = await Promise.all([
    WarehouseModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
    AttributeModel.find().lean(),
  ]);

  const attrByCode = new Map(attrDefs.map((a) => [a.code.toLowerCase(), a]));
  const productIds = Array.from(
    new Set(
      rawItems
        .map((r) => String(r.product))
        .filter((id) => mongoose.Types.ObjectId.isValid(id)),
    ),
  );

  const products =
    productIds.length > 0
      ? await ProductModel.find({ _id: { $in: productIds } })
          .populate('category', 'name slug')
          .populate('brand', 'name slug')
          .lean()
      : [];

  const productById = new Map(products.map((p) => [String(p._id), p]));

  return rawItems.map((raw) => {
    const productId = String(raw.product);
    const product = productById.get(productId);
    const addedAtIso = raw.addedAt ? new Date(raw.addedAt).toISOString() : undefined;

    if (!product) {
      return {
        productId,
        slug: '',
        name: { ar: 'منتج غير متوفر', en: 'Product no longer available' },
        brandName: { ar: '', en: '' },
        image: '',
        variantSku: raw.variantSku,
        selectedSpecDisplays: [],
        unitPrice: 0,
        availableStock: 0,
        inStock: false,
        isAvailable: false,
        unavailableReason: 'deleted',
        ...(addedAtIso ? { addedAt: addedAtIso } : {}),
      };
    }

    const brandObj =
      product.brand && typeof product.brand === 'object' ? (product.brand as PopulatedRefLean) : null;
    const catObj =
      product.category && typeof product.category === 'object'
        ? (product.category as PopulatedRefLean)
        : null;

    const baseDto = {
      productId: String(product._id),
      slug: product.slug,
      name: normalizeBilingual(product.name, product.slug),
      brandName: brandObj ? normalizeBilingual(brandObj.name, '') : { ar: '', en: '' },
      ...(brandObj?.slug ? { brandSlug: brandObj.slug } : {}),
      ...(catObj ? { categoryName: normalizeBilingual(catObj.name, '') } : {}),
      ...(catObj?.slug ? { categorySlug: catObj.slug } : {}),
      image: product.thumbnail || product.image || product.gallery?.[0] || '',
      variantSku: raw.variantSku,
      ...(addedAtIso ? { addedAt: addedAtIso } : {}),
    };

    if (product.status !== 'active') {
      return {
        ...baseDto,
        selectedSpecDisplays: [],
        unitPrice: 0,
        availableStock: 0,
        inStock: false,
        isAvailable: false,
        unavailableReason: product.status === 'draft' ? 'draft' : 'archived',
      };
    }

    const stockInfo = computeActiveVariantStock(product, raw.variantSku, activeWarehouses);
    if (!stockInfo.variantExists) {
      return {
        ...baseDto,
        selectedSpecDisplays: [],
        unitPrice: 0,
        availableStock: 0,
        inStock: false,
        isAvailable: false,
        unavailableReason: 'variant_missing',
      };
    }

    const specsMap = extractVariantSpecsMap(stockInfo.variant);
    const specDisplays = buildSelectedSpecDisplays(specsMap, attrByCode);
    const basePrice = Number(product.basePrice !== undefined ? product.basePrice : product.price || 0);
    const adj = Number(stockInfo.variant?.priceAdjustment || 0);
    const unitPrice = roundMoney(Math.max(0, basePrice + adj));

    return {
      ...baseDto,
      variantSku: stockInfo.variant?.sku || raw.variantSku,
      image: stockInfo.variant?.image || baseDto.image,
      selectedSpecDisplays: specDisplays,
      unitPrice,
      availableStock: stockInfo.availableStock,
      inStock: stockInfo.availableStock > 0,
      isAvailable: true,
    };
  });
}

export async function getActiveProductWithStock(productId: string, requestedSku?: string) {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { status: 404 as const, message: 'Product not found' };
  }
  const [product, activeWarehouses] = await Promise.all([
    ProductModel.findById(productId).lean(),
    WarehouseModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
  ]);

  if (!product) {
    return { status: 404 as const, message: 'Product not found' };
  }
  if (product.status !== 'active') {
    return {
      status: 410 as const,
      message: 'Product no longer available',
      product,
    };
  }

  let sku = requestedSku ? requestedSku.trim() : '';
  let stockCheck = sku
    ? computeActiveVariantStock(product, sku, activeWarehouses)
    : null;

  if (!sku) {
    const def = pickDefaultVariant(product, activeWarehouses);
    sku = def.sku;
    stockCheck = {
      variant: def.variant,
      availableStock: def.availableStock,
      variantExists: true,
    };
  }

  if (!stockCheck || !stockCheck.variantExists) {
    return { status: 404 as const, message: 'Product variant not found' };
  }

  const basePrice = Number(product.basePrice !== undefined ? product.basePrice : product.price || 0);
  const adj = Number(stockInfoPriceAdj(stockCheck.variant));
  const unitPrice = roundMoney(Math.max(0, basePrice + adj));

  return {
    status: 200 as const,
    product,
    variant: stockCheck.variant,
    variantSku: stockCheck.variant?.sku || sku,
    availableStock: stockCheck.availableStock,
    unitPrice,
    selectedSpecs: extractVariantSpecsMap(stockCheck.variant),
  };
}

function stockInfoPriceAdj(variant: ProductVariantLean | null): number {
  return Number(variant?.priceAdjustment || 0);
}
