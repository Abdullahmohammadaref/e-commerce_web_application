/**
 * @file inquiryController.ts
 * @description Handles public contact & support inquiries with optional 25MB file attachment
 * saved under backend/uploads/inquiries/.
 */

import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response } from 'express';
import multer, { type MulterFile } from 'multer';
import InquiryModel from '../models/inquiry.model.ts';

interface RequestWithFile extends Request {
  file?: MulterFile;
}

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'inquiries');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

export const inquiryUpload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
});

export async function submitInquiry(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as {
      name?: unknown;
      email?: unknown;
      phone?: unknown;
      subject?: unknown;
      message?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !subject || !message) {
      res.status(400).json({ message: 'Name, valid email, subject, and message are required' });
      return;
    }

    const file = (req as RequestWithFile).file;
    const inquiry = await InquiryModel.create({
      name,
      email,
      phone,
      subject,
      message,
      ...(file ? { attachmentUrl: `/uploads/inquiries/${file.filename}`, attachmentName: file.originalname } : {}),
      status: 'new',
    });

    res.status(201).json({ inquiry });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to submit inquiry' });
  }
}
