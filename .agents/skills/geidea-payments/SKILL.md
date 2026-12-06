---
name: geidea-payments
description: Integrates Geidea Payment Gateway (HPP Checkout v2, Express Checkout Wallets, Direct API 3DS, Card-on-File Tokenization/MIT, Pay by Link, Subscriptions, and Callback Validation) on a Node.js backend and web frontend. Use when writing specs, endpoints, signature generators, or debugging anything involving Geidea, geideaCheckout.min.js, or /payment-intent/api/v2/direct/session.
---

# Geidea Payments Integration

## Quick Reference & Regional Endpoints
Geidea uses **region-specific hosts**. Never mix regions across API calls and frontend SDK scripts.

| Region | API Base URL | Checkout JS Script URL |
| :--- | :--- | :--- |
| **KSA** | `https://api.ksamerchant.geidea.net` | `https://www.ksamerchant.geidea.net/hpp/geideaCheckout.min.js` |
| **Egypt** | `https://api.merchant.geidea.net` | `https://www.merchant.geidea.net/hpp/geideaCheckout.min.js` |
| **UAE** | `https://api.geidea.ae` | `https://payments.geidea.ae/hpp/geideaCheckout.min.js` |

- **Auth:** HTTP Basic Auth with `GEIDEA_PUBLIC_KEY` as username and `GEIDEA_API_PASSWORD` as password:
  `Authorization: Basic ${Buffer.from(`${GEIDEA_PUBLIC_KEY}:${GEIDEA_API_PASSWORD}`).toString('base64')}`
- **Security:** `GEIDEA_API_PASSWORD` is a secret key—**never** expose it in frontend code. All session creation and API calls must run server-to-server.
- **Amounts:** **Decimal number** with up to 2 decimal places (e.g., `19.99`, NOT minor units).
- **Success Codes:** Check `responseCode === "000"` AND `detailedResponseCode === "000"`. On completed order callbacks, verify `order.status === "Success"` and `order.detailedStatus === "Paid"`.

## Signature Formulas (HMAC-SHA256 → Base64)
Always compute signatures server-side using `GEIDEA_API_PASSWORD` as the HMAC-SHA256 secret key, then Base64-encode the raw digest.

```js
import crypto from 'node:crypto';

function signGeidea(dataString, apiPassword) {
  return crypto.createHmac('sha256', apiPassword).update(dataString, 'utf8').digest('base64');
}
```

| Endpoint / Flow | Exact Concatenated String (No Separators) |
| :--- | :--- |
| **Create Session / Quick Pay by Link** | `${publicKey}${Number(amount).toFixed(2)}${currency}${merchantReferenceId}${timestamp}` |
| **MIT Pay by Token** | `${publicKey}${sessionId}${timestamp}` |
| **Standalone Save Card** | `${timeStamp}${publicKey}${currency}` |
| **Create Subscription** | `${publicKey}${amount}${currency}${timeStamp}` |
| **Get / Cancel Subscription** | `${publicKey}${subscriptionId}` |

## Recommended Flow: Geidea HPP Checkout v2 (PCI-Friendly)
1. **Create Session (Backend):** `POST /payment-intent/api/v2/direct/session`
   - Required: `amount`, `currency` (ISO 4217 e.g. `SAR`, `EGP`, `AED`), `timestamp`, `signature`, `callbackUrl` (HTTPS).
   - Recommended: `merchantReferenceId`, `returnUrl`, `language` (`"en"` | `"ar"`), `paymentOperation` (`"Pay"` | `"PreAuthorize"` | `"AuthorizeCapture"`).
   - **BNPL Gotcha:** Tabby requires `returnUrl`, `customer.phoneNumber`, and `order.items`. Tamara requires `language`, full `customer` + billing/shipping addresses, and full `order.items`.
   - Returns `session.id` (expires in **15 minutes**).
