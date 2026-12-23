/**
 * @file erpnextWebhookController.ts
 * @description Inbound ERPNext HMAC-SHA256 inventory webhook listener and connection ping handler.
 */

import type { Request, Response } from 'express';
import { ErpnextSyncService } from '../services/erpnext/ErpnextSyncService.ts';
import type { ErpnextInventoryUpdate } from '../types/admin.ts';

export async function handleErpnextInventoryWebhook(req: Request, res: Response): Promise<void> {
  try {
    const secret = (process.env.ERPNEXT_WEBHOOK_SECRET || '').trim();
    if (secret) {
      const sig = String(req.headers['x-erpnext-signature'] || '');
      const raw = JSON.stringify(req.body || {});
      if (!ErpnextSyncService.verifyHmacSignature(raw, sig, secret)) {
        res.status(401).json({ message: 'Invalid ERPNext webhook signature' });
        return;
      }
    }
    const items = Array.isArray(req.body?.items) ? (req.body.items as ErpnextInventoryUpdate[]) : [];
    const result = await ErpnextSyncService.applyInventoryUpdates(items);
    res.status(200).json({ received: true, ...result });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'ERPNext sync failed' });
  }
}

export async function pingErpnext(req: Request, res: Response): Promise<void> {
  const result = await ErpnextSyncService.ping(
    typeof req.body?.baseUrl === 'string' ? req.body.baseUrl : undefined,
    typeof req.body?.apiKey === 'string' ? req.body.apiKey : undefined,
    typeof req.body?.apiSecret === 'string' ? req.body.apiSecret : undefined,
  );
  res.status(200).json(result);
}
