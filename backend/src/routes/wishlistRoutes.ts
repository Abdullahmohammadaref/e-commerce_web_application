/**
 * @file wishlistRoutes.ts
 * @description Express router for /api/wishlist endpoints supporting guest sessions, authenticated users,
 * move-to-cart actions, and accountless public wishlist sharing.
 */

import express from 'express';
import { optionalAuth } from '../middlewares/authMiddleware.ts';
import {
  createWishlistShareToken,
  getSharedWishlist,
  getWishlist,
  moveWishlistToCart,
  syncWishlist,
  toggleWishlistItem,
} from '../controllers/wishlistController.ts';

const router = express.Router();

// Public shared wishlist endpoint (no account required)
router.get('/share/:token', getSharedWishlist);

// Hybrid guest/authenticated wishlist operations
router.get('/', optionalAuth, getWishlist);
router.post('/toggle', optionalAuth, toggleWishlistItem);
router.post('/sync', optionalAuth, syncWishlist);
router.post('/move-to-cart', optionalAuth, moveWishlistToCart);
router.post('/share', optionalAuth, createWishlistShareToken);

export default router;
