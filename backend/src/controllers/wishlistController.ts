/**
 * @file wishlistController.ts
 * @description Controller managing guest & authenticated wishlists: variant-level bookmarking,
 * stock-aware move-to-cart, guest-to-user sync, and public read-only wishlist sharing.
 */

import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import WishlistModel, { type WishlistDocument } from '../models/wishlist.model.ts';
import CartModel, { type CartDocument } from '../models/cart.model.ts';
import Product from '../../models/product.model.js';
import WarehouseModel from '../models/warehouse.model.ts';
import {
  computeActiveVariantStock,
  extractVariantSpecsMap,
  getActiveProductWithStock,
  pickDefaultVariant,
  resolveCartItemsAndTotals,
  resolveWishlistItems,
  roundMoney,
  type ProductLean,
} from '../services/cartPricingService.ts';

const ProductModel = Product as unknown as mongoose.Model<ProductLean>;

interface WishlistToggleBody {
  productId?: unknown;
  variantSku?: unknown;
  removeAllForProduct?: unknown;
}

interface MoveToCartBody {
  productId?: unknown;
  variantSku?: unknown;
  moveAll?: unknown;
}

interface WishlistSyncBody {
  items?: Array<{
    productId?: unknown;
    product?: unknown;
    variantSku?: unknown;
  }>;
}

async function getOrCreateOwnerWishlist(req: Request): Promise<WishlistDocument> {
  const userIdStr = req.user?.userId;
  const guestId = req.guestId;

  if (userIdStr && mongoose.Types.ObjectId.isValid(userIdStr)) {
    const userObjectId = new mongoose.Types.ObjectId(userIdStr);
    let userWishlist = await WishlistModel.findOne({ userId: userObjectId });
    if (!userWishlist) {
      userWishlist = new WishlistModel({ userId: userObjectId, items: [] });
    }

    if (guestId) {
      const guestWishlist = await WishlistModel.findOne({ guestId, userId: null });
      if (guestWishlist && guestWishlist.items.length > 0) {
        for (const gItem of guestWishlist.items) {
          const exists = userWishlist.items.some(
            (i) =>
              String(i.product) === String(gItem.product) &&
              i.variantSku.toLowerCase() === gItem.variantSku.toLowerCase(),
          );
          if (!exists) {
            userWishlist.items.push(gItem);
          }
        }
        await userWishlist.save();
        await WishlistModel.deleteOne({ _id: guestWishlist._id });
      }
    }
    return userWishlist;
  }

  let guestWishlist = guestId ? await WishlistModel.findOne({ guestId, userId: null }) : null;
  if (!guestWishlist) {
    guestWishlist = new WishlistModel({
      ...(guestId ? { guestId } : {}),
      items: [],
    });
  }
  return guestWishlist;
}

async function getOrCreateOwnerCartForMove(req: Request): Promise<CartDocument> {
  const userIdStr = req.user?.userId;
  const guestId = req.guestId;

  if (userIdStr && mongoose.Types.ObjectId.isValid(userIdStr)) {
    const userObjectId = new mongoose.Types.ObjectId(userIdStr);
    const existing = await CartModel.findOne({ userId: userObjectId });
    return existing || new CartModel({ userId: userObjectId, items: [] });
  }

  const existingGuest = guestId ? await CartModel.findOne({ guestId, userId: null }) : null;
  return existingGuest || new CartModel({ ...(guestId ? { guestId } : {}), items: [] });
}

/**
 * GET /api/wishlist
 */
