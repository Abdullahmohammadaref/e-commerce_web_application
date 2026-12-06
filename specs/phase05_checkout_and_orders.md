# Technical Specification: Phase 05 — Checkout, Moyasar Payments, OTO Shipping & Orders Pipeline
**Target Phase**: `Phase 05` of 08 (Single-Provider Architecture)
**Artifact Path**: `specs/phase05_checkout_and_orders.md`
**Revision**: 3 (2026-12-06 — clean single-provider reset off Phase 04: Moyasar-only online payments, OTO-only shipping + manual fallback, SPL National Address with clean Map↔ShortCode↔Manual UX, merged order safety fixes; multi-provider switching deferred to Phase 08)
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`, `.agents/sources/national-address-api.md`, `.agents/sources/moyassar.md`, `.agents/sources/oto-guides.md`

---

## 0. Architectural Scope & Decisions
1. **Single Payment Provider (`Moyasar`) + `Pay at Store`**: No multi-provider UI switching or Tap/Geidea adapters in Phase 05 (deferred to **Phase 08**). Keep the clean `PaymentProvider` interface (`MoyasarAdapter`, `MockPaymentAdapter` for dev/tests, `StorePickupPayAdapter`) so Phase 08 adds providers without touching checkout or orders.
   * **Supported Moyasar Methods**: `card` (**mada, Visa, Mastercard**), `applepay` (**Apple Pay**), `stcpay` (**STC Pay**), plus `pay_at_store`.
   * **Honest BNPL Note**: Moyasar does **not** natively support **Tabby** or **Tamara** (verified in `.agents/sources/moyassar.md`). Do not advertise live Tabby/Tamara checkout options in Phase 05; they belong in Phase 08 (via Tap/Geidea or direct BNPL adapters).
2. **Single Shipping Carrier (`OTO`) + Manual Fallback**: `OtoCarrierAdapter` (creating OTO orders, booking shipments, storing OTO's `trackingUrl` + AWB label, and syncing real delivery statuses via polling/webhook) alongside `ManualCarrierAdapter` (fallback if OTO keys are missing or OTO is down) and `MockCarrierAdapter` (tests).
3. **Unified Step 1 Fulfillment + Clean Map/Address UX**: Choose **Express Delivery** vs **Store Pickup** **first** at the top of Checkout Step 1 (not in a separate second step asking the same question again).
4. **Built-in Order Safety & Operations**: Includes 30-minute card sweep reconciliation, refund ledger with retry protection and manual fallback, `delivery_failed` status & reship/cancel flows, manager refunds on shipped/delivered orders, real `supportContact` + `staffAlertEmail` in Business Settings, and operator manuals in `docs/operations/`.

---

## 1. Goal & Technical Scope

Complete the purchase lifecycle cleanly on top of Phase 04: an enclosed checkout (guest or logged-in), fulfillment-first Step 1 with Saudi National Address capture & interactive two-way map sync, Moyasar payments (`mada`, `Visa/MC`, `Apple Pay`, `STC Pay`) + pay-at-store, automated OTO shipping & live tracking URLs, ZATCA Phase 1 simplified tax invoices with QR, and transactional order emails.

Stitch references: `checkout_page` (`62a8bd7c...`), `sucess_order_page` (`a40f0e45...`), `Payment Unsuccessful / Order Recovery Page` (`19a7a57af878...`), `Order Details & Live Tracking` (`7d627e52...`), `Orders & Logistics Hub` (`4e50f5d2...`), `Order Fulfillment Detail` (`162e8140...`).
Keep Stitch layout and copy grounded per `.agents/rules/grounded-terminology.md` (zero "showroom", "project", or "BOQ" terms).

---

## 1.1 User Stories & Acceptance Scenarios

### US1 — Fulfillment First: Delivery vs. Store Pickup
* **Express Delivery**: At the top of Checkout Step 1, the shopper selects **Express Delivery**.
  * **Logged-in user with saved addresses**: Sees their saved address cards (stored on `user.addresses[]`, manageable in `/account/profile` in Phase 06 too) plus a compact **`+ Add new / Use another address`** button.
  * **Guest or user with 0 saved addresses**: Shows **`+ Add address`** (or opens directly into the clean address card with zero empty clutter).
  * **Clean Vertical Address Card (NO 3 stacked/side-by-side mode tabs)**:
    1. **Interactive Map** (Leaflet + clean minimal OSM/Carto Positron tiles, 0px borders) with a **"Use my location"** button (clearly reports permission/HTTPS errors without breaking).
    2. **National Short Address input** (`RRRD2929`) immediately below the map with lookup.
    3. **"Enter address manually"** button/drawer below both, revealing City, District, Street, Building Number, Post Code, Additional Number, and a **Confirm / Verify Address** button (queries SPL `address-fixed-params` / `address-free-text` and clearly reports *"Entered address not found"* or saves with `needsReview` if unverified).
  * **Two-way Live Sync**:
    * Clicking/dragging the map pin inside KSA calls reverse lookup (`SPL address-geocode` → fallback `OSM Nominatim`) and automatically populates **Short Address** (when SPL returns it), City, District, Street, and Post Code.
    * Clicking outside KSA (e.g., Europe) or where no address exists **does nothing** (leaves valid fields untouched, no destructive clear).
    * Entering a valid Short Address or confirming manual street/city/district lookup moves the map pin to the returned `{ lat, lng }` and fills the fields.
* **Store Pickup**: Selecting **Store Pickup** hides the delivery address section completely and shows active branches (`Warehouse`) with **full street address, National Address short code, city, working notes, and live item stock availability** (never just a city name!). Branches missing any cart item are disabled with an explanation.

### US2 — Moyasar Checkout (`mada`, `Visa/MC`, `Apple Pay`, `STC Pay`) & Fix for `"Form configuration issue!"`
* Selecting an online payment method creates the order (`pending_payment`), reserves stock atomically for 30 minutes, and creates a Moyasar Payment Intent (`POST /v1/payment_intents`).
* `MoyasarPaymentForm.vue` loads `moyasar-payment-form@2.3.1` and initializes `Moyasar.init(...)` strictly matching `.agents/sources/moyassar.md`:
  * **Never** pass `'applepay'` in `methods` unless `applePayEnabled` is true AND the required `apple_pay` object (`country: 'SA'`, `label`, `validate_merchant_url: 'https://api.moyasar.com/v1/applepay/initiate'`) is included on HTTPS; otherwise omit `'applepay'` so non-HTTPS local dev never crashes with *"Form configuration issue!"*.
  * Pass explicit `methods` (e.g., `['creditcard']`, adding `'stcpay'` only when enabled and valid) and `supported_networks: ['mada', 'visa', 'mastercard']`, `use_payment_intent: true`, `payment_intent: { id, client_secret }`, and log full validation errors to console during dev if initialization rejects.
* Return from 3DS (`/checkout/callback?order=KZ-100001&id=...`) triggers server-side verification (`GET /v1/payments/:id`: status `paid`, amount, currency `SAR`, intent/order link) before atomically confirming the order, generating `INV-000001`, clearing cart, and sending confirmation email + claim link.
* Decline routes to `/checkout/failed?order=...` with retry while stock reservation is active.

### US3 — Guest Checkout Without Account Takeover
* Unknown email creates passwordless customer (`isPasswordSet: false`) + single-use 32-byte `claimToken` (hashed SHA-256, 7-day expiry) emailed and shown once on `/checkout/success`.
* Existing email (customer or staff) attaches order without issuing any token or JWT.

### US4 — OTO Shipping, Official Tracking URL & Auto-Shipped Pipeline
* Staff open `/admin/orders/KZ-100001`, verify address (if `needsReview`), and click **Create OTO Shipment**:
  1. `OtoCarrierAdapter` pushes `createOrder` then `createShipment` (`POST /rest/v2/createOrder` → `POST /rest/v2/createShipment`, passing the order's allocated warehouse `otoPickupLocationCode` from `Warehouse` in Business Settings, `payment_method: 'paid'`). Never blind-retries after timeout without checking `GET /rest/v2/orderDetails`.
  2. Saves `shipping.provider = 'oto'`, `providerOrderId`, `providerShipmentId`, `carrier` (the courier OTO assigned), `trackingNumber`, **`trackingUrl` (opaque URL returned by OTO — never fabricated or parsed!)**, and `labelUrl` (AWB print link).
  3. Only moves order to `shipped` once a real shipment + tracking number/URL exists (or via OTO status sync).
* **Clickable Tracking Link**: Both `AdminOrderDetailView.vue` and `OrderDetailView.vue` (plus the shipped email) render `shipping.trackingUrl` as a clickable external link to OTO / courier tracking (and AWB label print link in admin), instead of dead text like `OTO-31193729`!
* **Automatic Status Sync (Webhooks & Polling)**:
  * Every 10 minutes (never in tests), `carrierSyncService.syncInFlightShipments()` calls `POST /rest/v2/orderStatus` (Free+ plan) for in-flight OTO orders, updating `trackingUrl` if newly populated and mapping OTO status via `otoStatusMap.ts`:
    * `pickedUp` / `In Transit` / `outForDelivery` → ensures `shipped`
    * `delivered` → `delivered` (actor `system`)
    * `Undelivered Attempt` / `returned` / `Confirmed Return` → `delivery_failed` (actor `system`, customer email + staff alert)
  * If `OTO_WEBHOOK_SECRET` is set (Starter+ plan), `POST /api/shipping/webhooks/oto` handles `Order Status` and `Shipment Error` webhooks (`POST`, active, HMAC-SHA256 verified using `OTO_WEBHOOK_SECRET`).
* **Moyasar Webhook**: `POST /api/payments/webhooks/moyasar` (`POST`, verified with `MOYASAR_WEBHOOK_SECRET`, handling `PAYMENT_PAID`, `PAYMENT_FAILED`, `PAYMENT_REFUNDED`, `PAYMENT_VOIDED`). For local webhook testing, expose port `5025` via `ngrok http 5025` and register `https://<ngrok-host>/api/payments/webhooks/moyasar` (and `https://<ngrok-host>/api/shipping/webhooks/oto` for OTO).
* **Graceful Missing-Key / OTO-Down Fallback**: If `OTO_REFRESH_TOKEN` is missing or OTO errors, server stays up and Admin Order Detail falls back cleanly to the manual carrier + tracking form with a clear notice.

