/**
 * @file teamController.ts
 * @description Staff team management strictly grounded to admin, manager, and employee roles.
 */

import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User from '../../models/user.model.js';

const UserModel = User as unknown as mongoose.Model<{
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt?: Date;
}>;

const ALLOWED_STAFF_ROLES = ['admin', 'manager', 'employee'] as const;

export async function listTeamMembers(_req: Request, res: Response): Promise<void> {
  try {
    const members = await UserModel.find({ role: { $in: ALLOWED_STAFF_ROLES } })
      .select('name email phone role createdAt')
      .sort({ createdAt: 1 })
      .lean();
    res.status(200).json({ members });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load team' });
  }
}

export async function updateTeamMemberRole(req: Request, res: Response): Promise<void> {
  try {
    const role = String(req.body?.role || '').trim();
    if (!ALLOWED_STAFF_ROLES.includes(role as (typeof ALLOWED_STAFF_ROLES)[number])) {
      res.status(400).json({ message: 'Role must be admin, manager, or employee' });
      return;
    }
    const updated = await UserModel.findByIdAndUpdate(
      req.params.id,
      { $set: { role } },
      { new: true },
    )
      .select('name email phone role')
      .lean();
    if (!updated) {
      res.status(404).json({ message: 'Team member not found' });
      return;
    }
    res.status(200).json({ member: updated });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to update role' });
  }
}
