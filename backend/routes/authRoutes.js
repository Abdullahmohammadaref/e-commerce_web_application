/**
 * @file authRoutes.js
 * @description Express router for authentication endpoints: registration, login, staff portal login,
 * current user profile retrieval, and authenticated password configuration.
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
} from '../controllers/authController.js';
import { requireAuth } from '../src/middlewares/authMiddleware.ts';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/admin-login', adminLogin);
router.post('/claim', claimAccount);
router.post('/set-password', requireAuth, setPassword);
router.get('/me', requireAuth, getCurrentUser);
router.put('/profile', requireAuth, updateProfile);

export default router;
