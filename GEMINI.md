# Repository Constitution: Karizma Middle East (GEMINI.md)

## 1. Toolchain & Tech Stack
* **Frontend**: Vue 3 (Composition API `<script setup>`), Vite, Pinia state management, Vue Router 4.
* **Backend**: Node.js, Express.js (ES Modules), Mongoose ODM.
* **Database**: MongoDB Atlas in development; easily portable to a self-hosted MongoDB instance (Oracle Cloud / AWS) via `.env` connection string.
* **Language Strategy**: Gradual TypeScript Migration.
  - `tsconfig.json` maintains `"allowJs": true`. Existing working JavaScript files remain valid.
  - All new modules, API contracts, payment payloads, and store interfaces MUST be strictly typed in TypeScript (`.ts`). Specifically, **all new backend modules** (controllers, models, routes, services, middlewares, types) MUST be created as `.ts` files inside `backend/src/`—never create new `.js` files in legacy folders (`backend/controllers/`, `backend/models/`, `backend/routes/`).
  - Strict type checking enabled (`strict: true`). Zero `any`, `@ts-ignore`, or lint disables allowed.
* **Styling**: **Native Scoped CSS (`<style scoped>`) + Global CSS Variables (`src/assets/main.css`)**.
  - **Zero Tailwind CSS**: Tailwind is strictly omitted. Styling is component-scoped, modular, and semantic.
  - Global rule: **Strict 90-degree geometric edges (`border-radius: 0px`)**. Rounded corners, pills, and squircles are strictly prohibited across all surfaces, cards, buttons, modals, and inputs.

---

## 2. Invariant Architectural Patterns

### 2.1 Pluggable Payment Provider (Adapter Pattern)
All payment operations must interact exclusively with a unified `PaymentService` using the `PaymentProvider` interface (`backend/src/types/payment.ts`):
```typescript
interface PaymentProvider {
  readonly id: 'moyasar' | 'mock' | 'store_counter';
  createPayment(input: CreatePaymentDto): Promise<PaymentInitResult>;
  verifyPayment(transactionId: string, expected: ExpectedPayment): Promise<PaymentVerificationResult>;
  refundPayment(transactionId: string, amountHalalas?: number): Promise<PaymentRefundResult>;
}
```
* **Method routing**: `PaymentService.forMethod(method)` — `card`/`applepay` → the adapter named by `CARD_PAYMENT_PROVIDER` (`moyasar` | `mock`); `pay_at_store` → `StorePickupPayAdapter`. Existing orders always use `PaymentService.forProvider(order.payment.provider)`, so refunds keep working after a provider switch. Managers toggle methods in Business Settings (`paymentSettings`).
* `MoyasarAdapter`: Saudi rails (Mada, Visa/Mastercard, Apple Pay) via **payment intents**: the backend locks amount (halalas) and description with the secret key; the browser fulfills the intent with the publishable key; the backend re-fetches the payment and checks status, amount, currency and order link before confirming. Webhook + idempotent confirmation.
* `MockPaymentAdapter`: in-memory approve/decline simulator for development and tests; never selectable when `NODE_ENV=production`.
* `StorePickupPayAdapter`: pay at the store on collection; staff mark it paid.
* **PayPal is removed** (Phase 05). Adding Tap / HyperPay / Tabby / Tamara = one adapter + one frontend payment component + passing the shared contract tests (`backend/tests/payment.test.ts`), with no order/cart/checkout changes.

### 2.2 Pluggable Shipping Provider
* Shipping fees are decided exclusively by `ShippingService.calculateFee` (`backend/src/services/shipping/`):
  - Rule-based KSA shipping (store pickup free; free express delivery above the configurable SAR threshold; flat fee otherwise).
  - The fee is entered **VAT-inclusive** like product prices, so VAT is extracted from items + shipping by the one shared totals function used by cart, checkout quote and orders.
  - City selection (Riyadh, Jeddah, Dammam, Mecca, Medina, Khobar, etc.).
* Couriers plug in through `CarrierProvider` (`createShipment`, `getTrackingUrl`, `getStatus`), chosen by `SHIPPING_CARRIER_PROVIDER`: `ManualCarrierAdapter` (default — staff type carrier + tracking number) and `MockCarrierAdapter` (tests). A real SMSA / OTO / Torod integration is one more adapter.

### 2.3 Bilingual Data Modeling (i18n / l10n)
* **Static UI Text**: Default Arabic with complete RTL layout; toggleable to English (LTR). Code symbols, component names, and static translation keys are strictly in English.
* **Dynamic Database Content**: Product names, descriptions, category labels, and brand descriptions MUST be stored with bilingual objects:
  ```typescript
  interface BilingualText {
    ar: string; // Mandatory Arabic
    en: string; // Mandatory English
  }
  ```

