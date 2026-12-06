/**
 * @file shippingRoutes.ts
 * @description Express router for /api/shipping/* OTO webhook listener.
 */

import express from 'express';
import { handleOtoWebhook } from '../controllers/shippingWebhookController.ts';

const router = express.Router();

router.post('/webhooks/oto', handleOtoWebhook);

export default router;
