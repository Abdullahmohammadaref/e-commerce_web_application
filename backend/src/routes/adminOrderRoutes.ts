/**
 * @file adminOrderRoutes.ts
 * @description Staff & Manager RBAC-protected Express router for /api/admin/orders/* operations.
 */

import express from 'express';
import {
  cancelAdminOrder,
  createAdminShipment,
  getAdminOrderDetail,
  listAdminOrders,
  markOrderPaidAtStore,
  refundAdminOrder,
  updateAdminOrderStatus,
  verifyOrderAddress,
} from '../controllers/adminOrderController.ts';
import { requireAuth, requireStaff } from '../middlewares/authMiddleware.ts';

const router = express.Router();

router.use(requireAuth, requireStaff);

router.get('/', listAdminOrders);
router.get('/:orderNumber', getAdminOrderDetail);
router.post('/:orderNumber/verify-address', verifyOrderAddress);
router.patch('/:orderNumber/status', updateAdminOrderStatus);
router.post('/:orderNumber/shipment', createAdminShipment);
router.post('/:orderNumber/refund', refundAdminOrder);
router.post('/:orderNumber/cancel', cancelAdminOrder);
router.post('/:orderNumber/mark-paid', markOrderPaidAtStore);

export default router;
