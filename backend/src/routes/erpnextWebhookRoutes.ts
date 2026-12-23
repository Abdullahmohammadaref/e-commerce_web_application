/**
 * @file erpnextWebhookRoutes.ts
 * @description Inbound ERPNext inventory webhook and authenticated admin ping routes.
 */

import express from 'express';
import { handleErpnextInventoryWebhook, pingErpnext } from '../controllers/erpnextWebhookController.ts';
import { requireAuth, requireManager } from '../middlewares/authMiddleware.ts';

const router = express.Router();
router.post('/inventory', handleErpnextInventoryWebhook);
router.post('/ping', requireAuth, requireManager, pingErpnext);
export default router;
