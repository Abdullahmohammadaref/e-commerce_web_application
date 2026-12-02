# Technical Specification: Phase 05 — Checkout, Moyasar Payments & Orders Pipeline
**Target Phase**: `Phase 05` of 07
**Artifact Path**: `specs/phase05_checkout_and_orders.md`
**Revision**: 2 (2026-11-27). Rev 1 written by Gemini; rev 2 by Claude after a code-level review and
decisions agreed with the owner. Section 0 lists what changed.
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`,
`codebase-map.md`, `stitch-page-map.md`, `.agents/sources/national-address-api.md`

---

## 0. What changed from revision 1

| # | Area | Rev 1 | Rev 2 |
| :--- | :--- | :--- | :--- |
| 1 | Guest account creation | "Creates/resolves" a user by email and returns a login JWT → anyone typing someone else's email (even an admin's) got their account | New accounts only get a **single-use claim token** for setting a password. An existing email never gets a token. |
| 2 | Card payment flow | Pay → decrement stock → clear cart in one call, orders start `confirmed` | **Moyasar payment intents + 3-D Secure redirect**: order starts `pending_payment`; backend verifies the payment with Moyasar before confirming. Webhook + idempotency. |
| 3 | Payment switching | One adapter picked by env for all orders | **Method → adapter routing**, card provider switchable by env, methods toggleable by managers, each order remembers its provider (refunds keep working after a switch). |
| 4 | Stock | Separate check + decrement (two buyers could take the last unit); warehouse unspecified | **Atomic reservation** per warehouse at order creation, released if payment never completes; pickup only offers branches that have the items. |
| 5 | VAT | VAT on items only | **VAT also extracted from the shipping fee** (cart and checkout share one formula). |
| 6 | Email | Promised, nothing to build it | `EmailService` with SMTP adapter (Gmail app password now) + mock. Email-code login deferred. |
| 7 | Address | SPL auto-fill with no API, key or mock | **National short address required for delivery** (mandatory in KSA since 2026-01-01), optional map pin, `AddressLookupService` with SPL adapter (off until a key exists) + mock. |
| 8 | QR / invoice | No library | `qrcode` package; printable bilingual invoice page (browser "Save as PDF"; PDF libraries break Arabic). |
| 9 | PayPal | Silently dropped; legacy EUR code kept and "re-exported" | **Removed**: legacy purchase model/controller/routes, PayPal package, footer badge; `GEMINI.md` updated. |
| 10 | Cancel | Status existed, nothing designed | Rules, roles, stock release, Moyasar refund, credit note, email. |
| 11 | Order / invoice numbers | Random `KZ-94821` | Sequential via counters: `KZ-100001`, `INV-000001`, `CN-000001`. |
| 12 | Seller VAT number | Hard-coded sample | Manager-editable `businessInfo` in Business Settings. |
| 13 | Manifest | Missing user model, auth, translations, admin nav, env… | Complete manifest (section 3). |
| 14 | Size | One big drop | Two save points: **05A backend + tests**, **05B frontend + admin**. |
| 15 | Shipping | `ShippingService` with fee only | `ShippingService` (fee) + `CarrierProvider` interface with `ManualCarrierAdapter` (staff type tracking numbers) and `MockCarrierAdapter`; a real courier (SMSA/OTO/Torod) plugs in later as one adapter. |

---

## 1. Goal & Technical Scope

Complete the purchase lifecycle: an enclosed 3-step checkout (guest or logged-in), Saudi national
address capture, Moyasar card / Mada / Apple Pay payments and pay-at-store, a tracked fulfillment
pipeline with an admin console, ZATCA Phase 1 simplified tax invoices with QR, and order emails.

Stitch references: `checkout_page` (`62a8bd7c...`), `sucess_order_page` (`a40f0e45...`),
`Payment Unsuccessful / Order Recovery Page` (`19a7a57af878...`), `Order Details & Live Tracking`
(`7d627e52...`), `Orders & Logistics Hub` (`4e50f5d2...`), `Order Fulfillment Detail` (`162e8140...`).
Keep Stitch layout and structure; rewrite all copy per `.agents/rules/grounded-terminology.md`.

## 1.1 User Stories & Acceptance Scenarios

### US1 — Everyday shopper, delivery, card/Mada, no account
* **1.1 Address**: Given 1,200 SAR in the cart, when the shopper enters name, email, mobile
  `0501234567` (stored as `+966501234567`), short address `RRRD2929`, city, district and street,
  then Step 2 shows *Free Express Delivery* (threshold from `shippingSettings`).
  With `ADDRESS_LOOKUP_PROVIDER=spl` and a key, entering the short code fills city/district/street;
  without it, the fields stay manual and the code is format-checked and saved.
* **1.2 Map pin (optional)**: "Use my location" asks the browser for location and drops a pin the
  shopper can drag; coordinates are saved on the order.
* **1.3 Payment**: In Step 3 the shopper pays by Mada; the bank's 3-D Secure page opens; on return
  the backend verifies the payment with Moyasar (status, amount, currency, order link) and only then
  confirms the order and redirects to `/checkout/success?order=KZ-100001`. Cart is cleared after
  confirmation, not before.
* **1.4 Failure**: Declined card → `/checkout/failed?order=...` with the reason and a retry that
  reuses the same order while its stock reservation is still valid (30 min).

### US2 — Store pickup, pay at counter
* Given the shopper picks *Store Pickup*, Step 2 lists active branches and marks which have
  **every item** in stock; only those can be selected. Fee 0 SAR. Step 3 offers
  *Pay at the store when you collect*; confirming creates the order `confirmed` with payment
  `pay_on_collection`. Staff later mark it paid and collected.

### US3 — Tracking and claiming the account
* **3.1** `/checkout/success` shows the order number, invoice link with QR, tracking link, and — only
  if this order created a brand-new account — a "set a password" box that uses the claim token.
* **3.2** The confirmation email contains the tracking link `/orders/track?order=KZ-100001&token=...`;
  opened in incognito it shows the status timeline and invoice without login, with phone masked.
* **3.3** The same email contains `/account/claim?token=...` (new accounts only, valid 7 days).

### US4 — Staff fulfillment
* An employee opens `/admin/orders`, filters *Confirmed*, opens `/admin/orders/KZ-100001`, moves it
  to *Processing*, then *Shipped* with carrier `SMSA` and tracking number `SMSA-98124012`. The
  customer's tracking page shows *Shipped* with the tracking number and a carrier link, and the
  customer gets a "shipped" email.

### US5 — Cancellation (new)
* A manager cancels a paid card order that hasn't shipped: stock returns to the warehouses it came
  from, the full amount is refunded through the provider that took the payment, a credit note is
  issued if an invoice existed, and the customer is emailed. Employees can't cancel.

### US6 — Email belonging to someone else (new, security)
* Given `owner@example.com` already has an account (customer or staff), when a guest checks out with
  that email, the order is attached to that account, **no token or JWT is returned**, and the success
  page says "This email already has an account — log in to see this order."

---

## 2. Architecture Decisions

### 2.1 Order status model

`status`: `pending_payment` · `confirmed` · `processing` · `ready_for_pickup` · `shipped` · `delivered` · `cancelled`

| From | To | Who | Notes |
| :--- | :--- | :--- | :--- |
| `pending_payment` | `confirmed` | system | Payment verified (callback or webhook). |
| `pending_payment` | `cancelled` | system / manager | Reservation expired (`cancelReason: 'payment_timeout'`) or manual. |
| `confirmed` | `processing` | employee+ | |
| `processing` | `shipped` | employee+ | Delivery only. Requires carrier + tracking number. |
| `processing` | `ready_for_pickup` | employee+ | Pickup only. Emails the customer. |
| `shipped` | `delivered` | employee+ | |
| `ready_for_pickup` | `delivered` | employee+ | Shown as *Collected*. Requires `payment.status = paid` (use "Mark paid & collected"). |
| `confirmed` / `processing` / `ready_for_pickup` | `cancelled` | manager+ | Releases stock, refunds card payments, credit note if invoiced. |

No cancellation after `shipped` (returns are Phase 06). Every change appends to `statusHistory`
(`{ status, at, by, note }`). Transitions are enforced server-side from one table.

`payment.status`: `pending` · `paid` · `failed` · `pay_on_collection` · `refunded` · `cancelled`.

### 2.2 Payment flow (card / Mada / Apple Pay via Moyasar payment intents)

```
Step 3 "Pay"  → POST /api/orders                    (server re-prices from the server cart,
                                                     reserves stock, creates order pending_payment)
              → PaymentService.forMethod('card').createPayment()
                 Moyasar: POST https://api.moyasar.com/v1/payment_intents (secret key)
                 locks amount (halalas), currency SAR, description, callback_url
              ← { order, payment: { provider, clientConfig } }
