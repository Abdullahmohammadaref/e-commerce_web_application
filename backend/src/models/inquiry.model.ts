/**
 * @file inquiry.model.ts
 * @description Mongoose schema for customer contact & support inquiries submitted via /contact.
 */

import mongoose, { type HydratedDocument, type Model } from 'mongoose';
import type { IInquiry } from '../types/support.ts';

export type InquiryDocument = HydratedDocument<IInquiry>;

const inquirySchema = new mongoose.Schema<IInquiry>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    attachmentUrl: { type: String, default: '', trim: true },
    attachmentName: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['new', 'in_review', 'resolved'],
      default: 'new',
      required: true,
      index: true,
    },
    staffNote: { type: String, default: '', trim: true },
  },
  {
    timestamps: true,
    collection: 'inquiries',
  },
);

inquirySchema.index({ status: 1, createdAt: -1 });

const InquiryModel: Model<IInquiry> =
  (mongoose.models.Inquiry as Model<IInquiry> | undefined) ||
  mongoose.model<IInquiry>('Inquiry', inquirySchema);

export default InquiryModel;
