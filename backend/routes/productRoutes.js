/**
 * @file productRoutes.js
 * @description Express routes for lighting catalog discovery, live typeahead search,
 * and staff product specification / inventory matrix management.
 */

import express from 'express';
import { mediaUpload, processProductMediaMiddleware } from '../middlewares/handleImageUpload.js';
import {
  readProducts,
  searchProducts,
  readProduct,
  createProduct,
  updateProduct,
  quickUpdateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { optionalAuth, requireAuth, requireStaff } from '../src/middlewares/authMiddleware.ts';

const router = express.Router();

const uploadFields = mediaUpload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'hoverImage', maxCount: 1 },
  { name: 'galleryFiles', maxCount: 30 },
  { name: 'pdf', maxCount: 1 },
  { name: 'specSheet', maxCount: 1 }
]);

// Public catalog routes (optionalAuth exposes draft/archived statuses for staff requests)
router.get('/search', searchProducts);
router.get('/', optionalAuth, readProducts);
router.get('/read-products', optionalAuth, readProducts); // Legacy route
router.get('/:idOrSlug', optionalAuth, readProduct);

// Category & Brand legacy filters redirecting to readProducts query
router.get('/categories/:categoryId', (req, res, next) => {
  req.query.category = req.params.categoryId;
  return readProducts(req, res, next);
});
router.get('/brands/:brandId', (req, res, next) => {
  req.query.brand = req.params.brandId;
  return readProducts(req, res, next);
});

// Staff/Admin CRUD routes
router.post('/', requireAuth, requireStaff, uploadFields, processProductMediaMiddleware, createProduct);
router.post('/create-product', requireAuth, requireStaff, uploadFields, processProductMediaMiddleware, createProduct);

router.put('/:id', requireAuth, requireStaff, uploadFields, processProductMediaMiddleware, updateProduct);
router.put(
  '/update-product/:productId',
  requireAuth,
  requireStaff,
  uploadFields,
  processProductMediaMiddleware,
  updateProduct
);

// Quick price/inventory update route for Admin Products table
router.patch('/:id/quick-edit', requireAuth, requireStaff, quickUpdateProduct);

router.delete('/:id', requireAuth, requireStaff, deleteProduct);
router.delete('/delete-product/:productId', requireAuth, requireStaff, deleteProduct);

export default router;
