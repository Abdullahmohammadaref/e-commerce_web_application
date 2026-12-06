/**
 * @file orderNumberService.ts
 * @description Atomic sequential number generator for Karizma order IDs (KZ-100001+),
 * ZATCA simplified tax invoices (INV-000001+), and credit notes (CN-000001+).
 */

import CounterModel from '../../models/counter.model.ts';

async function incrementCounter(name: string): Promise<number> {
  const doc = await CounterModel.findOneAndUpdate(
    { name },
    { $inc: { seq: 1 } },
    { upsert: true, new: true },
  );
  return doc.seq;
}

export async function nextOrderNumber(): Promise<string> {
  const seq = await incrementCounter('order_number');
  return `KZ-${100000 + seq}`;
}

export async function nextInvoiceNumber(): Promise<string> {
  const seq = await incrementCounter('invoice_number');
  return `INV-${String(seq).padStart(6, '0')}`;
}

export async function nextCreditNoteNumber(): Promise<string> {
  const seq = await incrementCounter('credit_note_number');
  return `CN-${String(seq).padStart(6, '0')}`;
}
