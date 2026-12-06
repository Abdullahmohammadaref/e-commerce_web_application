/**
 * @file stockReservationService.ts
 * @description Atomic conditional per-warehouse inventory reservation and idempotent release/restock
 * service preventing overselling under concurrent checkouts without requiring MongoDB replica-set transactions.
 */

import mongoose from 'mongoose';
import Product from '../../../models/product.model.js';
import WarehouseModel, { type IWarehouse } from '../../models/warehouse.model.ts';
import OrderModel from '../../models/order.model.ts';
import type { FulfillmentType, IOrder, OrderWarehouseAllocation } from '../../types/order.ts';

export class StockReservationError extends Error {
  readonly code: string;
  readonly statusCode: number;

  constructor(code: string, message: string, statusCode = 409) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

interface ProductVariantDoc {
  sku: string;
  warehouseStock?: Array<{
    warehouseId?: mongoose.Types.ObjectId | string;
    code?: string;
    quantity?: number;
  }>;
}

interface ProductDoc {
  _id: mongoose.Types.ObjectId;
  name?: { ar?: string; en?: string };
  status?: string;
  stock?: number;
  variants?: ProductVariantDoc[];
}

const ProductModel = Product as unknown as mongoose.Model<ProductDoc>;

interface CommittedMutation {
  productId: mongoose.Types.ObjectId;
  variantSku: string | null;
  warehouseId: mongoose.Types.ObjectId | null;
  warehouseCode: string;
  quantity: number;
}

export interface ReserveItemInput {
  productId: string;
  variantSku: string;
  quantity: number;
}

export interface ReservedAllocationResult {
  productId: string;
  variantSku: string;
  quantity: number;
  allocations: OrderWarehouseAllocation[];
}

async function rollbackCommitted(mutations: CommittedMutation[]): Promise<void> {
  for (const m of [...mutations].reverse()) {
    try {
      if (m.variantSku && m.warehouseId) {
        await ProductModel.updateOne(
          { _id: m.productId },
          {
            $inc: {
              'variants.$[v].warehouseStock.$[w].quantity': m.quantity,
              stock: m.quantity,
            },
          },
          {
            arrayFilters: [
              { 'v.sku': m.variantSku },
              { 'w.warehouseId': m.warehouseId },
            ],
          },
        );
      } else if (m.variantSku && m.warehouseCode) {
        await ProductModel.updateOne(
          { _id: m.productId },
          {
            $inc: {
              'variants.$[v].warehouseStock.$[w].quantity': m.quantity,
              stock: m.quantity,
            },
          },
          {
            arrayFilters: [
              { 'v.sku': m.variantSku },
              { 'w.code': m.warehouseCode },
            ],
          },
        );
      } else {
        await ProductModel.updateOne(
          { _id: m.productId },
          { $inc: { stock: m.quantity } },
        );
      }
    } catch (err) {
      console.error('[StockReservationService] Failed to rollback stock reservation:', err);
    }
  }
}

export class StockReservationService {
  static async reserveForOrder(params: {
    fulfillmentType: FulfillmentType;
    pickupWarehouseId?: string;
    items: ReserveItemInput[];
  }): Promise<ReservedAllocationResult[]> {
    const activeWarehouses = await WarehouseModel.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    let allowedWarehouses: IWarehouse[] = activeWarehouses;
    if (params.fulfillmentType === 'pickup') {
      if (!params.pickupWarehouseId || !mongoose.Types.ObjectId.isValid(params.pickupWarehouseId)) {
        throw new StockReservationError('INVALID_BRANCH', 'Valid pickup branch is required', 400);
      }
      const targetBranch = activeWarehouses.find(
        (w) => String(w._id) === params.pickupWarehouseId,
      );
      if (!targetBranch) {
        throw new StockReservationError('BRANCH_UNAVAILABLE', 'Selected store branch is not active', 400);
      }
      allowedWarehouses = [targetBranch];
    }

    if (allowedWarehouses.length === 0) {
      throw new StockReservationError('NO_ACTIVE_WAREHOUSES', 'No active warehouses configured', 409);
    }

    const whById = new Map(allowedWarehouses.map((w) => [String(w._id), w]));
    const whByCode = new Map(allowedWarehouses.map((w) => [w.code.toLowerCase(), w]));
    const committed: CommittedMutation[] = [];
    const results: ReservedAllocationResult[] = [];

    try {
      for (const reqItem of params.items) {
        const qtyNeeded = Math.max(1, Math.floor(reqItem.quantity));
        const product = await ProductModel.findById(reqItem.productId).lean();
        if (!product || product.status !== 'active') {
          throw new StockReservationError(
            'PRODUCT_UNAVAILABLE',
            `Product ${reqItem.productId} is no longer available`,
            409,
          );
        }

        const variants = Array.isArray(product.variants) ? product.variants : [];
        if (variants.length === 0) {
          const updated = await ProductModel.findOneAndUpdate(
            { _id: product._id, status: 'active', stock: { $gte: qtyNeeded } },
            { $inc: { stock: -qtyNeeded } },
            { new: true },
          );
          if (!updated) {
            throw new StockReservationError(
              'INSUFFICIENT_STOCK',
              `Insufficient stock for ${product.name?.en || reqItem.productId}`,
              409,
            );
          }
          const primaryWh = allowedWarehouses[0]!;
          committed.push({
            productId: product._id,
            variantSku: null,
            warehouseId: primaryWh._id ? new mongoose.Types.ObjectId(String(primaryWh._id)) : null,
            warehouseCode: primaryWh.code,
            quantity: qtyNeeded,
          });
          results.push({
            productId: String(product._id),
            variantSku: reqItem.variantSku,
            quantity: qtyNeeded,
            allocations: [
              {
                warehouseId: String(primaryWh._id),
                warehouseCode: primaryWh.code,
                warehouseName: primaryWh.name,
                ...(primaryWh.otoPickupLocationCode
                  ? { otoPickupLocationCode: primaryWh.otoPickupLocationCode }
                  : {}),
                quantity: qtyNeeded,
              },
            ],
          });
          continue;
        }

        const normalizedSku = reqItem.variantSku.trim().toLowerCase();
        const variant = variants.find((v) => v.sku.trim().toLowerCase() === normalizedSku);
        if (!variant) {
          throw new StockReservationError(
            'VARIANT_NOT_FOUND',
            `Variant ${reqItem.variantSku} no longer exists`,
            409,
          );
        }

        // Order warehouse candidates by allowedWarehouses priority
        const candidateStock: Array<{ warehouse: IWarehouse; available: number; byCodeOnly: boolean }> = [];
        const wsEntries = Array.isArray(variant.warehouseStock) ? variant.warehouseStock : [];
        for (const wh of allowedWarehouses) {
          const whIdStr = String(wh._id);
          const whCodeLower = wh.code.toLowerCase();
          const entry = wsEntries.find(
            (e) =>
              (e.warehouseId && String(e.warehouseId) === whIdStr) ||
              (!e.warehouseId && e.code && e.code.toLowerCase() === whCodeLower),
          );
          const available = Math.max(0, Math.floor(Number(entry?.quantity) || 0));
          if (available > 0) {
            candidateStock.push({
              warehouse: wh,
              available,
              byCodeOnly: !entry?.warehouseId,
            });
          }
        }

        const totalAvailable = candidateStock.reduce((sum, c) => sum + c.available, 0);
        if (totalAvailable < qtyNeeded) {
          throw new StockReservationError(
            'INSUFFICIENT_STOCK',
            `Insufficient stock for ${variant.sku} (${totalAvailable} available, ${qtyNeeded} requested)`,
            409,
          );
        }

        let remaining = qtyNeeded;
        const itemAllocations: OrderWarehouseAllocation[] = [];

        for (const candidate of candidateStock) {
          if (remaining <= 0) break;
          const take = Math.min(remaining, candidate.available);
          const whObjId = new mongoose.Types.ObjectId(String(candidate.warehouse._id));
          const whFilter = candidate.byCodeOnly
            ? { code: candidate.warehouse.code.toLowerCase(), quantity: { $gte: take } }
            : { warehouseId: whObjId, quantity: { $gte: take } };
          const whArrayFilter = candidate.byCodeOnly
            ? { 'w.code': candidate.warehouse.code.toLowerCase() }
            : { 'w.warehouseId': whObjId };

          const updated = await ProductModel.findOneAndUpdate(
            {
              _id: product._id,
              status: 'active',
              variants: {
                $elemMatch: {
                  sku: variant.sku,
                  warehouseStock: { $elemMatch: whFilter },
                },
              },
            },
            {
              $inc: {
                'variants.$[v].warehouseStock.$[w].quantity': -take,
                stock: -take,
              },
            },
            {
              arrayFilters: [{ 'v.sku': variant.sku }, whArrayFilter],
              new: true,
            },
          );

          if (!updated) {
            // Another concurrent checkout won the race on this warehouse; continue if other warehouses remain or fail cleanly
            continue;
          }

          committed.push({
            productId: product._id,
            variantSku: variant.sku,
            warehouseId: candidate.byCodeOnly ? null : whObjId,
            warehouseCode: candidate.warehouse.code.toLowerCase(),
            quantity: take,
          });
          itemAllocations.push({
            warehouseId: String(candidate.warehouse._id),
            warehouseCode: candidate.warehouse.code,
            warehouseName: candidate.warehouse.name,
            ...(candidate.warehouse.otoPickupLocationCode
              ? { otoPickupLocationCode: candidate.warehouse.otoPickupLocationCode }
              : {}),
            quantity: take,
          });
          remaining -= take;
        }

        if (remaining > 0) {
          // Verify if any remaining active warehouse can satisfy residual quantity after race
          const refreshed = await ProductModel.findById(product._id).lean();
          const refreshedVariant = refreshed?.variants?.find(
            (v) => v.sku.trim().toLowerCase() === normalizedSku,
          );
          for (const entry of refreshedVariant?.warehouseStock || []) {
            if (remaining <= 0) break;
            const wh =
              (entry.warehouseId ? whById.get(String(entry.warehouseId)) : undefined) ||
              (entry.code ? whByCode.get(entry.code.toLowerCase()) : undefined);
            if (!wh) continue;
            const avail = Math.max(0, Math.floor(Number(entry.quantity) || 0));
            if (avail <= 0) continue;
            const take = Math.min(remaining, avail);
            const whObjId = new mongoose.Types.ObjectId(String(wh._id));
            const updated = await ProductModel.findOneAndUpdate(
              {
                _id: product._id,
                status: 'active',
                variants: {
                  $elemMatch: {
                    sku: variant.sku,
                    warehouseStock: {
                      $elemMatch: { warehouseId: whObjId, quantity: { $gte: take } },
                    },
                  },
                },
              },
              {
                $inc: {
                  'variants.$[v].warehouseStock.$[w].quantity': -take,
                  stock: -take,
                },
              },
              {
                arrayFilters: [{ 'v.sku': variant.sku }, { 'w.warehouseId': whObjId }],
                new: true,
              },
            );
            if (updated) {
              committed.push({
                productId: product._id,
                variantSku: variant.sku,
                warehouseId: whObjId,
                warehouseCode: wh.code.toLowerCase(),
                quantity: take,
              });
              itemAllocations.push({
                warehouseId: String(wh._id),
                warehouseCode: wh.code,
                warehouseName: wh.name,
                ...(wh.otoPickupLocationCode
                  ? { otoPickupLocationCode: wh.otoPickupLocationCode }
                  : {}),
                quantity: take,
              });
              remaining -= take;
            }
          }
        }

        if (remaining > 0) {
          throw new StockReservationError(
            'INSUFFICIENT_STOCK',
            `Insufficient stock for ${variant.sku} during reservation`,
            409,
          );
        }

        results.push({
          productId: String(product._id),
          variantSku: variant.sku,
          quantity: qtyNeeded,
          allocations: itemAllocations,
        });
      }

      return results;
    } catch (err) {
      await rollbackCommitted(committed);
      throw err;
    }
  }

