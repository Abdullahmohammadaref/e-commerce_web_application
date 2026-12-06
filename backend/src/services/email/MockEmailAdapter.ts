/**
 * @file MockEmailAdapter.ts
 * @description In-memory offline email adapter capturing transactional emails and staff alerts
 * in an inspectable outbox for Vitest assertions without network or SMTP calls.
 */

export interface SentEmailRecord {
  id: string;
  to: string;
  subject: string;
  html: string;
  text: string;
  sentAt: Date;
}

export interface EmailSendPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  accepted: boolean;
  messageId?: string;
  error?: string;
}

export class MockEmailAdapter {
  private outbox: SentEmailRecord[] = [];
  private counter = 0;

  async send(payload: EmailSendPayload): Promise<EmailSendResult> {
    this.counter += 1;
    const id = `mock_email_${this.counter}`;
    this.outbox.push({
      id,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      sentAt: new Date(),
    });
    return { accepted: true, messageId: id };
  }

  getOutbox(): SentEmailRecord[] {
    return [...this.outbox];
  }

  clearOutbox(): void {
    this.outbox = [];
  }
}