### US5 — Sweep Reconciliation, Refunds, `delivery_failed` & Support Contacts (Safety)
* **30-min Sweep (`paymentReconciliationService.reconcileExpiredCheckouts`)**: Before cancelling an expired `pending_payment` order, checks Moyasar (`GET /v1/payments?metadata[order_number]=...` and intent status). If paid → confirms atomically (`source: 'sweep'`). If `in_progress` → extends hold +15 min up to a 2h cap (`payment_unconfirmed`, `needsReview`, staff alert). If dead → cancels intents, cancels order, releases stock.
* **Refund Ledger (`refundService.refundOrderPayment`)**: Re-checks Moyasar `verifyPayment` first (`refundedHalalas` prevents double refund on retries), supports partial and full refunds, stores `refundError` + alerts staff on `502` failure, issues sequential credit notes `CN-000001+`, supports **Manager Refund** on `shipped` / `delivered` / `delivery_failed` orders, plus a **Manual Refund** mode (`bank_transfer` / `store_credit` / `cash_at_store`).
* **`delivery_failed` Status**: Employee+ can mark `delivery_failed` (or OTO sync sets it) → **Reship** (new OTO/manual shipment) or Manager **Cancel & Refund** (optional `restock` checkbox, default `false`).
* **Support Contact & Store Branches in Business Settings**: Manager enters real phone, WhatsApp, email, working hours, `staffAlertEmail`, and **structured Warehouse/Branch addresses with a Short Code Lookup auto-fill button**. Empty contact items hide cleanly everywhere; zero fake phone/email placeholders in code.

