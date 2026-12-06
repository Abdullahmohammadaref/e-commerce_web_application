/**
 * @file orderRoutes.ts
 * @description Express router for customer & guest /api/orders/* endpoints with optionalAuth,
 * guestSession tracking, and rate limiting on public guest tracking lookup.
 */

import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  createOrder,
  getCheckoutQuote,
  getMyOrders,
  getOrderDetail,
  getOrderInvoice,
  getPaymentConfig,
  retryOrderPayment,
  trackOrderLookup,
  verifyOrderPayment,
} from '../controllers/orderController.ts';
import { optionalAuth, requireAuth } from '../middlewares/authMiddleware.ts';

const router = express.Router();

const trackLookupLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many tracking requests. Please wait a minute.' },
});

router.get('/payment-config', getPaymentConfig);
router.post('/quote', optionalAuth, getCheckoutQuote);
router.post('/', optionalAuth, createOrder);
router.get('/mine', requireAuth, getMyOrders);
router.get('/track', trackLookupLimiter, trackOrderLookup);
router.post('/:orderNumber/verify', optionalAuth, verifyOrderPayment);
router.post('/:orderNumber/retry-payment', optionalAuth, retryOrderPayment);
router.get('/:orderNumber/invoice', optionalAuth, getOrderInvoice);
router.get('/:orderNumber', optionalAuth, getOrderDetail);

export default router;
