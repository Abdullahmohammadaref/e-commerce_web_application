# OTO Shipping & Logistics Integration Manual

Karizma uses OTO REST API v2 (`/rest/v2/...`) through `OtoCarrierAdapter.ts` and `shippingWebhookController.ts`.

## 1. Obtaining Credentials & Sandbox vs Production URLs

1. Sign in to OTO Dashboard (**Settings -> API Integrations -> Connect**).
2. Generate your permanent **Refresh Token** (`OTO_REFRESH_TOKEN`).
   - Staging Sandbox: `https://staging-api.tryoto.com`
   - Production Live: `https://api.tryoto.com`
3. Set `OTO_BASE_URL` and `OTO_REFRESH_TOKEN` in `backend/.env`.
4. Map every store branch/warehouse under `/admin/settings/business` -> **Warehouses** -> **`OTO Pickup Location Code`** (`otoPickupLocationCode`) to match your OTO Warehouse/Pickup Location codes (e.g. `OTO_RUH_01`). Optionally set `OTO_DEFAULT_PICKUP_LOCATION_CODE` and `OTO_DEFAULT_DELIVERY_OPTION_ID` in `backend/.env`.

## 2. Token Lifecycle & Caching

- `OtoCarrierAdapter` exchanges `OTO_REFRESH_TOKEN` at `POST /rest/v2/refreshToken` and caches the 1-hour `access_token` in memory, refreshing proactively 5 minutes before expiry.
- On any HTTP `401` from OTO, it invalidates cache, refreshes once, and replays the request once. Failed refreshes trigger a `carrier_sync_error` staff email alert.

## 3. Booking Shipments & Timeout Safety

- From `/admin/orders/:orderNumber`, click **Book OTO Shipment & Generate AWB**.
- If `POST /rest/v2/createOrder` or `POST /rest/v2/createShipment` times out or returns `5xx`, `OtoCarrierAdapter` NEVER blindly retries creation—it calls `GET /rest/v2/orderDetails?orderId=<orderNumber>` first to recover existing `otoId` / `trackingNumber` without duplicating courier shipments.
- All OTO tracking URLs (`trackingUrl`) are stored strictly as **opaque strings** returned by OTO / webhooks.
- If OTO rejects booking (e.g. unmapped district or API outage), click **Record Manual Dispatch** to supply courier name, tracking number, and optional tracking URL directly.

## 4. Webhook Configuration (`/api/shipping/webhooks/oto`)

Register webhooks in OTO (**Dashboard -> Settings -> Webhooks** OR `POST /rest/v2/webhook`) for BOTH event types:
1. `orderStatus`
2. `shipmentError`

Set Webhook URL to:
`https://<your-public-domain-or-tunnel>/api/shipping/webhooks/oto`

Security & Reliability:
- Put the OTO webhook secret in `OTO_WEBHOOK_SECRET` (and optional `OTO_WEBHOOK_AUTH_KEY`).
- `shippingWebhookController.ts` verifies Base64 HMAC-SHA256 (`${orderId}:${status}:${timestamp}` or `${orderId}:${errorCode}:${timestamp}`), rejects timestamps older than 10 minutes (`401`), deduplicates `(orderId, status, timestamp)`, never regresses terminal order states (`delivered`), and flags `needsReview: true` + alerts staff on `shipmentError`.
- Background fallback: `CarrierSyncService` polls `POST /rest/v2/orderStatus` every 10 minutes for in-flight orders (`processing`, `shipped`).
