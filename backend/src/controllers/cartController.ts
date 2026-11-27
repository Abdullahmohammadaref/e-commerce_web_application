/**
 * @file cartController.ts
 * @description Controller managing guest & authenticated shopping carts: reading with live stock
 * validation and Option B ZATCA VAT totals, adding/updating/removing items, merging guest carts
 * on sync, and generating immutable shared cart snapshots.
 */

import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import CartModel, { SharedCartModel, type CartDocument } from '../models/cart.model.ts';
import {
  getActiveProductWithStock,
  resolveCartItemsAndTotals,
} from '../services/cartPricingService.ts';

interface CartItemMutationBody {
  productId?: unknown;
  variantSku?: unknown;
  quantity?: unknown;
  selectedSpecs?: unknown;
}

interface CartSyncBody {
  items?: Array<{
    productId?: unknown;
    product?: unknown;
    variantSku?: unknown;
    quantity?: unknown;
    selectedSpecs?: unknown;
  }>;
}

function parseSelectedSpecs(raw: unknown): Record<string, string | number | boolean> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      out[k.trim().toLowerCase()] = v;
    }
  }
  return out;
}

/**
 * Resolves the caller's Cart document. If the caller is authenticated AND also holds a guest
 * session with unmerged cart items, merges those guest items cleanly into the user cart.
 */
async function getOrCreateOwnerCart(req: Request): Promise<CartDocument> {
  const userIdStr = req.user?.userId;
  const guestId = req.guestId;

  if (userIdStr && mongoose.Types.ObjectId.isValid(userIdStr)) {
    const userObjectId = new mongoose.Types.ObjectId(userIdStr);
    let userCart = await CartModel.findOne({ userId: userObjectId });
    if (!userCart) {
      userCart = new CartModel({ userId: userObjectId, items: [] });
    }

    if (guestId) {
      const guestCart = await CartModel.findOne({ guestId, userId: null });
      if (guestCart && guestCart.items.length > 0) {
        for (const gItem of guestCart.items) {
          const existing = userCart.items.find(
            (i) =>
              String(i.product) === String(gItem.product) &&
              i.variantSku.toLowerCase() === gItem.variantSku.toLowerCase(),
          );
          if (existing) {
            existing.quantity += gItem.quantity;
          } else {
            userCart.items.push(gItem);
          }
        }
        await userCart.save();
        await CartModel.deleteOne({ _id: guestCart._id });
      }
    }
    return userCart;
  }

  let guestCart = guestId ? await CartModel.findOne({ guestId, userId: null }) : null;
  if (!guestCart) {
    guestCart = new CartModel({
      ...(guestId ? { guestId } : {}),
      items: [],
    });
  }
  return guestCart;
}

async function buildAndPersistResolvedCart(cart: CartDocument) {
  const resolved = await resolveCartItemsAndTotals(cart.items);

  if (resolved.clampedUpdates.length > 0) {
    let changed = false;
    for (const upd of resolved.clampedUpdates) {
      const target = cart.items.find(
        (i) =>
          String(i.product) === upd.productId &&
          i.variantSku.toLowerCase() === upd.variantSku.toLowerCase(),
      );
      if (target && target.quantity !== upd.nextQuantity) {
        target.quantity = upd.nextQuantity;
        changed = true;
      }
    }
    if (changed && !cart.isNew) {
      await cart.save();
    }
  }

  return {
    items: resolved.items,
    totals: resolved.totals,
    warnings: resolved.warnings,
  };
}

/**
 * GET /api/cart
 */
export async function getCart(req: Request, res: Response): Promise<void> {
  try {
    const cart = await getOrCreateOwnerCart(req);
    const payload = await buildAndPersistResolvedCart(cart);
    res.status(200).json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch cart';
    res.status(500).json({ message });
  }
}

/**
 * POST /api/cart/items
 */
