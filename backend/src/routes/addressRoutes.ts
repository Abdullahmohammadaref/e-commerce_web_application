/**
 * @file addressRoutes.ts
 * @description Rate-limited Express router for /api/address/* endpoints protecting SPL monthly quota.
 */

import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  lookupShortCode,
  reverseGeocodePin,
  searchNationalAddress,
} from '../controllers/addressController.ts';

const router = express.Router();

export function createAddressRateLimiter() {
  const maxRequests = Number(process.env.ADDRESS_RATE_LIMIT_MAX || 40);
  return rateLimit({
    windowMs: 60 * 1000,
    limit: Number.isFinite(maxRequests) && maxRequests > 0 ? maxRequests : 40,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { status: 'error', message: 'Too many address lookup requests. Please wait a minute.' },
  });
}

const addressLimiter = createAddressRateLimiter();

router.get('/lookup', addressLimiter, lookupShortCode);
router.get('/reverse', addressLimiter, reverseGeocodePin);
router.get('/search', addressLimiter, searchNationalAddress);

export default router;
