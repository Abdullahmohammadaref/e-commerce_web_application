/**
 * @file support.ts
 * @description Strictly typed client contracts for Phase 06 customer account profile,
 * saved address book, return/warranty claims, and contact inquiries.
 */

import type { AddressVerificationMode } from './order'

export interface GeoPoint {
  lat: number
  lng: number
}

export type ClaimType = 'return' | 'warranty'
export type ClaimStatus = 'requested' | 'approved' | 'rejected' | 'resolved'

export interface ClaimLineItem {
  productId: string
  variantSku: string
  nameAr: string
  nameEn: string
  quantity: number
  unitPrice: number
  reason: string
}

export interface ReturnClaimRecord {
  _id: string
  claimNumber: string
  type: ClaimType
  orderNumber: string
  items: ClaimLineItem[]
  customerNote?: string
  evidencePhotos: string[]
  status: ClaimStatus
  resolution?: string
  staffNote?: string
  refundReference?: string
  createdAt: string
  updatedAt?: string
}

export interface SavedAddressRecord {
  _id: string
  label?: string
  shortCode?: string
  city: string
  district?: string
  street?: string
  buildingNumber?: string
  postCode?: string
  additionalNumber?: string
  notes?: string
  location?: GeoPoint | null
  verification: AddressVerificationMode
  needsReview: boolean
  isDefault: boolean
}