export async function addToCart(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as CartItemMutationBody;
    const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const requestedSku = typeof body.variantSku === 'string' ? body.variantSku.trim() : '';
    const quantity = Math.max(1, Math.floor(Number(body.quantity ?? 1) || 1));

    if (!productId) {
      res.status(400).json({ message: 'productId is required' });
      return;
    }

    const lookup = await getActiveProductWithStock(productId, requestedSku || undefined);
    if (lookup.status === 404) {
      res.status(404).json({ message: lookup.message });
      return;
    }
    if (lookup.status === 410) {
      res.status(410).json({ available: false, message: lookup.message });
      return;
    }

    if (lookup.availableStock <= 0) {
      res.status(400).json({
        message: 'This variant is currently out of stock',
        code: 'OUT_OF_STOCK',
        availableStock: 0,
      });
      return;
    }

    const cart = await getOrCreateOwnerCart(req);
    const skuLower = lookup.variantSku.toLowerCase();
    const existing = cart.items.find(
      (i) => String(i.product) === productId && i.variantSku.toLowerCase() === skuLower,
    );

    const customSpecs = parseSelectedSpecs(body.selectedSpecs);
    const mergedSpecs = { ...customSpecs, ...lookup.selectedSpecs };
    let clamped = false;

    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (nextQty > lookup.availableStock) {
        existing.quantity = lookup.availableStock;
        clamped = true;
      } else {
        existing.quantity = nextQty;
      }
      existing.selectedSpecs = mergedSpecs;
      existing.priceAtAddition = lookup.unitPrice;
    } else {
      const initialQty = Math.min(quantity, lookup.availableStock);
      if (quantity > lookup.availableStock) clamped = true;
      cart.items.push({
        product: new mongoose.Types.ObjectId(productId),
        variantSku: lookup.variantSku,
        selectedSpecs: mergedSpecs,
        quantity: initialQty,
        priceAtAddition: lookup.unitPrice,
      });
    }

    await cart.save();
    const payload = await buildAndPersistResolvedCart(cart);
    if (clamped && !payload.warnings.some((w) => w.includes('Adjusted quantity'))) {
      payload.warnings.push(
        `Quantity for ${lookup.variantSku} clamped to available stock (${lookup.availableStock})`,
      );
    }
    res.status(200).json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to add item to cart';
    res.status(500).json({ message });
  }
}

/**
 * PUT /api/cart/items/:variantSku
 */
export async function updateCartItemQuantity(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as CartItemMutationBody;
    const paramSku = typeof req.params.variantSku === 'string' ? decodeURIComponent(req.params.variantSku) : '';
    const variantSku = (typeof body.variantSku === 'string' ? body.variantSku : paramSku).trim();
    const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const quantity = Math.floor(Number(body.quantity ?? 1));

    if (!variantSku) {
      res.status(400).json({ message: 'variantSku is required' });
      return;
    }

    const cart = await getOrCreateOwnerCart(req);
    const idx = cart.items.findIndex(
      (i) =>
        i.variantSku.toLowerCase() === variantSku.toLowerCase() &&
        (!productId || String(i.product) === productId),
    );

    if (idx === -1) {
      res.status(404).json({ message: 'Cart item not found' });
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      cart.items.splice(idx, 1);
      await cart.save();
      const payload = await buildAndPersistResolvedCart(cart);
      res.status(200).json(payload);
      return;
    }

    const targetItem = cart.items[idx];
    if (!targetItem) {
      res.status(404).json({ message: 'Cart item not found' });
      return;
    }

    const lookup = await getActiveProductWithStock(String(targetItem.product), targetItem.variantSku);
    if (lookup.status === 404 || lookup.status === 410) {
      res.status(lookup.status).json({ available: false, message: lookup.message });
      return;
    }

    if (lookup.availableStock <= 0) {
      res.status(400).json({
        message: 'This variant is currently out of stock',
        code: 'OUT_OF_STOCK',
        availableStock: 0,
      });
      return;
    }

    const nextQty = Math.min(quantity, lookup.availableStock);
    const clamped = quantity > lookup.availableStock;
    targetItem.quantity = nextQty;
    targetItem.priceAtAddition = lookup.unitPrice;
    await cart.save();

    const payload = await buildAndPersistResolvedCart(cart);
    if (clamped) {
      payload.warnings.push(
        `Quantity for ${targetItem.variantSku} clamped to available stock (${lookup.availableStock})`,
      );
    }
    res.status(200).json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update cart item';
    res.status(500).json({ message });
  }
}

/**
 * DELETE /api/cart/items/:variantSku
 */
export async function removeCartItem(req: Request, res: Response): Promise<void> {
  try {
    const paramSku = typeof req.params.variantSku === 'string' ? decodeURIComponent(req.params.variantSku) : '';
    const productId = typeof req.query.productId === 'string' ? req.query.productId.trim() : '';

    if (!paramSku) {
      res.status(400).json({ message: 'variantSku is required' });
      return;
    }

    const cart = await getOrCreateOwnerCart(req);
    cart.items = cart.items.filter(
      (i) =>
        !(
          i.variantSku.toLowerCase() === paramSku.toLowerCase() &&
          (!productId || String(i.product) === productId)
        ),
    );
    await cart.save();
    const payload = await buildAndPersistResolvedCart(cart);
    res.status(200).json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to remove item from cart';
    res.status(500).json({ message });
  }
}

