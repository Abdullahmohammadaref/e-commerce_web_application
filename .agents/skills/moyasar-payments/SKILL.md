---
name: moyasar-payments
description: Integrates Moyasar payment gateway (Payment Intents, Cards, 3DS, Apple/Google/Samsung Pay, STC Pay, SADAD Bill, Invoices, Tokenization, Capture/Void/Refund, and Webhooks) on a Node.js backend and web frontend. Use when writing specs, endpoints, webhook handlers, or debugging anything involving Moyasar, api.moyasar.com, pk_test_/sk_test_, or /v1/payments.
---

# Moyasar Payments Integration

## Quick Reference
- **Base URL:** `https://api.moyasar.com/v1` (HTTPS mandatory; HTTP is rejected).
- **Auth:** HTTP Basic Auth with API key as username and **empty password**:
  `Authorization: Basic ${Buffer.from(`${API_KEY}:`).toString('base64')}`
- **Keys (from env vars — never hardcode):**
  - `MOYASAR_PUBLISHABLE_KEY` (`pk_test_*` / `pk_live_*`): Frontend-safe. Restricted to Create Payment, Fulfill Payment Intent, and Create Token.
  - `MOYASAR_SECRET_KEY` (`sk_test_*` / `sk_live_*`): Backend-only. Never expose to client code. Live secret keys require **Allowed IPs** configured in the Moyasar Dashboard first, or requests return `401`.
- **Amounts:** Positive **integer in the smallest currency unit** (minor units):
  - `1000` = `10.00 SAR` (halalas), `1000` = `1.000 KWD` (fils), `10` = `10 JPY`.
  - Minimum card payment: `100`. Minimum SADAD Bill: `10000` (`100.00 SAR`).
- **Multi-Currency:** Supported on cards (Visa/Mastercard) for `SAR`, `AED`, `BHD`, `KWD`, `QAR`, `USD` (requires account enablement; always settles in `SAR`).

## Recommended Checkout Flow (Payment Intents)
Prefer **Payment Intents** for browser checkouts so the backend locks `amount`, `currency`, `description`, and `callback_url` before the browser submits card data.

1. **Create Intent (Backend, Secret Key):** `POST /v1/payment_intents`
   - Required: `amount`, `currency` (defaults `SAR`), `callback_url` (**must be set here for card/token payments**; cannot be added at fulfillment).
   - Returns `{ id, client_secret, status: "created", expires_at }`. Intents expire in **1 hour** (fixed).
   - Return only `id` and `client_secret` to the frontend. Never log `client_secret` or put it in URLs.
2. **Fulfill Intent (Frontend, Publishable Key):** `POST /v1/payment_intents/{id}/fulfill`
   - Pass `client_secret` + `source` (or configure Moyasar.js v2.3.0+ with `use_payment_intent: true` and fetch the intent inside `on_initiating`).
   - Returns a standard Payment object (`201 Created`).
3. **3DS & Redirect:**
   - 3DS runs automatically (`source["3ds"]` defaults `true`).
   - If `status === "initiated"`, redirect customer to `source.transaction_url`.
   - After 3DS, customer returns to `callback_url?id={payment_id}`.
4. **Server-Side Verification (Mandatory):**
   - Never trust redirect query params or intent `status === "fulfilled"` (declined payments still consume the intent).
   - Fetch `GET /v1/payments/{id}` with **Secret Key** and verify `status === "paid"`, `amount`, and `currency` before fulfilling the order.

## Core Endpoints
| Operation | Method & Path | Auth | Notes |
| :--- | :--- | :--- | :--- |
| Create Payment Intent | `POST /v1/payment_intents` | Secret | Locks amount/currency/callback_url (1h expiry) |
| Fulfill Intent | `POST /v1/payment_intents/{id}/fulfill` | Publishable | Single-use; decline consumes intent |
| Fetch / Cancel Intent | `GET` / `POST /v1/payment_intents/{id}/cancel` | Secret | Cancel only if `created` and unexpired |
| Create Payment | `POST /v1/payments` | Publishable* | *Secret key for SADAD / decrypted tokens |
| Fetch Payment | `GET /v1/payments/{id}` | Secret | Source of truth for order confirmation |
| Capture Payment | `POST /v1/payments/{id}/capture` | Secret | From `authorized` (`manual: true`); optional partial `amount`; 14-day Mada window |
| Void Payment | `POST /v1/payments/{id}/void` | Secret | From `authorized` (14d Mada) or `paid`/`captured` (~2h window); avoids refund fees |
| Refund Payment | `POST /v1/payments/{id}/refund` | Secret | From `paid`/`captured`; optional partial `amount` |
| Create / Fetch / Delete Token | `POST /v1/tokens`, `GET`/`DELETE /v1/tokens/{id}` | Pub / Secret | Prefer `source.save_card: true` on payment to save + charge in one step |
| Create Invoice | `POST /v1/invoices` | Secret | Hosted payment link; supports optional `phone` SMS |

## Tokenization Rules
- **Save during payment (preferred):** Set `source.save_card: true`. Save `payment.source.token` in `on_completed` **before** the 3DS redirect; token becomes `active` once 3DS completes.
- **Charge saved token:** `POST /v1/payments` with `source: { type: "token", token: "token_..." }` (3DS defaults `false` on active recurring tokens; `save_only: true` tokens are single-use and always run 3DS).

## Webhooks & Error Handling
- **Webhook Setup:** HTTPS endpoint + `secret_token`. New webhooks start `Unverified` and must confirm the 6-digit `data.verification_code` from the `webhook_verification` event (30-min expiry).
- **Webhook Verification:** Validate `secret_token` on every incoming payload and make handlers idempotent.
- **Key Events:** `payment_paid`, `payment_failed`, `payment_refunded`, `payment_voided`, `payment_authorized`, `payment_captured`, `payment_verified`, `payment_expired` (SADAD), `balance_transferred`.
- **Error Mapping:** Declined payments still return HTTP `201` with `status: "failed"`. Rely on `status` for success/failure and map failure reasons on `source.response_code` (`"00"` = approved). If `source.response_code` is `null`, inspect `source.message` (3DS errors, timeouts, blocks).
- **Coupons Gotcha:** If Moyasar auto-applies a BIN coupon, the charged amount is reduced and `#coupon_*` keys appear in `metadata`—reconcile the order amount or pass `apply_coupon: false`.

## Sandbox Quick Tests
- **Card Paid:** Mada `4201320111111010`, Visa `4111111111111111`, Visa frictionless `4111114005765430`, Mastercard `5421080101000000` (any 2-word name, future expiry, 3-digit CVC).
- **Apple/Samsung Pay:** Outcome is driven by amount (`20000`–`30000` = `paid`; `110100`–`120000` = insufficient funds).
- **SADAD Bill:** Settles via webhook in ~5 min (`50000` = `expired`; any other amount >= `10000` = `paid`).

## References
Load only the sections needed from `references/moyasar.md`:
- `## Form Configuration` — Moyasar.js options, callbacks (`on_initiating`, `on_completed`, `on_failure`), and AFT keys.
- `## Response Codes` & `## 3DS Errors` & `## Payment Errors` — Full acquirer code and 3DS failure tables.
- `## Basic Integration(Sadad-bill)` & `## Basic Integration(Stc-pay)` — Local Saudi payment methods.
- `## Payout Details` — Payout accounts, channels (`internal`, `ips`, `sarie`), and sandbox test scenarios.