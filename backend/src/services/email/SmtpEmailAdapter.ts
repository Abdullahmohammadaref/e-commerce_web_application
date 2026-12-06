/**
 * @file SmtpEmailAdapter.ts
 * @description Nodemailer SMTP adapter for transactional customer emails and staff alerts.
 * Degrades gracefully when SMTP credentials are absent in development environments.
 */

import nodemailer, { type Transporter } from 'nodemailer';
import type { EmailSendPayload, EmailSendResult } from './MockEmailAdapter.ts';

export class SmtpEmailAdapter {
  private transporter: Transporter | null = null;

  configCheck(): { ok: boolean; missing: string[] } {
    const missing: string[] = [];
    if (!process.env.SMTP_HOST?.trim()) missing.push('SMTP_HOST');
    if (!process.env.SMTP_USER?.trim()) missing.push('SMTP_USER');
    if (!process.env.SMTP_PASS?.trim()) missing.push('SMTP_PASS');
    return { ok: missing.length === 0, missing };
  }

  private getTransporter(): Transporter | null {
    const check = this.configCheck();
    if (!check.ok) return null;
    if (!this.transporter) {
      const port = Number(process.env.SMTP_PORT || 465);
      const secure =
        process.env.SMTP_SECURE !== undefined
          ? process.env.SMTP_SECURE === 'true'
          : port === 465;
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST!.trim(),
        port: Number.isFinite(port) ? port : 465,
        secure,
        auth: {
          user: process.env.SMTP_USER!.trim(),
          pass: process.env.SMTP_PASS!.trim(),
        },
      });
    }
    return this.transporter;
  }

  async send(payload: EmailSendPayload): Promise<EmailSendResult> {
    const transporter = this.getTransporter();
    if (!transporter) {
      return { accepted: false, error: 'SMTP is not configured' };
    }

    try {
      const fromName = (process.env.EMAIL_FROM_NAME || 'Karizma Middle East').trim();
      const fromEmail = process.env.SMTP_USER!.trim();
      const info = await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
      });
      return { accepted: true, messageId: info.messageId };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'SMTP delivery failed';
      return { accepted: false, error: message };
    }
  }
}