Browser       → Moyasar form fulfills the intent with the publishable key (card data never touches us)
              → bank 3-D Secure page
              → redirect to /checkout/callback?order=KZ-100001&id=<paymentId>
CallbackView  → POST /api/orders/KZ-100001/verify-payment { paymentId }
                 Moyasar: GET /v1/payments/:id (secret key) → status paid, amount == order total,
                 currency SAR, payment linked to this order's intent
                 atomic findOneAndUpdate({ orderNumber, status: 'pending_payment' }) → confirmed
                 → assign invoice number, clear server cart, send email, return claim token if any
              ← success → /checkout/success   |  failed → /checkout/failed
Webhook       → POST /api/payments/webhooks/moyasar  (payment_paid / payment_failed / payment_refunded)
                 same idempotent confirm; covers shoppers who close the tab after paying
```

* Verify Moyasar's current field names (intent ↔ payment link, form option for the intent's
  `client_secret`, webhook `secret_token` location) against docs.moyasar.com at implementation time:
  Payment Intents guide, Fetch Payment, Refund Payment, Webhook Reference.
* **Idempotency**: `POST /api/orders` takes a client `checkoutAttemptId` (UUID, unique index) and
  returns the existing order on repeat. Verify/webhook confirm only from `pending_payment` with a
  single atomic update, so replays do nothing.
* **Webhooks need a public HTTPS URL** (deployed). Locally, the callback verification is the path;
  the webhook handler is still built and tested. It also logs Moyasar's `webhook_verification` code.
* **Apple Pay** needs Moyasar domain verification + HTTPS: built behind the `applePayEnabled`
  toggle, off by default, testable only once deployed.
* Amounts to Moyasar are integers in halalas: `Math.round(total * 100)`.

### 2.3 Payment providers and switching

```ts
interface PaymentProvider {
  readonly id: 'moyasar' | 'mock' | 'store_counter';
  createPayment(input: CreatePaymentDto): Promise<PaymentInitResult>;
  verifyPayment(transactionId: string, expected: ExpectedPayment): Promise<PaymentVerificationResult>;
  refundPayment(transactionId: string, amountHalalas?: number): Promise<PaymentRefundResult>;
}
```
* `PaymentService.forMethod(method)`: `card`/`applepay` → adapter named by `CARD_PAYMENT_PROVIDER`
  (`moyasar` | `mock`, default `mock`); `pay_at_store` → `StorePickupPayAdapter`.
* `PaymentService.forProvider(order.payment.provider)` for verify/refund of existing orders.
* Managers toggle `paymentSettings.{ cardEnabled, applePayEnabled, payAtStoreEnabled }` in Business
  Settings. `GET /api/orders/payment-config` gives the frontend the active card provider, the Moyasar
  **publishable** key, and enabled methods — switching provider is a backend `.env` change only.
* `MockPaymentAdapter` (dev/tests): the frontend shows `MockPaymentPanel` with *Approve* / *Decline*
  buttons instead of the Moyasar form. Never selectable when `NODE_ENV=production`.
* One shared contract test suite runs against every adapter (Moyasar with a stubbed `fetch`).
* Adding Tap / HyperPay / Tabby / Tamara later = one adapter + one frontend payment component +
  passing the contract tests. No order/cart code changes.

### 2.4 Stock reservation & allocation

* Reserve at `POST /api/orders` for every method. Card orders get `reservationExpiresAt = now +
  PAYMENT_RESERVATION_MINUTES` (default 30); pay-at-store orders don't expire.
* **Allocation**: pickup → only the chosen branch warehouse; delivery → active warehouses in
  `sortOrder`, greedy, may split. Each order item stores `allocations: [{ warehouseId, code, quantity }]`.
* **Atomic decrement** per allocation with a conditional `updateOne` (array filters on `variants.sku`
  and `warehouseStock.warehouseId` with `quantity >= n`) that also `$inc`s `product.stock` (the
  pre-validate stock hook doesn't run on `updateOne`). Products without variants decrement
  `stock` with the same `>= n` guard. If any line fails, re-increment the lines already taken and
  return `409` with a fresh quote. No transactions (the test harness is a single-node server).
* `releaseReservation(order)` restores exactly the stored allocations (expiry, cancel).
* `releaseExpiredReservations()` runs every 5 minutes from `index.js` (not under `NODE_ENV=test`)
  and is callable directly in tests.

### 2.5 Pricing & VAT (shipping included)

* One function in `cartPricingService.ts` used by cart, quote and order. Shipping fee is entered
  VAT-inclusive like product prices (Option B).
* `priceIncludesVat = true`: `total = items + shipping`; `vatAmount = round(total × r / (100 + r))`.
  `false`: `vatAmount = round((items + shipping) × r / 100)`; `total = items + shipping + vat`.
  `subtotalExclVat = total − vatAmount`.
* The frontend `cartStore.ts` getters mirror the same formula (cart page and drawer VAT lines change
  when shipping is charged).
* **Immutable snapshot** on the order: `pricing { itemsSubtotal, shippingFee, taxRatePercent,
  priceIncludesVat, vatAmount, subtotalExclVat, total, totalHalalas }`; each item stores
  `unitPrice`, `lineTotal`, `lineVat` (informational; the invoice VAT total is `pricing.vatAmount`).
* Checkout always re-prices server-side from the **server cart** (frontend runs the existing cart
  sync first). Client totals are never trusted. If the total differs from what the shopper saw,
  the quote returns `priceChanged: true` and the UI asks them to review before paying.

### 2.5b Shipping service & carrier adapters (GEMINI.md §2.2)

* `ShippingService.calculateFee({ fulfillmentType, itemsSubtotal, settings })` is the only place the
  fee is decided (pickup 0; free above threshold; else flat fee). The shared totals function calls it.
* `CarrierProvider` interface: `createShipment(order) → { carrier, trackingNumber, labelUrl? }`,
  `getTrackingUrl(carrier, trackingNumber)`, `getStatus(trackingNumber)`.
* `ManualCarrierAdapter` (default, `SHIPPING_CARRIER_PROVIDER=manual`): staff enter carrier + tracking
  number in admin; tracking URL built from a per-carrier template (SMSA, Aramex, SPL, OTO).
* `MockCarrierAdapter` (tests): fake tracking numbers and statuses.
* A real courier API later = one new adapter + env switch; orders already store `shipping.carrier`,
  `trackingNumber`, `labelUrl`, `dispatchedAt`, `deliveredAt`.

### 2.6 Accounts: guest checkout without takeover

* Logged-in shopper: `order.user = req.user.userId`.
* Guest, email unknown: create `{ role: 'customer', isPasswordSet: false, password: bcrypt(random 32
  bytes) }` and a **claim token** (random 32 bytes; store SHA-256 + 7-day expiry on the user).
  Return the raw token once in the order response and put it in the confirmation email.
* Guest, email exists (any role): attach the order to that user. **No token, no JWT.**
* `POST /api/auth/claim-account { token, password }`: valid, unexpired, `isPasswordSet: false` →
  set password (existing complexity rule), set `isPasswordSet: true`, clear token, return the normal
  login JWT. Single use.
* `POST /api/auth/claim-account/resend { email }`: always `200` with a generic message; emails a fresh
  link only when a passwordless customer exists. Rate-limited.
* `POST /api/auth/register` with an email whose account is passwordless → `409 { code:
  'ACCOUNT_NEEDS_ACTIVATION' }` and a fresh claim email.
* `isPasswordSet` defaults to `true` so existing users are unaffected; login is unchanged (the random
  hash never matches).

### 2.7 Tracking links

* `trackingToken`: random 32 bytes, SHA-256 stored, compared with `crypto.timingSafeEqual`.
* `GET /api/orders/track?order=&token=` → timeline, items, totals, carrier/tracking number, invoice
  availability, city + district, **masked** phone (last 4 digits). Full address only for the logged-in
  owner (`GET /api/orders/:orderNumber`) and staff.

### 2.8 Email

* `EmailService` → `SmtpEmailAdapter` (nodemailer; Gmail `smtp.gmail.com:465`, app password) or
  `MockEmailAdapter` (in-memory outbox for tests), by `EMAIL_PROVIDER` (`smtp` | `mock`, default `mock`).
* Templates (Arabic first, then English, plain inline-styled HTML): order confirmed (tracking +
  invoice + claim link when new), shipped (carrier + tracking number), ready for pickup (branch),
  cancelled (refund note), account claim link.
* Sent after the database update succeeds; failures are logged and never fail the request.
* Gmail sends roughly 500 emails/day: transactional only. Marketing email is Phase 07 (needs a domain).

### 2.9 National address

* Delivery orders: `shortCode` **required**, `/^[A-Z]{4}\d{4}$/` after uppercasing and removing
  spaces; `city` (from `frontend/src/constants/ksaCities.ts`, bilingual), `district`, `street`
  required; `buildingNumber`, `postCode`, `additionalNumber`, `notes` optional; `location { lat, lng }`
  optional from the map pin. Pickup orders need none of this.
* `AddressLookupService` → `SplNationalAddressAdapter` | `MockAddressLookupAdapter` by
  `ADDRESS_LOOKUP_PROVIDER` (`spl` | `mock`, default `mock`), exactly as in
  `.agents/sources/national-address-api.md` §8: backend-only key, `encode=utf8`, longitude-first
  `ObjLatLng`, 4-second timeout, MongoDB cache by short code, `express-rate-limit` on `/api/address/*`,
  never blocks checkout. The mock returns the documented sample for `RRRD2929` and "not found" otherwise.
* Map: Leaflet + OpenStreetMap tiles (attribution shown), `navigator.geolocation` for "Use my
  location"; reverse lookup through `GET /api/address/reverse` only when the provider is `spl`.

### 2.10 ZATCA Phase 1 invoice

* `StorefrontSettings.businessInfo { legalName {ar,en}, vatNumber, crNumber, address {ar,en} }`,
  manager-editable. Dev seed uses a clearly labeled sample VAT number.
* On confirmation the order gets `invoice { number: 'INV-000001', issuedAt, seller: <frozen copy of
  businessInfo>, qrTlvBase64 }`. If `vatNumber` is empty the invoice page says it can't be issued and
  admin shows a warning banner; the order itself still completes.
* TLV tags: 1 seller name, 2 VAT number, 3 timestamp (ISO 8601), 4 total incl. VAT, 5 VAT amount.
  **Lengths are UTF-8 byte counts** (Arabic seller name). Base64 of the concatenation. Built only from
  the frozen order snapshot.
* QR rendered client-side with `qrcode`. Invoice is a printable bilingual page (`InvoiceView.vue`,
  print CSS); customers save it as PDF from the browser.
* Cancelling an invoiced order issues `creditNote { number: 'CN-000001', issuedAt, amount }`, shown by
  the same page in credit-note mode.
* `ZatcaInvoiceService` sits behind an interface so a Phase 2 (Fatoora) integration can replace it.

### 2.11 Numbers

`Counter` model (`{ _id: 'order' | 'invoice' | 'credit_note', seq }`, atomic `$inc`, upsert):
orders `KZ-100001`+, invoices `INV-000001`+, credit notes `CN-000001`+.

### 2.12 Legacy removal

Delete the PayPal purchase stack (EUR, unused by the new flow). `PurchasesView.vue` (`/purchases`,
linked from NavBar/SideBar) is rewired to `GET /api/orders/mine` as a simple list until Phase 06
replaces it with `OrdersView.vue`.

---

## 3. File Manifest

### A. Create — backend (`backend/src/`, strict TS)
| File | Responsibility |
| :--- | :--- |
| `types/order.ts` | Order, OrderItem, Allocation, Address, Pricing, StatusHistory, Invoice, CreditNote, DTOs (quote, create, track, admin list). |
| `types/payment.ts` | `PaymentProvider`, `CreatePaymentDto`, `PaymentInitResult`, `ExpectedPayment`, verification/refund results, method/provider/status unions. |
| `models/order.model.ts` | Order schema (section 2). Indexes: `orderNumber` unique, `checkoutAttemptId` unique sparse, `user`, `status`, `reservationExpiresAt`, `trackingTokenHash`. |
| `models/counter.model.ts` | Atomic sequences. |
| `models/addressLookupCache.model.ts` | Normalized SPL results by short code. |
| `services/payment/PaymentProvider.ts` | Re-exports the interface + shared helpers (halalas conversion). |
| `services/payment/PaymentService.ts` | Method/provider registry and routing. |
| `services/payment/MoyasarAdapter.ts` | Payment intents, fetch/verify, refund (native `fetch`, Basic auth secret key). |
| `services/payment/MockPaymentAdapter.ts` | In-memory approve/decline simulator. |
| `services/payment/StorePickupPayAdapter.ts` | `pay_on_collection`; refund = no-op record. |
| `services/order/orderNumberService.ts` | `nextOrderNumber`, `nextInvoiceNumber`, `nextCreditNoteNumber`. |
| `services/order/stockReservationService.ts` | Allocate, atomic reserve with compensation, release, expiry sweep, pickup branch availability. |
| `services/order/orderStatusService.ts` | Transition table, role checks, side effects (release, refund, credit note, emails). |
| `services/order/accountClaimService.ts` | Resolve/create customer, claim token create/consume/resend. |
| `services/shipping/ShippingService.ts` | Fee calculation (2.5b). |
| `services/shipping/CarrierProvider.ts`, `ManualCarrierAdapter.ts`, `MockCarrierAdapter.ts` | Carrier adapters (2.5b). |
| `services/invoice/ZatcaInvoiceService.ts` | Invoice snapshot + TLV Base64. |
| `services/email/EmailService.ts`, `SmtpEmailAdapter.ts`, `MockEmailAdapter.ts`, `templates.ts` | Email (2.8). |
| `services/address/AddressLookupService.ts`, `SplNationalAddressAdapter.ts`, `MockAddressLookupAdapter.ts` | Address lookup (2.9). |
| `controllers/orderController.ts` | `quote`, `createOrder`, `verifyPayment`, `getPaymentConfig`, `trackOrder`, `getMyOrders`, `getOrder`, `getInvoice`. |
| `controllers/adminOrderController.ts` | `listOrders` (filters, search, pagination), `getOrder`, `updateStatus`, `setTracking`, `markPaid`, `cancelOrder`. |
| `controllers/paymentWebhookController.ts` | Moyasar webhook. |
| `controllers/addressController.ts` | `lookupShortCode`, `reverseGeocode`. |
| `routes/orderRoutes.ts` (`/api/orders`), `routes/adminOrderRoutes.ts` (`/api/admin/orders`), `routes/paymentRoutes.ts` (`/api/payments`), `routes/addressRoutes.ts` (`/api/address`) | Routers with guards and rate limits. |

### B. Create — backend tests (use `backend/tests/setup.ts`, all mocks, no network)
| File | Covers |
| :--- | :--- |
| `tests/order.test.ts` | Quote, create, stock reservation/allocation, concurrency, expiry, pickup availability, VAT incl. shipping, immutability, status transitions + roles, cancel/refund/credit note, numbering, tracking. |
| `tests/payment.test.ts` | Adapter contract suite (mock, store, Moyasar with stubbed fetch), verify amount/currency mismatch, replayed verify/webhook, webhook secret check, provider switch keeps old orders refundable. |
| `tests/checkout_support.test.ts` | Account claim + takeover protection, email outbox + failure isolation, address lookup (mock, cache, rate limit, fallback), ZATCA TLV decode round-trip with Arabic name. |

### C. Create — frontend
| File | Responsibility |
| :--- | :--- |
| `src/types/order.ts` | Client contracts matching backend DTOs. |
| `src/stores/checkoutStore.ts` | Form state, quote, payment config, order create/verify. |
| `src/constants/ksaCities.ts` | Bilingual KSA city list. |
| `src/views/CheckoutView.vue` | Enclosed 3-step checkout (Stitch `62a8bd7c...`). |
| `src/views/CheckoutCallbackView.vue` | Handles the Moyasar redirect and verification, then routes to success/failed. |
| `src/views/OrderSuccessView.vue` | Confirmation, invoice/QR link, tracking link, claim box (Stitch `a40f0e45...`). |
| `src/views/OrderFailedView.vue` | Reason + retry while reserved (Stitch `19a7a57af878...`). |
| `src/views/OrderDetailView.vue` | Timeline + tracking, via token or logged-in owner (Stitch `7d627e52...`). |
| `src/views/InvoiceView.vue` | Printable tax invoice / credit note with QR. |
| `src/views/AccountClaimView.vue` | Set password from the email link. |
| `src/views/admin/AdminOrdersView.vue` | Orders hub (Stitch `4e50f5d2...`). |
| `src/views/admin/AdminOrderDetailView.vue` | Fulfillment detail (Stitch `162e8140...`). |
| `src/components/checkout/AddressMapPicker.vue` | Leaflet map + geolocation pin. |
| `src/components/checkout/MoyasarPaymentForm.vue` | Loads Moyasar form, fulfills the intent. |
| `src/components/checkout/MockPaymentPanel.vue` | Dev-only approve/decline. |
| `src/components/checkout/CheckoutOrderSummary.vue` | Sticky summary from the server quote. |

### D. Modify
| File | Change |
| :--- | :--- |
| `backend/index.js` | Mount new routers; remove `/api/purchases` + `/purchase` and import; import new models; start reservation sweeper outside tests. |
| `backend/models/user.model.js` | `isPasswordSet` (default `true`), `claimTokenHash`, `claimTokenExpiresAt`. |
| `backend/controllers/authController.js` | `claimAccount`, `resendClaim`; register returns `409 ACCOUNT_NEEDS_ACTIVATION` for passwordless accounts. |
| `backend/routes/authRoutes.js` | `/claim-account`, `/claim-account/resend` (rate-limited). |
| `backend/models/storefront_settings.model.js` | `paymentSettings`, `businessInfo`. |
| `backend/controllers/storefrontController.js` | Operations endpoint validates/saves them. |
| `backend/src/services/cartPricingService.ts` | Shared totals with shipping VAT; export helpers for orders. |
| `backend/tests/cart.test.ts` | Update only the VAT expectations where shipping is charged. |
| `backend/scripts/seedDevData.js` | Sample `businessInfo`, payment toggles. |
| `backend/package.json` | Add `nodemailer`, `express-rate-limit` (+ types); remove `@paypal/paypal-server-sdk`. |
| `backend/.env.example` | Section 5 variables; remove PayPal; rename Moyasar keys. |
| `frontend/package.json` | Add `leaflet`, `qrcode` (+ types). |
| `frontend/src/App.vue` | `/checkout*` in `isMinimalLayout`. |
| `frontend/src/router/index.js` | Replace `/checkout`; add `/checkout/callback`, `/checkout/success`, `/checkout/failed`, `/orders/track`, `/orders/:orderNumber/invoice`, `/account/orders/:orderNumber`, `/account/claim`, `/admin/orders`, `/admin/orders/:orderNumber`. |
| `frontend/src/stores/cartStore.ts` | Mirror VAT formula; `clearCart()` after confirmed orders. |
| `frontend/src/stores/authStore.ts` | `claimAccount`, `resendClaim`. |
| `frontend/src/locales/translations.ts` | All checkout, order, invoice, tracking, admin order and email-facing UI copy (AR + EN). |
| `frontend/src/types/catalog.ts` | `PaymentSettings`, `BusinessInfo` on `StorefrontSettings`. |
| `frontend/src/views/admin/AdminBusinessSettingsView.vue` | Payment method toggles + business info form. |
| `frontend/src/components/admin/AdminLayout.vue`, `frontend/src/views/admin/AdminView.vue` | Orders navigation link + hub card. |
| `frontend/src/views/PurchasesView.vue` | Use `GET /api/orders/mine` (temporary until Phase 06). |
| `frontend/src/components/SiteFooter.vue` | Remove the PayPal badge. |
| `GEMINI.md` | §2.1: PayPal removed, `refundPayment`, method routing, payment intents; §2.2: shipping fee VAT-inclusive; new §2.8 Email adapter, §2.9 Address lookup adapter. |

### E. Delete
`backend/models/purchase.model.js`, `backend/controllers/purchaseController.js`,
`backend/routes/purchaseRoutes.js`, `frontend/src/views/CheckoutPlaceholderView.vue`.

---

## 4. Implementation Sequence

### Milestone 05A — Backend (save point: gate green, commit `feat(phase-05a): …`)
1. Types (`order.ts`, `payment.ts`), `Counter`, `Order`, `AddressLookupCache` models; user model fields.
2. `ShippingService` + carrier adapters; pricing: shared totals with shipping VAT; update `cart.test.ts` expectations.
3. Stock reservation service + concurrency tests.
4. Payment providers, `PaymentService`, contract tests.
5. Account claim service + auth endpoints + takeover tests.
6. Email service + templates; address lookup service.
7. ZATCA invoice service + numbering.
8. Order status service (transitions, cancel/refund/credit note).
9. Controllers, routes, rate limits, webhook; `index.js` wiring + sweeper; settings model/controller.
10. Remove legacy purchase stack + PayPal; `.env.example`; seed; `GEMINI.md`.
11. Gate: typecheck + all backend tests.

### Milestone 05B — Frontend & Admin (save point: gate green + human acceptance, commit `feat(phase-05b): …`)
12. Types, `checkoutStore`, cities constant, translations.
13. `CheckoutView` + summary, map picker, Moyasar form, mock panel; `App.vue`, router.
14. Callback, success, failed, tracking, invoice, claim views; `cartStore`, `authStore`.
15. Admin orders hub + detail; Business Settings toggles + business info; admin nav.
16. `PurchasesView` rewire; footer badge; delete placeholder.
17. Full gate + build.

---

## 5. Environment Variables (`backend/.env`)

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `PUBLIC_APP_URL` | `http://localhost:5180` | Links in emails and Moyasar `callback_url`. |
| `ORDER_TOKEN_SECRET` | — | Required; HMAC/peppering for tracking + claim tokens. |
| `CARD_PAYMENT_PROVIDER` | `mock` | `moyasar` \| `mock`. |
| `MOYASAR_PUBLISHABLE_KEY` / `MOYASAR_SECRET_KEY` | — | From the Moyasar dashboard (test keys for now). Publishable key reaches the browser via `/api/orders/payment-config`. |
| `MOYASAR_WEBHOOK_SECRET` | — | The secret token set when creating the webhook in the dashboard. |
| `PAYMENT_RESERVATION_MINUTES` | `30` | |
| `SHIPPING_CARRIER_PROVIDER` | `manual` | `manual` \| `mock` (real couriers later). |
| `EMAIL_PROVIDER` | `mock` | `smtp` \| `mock`. |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` | `smtp.gmail.com` / `465` / `true` | |
| `SMTP_USER` / `SMTP_PASS` | — | Owner-supplied Gmail address + app password; added to `backend/.env` at implementation. |
| `EMAIL_FROM_NAME` | `Karizma Middle East` | |
| `ADDRESS_LOOKUP_PROVIDER` | `mock` | `spl` \| `mock`. |
| `SPL_NATIONAL_ADDRESS_API_KEY` | — | When SPL signup works. |

Tests force all providers to `mock` and never read real keys.

---

## 6. Verification Plan

### Automated gate (GEMINI.md §4)
```powershell
npm run typecheck --prefix backend
npm run typecheck --prefix frontend
npm run lint --prefix frontend
npm run format --prefix frontend
npm test --prefix backend
npm run build --prefix frontend
```

### Required test cases (minimum)
1. Guest checkout with a new email creates a passwordless customer and a claim token; claim works once, then fails.
2. Guest checkout with an existing customer email **and** with a staff email: order attached, no token/JWT in the response.
3. Two concurrent orders for the last unit: exactly one succeeds, the other gets `409`; stock never negative.
4. Delivery allocation splits across warehouses in `sortOrder`; pickup only allocates from the chosen branch; pickup availability flags branches missing items.
5. Reservation expiry cancels the order and restores exact allocations.
6. VAT: shipping charged → VAT extracted from items + shipping; free shipping → items only; `priceIncludesVat: false` path.
7. Changing `taxRatePercent` after an order leaves that order's pricing, invoice and TLV unchanged; a new order uses the new rate.
8. Verify-payment rejects amount mismatch, wrong currency, unpaid status, and a payment that belongs to another order.
9. Replaying verify and webhook confirms once (single invoice number, single email, stock untouched).
10. Webhook with a wrong secret → `401`, no change.
11. Status transition table enforced; employee can't cancel; `ready_for_pickup → delivered` requires paid.
12. Cancel paid card order → refund called on the order's recorded provider even after `CARD_PAYMENT_PROVIDER` changed; credit note issued when invoiced.
13. Order and invoice numbers are sequential and unique under parallel creation.
14. TLV decodes back to the exact five values, with correct UTF-8 lengths for an Arabic seller name.
15. Email outbox gets the confirmation with tracking + claim links; an SMTP failure doesn't fail the order.
16. Address lookup: mock hit/miss, cache hit skips the adapter, rate limit returns `429`, adapter error → manual fallback.
17. Tracking endpoint: wrong token `404`, masked phone, no full street.
18. Server re-pricing: changing a product price between cart and order → `priceChanged` in the quote, order uses the server price.

### Human acceptance script (dev, all providers on `mock`)
1. Incognito: add items → `/cart` → Checkout. Step 1: name, email, `0501234567`, short code `RRRD2929`
   + city/district/street; optionally "Use my location". Step 2: Express Delivery. Step 3: card →
   Mock panel → *Approve* → success page with `KZ-100001`, QR invoice link, tracking link, set-password box.
2. Set password `Karizma@2026` → logged in. Log out, log in again with it.
3. Open the tracking link in a new incognito window: timeline shows *Confirmed*, phone masked.
4. Repeat with *Decline* → failed page → retry → *Approve* works on the same order.
5. Pickup: choose a branch that has the items → *Pay at store* → order `confirmed`, payment `pay_on_collection`.
6. Staff at `/admin/orders`: process → ship with `SMSA-123456`; tracking page shows *Shipped*. For the
   pickup order: process → ready for pickup → mark paid & collected.
7. Manager cancels another confirmed card order → stock restored, refund recorded, credit note page.
8. Business Settings: change VAT to 20% → old invoice unchanged, new order uses 20%.
9. Optional with Moyasar **test** keys and `CARD_PAYMENT_PROVIDER=moyasar`: pay with a Moyasar test
   card (docs.moyasar.com → Test Cards), complete 3-D Secure, confirm the order. Apple Pay is
   skipped locally.

---

## 7. Negative Constraints
* **NO token or JWT for an existing account** at checkout — ever.
* **NO trusting client prices or totals**; server re-prices from the server cart.
* **NO confirming a card order without server-side verification** with the provider (status, amount, currency, order link).
* **NO stock check-then-write**; reservations are atomic and compensated.
* **NO secret keys in the frontend** (only the Moyasar publishable key, served by the backend).
* **NO network calls in tests**; payment, email and address providers are mocks.
* **NO blocking checkout** on address lookup or email failures.
* **NO PayPal**, no new `.js` files in legacy backend folders, no Tailwind, no rounded corners.
* **NO unfrozen tax data** on past orders or invoices.
* **NO "project/BOQ/showroom" copy** — grounded retail language only.

## 8. Out of Scope (follow-ups)
* Passwordless login by email code.
* Promotional email (Phase 07, needs a domain + newsletter service).
* ZATCA Phase 2 (Fatoora) — depends on the accountant's answer.
* SPL Address-by-Phone (OTP) — needs an SPL business agreement.
* Live SMSA/OTO/Torod carrier adapter and automatic waybills (manual tracking numbers now; the
  `CarrierProvider` interface is ready). No roadmap phase covers it yet — add one once a courier is chosen.
* Customer orders list and returns (Phase 06; `PurchasesView` is a stopgap).
* `POST /api/auth/set-password` doesn't ask for the current password (pre-existing; separate fix).
* Footer `tabby`/`tamara` badges and the cart Tabby teaser advertise methods we don't offer yet.
* Apple Pay go-live (domain verification on the deployed domain).

## 9. Open Questions
* ZATCA Phase 2: is Karizma in a mandatory wave? (owner → accountant)
* Real VAT number, CR number and legal names for `businessInfo`. (owner)
* Is the shipping fee meant to include VAT? Spec assumes yes. (owner)
* Reservation window: 30 minutes OK? (owner)

## 10. Living Documentation Updates (after both save points pass)
1. `.agents/sources/codebase-map.md`: add/update rows with `[CREATED|REFACTORED|REMOVED - PHASE 05]`.
2. `roadmap.md`: Phase 05 *(Completed)* with test counts; update its status list to section 2.1.
3. `.agents/sources/navigation-graph.md`: new routes and flows.
4. `.agents/sources/national-address-api.md`: real responses once a key is used.
