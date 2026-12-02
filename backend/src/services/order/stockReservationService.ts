/**
 * @file stockReservationService.ts
 * @description Warehouse stock allocation and atomic reservation for orders (spec §2.4): plans per-warehouse
 * allocations (pickup = chosen branch only, delivery = active warehouses by sortOrder, greedy, may split),
 * decrements each allocation with a conditional `updateOne` (never check-then-write), compensates on
 * failure, releases exact allocations on expiry/cancel, and reports which pickup branches hold every item.
 */

import mongoose from 'mongoose';
import Product from '../../../models/product.model.js';
import WarehouseModel, { type IWarehouse } from '../../models/warehouse.model.ts';
import OrderModel, { type OrderAllocationSubdoc } from '../../models/order.model.ts';
import { normalizeBilingual, type ProductLean, type ProductVariantLean } from '../cartPricingService.ts';
import type { FulfillmentType, PickupBranchDto } from '../../types/order.ts';

const ProductModel = Product as unknown as mongoose.Model<ProductLean>;

export interface ReservationLineInput {
  productId: string;
  variantSku: string;
  quantity: number;
}

export interface PlannedLine {
  productId: string;
  variantSku: string;
  hasVariants: boolean;
  quantity: number;
  allocations: OrderAllocationSubdoc[];
}

export interface StockShortage {
  productId: string;
  variantSku: string;
  requested: number;
  available: number;
}

export type AllocationPlanResult =
  | { ok: true; lines: PlannedLine[] }
  | { ok: false; shortages: StockShortage[] };

export interface FulfillmentTarget {
  type: FulfillmentType;
  warehouseId: string | null;
}

export async function loadActiveWarehouses(): Promise<IWarehouse[]> {
  return WarehouseModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean();
}

export async function loadProductsForLines(lines: ReservationLineInput[]): Promise<Map<string, ProductLean>> {
  const ids = Array.from(new Set(lines.map((l) => l.productId))).filter((id) =>
    mongoose.Types.ObjectId.isValid(id),
  );
  const products = ids.length > 0 ? await ProductModel.find({ _id: { $in: ids } }).lean() : [];
  return new Map(products.map((p) => [String(p._id), p]));
}

function findVariant(product: ProductLean, sku: string): ProductVariantLean | null {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const wanted = sku.trim().toLowerCase();
  return variants.find((v) => v.sku.trim().toLowerCase() === wanted) ?? null;
}

function hasVariants(product: ProductLean): boolean {
  return Array.isArray(product.variants) && product.variants.length > 0;
}

function warehouseQuantity(variant: ProductVariantLean, warehouseId: string): number {
  const entries = Array.isArray(variant.warehouseStock) ? variant.warehouseStock : [];
  return entries
    .filter((e) => e.warehouseId && String(e.warehouseId) === warehouseId)
    .reduce((sum, e) => sum + Math.max(0, Math.floor(Number(e.quantity) || 0)), 0);
}

function productLevelStock(product: ProductLean): number {
  return Math.max(0, Math.floor(Number(product.stock) || 0));
}

/**
 * Plans allocations without writing anything. Callers reserve the plan with `reserveStock`.
 */
export function planAllocations(
  lines: ReservationLineInput[],
  products: Map<string, ProductLean>,
  activeWarehouses: IWarehouse[],
  target: FulfillmentTarget,
): AllocationPlanResult {
  const planned: PlannedLine[] = [];
  const shortages: StockShortage[] = [];

  for (const line of lines) {
    const product = products.get(line.productId);
    if (!product || product.status !== 'active') {
      shortages.push({ productId: line.productId, variantSku: line.variantSku, requested: line.quantity, available: 0 });
      continue;
    }

    if (!hasVariants(product)) {
      const available = productLevelStock(product);
      if (available < line.quantity) {
        shortages.push({ productId: line.productId, variantSku: line.variantSku, requested: line.quantity, available });
        continue;
      }
      planned.push({
        productId: line.productId,
        variantSku: line.variantSku,
        hasVariants: false,
        quantity: line.quantity,
        allocations: [{ warehouseId: null, code: '', quantity: line.quantity }],
      });
      continue;
    }

    const variant = findVariant(product, line.variantSku);
    if (!variant) {
      shortages.push({ productId: line.productId, variantSku: line.variantSku, requested: line.quantity, available: 0 });
      continue;
    }

    const candidates =
      target.type === 'pickup'
        ? activeWarehouses.filter((w) => String(w._id) === target.warehouseId)
        : activeWarehouses;

    let remaining = line.quantity;
    const allocations: OrderAllocationSubdoc[] = [];
    for (const wh of candidates) {
      if (remaining <= 0) break;
      const whId = String(wh._id);
      const available = warehouseQuantity(variant, whId);
      if (available <= 0) continue;
      const take = Math.min(available, remaining);
      allocations.push({ warehouseId: new mongoose.Types.ObjectId(whId), code: wh.code, quantity: take });
      remaining -= take;
    }

    if (remaining > 0) {
      shortages.push({
        productId: line.productId,
        variantSku: variant.sku,
        requested: line.quantity,
        available: line.quantity - remaining,
      });
      continue;
    }

    planned.push({
      productId: line.productId,
      variantSku: variant.sku,
      hasVariants: true,
      quantity: line.quantity,
      allocations,
    });
  }

  return shortages.length > 0 ? { ok: false, shortages } : { ok: true, lines: planned };
}

