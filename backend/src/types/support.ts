/**
 * @file support.ts
 * @description Strictly typed domain contracts for Phase 06 customer self-service returns,
 * 5-year warranty claims, contact inquiries, and saved address book DTOs.
 */

import type mongoose from 'mongoose';
import type { AddressVerificationType, GeoPoint } from './order.ts';

export type ClaimType = 'return' | 'warranty';

export type ClaimStatus = 'requested' | 'approved' | 'rejected' | 'resolved';

export type ClaimResolution =
  | 'refund_gateway'
  | 'refund_bank_transfer'
  | 'store_credit'
  | 'replacement_shipment'
  | 'repair'
  | 'rejected';

export interface ClaimLineItem {
  productId: string;
  variantSku: string;
  nameAr: string;
  nameEn: string;
  quantity: number;
  unitPrice: number;
  reason: string;
}

export interface ClaimPickupShipment {
  provider?: 'oto' | 'manual' | 'mock';
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  bookedAt?: Date;
}

export interface IReturnClaim {
  _id?: mongoose.Types.ObjectId | string;
  claimNumber: string;
  type: ClaimType;
  order: mongoose.Types.ObjectId | string;
  orderNumber: string;
  user: mongoose.Types.ObjectId | string;
  items: ClaimLineItem[];
  customerNote?: string;
  evidencePhotos: string[];
  status: ClaimStatus;
  resolution?: ClaimResolution;
  staffNote?: string;
  pickupShipment?: ClaimPickupShipment;
  refundReference?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type InquiryStatus = 'new' | 'in_review' | 'resolved';

export interface IInquiry {
  _id?: mongoose.Types.ObjectId | string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  attachmentUrl?: string;
  attachmentName?: string;
  status: InquiryStatus;
  staffNote?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SavedAddressDto {
  _id?: string;
  label?: string;
  shortCode?: string;
  city: string;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  notes?: string;
  location?: GeoPoint | null;
  verification: AddressVerificationType;
  needsReview: boolean;
  isDefault: boolean;
}
