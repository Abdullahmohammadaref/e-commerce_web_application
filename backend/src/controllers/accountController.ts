/**
 * @file accountController.ts
 * @description Authenticated customer profile management and Saved Address Book CRUD
 * synchronized with user.addresses[] used by Phase 05 Checkout.
 */

import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import User from '../../models/user.model.js';
import type { AddressVerificationType } from '../types/order.ts';

interface AddressSubdoc {
  _id?: mongoose.Types.ObjectId;
  label?: string;
  shortCode?: string;
  city: string;
  district?: string;
  street?: string;
  buildingNumber?: string;
  postCode?: string;
  additionalNumber?: string;
  notes?: string;
  location?: { lat: number; lng: number } | null;
  verification: AddressVerificationType;
  needsReview: boolean;
  isDefault: boolean;
}

interface UserDoc {
  _id: mongoose.Types.ObjectId;
  name: string;
  nameAr?: string;
  email: string;
  phone?: string;
  role: string;
  addresses: mongoose.Types.DocumentArray<AddressSubdoc & mongoose.Document>;
  save(): Promise<unknown>;
}

const UserModel = User as unknown as mongoose.Model<UserDoc>;

function sanitizeAddressInput(raw: unknown) {
  const b = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const city = typeof b.city === 'string' ? b.city.trim() : '';
  if (!city) {
    return { ok: false as const, message: 'City is required' };
  }
  const verificationRaw = typeof b.verification === 'string' ? b.verification.trim() : 'manual';
  const verification: AddressVerificationType = (
    ['short_code', 'search', 'pin', 'manual'].includes(verificationRaw) ? verificationRaw : 'manual'
  ) as AddressVerificationType;

  let location: { lat: number; lng: number } | null = null;
  if (b.location && typeof b.location === 'object') {
    const loc = b.location as Record<string, unknown>;
    const lat = Number(loc.lat);
    const lng = Number(loc.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      location = { lat, lng };
    }
  }

  return {
    ok: true as const,
    data: {
      label: typeof b.label === 'string' ? b.label.trim() : '',
      shortCode: typeof b.shortCode === 'string' ? b.shortCode.trim().toUpperCase() : '',
      city,
      district: typeof b.district === 'string' ? b.district.trim() : '',
      street: typeof b.street === 'string' ? b.street.trim() : '',
      buildingNumber: typeof b.buildingNumber === 'string' ? b.buildingNumber.trim() : '',
      postCode: typeof b.postCode === 'string' ? b.postCode.trim() : '',
      additionalNumber: typeof b.additionalNumber === 'string' ? b.additionalNumber.trim() : '',
      notes: typeof b.notes === 'string' ? b.notes.trim() : '',
      location,
      verification,
      needsReview: Boolean(b.needsReview ?? verification === 'manual'),
      isDefault: Boolean(b.isDefault),
    },
  };
}

export async function getProfile(req: Request, res: Response): Promise<void> {
  try {
    const user = await UserModel.findById(req.user?.userId).select('-password -claimTokenHash').lean();
    if (!user) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    res.status(200).json({ user });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load profile' });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  try {
    const body = (req.body || {}) as { name?: unknown; nameAr?: unknown; phone?: unknown };
    const user = await UserModel.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    if (typeof body.name === 'string' && body.name.trim()) {
      user.name = body.name.trim();
    }
    if (typeof body.nameAr === 'string') {
      user.nameAr = body.nameAr.trim();
    }
    if (typeof body.phone === 'string') {
      user.phone = body.phone.trim();
    }
    await user.save();
    res.status(200).json({
      user: {
        _id: user._id,
        name: user.name,
        nameAr: user.nameAr || '',
        email: user.email,
        phone: user.phone || '',
        role: user.role,
        addresses: user.addresses,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to update profile' });
  }
}

export async function getAddresses(req: Request, res: Response): Promise<void> {
  try {
    const user = await UserModel.findById(req.user?.userId).select('addresses').lean();
    if (!user) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    res.status(200).json({ addresses: user.addresses || [] });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load addresses' });
  }
}

export async function addAddress(req: Request, res: Response): Promise<void> {
  try {
    const parsed = sanitizeAddressInput(req.body);
    if (!parsed.ok) {
      res.status(400).json({ message: parsed.message });
      return;
    }
    const user = await UserModel.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    const isFirst = user.addresses.length === 0;
    const makeDefault = parsed.data.isDefault || isFirst;
    if (makeDefault) {
      for (const a of user.addresses) {
        a.isDefault = false;
      }
    }
    user.addresses.push({ ...parsed.data, isDefault: makeDefault } as unknown as AddressSubdoc & mongoose.Document);
    await user.save();
    res.status(201).json({ addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to save address' });
  }
}

export async function updateAddress(req: Request, res: Response): Promise<void> {
  try {
    const addrId = String(req.params.id || '').trim();
    if (!mongoose.Types.ObjectId.isValid(addrId)) {
      res.status(400).json({ message: 'Invalid address ID' });
      return;
    }
    const parsed = sanitizeAddressInput(req.body);
    if (!parsed.ok) {
      res.status(400).json({ message: parsed.message });
      return;
    }
    const user = await UserModel.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    const target = user.addresses.id(addrId);
    if (!target) {
      res.status(404).json({ message: 'Address not found' });
      return;
    }
    if (parsed.data.isDefault) {
      for (const a of user.addresses) {
        a.isDefault = false;
      }
    }
    Object.assign(target, parsed.data);
    await user.save();
    res.status(200).json({ addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to update address' });
  }
}

export async function deleteAddress(req: Request, res: Response): Promise<void> {
  try {
    const addrId = String(req.params.id || '').trim();
    if (!mongoose.Types.ObjectId.isValid(addrId)) {
      res.status(400).json({ message: 'Invalid address ID' });
      return;
    }
    const user = await UserModel.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    const target = user.addresses.id(addrId);
    if (!target) {
      res.status(404).json({ message: 'Address not found' });
      return;
    }
    const wasDefault = Boolean(target.isDefault);
    target.deleteOne();
    if (wasDefault && user.addresses.length > 0 && user.addresses[0]) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    res.status(200).json({ addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to delete address' });
  }
}

export async function setDefaultAddress(req: Request, res: Response): Promise<void> {
  try {
    const addrId = String(req.params.id || '').trim();
    if (!mongoose.Types.ObjectId.isValid(addrId)) {
      res.status(400).json({ message: 'Invalid address ID' });
      return;
    }
    const user = await UserModel.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ message: 'Account not found' });
      return;
    }
    const target = user.addresses.id(addrId);
    if (!target) {
      res.status(404).json({ message: 'Address not found' });
      return;
    }
    for (const a of user.addresses) {
      a.isDefault = String(a._id) === addrId;
    }
    await user.save();
    res.status(200).json({ addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to set default address' });
  }
}