  static async releaseOrderStock(orderOrId: IOrder | string): Promise<boolean> {
    const orderId = typeof orderOrId === 'string' ? orderOrId : String(orderOrId._id);
    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) return false;

    // Atomic compare-and-set prevents double restocking across sweep/cancel races
    const claimed = await OrderModel.findOneAndUpdate(
      { _id: orderId, stockReserved: true, stockReleased: false },
      { $set: { stockReleased: true } },
      { new: true },
    ).lean();

    if (!claimed) return false;

    const mutations: CommittedMutation[] = [];
    for (const item of claimed.items || []) {
      if (!mongoose.Types.ObjectId.isValid(item.productId)) continue;
      const productObjId = new mongoose.Types.ObjectId(item.productId);
      const prodDoc = await ProductModel.findById(productObjId).select('variants').lean();
      const hasVariants = Boolean(prodDoc?.variants && prodDoc.variants.length > 0);

      for (const alloc of item.allocations || []) {
        const whObjId = mongoose.Types.ObjectId.isValid(alloc.warehouseId)
          ? new mongoose.Types.ObjectId(alloc.warehouseId)
          : null;
        mutations.push({
          productId: productObjId,
          variantSku: hasVariants ? item.variantSku : null,
          warehouseId: whObjId,
          warehouseCode: alloc.warehouseCode.toLowerCase(),
          quantity: alloc.quantity,
        });
      }
    }

    await rollbackCommitted(mutations);
    return true;
  }
}
