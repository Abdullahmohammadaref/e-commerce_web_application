/**
 * @file categoryRoutes.js
 * @description Express routes for 2-tier catalog categories (tree, flat list, details, admin CRUD).
 */

import express from 'express';
import { mediaUpload, processProductMediaMiddleware } from '../middlewares/handleImageUpload.js';
import {
  getCategoriesTree,
  getEffectiveTemplate,
  readCategories,
  readCategory,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { requireAuth, requireStaff } from '../src/middlewares/authMiddleware.ts';

const router = express.Router();

// Public taxonomy routes
router.get('/tree', getCategoriesTree);
router.get('/effective-template', getEffectiveTemplate);
router.get('/', readCategories);
router.get('/read-categories', readCategories); // Legacy compatibility
router.get('/:idOrSlug', readCategory);

// Staff/Admin CRUD routes
router.post(
  '/',
  requireAuth,
  requireStaff,
  mediaUpload.single('image'),
  processProductMediaMiddleware,
  createCategory
);
router.post(
  '/create-category',
  requireAuth,
  requireStaff,
  mediaUpload.single('image'),
  processProductMediaMiddleware,
  createCategory
);

router.put(
  '/:id',
  requireAuth,
  requireStaff,
  mediaUpload.single('image'),
  processProductMediaMiddleware,
  updateCategory
);
router.put(
  '/update-category/:categoryId',
  requireAuth,
  requireStaff,
  mediaUpload.single('image'),
  processProductMediaMiddleware,
  updateCategory
);

router.delete('/:id', requireAuth, requireStaff, deleteCategory);
router.delete('/delete-category/:categoryId', requireAuth, requireStaff, deleteCategory);

export default router;
