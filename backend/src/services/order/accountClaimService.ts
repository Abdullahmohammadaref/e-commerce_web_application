/**
 * @file accountClaimService.ts
 * @description Guest checkout without account takeover (spec §2.6): resolves the order's customer account,
 * creates a passwordless customer for unknown emails, and issues / consumes / re-issues single-use claim
 * tokens (HMAC-peppered hash + 7-day expiry stored on the user). Existing emails never get a token or JWT.
 */

import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import User from '../../../models/user.model.js';
import { orderTokenSecret } from './orderNumberService.ts';
import type { UserRole } from '../../types/auth.ts';

export interface ClaimableUserLean {
  _id: mongoose.Types.ObjectId;
  name: string;
  nameAr?: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  isPasswordSet?: boolean;
  claimTokenHash?: string | null;
  claimTokenExpiresAt?: Date | null;
}

const UserModel = User as unknown as mongoose.Model<ClaimableUserLean>;

export const CLAIM_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface CheckoutCustomerInput {
  authUserId: string | undefined;
  email: string;
  name: string;
  phone: string;
}

export interface ResolvedCheckoutCustomer {
  userId: mongoose.Types.ObjectId;
  /** True only when this checkout created a brand-new passwordless customer. */
  createdAccount: boolean;
  /** True when a guest used an email that already has an account (no token, no JWT). */
  existingAccount: boolean;
}

export function hashClaimToken(token: string): string {
  return crypto.createHmac('sha256', orderTokenSecret()).update(`claim:${token}`).digest('hex');
}

function isDuplicateKeyError(error: unknown): boolean {
  return (error as { code?: number }).code === 11000;
}

/**
 * Resolves who owns a new order. Logged-in shoppers own it directly; guests are attached to the
 * account matching their email, or a new passwordless customer is created for them.
 */
export async function resolveCheckoutCustomer(input: CheckoutCustomerInput): Promise<ResolvedCheckoutCustomer> {
  if (input.authUserId && mongoose.Types.ObjectId.isValid(input.authUserId)) {
    const authUser = await UserModel.findById(input.authUserId, { _id: 1 }).lean();
    if (authUser) {
      return { userId: authUser._id, createdAccount: false, existingAccount: false };
    }
  }

  const email = input.email.trim().toLowerCase();
  const existing = await UserModel.findOne({ email }, { _id: 1 }).lean();
  if (existing) {
    return { userId: existing._id, createdAccount: false, existingAccount: true };
  }

  const unusablePassword = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
  try {
    const created = await UserModel.create({
      name: input.name.trim() || email.split('@')[0] || 'Customer',
      email,
      password: unusablePassword,
      role: 'customer',
      phone: input.phone,
      isPasswordSet: false,
    });
    return { userId: created._id, createdAccount: true, existingAccount: false };
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    // A parallel checkout created the account first: treat it as an existing account (no token).
    const winner = await UserModel.findOne({ email }, { _id: 1 }).lean();
    if (!winner) throw error;
    return { userId: winner._id, createdAccount: false, existingAccount: true };
  }
}

/**
 * Issues a fresh claim token for a passwordless customer (replacing any previous one).
 * Returns the raw token once, or null when the account already has a password.
 */
export async function issueClaimToken(userId: mongoose.Types.ObjectId | string): Promise<string | null> {
  const token = crypto.randomBytes(32).toString('base64url');
  const updated = await UserModel.findOneAndUpdate(
    { _id: userId, isPasswordSet: false, role: 'customer' },
    {
      $set: {
        claimTokenHash: hashClaimToken(token),
        claimTokenExpiresAt: new Date(Date.now() + CLAIM_TOKEN_TTL_MS),
      },
    },
    { new: true, projection: { _id: 1 } },
  ).lean();
  return updated ? token : null;
}

export async function findPasswordlessCustomerByEmail(email: string): Promise<ClaimableUserLean | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  return UserModel.findOne({ email: normalized, isPasswordSet: false, role: 'customer' }).lean();
}

/**
 * Consumes a claim token: sets the password and clears the token in one atomic update (single use).
 */
export async function consumeClaimToken(token: string, password: string): Promise<ClaimableUserLean | null> {
  if (!token || token.length > 200) return null;
  const passwordHash = await bcrypt.hash(password, 10);
  return UserModel.findOneAndUpdate(
    {
      claimTokenHash: hashClaimToken(token),
      claimTokenExpiresAt: { $gt: new Date() },
      isPasswordSet: false,
    },
    {
      $set: {
        password: passwordHash,
        isPasswordSet: true,
        claimTokenHash: null,
        claimTokenExpiresAt: null,
      },
    },
    { new: true },
  ).lean();
}
