/**
 * @file adminOrderRoutes.ts
 * @description Express router for /api/admin/orders: staff (employee+) list, detail, status transitions,
 * tracking and mark-paid; cancellation is manager-only. Role rules are re-checked in orderStatusService.
 */

import express from 'express';
import { requireAuth, requireManager, requireStaff } from '../middlewares/authMiddleware.ts';
import {
  cancelOrder,
  getOrder,
  listOrders,
  markPaid,
  setTracking,
  updateStatus,
} from '../controllers/adminOrderController.ts';

const router = express.Router();

router.use(requireAuth, requireStaff);

router.get('/', listOrders);
router.get('/:orderNumber', getOrder);
router.patch('/:orderNumber/status', updateStatus);
router.put('/:orderNumber/tracking', setTracking);
router.post('/:orderNumber/mark-paid', markPaid);
router.post('/:orderNumber/cancel', requireManager, cancelOrder);

export default router;