---

## 2. Architecture Decisions

### 2.1 Order Status & Payment Status Models
* `OrderStatus`: `'pending_payment' | 'confirmed' | 'processing' | 'ready_for_pickup' | 'shipped' | 'delivery_failed' | 'delivered' | 'cancelled'`
* `PaymentStatus`: `'pending' | 'paid' | 'failed' | 'pay_on_collection' | 'partially_refunded' | 'refunded' | 'cancelled'`
* `PaymentMethod`: `'card' | 'applepay' | 'stcpay' | 'pay_at_store'`
* `PaymentProviderId`: `'moyasar' | 'mock' | 'store_counter'`

### 2.2 Payment Service (Single Provider — Moyasar + Mock + Store Counter)
```typescript
interface PaymentProvider {
  readonly id: 'moyasar' | 'mock' | 'store_counter';
  configCheck(): { ok: boolean; missing: string[] }; // env variable NAMES only
  createPayment(input: CreatePaymentDto): Promise<PaymentInitResult>;
  verifyPayment(transactionId: string, expected: ExpectedPayment): Promise<PaymentVerificationResult>; // includes refundedHalalas
  refundPayment(transactionId: string, amountHalalas?: number): Promise<PaymentRefundResult>;
  resolveExpiredCheckout(expected: ExpectedPayment): Promise<ExpiredCheckoutResult>;
}
```
* `PaymentService.forMethod(method)` routes `card`/`applepay`/`stcpay` → `CARD_PAYMENT_PROVIDER` (`moyasar` | `mock`, with `mock` banned in production) and `pay_at_store` → `StorePickupPayAdapter`.
* `PaymentService.forProvider(order.payment.provider)` always handles verify/refund/reconcile on existing orders.
* If `CARD_PAYMENT_PROVIDER=moyasar` and keys are missing in dev → server boots, logs missing variable names, hides online payment methods (`GET /api/orders/payment-config`), and alerts staff; in `production` → refuses to start.
* `StorefrontSettings.paymentSettings`: `{ cardEnabled, applePayEnabled, stcPayEnabled, payAtStoreEnabled, maintenance: { enabled, message: BilingualText }, returnWindowDays: 15 }`.

