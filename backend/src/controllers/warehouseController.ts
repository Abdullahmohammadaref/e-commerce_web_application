/**
 * @file warehouseController.ts
 * @description Strictly typed CRUD controller managing store warehouses defined in Business Settings.
 * Handles automatic unique code generation and safe product stock recalculation on deletion.
 */

import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import WarehouseModel, { type BilingualWarehouseText } from '../models/warehouse.model.ts';

interface WarehouseProductVariant {
  warehouseStock?: Array<{
    warehouseId?: mongoose.Types.ObjectId | string;
    code?: string;
    quantity?: number;
  }>;
}

interface WarehouseProductDoc {
  _id: mongoose.Types.ObjectId;
  variants?: WarehouseProductVariant[];
  stock?: number;
}

interface CreateWarehouseBody {
  code?: unknown;
  name?: unknown;
  city?: unknown;
  shortCode?: unknown;
  district?: unknown;
  street?: unknown;
  buildingNumber?: unknown;
  postCode?: unknown;
  additionalNumber?: unknown;
  workingNotes?: unknown;
  location?: unknown;
  otoPickupLocationCode?: unknown;
  isActive?: unknown;
  sortOrder?: unknown;
}

function parseOptionalString(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function parseShortCode(val: unknown): { value: string; valid: boolean } {
  if (typeof val !== 'string') return { value: '', valid: true };
  const cleaned = val.replace(/\s+/g, '').toUpperCase();
  if (!cleaned) return { value: '', valid: true };
  return { value: cleaned, valid: /^[A-Z]{4}\d{4}$/.test(cleaned) };
}

function parseLocationPoint(val: unknown): { lat: number; lng: number } | null {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return null;
  const obj = val as { lat?: unknown; lng?: unknown };
  const lat = Number(obj.lat);
  const lng = Number(obj.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function parseBilingualText(
  raw: unknown,
  fallbackIfPlain = '',
): BilingualWarehouseText {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as { ar?: unknown; en?: unknown };
    return {
      ar: typeof obj.ar === 'string' ? obj.ar.trim() : '',
      en: typeof obj.en === 'string' ? obj.en.trim() : '',
    };
  }
  if (typeof raw === 'string' && raw.trim()) {
    const trimmed = raw.trim();
    return { ar: trimmed, en: trimmed };
  }
  return { ar: fallbackIfPlain, en: fallbackIfPlain };
}

function slugifyCode(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

async function generateUniqueWarehouseCode(baseRaw: string): Promise<string> {
  const base = slugifyCode(baseRaw) || `wh_${Date.now()}`;
  let candidate = base;
  let suffix = 2;
  while (await WarehouseModel.exists({ code: candidate })) {
    candidate = `${base}_${suffix}`;
    suffix += 1;
  }
  return candidate;
}

/**
 * GET /api/settings/warehouses
 */
export async function readWarehouses(req: Request, res: Response): Promise<void> {
  try {
    const isStaff = Boolean(req.user && ['employee', 'manager', 'admin'].includes(req.user.role));
    const activeOnly = req.query.activeOnly === 'true';

    // Public storefront callers may read active warehouses only; inactive/full list requires staff role
    if (!isStaff && !activeOnly) {
      if (!req.user) {
        res.status(401).json({ message: 'Authentication required' });
      } else {
        res.status(403).json({ message: 'Access restricted to staff accounts' });
      }
      return;
    }

    const filter: { isActive?: boolean } = {};
    if (activeOnly || !isStaff) {
      filter.isActive = true;
    }
    const warehouses = await WarehouseModel.find(filter).sort({ sortOrder: 1, createdAt: 1 }).lean();
    res.status(200).json(warehouses);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load warehouses';
    res.status(500).json({ message });
  }
}

/**
 * POST /api/settings/warehouses
 */
export async function createWarehouse(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as CreateWarehouseBody;
    const name = parseBilingualText(body.name);
    if (!name.en || !name.ar) {
      res.status(400).json({ message: 'Warehouse name in both English and Arabic is required' });
      return;
    }

    const city = parseBilingualText(body.city);
    const shortCodeParsed = parseShortCode(body.shortCode);
    if (!shortCodeParsed.valid) {
      res.status(400).json({ message: 'Invalid Saudi National Address short code format (e.g. RRRD2929)' });
      return;
    }

    const explicitCode = typeof body.code === 'string' ? slugifyCode(body.code) : '';
    let finalCode: string;

    if (explicitCode) {
      const existing = await WarehouseModel.exists({ code: explicitCode });
      if (existing) {
        res.status(400).json({ message: `Warehouse code "${explicitCode}" already exists` });
        return;
      }
      finalCode = explicitCode;
    } else {
      finalCode = await generateUniqueWarehouseCode(name.en);
    }

    const sortOrder =
      body.sortOrder !== undefined && !Number.isNaN(Number(body.sortOrder))
        ? Number(body.sortOrder)
        : await WarehouseModel.countDocuments();

    const created = await WarehouseModel.create({
      code: finalCode,
      name,
      city,
      shortCode: shortCodeParsed.value,
      district: parseOptionalString(body.district),
      street: parseOptionalString(body.street),
      buildingNumber: parseOptionalString(body.buildingNumber),
      postCode: parseOptionalString(body.postCode),
      additionalNumber: parseOptionalString(body.additionalNumber),
      workingNotes: parseBilingualText(body.workingNotes),
      location: parseLocationPoint(body.location),
      otoPickupLocationCode: parseOptionalString(body.otoPickupLocationCode),
      isActive: body.isActive === undefined ? true : Boolean(body.isActive),
      sortOrder,
    });

    res.status(201).json(created);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create warehouse';
    res.status(500).json({ message });
  }
}

/**
 * PUT /api/settings/warehouses/:warehouseId
 */
export async function updateWarehouse(req: Request, res: Response): Promise<void> {
  try {
    const warehouseId = String(req.params.warehouseId || '');
    if (!mongoose.Types.ObjectId.isValid(warehouseId)) {
      res.status(400).json({ message: 'Invalid warehouse ID' });
      return;
    }

    const warehouse = await WarehouseModel.findById(warehouseId);
    if (!warehouse) {
      res.status(404).json({ message: 'Warehouse not found' });
      return;
    }

    const body = (req.body || {}) as CreateWarehouseBody;
    if (body.name !== undefined) {
      const parsedName = parseBilingualText(body.name);
      if (!parsedName.en || !parsedName.ar) {
        res.status(400).json({ message: 'Warehouse name in both English and Arabic is required' });
        return;
      }
      warehouse.name = parsedName;
    }

    if (body.city !== undefined) {
      warehouse.city = parseBilingualText(body.city);
    }

    if (body.shortCode !== undefined) {
      const shortCodeParsed = parseShortCode(body.shortCode);
      if (!shortCodeParsed.valid) {
        res.status(400).json({ message: 'Invalid Saudi National Address short code format (e.g. RRRD2929)' });
        return;
      }
      warehouse.shortCode = shortCodeParsed.value;
    }

    if (body.district !== undefined) warehouse.district = parseOptionalString(body.district);
    if (body.street !== undefined) warehouse.street = parseOptionalString(body.street);
    if (body.buildingNumber !== undefined) warehouse.buildingNumber = parseOptionalString(body.buildingNumber);
    if (body.postCode !== undefined) warehouse.postCode = parseOptionalString(body.postCode);
    if (body.additionalNumber !== undefined) {
      warehouse.additionalNumber = parseOptionalString(body.additionalNumber);
    }
    if (body.workingNotes !== undefined) {
      warehouse.workingNotes = parseBilingualText(body.workingNotes);
    }
    if (body.location !== undefined) {
      warehouse.location = parseLocationPoint(body.location);
    }
    if (body.otoPickupLocationCode !== undefined) {
      warehouse.otoPickupLocationCode = parseOptionalString(body.otoPickupLocationCode);
    }

    if (body.isActive !== undefined) {
      warehouse.isActive = Boolean(body.isActive);
    }

    if (body.sortOrder !== undefined && !Number.isNaN(Number(body.sortOrder))) {
      warehouse.sortOrder = Number(body.sortOrder);
    }

    await warehouse.save();
    res.status(200).json(warehouse);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update warehouse';
    res.status(500).json({ message });
  }
}

/**
 * DELETE /api/settings/warehouses/:warehouseId
 */
export async function deleteWarehouse(req: Request, res: Response): Promise<void> {
  try {
    const warehouseId = String(req.params.warehouseId || '');
    if (!mongoose.Types.ObjectId.isValid(warehouseId)) {
      res.status(400).json({ message: 'Invalid warehouse ID' });
      return;
    }

    const deleted = await WarehouseModel.findByIdAndDelete(warehouseId);
    if (!deleted) {
      res.status(404).json({ message: 'Warehouse not found' });
      return;
    }

    // Remove deleted warehouse entries from all product variants and recompute aggregate product stock
    const ProductModel = mongoose.models.Product as mongoose.Model<WarehouseProductDoc> | undefined;
    if (ProductModel) {
      const targetIdStr = String(deleted._id);
      const targetCode = deleted.code;
      const affected = await ProductModel.find({
        $or: [
          { 'variants.warehouseStock.warehouseId': deleted._id },
          { 'variants.warehouseStock.code': targetCode },
        ],
      }).lean();

      for (const prod of affected) {
        const nextVariants = (prod.variants || []).map((v) => {
          const filteredWs = (v.warehouseStock || []).filter(
            (entry) => String(entry.warehouseId || '') !== targetIdStr && entry.code !== targetCode,
          );
          return {
            ...v,
            warehouseStock: filteredWs,
          };
        });

        const nextTotalStock = nextVariants.reduce((sum, v) => {
          const rowSum = (v.warehouseStock || []).reduce(
            (s, entry) => s + Math.max(0, Number(entry.quantity) || 0),
            0,
          );
          return sum + rowSum;
        }, 0);

        await ProductModel.collection.updateOne(
          { _id: prod._id },
          { $set: { variants: nextVariants, stock: nextTotalStock } },
        );
      }
    }

    res.status(200).json({ message: 'Warehouse deleted successfully' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete warehouse';
    res.status(500).json({ message });
  }
}
