# Technical Specification: Phase 06 — Customer Account, Orders Hub, Returns/Warranty & Support Center
**Target Phase**: `Phase 06` of 07  
**Artifact Path**: `specs/phase06_customer_portal_and_support.md`  
**Revision**: 2 (2026-12-02 — aligned with implemented Phase 05, approved Phase 05C Rev 2 provider/carrier/address contracts, and `GEMINI.md` `.ts` backend rules)
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`, `specs/phase05_checkout_and_orders.md`, `specs/phase05c_order_safety_fixes.md`

---

## 1. Goal & Technical Scope

The goal of Phase 06 is to build the comprehensive post-purchase self-service portal, customer account dashboard, return & warranty workflows, and store support centers across Karizma Middle East, adhering to **The Abyat Model** (grounded terminology, accessible self-service, 100% compliant with Saudi MOC and PDPL regulations) and building directly on Phase 05 / 05C contracts:
1. **Customer Account Profile & Saved Address Book**: Rebuild into Stitch `account_page` (`8fe3441b...`) and mobile view (`cf5988f3...`). Manages personal profile, password security, and a multi-address book with a primary/default delivery address flag using `AddressModal.vue` (Stitch `6e07bc0e...`), which **reuses Phase 05C's `AddressFinder.vue`** (short code via SPL/OTO, street search via SPL/Nominatim, map pin reverse lookup, and manual entry fallback).
2. **Customer Orders Hub (`OrdersView.vue`)**: Replaces Phase 05's temporary `PurchasesView.vue` (still reading `GET /api/orders/mine`) with Stitch `orders_page` (`9dadb15f...`), featuring status filter tabs (`All`, `Confirmed`, `Processing`, `Shipped`, `Delivery Failed`, `Delivered`, `Cancelled`), order cards with product thumbnails, VAT-inclusive SAR totals displaying each order's frozen `pricing.taxRatePercent` / `vatAmount` snapshot, empty orders state (`d5d8c573...`), and links to the existing `OrderDetailView.vue` (`/account/orders/:orderNumber`) and `InvoiceView.vue` (`/orders/:orderNumber/invoice`, including Phase 05C credit notes).
3. **Order Details & Tracking Upgrade (`OrderDetailView.vue`)**: Extend the existing Phase 05/05C view (Stitch `7d627e52...`) to display the recorded carrier (`shipping.provider`, `shipping.carrier`, `shipping.trackingNumber`, `shipping.trackingUrl`, `shipping.labelUrl`), any linked return/warranty claim badges, and a **"Request Return / Warranty"** button on `delivered` orders. Never hardcode a single courier name like SMSA — always render whichever carrier shipped the order.
4. **Self-Service Return & 5-Year Warranty Intake (`ReturnWarrantyView.vue`)**: Rebuild into Stitch `acdbc0d1...` at `/account/orders/:orderNumber/return`, strictly separating two procedures:
   * **Return (`type: 'return'`)**: Eligible within `StorefrontSettings.paymentSettings.returnWindowDays` from delivery (**15 days** default, configurable in Business Settings, covering MOC's 14-day policy). Refunds flow in Phase 07 via `refundService` to `order.payment.provider` (or manual refund if the original gateway is closed/expired).
   * **Warranty (`type: 'warranty'`)**: Eligible within **5 years (1,825 days)** from delivery. Independent long-term service procedure — **never tied to any payment gateway** (Phase 07 resolves via repair, active-carrier replacement shipment, single-use store credit, or manual IBAN transfer).
   * **Phase 05C Invariant**: Submitting a return or warranty claim **NEVER modifies `order.status`** (never introduce `return_requested` onto `OrderStatus`). Claims live in their own `return_claims` collection, and refunds/credit notes calculate strictly from each order's frozen `items[]` / `pricing` snapshot.
5. **Contact & Jeddah Store Branch (`ContactView.vue`)**: Rebuild into Stitch `contact_us_page` (`cf9ee43d...`) reading live phone, WhatsApp, email, and working hours from `catalogStore.supportContact` (Phase 05C R5 — never hardcode fake numbers), featuring Jeddah Store location (Prince Sultan Rd, Al Rawdah), prayer time notices, map link, and customer inquiry form with drag-and-drop attachment upload (up to 25MB via Multer).
6. **Interactive FAQ & Technical Help Center (`FaqView.vue`)**: Rebuild into Stitch `faq_page` (`80f1bc5e...`) with real-time typeahead search (`c2f8905b...`) that automatically expands matching question accordions (e.g. typing "cutout" or "ضمان" expands the exact answer), with a direct WhatsApp customer care button reading `catalogStore.supportContact`.
7. **Universal Saudi Legal Center (`LegalPolicyView.vue`)**: Rebuild into Stitch `02fcb5b3...` at `/policies/:policySlug` with sidebar navigation covering: 1) Return Policy (`returnWindowDays` / MOC compliance), 2) PDPL Privacy Policy, 3) Terms of Service, 4) 5-Year Warranty & SASO Standards.
8. **Storefront 404 Recovery (`404View.vue`)**: Rebuild legacy `#01BBF1` cyan page into Stitch `778ea4b6...` (*"This Space is Currently Unlit"* / *"هذه المساحة غير مضاءة حالياً"*) with quick catalog search tags and Return to Store button.
9. **Operator Manual (`docs/operations/returns-and-warranties.md`)**: Per the Phase 05C §2.9 standing rule, document customer claim intake, return-window setting, and how Phase 06 links to Phase 05C's `gatewayOverlapDays` / manual fallback.

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Customer / Order History Inspection & Direct Re-Order
> **As an** everyday retail customer,  
> **I want** to review all my previous orders in a clean dashboard with live fulfillment status,  
> **So that** I can track active shipments and download official ZATCA tax invoices.

