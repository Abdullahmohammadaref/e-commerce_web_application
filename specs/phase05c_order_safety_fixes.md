# Technical Specification: Phase 05C — Payment, Refund & Delivery Safety Fixes
**Target Phase**: `Phase 05C` (fix-up of the shipped Phase 05 code, before Phase 06)
**Artifact Path**: `specs/phase05c_order_safety_fixes.md`
**Status**: Rev 1 scope (milestones 05C-1 and 05C-2) APPROVED by the owner on 2026-11-28, with all section 8 defaults accepted.
Rev 2 scope (milestones 05C-3 and 05C-4: provider layer, address finder, operator manuals) is a **DRAFT awaiting owner approval** (section 8b).
**Revision**: 1 (2026-11-28), written by Claude after mapping the full Moyasar + OTO order lifecycle
on the Miro board "paypal api explination".
**Revision 2** (2026-12-02), written by Claude after the owner added Tap, Geidea and OTO skills and asked for switchable
providers, safe provider switching, a better address finder and operator manuals. Rev 1 text below is unchanged except
where a line is marked *(Rev 2)*; new material is in 0.1, 1 (items 6-11), 1.1 (US9-US17), 2.2 item 7, 2.6-2.9, 3 (A2/B2),
4 (05C-3/05C-4), 5 (tests 16-41), 6, 7 and 8b.
**Governing Documents**: `GEMINI.md`, `roadmap.md`, `specs/phase05_checkout_and_orders.md`,
`specs/phase06_customer_portal_and_support.md`, `specs/phase07_advanced_admin_and_erpnext.md`, `.agents/sources/codebase-map.md`,
`.agents/sources/provider-research-2026-11.md` (section 11 = switching rules), `.agents/sources/national-address-api.md`,
skills `moyasar-payments`, `tap-payments`, `geidea-payments`, `oto-shipping`, `saudi-national-address`

---

## 0. Why this spec exists

Mapping every path an order can take showed five ways a real customer could lose money or be left
with nobody to talk to. All five are in code that is already built (Phase 05).

| # | Risk | Where today | What a customer would see |
| :--- | :--- | :--- | :--- |
| R1 | The 30-minute sweep cancels unpaid card orders **without asking Moyasar**. A customer who paid but closed the tab before the callback, with no webhook configured or the webhook delayed, is charged and the order is cancelled. | `stockReservationService.releaseExpiredReservations()` | "I paid, my order says cancelled." |
| R2 | A failed refund only returns `502 REFUND_FAILED`. Nothing is stored, nobody is alerted, and a retry after a timeout could refund twice. | `orderStatusService.cancelOrder()` | Refund never arrives, staff don't know. |
| R3 | Orders that are `shipped` or `delivered` **cannot be refunded** from the admin (cancel stops at `shipped`). | `ORDER_TRANSITIONS` | Lost parcel or a goodwill refund has to be done outside the system, with no record or credit note. |
| R4 | No state for **"the courier couldn't deliver"** (refused, wrong address, phone off). The parcel comes back and the order stays `shipped` forever. | `ORDER_TRANSITIONS`, no handling | Customer paid, received nothing, hears nothing. |
| R5 | The phone, WhatsApp and email on the site are **placeholders** (`+966 12 654 3210`, `wa.me/966500000000`, `care@karizma.sa`), and order emails carry no contact at all. | `translations.ts`, `SiteFooter.vue`, `AnnouncementBar.vue`, `email/templates.ts` | Customer with a problem calls a number that doesn't exist. |

---

### 0.1 Revision 2: provider layer, address finder, operator manuals

After Rev 1 was approved the owner decided Karizma must be able to **switch or switch off** payment and shipping providers
without code changes, keep the old provider alive for orders already paid, survive a missing API key, help customers who
don't know their short address, and always have a written manual so production is never changed by guesswork.
These are new milestones **05C-3** and **05C-4**; Rev 1 milestones are unchanged.

| # | Need | Where today | Result |
| :--- | :--- | :--- | :--- |
| P1 | 4 payment providers behind one interface; each can be switched on/off; methods (mada, Apple Pay, STC Pay, Tabby, Tamara) can be switched on/off per provider | One adapter chosen by the `CARD_PAYMENT_PROVIDER` env var; `paymentSettings` toggles only card / applepay / pay_at_store | 2.6 |
| P2 | Switching provider never breaks old orders; old gateway keeps refunding for 30 days; warranty never needs a gateway | `PaymentService.forProvider(order.payment.provider)` already routes refunds correctly | 2.6.4, 2.6.5 |
| P3 | A missing API key never crashes or half-works | Moyasar adapter reads env on first use | 2.6.3 |
| P4 | Shipping: OTO adapter next to manual and mock; OTO delivery failures feed `delivery_failed` | `ManualCarrierAdapter` only | 2.7 |
| P5 | Address finder for customers who don't know their short code (street search, map pin, OTO / OpenStreetMap fallback) | Short code lookup + optional map pin only | 2.8 |
| P6 | After each phase, a step-by-step operator manual | None | 2.9 |

---

## 1. Goal & Technical Scope

Close R1–R5 with the smallest changes to the existing Phase 05 code, so the store can safely take
real payments. Everything goes through the existing adapters (`PaymentProvider`, `EmailService`),
so nothing here is Moyasar-only or OTO-only.

**In scope**
1. Reconcile expired card checkouts with the payment provider before cancelling (R1), and refuse to
   start in production without the webhook configured.
2. A refund ledger: partial and full refunds, a re-check before every refund, a stored error, a staff
   alert and a safe retry (R2).
3. A manager **Refund** action for `shipped`, `delivered` and `delivery_failed` orders, with a credit
   note per refund (R3). Phase 06 returns will call the same service function.
4. A new order status `delivery_failed`, with "Reship" and "Cancel and refund" paths (R4).
5. Real support contact details managed in Business Settings and shown on every page, every order
   page and every order email; a staff alert inbox for problems (R5).
6. **Payment provider layer** *(Rev 2)*: four providers (Moyasar, Tap, Geidea, mock) behind one interface; per-provider and
   per-method switches in the admin; a missing key degrades gracefully; old orders keep using their original provider (2.6).
7. **Shipping provider layer** *(Rev 2)*: an OTO adapter beside manual and mock; OTO status feeds `delivered` and `delivery_failed` (2.7).
8. **Address finder** *(Rev 2)*: street search, map-pin lookup and an OTO / OpenStreetMap fallback, so customers who don't
   know their short code can still check out (2.8).
9. **Manual refund path** *(Rev 2)*: record a refund made outside the gateway (bank transfer, store credit, cash at the store)
   in the same ledger with a credit note (2.2 item 7).
10. **STC Pay, Tabby and Tamara** *(Rev 2)* as payment methods served by Moyasar / Tap / Geidea (2.6.1).
11. **Operator manuals** *(Rev 2)*: step-by-step guides in `docs/operations/` for adding, switching, switching off and retiring
    providers (2.9).

**Out of scope** (stays where it is planned)
* OTO return pickups and live OTO rate quotes at checkout (Phase 07 and later). The OTO adapter itself is in scope *(Rev 2, 2.7)*.
* Customer return/warranty intake and the contact form (Phase 06). Claims never change `order.status` *(Rev 2)*.
* The admin returns and inquiries inboxes (Phase 07).
* Cash on delivery, PayPal, and any provider beyond the four named in 2.6 *(Rev 2; STC Pay is now in scope, see 2.6.1)*.

---

## 1.1 User Stories & Acceptance Scenarios

### US1 — Paid, then closed the tab (R1)
* **Given** a card order `KZ-100010` paid on Moyasar, but the customer closed the tab before
  `/checkout/callback` and no webhook arrived,
* **When** the sweep runs after the 30-minute hold,
* **Then** it finds the paid payment through the provider, confirms the order exactly as the callback
  would (invoice number, email, claim token), and does **not** cancel it.

### US2 — Still on the bank page at minute 30 (R1)
* **Given** an order whose payment intent was fulfilled but whose payment is still `initiated`
  (3-D Secure not finished),
* **When** the sweep runs,
* **Then** the hold is extended by 15 minutes instead of cancelling. After 2 hours from order creation
  with no paid payment, the order is cancelled with `cancelReason: 'payment_unconfirmed'`,
  `payment.needsReview: true`, and a staff alert email is sent. Any payment that still turns up later
  is refunded automatically (existing `refundOrphanPayment`).

### US3 — Nobody paid (R1)
* **Given** an order whose intents were never fulfilled,
* **When** the sweep runs,
* **Then** it cancels the open intents at Moyasar (so a late payment is impossible), cancels the order
  (`payment_timeout`) and releases the stock, as today.

### US4 — Refund fails (R2)
* **Given** a manager cancels a paid order and Moyasar rejects or times out the refund,
* **Then** the order keeps its status, `payment.refundError` stores the message and time, the staff
  alert inbox gets an email, and the admin order shows a red "Refund failed" banner with **Retry**.
* **When** the manager presses Retry,
* **Then** the server first re-fetches the payment. If Moyasar already shows it refunded (the first
  call actually went through), the refund is recorded without calling refund again. No double refund.

