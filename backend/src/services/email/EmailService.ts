/**
 * @file EmailService.ts
 * @description Fire-and-forget bilingual transactional email dispatcher and operational staff alerter.
 * Uses MockEmailAdapter in tests or when EMAIL_PROVIDER=mock, and SmtpEmailAdapter otherwise.
 */

import mongoose from 'mongoose';
import StorefrontSettings from '../../../models/storefront_settings.model.js';
import type { CreditNoteSnapshot, IOrder, RefundLedgerEntry } from '../../types/order.ts';
import { MockEmailAdapter, type EmailSendPayload, type SentEmailRecord } from './MockEmailAdapter.ts';
import { SmtpEmailAdapter } from './SmtpEmailAdapter.ts';
import {
  buildStaffAlertEmail,
  resolveStaffAlertRecipient,
  shouldThrottleAlert,
  type StaffAlertCategory,
} from './staffAlerts.ts';
import {
  deliveryFailedEmail,
  orderCancelledEmail,
  orderConfirmationEmail,
  orderReadyForPickupEmail,
  orderShippedEmail,
  refundIssuedEmail,
  type EmailSupportFooter,
} from './templates.ts';

const SettingsModel = StorefrontSettings as unknown as mongoose.Model<{
  supportContact?: EmailSupportFooter;
}>;

async function loadSupportFooter(): Promise<EmailSupportFooter> {
  try {
    const doc = await SettingsModel.findOne().select('supportContact').lean();
    return doc?.supportContact || {};
  } catch {
    return {};
  }
}

export class EmailService {
  private static mockAdapter = new MockEmailAdapter();
  private static smtpAdapter = new SmtpEmailAdapter();

  static isMockMode(): boolean {
    if (process.env.NODE_ENV === 'test') return true;
    return (process.env.EMAIL_PROVIDER || '').trim().toLowerCase() === 'mock';
  }

  static getMockOutbox(): SentEmailRecord[] {
    return this.mockAdapter.getOutbox();
  }

  static clearMockOutbox(): void {
    this.mockAdapter.clearOutbox();
  }

  static async sendRaw(payload: EmailSendPayload): Promise<void> {
    if (!payload.to || !payload.to.trim()) return;
    try {
      const adapter = this.isMockMode() ? this.mockAdapter : this.smtpAdapter;
      const result = await adapter.send(payload);
      if (!result.accepted && process.env.NODE_ENV !== 'test') {
        console.warn(`[EmailService] Email not delivered (${payload.subject}): ${result.error}`);
      }
    } catch (err) {
      if (process.env.NODE_ENV !== 'test') {
        console.warn('[EmailService] Unexpected dispatch error:', err);
      }
    }
  }

  static async queueOrderConfirmation(
    order: IOrder,
    options: { claimUrl?: string; trackingLink?: string } = {},
  ): Promise<void> {
    const support = await loadSupportFooter();
    const payload = orderConfirmationEmail(order, { ...options, support });
    await this.sendRaw(payload);
  }

  static async queueReadyForPickup(order: IOrder): Promise<void> {
    const support = await loadSupportFooter();
    await this.sendRaw(orderReadyForPickupEmail(order, { support }));
  }

  static async queueOrderShipped(order: IOrder): Promise<void> {
    const support = await loadSupportFooter();
    await this.sendRaw(orderShippedEmail(order, { support }));
  }

  static async queueDeliveryFailed(order: IOrder, reason = ''): Promise<void> {
    const support = await loadSupportFooter();
    await this.sendRaw(deliveryFailedEmail(order, reason, { support }));
  }

  static async queueRefundIssued(
    order: IOrder,
    refund: RefundLedgerEntry,
    creditNote?: CreditNoteSnapshot,
  ): Promise<void> {
    const support = await loadSupportFooter();
    await this.sendRaw(refundIssuedEmail(order, refund, creditNote, { support }));
  }

  static async queueOrderCancelled(order: IOrder, reason = ''): Promise<void> {
    const support = await loadSupportFooter();
    await this.sendRaw(orderCancelledEmail(order, reason, { support }));
  }

  static async queueStaffAlert(
    category: StaffAlertCategory,
    title: string,
    details: string,
    throttleKey?: string,
  ): Promise<void> {
    const key = throttleKey || `${category}:${title}`;
    if (shouldThrottleAlert(key)) return;
    const recipient = await resolveStaffAlertRecipient();
    if (!recipient) {
      if (process.env.NODE_ENV !== 'test') {
        console.warn(`[StaffAlert:${category}] ${title} — ${details}`);
      }
      return;
    }
    const payload = buildStaffAlertEmail(recipient, category, title, details);
    await this.sendRaw(payload);
  }
}
