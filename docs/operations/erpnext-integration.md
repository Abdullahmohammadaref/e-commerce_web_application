# ERPNext Integration Runbook

This runbook documents how Karizma Middle East integrates with ERPNext for inventory synchronization, order push, and health monitoring.

## Environment Variables

Configure these variables in `backend/.env`:

- `ERPNEXT_BASE_URL`: Base URL of your ERPNext instance (for example `https://erp.karizma.sa` or `http://localhost:8000`).
- `ERPNEXT_API_KEY`: ERPNext API key.
- `ERPNEXT_API_SECRET`: ERPNext API secret.
- `ERPNEXT_WEBHOOK_SECRET`: Shared HMAC-SHA256 secret used to verify incoming webhooks from ERPNext.

## Outbound Order Sync

`ErpnextSyncService` (`backend/src/services/erpnext/ErpnextSyncService.ts`) pushes paid orders to ERPNext (`POST /api/resource/Sales Order`) when configured. If `ERPNEXT_BASE_URL`, `ERPNEXT_API_KEY`, or `ERPNEXT_API_SECRET` are missing, outbound sync degrades gracefully and logs a warning without blocking checkout.

## Inbound Inventory Webhook

ERPNext pushes stock updates to:

- `POST /api/webhooks/erpnext/inventory`

Requests must include `x-erpnext-signature` containing the hex HMAC-SHA256 digest of the raw JSON body signed with `ERPNEXT_WEBHOOK_SECRET`.

Payload format:

```json
{
  "items": [
    {
      "sku": "ERP-SKU-1",
      "warehouseCode": "jeddah1",
      "quantity": 18
    }
  ]
}
```

## Health Check Ping

Staff can test connectivity from the Admin Console or via:

- `POST /api/webhooks/erpnext/ping`