* **Scenario 1.1 (Filtering Orders by Status):**
  * **Given** a logged-in user visits `/account/orders`,
  * **When** they click the *"Shipped"* tab,
  * **Then** only orders currently in transit display, showing the order's recorded carrier name and tracking number (whether shipped via OTO or manual) and a direct *"Track Shipment"* link to `/account/orders/:orderNumber`.
* **Scenario 1.2 (Tax Invoice Download):**
  * **Given** a customer views an order card,
  * **When** they click *"Download Tax Invoice"*,
  * **Then** the user opens `/orders/:orderNumber/invoice` (the ZATCA Phase 1 invoice & credit notes view built in Phase 05/05C) with the 15-digit VAT number and QR code ready to print/save as PDF.

### User Story 2: Customer / Return Window & 5-Year Warranty Claim
> **As a** homeowner who received a lighting product that arrived damaged, doesn't fit my ceiling cutout, or later develops a fault under warranty,  
> **I want** to submit a return (within the configurable return window) or a warranty claim directly from my delivered order,  
> **So that** customer support can inspect my photos and arrange a pickup, replacement, or refund.

* **Scenario 2.1 (Submitting a Return Intake within Window):**
  * **Given** an order delivered 4 days ago (within `returnWindowDays = 15`),
  * **When** the customer navigates to `/account/orders/:orderNumber/return`, selects `type = 'return'`, picks 2 downlights, chooses *"Changed Mind / Cutout Mismatch"*, attaches a ceiling photo, and submits,
  * **Then** the request is logged in MongoDB (`return_claims` collection) with reference `#RET-100001` (from atomic `Counter`), **`order.status` remains `'delivered'`** (never overwritten), `OrderDetailView.vue` shows the active claim badge, and a confirmation email is sent via `EmailService`.
* **Scenario 2.2 (Submitting a 5-Year Warranty Claim after Return Window):**
  * **Given** an order delivered 400 days ago (past `returnWindowDays`, within 1,825 days),
  * **When** the customer opens `/account/orders/:orderNumber/return`, selects `type = 'warranty'` (option `'return'` is disabled with an explanatory message), uploads evidence, and submits,
  * **Then** a warranty claim `#WRN-100001` is created independently of any payment gateway, ready for repair/replacement/store-credit resolution in Phase 07.

### User Story 3: Store Shopper / Instant FAQ Search
> **As a** shopper checking ceiling cutout tolerances before purchasing,  
> **I want** to type "cutout" in the FAQ search bar,  
> **So that** the exact installation answer expands automatically without having to read 30 questions.

* **Scenario 3.1 (Live FAQ Search Auto-Expansion):**
  * **Given** a visitor navigates to `/faq`,
  * **When** they type `"cutout"` (or `"قطر الفتحة"` in Arabic mode),
  * **Then** the matching question *"What ceiling cutout tolerances are required for Karizma downlights?"* automatically expands to reveal the 75mm and 90mm specifications.

---