### US5 — Parcel couldn't be delivered (R4)
* **Given** a `shipped` order the courier could not deliver,
* **When** an employee presses **Delivery failed** (later: the OTO webhook does it),
* **Then** the order moves to `delivery_failed`, the customer gets a bilingual email ("We couldn't
  deliver your order, we will contact you", with the support contact), and the staff alert inbox is
  notified.
* **Then** staff either press **Reship** (back to `shipped` with a new tracking number) or a manager
  presses **Cancel and refund**: the remaining paid amount is refunded and a credit note issued. The
  stock goes back to the warehouse **only** if the manager ticks "The parcel is back in the
  warehouse".

### US6 — Refund after delivery (R3)
* **Given** a `delivered` order (for example a broken fixture agreed on WhatsApp, before Phase 06 returns exist),
* **When** a manager opens **Refund**, enters `SAR 120.00` and a reason,
* **Then** Moyasar refunds 12000 halalas, the order stays `delivered`, `payment.status` becomes
  `partially_refunded`, a credit note `CN-…` for SAR 120.00 is issued, the customer gets a refund
  email, and a second refund can never exceed the remaining amount.

### US7 — Customer can reach us (R5)
* **Given** a manager filled phone, WhatsApp, email and hours in Business Settings,
* **Then** the footer, announcement bar, order success/failed pages, the order tracking page and
  every order email show those exact details.
* **Given** a field is empty, **then** that item is hidden everywhere (never a fake number), and
  Business Settings shows a warning until all three are filled.

### US8 — Production misconfiguration (R1)
* **Given** `NODE_ENV=production` and `CARD_PAYMENT_PROVIDER=moyasar`,
* **When** `MOYASAR_WEBHOOK_SECRET`, `MOYASAR_SECRET_KEY` or `PUBLIC_APP_URL` is missing,
* **Then** the backend refuses to start and logs which variable is missing. In development it only
  logs a warning.

---

### Rev 2 stories (milestones 05C-3 and 05C-4)

#### US9 — Switch card provider, old orders keep working (P2)
* **Given** order `KZ-100020` was paid on Moyasar, and the owner then makes Tap the active card provider and Moyasar `off`,
* **Then** new checkouts use Tap, while `KZ-100020` still verifies, receives its webhooks and **refunds through Moyasar**. The
  Payments panel shows "1 order still on Moyasar, keep the account open until <date>".

#### US10 — Turn one method off (P1)
* **Given** Tabby is on, **when** a manager turns it off, **then** it disappears from checkout on the next page load and
  `POST /api/orders` with `tabby` is rejected with `PAYMENT_METHOD_DISABLED`. Existing Tabby orders are unaffected.

#### US11 — Pause online payments for maintenance (P1)
* **Given** a manager switches "Pause online payments" on with a bilingual message, **then** checkout shows the message, card /
  wallet / instalment methods are hidden, pay at the store still works for pickup, and orders already waiting for payment can
  still be completed.

#### US12 — A key is missing (P3)
* **Given** `TAP_SECRET_KEY` is not in `backend/.env`, **then** the server starts, the panel shows "Not configured: needs
  TAP_SECRET_KEY", switching Tap on is refused, and checkout never offers it.
* **Given** Moyasar is active and its key disappears after a bad deploy, **then** the server stays up, Moyasar's methods leave
  checkout, staff get one alert per hour, and no customer sees a stack trace.

#### US13 — Geidea is built but off (P1)
* **Given** no Geidea key exists, **then** the Geidea adapter passes the shared contract tests with stubbed `fetch`, shows "Not
  configured", and is switched on later by adding the keys and pressing the toggle. No code change.

#### US14 — OTO shipment and failure (P4)
* **Given** OTO is the active carrier and configured, **when** an employee presses **Create shipment**, **then** the OTO order and
  shipment are created, the tracking number, carrier and label link are stored with `shipping.provider = 'oto'`, and the order
  becomes `shipped`.
* **Given** OTO reports an undelivered attempt or a return, **then** the order moves to `delivery_failed` (US5 flow). If OTO is
  down, the employee uses the manual form on the same screen.

#### US15 — Customer doesn't know the short address (P5)
* **Given** a customer without a short code, **when** they type their street, press Search and pick a result, **then** city,
  district and street fill in, a pin is dropped, and checkout continues. If every lookup service is down they fill the fields by
  hand, the order is accepted with `address.needsReview`, and staff confirm the address before shipping.

#### US16 — Gateway can't refund (P2)
* **Given** a delivered order whose original gateway can no longer refund (keys removed, account closed), **when** a manager
  refunds, **then** the attempt fails with a stored `refundError`, and **Record manual refund** (bank transfer reference)
  completes it with a credit note.

#### US17 — The manual exists (P6)
* **Given** 05C-4 is verified, **then** `docs/operations/` holds the manuals listed in 2.9, every env var and admin switch named
  in them exists in code, and someone who has never seen the code can follow "Switch card provider" step by step.

---

## 2. Architecture Decisions

### 2.1 Reconciling expired checkouts (R1)

New provider method on the existing interface (`backend/src/types/payment.ts`):

```typescript
type ExpiredCheckoutResult =
  | { state: 'paid'; verification: PaymentVerificationResult }  // a matching paid payment exists
  | { state: 'in_progress' }                                     // a payment may still complete
  | { state: 'closed' }                                          // no payment can arrive any more
  | { state: 'error'; message: string };                         // provider unreachable, try later

interface PaymentProvider {
  // ...createPayment, verifyPayment, refundPayment (unchanged)
  resolveExpiredCheckout(expected: ExpectedPayment): Promise<ExpiredCheckoutResult>;
}
```

**MoyasarAdapter** (real endpoint names, Moyasar docs):
1. `GET /v1/payments?metadata[order_number]=KZ-…` (List Payments; metadata is searchable). Run every
   result through the same checks as `verifyPayment` (status, amount, currency, order link). A match
   with status `paid`/`captured` → `paid`.
2. For each `expected.intentIds`: `POST /v1/payment_intents/:id/cancel`.
   * `200` → intent `canceled`, its `client_secret` is dead.
   * `400 intent_not_cancelable` → `GET /v1/payment_intents/:id`: `fulfilled` → a payment exists that
     may still complete → `in_progress`; `created` and past `expires_at` → dead.
3. All intents dead and no paid payment → `closed`. Network or 5xx error → `error`.

**MockPaymentAdapter** answers from its in-memory records (tests drive all four states).
**StorePickupPayAdapter** returns `closed` (pickup orders never hold a reservation).

**Sweep** (`paymentReconciliationService.reconcileExpiredCheckouts()`, replaces the call in
`backend/index.js`, still every 5 minutes, never under tests):

| Result | Action |
| :--- | :--- |
| `paid` | `applyVerification(order, verification, 'sweep')`: same atomic confirm as callback/webhook. |
| `in_progress` | `reservationExpiresAt += 15 min`, `payment.reconcileAttempts += 1`. |
| `closed` | Cancel as today: `cancelReason: 'payment_timeout'`, release stock. |
| `error` | Leave the order untouched; retry next sweep. |
| any, once the order is older than 2 h | Cancel with `cancelReason: 'payment_unconfirmed'`, `payment.needsReview: true`, release stock, staff alert. |

`applyVerification` and `expectedPaymentFor` move from `orderController.ts` into
`orderStatusService.ts` (the controller and the webhook import them from there); the `source` union
gains `'sweep'`. Behaviour of the callback and webhook paths does not change.

**Sandbox check before trusting step 1**: confirm that payments created through
`MoyasarPaymentForm.vue` (`use_payment_intent: true`, `metadata: { order_number }`) carry the
metadata. If they don't, step 1 finds nothing and step 2 still keeps the order safe (`in_progress` →
review after 2 h), so this is a quality issue, not a safety one.

**Startup guard** (`backend/index.js`): production + `CARD_PAYMENT_PROVIDER=moyasar` without
`MOYASAR_WEBHOOK_SECRET`, `MOYASAR_SECRET_KEY` or `PUBLIC_APP_URL` → exit with a clear message.

### 2.2 Refund ledger, re-check and alerts (R2, R3)

Order `payment` gains:

```typescript
refunds: Array<{ amountHalalas: number; reference: string; reason: string;
                 at: Date; by: ObjectId | null; creditNoteNumber: string }>;
refundedHalalas: number;                       // sum of refunds[]
refundError: { message: string; at: Date } | null;
reconcileAttempts: number;                     // R1
needsReview: boolean;                          // R1
```

`payment.status` gains `partially_refunded`. The existing `refundedAt`, `refundReference` and
`refundAmountHalalas` stay and are filled from the latest refund, so current readers keep working.

