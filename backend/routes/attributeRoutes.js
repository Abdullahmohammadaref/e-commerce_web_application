/**
 * @file attributeRoutes.js
 * @description Express routes for reading and managing dynamic specification AttributeDefinitions.
 */

import express from 'express';
import {
  readAttributes,
  seedDefaultAttributesEndpoint,
  createAttribute,
  updateAttribute,
  deleteAttribute
} from '../controllers/attributeController.js';
import { requireAuth, requireStaff } from '../src/middlewares/authMiddleware.ts';

const router = express.Router();

router.get('/', readAttributes);
router.post('/seed-defaults', requireAuth, requireStaff, seedDefaultAttributesEndpoint);
router.post('/', requireAuth, requireStaff, createAttribute);
router.put('/:idOrCode', requireAuth, requireStaff, updateAttribute);
router.delete('/:idOrCode', requireAuth, requireStaff, deleteAttribute);

export default router;