2. **Load SDK (Frontend):** Include the regional `geideaCheckout.min.js` with a standard `<script>` tag (**do NOT add `defer` or `async`**).
3. **Launch Payment (Frontend):**
   ```js
   const payment = new GeideaCheckout(onSuccess, onError, onCancel);
   // Modal (default):
   payment.startPayment(sessionId);
   // Drop-in into <div id="checkout-tag">:
   // payment.startPayment(sessionId, null, 'checkout-tag');
   // Redirect:
   // window.open('[https://www.ksamerchant.geidea.net/hpp/checkout/](https://www.ksamerchant.geidea.net/hpp/checkout/)?' + sessionId, '_blank');
   ```
4. **Verify Order (Backend):** Rely on the server-to-server `callbackUrl` POST payload (includes `order` + `signature`) rather than trusting frontend `onSuccess` alone.

## Express Checkout (Apple Pay / Google Pay / Samsung Pay)
- Include `expressCheckouts: [{ wallet: "apple-pay" | "google-pay" | "samsung-pay", label: "..." }]` in Create Session.
- Mount asynchronously on frontend:
  ```js
  const api = new GeideaExpressCheckout();
  const expressCheckout = await api.create({ sessionId, onSuccess, onError, onCancel });
  expressCheckout.mount('#express-checkout');
  ```
- To hide wallets in standard Modal/Drop-in HPP, pass `hideWallets: ["apple-pay", "google-pay", "samsung-pay"]` in Create Session (ignored by Express Checkout).

## Tokenization (CIT / MIT) & Save Card
- **Save during checkout:** Set `cardOnFile: true` in Create Session. For MIT, also set `initiatedBy: "Internet"` and `cofAgreement: { id: "<uniqueId>", type: "Unscheduled" }`. Store `order.tokenId` (and `agreementId`) from the paid callback.
- **Standalone Save Card:** `POST /payment-intent/api/v2/direct/session/saveCard` (creates 1-unit auth, saves token, auto-voids).
- **CIT Repeat Payment:** Pass `tokenId` in Create Session and launch HPP (customer enters CVV).
- **MIT Off-Session Payment:**
  1. Create Session with `initiatedBy: "Merchant"`, `agreementId`, `agreementType: "unscheduled"`, `tokenId`.
  2. Call `POST /pgw/api/v2/direct/pay/token` with `sessionid`, `callbackUrl`, `initiatedBy: "Merchant"`, `agreementId`, `agreementType: "unscheduled"`, and MIT `signature`.

## Direct API (Requires PCI DSS Certification)
1. `POST /payment-intent/api/v2/direct/session` → `sessionId` (amount/currency are read from here on backend).
2. `POST /pgw/api/v6/direct/authenticate/initiate` → returns `orderId`, `threeDSecureId`, `redirectHtml` (embed hidden).
3. `POST /pgw/api/v6/direct/authenticate/payer` → pass dynamic browser `deviceIdentification`; unescape and render `htmlBodyContent` for 3DS OTP.
4. `POST /pgw/api/v2/direct/pay` → pass `sessionId`, `orderId`, `threeDSecureId`, and identical card/payment fields.

## Pay by Link & Subscriptions
- **Pay by Link / eInvoice:** `POST /payment-intent/api/v1/direct/eInvoice` (or `/eInvoice/quick` with signature), `GET`/`PUT`/`DELETE /payment-intent/api/v1/direct/eInvoice/{paymentIntentId}`, plus `/SendByEmail` and `/sendBySms`. Delete/Send only work in `Created` state.
- **Subscriptions:** `POST /subscriptions/api/v1/direct/subscription`, `GET .../{subscriptionId}`, `POST .../{subscriptionId}/cancel`. Pass `subscriptionId` into Create Session to collect the initial card via HPP.

## References
Load only relevant sections from `references/` (ignore `<HTMLBlock>` localization scripts and base64 QR blobs):
- `references/geidea-docs.md` — Detailed walkthroughs for HPP Checkout, Express Checkout, Direct API, MIT/CIT Tokenization, MOTO (`initiatedBy: "moto"`), and Subscriptions.
- `references/geidea-ref.md` — Exact OpenAPI 3.1 request/response JSON schemas for Create Session, Standalone Save Card, and Pay by Link/Invoice endpoints.