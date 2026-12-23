/**
 * @file adminUserController.ts
 * @description Customer CRM directory listing customer accounts with order counts and total SAR spend.
 */

import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User from '../../models/user.model.js';
import OrderModel from '../models/order.model.ts';

const UserModel = User as unknown as mongoose.Model<{
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt?: Date;
}>;

export async function listCustomers(_req: Request, res: Response): Promise<void> {
  try {
    const [users, orderStats] = await Promise.all([
      UserModel.find({ role: 'customer' })
        .select('name email phone role createdAt')
        .sort({ createdAt: -1 })
        .lean(),
      OrderModel.aggregate<{ _id: string; orderCount: number; totalSpend: number }>([
        { $match: { status: { $nin: ['pending_payment', 'cancelled'] } } },
        {
          $group: {
            _id: '$customer.email',
            orderCount: { $sum: 1 },
            totalSpend: { $sum: '$pricing.total' },
          },
        },
      ]),
    ]);

    const statsByEmail = new Map(orderStats.map((s) => [String(s._id || '').toLowerCase(), s]));
    const customers = users.map((u) => {
      const st = statsByEmail.get(u.email.toLowerCase());
      return {
        _id: String(u._id),
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        createdAt: u.createdAt,
        orderCount: st?.orderCount || 0,
        totalSpendSar: Math.round((st?.totalSpend || 0) * 100) / 100,
      };
    });

    res.status(200).json({ customers });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load customers' });
  }
}
