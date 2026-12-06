# Karizma Middle East — Operations & Integrations Manual

Central operations index for configuring and troubleshooting payments, shipping, National Address lookup, transactional email, and ZATCA tax compliance in Karizma Middle East.

## Manuals

1. [integrations-env.md](./integrations-env.md) — Complete `backend/.env` reference, startup validation rules, and local dev vs production vs test mode switches.
2. [moyasar-payments.md](./moyasar-payments.md) — Moyasar Sandbox/Live setup, Web Card Form (Mada/Visa/MC/Apple Pay/STC Pay), webhook verification token flow, and maintenance/refund procedures.
3. [oto-shipping.md](./oto-shipping.md) — OTO Logistics API v2 setup (`refresh_token`), warehouse `otoPickupLocationCode` mapping, webhook HMAC-SHA256 registration, timeout recovery, and manual dispatch fallback.
4. [address-lookup.md](./address-lookup.md) — Saudi Post (SPL) National Address lookup, OTO short-code fallback, OSM Nominatim fallback, and 30-day MongoDB caching.

## Admin Console Quick Start

Before accepting real orders or generating compliant ZATCA Phase 1 tax invoices, a **Manager** or **Admin** should sign in to `/admin/settings/business` and complete:

1. **Legal Entity & ZATCA Info**: Legal business name (AR & EN), 15-digit VAT Registration Number (TRN), and Commercial Registration (CR). *(Until configured, orders issue non-tax order receipts without ZATCA QR codes.)*
2. **Customer Support & Staff Alerts**: Public support phone/WhatsApp/email (footer + announcement bar hide empty channels cleanly) and private `staffAlertEmail` for operational alerts (payment reconciliation anomalies, SPL quota exhaustion, OTO shipment errors).
3. **Store Branches / Warehouses**: Configure active stock locations with their Saudi National Address short code (one-click `"Fill from SPL"` button) and matching OTO Dashboard `otoPickupLocationCode` for pickup availability & courier dispatch.
