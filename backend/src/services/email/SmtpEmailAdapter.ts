/**
 * @file SmtpEmailAdapter.ts
 * @description SMTP email adapter (nodemailer). Defaults to Gmail `smtp.gmail.com:465` with an app
 * password from SMTP_USER / SMTP_PASS; transactional emails only (Gmail allows roughly 500 per day).
 */

import nodemailer, { type Transporter } from 'nodemailer';
import type { EmailMessage, EmailProvider } from './EmailService.ts';

export class SmtpEmailAdapter implements EmailProvider {
  readonly id = 'smtp' as const;
  private transporter: Transporter | null = null;

  private getTransporter(): Transporter {
    if (this.transporter) return this.transporter;
    const user = process.env.SMTP_USER || '';
    const pass = process.env.SMTP_PASS || '';
    if (!user || !pass) {
      throw new Error('SMTP_USER and SMTP_PASS must be set when EMAIL_PROVIDER=smtp');
    }
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: (process.env.SMTP_SECURE || 'true') !== 'false',
      auth: { user, pass },
    });
    return this.transporter;
  }

  async send(message: EmailMessage): Promise<void> {
    const transporter = this.getTransporter();
    const fromName = process.env.EMAIL_FROM_NAME || 'Karizma Middle East';
    await transporter.sendMail({
      from: `"${fromName.replace(/"/g, '')}" <${process.env.SMTP_USER}>`,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  }
}

export default SmtpEmailAdapter;