### 2.3 Shipping & Carrier Service (OTO + Manual Fallback + Mock)
* `ShippingService.calculateFee({ fulfillmentType, itemsSubtotal, settings })` — single source of truth (pickup 0; free above threshold; else flat VAT-inclusive fee).
* `CarrierProvider` (`id: 'oto' | 'manual' | 'mock'`): `configCheck()`, `createShipment(order)` (returns `{ carrier, providerOrderId, providerShipmentId, trackingNumber, trackingUrl, labelUrl }`), `getTrackingUrl(...)`, `getStatus(order)`.
* **OTO DTO Schema Rule**: Before writing `OtoCarrierAdapter.ts` payload DTOs, read `.agents/skills/oto-shipping/SKILL.md` and `.agents/sources/oto-guides.md` (and ask for `.agents/skills/oto-shipping/references/oto-postman.json` if field schemas are unclear — never guess field names).

### 2.4 National Address Service (SPL + Automatic OTO/OSM Fallback & Two-Way Sync)
* Automatic fallback chain in code (no env list needed; tests force `mock`): try **SPL** first when `SPL_NATIONAL_ADDRESS_API_KEY` is set → fall back automatically to **OTO** (`getNationalAddressFromShortCode`) / free **OSM Nominatim** (using `SMTP_USER` / `supportContact.email` in the `User-Agent`, 1 req/s, button-press only) on errors or SPL quota limits (`429`).
* Endpoints:
  * `GET /api/address/lookup?code=RRRD2929` (SPL → OTO `getNationalAddressFromShortCode` fallback)
  * `GET /api/address/reverse?lat=&lng=` (SPL `address-geocode` → OSM Nominatim fallback; returns `status: 'outside_ksa' | 'not_found'` cleanly outside KSA so the map never overwrites valid fields)
  * `GET /api/address/search?q=&city=` (SPL `address-free-text` / `address-fixed-params` → OSM Nominatim on explicit button press only, never per keystroke)
* 30-day MongoDB cache (`AddressLookupCache`) + built-in IP rate limit protect SPL's monthly quota automatically without manual budget env vars.
* Delivery order address stores `shortCode`, `city`, `district`, `street`, `buildingNumber`, `postCode`, `additionalNumber`, `notes`, `location { lat, lng }`, `verification: 'short_code' | 'search' | 'pin' | 'manual'`, `needsReview: boolean`.
* Checkout rule: Accepts short code, verified lookup, OR manual fields + KSA map pin (`needsReview: true`, staff verify before OTO shipment creation).

### 2.5 Warehouse / Store Branch Addresses & OTO Pickup Code
* `Warehouse` (`backend/src/models/warehouse.model.ts`) gains structured address fields: `shortCode`, `city: BilingualText`, `district`, `street`, `buildingNumber`, `postCode`, `additionalNumber`, `location: GeoPoint | null`, plus **`otoPickupLocationCode`** (the OTO hub/warehouse code for that branch, falling back to `warehouse.code` if unset — never hardcoded as a single `.env` variable!).
* `AdminBusinessSettingsView.vue` lets managers enter a branch's `shortCode` and click **Lookup** to auto-fill & validate its street/district/city/postCode/location via `AddressLookupService`, and set its `otoPickupLocationCode`.

