/**
 * @file brandRoutes.js
 * @description Express routes for lighting manufacturer partner brands (list, details, admin CRUD).
 */

import express from 'express';
import { mediaUpload, processProductMediaMiddleware } from '../middlewares/handleImageUpload.js';
import {
  readBrands,
  readBrand,
  createBrand,
  updateBrand,
  deleteBrand
} from '../controllers/brandController.js';
import { requireAuth, requireStaff } from '../src/middlewares/authMiddleware.ts';

const router = express.Router();

// Public brand routes
router.get('/', readBrands);
router.get('/read-brands', readBrands); // Legacy compatibility
router.get('/:idOrSlug', readBrand);

// Staff/Admin CRUD routes
router.post(
  '/',
  requireAuth,
  requireStaff,
  mediaUpload.single('image'),
  processProductMediaMiddleware,
  createBrand
);
router.post(
  '/create-brand',
  requireAuth,
  requireStaff,
  mediaUpload.single('image'),
  processProductMediaMiddleware,
  createBrand
);

router.put(
  '/:id',
  requireAuth,
  requireStaff,
  mediaUpload.single('image'),
  processProductMediaMiddleware,
  updateBrand
);
router.put(
  '/update-brand/:brandId',
  requireAuth,
  requireStaff,
  mediaUpload.single('image'),
  processProductMediaMiddleware,
  updateBrand
);

router.delete('/:id', requireAuth, requireStaff, deleteBrand);
router.delete('/delete-brand/:brandId', requireAuth, requireStaff, deleteBrand);

export default router;
