/**
 * @file couponRoutes.ts
 * @description Public coupon validation and manager/admin coupon CRUD routes.
 */

import express from 'express';
import {
  createCoupon,
  deleteCoupon,
  listCoupons,
  validateCoupon,
} from '../controllers/couponController.ts';
import { requireAuth, requireManager } from '../middlewares/authMiddleware.ts';

const router = express.Router();
router.post('/validate', validateCoupon);
router.get('/', requireAuth, requireManager, listCoupons);
router.post('/', requireAuth, requireManager, createCoupon);
router.delete('/:id', requireAuth, requireManager, deleteCoupon);
export default router;
