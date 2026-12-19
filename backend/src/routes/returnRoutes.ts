/**
 * @file returnRoutes.ts
 * @description Express router for customer return & 5-year warranty claim endpoints.
 */

import express from 'express';
import { getClaim, getUserClaims, submitClaim } from '../controllers/returnController.ts';
import { requireAuth } from '../middlewares/authMiddleware.ts';

const router = express.Router();

router.use(requireAuth);

router.post('/', submitClaim);
router.get('/', getUserClaims);
router.get('/:claimNumber', getClaim);

export default router;
