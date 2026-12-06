# Environment Variables & Startup Behavior Reference

Keep all credentials strictly inside `backend/.env` (never committed to Git). See `backend/.env.example` for the authoritative template.

## Required & Optional Variables (`backend/.env`)

### Core Server & Secrets
- `PORT=5025` — Express HTTP listen port.
- `MONGODB_CONNECTION_STRING` — MongoDB Atlas or self-hosted URI.
- `JWT_SECRET` — Staff & customer JWT signing secret.
- `SESSION_SECRET` — Guest session (`x-guest-session`) HMAC secret.
- `ORDER_TOKEN_SECRET` — HMAC secret for guest `?token=` order tracking/invoice links.
- `PUBLIC_APP_URL` — Public base URL (e.g. `http://localhost:5173` locally or tunnel/domain URL in sandbox/live testing) used for Moyasar callbacks and order confirmation / claim emails.

### Payments (Moyasar / Mock)
- `CARD_PAYMENT_PROVIDER=moyasar` — Set to `mock` ONLY in local dev when testing checkout offline without real gateway keys (`NODE_ENV=test` always uses `MockPaymentAdapter`, and `NODE_ENV=production` rejects `mock`).
- `MOYASAR_PUBLISHABLE_KEY` — Public `pk_test_...` / `pk_live_...` key returned to the frontend by `GET /api/orders/payment-config`.
- `MOYASAR_SECRET_KEY` — Secret `sk_test_...` / `sk_live_...` key used by backend HTTP Basic Auth against `https://api.moyasar.com/v1`.
- `MOYASAR_WEBHOOK_SECRET` — Shared secret verified against incoming `POST /api/payments/webhooks/moyasar` payloads.
- `PAYMENT_RESERVATION_MINUTES=30` — Stock hold duration (minutes) for pending online checkout orders before scheduled release.

> [!NOTE]
> If `MOYASAR_PUBLISHABLE_KEY` or `MOYASAR_SECRET_KEY` is missing while `CARD_PAYMENT_PROVIDER=moyasar`, the server boots normally instead of crashing, logs a clear startup warning, and sets `onlinePaymentsAvailable: false` on `/api/orders/payment-config` (Store Pickup `pay_at_store` remains functional).

### Shipping & Logistics (OTO)
- `SHIPPING_CARRIER_PROVIDER=oto` — Supports `oto` or `manual` (`mock` allowed outside production).
- `OTO_BASE_URL=https://api.tryoto.com` — Use `https://staging-api.tryoto.com` for OTO staging sandbox or `https://api.tryoto.com` for production.
- `OTO_REFRESH_TOKEN` — Permanent refresh token from OTO Dashboard -> Settings -> API Integrations.
- `OTO_DEFAULT_DELIVERY_OPTION_ID` — Optional default OTO carrier rate ID passed to `/rest/v2/createShipment`.
- `OTO_DEFAULT_PICKUP_LOCATION_CODE` — Fallback warehouse location code if a branch record has no `otoPickupLocationCode`.
- `OTO_WEBHOOK_SECRET` — Secret key used to verify Base64 HMAC-SHA256 signatures on `POST /api/shipping/webhooks/oto`.
- `OTO_WEBHOOK_AUTH_KEY` — Optional `authorizationKey` header/body check for OTO webhooks.

### Saudi National Address & Geocoding
- `ADDRESS_LOOKUP_PROVIDER=spl` — Set to `mock` to bypass live SPL/OSM calls during local dev (`NODE_ENV=test` uses mock unless `ADDRESS_FORCE_CHAIN_IN_TEST=true`).
- `SPL_NATIONAL_ADDRESS_API_KEY` — API key for Saudi Post (`apina.address.gov.sa`).
- `ADDRESS_RATE_LIMIT_MAX=40` — Per-IP requests allowed per 15 minutes on `/api/address/*`.

### Transactional Email & Staff Alerts
- `EMAIL_PROVIDER=smtp` — Set to `mock` to capture emails in memory without SMTP credentials.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM_NAME` — Nodemailer SMTP transport configuration (`EMAIL_FROM_NAME` defaults to `Karizma Middle East`, sending as `SMTP_USER`).
- `STAFF_ALERT_EMAIL` — Fallback alert recipient if `StorefrontSettings.staffAlertEmail` and `supportContact.email` are unset.
