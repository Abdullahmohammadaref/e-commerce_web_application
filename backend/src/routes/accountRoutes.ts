/**
 * @file accountRoutes.ts
 * @description Express router for authenticated customer profile & saved address book endpoints.
 */

import express from 'express';
import {
  addAddress,
  deleteAddress,
  getAddresses,
  getProfile,
  setDefaultAddress,
  updateAddress,
  updateProfile,
} from '../controllers/accountController.ts';
import { requireAuth } from '../middlewares/authMiddleware.ts';

const router = express.Router();

router.use(requireAuth);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);
router.put('/addresses/:id', updateAddress);
router.delete('/addresses/:id', deleteAddress);
router.patch('/addresses/:id/default', setDefaultAddress);

export default router;
