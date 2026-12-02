/**
 * @file orderRoutes.ts
 * @description Express router for /api/orders: payment config, checkout quote, idempotent order creation,
 * payment verification after the provider redirect, token tracking, the customer's orders and invoices.
 */

import express from 'express';
import { optionalAuth, requireAuth } from '../middlewares/authMiddleware.ts';
import {
  createOrder,
  getInvoice,
  getMyOrders,
  getOrder,
  getPaymentConfig,
  quote,
  trackOrder,
  verifyPayment,
} from '../controllers/orderController.ts';

const router = express.Router();

router.get('/payment-config', getPaymentConfig);
router.post('/quote', optionalAuth, quote);
router.get('/track', trackOrder);
router.get('/mine', requireAuth, getMyOrders);
router.post('/', optionalAuth, createOrder);
router.post('/:orderNumber/verify-payment', optionalAuth, verifyPayment);
router.get('/:orderNumber/invoice', optionalAuth, getInvoice);
router.get('/:orderNumber', requireAuth, getOrder);

export default router;
