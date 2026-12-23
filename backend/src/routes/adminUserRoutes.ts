/**
 * @file adminUserRoutes.ts
 * @description Manager RBAC-guarded customer CRM directory route.
 */

import express from 'express';
import { listCustomers } from '../controllers/adminUserController.ts';
import { requireAuth, requireManager } from '../middlewares/authMiddleware.ts';

const router = express.Router();
router.get('/', requireAuth, requireManager, listCustomers);
export default router;
