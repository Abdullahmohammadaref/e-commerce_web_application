/**
 * @file warehouseRoutes.ts
 * @description Express router for Business Settings warehouse configuration and management.
 * Exposes staff read access and manager write access cleanly isolated behind RBAC middleware.
 */

import express from 'express';
import {
  readWarehouses,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
} from '../controllers/warehouseController.ts';
import { requireAuth, requireStaff, requireManager } from '../middlewares/authMiddleware.ts';

const router = express.Router();

router.get('/', requireAuth, requireStaff, readWarehouses);
router.post('/', requireAuth, requireManager, createWarehouse);
router.put('/:warehouseId', requireAuth, requireManager, updateWarehouse);
router.delete('/:warehouseId', requireAuth, requireManager, deleteWarehouse);

export default router;