/**
 * DELETE /api/cart
 */
export async function clearCart(req: Request, res: Response): Promise<void> {
  try {
    const cart = await getOrCreateOwnerCart(req);
    cart.items = [];
    await cart.save();
    const payload = await buildAndPersistResolvedCart(cart);
    res.status(200).json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to clear cart';
    res.status(500).json({ message });
  }
}

/**
 * POST /api/cart/sync
 * Reconciles client-side items with the persistent server cart and validates live stock.
 */
export async function syncCart(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as CartSyncBody;
    const cart = await getOrCreateOwnerCart(req);
    const incoming = Array.isArray(body.items) ? body.items : [];

    for (const raw of incoming) {
      const productId =
        typeof raw.productId === 'string'
          ? raw.productId.trim()
          : typeof raw.product === 'string'
            ? raw.product.trim()
            : '';
      const sku = typeof raw.variantSku === 'string' ? raw.variantSku.trim() : '';
      const qty = Math.max(1, Math.floor(Number(raw.quantity ?? 1) || 1));

      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) continue;
      const lookup = await getActiveProductWithStock(productId, sku || undefined);
      if (lookup.status !== 200 || lookup.availableStock <= 0) continue;

      const existing = cart.items.find(
        (i) =>
          String(i.product) === productId &&
          i.variantSku.toLowerCase() === lookup.variantSku.toLowerCase(),
      );
      if (existing) {
        existing.quantity = Math.min(Math.max(existing.quantity, qty), lookup.availableStock);
        existing.priceAtAddition = lookup.unitPrice;
      } else {
        cart.items.push({
          product: new mongoose.Types.ObjectId(productId),
          variantSku: lookup.variantSku,
          selectedSpecs: { ...parseSelectedSpecs(raw.selectedSpecs), ...lookup.selectedSpecs },
          quantity: Math.min(qty, lookup.availableStock),
          priceAtAddition: lookup.unitPrice,
        });
      }
    }

    await cart.save();
    const payload = await buildAndPersistResolvedCart(cart);
    res.status(200).json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to sync cart';
    res.status(500).json({ message });
  }
}

/**
 * POST /api/cart/share
 * Creates an immutable SharedCart snapshot token so clearing/ordering the sender's cart never blanks the link.
 */
export async function createCartShareToken(req: Request, res: Response): Promise<void> {
  try {
    const cart = await getOrCreateOwnerCart(req);
    if (cart.items.length === 0) {
      res.status(400).json({ message: 'Cannot share an empty cart' });
      return;
    }

    const shareToken = `KZ-CT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const userObjectId =
      req.user?.userId && mongoose.Types.ObjectId.isValid(req.user.userId)
        ? new mongoose.Types.ObjectId(req.user.userId)
        : null;

    await SharedCartModel.create({
      shareToken,
      createdByGuestId: req.guestId || '',
      createdByUserId: userObjectId,
      items: cart.items.map((item) => ({
        product: item.product,
        variantSku: item.variantSku,
        selectedSpecs: item.selectedSpecs || {},
        quantity: item.quantity,
        priceAtAddition: item.priceAtAddition,
      })),
    });

    res.status(201).json({
      shareToken,
      shareUrl: `/cart/share/${shareToken}`,
      itemsCount: cart.items.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate cart share link';
    res.status(500).json({ message });
  }
}

/**
 * GET /api/cart/share/:token
 * Public read-only endpoint returning live availability, stock, and totals for a shared cart snapshot.
 */
export async function getSharedCart(req: Request, res: Response): Promise<void> {
  try {
    const token = typeof req.params.token === 'string' ? req.params.token.trim() : '';
    if (!token) {
      res.status(400).json({ message: 'Share token is required' });
      return;
    }

    const snapshot = await SharedCartModel.findOne({ shareToken: token }).lean();
    if (!snapshot) {
      res.status(404).json({ message: 'Shared cart not found or expired' });
      return;
    }

    const resolved = await resolveCartItemsAndTotals(snapshot.items);
    const availableCount = resolved.items.filter((i) => i.isAvailable).length;
    const unavailableCount = resolved.items.length - availableCount;

    res.status(200).json({
      type: 'cart',
      shareToken: snapshot.shareToken,
      items: resolved.items,
      totalCount: resolved.items.length,
      availableCount,
      unavailableCount,
      totals: resolved.totals,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load shared cart';
    res.status(500).json({ message });
  }
}
