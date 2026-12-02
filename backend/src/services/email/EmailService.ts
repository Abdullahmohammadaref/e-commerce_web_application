/**
 * @file EmailService.ts
 * @description Pluggable transactional email (spec §2.8): routes to the SMTP adapter (Gmail app password)
 * or the in-memory mock outbox by EMAIL_PROVIDER. Sending is fire-and-forget after the database update;
 * failures are logged and never fail the request. Tests call `flush()` before asserting the outbox.
 */

import { MockEmailAdapter } from './MockEmailAdapter.ts';
import { SmtpEmailAdapter } from './SmtpEmailAdapter.ts';

export type EmailTag =
  | 'order_confirmed'
  | 'order_shipped'
  | 'order_ready_for_pickup'
  | 'order_cancelled'
  | 'account_claim';

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  tag: EmailTag;
}

export interface EmailProvider {
  readonly id: 'smtp' | 'mock';
  send(message: EmailMessage): Promise<void>;
}

/** Shared mock instance so tests can read the outbox. */
export const mockEmailAdapter = new MockEmailAdapter();

class EmailServiceImpl {
  private smtp: SmtpEmailAdapter | null = null;
  private readonly pending = new Set<Promise<boolean>>();

  provider(): EmailProvider {
    if ((process.env.EMAIL_PROVIDER || 'mock').trim().toLowerCase() === 'smtp') {
      this.smtp ??= new SmtpEmailAdapter();
      return this.smtp;
    }
    return mockEmailAdapter;
  }

  /** Queues a message without blocking the caller. Errors are logged, never thrown. */
  queue(message: EmailMessage): void {
    if (!message.to) return;
    const task = this.deliver(message).finally(() => {
      this.pending.delete(task);
    });
    this.pending.add(task);
  }

  /** Sends now and reports whether it worked. Never throws. */
  async deliver(message: EmailMessage): Promise<boolean> {
    try {
      await this.provider().send(message);
      return true;
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.error(`[email] Failed to send "${message.tag}" email: ${reason}`);
      return false;
    }
  }

  /** Waits for every queued email to settle (tests and graceful shutdown). */
  async flush(): Promise<void> {
    while (this.pending.size > 0) {
      await Promise.allSettled(Array.from(this.pending));
    }
  }
}

export const EmailService = new EmailServiceImpl();

export default EmailService;
