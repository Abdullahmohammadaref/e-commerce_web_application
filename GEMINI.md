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
All payment operations must interact exclusively with a unified `PaymentService` using the `PaymentProvider` interface (`createPayment`, `verifyPayment`, `refundPayment`, `configCheck`).
* **Single Online Provider (Phases 05–07)**: `MoyasarAdapter` implements Saudi payment rails (Mada, Visa/Mastercard, Apple Pay, STC Pay).
* `StorePickupPayAdapter`: Handles store-branch pay-on-collection orders (`pay_at_store`).
* `MockPaymentAdapter`: Deterministic in-memory payment simulator used exclusively in automated tests (`NODE_ENV=test`) and offline dev (`CARD_PAYMENT_PROVIDER=mock`; forbidden in production).
* Multi-gateway & BNPL expansion (`Tap`, `Geidea`, `Tabby`, `Tamara`) is deferred to Phase 08 behind the same adapter contract. Operational runbooks live in [docs/operations/](file:///d:/Files/code/final_projects/app_and_web_developement/e-commerce_web_application/docs/operations/README.md).

### 2.2 Pluggable Shipping Provider
* Shipping calculations and carrier booking interact exclusively with `ShippingService` (`calculateFee`, `CarrierProvider`):
  - Rule-based KSA shipping (pickup = 0 SAR; free express delivery above configurable threshold in SAR, flat-rate otherwise).
  - `OtoCarrierAdapter`: OTO REST v2 aggregator with cached refresh tokens, `otoPickupLocationCode` mapping, timeout `orderDetails` safety, and opaque `trackingUrl` storage.
  - `ManualCarrierAdapter`: Courier fallback when OTO is unavailable; `MockCarrierAdapter` for deterministic offline testing.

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
* **Staff Roles**: Strictly `customer`, `employee`, and `manager`. Never introduce inflated or corporate role titles (e.g. no 'lighting_engineer' or 'dispatch_manager').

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
