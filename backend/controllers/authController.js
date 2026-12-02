/**
 * @file authController.js
 * @description Authentication controller handling customer registration, customer & staff login,
 * bcrypt password hashing, JWT generation, post-guest-checkout password configuration, and
 * single-use claim links for passwordless accounts created at guest checkout.
 */

import User from '../models/user.model.js';
import bcrypt from 'bcrypt';
import { signJwtToken } from '../src/middlewares/authMiddleware.ts';
import {
  consumeClaimToken,
  findPasswordlessCustomerByEmail,
  issueClaimToken,
} from '../src/services/order/accountClaimService.ts';
import { EmailService } from '../src/services/email/EmailService.ts';
import { accountClaimEmail } from '../src/services/email/templates.ts';
import { claimUrlFor } from '../src/services/order/orderStatusService.ts';

/**
 * Validates password complexity:
 * - At least 8 characters
 * - At least 1 uppercase letter
 * - At least 1 lowercase letter
 * - At least 1 digit
 * - At least 1 special character
 */
export const validatePasswordComplexity = (password) => {
  if (!password || typeof password !== 'string') return false;
  if (password.length < 8) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password);
  return hasUpper && hasLower && hasDigit && hasSymbol;
};

/**
 * Issues a fresh claim token for a passwordless customer and emails the link (fire-and-forget).
 */
const sendClaimEmail = async (user) => {
  const token = await issueClaimToken(user._id);
  if (!token) return false;
  EmailService.queue(accountClaimEmail({ name: user.name, email: user.email }, claimUrlFor(token)));
  return true;
};

// Formats user response object cleanly
const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  nameAr: user.nameAr || '',
  email: user.email,
  role: user.role,
  phone: user.phone || '',
});

/**
 * Register a new customer
 */
export const registerUser = async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const rawName = req.body.name;
    let nameEn = '';
    let nameAr = typeof req.body.nameAr === 'string' ? req.body.nameAr.trim() : '';

    if (rawName && typeof rawName === 'object') {
      nameEn = String(rawName.en || rawName.ar || '').trim();
      if (!nameAr && rawName.ar) nameAr = String(rawName.ar).trim();
    } else if (typeof rawName === 'string') {
      nameEn = rawName.trim();
    }

    const name = (nameEn || email.split('@')[0] || 'Customer').trim();
    const password = req.body.password;
    const phone = req.body.phone ? String(req.body.phone).trim() : '';

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Password complexity check
    if (!validatePasswordComplexity(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      // Phase 05: a guest checkout created this account without a password. Never hand it over
      // here; email a fresh single-use claim link to the inbox owner instead.
      if (existingUser.isPasswordSet === false) {
        await sendClaimEmail(existingUser);
        return res.status(409).json({
          code: 'ACCOUNT_NEEDS_ACTIVATION',
          message: 'This email already has an account from a previous order. We sent you a link to set its password.',
        });
      }
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name,
      nameAr,
      email,
      password: hashedPassword,
      role: 'customer',
      phone,
    });

    const token = signJwtToken({
      userId: newUser._id.toString(),
      email: newUser.email,
      role: newUser.role,
    });

    return res.status(201).json({
      token,
      user: formatUserResponse(newUser),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Login customer or staff
 */
export const loginUser = async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Incorrect email or password' });
    }

    const token = signJwtToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(200).json({
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Dedicated administrative login for employees, managers, and admin
 */
export const adminLogin = async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Incorrect credentials' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Incorrect credentials' });
    }

    // Role gate: Must be employee, manager, or admin
    if (!['employee', 'manager', 'admin'].includes(user.role)) {
      return res.status(403).json({ message: 'Access restricted to staff accounts' });
    }

    const token = signJwtToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(200).json({
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Set/update password for authenticated user with complexity validation
 */
export const setPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    if (!validatePasswordComplexity(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { password: hashedPassword },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      message: 'Password updated successfully',
      user: formatUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Returns authenticated user profile
 */
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({
      user: formatUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Updates authenticated user's profile (English name mandatory, Arabic name optional)
 */
export const updateProfile = async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const nameAr = typeof req.body.nameAr === 'string' ? req.body.nameAr.trim() : undefined;

    if (!name) {
      return res.status(400).json({ message: 'English name is required' });
    }

    const updateFields = { name };
    if (nameAr !== undefined) {
      updateFields.nameAr = nameAr;
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      updateFields,
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: formatUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * POST /api/auth/claim-account { token, password }
 * Sets the password of a passwordless guest-checkout account from its single-use claim token
 * and returns the normal login JWT.
 */
export const claimAccount = async (req, res) => {
  try {
    const token = typeof req.body.token === 'string' ? req.body.token.trim() : '';
    const password = req.body.password;

    if (!token || !password) {
      return res.status(400).json({ message: 'Token and password are required' });
    }

    if (!validatePasswordComplexity(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character',
      });
    }

    const user = await consumeClaimToken(token, password);
    if (!user) {
      return res.status(400).json({
        code: 'CLAIM_TOKEN_INVALID',
        message: 'This link is invalid, expired, or was already used',
      });
    }

    const jwtToken = signJwtToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return res.status(200).json({
      token: jwtToken,
      user: formatUserResponse(user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

/**
 * POST /api/auth/claim-account/resend { email }
 * Always answers 200 with the same message; only emails a link when a passwordless customer exists.
 */
export const resendClaim = async (req, res) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const user = email ? await findPasswordlessCustomerByEmail(email) : null;
    if (user) {
      await sendClaimEmail(user);
    }
    return res.status(200).json({
      message: 'If this email has an account waiting for a password, we sent a new link to it.',
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
