/**
 * @file MockEmailAdapter.ts
 * @description In-memory email outbox used in development and tests (EMAIL_PROVIDER=mock). Can be told
 * to fail so tests prove an email failure never fails an order.
 */

import type { EmailMessage, EmailProvider } from './EmailService.ts';

export class MockEmailAdapter implements EmailProvider {
  readonly id = 'mock' as const;
  readonly outbox: EmailMessage[] = [];
  private failing = false;

  async send(message: EmailMessage): Promise<void> {
    if (this.failing) {
      throw new Error('Simulated SMTP failure');
    }
    this.outbox.push(message);
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[email:mock] ${message.tag} → ${message.to}: ${message.subject}`);
    }
  }

  setFailing(failing: boolean): void {
    this.failing = failing;
  }

  clear(): void {
    this.outbox.length = 0;
    this.failing = false;
  }
}

export default MockEmailAdapter;
