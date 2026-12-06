/**
 * @file user.model.js
 * @description MongoDB Mongoose schema for user accounts. Enforces unique lowercase email,
 * 4-tier role enum ('customer', 'employee', 'manager', 'admin'), and audit timestamps.
 */

import mongoose from 'mongoose';

const savedAddressSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: '' },
    shortCode: { type: String, trim: true, uppercase: true, default: '' },
    city: { type: String, required: true, trim: true },
    district: { type: String, trim: true, default: '' },
    street: { type: String, trim: true, default: '' },
    buildingNumber: { type: String, trim: true, default: '' },
    postCode: { type: String, trim: true, default: '' },
    additionalNumber: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    location: {
      type: new mongoose.Schema(
        {
          lat: { type: Number, required: true },
          lng: { type: Number, required: true },
        },
        { _id: false }
      ),
      default: null,
    },
    verification: {
      type: String,
      enum: ['short_code', 'search', 'pin', 'manual'],
      default: 'manual',
    },
    needsReview: { type: Boolean, default: false },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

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
      default: '',
    },
    isPasswordSet: {
      type: Boolean,
      default: true,
    },
    claimTokenHash: {
      type: String,
      default: null,
      index: true,
    },
    claimTokenExpiresAt: {
      type: Date,
      default: null,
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
    addresses: {
      type: [savedAddressSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model('User', userSchema);

export default User;
