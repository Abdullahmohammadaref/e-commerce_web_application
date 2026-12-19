/**
 * @file returnController.ts
 * @description Self-service customer Return (configurable returnWindowDays, default 15d) and
 * 5-Year Warranty (1,825d) claim intake. Never mutates order.status.
 */

import type { Request, Response } from 'express';
import CounterModel from '../models/counter.model.ts';
import OrderModel from '../models/order.model.ts';
import ReturnClaimModel from '../models/returnClaim.model.ts';
import StorefrontSettings from '../../models/storefront_settings.model.js';
import { EmailService } from '../services/email/EmailService.ts';
import { claimSubmittedEmail } from '../services/email/templates.ts';
import type { ClaimLineItem, ClaimType } from '../types/support.ts';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const WARRANTY_WINDOW_DAYS = 1825;

interface SettingsLike {
  getOrCreateSingleton(): Promise<{
    paymentSettings?: { returnWindowDays?: number };
    supportContact?: { phone?: string; whatsapp?: string; email?: string };
  }>;
}

const SettingsModel = StorefrontSettings as unknown as SettingsLike;

async function nextClaimNumber(type: ClaimType): Promise<string> {
  const name = type === 'return' ? 'return_claim_number' : 'warranty_claim_number';
  const doc = await CounterModel.findOneAndUpdate(
    { name },
    { $inc: { seq: 1 } },
    { upsert: true, new: true },
  );
  const prefix = type === 'return' ? 'RET' : 'WRN';
  return `${prefix}-${100000 + doc.seq}`;
}

