/**
 * @file addressRoutes.ts
 * @description Express router for /api/address: national short-address lookup and map-pin reverse lookup,
 * rate-limited per client IP so bots cannot burn the SPL monthly quota.
 */

import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { lookupShortCode, reverseGeocode } from '../controllers/addressController.ts';

const router = express.Router();

export const addressRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: () => {
    const configured = Number(process.env.ADDRESS_LOOKUP_RATE_LIMIT || 20);
    return Number.isFinite(configured) && configured > 0 ? configured : 20;
  },
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { status: 'rate_limited', message: 'Too many address lookups. Please wait a minute or fill the address in manually.' },
});

router.use(addressRateLimiter);
router.get('/lookup', lookupShortCode);
router.get('/reverse', reverseGeocode);

export default router;
