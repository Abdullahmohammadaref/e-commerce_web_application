/**
 * @file admin.ts
 * @description Strictly typed domain contracts for Phase 07 admin dashboard metrics,
 * promo & single-use store-credit coupons, ERPNext sync webhooks, team members, and CRM users.
 */

export type CouponDiscountType = 'percentage' | 'fixed';

export interface ICoupon {
  _id?: string;
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxUses: number;
  usedCount: number;
  expiresAt?: Date | null;
  isActive: boolean;
  isStoreCredit: boolean;
  issuedForClaim?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface DashboardMetricsDto {
  range: 'today' | '7d' | '30d' | 'all';
  grossSalesSar: number;
  orderCount: number;
  averageOrderValueSar: number;
  ordersToPack: number;
  needsAttentionOrders: number;
  openClaims: number;
  newInquiries: number;
  lowStockItems: Array<{
    productId: string;
    nameEn: string;
    nameAr: string;
    variantSku: string;
    totalStock: number;
  }>;
}

export interface ErpnextInventoryUpdate {
  sku: string;
  warehouseCode?: string;
  quantity: number;
}
