/**
 * @file cart.ts
 * @description Client-side TypeScript contracts for Cart, Wishlist, Share payloads,
 * stock validation responses, and floating Toast notifications.
 */

import type { BilingualText } from './catalog'

export type UnavailableReason =
  | 'archived'
  | 'draft'
  | 'deleted'
  | 'variant_missing'
  | 'out_of_stock'

export interface SelectedSpecDisplay {
  code: string
  value: string
  label: BilingualText
  valueLabel: BilingualText
  colorHex?: string
}

export interface CartItem {
  productId: string
  slug: string
  name: BilingualText
  brandName: BilingualText
  brandSlug?: string
  categoryName?: BilingualText
  categorySlug?: string
  image: string
  variantSku: string
  selectedSpecs: Record<string, string | number | boolean>
  selectedSpecDisplays: SelectedSpecDisplay[]
  unitPrice: number
  lineSubtotal: number
  quantity: number
  requestedQuantity: number
  availableStock: number
  clamped: boolean
  isAvailable: boolean
  unavailableReason?: UnavailableReason
}

export interface CartTotals {
  itemCount: number
  itemsSubtotal: number
  taxRatePercent: number
  priceIncludesVat: boolean
  vatAmount: number
  subtotalExclVat: number
  shippingFee: number
  freeShippingEnabled: boolean
  freeShippingThreshold: number
  flatShippingFee: number
  amountToFreeShipping: number
  freeShippingQualified: boolean
  total: number
}

export interface CartResponse {
  items: CartItem[]
  totals: CartTotals
  warnings: string[]
}

export interface WishlistItem {
  productId: string
  slug: string
  name: BilingualText
  brandName: BilingualText
  brandSlug?: string
  categoryName?: BilingualText
  categorySlug?: string
  image: string
  variantSku: string
  selectedSpecDisplays: SelectedSpecDisplay[]
  unitPrice: number
  availableStock: number
  inStock: boolean
  isAvailable: boolean
  unavailableReason?: UnavailableReason
  addedAt?: string
}

export interface WishlistResponse {
  items: WishlistItem[]
  shareToken?: string
  totalCount: number
}

export interface SharePayload {
  type: 'wishlist' | 'cart'
  shareToken: string
  shareUrl: string
  itemsCount: number
}

export interface SharedCollectionResponse {
  type: 'cart' | 'wishlist'
  shareToken: string
  items: Array<CartItem | WishlistItem>
  totalCount: number
  availableCount: number
  unavailableCount: number
  totals?: CartTotals
}

export type ToastType = 'cart' | 'wishlist' | 'info' | 'warning' | 'error'

export interface ToastNotificationPayload {
  id: number
  type: ToastType
  title: string
  subtitle?: string
  image?: string
  actionLabel?: string
  actionRoute?: string
  secondaryActionLabel?: string
  secondaryActionRoute?: string
}
