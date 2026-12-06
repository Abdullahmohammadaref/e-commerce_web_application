/**
 * @file accountClaimService.ts
 * @description Secure passwordless guest account creation with single-use SHA-256 hashed
 * 32-byte claim tokens (7-day expiry) and zero-takeover protection for existing emails.
 */

import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import User from '../../../models/user.model.js';
import { validatePasswordComplexity } from '../../../controllers/authController.js';
import { signJwtToken } from '../../middlewares/authMiddleware.ts';
import type { UserRole } from '../../types/auth.ts';

interface UserRecord {
  _id: { toString(): string };
  name: string;
  nameAr?: string;
  email: string;
  password?: string;
  isPasswordSet?: boolean;
  claimTokenHash?: string | null;
  claimTokenExpiresAt?: Date | null;
  role: UserRole;
  phone?: string;
  save(): Promise<unknown>;
}

const CLAIM_EXPIRY_DAYS = 7;

function hashClaimToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function getAppBaseUrl(): string {
  return (process.env.PUBLIC_APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
}

export interface GuestUserResolution {
  userId: string;
  createdPasswordlessUser: boolean;
  claimToken?: string;
  claimUrl?: string;
}

export class AccountClaimService {
  /**
   * Resolves a customer account for guest checkout:
   * - If email is unknown -> creates passwordless customer (`isPasswordSet: false`) + single-use 32-byte claimToken.
   * - If email already belongs to any existing user (customer or staff) -> attaches `userId` with ZERO tokens issued.
   */
  static async resolveGuestCustomer(params: {
    name: string;
    email: string;
    phone: string;
  }): Promise<GuestUserResolution> {
    const email = params.email.trim().toLowerCase();
    const existing = (await User.findOne({ email })) as UserRecord | null;

    if (existing) {
      return {
        userId: existing._id.toString(),
        createdPasswordlessUser: false,
      };
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashClaimToken(rawToken);
    const expiresAt = new Date(Date.now() + CLAIM_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    const created = (await User.create({
      name: params.name.trim() || email.split('@')[0] || 'Customer',
      nameAr: '',
      email,
      password: '',
      isPasswordSet: false,
      claimTokenHash: tokenHash,
      claimTokenExpiresAt: expiresAt,
      role: 'customer',
      phone: params.phone.trim(),
    })) as UserRecord;

    const claimUrl = `${getAppBaseUrl()}/account/claim?token=${rawToken}`;

    return {
      userId: created._id.toString(),
      createdPasswordlessUser: true,
      claimToken: rawToken,
      claimUrl,
    };
  }

  static async claimAccountWithToken(
    rawToken: string,
    password: string,
  ): Promise<{
    ok: boolean;
    status: number;
    message: string;
    token?: string;
    user?: {
      _id: string;
      name: string;
      nameAr: string;
      email: string;
      role: UserRole;
      phone: string;
    };
  }> {
    const trimmedToken = rawToken.trim();
    if (!trimmedToken) {
      return { ok: false, status: 400, message: 'Claim token is required' };
    }

    if (!validatePasswordComplexity(password)) {
      return {
        ok: false,
        status: 400,
        message:
          'Password must be at least 8 characters and include uppercase, lowercase, number, and special character',
      };
    }

    const tokenHash = hashClaimToken(trimmedToken);
    const user = (await User.findOne({
      claimTokenHash: tokenHash,
      claimTokenExpiresAt: { $gt: new Date() },
    })) as UserRecord | null;

    if (!user) {
      return {
        ok: false,
        status: 400,
        message: 'This account setup link is invalid or has expired',
      };
    }

    user.password = await bcrypt.hash(password, 10);
    user.isPasswordSet = true;
    user.claimTokenHash = null;
    user.claimTokenExpiresAt = null;
    await user.save();

    const jwtToken = signJwtToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return {
      ok: true,
      status: 200,
      message: 'Account password set successfully',
      token: jwtToken,
      user: {
        _id: user._id.toString(),
        name: user.name,
        nameAr: user.nameAr || '',
        email: user.email,
        role: user.role,
        phone: user.phone || '',
      },
    };
  }
}
