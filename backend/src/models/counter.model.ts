/**
 * @file counter.model.ts
 * @description Atomic sequential counter Mongoose model for deterministic generation of
 * order numbers (KZ-100001+), ZATCA tax invoices (INV-000001+), and credit notes (CN-000001+).
 */

import mongoose, { type Model, type HydratedDocument } from 'mongoose';

export interface ICounter {
  _id?: mongoose.Types.ObjectId | string;
  name: string;
  seq: number;
}

export type CounterDocument = HydratedDocument<ICounter>;

const counterSchema = new mongoose.Schema<ICounter>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    seq: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: false,
  },
);

const CounterModel: Model<ICounter> =
  (mongoose.models.Counter as Model<ICounter> | undefined) ||
  mongoose.model<ICounter>('Counter', counterSchema);

export default CounterModel;
