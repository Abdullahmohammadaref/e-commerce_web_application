/**
 * @file staffAlerts.ts
 * @description Operational staff alert formatter and cooldown-throttled recipient resolver
 * reading StorefrontSettings.staffAlertEmail with graceful fallback to env configuration.
 */

import mongoose from 'mongoose';
import StorefrontSettings from '../../../models/storefront_settings.model.js';
import type { EmailSendPayload } from './MockEmailAdapter.ts';

export type StaffAlertCategory =
  | 'missing_env_keys'
  | 'sweep_payment_unconfirmed'
  | 'refund_failed'
  | 'shipment_error'
  | 'delivery_failed'
  | 'spl_quota_exceeded'
  | 'carrier_sync_error';

const ALERT_COOLDOWN_MS = 15 * 60 * 1000;
const lastSentMap = new Map<string, number>();

const SettingsModel = StorefrontSettings as unknown as mongoose.Model<{
  staffAlertEmail?: string;
  supportContact?: { email?: string };
}>;

export async function resolveStaffAlertRecipient(): Promise<string> {
  try {
    const doc = await SettingsModel.findOne().select('staffAlertEmail supportContact').lean();
    if (doc?.staffAlertEmail?.trim()) {
      return doc.staffAlertEmail.trim().toLowerCase();
    }
    if (doc?.supportContact?.email?.trim()) {
      return doc.supportContact.email.trim().toLowerCase();
    }
  } catch {
    // Fallback to env below if DB unavailable during boot
  }
  return (process.env.STAFF_ALERT_EMAIL || process.env.SMTP_USER || '').trim().toLowerCase();
}

export function shouldThrottleAlert(throttleKey: string): boolean {
  if (process.env.NODE_ENV === 'test') return false;
  const now = Date.now();
  const prev = lastSentMap.get(throttleKey);
  if (prev && now - prev < ALERT_COOLDOWN_MS) {
    return true;
  }
  lastSentMap.set(throttleKey, now);
  return false;
}

export function clearAlertThrottle(): void {
  lastSentMap.clear();
}

export function buildStaffAlertEmail(
  recipient: string,
  category: StaffAlertCategory,
  title: string,
  details: string,
): EmailSendPayload {
  const subject = `[Karizma Staff Alert] ${category}: ${title}`;
  const text = `Category: ${category}\nTitle: ${title}\n\nDetails:\n${details}\n\nTimestamp: ${new Date().toISOString()}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;border:1px solid #c62828;padding:20px;background:#ffffff;color:#121110;">
      <p style="margin:0 0 8px;font-size:12px;text-transform:uppercase;color:#c62828;font-weight:bold;">
        Operational Alert • ${category}
      </p>
      <h2 style="margin:0 0 12px;font-size:16px;">${title}</h2>
      <pre style="white-space:pre-wrap;background:#fcfbf9;border:1px solid #e5e0dc;padding:12px;font-size:13px;">${details}</pre>
      <p style="margin-top:14px;font-size:11px;color:#8c827a;">Generated at ${new Date().toISOString()}</p>
    </div>
  `.trim();

  return { to: recipient, subject, html, text };
}