One service function, `refundService.refundOrderPayment(order, { amountHalalas, reason, actor })`,
used by `cancelOrder`, the new Refund action, and later by Phase 06 returns:
1. Validate `0 < amount ≤ total − refundedHalalas`; lock with the existing `payment.refundPending`.
2. **Re-check**: `verifyPayment()` now also returns `refundedHalalas` (Moyasar's `refunded` field).
   If the provider has refunded more than our ledger says, record the difference as a refund
   (`reference: 'reconciled'`) and stop if that already covers the request. Mock and store adapters
   report their own records.
3. `PaymentService.forProvider(order.payment.provider).refundPayment(transactionId, amount)`.
4. Success: push to `refunds[]`, update totals and status (`refunded` when the total is reached,
   else `partially_refunded`), issue a credit note for that amount, clear `refundError`, queue the
   customer refund email.
5. Failure: set `refundError`, release the lock, queue a staff alert, throw `502 REFUND_FAILED`
   (unchanged response for the admin UI).
6. Pay-at-store orders: `StorePickupPayAdapter` records the refund (cash or terminal at the counter),
   same ledger and credit note.
7. **Manual refunds** *(Rev 2)*: `refundOrderPayment(order, { mode: 'manual', manualMethod: 'bank_transfer' | 'store_credit' |
   'cash_at_store', manualReference, amountHalalas, reason, actor })` (manager and up) writes the same ledger entry
   (`reference: 'manual:<method>:<reference>'`), credit note and customer email, and calls **no** provider. It is offered (a) when a
   gateway refund fails with a permanent error (credentials missing, account closed, past the card network's refund limit),
   (b) when the provider's `capabilities.refunds` is `manual_only`, and (c) for warranty money (Phase 06/07). `store_credit`
   becomes a single-use coupon in Phase 07; until then it only records the amount. Manual refunds skip the provider re-check
   (step 2) but are still capped by `total − refundedHalalas`, and the admin UI asks for a reference (IBAN transfer number,
   receipt number).

Credit notes: `order.creditNote` becomes `order.creditNotes[]` (`number`, `issuedAt`, `amount`,
`reason`). The invoice endpoint and `InvoiceView.vue` list all of them. A legacy single
`creditNote` on old dev documents is folded into the list when read (no migration script).

The payment webhook `payment_refunded` updates the ledger the same way as the step-2 re-check (a refund
made in the Moyasar dashboard is recorded with `reference: 'dashboard'`).

### 2.3 Status `delivery_failed` (R4)

| From | To | Who | Side effects |
| :--- | :--- | :--- | :--- |
| `shipped` | `delivery_failed` | employee+ (later the OTO webhook as `system`) | Customer email, staff alert. |
| `delivery_failed` | `shipped` | employee+ | "Reship": requires a new tracking number (existing `setOrderTracking`). |
| `delivery_failed` | `cancelled` | manager | Refund the remaining amount (2.2), credit note, email. `restock` flag (default `false`): release stock only when the parcel is physically back. |

`shipped` and `delivered` themselves gain no new transitions; their money goes back through the
Refund action (2.4), not a status change. The customer tracking stepper shows "Delivery failed, we
will contact you" in place of the next step.

### 2.4 Manager Refund action (R3)

`POST /api/admin/orders/:orderNumber/refund` (manager+) `{ amountHalalas, reason }`, allowed when
`status ∈ {shipped, delivered, delivery_failed}` and `payment.status ∈ {paid, partially_refunded}`.
Calls `refundOrderPayment`. The order status does not change. Orders before shipping keep using
Cancel (which refunds the full amount through the same function).

### 2.5 Support contact and staff alerts (R5)

`businessInfo` in `storefront_settings` gains (edited in Business Settings, manager only, through the
existing operations endpoint):

```typescript
supportContact: { phone: string; whatsapp: string; email: string; hours: BilingualText };
staffAlertEmail: string;   // internal inbox for refund failures, delivery failures, needs-review orders
```

* The public `GET /api/settings/storefront` returns `supportContact`, never `staffAlertEmail`.
* `SiteFooter.vue`, `AnnouncementBar.vue`, `OrderSuccessView.vue`, `OrderFailedView.vue` and
  `OrderDetailView.vue` read it from `catalogStore` and hide empty items. The fake numbers are removed
  from `translations.ts` (labels stay).
* Every order email gets a bilingual "Need help?" block with the same details.
* New templates: `deliveryFailedEmail`, `refundIssuedEmail`, `staffAlertEmail(kind, order, detail)`.
  Staff alerts go to `staffAlertEmail`. If it is empty, the alert is logged with `console.error` and
  the admin list's "Needs attention" filter still shows the order.
* Admin orders list gains a **Needs attention** filter: `refundError` set, `needsReview`, or
  `delivery_failed`.

---

### 2.6 Payment provider layer *(Rev 2, milestone 05C-3)*

#### 2.6.1 Providers and methods

Provider ids: `moyasar` (code exists, live-ready), `tap` (new), `geidea` (new, built and left **off**: no key yet), `mock` (dev and
tests only, never in production), plus `store_counter` (pay at the store; not a gateway, controlled by the existing
`pay_at_store` toggle). Methods: `card` (Visa / Mastercard / mada), `applepay`, `stcpay`, `tabby`, `tamara`, `pay_at_store`.
PayPal is not offered by any of these four and stays removed.

Capabilities live in code (`providerCatalog.ts`). A cell the adapter author cannot prove from `.agents/sources/*` or in the sandbox
is declared `false`; never guess. Cells marked † must be confirmed in the sandbox smoke run (2.6.8) or set to `false`.

| Provider | card (mada, Visa, MC) | applepay | stcpay | tabby | tamara | Checkout style | Refund via API |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `moyasar` | yes | yes | yes (add `'stcpay'` to the form `methods`) | no | no | embedded Moyasar.js form (existing) | yes |
| `tap` | yes | yes † (on Tap's hosted page) | yes † (`src_sa.stcpay`) | yes † (`src_tabby.installement`) | yes † (`src_tamara`) | **hosted redirect**: `POST /v2/charges` → `transaction.url` | yes (`POST /v2/refunds`) |
| `geidea` | yes | yes † (HPP wallets) | no | yes † (HPP; needs `returnUrl`, phone, items) | yes † (HPP; needs language, customer, addresses, items) | **hosted redirect**: HPP session | yes (`POST /pgw/api/v2/direct/refund`) |
| `mock` | all, simulated | | | | | development panel | yes |

Tap and Geidea use the **hosted payment page by full-page redirect** (no card fields on our site, no Apple Pay domain
verification on our domain, no SDK scripts). Only Moyasar keeps the embedded form.

#### 2.6.2 Interface additions (`backend/src/types/payment.ts`)

```typescript
type PaymentProviderId = 'moyasar' | 'tap' | 'geidea' | 'mock' | 'store_counter';
type PaymentMethod = 'card' | 'applepay' | 'stcpay' | 'tabby' | 'tamara' | 'pay_at_store';
type CardNetwork = 'mada' | 'visa' | 'mastercard';

interface ProviderCapabilities { methods: PaymentMethod[]; cardNetworks: CardNetwork[]; refunds: 'api' | 'manual_only' }
interface ProviderConfigCheck { ok: boolean; missing: string[] }       // env variable NAMES only, never values
interface ProviderWebhookEvent { kind: 'paid' | 'failed' | 'refunded' | 'ignored'; transactionId: string; orderNumber: string | null }
interface RedirectClientConfig { kind: 'redirect'; provider: 'tap' | 'geidea'; redirectUrl: string; expiresAt: string | null }
type PaymentClientConfig = MoyasarClientConfig | MockClientConfig | StoreCounterClientConfig | RedirectClientConfig;

interface PaymentProvider {
  // existing + Rev 1: createPayment, verifyPayment, refundPayment, resolveExpiredCheckout
  readonly capabilities: ProviderCapabilities;
  configCheck(): ProviderConfigCheck;                                   // reads env at call time, never caches secrets
  testConnection(): Promise<{ ok: boolean; detail: string }>;           // one harmless read-only call chosen from the docs
  parseWebhook(headers: Record<string, string | undefined>, rawBody: string): ProviderWebhookEvent | null;  // checks the signature; null = ignore
}
```

A webhook never confirms an order by itself: the controller takes `transactionId` and calls `verifyPayment` (same rule as today).
Moyasar's `MoyasarClientConfig.methods` gains `'stcpay'`.

#### 2.6.3 Availability: four gates, one service (P1, P3)

`PaymentAvailabilityService.resolve(method)` is the **only** place that decides what customers can use. Checkout, `getPaymentConfig`
and `createOrder` never read provider env vars directly.

1. **Code**: the provider's `capabilities` include the method.
2. **Environment**: `configCheck().ok`, and, if `PAYMENT_PROVIDERS_ALLOWED` is set (comma list), the id is in it. This is the
   deploy-level kill switch and needs a restart.
3. **Admin**: `paymentSettings.providers[id].state === 'active'`, `paymentSettings.providers[id].methods[method] === true`, the
   store-level master toggle `paymentSettings.methods[method] === true`, and `paymentSettings.maintenance.enabled === false`
   (`pay_at_store` ignores maintenance).
4. **Priority**: the first provider in `paymentSettings.priority` that passes gates 1-3 serves the method. So Moyasar can serve
   cards while Tap serves Tabby, at the same time.

`paymentSettings` (existing object in `backend/models/storefront_settings.model.js`; keep the existing keys working) gains:

```typescript
{ methods: Record<PaymentMethod, boolean>;                  // store-level master switches (existing keys stay; new keys default false)
  cardNetworks: Record<CardNetwork, boolean>;               // honoured only by providers that can filter networks (Moyasar); shown disabled with a note otherwise
  providers: Record<'moyasar'|'tap'|'geidea'|'mock', { state: 'active' | 'off'; methods: Partial<Record<PaymentMethod, boolean>> }>;
  priority: PaymentProviderId[];                            // default ['moyasar','tap','geidea','mock']
  maintenance: { enabled: boolean; message: BilingualText };
  gatewayOverlapDays: number;                               // default 30 (2.6.4)
  returnWindowDays: number;                                 // default 15, read by Phase 06
}
```

**Defaults on a fresh database**: Moyasar `active` when `CARD_PAYMENT_PROVIDER=moyasar`, else `off`; `mock` `active` outside
production; Tap and Geidea `off`. `CARD_PAYMENT_PROVIDER` stays as the seed default and the production-guard target; once an admin
saves provider settings the database wins. The public `GET /api/orders/payment-config` returns only the methods that resolve, the
card networks, and the maintenance message. Never provider ids, never env names.

**Missing key behaviour (P3)**

| Situation | Behaviour |
| :--- | :--- |
| Provider `off`, keys absent | Normal. Panel: "Not configured: needs TAP_SECRET_KEY, TAP_PUBLIC_KEY". |
| Admin switches on a provider with missing keys | `422 PROVIDER_NOT_CONFIGURED` with the missing **names**; state unchanged. |
| Provider `active` but its keys vanished (bad deploy) | Gate 2 fails: its methods leave checkout and the next provider in priority takes over. If none is left, checkout says "Online payment is temporarily unavailable" (pay at the store still works for pickup). One staff alert per hour. Panel red banner. **The server stays up.** |
| `createPayment` reached anyway (race) | `PaymentConfigurationError` → `503 PAYMENT_PROVIDER_UNAVAILABLE`; the reservation is released exactly as for any provider error today. |
| Webhook for a provider with missing keys | `503` and a log line; nothing confirmed; the provider retries. |
| Sweep / verify for an existing order whose provider lost its keys | Treated as the sweep's `error` result: order untouched until the 2-hour cap (`payment_unconfirmed`, review, alert). |
| Refund when the provider lost its keys | `REFUND_FAILED`, `refundError.message` = "Provider credentials missing (names)", staff alert, UI offers **Record manual refund** (2.2 item 7). |
| Production start, `CARD_PAYMENT_PROVIDER` names `mock` or a provider whose `configCheck` fails | Refuse to start, listing the missing names (generalises the Rev 1 guard). An admin-activated provider with missing keys never blocks start-up. |

On every start the backend logs one line per provider, names only: `[payment] moyasar: configured, active | tap: missing
TAP_SECRET_KEY, off | geidea: missing GEIDEA_PUBLIC_KEY, off | mock: dev only`.

#### 2.6.4 Switching providers: rules the code must enforce (P2)

* **Existing orders ignore gates 3 and 4.** Verify, webhook, reconcile and refund always go through
  `PaymentService.forProvider(order.payment.provider)`. Only a failed `configCheck` can stop it (table above).
* Turning a provider `off` deletes nothing. A provider id and its adapter are never removed or renamed from the repo, because ids are
  stored on orders (`provider-research-2026-11.md` §11).
* **Orders still on this provider** (panel and `GET /api/admin/providers`): count of orders with `payment.provider = id`,
  `payment.status ∈ {pending, paid, partially_refunded}` and `max(paidAt, delivered / collected date) + gatewayOverlapDays > now`,
  plus `safeToCloseAfter` = the latest such date. `gatewayOverlapDays` default **30** (the company keeps the old subscription one
  more month, covering the 14-day return window, payout settlement and late webhooks).
* Switching a provider off while the count is above 0 is allowed after a confirmation naming the count and `safeToCloseAfter`.
  If the provider's keys are also gone while the count is above 0, the panel shows red: "Refunds for N orders need the manual path".
* Provider `state` and `priority` changes: **admin** role only. Method toggles and maintenance: manager and up. Every change writes a
  `ProviderAuditEntry` (who, when, before, after; no secrets).

#### 2.6.5 What Phase 06 and 07 may assume about money

* **Return refunds** go through `refundOrderPayment` to the order's *original* provider (works inside the overlap window).
* If the original provider cannot refund (keys missing, account closed, past network limits, `capabilities.refunds === 'manual_only'`)
  the manager uses the **manual refund** (2.2 item 7).
* **Warranty claims never call a gateway.** They are a separate procedure started long after the sale, so they are not tied to any
  current or former provider. Money in a warranty case is only ever a manual refund or store credit; repair and replacement need no
  payment. Shipping for a warranty case uses whichever carrier provider is active at that time.

#### 2.6.6 Adapter notes (read the skill and the source doc first; never guess an endpoint)

* **Moyasar** (`moyasar-payments`, `.agents/sources/moyasar.md`): add `capabilities`, `configCheck` (`MOYASAR_SECRET_KEY`,
  `MOYASAR_PUBLISHABLE_KEY`, `MOYASAR_WEBHOOK_SECRET`), `testConnection`, `parseWebhook` (existing logic moved, `secret_token`
  inside the body), `stcpay` in the form methods. The existing payment-intent flow is untouched.
* **Tap** (`tap-payments`, `.agents/sources/tap-docs.md`, `tap-ref.md`): `configCheck` needs `TAP_SECRET_KEY` and `TAP_PUBLIC_KEY`
  (`TAP_MERCHANT_ID` only if the docs require it for hosted checkout). `POST /v2/charges` with `redirect.url` (our callback),
  `post.url` = `${PUBLIC_APP_URL}/api/payments/webhooks/tap`, `reference.order` = order number, `reference.idempotent` = the checkout
  attempt id, `metadata.order_number`, and `customer.phone` with country code and no `+`. Amounts are decimal SAR at the adapter
  edge (`halalas / 100`); the rest of the code stays in halalas. The method → `source.id` table lives in `TapAdapter.ts`, is
  verified against the docs, and **never sends `src_all`** (it would expose methods the manager switched off). Verify with
  `GET /v2/charges/:id`: `CAPTURED`, amount, currency and `reference.order` all match. Webhook: validate the `hashstring` header as
  in the docs. Refund: `POST /v2/refunds` with `reference.idempotent`. `resolveExpiredCheckout`: `GET /v2/charges/:id` for each
  stored charge id (`CAPTURED` → paid; `INITIATED` / `IN_PROGRESS` → in progress; `ABANDONED`, `CANCELLED`, `FAILED`, `DECLINED`,
  `TIMEDOUT`, `VOID` → closed).
* **Geidea** (`geidea-payments`, `.agents/sources/geidea-docs.md`, `geidea-ref.md`): `configCheck` needs `GEIDEA_PUBLIC_KEY`,
  `GEIDEA_API_PASSWORD` (region fixed to KSA hosts `https://api.ksamerchant.geidea.net`, `GEIDEA_REGION=ksa` read only to refuse other values).
  Create a session with the exact signature string from the skill (amount with two decimals), 15-minute session, redirect to the HPP URL,
  return and callback URLs on our domain. Order verification and `resolveExpiredCheckout` use `GET /pgw/api/v1/direct/order/{orderId}` or
  `GET /pgw/api/v1/direct/order?MerchantReferenceId={orderNumber}` alongside the signed callback (`order.status === "Success"`,
  `order.detailedStatus === "Paid"`). Full/partial refunds use `POST /pgw/api/v2/direct/refund` (HMAC-SHA256 signature over
  `${timestamp}${publicKey}${refundAmount}${orderId}`), so `capabilities.refunds = 'api'`. Built against mocks/stubbed `fetch` and shipped `off` (no keys yet).
* **Return URL for all providers**: `/checkout/callback?order=<orderNumber>&provider=<id>&...`; `CheckoutCallbackView.vue` extracts
  the transaction id from one small table (`moyasar: id`, `tap: tap_id`, `geidea`: as documented) and calls the existing
  `verify-payment`.

#### 2.6.7 Frontend

* `CheckoutView.vue`: payment list is built from `paymentConfig` (adds STC Pay, Tabby, Tamara entries, bilingual copy); the
  maintenance message replaces the list when online payments are paused. `RedirectPaymentPanel.vue` shows "Redirecting to the
  secure payment page…" and performs a full-page redirect; Back returns to step 3 without double-creating the order (existing
  idempotent `checkoutAttemptId`).
* **Payments & Shipping panel** (`ProviderSettingsPanel.vue`, inside `AdminBusinessSettingsView.vue`): one card per provider with a
  state toggle (admin only), configured ✓/✗ and missing names, a `sandbox` / `live` badge (from the key prefix `sk_test` / `sk_live`
  or the OTO base URL), a **Method × Provider** matrix of checkboxes beside the store-level master switches, orders-still-on-provider
  and `safeToCloseAfter`, **Test connection**, priority arrows, the maintenance switch with a bilingual message, and the last 10
  audit entries. Shipping providers appear in the same panel (2.7). 0px radius, bilingual, RTL-safe.
* Admin API (`adminProviderController.ts`, all `.ts`): `GET /api/admin/providers` (status, never secrets), `PUT
  /api/admin/providers/payment/:id` (admin), `PUT /api/admin/providers/payment-methods` (manager), `PUT
  /api/admin/providers/payment-priority` (admin), `PUT /api/admin/providers/maintenance` (manager), `PUT
  /api/admin/providers/shipping` (admin), `POST /api/admin/providers/:kind/:id/test` (manager).

#### 2.6.8 Sandbox smoke scripts (owner-supplied sandbox keys)

Automated tests never touch the network (GEMINI §3). Separately, `.agents/scratch/sandbox_smoke_<provider>.ts` (gitignored, never
committed) may be run by the agent against the **sandbox** keys the owner places in `backend/.env` for this spec. This is an explicit,
narrow exception to "agents never read `.env`" (section 8b D13): the script refuses to run if any key looks live (`sk_live`, `pk_live`,
OTO production base URL), prints only pass/fail and masked tails, and never writes a secret anywhere. Each script checks: create a
payment, verify it, refund it, webhook signature check on a sample, and the † capabilities above. Findings (including the open
question from 2.1: do Moyasar payments carry `metadata.order_number`?) go into the operator manual's "Sandbox findings" section. A
provider without keys (Geidea) is skipped with "no credentials".

### 2.7 Shipping provider layer *(Rev 2, milestone 05C-3)*

Ids: `manual` (default), `mock` (tests), `oto`. The owner has one real aggregator account (OTO); the mock stands in as the second
implementation for tests.

* **Interface** (`CarrierProvider.ts`): `id` becomes `'manual' | 'mock' | 'oto'`; add `configCheck()`, `testConnection()`; extend
  `ShipmentOrderRef` with customer phone and email, the full address (short code, building, street, district, city, post code,
  lat / lng), item lines (name, quantity, weight if known), totals and `paymentStatus`; extend `CarrierShipmentStatus` with
  `'delivery_failed' | 'returned'`; add optional `cancelShipment`, `createReturnShipment` (declared here, implemented in Phase 07) and
  `parseWebhook`.
* **Registry** (`CarrierRegistry`, replaces the env-only `getCarrierProvider()`): `active()` reads
  `shippingSettings.carrierProvider` (seeded from `SHIPPING_CARRIER_PROVIDER`, default `manual`; `mock` refused in production) and
  applies the same missing-key table as 2.6.3 (activation refused, graceful fallback to `manual`). `forProvider(id)` serves existing
  shipments.
* **New shipments, return pickups and replacements always use the active carrier provider. Shipments already in flight keep being
  tracked by the provider recorded on them** (`shipping.provider`, `providerOrderId`, `providerShipmentId`, `labelUrl` on the order's
  `shipping`; legacy orders read as `manual`). So switching OTO ↔ manual never strands a parcel, and the old aggregator account stays
  open until its in-transit parcels are delivered (`provider-research-2026-11.md` §11.4). No overlap period is needed for refunds.
* **`OtoCarrierAdapter`** follows the `oto-shipping` skill: permanent `OTO_REFRESH_TOKEN` → 1-hour access token cached in memory,
  refreshed a few minutes early, on `401` refresh once and replay; `createShipment` = `createOrder` then `createShipment` (OTO picks
  the carrier), `payment_method: 'paid'` always (no cash on delivery at launch), `pickupLocationCode` from
  `OTO_PICKUP_LOCATION_CODE`; **never blindly retry `createOrder` / `createShipment` after a timeout**: query `orderDetails` first.
  Production and sandbox are chosen only by `OTO_BASE_URL`. Sandbox quotes need a real city from `availableCities`.
  **Payload field names must come from `.agents/skills/oto-shipping/references/oto-postman.json`. That file is not in the
  repository yet: the agent asks the owner for the Postman export before writing DTOs and does not guess field names** (4.0).
* **Status feed**: free-plan accounts have no webhooks, so the default is polling: `carrierSyncService.syncInFlightShipments()` every
  10 minutes (never under tests; `orderStatus` per in-flight non-manual shipment). When the owner's plan allows webhooks and
  `OTO_WEBHOOK_SECRET` is set, `POST /api/shipping/webhooks/oto` accepts `orderStatus` and `shipmentError`: log the raw body, verify the
  base64 HMAC-SHA256 (`orderId:status:timestamp`, `orderId:errorCode:timestamp`) with `timingSafeEqual`, reject stale timestamps,
  de-duplicate on `(orderId, status, timestamp)`, answer `200` fast, never move an order backwards on a late event. Without the
  secret the route answers `404`.
* **One status table** (`otoStatusMap.ts`): `pickedUp`, In Transit, `outForDelivery` → no order change; `delivered` → `shipped →
  delivered` with actor `system`; Undelivered Attempt, `returned`, Confirmed Return → `shipped → delivery_failed` (actor `system`,
  customer email and staff alert as in US5); anything unknown is logged and ignored. A `shipmentError` event raises a staff alert and
  marks the order "needs attention" (the carrier booking failed silently).
* **Admin order detail**: with OTO active and configured, "Create shipment" calls the adapter; otherwise the existing manual
  carrier + tracking form is shown with a notice. If the OTO call fails the employee can use the manual form on the same screen.
* **Missing OTO config** follows 2.6.3: activation refused `422 CARRIER_NOT_CONFIGURED`; an active OTO that loses its token falls back
  to the manual form and a staff alert.

### 2.8 Address finder *(Rev 2, milestone 05C-4)*

**Today**: short code lookup (SPL or mock), reverse geocode (SPL only), an optional map pin. **Gaps**: no street search, and a
customer who doesn't know the short code is stuck. SPL's Development plan is 100 calls a month and 1 call per 5 seconds
(`national-address-api.md` §3), which is not enough for a live store.

| Capability | `spl` | `oto` | `osm` (OpenStreetMap Nominatim, free) | `mock` |
| :--- | :--- | :--- | :--- | :--- |
| Short code → address | yes | yes (`getNationalAddressFromShortCode`, only when OTO is configured) | no | yes |
| Street / district text search | yes (`address-free-text`, `address-fixed-params`) | no | yes | yes |
| Map pin → address | yes (`address-geocode`; the docs show post code only, verify with the key) | no | yes (street, district, city; no building number) | no |

* **Chain, not a single provider**: `ADDRESS_LOOKUP_PROVIDERS=spl,oto,osm` (ordered, first useful answer wins; the old singular
  `ADDRESS_LOOKUP_PROVIDER` still works as a one-item list; `mock` is the default in development and the only one in tests). A
  provider without credentials is skipped silently via `configCheck()`. The response says which provider answered.
* **Honest limits**: OTO only expands a short code (it has no street search or reverse lookup), so it is a fallback for SPL, not a
  replacement. OSM results have no building number and no short code, so those customers still give a building number (or the
  code if they find it).
* **Quota and politeness** (`AddressQuotaService`, a monthly counter per provider in MongoDB): `ADDRESS_MONTHLY_BUDGET_SPL`
  (default 90 on the Development plan, raise it when the plan changes) and the same for `oto`; when spent, that provider is skipped
  and the chain continues. SPL: at least 5 seconds between calls. OSM: at least 1 second between calls, a descriptive `User-Agent`
  with a contact email from `NOMINATIM_CONTACT_EMAIL`, and **search only on button press or Enter, never per keystroke** (the public
  Nominatim policy forbids autocomplete). Results are cached 30 days. The existing per-IP rate limit stays.
* **New endpoint** `GET /api/address/search?q=&city=` → `{ provider, status: 'found'|'not_found'|'invalid'|'unavailable'|'disabled',
  results: NormalizedNationalAddress[] }` (max 5; `q` is 3-80 characters). `reverse` and `lookup` keep their shapes and gain the
  chain.
* **Order address** gains `verification: 'short_code' | 'search' | 'pin' | 'manual'` and `needsReview: boolean`.
* **Checkout rule** *(decision D9, relaxes "short code required" because many customers cannot recall it)*: a delivery order needs
  **one** of (a) a valid short code, (b) a search or pin result that includes building number, post code and additional number
  (the long-form national address), or (c) the customer ticks "I don't know my short address" and gives city, district, street,
  building number and a map pin. Case (c) is accepted with `needsReview = true`. Orders with `needsReview` appear in **Needs
  attention**; **Create shipment** (OTO or manual) is blocked until staff enter the short code or press "Address confirmed", because
  couriers must reject parcels without a national address (`provider-research-2026-11.md` §6).
* **Frontend** (`AddressFinder.vue`, replaces the lookup block of step 1): under "Where should we deliver?" three equal ways: (1) *I
  know my short address* (existing input and lookup), (2) *Search my street* (text box, Search button, up to 5 results, tap one to fill
  the fields and drop the pin), (3) *Pick on the map* (the existing `AddressMapPicker.vue`; a tap on the map or **Use my location**
  asks the backend to reverse-look-up and shows "Is this your address?" with Use / Edit). The manual fields are always visible and
  editable below, pre-filled by whichever way worked, plus a link to SPL's national address service for people who want to look their
  code up. Mobile first, RTL, bilingual, 0px radius. If every provider fails nothing blocks: the manual path (c) is offered. Phase
  06's `AddressModal.vue` reuses this component.

### 2.9 Operator manuals *(Rev 2, written inside each milestone)*

A new committed folder `docs/operations/`, written for a non-developer who must change production safely: numbered steps, exact
names of buttons and env variables, the expected result of each step, and how to roll back.

| File | Contents |
| :--- | :--- |
| `README.md` | Index and the golden rules: sandbox first, one change at a time, never delete an old adapter or old keys early, restart after editing `.env`, write down what you changed. |
| `integrations-env.md` | Every env variable: purpose, provider, required when, shape of sandbox vs live value (masked example), and what happens if it is missing (2.6.3). `backend/.env.example` is rewritten to match (remove PayPal and the wrong `MOYASAR_API_KEY`). |
| `payment-providers.md` | Runbooks: (A) go live with Moyasar from sandbox; (B) add a new provider in code (checklist of files, tests that must pass, docs to update); (C) switch provider X → Y with the 30-day overlap; (D) turn one method on/off; (E) maintenance pause; (F) retire or remove a provider and when that is safe; (G) rotate keys; (H) refund fails or the old gateway is closed; (I) troubleshooting table, symptom → cause → fix. Sandbox test data per provider and the "Sandbox findings" from 2.6.8. |
| `shipping-providers.md` | Same shape for OTO / manual: create the pickup location, get the token, sandbox, plan limits (polling vs webhook), switch aggregators, in-transit parcels rule, what to do when OTO is down. |
| `address-lookup.md` | The chain, quotas, what to do when the SPL monthly budget is spent, the `needsReview` staff routine. |

**Standing rule from now on** (added to `GEMINI.md` §5 and to `implement-phase` step 6, both mirrors): a phase that adds or changes
anything an operator touches (env variable, admin switch, provider, webhook, background job, manual procedure) updates or adds the
matching manual in `docs/operations/` **in the same diff**. A manual is written after verification, from what exists, and each
step is checked against the code by the agent before it is handed back. Phase 06 and Phase 07 list their own manuals.

---

## 3. Exact File Manifest

### A. Create
| Path | Purpose |
| :--- | :--- |
| `backend/src/services/order/paymentReconciliationService.ts` | `reconcileExpiredCheckouts()`: the R1 sweep (2.1). |
| `backend/src/services/order/refundService.ts` | `refundOrderPayment()`: ledger, re-check, credit note, alerts (2.2). |
| `backend/src/services/email/staffAlerts.ts` | `notifyStaff(kind, order, detail)` via `EmailService` to `businessInfo.staffAlertEmail`. |
| `backend/tests/order_safety.test.ts` | All section 5 test cases (harness `backend/tests/setup.ts`, mock adapters only). |

### B. Modify
| Path | Change |
| :--- | :--- |
| `backend/src/types/payment.ts` | `ExpiredCheckoutResult`, `resolveExpiredCheckout`, `refundedHalalas` on verification results, `partially_refunded` status. |
| `backend/src/services/payment/MoyasarAdapter.ts` | `resolveExpiredCheckout` (List Payments by metadata, cancel / fetch intent); read `refunded` into `refundedHalalas`. |
| `backend/src/services/payment/MockPaymentAdapter.ts` | Same method + refunded totals from its records; test hooks for each state. |
| `backend/src/services/payment/StorePickupPayAdapter.ts` | `resolveExpiredCheckout` → `closed`; refunded totals. |
| `backend/src/services/payment/PaymentProvider.ts` | `verificationResult()` helper carries `refundedHalalas`. |
| `backend/src/types/order.ts` | `delivery_failed`, `payment_unconfirmed`, refund ledger, `creditNotes[]`, admin DTO fields (`needsAttention`, refunds). |
| `backend/src/models/order.model.ts` | Enums + new payment fields + `creditNotes[]` (legacy `creditNote` read fallback). |
| `backend/src/services/order/orderStatusService.ts` | New transitions; `applyVerification` + `expectedPaymentFor` moved here; `cancelOrder` uses `refundOrderPayment` and the `restock` flag; delivery-failed side effects. |
| `backend/src/services/order/stockReservationService.ts` | `releaseExpiredReservations` becomes `cancelExpiredOrder(orderId, reason)` used by the sweep. |
| `backend/src/controllers/orderController.ts` | Import moved functions; invoice view returns `creditNotes[]`; customer view shows refunds and `delivery_failed`. |
| `backend/src/controllers/paymentWebhookController.ts` | Import path; `payment_refunded` updates the ledger. |
| `backend/src/controllers/adminOrderController.ts` | `refundOrder` handler; `cancelOrder` accepts `restock`; list filter `needsAttention`. |
| `backend/src/routes/adminOrderRoutes.ts` | `POST /:orderNumber/refund` (`requireManager`). |
| `backend/src/services/email/templates.ts` | "Need help?" block on all order emails; `deliveryFailedEmail`, `refundIssuedEmail`, `staffAlertEmail`. |
| `backend/models/storefront_settings.model.js` | `businessInfo.supportContact`, `businessInfo.staffAlertEmail`. |
| `backend/controllers/storefrontController.js` | Save the new fields (manager); public read exposes `supportContact` only. |
| `backend/index.js` | Sweep → `reconcileExpiredCheckouts()`; production startup guard. |
| `backend/tests/order.test.ts`, `backend/tests/payment.test.ts` | Follow the moved functions; adapter contract suite covers `resolveExpiredCheckout` and `refundedHalalas`. |
| `frontend/src/types/order.ts` | Mirror the backend types. |
| `frontend/src/views/admin/AdminOrderDetailView.vue` | Delivery failed / Reship / Cancel-and-refund (restock tick) buttons, Refund panel (amount + reason), refund ledger, "Refund failed" banner + Retry, "Needs review" banner. |
| `frontend/src/views/admin/AdminOrdersView.vue` | `delivery_failed` tab, Needs attention filter. |
| `frontend/src/views/admin/AdminBusinessSettingsView.vue` | Support contact + staff alert email fields, warning while empty. |
| `frontend/src/stores/catalogStore.ts` | Expose `supportContact` from the storefront settings it already loads. |
| `frontend/src/components/SiteFooter.vue`, `frontend/src/components/AnnouncementBar.vue` | Use real contact details; hide empty ones. |
| `frontend/src/views/OrderSuccessView.vue`, `frontend/src/views/OrderFailedView.vue`, `frontend/src/views/OrderDetailView.vue` | "Need help?" box; `delivery_failed` step; refunds list. |
| `frontend/src/views/InvoiceView.vue` | List every credit note. |
| `frontend/src/locales/translations.ts` | Remove placeholder phone/email/WhatsApp; new labels (ar + en). |
| `GEMINI.md` | §2.1: interface gains `resolveExpiredCheckout`; refunds go through `refundOrderPayment`; §6.3: production startup guard and the staff alert inbox. Mirror note in `CLAUDE.md` not needed (it imports GEMINI.md). |

### A2. Create *(Rev 2)*
| Path | Purpose |
| :--- | :--- |
| `backend/src/services/payment/providerCatalog.ts` | Static provider list: ids, display names, capabilities, env variable names, default priority. |
| `backend/src/services/payment/PaymentAvailabilityService.ts` | The four gates (2.6.3), orders-still-on-provider counter, startup log line, production guard helper. |
| `backend/src/services/payment/TapAdapter.ts`, `GeideaAdapter.ts` | Hosted-redirect adapters (2.6.6); same contract as every other adapter. |
| `backend/src/models/providerAudit.model.ts` | `ProviderAuditEntry` (who, when, kind, id, before, after). |
| `backend/src/controllers/adminProviderController.ts`, `backend/src/routes/adminProviderRoutes.ts` | Admin provider API (2.6.7) with role guards. |
| `backend/src/services/shipping/OtoCarrierAdapter.ts`, `otoStatusMap.ts` | OTO adapter and the single status table (2.7). |
| `backend/src/services/shipping/carrierSyncService.ts` | 10-minute polling of in-flight non-manual shipments. |
| `backend/src/controllers/shippingWebhookController.ts`, `backend/src/routes/shippingWebhookRoutes.ts` | OTO webhook (only when `OTO_WEBHOOK_SECRET` is set). |
| `backend/src/services/address/OtoAddressAdapter.ts`, `NominatimAddressAdapter.ts` | Fallback address adapters (2.8). |
| `backend/src/services/address/AddressQuotaService.ts`, `backend/src/models/addressQuota.model.ts` | Monthly budget per address provider. |
| `backend/tests/providers.test.ts`, `backend/tests/shipping_providers.test.ts`, `backend/tests/address_finder.test.ts` | Section 5 cases 16-41 (harness `setup.ts`, mocks and stubbed `fetch` only). |
| `frontend/src/components/checkout/AddressFinder.vue`, `RedirectPaymentPanel.vue` | Three-way address entry; hosted-page redirect panel. |
| `frontend/src/components/admin/ProviderSettingsPanel.vue`, `frontend/src/types/providers.ts` | Payments & Shipping panel and its DTO types. |
| `docs/operations/README.md`, `integrations-env.md`, `payment-providers.md`, `shipping-providers.md`, `address-lookup.md` | Operator manuals (2.9). |
| `.agents/scratch/sandbox_smoke_moyasar.ts`, `_tap.ts`, `_oto.ts` (and `_spl.ts` if a key exists) | Sandbox smoke scripts (2.6.8). Gitignored scratch, not part of the diff. |

### B2. Modify *(Rev 2)*
| Path | Change |
| :--- | :--- |
| `backend/src/types/payment.ts` | Provider and method unions, capabilities, `ProviderConfigCheck`, webhook event, `RedirectClientConfig` (2.6.2). |
| `backend/src/services/payment/PaymentService.ts` | Registry by id; `forMethod` delegates to `PaymentAvailabilityService`; `forProvider` unchanged for existing orders; no env-only routing. |
| `backend/src/services/payment/MoyasarAdapter.ts`, `MockPaymentAdapter.ts`, `StorePickupPayAdapter.ts` | `capabilities`, `configCheck`, `testConnection`, `parseWebhook`; Moyasar `stcpay`; mock simulates all methods. |
| `backend/src/controllers/orderController.ts` | `getPaymentConfig` and `createOrder` use availability; new methods and errors (`PAYMENT_PROVIDER_UNAVAILABLE`); address verification rule (2.8). |
| `backend/src/controllers/paymentWebhookController.ts`, `backend/src/routes/paymentRoutes.ts` | `POST /webhooks/:provider` (the old `/webhooks/moyasar` path keeps working). |
| `backend/src/models/order.model.ts`, `backend/src/types/order.ts` | Provider and method enums; `address.verification`, `address.needsReview`; `shipping.provider`, `providerOrderId`, `providerShipmentId`. |
| `backend/models/storefront_settings.model.js`, `backend/controllers/storefrontController.js` | `paymentSettings` additions (2.6.3), `shippingSettings.carrierProvider`; public read exposes only the maintenance message and resolved methods. |
| `backend/src/services/shipping/CarrierProvider.ts`, `ManualCarrierAdapter.ts`, `MockCarrierAdapter.ts` | Interface additions and `CarrierRegistry` (2.7). |
| `backend/src/controllers/adminOrderController.ts`, `backend/src/routes/adminOrderRoutes.ts`, `backend/src/services/order/orderStatusService.ts` | Create shipment through the active carrier; "Address confirmed"; system transitions from the carrier feed; Needs attention includes `needsReview` and carrier errors. |
| `backend/src/services/address/AddressLookupService.ts`, `SplNationalAddressAdapter.ts`, `MockAddressLookupAdapter.ts`, `backend/src/controllers/addressController.ts`, `backend/src/routes/addressRoutes.ts`, `backend/src/models/addressLookupCache.model.ts` | Provider chain, `search`, quota, cache key for search / reverse. |
| `backend/index.js` | Mount new routes; carrier sync interval (never under tests); start-up provider log; generalised production guard. |
| `backend/.env.example` | Rewrite to the current variable set (2.9). |
| `backend/tests/payment.test.ts` | The shared contract suite runs for `moyasar`, `tap`, `geidea` and `mock`. |
| `frontend/src/views/CheckoutView.vue`, `frontend/src/stores/checkoutStore.ts`, `frontend/src/views/CheckoutCallbackView.vue`, `frontend/src/components/checkout/AddressMapPicker.vue` | New methods, redirect panel, maintenance message, callback id table, `AddressFinder` (map picker asks for a reverse lookup on tap). |
| `frontend/src/views/admin/AdminBusinessSettingsView.vue`, `AdminOrderDetailView.vue` | Mount the provider panel; Create shipment through the active carrier with manual fallback; manual refund form; address review banner. |
| `frontend/src/types/order.ts`, `frontend/src/locales/translations.ts` | Types and ar + en labels. |
| `GEMINI.md` | §2.1 interface and provider list; §2.2 carriers; §2.9 address chain; §5 operator-manual rule; §6.3 env table. |
| `.agents/skills/implement-phase/SKILL.md` and `.claude/skills/implement-phase/SKILL.md` | Step 6 gains "update `docs/operations/`". |
| `.claude/skills/moyasar-payments/`, `tap-payments/`, `geidea-payments/`, `oto-shipping/` | **Mirror** the four provider skills (currently only in `.agents/skills/`) as `CLAUDE.md` requires. |

### C. Delete
None.

---

## 4. Implementation Sequence

**Milestone 05C-1: backend + tests** (save point: gate green, commit `fix(phase-05c): …` when asked)
1. Types and model fields (payment, order, storefront settings).
2. Adapters: `resolveExpiredCheckout` + `refundedHalalas` (mock first, then Moyasar with stubbed `fetch` in tests).
3. Move `applyVerification` / `expectedPaymentFor` into `orderStatusService`; existing tests stay green.
4. `refundService` + `cancelOrder` rewired; credit notes array.
5. `delivery_failed` transitions + emails + staff alerts.
6. `paymentReconciliationService` + sweep switch + startup guard.
7. Admin refund route; storefront settings fields; `order_safety.test.ts`.

**Milestone 05C-2: frontend + admin** (save point: gate green + human acceptance)
8. Types, catalog store, footer, announcement bar, order pages, invoice page.
9. Admin order detail, orders list, Business Settings.
10. Living docs (section 7). *(Rev 2: if Rev 2 is approved, write them once, after 05C-4.)*

**4.0 Before 05C-3 starts (owner prerequisites, Rev 2).** The agent confirms these first and stops to ask if any is missing:
1. Sandbox values in `backend/.env` (the owner places them; the agent never invents or copies them): `MOYASAR_*`, `TAP_*`, `OTO_*`
   (`OTO_BASE_URL` = the staging URL, `OTO_REFRESH_TOKEN`, `OTO_PICKUP_LOCATION_CODE`), `SPL_NATIONAL_ADDRESS_API_KEY` if it exists.
   No Geidea values are needed.
2. The OTO Postman export saved as `.agents/skills/oto-shipping/references/oto-postman.json` (2.7). Without it the OTO adapter
   cannot be written without guessing.
3. The owner's answers to section 8b D8 and D9.

**Milestone 05C-3: provider layer** (save point: gate green, sandbox smoke results recorded)
11. Types, `providerCatalog.ts`, `paymentSettings` / `shippingSettings` model fields, order model enums.
12. `PaymentAvailabilityService`; refit `MoyasarAdapter`, `MockPaymentAdapter`, `StorePickupPayAdapter` (`capabilities`, `configCheck`,
    `testConnection`, `parseWebhook`); contract suite extended; `PaymentService` registry; `getPaymentConfig` / `createOrder` rewired.
13. `TapAdapter`, then `GeideaAdapter`, each passing the contract suite with stubbed `fetch`; webhook route `/webhooks/:provider`.
14. Manual-refund mode in `refundService` (2.2 item 7) if 05C-1 did not already include it.
15. Carrier interface + `CarrierRegistry`, `OtoCarrierAdapter`, `otoStatusMap`, `carrierSyncService`, webhook route, admin create-shipment.
16. Admin provider API + audit entries; production guard and start-up log; `.env.example`.
17. Frontend: checkout methods, `RedirectPaymentPanel`, callback id table, `ProviderSettingsPanel`, admin order detail changes.
18. Sandbox smoke scripts (2.6.8); fix what they reveal; record findings.
19. Operator manuals: `README.md`, `integrations-env.md`, `payment-providers.md`, `shipping-providers.md`.

**Milestone 05C-4: address finder** (save point: gate green + human acceptance)
20. Address chain, `AddressQuotaService`, `OtoAddressAdapter`, `NominatimAddressAdapter`, SPL `search`, `GET /api/address/search`.
21. Order address `verification` / `needsReview`, checkout rule (2.8), shipment block and "Address confirmed".
22. `AddressFinder.vue`, map picker reverse lookup, checkout step 1 integration.
23. Operator manual `address-lookup.md`; then the living docs (section 7).

---

## 5. Verification Plan

### Automated gate (GEMINI.md §4)
```powershell
npm run typecheck --prefix frontend
npm run typecheck --prefix backend
npm run lint --prefix frontend
npm run format --prefix frontend
npm test --prefix backend
npm test --prefix frontend
```
`vue-tsc` does not run with TypeScript 7 in this repo (known from Phase 05). Report it as such, never as passing.

### Required test cases (`order_safety.test.ts`, mocks only)
1. Sweep, provider says `paid` → order confirmed once (invoice number, email queued), not cancelled.
2. Sweep, `in_progress` → hold extended 15 min, `reconcileAttempts` incremented; after 2 h → `cancelled`, `payment_unconfirmed`, `needsReview`, stock released, staff alert queued.
3. Sweep, `closed` → `cancelled`, `payment_timeout`, stock released (today's behaviour kept).
4. Sweep, `error` → order untouched.
5. Sweep and callback racing on the same order → one confirmation only.
6. Moyasar adapter with stubbed `fetch`: list-by-metadata hit; intent cancel `200`; `400` + fetched `fulfilled` → `in_progress`; `400` + expired `created` → `closed`; 5xx → `error`.
7. Refund fails → order unchanged, `refundError` stored, staff alert queued, `502`.
8. Retry after a refund that actually succeeded at the provider → ledger updated from the re-check, `refundPayment` **not** called again.
9. Partial refunds: 120.00 then the rest → `partially_refunded` then `refunded`; a third refund is rejected; two credit notes.
10. Refund above the remaining amount → `422`; employee calling refund → `403`.
11. `shipped → delivery_failed` (employee) → customer + staff emails; `→ shipped` requires tracking; `→ cancelled` (manager) refunds the remaining amount; stock released only with `restock: true`.
12. `payment_refunded` webhook for a dashboard refund → ledger entry `reference: 'dashboard'`.
13. Public storefront settings expose `supportContact`, never `staffAlertEmail`; every order email contains the "Need help?" block when contacts are set and omits empty items.
14. Startup guard: production + moyasar + missing secret → throws; development → warns only.
15. Pay-at-store refund → recorded, no provider call, credit note issued.

**Rev 2 cases** (`providers.test.ts`, `shipping_providers.test.ts`, `address_finder.test.ts`; mocks and stubbed `fetch` only)

Payment providers
16. Gates are table-driven: failing any one of code / environment / admin / priority alone hides the method.
17. Two providers offer `card`: the first in priority wins; switching it off hands over to the second; Tabby is served by Tap while
    cards stay on Moyasar.
18. Switching a provider on without keys → `422 PROVIDER_NOT_CONFIGURED` with names only; no secret value appears in any response or log.
19. Active provider loses its keys → its methods leave `payment-config`, the app keeps running, one staff alert per hour,
    `createPayment` → `503 PAYMENT_PROVIDER_UNAVAILABLE`, no stock left reserved.
20. **Switch scenario**: order paid on Moyasar, active provider switched to Tap → refund of that order calls the Moyasar adapter only, a
    new order uses Tap, and the `off` Moyasar still verifies and accepts its webhook.
21. Orders-still-on-provider counter and `safeToCloseAfter` (with `gatewayOverlapDays`) for paid, delivered and old orders.
22. Maintenance on → online methods hidden, `createOrder` → `PAYMENT_METHOD_DISABLED`, pay at the store unaffected, existing pending orders still verify.
23. Method toggled off → hidden at checkout and rejected by `createOrder`; existing orders unaffected.
24. Roles: provider state and priority → admin only (manager `403`); method toggles and maintenance → manager; every change writes an audit entry.
25. Production guard: production + env default `mock` or an unconfigured provider → throws; an admin-activated provider with missing keys → still starts.
26. The adapter contract suite passes for `moyasar`, `tap`, `geidea`, `mock`: create, verify (paid, failed, mismatch, not found), refund
    (full, partial, failure), `resolveExpiredCheckout` (four states), `configCheck`, `parseWebhook` (valid and invalid signature), amount conversion.
27. Tap: `src_all` is never sent; `source.id` matches the chosen method; `reference.idempotent` on charge and refund; webhook `hashstring` check.
28. Geidea: exact signature strings for session creation and refund (`POST /pgw/api/v2/direct/refund`); retrieve order via
    `GET /pgw/api/v1/direct/order` (`verifyPayment`, `resolveExpiredCheckout`). Built against stubbed `fetch` and shipped `off`.
29. Manual refund: ledger entry `manual:<method>:<reference>`, no provider call, credit note, manager only, offered after a permanent gateway failure.

Shipping providers
30. OTO token: one `refreshToken` for many calls; `401` → refresh once → replay; refresh failure surfaces without looping.
31. `createShipment`: `createOrder` then `createShipment`; a timeout on either checks `orderDetails` before any retry; never a duplicate shipment.
32. Status table is table-driven: `delivered` → order delivered by `system`; undelivered / returned → `delivery_failed`; a late or repeated event never regresses an order.
33. Webhook: valid HMAC accepted; wrong HMAC or stale timestamp rejected; duplicate ignored; no `OTO_WEBHOOK_SECRET` → `404`.
34. Missing OTO config: activation `422 CARRIER_NOT_CONFIGURED`; create-shipment via OTO refused with the manual fallback message.
35. Switching the active carrier does not change how an in-flight shipment is synced (provider recorded on the order).

Address finder
36. Chain order; providers without keys skipped; the answering `provider` is reported.
37. Quota: budget spent → SPL skipped silently and the next provider answers; the counter resets next month.
38. Search: `q` length validation, cache hit avoids a provider call, OSM sends the `User-Agent` and keeps 1 s spacing (fake timers), max 5 results.
39. OTO short-code adapter maps the response; unconfigured OTO is skipped.
40. Checkout rule: short code OK; long-form result OK; "I don't know my code" + pin → order created with `needsReview`; none of these → `422`;
    shipment creation blocked for `needsReview` until "Address confirmed" or a short code is entered.
41. Every provider failing → `unavailable`, and checkout still completes through the manual path.

### Human acceptance (about 60 seconds per item, dev)
1. Business Settings: fill phone, WhatsApp, email, hours, staff alert email → footer, announcement bar and an order email show them; clear WhatsApp → the WhatsApp icon disappears.
2. Mock card order, close the tab at the mock panel after **Approve**, wait up to 5 minutes for the sweep → order is `confirmed`, not cancelled.
3. Admin: ship an order → **Delivery failed** → customer email arrives → **Reship** with a new tracking number.
4. Admin: delivered order → **Refund** SAR 50 → `partially_refunded`, credit note on the invoice page.
5. **Moyasar sandbox** (once test keys are in `backend/.env`): pay with a test card, close the tab before the callback, webhook URL not registered → within the next sweep the order becomes `confirmed`. Record whether List Payments returned the payment by metadata (2.1 sandbox check).
6. **Payments & Shipping panel** *(Rev 2)*: with your sandbox `.env`, the four payment providers and the carriers show the right
   configured ✓/✗; Geidea shows "Not configured". Turn Tabby off → gone from checkout on reload; turn it on again.
7. **Sandbox checkout per active provider** *(Rev 2)*: Moyasar form with a test card; switch to Tap → redirect to Tap's page, pay with a
   test card, land on the success page. Refund the Moyasar order from the admin → it still works through Moyasar.
8. **Missing key** *(Rev 2)*: remove one key from `.env`, restart → the server boots, the panel shows the missing name in red, checkout skips
   that provider. Put the key back.
9. **OTO** *(Rev 2)*: with OTO active, press Create shipment on a confirmed order → tracking number and label link appear; with the OTO token
   removed, the manual form appears with a notice.
10. **Address** *(Rev 2)*: in checkout type only a street, press Search, pick a result, place the order. Then try with no code and a pin
    only → the order is accepted and shows in Needs attention.

---

## 6. Negative Constraints (Strict Guardrails)
* No return/warranty intake, no contact form (Phase 06), no admin returns inbox (Phase 07), no OTO return pickups, no live OTO rate quotes,
  no cash on delivery. *(Rev 2: the OTO adapter and webhook are now in scope, 2.7.)*
* No new npm packages.
* Never cancel an expired card order without asking the provider first, except after the 2-hour cap.
* Never refund without the re-check (2.2 step 2). Never let refunds exceed the paid total.
* Never restock automatically on `delivery_failed`; only with the manager's explicit tick.
* Never hard-code phone numbers, emails or WhatsApp links in code or translations.
* Never expose `staffAlertEmail` (or any secret) in a public endpoint.
* Tests never call Moyasar or any network; they use `MockPaymentAdapter` and stubbed `fetch`.
* Keep: VAT-inclusive pricing, immutable order snapshots, 4-tier roles, 0px radius, bilingual `{ar, en}`, grounded terminology, `.ts` for all new backend code.
* *(Rev 2)* Never delete or rename a provider id or its adapter: ids are stored on orders.
* *(Rev 2)* Tap and Geidea are hosted-page redirects only. Card numbers never touch our server or our pages.
* *(Rev 2)* Never log, return, store or put in an audit entry any secret. `configCheck` returns variable **names** only.
* *(Rev 2)* Never offer a method through a provider unless its capability is proven in the docs or the sandbox (declare `false` otherwise).
* *(Rev 2)* `mock` never appears in production availability. Provider and carrier gating lives only in `PaymentAvailabilityService` and
  `CarrierRegistry`; checkout and controllers never read provider env variables.
* *(Rev 2)* Never send `src_all` to Tap. Never run OSM search per keystroke. The SPL key never reaches the browser.
* *(Rev 2)* Warranty money never goes through a gateway. Claims never change `order.status`.
* *(Rev 2)* Sandbox smoke scripts run only against sandbox keys and never write a secret anywhere; automated tests never touch the network.
* *(Rev 2)* No milestone is "done" without its operator manual, and a manual step the agent has not checked against the code is not allowed in it.
* *(Rev 2)* No new npm packages (Leaflet is already installed; OSM and OTO are plain `fetch`).

---

## 7. Living Documentation Updates (Post-Verification)
* `.agents/sources/codebase-map.md`: new files as `CREATED - PHASE 05C`, modified files as `REFACTORED - PHASE 05C`.
* `roadmap.md`: add Phase 05C (safety fixes) between 05 and 06, with status.
* `GEMINI.md` §6.1: baseline test count after this phase; §6.3 as in the manifest.
* `.agents/sources/navigation-graph.md`: `delivery_failed` on the tracking stepper; admin Refund / Delivery failed actions.
* Miro board "paypal api explination": turn the fixed red boxes (B sweep, C refund failure, D delivery failed, G contact) into normal boxes.
* *(Rev 2)* `docs/operations/*` as listed in 2.9 (the manuals are living documentation, committed with the code).
* *(Rev 2)* `backend/.env.example` rewritten; `GEMINI.md` §2.1, §2.2, §2.9, §5, §6.3 updated (baseline test count after this phase too).
* *(Rev 2)* `.agents/sources/codebase-map.md`: provider, shipping, address and docs files as `CREATED - PHASE 05C`; `roadmap.md` Phase 05C line mentions
  the provider layer; `.agents/sources/provider-research-2026-11.md` §11 gets a pointer to `docs/operations/payment-providers.md`.
* *(Rev 2)* Mirror the four provider skills and the `implement-phase` change into `.claude/skills/` (section 3, B2).

---

## 8. Decisions (confirmed 2026-11-28: all defaults accepted)

| # | Decision | Agreed |
| :--- | :--- | :--- |
| 1 | Hold extension while a payment is in progress | +15 min per sweep, give up at **2 h** after order creation (then cancel + review + alert). |
| 2 | Who marks "Delivery failed" / "Reship" | Employee and up. Refunds and cancel-and-refund: manager and up. |
| 3 | Restock after a failed delivery | Only when a manager ticks "parcel is back" (default off). |
| 4 | Production without webhook secret | Refuse to start (fail fast). |
| 5 | Real contact details | Entered by a manager in Business Settings (phone, WhatsApp, email, hours, staff alert email). The owner provides the values; none go in code. |
| 6 | Spec name and order | Phase **05C**, done before Phase 06. |

---

## 8b. Decisions for Rev 2 (DRAFT: the owner approves or changes each before 05C-3 starts)

| # | Decision | Proposed default |
| :--- | :--- | :--- |
| D7 | Who may change providers | Provider on/off and priority: **admin** only. Method toggles, maintenance pause, test connection: manager and up. All audited. |
| D8 | Return window and old-gateway overlap | Return window defaults to **15 days** from delivery (`returnWindowDays` setting, covering Saudi MOC's 14-day minimum). Old gateway stays open **30 days** after the switch (`gatewayOverlapDays` setting). |
| D9 | Address rule | Delivery needs a short code, **or** a long-form national address from search / pin, **or** "I don't know my code" + city, district, street, building number and pin, accepted with `needsReview` and a staff check before shipping (2.8). |
| D10 | How Tap and Geidea take payment | Hosted page by full-page redirect (no embedded card form, no SDK). |
| D11 | Free address fallback | OpenStreetMap Nominatim, search on button press only, cached, 1 request per second, contact email in the `User-Agent`. |
| D12 | OTO status feed | Polling every 10 minutes by default (free plan); webhook only when the plan allows it and `OTO_WEBHOOK_SECRET` is set. |
| D13 | Sandbox keys and `.env` | Narrow exception: the agent may run `.agents/scratch/sandbox_smoke_*.ts` against **sandbox** keys the owner places in `backend/.env`. Never live keys, never printed. |
| D14 | Geidea | Built, tested with mocks, shipped `off`; switched on later with keys, no code change. |
| D15 | Default payment priority | `moyasar, tap, geidea, mock`. |