## 2. Exact File Manifest
*(Per `GEMINI.md` §1, ALL new backend modules MUST be strictly typed `.ts` files inside `backend/src/` — never `.js` in legacy folders.)*

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/support.ts` | Strict TypeScript interfaces for Return/Warranty Claims (`type: 'return' | 'warranty'`), Inquiries, FAQ Items, and Saved Address Book DTOs (aligned with `OrderAddress` / `NormalizedNationalAddress`). |
| `backend/src/models/returnClaim.model.ts` | Mongoose schema for return & warranty claims (`claimNumber`, `type: 'return' | 'warranty'`, `order`, `orderNumber`, `user`, `items: [{ variantSku, quantity, reason, description }]`, `evidencePhotos`, `status: 'requested' | 'approved' | 'rejected' | 'resolved'`, `resolution`, `pickupShipment`, `refundReference`). |
| `backend/src/models/inquiry.model.ts` | Mongoose schema for contact inquiries and attachments (`name`, `email`, `phone`, `subject`, `message`, `attachmentUrl`, `status: 'new' | 'in_review' | 'resolved'`). |
| `backend/src/controllers/accountController.ts` | Endpoints: Get profile, update profile, manage saved addresses (add, edit, delete, set default). |
| `backend/src/controllers/returnController.ts` | Endpoints: Submit return (`<= returnWindowDays`) or warranty (`<= 1825 days`) claim without changing `order.status`; get user claims (`GET /api/returns/mine`); get single claim (`GET /api/returns/:claimNumber`). |
| `backend/src/controllers/inquiryController.ts` | Endpoints: Submit inquiry with optional attachment upload (`POST /api/inquiries`, Multer up to 25MB). |
| `backend/src/routes/accountRoutes.ts` | Routes for `/api/account/*` (`requireAuth`). |
| `backend/src/routes/returnRoutes.ts` | Routes for `/api/returns/*` (`requireAuth`). |
| `backend/src/routes/inquiryRoutes.ts` | Routes for `/api/inquiries/*`. |
| `backend/tests/support.test.ts` | Automated in-memory test suite verifying configurable `returnWindowDays` (15-day default), 5-year warranty eligibility, `order.status` immutability on claim creation, address book CRUD, and inquiry submission using `backend/tests/setup.ts`. |
| `frontend/src/types/support.ts` | Client-side TypeScript contracts for SavedAddress, ReturnClaim, InquiryPayload, and FaqItem. |
| `frontend/src/views/AccountProfileView.vue` | Customer Profile & Saved Address Book matching Stitch `8fe3441b...` (desktop) and `cf5988f3...` (mobile). |
| `frontend/src/components/account/AddressModal.vue` | Address modal matching Stitch `6e07bc0e...`, **reusing Phase 05C's `AddressFinder.vue`** (short code, street search, map pin, manual fallback) + label & default toggle. |
| `frontend/src/views/OrdersView.vue` | Orders Hub matching Stitch `9dadb15f...` reading `GET /api/orders/mine`, status filter tabs (incl. `delivery_failed`), and empty state `d5d8c573...`. |
| `frontend/src/views/ReturnWarrantyView.vue` | Return & Warranty Claim intake view matching Stitch `acdbc0d1...`, enforcing `return` vs `warranty` separation cleanly. |
| `frontend/src/views/ContactView.vue` | Contact & Jeddah Store Branch view matching Stitch `cf9ee43d...` reading live `catalogStore.supportContact`, store hours, prayer times, and inquiry form. |
| `frontend/src/views/FaqView.vue` | FAQ & Help Center matching Stitch `80f1bc5e...` with live typeahead search and auto-expanding accordions (`c2f8905b...`). |
| `frontend/src/views/LegalPolicyView.vue` | Universal Saudi Legal Center matching Stitch `02fcb5b3...` covering Return Policy (`returnWindowDays`), PDPL Privacy, Terms, and 5-Year Warranty. |
| `docs/operations/returns-and-warranties.md` | Operator manual documenting customer return vs. warranty intake, configurable `returnWindowDays`, and interaction with `gatewayOverlapDays` (Phase 05C §2.9). |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `frontend/src/views/OrderDetailView.vue` | Extend Phase 05/05C order detail view: render linked return/warranty claim badges and add **"Request Return / Warranty Claim"** CTA on `delivered` orders. |
| `frontend/src/views/PurchasesView.vue` | Legacy route `/purchases` permanently redirects to `/account/orders` (`OrdersView.vue`). |
| `frontend/src/views/404View.vue` | Rebuilt into Stitch `778ea4b6...` (*"This Space is Currently Unlit"*), replacing old cyan `#01BBF1` student CSS with Obsidian/Gold design tokens. |
| `frontend/src/locales/translations.ts` | Add bilingual AR/EN copy for account profile, address book, orders hub, return/warranty intake, contact, FAQ, legal policies, and 404. |
| `backend/models/user.model.js` | Add `addresses` array subdocument (`label`, `shortCode`, `city`, `district`, `street`, `buildingNumber`, `postCode`, `additionalNumber`, `location`, `recipientPhone`, `isDefault`) to user schema. |
| `backend/src/services/email/templates.ts` | Add bilingual `claimSubmittedEmail` template (return/warranty confirmation with `supportContact`). |
| `backend/index.js` | Register `returnClaim.model.ts` & `inquiry.model.ts`; mount `accountRoutes`, `returnRoutes`, and `inquiryRoutes`. |
| `frontend/src/router/index.js` | Register `/account/profile`, `/account/orders`, `/account/orders/:orderNumber/return`, `/contact`, `/faq`, `/policies/:policySlug`; redirect `/purchases` → `/account/orders`. Keep existing `/account/orders/:orderNumber` (`OrderDetailView.vue`) and `/orders/:orderNumber/invoice` (`InvoiceView.vue`). |

### C. Files to Delete:
* **None**. `PurchasesView.vue` redirects cleanly to `OrdersView.vue`.

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & Support Data Schemas
1. Create `backend/src/types/support.ts` and `frontend/src/types/support.ts`.
2. Update `backend/models/user.model.js` with `addresses` array schema matching the Phase 05/05C normalized KSA address fields (`shortCode`, `city: { ar, en }`, `district`, `street`, `buildingNumber`, `postCode`, `additionalNumber`, `location`, `recipientPhone`, `isDefault`).
3. Create `backend/src/models/returnClaim.model.ts`:
   * Uses atomic `Counter` (`RET-100001` for returns, `WRN-100001` for warranties).
   * Fields: `claimNumber`, `type: 'return' | 'warranty'`, `order` ref, `orderNumber`, `user` ref, `items: [{ variantSku, quantity, reason, description }]`, `evidencePhotos: [String]`, `status: ['requested', 'approved', 'rejected', 'resolved']`, `createdAt`.
4. Create `backend/src/models/inquiry.model.ts`:
   * Fields: `name`, `email`, `phone`, `subject`, `message`, `attachmentUrl`, `status: ['new', 'in_review', 'resolved']`, `createdAt`.

### Step 2: Backend Support Controllers, Routes & Automated Tests
1. Create `backend/src/controllers/accountController.ts`:
   * `getProfile`, `updateProfile`, `addAddress`, `updateAddress`, `deleteAddress`, `setDefaultAddress`.
2. Create `backend/src/controllers/returnController.ts`:
   * `submitClaim`: Reads `StorefrontSettings.paymentSettings.returnWindowDays` (default `15`). Validates `order.status === 'delivered'`, verifies item quantities do not exceed delivered quantities minus prior claims, checks `<= returnWindowDays` from `shipping.deliveredAt` (or `updatedAt`) for `type === 'return'` and `<= 1825` days for `type === 'warranty'`. Saves claim **without modifying `order.status`**, queues confirmation email via `EmailService`.
   * `getUserClaims`: Returns customer claims for `/account/orders`.
3. Create `backend/src/controllers/inquiryController.ts`:
   * `submitInquiry`: Accepts customer message and optional file upload (up to 25MB) saved to `backend/uploads/inquiries/`.
4. Mount in `backend/src/routes/accountRoutes.ts`, `returnRoutes.ts`, `inquiryRoutes.ts` and `backend/index.js`.
5. Create `backend/tests/support.test.ts`:
   * Tests: `returnWindowDays` eligibility (15-day default + setting override), 5-year warranty acceptance after return window expires, `order.status` stays `'delivered'`, duplicate/over-quantity guard, address book CRUD & default flag, and inquiry submission against `setup.ts`.

### Step 3: Customer Account Profile & Address Book Views
1. Create `frontend/src/components/account/AddressModal.vue` matching Stitch `6e07bc0e...`:
   * Embeds/reuses Phase 05C's `AddressFinder.vue` (short code, street search, map pin, manual fallback) plus Label (`Home`, `Office`, `Other`), Recipient Phone, and "Set as Default" checkbox.
2. Create `frontend/src/views/AccountProfileView.vue` matching Stitch `8fe3441b...` (desktop) and `cf5988f3...` (mobile).

### Step 4: Orders Hub, Order Detail Upgrade & Return/Warranty Intake Views
1. Create `frontend/src/views/OrdersView.vue` matching Stitch `9dadb15f...`:
   * Replaces temporary `PurchasesView.vue`, reads `GET /api/orders/mine`.
   * Status filter tabs: `All`, `Confirmed`, `Processing`, `Shipped`, `Delivery Failed`, `Delivered`, `Cancelled`.
   * Order cards with itemized thumbnails, frozen SAR totals, carrier & tracking info (whatever `shipping.provider` recorded), linked claim badge, and links to `OrderDetailView.vue` and `InvoiceView.vue`.
   * Empty state matching Stitch `d5d8c573...`.
2. Upgrade `frontend/src/views/OrderDetailView.vue` to show linked claims and the **"Request Return / Warranty"** button on `delivered` orders.
3. Create `frontend/src/views/ReturnWarrantyView.vue` matching Stitch `acdbc0d1...`:
   * Clearly toggles between **Return** (enabled within `returnWindowDays`) and **5-Year Warranty** (enabled up to 5 years), with item checklist, reason selector, drag-and-drop photo zone, and bilingual legal notice.

### Step 5: Contact, Store Branch & FAQ Center Views
1. Create `frontend/src/views/ContactView.vue` matching Stitch `cf9ee43d...`:
   * Reads `catalogStore.supportContact` (Phase 05C R5 — hides empty fields, never hardcodes fake numbers), Jeddah Store address, prayer time notice, and inquiry form with file upload.
2. Create `frontend/src/views/FaqView.vue` matching Stitch `80f1bc5e...` with live auto-expanding search (`c2f8905b...`) and WhatsApp button from `supportContact`.

### Step 6: Universal Legal Center, 404 Recovery & Operator Manual
1. Create `frontend/src/views/LegalPolicyView.vue` matching Stitch `02fcb5b3...` (`/policies/returns`, `/policies/privacy`, `/policies/terms`, `/policies/warranty`), reflecting live `returnWindowDays`.
2. Rebuild `frontend/src/views/404View.vue` matching Stitch `778ea4b6...`.
3. Write `docs/operations/returns-and-warranties.md` after verification.

---

## 4. Verification Plan

### Automated Tests (GEMINI.md §4)
```powershell
npm run typecheck --prefix frontend
npm run typecheck --prefix backend
npm run lint --prefix frontend
npm run format --prefix frontend
npm test --prefix backend
npm test --prefix frontend
```

### 60-Second Human Acceptance Script
1. **Address Book Management**:
   * Open `http://localhost:5173/account/profile` → click *"Add New Address"* → test both short code lookup and street search via `AddressFinder` → save as Default → confirm card renders with "Default" badge.
2. **Orders Hub & Status Filter**:
   * Open `http://localhost:5173/account/orders` → click *"Shipped"* → confirms in-transit orders appear with carrier tracking link and invoice download link.
3. **Return vs. Warranty Intake**:
   * Open a delivered order detail → click *"Request Return / Warranty"* → submit a return within `returnWindowDays` → confirms `#RET-...` created while **`order.status` stays `'delivered'`**.
   * Test an order older than `returnWindowDays` → confirms Return option shows expired while 5-Year Warranty claim (`#WRN-...`) succeeds.
4. **Interactive FAQ Search**:
   * Open `http://localhost:5173/faq`, type `"cutout"` → confirms matching question expands automatically with 75mm specifications.
5. **Contact Page & 404 Recovery**:
   * Open `http://localhost:5173/contact` → confirms live `supportContact` details render with no fake numbers.
   * Open `http://localhost:5173/non-existent-page` → confirms Stitch 404 *"This Space is Currently Unlit"* renders with strict 90° edges and zero cyan styles.

---

## 5. Negative Constraints (Strict Guardrails)
* **NO New `.js` Files in Legacy Backend Folders**: All new backend modules MUST be `.ts` inside `backend/src/` (`GEMINI.md` §1).
* **NO Mutating `order.status` on Claim Submit**: Claims never change `order.status` (Phase 05C invariant).
* **NO Hardcoded Carrier or Fake Support Contacts**: Never hardcode "SMSA" or fake phone/WhatsApp strings; read `order.shipping.*` and `catalogStore.supportContact`.
* **NO Pretentious Contracting Fluff**: Abide strictly by **The Abyat Model** (`GEMINI.md` §2.7 — no "showroom", no "BOQ", no "CAD" fluff).
* **NO Legacy Cyan Styling**: All `#01BBF1` student CSS in `404View.vue` and `PurchasesView.vue` is eliminated.
* **NO Database Pollution**: Automated tests execute strictly against `mongodb-memory-server` via `setup.ts`.
* **NO Tailwind CSS & NO Rounded Corners**: Strictly scoped CSS (`<style scoped>`) with `border-radius: 0px`.

---

## 6. Living Documentation Updates (Post-Verification)
Upon passing machine gates and user verification:
1. Update `.agents/sources/codebase-map.md`: Mark Phase 06 files as `CREATED - PHASE 06` / `REFACTORED - PHASE 06`.
2. Update `roadmap.md`: Mark Phase 06 as completed.
3. Commit `docs/operations/returns-and-warranties.md` (verified against live code).