export async function submitClaim(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    const body = (req.body || {}) as {
      orderNumber?: unknown;
      type?: unknown;
      items?: Array<{
        productId?: unknown;
        variantSku?: unknown;
        quantity?: unknown;
        reason?: unknown;
      }>;
      customerNote?: unknown;
      evidencePhotos?: unknown;
    };

    const orderNumber = typeof body.orderNumber === 'string' ? body.orderNumber.trim().toUpperCase() : '';
    const type: ClaimType | null =
      body.type === 'return' ? 'return' : body.type === 'warranty' ? 'warranty' : null;

    if (!orderNumber || !type) {
      res.status(400).json({ message: 'orderNumber and valid type (return or warranty) are required' });
      return;
    }

    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const isOwner = Boolean(order.userId) && String(order.userId) === String(userId);
    const isStaff = ['employee', 'manager', 'admin'].includes(req.user?.role || '');
    if (!isOwner && !isStaff) {
      res.status(403).json({ message: 'You do not have access to this order' });
      return;
    }

    if (order.status !== 'delivered') {
      res.status(400).json({
        code: 'ORDER_NOT_DELIVERED',
        message: 'Return or warranty requests can only be submitted after delivery',
      });
      return;
    }

    const settings = await SettingsModel.getOrCreateSingleton();
    const returnWindowDays = Math.max(
      14,
      Number(settings.paymentSettings?.returnWindowDays ?? 15) || 15,
    );

    const deliveredAtRaw = order.shipping?.deliveredAt || order.updatedAt || order.createdAt;
    const deliveredAtMs = deliveredAtRaw ? new Date(deliveredAtRaw).getTime() : Date.now();
    const elapsedDays = (Date.now() - deliveredAtMs) / MS_PER_DAY;

    if (type === 'return' && elapsedDays > returnWindowDays) {
      res.status(400).json({
        code: 'RETURN_WINDOW_EXPIRED',
        message: `Return window of ${returnWindowDays} days has passed. Please use the 5-year warranty option instead.`,
      });
      return;
    }

    if (type === 'warranty' && elapsedDays > WARRANTY_WINDOW_DAYS) {
      res.status(400).json({
        code: 'WARRANTY_WINDOW_EXPIRED',
        message: 'The 5-year warranty period has expired for this order',
      });
      return;
    }

    const reqItems = Array.isArray(body.items) ? body.items : [];
    if (reqItems.length === 0) {
      res.status(400).json({ message: 'Select at least one item for this request' });
      return;
    }

    const existingClaims = await ReturnClaimModel.find({
      order: order._id,
      status: { $ne: 'rejected' },
    }).lean();

    const claimedQtyBySku = new Map<string, number>();
    for (const c of existingClaims) {
      for (const ci of c.items) {
        const key = `${ci.productId}:${ci.variantSku.toLowerCase()}`;
        claimedQtyBySku.set(key, (claimedQtyBySku.get(key) || 0) + ci.quantity);
      }
    }

    const claimItems: ClaimLineItem[] = [];
    for (const ri of reqItems) {
      const sku = typeof ri.variantSku === 'string' ? ri.variantSku.trim() : '';
      const prodId = typeof ri.productId === 'string' ? ri.productId.trim() : '';
      const qty = Math.floor(Number(ri.quantity));
      const reason = typeof ri.reason === 'string' ? ri.reason.trim() : '';

      if (!sku || !Number.isFinite(qty) || qty < 1 || !reason) {
        res.status(400).json({ message: 'Each item requires variantSku, quantity >= 1, and reason' });
        return;
      }

      const orderItem = order.items.find(
        (oi) =>
          oi.variantSku.toLowerCase() === sku.toLowerCase() &&
          (!prodId || String(oi.productId) === prodId),
      );
      if (!orderItem) {
        res.status(400).json({ message: `Item SKU "${sku}" does not belong to order ${orderNumber}` });
        return;
      }

      const key = `${String(orderItem.productId)}:${orderItem.variantSku.toLowerCase()}`;
      const alreadyClaimed = claimedQtyBySku.get(key) || 0;
      const remaining = orderItem.quantity - alreadyClaimed;
      if (qty > remaining) {
        res.status(400).json({
          code: 'OVER_QUANTITY',
          message: `Cannot claim ${qty} unit(s) of ${orderItem.variantSku}. Only ${Math.max(0, remaining)} remaining.`,
        });
        return;
      }

      claimedQtyBySku.set(key, alreadyClaimed + qty);
      claimItems.push({
        productId: String(orderItem.productId),
        variantSku: orderItem.variantSku,
        nameAr: orderItem.name.ar,
        nameEn: orderItem.name.en,
        quantity: qty,
        unitPrice: orderItem.unitPrice,
        reason,
      });
    }

    const claimNumber = await nextClaimNumber(type);
    const evidencePhotos = Array.isArray(body.evidencePhotos)
      ? body.evidencePhotos.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).slice(0, 6)
      : [];

    const claim = await ReturnClaimModel.create({
      claimNumber,
      type,
      order: order._id,
      orderNumber: order.orderNumber,
      user: order.userId || userId,
      items: claimItems,
      customerNote: typeof body.customerNote === 'string' ? body.customerNote.trim() : '',
      evidencePhotos,
      status: 'requested',
    });

    await EmailService.sendRaw(
      claimSubmittedEmail(claim, order.customer.email, settings.supportContact),
    ).catch(() => undefined);

    res.status(201).json({ claim });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to submit claim' });
  }
}

export async function getUserClaims(req: Request, res: Response): Promise<void> {
  try {
    const userId = req.user?.userId;
    const orderNumber = typeof req.query.orderNumber === 'string'
      ? req.query.orderNumber.trim().toUpperCase()
      : '';
    const filter: Record<string, unknown> = { user: userId };
    if (orderNumber) filter.orderNumber = orderNumber;
    const claims = await ReturnClaimModel.find(filter).sort({ createdAt: -1 }).lean();
    res.status(200).json({ claims });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load claims' });
  }
}

export async function getClaim(req: Request, res: Response): Promise<void> {
  try {
    const claimNumber = String(req.params.claimNumber || '').trim().toUpperCase();
    const claim = await ReturnClaimModel.findOne({ claimNumber }).lean();
    if (!claim) {
      res.status(404).json({ message: 'Claim not found' });
      return;
    }
    const isOwner = String(claim.user) === String(req.user?.userId);
    const isStaff = ['employee', 'manager', 'admin'].includes(req.user?.role || '');
    if (!isOwner && !isStaff) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }
    res.status(200).json({ claim });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load claim' });
  }
}
