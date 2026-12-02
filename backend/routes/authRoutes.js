/**
 * @file authRoutes.js
 * @description Express router for authentication endpoints: registration, login, staff portal login,
 * current user profile retrieval, authenticated password configuration, and rate-limited
 * guest-account claim links.
 */

import express from 'express';
import {
  loginUser,
  registerUser,
  adminLogin,
  setPassword,
  getCurrentUser,
  updateProfile,
  claimAccount,
  resendClaim,
} from '../controllers/authController.js';
import { requireAuth } from '../src/middlewares/authMiddleware.ts';
import { rateLimit } from 'express-rate-limit';

const router = express.Router();

// Phase 05: claim links are single-use secrets; throttle guessing and email resends per IP.
const claimLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: () => Number(process.env.CLAIM_RATE_LIMIT || 10) || 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please wait a few minutes and try again.' },
});

router.post('/claim-account/resend', claimLimiter, resendClaim);
router.post('/claim-account', claimLimiter, claimAccount);

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/admin-login', adminLogin);
router.post('/set-password', requireAuth, setPassword);
router.get('/me', requireAuth, getCurrentUser);
router.put('/profile', requireAuth, updateProfile);

export default router;
