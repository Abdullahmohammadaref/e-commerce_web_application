/**
 * @file inquiryRoutes.ts
 * @description Express router for public contact & support inquiry submissions.
 */

import express from 'express';
import { inquiryUpload, submitInquiry } from '../controllers/inquiryController.ts';

const router = express.Router();

router.post('/', inquiryUpload.single('attachment'), submitInquiry);

export default router;