### 2.6 Pricing, VAT (Option B) & ZATCA Phase 1 Invoices
* One shared calculation in `cartPricingService.ts` used by Cart, Quote, and Order (VAT extracted from `items + shipping`, frozen onto `order.pricing`).
* Sequential `Counter` sequences: `KZ-100001+`, `INV-000001+`, `CN-000001+`.
* ZATCA Phase 1 TLV Base64 QR (UTF-8 byte lengths) + `creditNotes[]` array on `Order` + printable bilingual `InvoiceView.vue`.

### 2.7 Operator Manuals (`docs/operations/`)
* Committed step-by-step manuals written from verified code after milestone completion:
  * `docs/operations/README.md` (overview, golden rules, sandbox vs live switch)
  * `docs/operations/integrations-env.md` (every env variable, missing-key behavior)
  * `docs/operations/moyasar-payments.md` (go-live checklist, method toggles, maintenance pause, failed-refund & manual-refund runbooks)
  * `docs/operations/oto-shipping.md` (pickup location setup, staging vs live token, tracking URLs, polling vs webhook, manual fallback)
  * `docs/operations/address-lookup.md` (SPL quota, OSM fallback, `needsReview` routine)

---

## 3. Exact File Manifest

### A. Create — backend (`backend/src/`, strict TS)
| File | Responsibility |
| :--- | :--- |
| `types/order.ts`, `types/payment.ts` | Order, pricing, allocation, address, refund ledger, credit notes, `PaymentProvider`, `ExpiredCheckoutResult` contracts. |
| `models/order.model.ts`, `models/counter.model.ts`, `models/addressLookupCache.model.ts` | Order schema, sequential counters, 30-day address cache. |
| `services/payment/PaymentProvider.ts`, `PaymentService.ts`, `MoyasarAdapter.ts`, `MockPaymentAdapter.ts`, `StorePickupPayAdapter.ts` | Single-provider Moyasar intents/verify/refund/reconcile + mock + store pickup. |
| `services/order/orderNumberService.ts`, `stockReservationService.ts`, `orderStatusService.ts`, `accountClaimService.ts`, `paymentReconciliationService.ts`, `refundService.ts` | Numbering, atomic reservations, status transitions + `delivery_failed`, guest claim tokens, 30-min sweep reconciler, refund ledger + manual mode. |
| `services/shipping/ShippingService.ts`, `CarrierProvider.ts`, `OtoCarrierAdapter.ts`, `otoStatusMap.ts`, `ManualCarrierAdapter.ts`, `MockCarrierAdapter.ts`, `carrierSyncService.ts` | Fee calculator, OTO adapter (`createOrder`, `createShipment`, `orderStatus`, opaque `trackingUrl`), status map, 10-min sync poller, manual/mock adapters. |
| `services/invoice/ZatcaInvoiceService.ts` | ZATCA Phase 1 TLV Base64 invoice & credit-note snapshot generator. |
| `services/email/EmailService.ts`, `SmtpEmailAdapter.ts`, `MockEmailAdapter.ts`, `templates.ts`, `staffAlerts.ts` | Fire-and-forget bilingual emails (incl. `deliveryFailedEmail`, `refundIssuedEmail`, `staffAlertEmail`). |
| `services/address/AddressLookupService.ts`, `SplNationalAddressAdapter.ts`, `OtoAddressAdapter.ts`, `NominatimAddressAdapter.ts`, `MockAddressLookupAdapter.ts` | Automatic `spl` → `oto` / `osm` lookup/reverse/search chain, rate limiting, manual fallback. |
| `controllers/orderController.ts`, `adminOrderController.ts`, `paymentWebhookController.ts`, `shippingWebhookController.ts`, `addressController.ts` | Storefront checkout/track/invoice APIs, admin orders/refund/shipment APIs, Moyasar & OTO webhooks, address APIs. |
| `routes/orderRoutes.ts`, `adminOrderRoutes.ts`, `paymentRoutes.ts`, `shippingRoutes.ts`, `addressRoutes.ts` | Express routers with RBAC guards & rate limiters. |
| `docs/operations/README.md`, `integrations-env.md`, `moyasar-payments.md`, `oto-shipping.md`, `address-lookup.md` | Verified operator manuals. |

