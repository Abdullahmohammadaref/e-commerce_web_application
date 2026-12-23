/**
 * @file couponController.ts
 * @description Manages promotional coupons, single-use store-credit vouchers issued from claims,
 * and Option B ZATCA VAT-aware checkout coupon validation.
 */

import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import CouponModel from '../models/coupon.model.ts';
import StorefrontSettings from '../../models/storefront_settings.model.js';

interface SettingsLike {
  getOrCreateSingleton(): Promise<{
    taxSettings?: { taxRatePercent?: number; priceIncludesVat?: boolean };
  }>;
}

const SettingsModel = StorefrontSettings as unknown as SettingsLike;

function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export async function issueStoreCreditCoupon(params: {
  amountSar: number;
  claimNumber: string;
}): Promise<{ code: string; amountSar: number }> {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const code = `CR-${rand}`;
  const amountSar = roundMoney(Math.max(0.01, params.amountSar));
  await CouponModel.create({
    code,
    discountType: 'fixed',
    discountValue: amountSar,
    minOrderAmount: 0,
    maxUses: 1,
    usedCount: 0,
    isActive: true,
    isStoreCredit: true,
    issuedForClaim: params.claimNumber,
  });
  return { code, amountSar };
}

export async function validateCoupon(req: Request, res: Response): Promise<void> {
  try {
    const code = String(req.body?.code || '').trim().toUpperCase();
    const subtotal = Math.max(0, Number(req.body?.subtotal || 0));
    if (!code) {
      res.status(400).json({ message: 'Coupon code is required' });
      return;
    }
    const coupon = await CouponModel.findOne({ code, isActive: true }).lean();
    if (!coupon) {
      res.status(404).json({ message: 'Invalid or inactive coupon code' });
      return;
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
      res.status(400).json({ message: 'This coupon has expired' });
      return;
    }
    if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      res.status(400).json({ message: 'This coupon has reached its usage limit' });
      return;
    }
    if (subtotal < coupon.minOrderAmount) {
      res.status(400).json({
        message: `Minimum order of ${coupon.minOrderAmount.toFixed(2)} SAR required`,
      });
      return;
    }

    const rawDiscount =
      coupon.discountType === 'percentage'
        ? subtotal * (coupon.discountValue / 100)
        : coupon.discountValue;
    const discountAmount = roundMoney(Math.min(subtotal, Math.max(0, rawDiscount)));
    const discountedTotal = roundMoney(Math.max(0, subtotal - discountAmount));

    const settings = await SettingsModel.getOrCreateSingleton();
    const rate = Number(settings.taxSettings?.taxRatePercent ?? 15);
    const vatAmount = roundMoney(discountedTotal * (rate / (100 + rate)));
    const subtotalExclVat = roundMoney(discountedTotal - vatAmount);

    res.status(200).json({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      isStoreCredit: coupon.isStoreCredit,
      discountAmount,
      discountedTotal,
      taxRatePercent: rate,
      vatAmount,
      subtotalExclVat,
    });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Coupon validation failed' });
  }
}

export async function listCoupons(_req: Request, res: Response): Promise<void> {
  try {
    const coupons = await CouponModel.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ coupons });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load coupons' });
  }
}

export async function createCoupon(req: Request, res: Response): Promise<void> {
  try {
    const b = (req.body || {}) as Record<string, unknown>;
    const code = String(b.code || '').trim().toUpperCase();
    const discountType = b.discountType === 'percentage' ? 'percentage' : 'fixed';
    const discountValue = Number(b.discountValue || 0);
    if (!code || !Number.isFinite(discountValue) || discountValue <= 0) {
      res.status(400).json({ message: 'Valid code and discountValue > 0 are required' });
      return;
    }
    const coupon = await CouponModel.create({
      code,
      discountType,
      discountValue,
      minOrderAmount: Math.max(0, Number(b.minOrderAmount || 0)),
      maxUses: Math.max(0, Math.floor(Number(b.maxUses || 0))),
      expiresAt: b.expiresAt ? new Date(String(b.expiresAt)) : null,
      isActive: b.isActive !== false,
      isStoreCredit: Boolean(b.isStoreCredit),
    });
    res.status(201).json({ coupon });
  } catch (err) {
    res.status(400).json({ message: err instanceof Error ? err.message : 'Failed to create coupon' });
  }
}

export async function deleteCoupon(req: Request, res: Response): Promise<void> {
  try {
    await CouponModel.deleteOne({ _id: req.params.id });
    res.status(200).json({ deleted: true });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to delete coupon' });
  }
}
