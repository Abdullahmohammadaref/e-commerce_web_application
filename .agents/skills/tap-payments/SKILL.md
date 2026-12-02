---
name: tap-payments
description: Integrates Tap Payments (Charges API, Hosted Checkout, Web Card SDK v2, Apple/Google/Samsung Pay, Authorize/Capture, Saved Cards & Recurring MIT, Refunds, and Webhook hashstring verification) on a Node.js backend and web frontend. Use when writing specs, endpoints, or debugging anything involving Tap Payments, api.tap.company, chg_/auth_/tok_/cus_, or CardSDK.
---

# Tap Payments Integration

## Quick Reference
- **Base URL:** `https://api.tap.company/v2`
- **Auth:** Bearer token on backend: `Authorization: Bearer ${TAP_SECRET_KEY}`
- **Keys (from env vars — never hardcode):**
  - `TAP_SECRET_KEY` (`sk_test_*` / `sk_live_*`): Backend-only. Never expose to frontend.
  - `TAP_PUBLIC_KEY` (`pk_test_*` / `pk_live_*`): Frontend SDKs only. Live Web SDKs require domain registration with Tap (`integrations@tap.company`).
  - `TAP_MERCHANT_ID`: Required in merchant objects / SDK configs.
- **Amounts:** Positive **decimal** in major currency units (e.g., `10.50` for SAR/AED/USD; up to **3 decimal places** for `KWD`, `BHD`, `OMR`). Minimum charge: `0.100`.
- **Idempotency:** Pass `reference.idempotent` in Charges and Refunds to safely prevent duplicate transactions on retries.

## Integration Paths

### Option A: Hosted Payment Page (Fastest — API Only)
1. **Create Charge (Backend):** `POST /v2/charges`
   - Required: `amount`, `currency`, `customer` (`first_name`, `email`, plus `phone: { country_code, number }` without `+`), `source: { id }`, `redirect: { url }`, `post: { url }` (webhook).
   - Common `source.id` values: `src_all` (all enabled methods), `src_card` (cards only), `src_sa.mada`, `src_kw.knet` (KWD only), `src_bh.benefit` (BHD only), `src_qa.qpay` (QAR only), `src_omannet` (OMR only), `src_sa.stcpay`, `src_tabby.installement` (valid mobile required; min 10 SAR/AED or 1 KWD), `src_tamara`, `src_deema` (KWD only).
2. **Redirect Customer:** When response `status === "INITIATED"`, do a **full browser redirect** to `transaction.url` (do NOT embed local methods like QPay/KNET or Card SDK in an iframe).
3. **Verify Result (Backend):**
   - Customer returns to `redirect.url?tap_id={charge_id}`.
   - Call `GET /v2/charges/{charge_id}` AND process the `post.url` webhook.
   - Only fulfill orders when `status === "CAPTURED"` (`response.code === "000"`).

### Option B: Embedded Web Card SDK v2 (Custom Checkout UI)
1. **Load SDK:** `<script src="https://tap-sdks.b-cdn.net/card/1.0.2/index.js"></script>` and a `<div id="card-sdk-id"></div>` container (never inside an iframe).
2. **Render & Tokenize:** Call `window.CardSDK.renderTapCard('card-sdk-id', config)`, then trigger `window.CardSDK.tokenize()` on submit.
3. **Charge Token:** Receive `tok_xxx` in `onSuccess` (one-time use, **expires in 5 minutes**). Send `tok_xxx` to backend and call `POST /v2/charges` with `source: { id: "tok_xxx" }`. Redirect to `transaction.url` if 3DS returns `INITIATED`.

## Core Endpoints
| Operation | Method & Path | Notes |
| :--- | :--- | :--- |
| Create Charge | `POST /v2/charges` | Direct capture, hosted checkout, or capture an `auth_...` |
| Retrieve / Update Charge | `GET` / `PUT /v2/charges/{charge_id}` | `PUT` updates `description` / `metadata` only |
| List Charges | `POST /v2/charges/list` | Cursor pagination via `starting_after` (max 50/page) |
| Create Authorize | `POST /v2/authorize` | Credit cards only (or mada with `authorize_debit: true`); supports `auto: { type: "VOID"|"CAPTURE", time: 1..168 }` |
| Capture Authorize | `POST /v2/charges` | Pass `source: { id: "auth_..." }` and `customer: { id: "cus_..." }` |
| Create Refund | `POST /v2/refunds` | Required: `charge_id`, `amount`, `currency`, `reason` (`duplicate`, `fraudulent`, `requested_by_customer`) |
| Create Token (Wallets/Saved) | `POST /v2/tokens` | Tokenize Apple Pay, Google Pay (`gateway: "tappayments"`), Samsung Pay, or saved card |

## Saved Cards & Recurring Payments (MIT)
1. Save Card feature must be enabled by Tap on your merchant account.
2. On the customer's first 3DS payment (`POST /v2/charges` or `/v2/authorize`), pass `save_card: true` (**customer phone number is required**).
3. Persist three IDs from the captured response: `customer.id` (`cus_...`), `card.id` (`card_...`), and `payment_agreement.id` (`payment_agreement_...`).
4. For each recurring charge:
   - Create a fresh one-time token from the saved `card.id` (expires in 5 minutes; `card_...` cannot be passed directly to Charges).
   - Call `POST /v2/charges` with `source: { id: "tok_..." }`, `customer: { id: "cus_..." }`, `customer_initiated: false`, and `payment_agreement: { id: "payment_agreement_..." }`.
   - Note: Local methods like KNET/Benefit do not support non-3DS MIT recurring charges.

## Marketplace Splits, Statuses & Webhooks
- **Splits:** Add `destinations: { destination: [{ id, amount, currency }] }` on Charges and Refunds.
- **Charge Statuses:** `CAPTURED` (success), `INITIATED` (awaiting redirect/3DS), `IN_PROGRESS` (e.g., Fawry), and failures `ABANDONED`, `CANCELLED`, `FAILED`, `DECLINED`, `RESTRICTED`, `VOID`, `TIMEDOUT`, `UNKNOWN`.
- **Refund Statuses:** `REFUNDED`, `PENDING`, `ACCEPTED` (v2 beta), `DECLINED`, `FAILED`, `REJECTED`.
- **Webhook Security:** Tap POSTs raw JSON to `post.url` with a `hashstring` header. Always validate `hashstring` using HMAC-SHA256 with `TAP_SECRET_KEY` before updating order state.
- **SDK Request Hash (BenefitPay / Checkout SDKs):** Generate server-side using HMAC-SHA256 with `TAP_SECRET_KEY` over:
  `x_publickey${publicKey}x_amount${formattedAmount}x_currency${currency}x_transaction${transactionRef}x_post${postUrl}`
- **Apple Pay Web SDK:** Register domain + host `/.well-known/apple-developer-merchantid-domain-association`. Use `@tap-payments/apple-pay-button@1.3.0+` if UAE Jaywan cards are needed.

## References
Load only relevant sections from `references/` (ignore iOS/Android/Flutter SDKs, ProGuard rules, WooCommerce, and SmartPOS Intents unless explicitly building mobile/POS):
- `references/tap-docs.md` — Web Card SDK v2 parameters/events, Apple/Google/Samsung Pay flows, Recurring Payments, and local GCC methods (KNET, Benefit, QPay, OmanNet, Tabby, Tamara, Deema, Jaywan).
- `references/tap-ref.md` — OpenAPI schemas and response payloads for Charges, Authorize, and Refunds.