### B. Create — backend tests (use `backend/tests/setup.ts`, mocks/stubbed `fetch` only)
* `backend/tests/order.test.ts` (quote, card/pickup orders, atomic concurrency, VAT incl. shipping, transitions, `delivery_failed`, tracking, numbering)
* `backend/tests/payment.test.ts` (Moyasar/Mock/Store contract suite, verify mismatches, replay protection, webhook secret, missing-key graceful fallback, sweep reconciliation, refund ledger & manual refund)
* `backend/tests/shipping.test.ts` (OTO auth caching, `createOrder`+`createShipment`, timeout idempotency, opaque `trackingUrl`, `otoStatusMap`, webhook HMAC, missing-token manual fallback)
* `backend/tests/checkout_support.test.ts` (claim tokens + takeover protection, email outbox, ZATCA TLV round-trip, `spl,oto,osm` chain, quota, KSA bounds reverse check, rate limits)

### C. Create — frontend
| File | Responsibility |
| :--- | :--- |
| `src/types/order.ts`, `src/stores/checkoutStore.ts`, `src/constants/ksaCities.ts` | Checkout DTOs, Pinia checkout state, bilingual KSA cities. |
| `src/components/checkout/AddressFinder.vue`, `AddressMapPicker.vue`, `CheckoutOrderSummary.vue`, `MoyasarPaymentForm.vue`, `MockPaymentPanel.vue` | Clean vertical address card (Map ↔ Short Code ↔ Manual toggle + Saved Address picker), sticky summary, fixed Moyasar form, dev mock panel. |
| `src/components/admin/AdminConfirmModal.vue` | 0px confirm modal for destructive/refund actions. |
| `src/views/CheckoutView.vue`, `CheckoutCallbackView.vue`, `OrderSuccessView.vue`, `OrderFailedView.vue`, `OrderDetailView.vue`, `InvoiceView.vue`, `AccountClaimView.vue` | Fulfillment-first 3-step checkout, 3DS return, confirmation/recovery, tracking with clickable OTO `trackingUrl`, ZATCA invoice/credit notes, claim password setup. |
| `src/views/admin/AdminOrdersView.vue`, `AdminOrderDetailView.vue` | Admin orders hub (`delivery_failed`, `needsAttention` filter) & fulfillment detail (OTO Create Shipment, clickable tracking/AWB links, manual fallback, Refund/Manual Refund, Reship, Cancel). |

### D. Modify
* `backend/index.js`, `backend/package.json` (`nodemailer`, `express-rate-limit`, remove `@paypal/paypal-server-sdk`), `backend/.env.example`
* `backend/models/user.model.js` (claim token fields + `addresses[]` subdocument for saved addresses), `backend/controllers/authController.js`, `backend/routes/authRoutes.js`
* `backend/models/storefront_settings.model.js`, `backend/controllers/storefrontController.js` (`paymentSettings` toggles + maintenance, `businessInfo` + `supportContact` + `staffAlertEmail`)
* `backend/src/models/warehouse.model.ts`, `backend/src/controllers/warehouseController.ts`, `backend/src/types/catalog.ts` (structured branch address fields, `shortCode`, and `otoPickupLocationCode`)
* `backend/src/services/cartPricingService.ts`, `backend/tests/cart.test.ts`, `backend/scripts/seedDevData.js`
* `frontend/package.json` (`leaflet`, `qrcode`), `frontend/src/App.vue`, `frontend/src/router/index.js`
* `frontend/src/stores/cartStore.ts`, `frontend/src/stores/authStore.ts`, `frontend/src/stores/catalogStore.ts`, `frontend/src/locales/translations.ts`, `frontend/src/types/catalog.ts`
* `frontend/src/views/admin/AdminBusinessSettingsView.vue` (payment/method/maintenance toggles, seller info, `supportContact`, `staffAlertEmail`, branch short-code lookup), `AdminLayout.vue`, `AdminView.vue`
* `frontend/src/views/PurchasesView.vue` (temporary `GET /api/orders/mine` until Phase 06), `frontend/src/components/SiteFooter.vue`, `AnnouncementBar.vue` (real `supportContact`, remove PayPal badge)
* `GEMINI.md` (single-provider Phase 05 updates + operator manual rule)

