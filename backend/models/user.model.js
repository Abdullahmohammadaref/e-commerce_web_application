/**
 * @file user.model.js
 * @description MongoDB Mongoose schema for user accounts. Enforces unique lowercase email,
 * 4-tier role enum ('customer', 'employee', 'manager', 'admin'), passwordless guest-checkout
 * accounts with hashed claim tokens, and audit timestamps.
 */

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    nameAr: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['customer', 'employee', 'manager', 'admin'],
      default: 'customer',
      required: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    // Phase 05: guest checkout creates passwordless customers (random unusable hash) that the
    // shopper activates with a single-use claim token. Existing accounts default to true.
    isPasswordSet: {
      type: Boolean,
      default: true,
    },
    claimTokenHash: {
      type: String,
      default: null,
    },
    claimTokenExpiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ claimTokenHash: 1 }, { sparse: true });

const User = mongoose.model('User', userSchema);

export default User;
