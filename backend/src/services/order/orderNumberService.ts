/**
 * @file orderNumberService.ts
 * @description Atomic sequential number generator for Karizma order IDs (KZ-100001+),
 * ZATCA simplified tax invoices (INV-000001+), and credit notes (CN-000001+).
 */

import CounterModel from '../../models/counter.model.ts';
import OrderModel from '../../models/order.model.ts';

async function computeOrderFloor(): Promise<number> {
  const [counterDocs, latestByCreated, highestByNumber] = await Promise.all([
    CounterModel.collection.find({}).toArray(),
    OrderModel.find({ orderNumber: /^KZ-\d+$/ }, { orderNumber: 1 })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
    OrderModel.find({ orderNumber: /^KZ-\d+$/ }, { orderNumber: 1 })
      .sort({ orderNumber: -1 })
      .limit(10)
      .lean(),
  ]);

  let maxSeq = 0;
  for (const c of counterDocs) {
    if ((String(c._id) === 'order' || c.name === 'order_number') && typeof c.seq === 'number') {
      maxSeq = Math.max(maxSeq, Math.floor(c.seq));
    }
  }
  for (const row of [...latestByCreated, ...highestByNumber]) {
    const m = /^KZ-(\d+)$/.exec(String(row.orderNumber || ''));
    if (m?.[1]) {
      const num = Number.parseInt(m[1], 10);
      if (num >= 100001) {
        maxSeq = Math.max(maxSeq, num - 100000);
      }
    }
  }
  return maxSeq;
}

async function computeInvoiceFloor(): Promise<number> {
  const [highest, latest] = await Promise.all([
    OrderModel.find({ 'invoice.invoiceNumber': /^INV-\d+$/ }, { 'invoice.invoiceNumber': 1 })
      .sort({ 'invoice.invoiceNumber': -1 })
      .limit(5)
      .lean(),
    OrderModel.find({ 'invoice.invoiceNumber': /^INV-\d+$/ }, { 'invoice.invoiceNumber': 1 })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);
  let maxSeq = 0;
  for (const row of [...highest, ...latest]) {
    const m = /^INV-(\d+)$/.exec(String(row.invoice?.invoiceNumber || ''));
    if (m?.[1]) {
      maxSeq = Math.max(maxSeq, Number.parseInt(m[1], 10));
    }
  }
  return maxSeq;
}

async function computeCreditNoteFloor(): Promise<number> {
  const rows = await OrderModel.find(
    { 'refunds.creditNoteNumber': /^CN-\d+$/ },
    { 'refunds.creditNoteNumber': 1 },
  )
    .sort({ updatedAt: -1 })
    .limit(10)
    .lean();
  let maxSeq = 0;
  for (const row of rows) {
    for (const ref of row.refunds || []) {
      const m = /^CN-(\d+)$/.exec(String(ref.creditNoteNumber || ''));
      if (m?.[1]) {
        maxSeq = Math.max(maxSeq, Number.parseInt(m[1], 10));
      }
    }
  }
  return maxSeq;
}

async function incrementCounter(
  name: string,
  getFloor?: () => Promise<number>,
): Promise<number> {
  if (getFloor) {
    const floor = await getFloor();
    if (floor > 0) {
      await CounterModel.updateOne({ name }, { $max: { seq: floor } }, { upsert: true });
    }
  }
  const doc = await CounterModel.findOneAndUpdate(
    { name },
    { $inc: { seq: 1 } },
    { upsert: true, new: true },
  );
  return doc.seq;
}

export async function nextOrderNumber(): Promise<string> {
  const seq = await incrementCounter('order_number', computeOrderFloor);
  return `KZ-${100000 + seq}`;
}

export async function nextInvoiceNumber(): Promise<string> {
  const seq = await incrementCounter('invoice_number', computeInvoiceFloor);
  return `INV-${String(seq).padStart(6, '0')}`;
}

export async function nextCreditNoteNumber(): Promise<string> {
  const seq = await incrementCounter('credit_note_number', computeCreditNoteFloor);
  return `CN-${String(seq).padStart(6, '0')}`;
}
