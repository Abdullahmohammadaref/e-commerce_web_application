/**
 * @file cart.ts
 * @description Strict TypeScript contracts for Cart, Shared Cart snapshots, Wishlist,
 * active-warehouse stock validation, Option B VAT extraction, and configurable shipping calculations.
 */

import type { BilingualText } from './catalog.ts';

export type UnavailableReason =
  | 'archived'
  | 'draft'
  | 'deleted'
  | 'variant_missing'
  | 'out_of_stock';

export interface SelectedSpecDisplay {
  code: string;
  value: string;
  label: BilingualText;
  valueLabel: BilingualText;
  colorHex?: string;
}

export interface ICartItemRecord {
  product: string;
  variantSku: string;
  selectedSpecs: Record<string, string | number | boolean>;
  quantity: number;
  priceAtAddition: number;
}

export interface ICart {
  _id?: string;
  guestId?: string;
  userId?: string;
  items: ICartItemRecord[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ISharedCart {
  _id?: string;
  shareToken: string;
  createdByGuestId?: string;
  createdByUserId?: string;
  items: ICartItemRecord[];
  expiresAt: Date;
  createdAt?: Date;
}

export interface IWishlistItemRecord {
  product: string;
  variantSku: string;
  addedAt?: Date;
}

export interface IWishlist {
  _id?: string;
  guestId?: string;
  userId?: string;
  items: IWishlistItemRecord[];
  shareToken?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ResolvedCartItemDto {
  productId: string;
  slug: string;
  name: BilingualText;
  brandName: BilingualText;
  brandSlug?: string;
  categoryName?: BilingualText;
  categorySlug?: string;
  image: string;
  variantSku: string;
  selectedSpecs: Record<string, string | number | boolean>;
  selectedSpecDisplays: SelectedSpecDisplay[];
  unitPrice: number;
  lineSubtotal: number;
  quantity: number;
  requestedQuantity: number;
  availableStock: number;
  clamped: boolean;
  isAvailable: boolean;
  unavailableReason?: UnavailableReason;
}

export interface CartTotalsDto {
  itemCount: number;
  itemsSubtotal: number;
  taxRatePercent: number;
  priceIncludesVat: boolean;
  vatAmount: number;
  subtotalExclVat: number;
  shippingFee: number;
  freeShippingEnabled: boolean;
  freeShippingThreshold: number;
  flatShippingFee: number;
  amountToFreeShipping: number;
  freeShippingQualified: boolean;
  total: number;
}

export interface CartResponseDto {
  items: ResolvedCartItemDto[];
  totals: CartTotalsDto;
  warnings: string[];
}

export interface ResolvedWishlistItemDto {
  productId: string;
  slug: string;
  name: BilingualText;
  brandName: BilingualText;
  brandSlug?: string;
  categoryName?: BilingualText;
  categorySlug?: string;
  image: string;
  variantSku: string;
  selectedSpecDisplays: SelectedSpecDisplay[];
  unitPrice: number;
  availableStock: number;
  inStock: boolean;
  isAvailable: boolean;
  unavailableReason?: UnavailableReason;
  addedAt?: string;
}

export interface WishlistResponseDto {
  items: ResolvedWishlistItemDto[];
  shareToken?: string;
  totalCount: number;
}

export interface SharedCollectionResponseDto {
  type: 'cart' | 'wishlist';
  shareToken: string;
  items: Array<ResolvedCartItemDto | ResolvedWishlistItemDto>;
  totalCount: number;
  availableCount: number;
  unavailableCount: number;
  totals?: CartTotalsDto;
}
