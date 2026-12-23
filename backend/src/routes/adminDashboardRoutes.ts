/**
 * @file adminDashboardRoutes.ts
 * @description RBAC-guarded route for executive admin dashboard metrics.
 */

import express from 'express';
import { getDashboardMetrics } from '../controllers/adminDashboardController.ts';
import { requireAuth, requireStaff } from '../middlewares/authMiddleware.ts';

const router = express.Router();
router.get('/', requireAuth, requireStaff, getDashboardMetrics);
export default router;