### 2.4 Dynamic Storefront Architecture (No Complex Drag-and-Drop CMS)
* The Homepage hero slides, promotional banners, and featured categories are **dynamic from Day 1**, read directly from MongoDB (`storefront_settings` collection).
* Admin management is a straightforward REST endpoint (`PUT /api/settings/storefront`) with simple image URLs and bilingual headings—never an over-engineered drag-and-drop page builder.

### 2.5 Guest Checkout Invariant
* Customers can configure fixtures, add to cart, enter their Saudi National Address (SPL), and complete payment via Mada/Apple Pay **without creating an account**. Account creation and password setup are strictly optional post-purchase.

### 2.6 Future-Proof ERPNext Contracts
* Expose clean REST endpoints and webhook listeners for inventory sync and order push.
* Business logic in order controllers must be decoupled so ERPNext synchronization hooks can be wired with zero backend restructuring.

### 2.7 Grounded Retail Store Invariant (The Abyat / Dayzer Standard)
* **Governing Rules**: Strictly enforced by [grounded-terminology.md](file:///d:/Files/code/final_projects/app_and_web_developement/e-commerce_web_application/.agents/rules/grounded-terminology.md) and [no-contracting-or-projects.md](file:///d:/Files/code/final_projects/app_and_web_developement/e-commerce_web_application/.agents/rules/no-contracting-or-projects.md).
* **Pure E-Commerce Store**: Karizma is strictly an e-commerce retail store selling lighting fixtures to everyday people (homeowners, apartment renovators, electricians, retail buyers). It has NOTHING to do with contracting or engineering projects. Never use terms like 'project', 'project cart', 'project schedule', 'BOQ', or 'contracting' in code, UI, or specs.
* **Prohibited Pretentious Words**: Artificial luxury and bloated corporate fluff generated by Stitch AI mockups are strictly prohibited (e.g. zero use of 'architectural', 'engineering', 'showroom', 'luxury', 'exclusive club', 'villa owner', 'luminaires'). Call a store a "store" or "branch" (متجر / فرع)—never a "showroom" like we are selling to millionaires.
* **Grounded Everyday Terms**: Use direct, everyday practical language (e.g. 'lighting', 'fixtures', 'store', 'branch', 'cart', 'wishlist', 'customer', 'employee', 'manager').
* **Roles (4-tier RBAC, implemented in Phase 02)**: Strictly `customer`, `employee`, `manager`, and `admin`. Never introduce inflated or corporate role titles (e.g. no 'lighting_engineer' or 'dispatch_manager').

### 2.8 Pluggable Email Provider
* Transactional email goes exclusively through `EmailService` (`backend/src/services/email/`), routed by `EMAIL_PROVIDER`: `SmtpEmailAdapter` (nodemailer; Gmail `smtp.gmail.com:465` with an app password) or `MockEmailAdapter` (in-memory outbox; always used in tests).
* Emails are queued **after** the database update succeeds; failures are logged and never fail the request. Templates are bilingual (Arabic first, then English) and transactional only (Gmail ≈ 500/day). Marketing email needs a domain and a newsletter service (Phase 07).

### 2.9 Pluggable National Address Lookup
* Saudi National Address lookups go exclusively through `AddressLookupService` (`backend/src/services/address/`), routed by `ADDRESS_LOOKUP_PROVIDER`: `SplNationalAddressAdapter` (SPL API, backend-only key) or `MockAddressLookupAdapter` (default; always used in tests).
* Rules from `.agents/sources/national-address-api.md` §8: `encode=utf8`, longitude-first `ObjLatLng`, 4-second timeout, MongoDB cache by short code, rate-limited `/api/address/*`, and **never block checkout** — any failure falls back to manual entry. The national short address is required for delivery orders.

---

## 3. Strict Testing & Data Isolation Invariant

> [!CAUTION]
> **ZERO DATA CONTAMINATION RULE:**  
> Test suites MUST NEVER touch, modify, or pollute the local development database or the cloud MongoDB Atlas database.

* Automated tests must execute against an **isolated in-memory MongoDB server** (`mongodb-memory-server`) or a dedicated isolated test database (`ecommerce_test_db`).
* Every test suite must seed its own test fixtures and **completely tear down / reset** its data upon completion.
* Tests must run deterministically and be capable of executing offline without external network or API dependencies.
* **Permanent Test Harness Reuse Invariant**: The backend test harness is permanently established in `backend/tests/setup.ts`. All future agents working on subsequent phases MUST import/utilize `backend/tests/setup.ts` and author their phase-specific tests under `backend/tests/<phase_name>.test.ts`. Agents MUST NEVER create duplicate test runners, bypass `vitest`, or spin up alternative database connections.

---

## 4. Autonomous Verification Gate
Before declaring any task, feature, or phase complete, the agent MUST execute and verify:
```powershell
# 1. Typecheck frontend & backend
npm run typecheck --prefix frontend
npm run typecheck --prefix backend

# 2. Linting & Formatting
npm run lint --prefix frontend
npm run format --prefix frontend

# 3. Automated Test Suite
npm test --prefix backend
npm test --prefix frontend
```
If any error or diagnostic warning occurs, diagnose and resolve it autonomously before requesting review.

---

## 5. Code Integrity & Hygiene Rules
1. **Minimal Diffs**: Touch only the lines required for the specific atomic specification. Do not reformat unrelated files.
2. **Preserve Documentation**: Retain all existing docstrings, Arabic comments, and architectural headers.
3. **No Phantom Code**: Never import or invoke uninstalled packages or fabricated endpoints.
4. **Temporary Artifacts**: Store scratch scripts, data extractors, and temporary tools strictly in `.agents/scratch/`—never in the project root or source tree.
5. **File Header Summary Invariant**: Every code file (`.ts`, `.js`, `.vue`) MUST begin with a concise 2-3 line documentation header block explaining what the file does and its architectural responsibility (enforced by `.agents/rules/file-header-summary.md`).

---

## 6. Agent Handoff & Current State (read this first when picking up work)

### 6.1 Where things stand
* **Phases 01–05 are complete** (see `roadmap.md`). Phase 05 = 3-step checkout, guest checkout, payment/shipping/email/address adapters, admin orders pipeline, ZATCA Phase 1 invoices. Baseline: 105 backend tests across 9 suites.
* Phase 05's human acceptance script (spec §6 of `specs/phase05_checkout_and_orders.md`) is still pending with the owner.
* **Next phase: Phase 06** (`specs/phase06_customer_portal_and_support.md`). It was written before Phase 05 landed — check its File Manifest against the current code (e.g. `PurchasesView.vue` now reads `GET /api/orders/mine`; the `purchase*` backend files and PayPal are gone).

### 6.2 Workflow (spec-driven)
* No feature work without an approved spec in `specs/`. Stay inside its File Manifest; anything outside it → ask the user.
* Procedures live in `.agents/skills/`: `implement-phase`, `write-spec`, `verify`, `saudi-national-address`, `stitch`. Area rules live in `.agents/rules/` (`backend.md`, `frontend-ui.md`, terminology rules).
* Project map: `.agents/sources/codebase-map.md` (every file + phase status). After a phase, update it and `roadmap.md`.
* These skills/rules are mirrored for Claude Code under `.claude/`. If you change one, change its mirror too.
* Never commit or push unless the user asks. Commit style: `feat(phase-0X): …`. Windows + PowerShell: chain with `;`, not `&&`.

### 6.3 Going live with real API keys (no code changes needed)
All live integrations are switched by `backend/.env` (template: `backend/.env.example`); restart the backend after editing.
| Integration | Switch | Keys / settings |
| :--- | :--- | :--- |
| Card / Mada / Apple Pay | `CARD_PAYMENT_PROVIDER=moyasar` (default `mock`) | `MOYASAR_SECRET_KEY`, `MOYASAR_PUBLISHABLE_KEY`, `MOYASAR_WEBHOOK_SECRET` (register the webhook URL in the Moyasar dashboard) |
| National Address | `ADDRESS_LOOKUP_PROVIDER=spl` (default `mock`) | `SPL_NATIONAL_ADDRESS_API_KEY` — see the `saudi-national-address` skill; free plan = 100 calls/month |
| Email | `EMAIL_PROVIDER=smtp` (default `mock`) | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` (Gmail app password), `EMAIL_FROM_NAME` |
| Courier | `SHIPPING_CARRIER_PROVIDER` (default `manual`) | none yet — a real SMSA / OTO / Torod integration is a new `CarrierProvider` adapter |
| Links & tokens | — | `PUBLIC_APP_URL`, `ORDER_TOKEN_SECRET`, `JWT_SECRET`, `SESSION_SECRET` |
* Keys stay in `backend/.env` only — never in the frontend, code, docs, or commits. Tests always use the mock adapters regardless of `.env`.
