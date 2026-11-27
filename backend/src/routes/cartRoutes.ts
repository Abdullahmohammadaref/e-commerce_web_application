/**
 * @file cartRoutes.ts
 * @description Express router for /api/cart endpoints supporting guest sessions, authenticated users,
 * real-time active-warehouse stock validation, and public read-only shared cart snapshots.
 */

import express from 'express';
import { optionalAuth } from '../middlewares/authMiddleware.ts';
import {
  addToCart,
  clearCart,
  createCartShareToken,
  getCart,
  getSharedCart,
  removeCartItem,
  syncCart,
  updateCartItemQuantity,
} from '../controllers/cartController.ts';

const router = express.Router();

// Public shared cart snapshot endpoint (no account required)
router.get('/share/:token', getSharedCart);

// Hybrid guest/authenticated cart operations
router.get('/', optionalAuth, getCart);
router.post('/items', optionalAuth, addToCart);
router.put('/items/:variantSku', optionalAuth, updateCartItemQuantity);
router.delete('/items/:variantSku', optionalAuth, removeCartItem);
router.delete('/', optionalAuth, clearCart);
router.post('/sync', optionalAuth, syncCart);
router.post('/share', optionalAuth, createCartShareToken);

export default router;
