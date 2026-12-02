/**
 * @file paymentRoutes.ts
 * @description Express router for /api/payments: the Moyasar webhook (public, secret-token checked) and the
 * development-only mock payment completion used by the checkout's Approve / Decline panel.
 */

import express from 'express';
import { completeMockPayment, moyasarWebhook } from '../controllers/paymentWebhookController.ts';

const router = express.Router();

router.post('/webhooks/moyasar', moyasarWebhook);
router.post('/mock/:intentId/complete', completeMockPayment);

export default router;
