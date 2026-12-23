/**
 * @file adminDashboardController.ts
 * @description Executive admin dashboard aggregation endpoint returning sales, order count, AOV,
 * Orders to Pack, Needs Attention orders, Open Claims, New Inquiries, and low-stock SKUs.
 */

import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import OrderModel from '../models/order.model.ts';
import ReturnClaimModel from '../models/returnClaim.model.ts';
import InquiryModel from '../models/inquiry.model.ts';
import Product from '../../models/product.model.js';
import type { DashboardMetricsDto } from '../types/admin.ts';

interface ProductLean {
  _id: mongoose.Types.ObjectId;
  name?: { ar?: string; en?: string } | string;
  variants?: Array<{
    sku: string;
    warehouseStock?: Array<{ quantity?: number }>;
  }>;
  stock?: number;
}

const ProductModel = Product as unknown as mongoose.Model<ProductLean>;

export async function getDashboardMetrics(req: Request, res: Response): Promise<void> {
  try {
    const rawRange = String(req.query.range || '30d').toLowerCase();
    const range: DashboardMetricsDto['range'] =
      rawRange === 'today' || rawRange === '7d' || rawRange === '30d' || rawRange === 'all'
        ? rawRange
        : '30d';

    const now = Date.now();
    const dateFilter: Record<string, unknown> = {};
    if (range === 'today') {
      const d = new Date();
      d.setUTCHours(0, 0, 0, 0);
      dateFilter.createdAt = { $gte: d };
    } else if (range === '7d') {
      dateFilter.createdAt = { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) };
    } else if (range === '30d') {
      dateFilter.createdAt = { $gte: new Date(now - 30 * 24 * 60 * 60 * 1000) };
    }

    const [orders, ordersToPack, needsAttentionOrders, openClaims, newInquiries, products] =
      await Promise.all([
        OrderModel.find({
          ...dateFilter,
          status: { $nin: ['pending_payment', 'cancelled'] },
        })
          .select('pricing.total')
          .lean(),
        OrderModel.countDocuments({ status: { $in: ['confirmed', 'processing'] } }),
        OrderModel.countDocuments({ needsReview: true }),
        ReturnClaimModel.countDocuments({ status: { $in: ['requested', 'approved'] } }),
        InquiryModel.countDocuments({ status: 'new' }),
        ProductModel.find({ status: 'active' }).select('name variants stock').lean(),
      ]);

    const grossSalesSar =
      Math.round(orders.reduce((sum, o) => sum + Number(o.pricing?.total || 0), 0) * 100) / 100;
    const orderCount = orders.length;
    const averageOrderValueSar =
      orderCount > 0 ? Math.round((grossSalesSar / orderCount) * 100) / 100 : 0;

    const lowStockItems: DashboardMetricsDto['lowStockItems'] = [];
    for (const p of products) {
      const nameObj = typeof p.name === 'object' && p.name ? p.name : { en: String(p.name || ''), ar: '' };
      const variants = Array.isArray(p.variants) ? p.variants : [];
      if (variants.length === 0) {
        const qty = Math.max(0, Number(p.stock || 0));
        if (qty <= 5) {
          lowStockItems.push({
            productId: String(p._id),
            nameEn: nameObj.en || '',
            nameAr: nameObj.ar || '',
            variantSku: 'DEFAULT',
            totalStock: qty,
          });
        }
      } else {
        for (const v of variants) {
          const qty = (v.warehouseStock || []).reduce(
            (s, ws) => s + Math.max(0, Number(ws.quantity || 0)),
            0,
          );
          if (qty <= 5) {
            lowStockItems.push({
              productId: String(p._id),
              nameEn: nameObj.en || '',
              nameAr: nameObj.ar || '',
              variantSku: v.sku,
              totalStock: qty,
            });
          }
        }
      }
    }

    const dto: DashboardMetricsDto = {
      range,
      grossSalesSar,
      orderCount,
      averageOrderValueSar,
      ordersToPack,
      needsAttentionOrders,
      openClaims,
      newInquiries,
      lowStockItems: lowStockItems.slice(0, 20),
    };

    res.status(200).json(dto);
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load dashboard' });
  }
}
