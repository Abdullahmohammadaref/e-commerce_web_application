/**
 * @file teamRoutes.ts
 * @description Manager/admin RBAC-guarded staff team management routes.
 */

import express from 'express';
import { listTeamMembers, updateTeamMemberRole } from '../controllers/teamController.ts';
import { requireAuth, requireManager } from '../middlewares/authMiddleware.ts';

const router = express.Router();
router.use(requireAuth, requireManager);
router.get('/', listTeamMembers);
router.patch('/:id/role', updateTeamMemberRole);
export default router;
