/**
 * @file adminReturnRoutes.ts
 * @description Staff & manager RBAC-guarded routes for reviewing and resolving return/warranty claims.
 */

import express from 'express';
import { listAdminClaims, resolveAdminClaim } from '../controllers/adminReturnController.ts';
import { requireAuth, requireStaff } from '../middlewares/authMiddleware.ts';

const router = express.Router();
router.use(requireAuth, requireStaff);
router.get('/', listAdminClaims);
router.post('/:claimNumber/resolve', resolveAdminClaim);
export default router;
