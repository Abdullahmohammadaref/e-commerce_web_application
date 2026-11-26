/**
 * @file storefrontRoutes.js
 * @description API routes for dynamic storefront settings, hero slides, partner strip,
 * and staff Draft/Publish workflows with preview support.
 */

import express from 'express';
import {
  getStorefrontSettings,
  getDraftStorefrontSettings,
  saveDraftStorefrontSettings,
  publishStorefrontSettings,
  updateStoreOperationsSettings
} from '../controllers/storefrontController.js';
import { requireAuth, requireStaff, requireManager } from '../src/middlewares/authMiddleware.ts';

const router = express.Router();

// Public storefront configuration
router.get('/', getStorefrontSettings);

// Staff Draft routes
router.get('/draft', requireAuth, requireStaff, getDraftStorefrontSettings);
router.put('/draft', requireAuth, requireStaff, saveDraftStorefrontSettings);

// Manager operational settings (Shipping rules & multi-warehouse display) & CMS Publish
router.put('/operations', requireAuth, requireManager, updateStoreOperationsSettings);
router.post('/publish', requireAuth, requireManager, publishStorefrontSettings);

export default router;
