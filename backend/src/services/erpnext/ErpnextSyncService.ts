/**
 * @file ErpnextSyncService.ts
 * @description Decoupled ERPNext integration service for HMAC-SHA256 webhook verification,
 * inbound warehouse stock synchronization, outbound Sales Order payload building, and ping checks.
 */

import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Product from '../../../models/product.model.js';
import type { IOrder } from '../../types/order.ts';
import type { ErpnextInventoryUpdate } from '../../types/admin.ts';

interface ProductStockDoc {
  _id: mongoose.Types.ObjectId;
  stock?: number;
  variants?: Array<{
    sku: string;
    warehouseStock?: Array<{
      warehouseId?: mongoose.Types.ObjectId | string;
      code?: string;
      quantity?: number;
    }>;
  }>;
  save(): Promise<unknown>;
}

const ProductModel = Product as unknown as mongoose.Model<ProductStockDoc>;

export class ErpnextSyncService {
  static verifyHmacSignature(rawPayload: string, signatureHex: string, secret: string): boolean {
    if (!rawPayload || !signatureHex || !secret) return false;
    const expected = crypto.createHmac('sha256', secret).update(rawPayload).digest('hex');
    const a = Buffer.from(signatureHex.trim().toLowerCase());
    const b = Buffer.from(expected.toLowerCase());
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  static async applyInventoryUpdates(
    updates: ErpnextInventoryUpdate[],
  ): Promise<{ updated: number; skipped: number }> {
    let updated = 0;
    let skipped = 0;
    for (const u of updates) {
      const sku = String(u.sku || '').trim();
      const qty = Math.max(0, Math.floor(Number(u.quantity) || 0));
      if (!sku) {
        skipped++;
        continue;
      }
      const product = await ProductModel.findOne({ 'variants.sku': sku });
      if (!product || !Array.isArray(product.variants)) {
        skipped++;
        continue;
      }
      const variant = product.variants.find((v) => v.sku.toLowerCase() === sku.toLowerCase());
      if (!variant) {
        skipped++;
        continue;
      }
      const entries = Array.isArray(variant.warehouseStock) ? variant.warehouseStock : [];
      if (u.warehouseCode) {
        const match = entries.find(
          (e) => String(e.code || '').toLowerCase() === u.warehouseCode!.trim().toLowerCase(),
        );
        if (match) {
          match.quantity = qty;
        } else {
          entries.push({ code: u.warehouseCode.trim(), quantity: qty });
          variant.warehouseStock = entries;
        }
      } else if (entries[0]) {
        entries[0].quantity = qty;
      }
      product.stock = product.variants.reduce(
        (sum, v) =>
          sum + (v.warehouseStock || []).reduce((s, ws) => s + Math.max(0, Number(ws.quantity) || 0), 0),
        0,
      );
      await product.save();
      updated++;
    }
    return { updated, skipped };
  }

  static buildSalesOrderPayload(order: IOrder): Record<string, unknown> {
    return {
      doctype: 'Sales Order',
      customer: order.customer.name,
      customer_email: order.customer.email,
      po_no: order.orderNumber,
      currency: order.pricing.currency || 'SAR',
      transaction_date: new Date(order.createdAt || Date.now()).toISOString().slice(0, 10),
      delivery_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      items: order.items.map((item) => ({
        item_code: item.variantSku,
        item_name: item.name.en || item.name.ar,
        qty: item.quantity,
        rate: item.unitPrice,
        amount: item.lineSubtotal,
      })),
    };
  }

  static async ping(baseUrl?: string, apiKey?: string, apiSecret?: string): Promise<{
    configured: boolean;
    ok: boolean;
    message: string;
  }> {
    const url = (baseUrl || process.env.ERPNEXT_BASE_URL || '').trim().replace(/\/+$/, '');
    const key = (apiKey || process.env.ERPNEXT_API_KEY || '').trim();
    const secret = (apiSecret || process.env.ERPNEXT_API_SECRET || '').trim();
    if (!url || !key || !secret) {
      return { configured: false, ok: false, message: 'ERPNext is not configured' };
    }
    try {
      const res = await fetch(`${url}/api/method/frappe.auth.get_logged_user`, {
        headers: { Authorization: `token ${key}:${secret}`, Accept: 'application/json' },
      });
      return {
        configured: true,
        ok: res.ok,
        message: res.ok ? 'Connected to ERPNext' : `ERPNext returned HTTP ${res.status}`,
      };
    } catch (err) {
      return {
        configured: true,
        ok: false,
        message: err instanceof Error ? err.message : 'Connection failed',
      };
    }
  }
}
