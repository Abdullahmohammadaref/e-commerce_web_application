/**
 * @file paymentRoutes.ts
 * @description Express router for /api/payments/* webhook listeners.
 */

import express from 'express';
import { handleMoyasarWebhook } from '../controllers/paymentWebhookController.ts';

const router = express.Router();

router.post('/webhooks/moyasar', handleMoyasarWebhook);

export default router;