### E. Delete
`backend/models/purchase.model.js`, `backend/controllers/purchaseController.js`, `backend/routes/purchaseRoutes.js`, `frontend/src/views/CheckoutPlaceholderView.vue`.

---

## 4. Implementation Sequence
* **Milestone 05A — Backend + Tests** (save point: gate green, commit `feat(phase-05a): …` on child branch): Models/types, Moyasar + Mock + Store adapters, `OtoCarrierAdapter` + sync + manual fallback, `AddressLookupService` chain, `refundService` + `paymentReconciliationService`, `ZatcaInvoiceService`, `EmailService`, controllers/routes, delete PayPal, full backend tests.
* **Milestone 05B — Frontend, Admin & Manuals** (save point: gate green + sandbox smoke + human acceptance, commit `feat(phase-05b): …`): Fulfillment-first `CheckoutView`, clean `AddressFinder` + `AddressMapPicker` two-way sync, fixed `MoyasarPaymentForm`, callback/success/failed/tracking/invoice/claim views, `AdminOrdersView` + `AdminOrderDetailView` (OTO shipment + clickable `trackingUrl` + refunds + `delivery_failed`), `AdminBusinessSettingsView` (branch short-code lookup + real contacts + payment toggles), `docs/operations/*`, living docs update.

---

## 5. Verification Plan

### Automated Gate (`GEMINI.md` §4)
```powershell
npm run typecheck --prefix backend
npm run typecheck --prefix frontend
npm run lint --prefix frontend
npm run format --prefix frontend
npm test --prefix backend
npm test --prefix frontend
npm run build --prefix frontend
```

### 60-Second Human Acceptance Script (Sandbox Keys in `backend/.env`)
0. **Local Webhook Tunnel & Verification (Required before marking Phase 05 done)**:
   * Agent starts the backend (`PORT=5025`) and `ngrok http 5025`, then gives the owner the `https://...ngrok-free.app` URL.
   * Owner pastes `https://<ngrok-host>/api/payments/webhooks/moyasar` and `https://<ngrok-host>/api/shipping/webhooks/oto` into Moyasar & OTO dashboards.
   * When Moyasar sends `webhook_verification`, the backend logs `data.verification_code` (6-digit code) clearly in the terminal so the owner can enter it in Moyasar within 30 minutes to activate the webhook.
1. **Fulfillment-First Checkout & Clean Map/Address Sync**:
   * Open `/checkout`: confirm **Express Delivery vs Store Pickup** appears at the top of Step 1.
   * Click **Store Pickup**: verify address inputs disappear and branches show full street address + short code + stock status.
   * Click **Express Delivery**: verify clean vertical flow (Map → Short Address → *"Enter address manually"* button). Move map pin inside Riyadh → fields update; click pin in Europe → fields stay safe; enter `RRRD2929` → pin moves and fields populate; click *"Use my location"* → centers or shows a clear permission message.
2. **Moyasar Payment Form (No Configuration Error)**:
   * Proceed to Step 3: Moyasar card form renders cleanly with **zero** `"Form configuration issue!"` error. Pay with Moyasar test card (`4201320111111010` / `4111111111111111`), complete 3DS, land on `/checkout/success` with `KZ-100001`, ZATCA QR invoice, tracking link, and claim link.
3. **OTO Shipment & Clickable Tracking URL**:
   * In `/admin/orders/KZ-100001`, click **Create OTO Shipment** → order gets real tracking number + AWB + **clickable `trackingUrl`** (`AdminOrderDetailView`, `OrderDetailView`, and email).
4. **Refunds & `delivery_failed`**:
   * Mark an order `delivery_failed` → Reship or Cancel & Refund → credit note `CN-000001` generated. Partial refund on a `delivered` order succeeds cleanly.

---

## 6. Negative Constraints
* **NO multi-provider payment/carrier switching UI** in Phase 05 (deferred cleanly to Phase 08).
* **NO fake Tabby/Tamara promise** on Moyasar checkout.
* **NO 3 stacked/side-by-side address tabs**; use the single clean Map → Short Code → Manual card + Saved Addresses selector.
* **NO marking OTO orders `shipped` without a real shipment / tracking link**, and never hardcode or fabricate tracking URLs.
* **NO new `.js` files in legacy backend folders**, no PayPal, no Tailwind, no rounded corners (`border-radius: 0px`), no database pollution, no fake contact details.
