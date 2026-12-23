/**
 * @file adminInquiryController.ts
 * @description Admin inquiries queue controller for reviewing contact messages and updating status.
 */

import type { Request, Response } from 'express';
import InquiryModel from '../models/inquiry.model.ts';

export async function listAdminInquiries(_req: Request, res: Response): Promise<void> {
  try {
    const inquiries = await InquiryModel.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ inquiries });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load inquiries' });
  }
}

export async function updateInquiryStatus(req: Request, res: Response): Promise<void> {
  try {
    const status = String(req.body?.status || '').trim();
    if (!['new', 'in_review', 'resolved'].includes(status)) {
      res.status(400).json({ message: 'Valid status (new, in_review, resolved) is required' });
      return;
    }
    const updated = await InquiryModel.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status,
          ...(typeof req.body?.staffNote === 'string' ? { staffNote: req.body.staffNote.trim() } : {}),
        },
      },
      { new: true },
    ).lean();
    if (!updated) {
      res.status(404).json({ message: 'Inquiry not found' });
      return;
    }
    res.status(200).json({ inquiry: updated });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to update inquiry' });
  }
}
