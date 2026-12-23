/**
 * @file adminInquiryRoutes.ts
 * @description Staff RBAC-guarded routes for viewing and updating customer contact inquiries.
 */

import express from 'express';
import { listAdminInquiries, updateInquiryStatus } from '../controllers/adminInquiryController.ts';
import { requireAuth, requireStaff } from '../middlewares/authMiddleware.ts';

const router = express.Router();
router.use(requireAuth, requireStaff);
router.get('/', listAdminInquiries);
router.patch('/:id/status', updateInquiryStatus);
export default router;
