/**
 * @file counter.model.ts
 * @description Atomic named sequences (`order`, `invoice`, `credit_note`) used to issue gap-free,
 * human-readable order, tax invoice and credit note numbers with a single `$inc` upsert.
 */

import mongoose, { type Model } from 'mongoose';

export type CounterName = 'order' | 'invoice' | 'credit_note';

export interface CounterDoc {
  _id: CounterName;
  seq: number;
}

const counterSchema = new mongoose.Schema<CounterDoc>(
  {
    _id: { type: String, required: true },
    seq: { type: Number, required: true, default: 0 },
  },
  { versionKey: false },
);

export const CounterModel: Model<CounterDoc> =
  (mongoose.models.Counter as Model<CounterDoc> | undefined) ||
  mongoose.model<CounterDoc>('Counter', counterSchema);

export default CounterModel;