export async function getWishlist(req: Request, res: Response): Promise<void> {
  try {
    const wishlist = await getOrCreateOwnerWishlist(req);
    const items = await resolveWishlistItems(wishlist.items);
    res.status(200).json({
      items,
      ...(wishlist.shareToken ? { shareToken: wishlist.shareToken } : {}),
      totalCount: items.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch wishlist';
    res.status(500).json({ message });
  }
}

/**
 * POST /api/wishlist/toggle
 * Allows bookmarking out-of-stock active products while rejecting draft/archived/missing products on add.
 * Removing an existing item always succeeds cleanly.
 */
export async function toggleWishlistItem(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as WishlistToggleBody;
    const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const requestedSku = typeof body.variantSku === 'string' ? body.variantSku.trim() : '';
    const removeAllForProduct = Boolean(body.removeAllForProduct);

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      res.status(400).json({ message: 'Valid productId is required' });
      return;
    }

    const wishlist = await getOrCreateOwnerWishlist(req);

    if (removeAllForProduct) {
      const beforeCount = wishlist.items.length;
      wishlist.items = wishlist.items.filter((i) => String(i.product) !== productId);
      if (wishlist.items.length !== beforeCount) {
        await wishlist.save();
        const items = await resolveWishlistItems(wishlist.items);
        res.status(200).json({
          action: 'removed',
          items,
          ...(wishlist.shareToken ? { shareToken: wishlist.shareToken } : {}),
          totalCount: items.length,
        });
        return;
      }
    }

    if (requestedSku) {
      const existingIdx = wishlist.items.findIndex(
        (i) =>
          String(i.product) === productId &&
          i.variantSku.toLowerCase() === requestedSku.toLowerCase(),
      );
      if (existingIdx !== -1) {
        wishlist.items.splice(existingIdx, 1);
        await wishlist.save();
        const items = await resolveWishlistItems(wishlist.items);
        res.status(200).json({
          action: 'removed',
          items,
          ...(wishlist.shareToken ? { shareToken: wishlist.shareToken } : {}),
          totalCount: items.length,
        });
        return;
      }
    }

    // Adding a new entry (verify product exists & is active; out-of-stock active products are allowed)
    const [product, activeWarehouses] = await Promise.all([
      ProductModel.findById(productId).lean(),
      WarehouseModel.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
    ]);

    if (!product) {
      // If product was deleted but somehow still in wishlist without SKU specified, remove it cleanly
      const hadEntries = wishlist.items.some((i) => String(i.product) === productId);
      if (hadEntries) {
        wishlist.items = wishlist.items.filter((i) => String(i.product) !== productId);
        await wishlist.save();
        const items = await resolveWishlistItems(wishlist.items);
        res.status(200).json({
          action: 'removed',
          items,
          ...(wishlist.shareToken ? { shareToken: wishlist.shareToken } : {}),
          totalCount: items.length,
        });
        return;
      }
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    if (product.status !== 'active') {
      const hadEntries = wishlist.items.some((i) => String(i.product) === productId);
      if (hadEntries && !requestedSku) {
        wishlist.items = wishlist.items.filter((i) => String(i.product) !== productId);
        await wishlist.save();
        const items = await resolveWishlistItems(wishlist.items);
        res.status(200).json({
          action: 'removed',
          items,
          ...(wishlist.shareToken ? { shareToken: wishlist.shareToken } : {}),
          totalCount: items.length,
        });
        return;
      }
      res.status(410).json({ available: false, message: 'Product no longer available' });
      return;
    }

    let finalSku = requestedSku;
    if (finalSku) {
      const check = computeActiveVariantStock(product, finalSku, activeWarehouses);
      if (!check.variantExists) {
        res.status(404).json({ message: 'Product variant not found' });
        return;
      }
      finalSku = check.variant?.sku || finalSku;
    } else {
      finalSku = pickDefaultVariant(product, activeWarehouses).sku;
    }

    const dupIdx = wishlist.items.findIndex(
      (i) =>
        String(i.product) === productId &&
        i.variantSku.toLowerCase() === finalSku.toLowerCase(),
    );

    let action: 'added' | 'removed' = 'added';
    if (dupIdx !== -1) {
      wishlist.items.splice(dupIdx, 1);
      action = 'removed';
    } else {
      wishlist.items.push({
        product: new mongoose.Types.ObjectId(productId),
        variantSku: finalSku,
        addedAt: new Date(),
      });
    }

    await wishlist.save();
    const items = await resolveWishlistItems(wishlist.items);
    res.status(200).json({
      action,
      variantSku: finalSku,
      items,
      ...(wishlist.shareToken ? { shareToken: wishlist.shareToken } : {}),
      totalCount: items.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update wishlist';
    res.status(500).json({ message });
  }
}

/**
 * POST /api/wishlist/sync
 */
export async function syncWishlist(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as WishlistSyncBody;
    const wishlist = await getOrCreateOwnerWishlist(req);
    const incoming = Array.isArray(body.items) ? body.items : [];
    const activeWarehouses = await WarehouseModel.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    for (const raw of incoming) {
      const productId =
        typeof raw.productId === 'string'
          ? raw.productId.trim()
          : typeof raw.product === 'string'
            ? raw.product.trim()
            : '';
      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) continue;

      const product = await ProductModel.findById(productId).lean();
      if (!product || product.status !== 'active') continue;

      const requestedSku = typeof raw.variantSku === 'string' ? raw.variantSku.trim() : '';
      const sku = requestedSku
        ? computeActiveVariantStock(product, requestedSku, activeWarehouses).variant?.sku || ''
        : pickDefaultVariant(product, activeWarehouses).sku;
      if (!sku) continue;

      const exists = wishlist.items.some(
        (i) => String(i.product) === productId && i.variantSku.toLowerCase() === sku.toLowerCase(),
      );
      if (!exists) {
        wishlist.items.push({
          product: new mongoose.Types.ObjectId(productId),
          variantSku: sku,
          addedAt: new Date(),
        });
      }
    }

    await wishlist.save();
    const items = await resolveWishlistItems(wishlist.items);
    res.status(200).json({
      items,
      ...(wishlist.shareToken ? { shareToken: wishlist.shareToken } : {}),
      totalCount: items.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to sync wishlist';
    res.status(500).json({ message });
  }
}

/**
 * POST /api/wishlist/move-to-cart
 * Moves a single wishlist item or all active in-stock items to the user's/guest's cart.
 */
export async function moveWishlistToCart(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as MoveToCartBody;
    const moveAll = Boolean(body.moveAll);
    const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
    const variantSku = typeof body.variantSku === 'string' ? body.variantSku.trim() : '';

    const wishlist = await getOrCreateOwnerWishlist(req);
    const cart = await getOrCreateOwnerCartForMove(req);

    const targets = moveAll
      ? [...wishlist.items]
      : wishlist.items.filter(
          (i) =>
            String(i.product) === productId &&
            (!variantSku || i.variantSku.toLowerCase() === variantSku.toLowerCase()),
        );

    if (!moveAll && targets.length === 0) {
      res.status(404).json({ message: 'Wishlist item not found' });
      return;
    }

    let movedCount = 0;
    let skippedUnavailable = 0;
    let skippedOutOfStock = 0;

    const movedKeys = new Set<string>();

    for (const target of targets) {
      const lookup = await getActiveProductWithStock(String(target.product), target.variantSku);
      if (lookup.status !== 200) {
        skippedUnavailable += 1;
        continue;
      }
      if (lookup.availableStock <= 0) {
        skippedOutOfStock += 1;
        continue;
      }

      const skuLower = lookup.variantSku.toLowerCase();
      const existing = cart.items.find(
        (c) => String(c.product) === String(target.product) && c.variantSku.toLowerCase() === skuLower,
      );
      if (existing) {
        existing.quantity = Math.min(existing.quantity + 1, lookup.availableStock);
        existing.priceAtAddition = lookup.unitPrice;
      } else {
        cart.items.push({
          product: target.product,
          variantSku: lookup.variantSku,
          selectedSpecs: extractVariantSpecsMap(lookup.variant),
          quantity: 1,
          priceAtAddition: roundMoney(lookup.unitPrice),
        });
      }
      movedCount += 1;
      movedKeys.add(`${String(target.product)}::${skuLower}`);
    }

    if (movedCount > 0) {
      if (!moveAll) {
        wishlist.items = wishlist.items.filter(
          (i) => !movedKeys.has(`${String(i.product)}::${i.variantSku.toLowerCase()}`),
        );
        await wishlist.save();
      }
      await cart.save();
    }

    const [wishlistItems, cartPayload] = await Promise.all([
      resolveWishlistItems(wishlist.items),
      resolveCartItemsAndTotals(cart.items),
    ]);

    res.status(200).json({
      movedCount,
      skippedUnavailable,
      skippedOutOfStock,
      wishlist: {
        items: wishlistItems,
        ...(wishlist.shareToken ? { shareToken: wishlist.shareToken } : {}),
        totalCount: wishlistItems.length,
      },
      cart: {
        items: cartPayload.items,
        totals: cartPayload.totals,
        warnings: cartPayload.warnings,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to move wishlist items to cart';
    res.status(500).json({ message });
  }
}

/**
 * POST /api/wishlist/share
 * Generates or returns the persistent live shareToken for the caller's wishlist.
 */
export async function createWishlistShareToken(req: Request, res: Response): Promise<void> {
  try {
    const wishlist = await getOrCreateOwnerWishlist(req);
    if (wishlist.items.length === 0) {
      res.status(400).json({ message: 'Cannot share an empty wishlist' });
      return;
    }

    if (!wishlist.shareToken) {
      wishlist.shareToken = `KZ-WL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      await wishlist.save();
    }

    res.status(200).json({
      shareToken: wishlist.shareToken,
      shareUrl: `/wishlist/share/${wishlist.shareToken}`,
      itemsCount: wishlist.items.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate wishlist share link';
    res.status(500).json({ message });
  }
}

/**
 * GET /api/wishlist/share/:token
 * Public read-only endpoint returning live wishlist items with unavailable-item fallbacks.
 */
export async function getSharedWishlist(req: Request, res: Response): Promise<void> {
  try {
    const token = typeof req.params.token === 'string' ? req.params.token.trim() : '';
    if (!token) {
      res.status(400).json({ message: 'Share token is required' });
      return;
    }

    const wishlist = await WishlistModel.findOne({ shareToken: token }).lean();
    if (!wishlist) {
      res.status(404).json({ message: 'Shared wishlist not found' });
      return;
    }

    const items = await resolveWishlistItems(wishlist.items);
    const availableCount = items.filter((i) => i.isAvailable).length;
    const unavailableCount = items.length - availableCount;

    res.status(200).json({
      type: 'wishlist',
      shareToken: token,
      items,
      totalCount: items.length,
      availableCount,
      unavailableCount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load shared wishlist';
    res.status(500).json({ message });
  }
}