async function decrementAllocation(line: PlannedLine, allocation: OrderAllocationSubdoc): Promise<boolean> {
  const productId = new mongoose.Types.ObjectId(line.productId);
  const n = allocation.quantity;
  if (!line.hasVariants || !allocation.warehouseId) {
    const res = await ProductModel.updateOne(
      { _id: productId, status: 'active', stock: { $gte: n } },
      { $inc: { stock: -n } },
    );
    return res.modifiedCount === 1;
  }
  const res = await ProductModel.updateOne(
    {
      _id: productId,
      status: 'active',
      variants: {
        $elemMatch: {
          sku: line.variantSku,
          warehouseStock: { $elemMatch: { warehouseId: allocation.warehouseId, quantity: { $gte: n } } },
        },
      },
    },
    // The product pre-validate stock hook does not run on updateOne, so keep `stock` in step here.
    { $inc: { 'variants.$[v].warehouseStock.$[w].quantity': -n, stock: -n } },
    { arrayFilters: [{ 'v.sku': line.variantSku }, { 'w.warehouseId': allocation.warehouseId }] },
  );
  return res.modifiedCount === 1;
}

async function incrementAllocation(line: Pick<PlannedLine, 'productId' | 'variantSku' | 'hasVariants'>, allocation: OrderAllocationSubdoc): Promise<void> {
  const productId = new mongoose.Types.ObjectId(line.productId);
  const n = allocation.quantity;
  if (!line.hasVariants || !allocation.warehouseId) {
    await ProductModel.updateOne({ _id: productId }, { $inc: { stock: n } });
    return;
  }
  const res = await ProductModel.updateOne(
    {
      _id: productId,
      variants: { $elemMatch: { sku: line.variantSku, 'warehouseStock.warehouseId': allocation.warehouseId } },
    },
    { $inc: { 'variants.$[v].warehouseStock.$[w].quantity': n, stock: n } },
    { arrayFilters: [{ 'v.sku': line.variantSku }, { 'w.warehouseId': allocation.warehouseId }] },
  );
  if (res.modifiedCount !== 1) {
    console.warn(
      `[stock] Could not return ${n} x ${line.variantSku} to warehouse ${allocation.code}: variant or warehouse entry no longer exists`,
    );
  }
}

/**
 * Atomically takes every planned allocation. If any allocation cannot be taken, the ones already
 * taken are put back and `{ ok: false }` is returned (the caller answers 409 with a fresh quote).
 */
export async function reserveStock(lines: PlannedLine[]): Promise<{ ok: true } | { ok: false; failed: StockShortage }> {
  const taken: Array<{ line: PlannedLine; allocation: OrderAllocationSubdoc }> = [];
  for (const line of lines) {
    for (const allocation of line.allocations) {
      const ok = await decrementAllocation(line, allocation);
      if (!ok) {
        for (const t of taken.reverse()) {
          await incrementAllocation(t.line, t.allocation);
        }
        return {
          ok: false,
          failed: { productId: line.productId, variantSku: line.variantSku, requested: line.quantity, available: 0 },
        };
      }
      taken.push({ line, allocation });
    }
  }
  return { ok: true };
}

/** Puts back exactly the given planned allocations (used when order creation fails after reserving). */
export async function releasePlannedLines(lines: PlannedLine[]): Promise<void> {
  for (const line of lines) {
    for (const allocation of line.allocations) {
      await incrementAllocation(line, allocation);
    }
  }
}

/**
 * Restores an order's stored allocations exactly once (guarded by an atomic `stockReleased` flip).
 */
export async function releaseReservation(orderId: mongoose.Types.ObjectId | string): Promise<boolean> {
  const order = await OrderModel.findOneAndUpdate(
    { _id: orderId, stockReleased: false },
    { $set: { stockReleased: true } },
    { new: true },
  ).lean();
  if (!order) return false;
  for (const item of order.items) {
    for (const allocation of item.allocations) {
      await incrementAllocation(
        { productId: String(item.product), variantSku: item.variantSku, hasVariants: item.hasVariants },
        allocation,
      );
    }
  }
  return true;
}

/**
 * Cancels card orders whose payment window passed and returns their stock. Runs every 5 minutes from
 * index.js (not under tests) and is callable directly in tests.
 */
export async function releaseExpiredReservations(now: Date = new Date()): Promise<number> {
  const expired = await OrderModel.find(
    { status: 'pending_payment', reservationExpiresAt: { $ne: null, $lte: now } },
    { _id: 1 },
  ).lean();
  let cancelled = 0;
  for (const { _id } of expired) {
    const updated = await OrderModel.findOneAndUpdate(
      { _id, status: 'pending_payment', reservationExpiresAt: { $ne: null, $lte: now } },
      {
        $set: {
          status: 'cancelled',
          cancelReason: 'payment_timeout',
          'payment.status': 'cancelled',
          reservationExpiresAt: null,
        },
        $push: { statusHistory: { status: 'cancelled', at: now, by: null, note: 'Payment not completed in time' } },
      },
      { new: true },
    ).lean();
    if (updated) {
      await releaseReservation(updated._id);
      cancelled += 1;
    }
  }
  return cancelled;
}

/**
 * Lists active branches for Store Pickup and flags whether each holds every line in full.
 */
export function computePickupAvailability(
  lines: ReservationLineInput[],
  products: Map<string, ProductLean>,
  activeWarehouses: IWarehouse[],
): PickupBranchDto[] {
  return activeWarehouses.map((wh) => {
    const whId = String(wh._id);
    const hasAllItems =
      lines.length > 0 &&
      lines.every((line) => {
        const product = products.get(line.productId);
        if (!product || product.status !== 'active') return false;
        if (!hasVariants(product)) return productLevelStock(product) >= line.quantity;
        const variant = findVariant(product, line.variantSku);
        return variant ? warehouseQuantity(variant, whId) >= line.quantity : false;
      });
    return {
      warehouseId: whId,
      code: wh.code,
      name: normalizeBilingual(wh.name, wh.code),
      city: normalizeBilingual(wh.city, ''),
      hasAllItems,
    };
  });
}
