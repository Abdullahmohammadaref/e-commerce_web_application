# Technical Specification: Phase 06 — Customer Account, Orders Hub, Returns/Warranty & Support Center
**Target Phase**: `Phase 06` of 07  
**Artifact Path**: `specs/phase06_customer_portal_and_support.md`  
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`

---

## 1. Goal & Technical Scope

The goal of Phase 06 is to build the comprehensive post-purchase self-service portal, customer account dashboard, return & warranty workflows, and corporate support centers across Karizma Middle East, adhering to **The Abyat Model** (grounded terminology, accessible self-service, 100% compliant with Saudi MOC and PDPL regulations):
1. **Customer Account Profile & Saved Address Book**: Rebuild into Stitch `account_page` (`8fe3441b...`) and mobile view (`cf5988f3...`). Manages personal profile, password security, and a multi-address book with a primary/default delivery address flag using the Smart Hybrid KSA Address Modal (`AddressModal.vue`, Stitch `6e07bc0e...`).
2. **Customer Orders Hub (`OrdersView.vue`)**: Replaces the legacy student `PurchasesView.vue` with Stitch `orders_page` (`9dadb15f...`), featuring status filter tabs (`All`, `Confirmed`, `Processing`, `Shipped`, `Delivered`), order cards with product thumbnails, VAT-inclusive SAR totals displaying each order's frozen `pricing.taxRatePercent` / `vatAmount` snapshot (never recalculated if global VAT later changes), and empty orders state (`d5d8c573...`).
3. **Self-Service 14-Day Return & 5-Year Warranty Intake (`ReturnWarrantyView.vue`)**: Rebuild into Stitch `acdbc0d1...` allowing customers to select items from delivered orders, choose return reasons (Defective, Damaged in Transit, Changed Mind), upload photo evidence, and submit requests conforming to Saudi Ministry of Commerce (MOC) 14-day regulations and Karizma's 5-year warranty. Refunds/credit notes calculate strictly from each persisted order's original `items[]` / `pricing` tax snapshot.
4. **Contact & Jeddah Store Branch (`ContactView.vue`)**: Rebuild into Stitch `contact_us_page` (`cf9ee43d...`) featuring Jeddah Store location (Prince Sultan Rd, Al Rawdah), opening hours with prayer time notices, direct phone and WhatsApp hotlines, Google Maps integration, and customer inquiry form with drag-and-drop attachment upload (up to 25MB via Multer).
5. **Interactive FAQ & Technical Help Center (`FaqView.vue`)**: Rebuild into Stitch `faq_page` (`80f1bc5e...`) with real-time typeahead search (`c2f8905b...`) that automatically expands matching question accordions (e.g. typing "cutout" or "ضمان" expands the exact answer), with a direct WhatsApp customer care button fallback.
6. **Universal Saudi Legal Center (`LegalPolicyView.vue`)**: Rebuild into Stitch `02fcb5b3...` at `/policies/:policySlug` with sidebar navigation covering: 1) MOC 14-Day Return Policy, 2) PDPL Privacy Policy, 3) Terms of Service, 4) 5-Year Warranty & SASO Standards.
7. **Storefront 404 Recovery (`404View.vue`)**: Rebuild legacy `#01BBF1` cyan page into Stitch `778ea4b6...` (*"This Space is Currently Unlit"* / *"هذه المساحة غير مضاءة حالياً"*) with quick catalog search tags and Return to Store button.

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Customer / Order History Inspection & Direct Re-Order
> **As an** everyday retail customer,  
> **I want** to review all my previous orders in a clean dashboard with live fulfillment status,  
> **So that** I can track active shipments and download official ZATCA tax invoices.

* **Scenario 1.1 (Filtering Orders by Status):**
  * **Given** a logged-in user visits `/account/orders`,
  * **When** they click the *"Shipped"* tab,
  * **Then** only orders currently in transit display, showing the SMSA tracking number and a direct *"Track Shipment"* link.
* **Scenario 1.2 (Tax Invoice Download):**
  * **Given** a customer views an order card,
  * **When** they click *"Download Tax Invoice"*,
  * **Then** the official ZATCA compliant invoice PDF is downloaded immediately with the 15-digit VAT number and QR code.

### User Story 2: Customer / 14-Day MOC Return & Warranty Claim
> **As a** homeowner who received a lighting product that arrived damaged or doesn't fit my ceiling cutout,  
> **I want** to submit a return request within 14 days directly from my order,  
> **So that** customer support can review my claim and arrange a courier pickup.

* **Scenario 2.1 (Submitting Return Intake):**
  * **Given** an order delivered 4 days ago,
  * **When** the customer navigates to `/account/orders/:id/return`, selects 2 downlights, chooses *"Changed Mind / Cutout Mismatch"*, attaches a ceiling photo, and submits,
  * **Then** the request is logged in MongoDB (`returns` collection), order status updates to `return_requested`, and the customer receives confirmation notice with reference `#RET-8912`.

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

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/support.ts` | Strict TypeScript interfaces for Return Claims, Inquiries, FAQ Items, and Address Book DTOs. |
| `backend/models/return.model.js` | Mongoose schema for returns and warranty claims (`orderId`, `userId`, `items: [{ variantSku, quantity, reason }]`, `evidencePhotos`, `status: 'requested' | 'approved' | 'rejected' | 'refunded'`). |
| `backend/models/inquiry.model.js` | Mongoose schema for contact inquiries and attachments (`name`, `email`, `phone`, `subject`, `message`, `attachmentUrl`, `status`). |
| `backend/controllers/accountController.js` | Endpoints: Get profile, update profile, manage saved addresses (add, edit, delete, set default). |
| `backend/controllers/returnController.js` | Endpoints: Submit return/warranty claim, get user returns, admin list/approve/reject returns. |
| `backend/controllers/inquiryController.js` | Endpoints: Submit inquiry with attachment, admin list inquiries. |
| `backend/routes/accountRoutes.js` | Routes for `/api/account/*`. |
| `backend/routes/returnRoutes.js` | Routes for `/api/returns/*`. |
| `backend/routes/inquiryRoutes.js` | Routes for `/api/inquiries/*`. |
| `backend/tests/support.test.ts` | Automated in-memory test suite verifying 14-day return eligibility logic, address book CRUD, and inquiry submission using `backend/tests/setup.ts`. |
| `frontend/src/types/support.ts` | Client-side TypeScript contracts for Address, ReturnClaim, InquiryPayload, and FaqItem. |
| `frontend/src/views/AccountProfileView.vue` | Customer Profile & Saved Address Book matching Stitch `8fe3441b...` (desktop) and `cf5988f3...` (mobile). |
| `frontend/src/components/account/AddressModal.vue` | Address modal matching Stitch `6e07bc0e...` with Smart Hybrid KSA fields and SPL code shortcut. |
| `frontend/src/views/OrdersView.vue` | Orders Hub matching Stitch `9dadb15f...` with status filter tabs and empty state `d5d8c573...`. |
| `frontend/src/views/ReturnWarrantyView.vue` | Return & Warranty Claim intake view matching Stitch `acdbc0d1...`. |
| `frontend/src/views/ContactView.vue` | Contact & Jeddah Store Branch view matching Stitch `cf9ee43d...` with store working hours, prayer times, WhatsApp hotline, and inquiry form. |
| `frontend/src/views/FaqView.vue` | FAQ & Help Center matching Stitch `80f1bc5e...` with live typeahead search and auto-expanding accordions (`c2f8905b...`). |
| `frontend/src/views/LegalPolicyView.vue` | Universal Saudi Legal Center matching Stitch `02fcb5b3...` covering MOC Returns, PDPL Privacy, Terms, and Warranty. |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `frontend/src/views/PurchasesView.vue` | Replaced by `OrdersView.vue`. Legacy route `/purchases` permanently redirects to `/account/orders`. |
| `frontend/src/views/404View.vue` | Rebuilt into Stitch `778ea4b6...` (*"This Space is Currently Unlit"*), replacing old cyan `#01BBF1` student CSS with Obsidian/Gold design tokens. |
| `backend/models/user.model.js` | Add `addresses` array subdocument (`city`, `district`, `street`, `splCode`, `isDefault`) to user schema. |
| `backend/index.js` | Mount `accountRoutes`, `returnRoutes`, and `inquiryRoutes`. |
| `frontend/src/router/index.js` | Register `/account/profile`, `/account/orders`, `/account/orders/:id/return`, `/contact`, `/faq`, `/policies/:policySlug`, `/404`. |

### C. Files to Delete:
* **None**. `PurchasesView.vue` is upgraded in-place or re-routed cleanly to `OrdersView.vue`.

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & Support Data Schemas
1. Create `backend/src/types/support.ts` and `frontend/src/types/support.ts`.
2. Update `backend/models/user.model.js` with `addresses` array schema:
   * Fields: `_id`, `label` (*"Home"*, *"Office"*, *"Site"*), `city`, `district`, `street`, `splCode`, `recipientPhone`, `isDefault: Boolean`.
3. Create `backend/models/return.model.js`:
   * Fields: `claimNumber` (e.g. `RET-8912`), `order` ref, `user` ref, `items: [{ variantSku, quantity, reason, description }]`, `evidencePhotos: [String]`, `status: ['requested', 'approved', 'rejected', 'refunded']`, `createdAt`.
4. Create `backend/models/inquiry.model.js`:
   * Fields: `name`, `email`, `phone`, `subject`, `message`, `attachmentUrl`, `status: ['new', 'in_review', 'resolved']`, `createdAt`.

### Step 2: Backend Support Controllers, Routes & Automated Tests
1. Create `backend/controllers/accountController.js`:
   * `getProfile`: Returns user profile with saved addresses.
   * `updateProfile`: Updates name, phone.
   * `addAddress`: Appends address, handling `isDefault` toggle.
   * `deleteAddress`: Removes address.
   * `setDefaultAddress`: Updates primary address.
2. Create `backend/controllers/returnController.js`:
   * `submitReturn`: Validates order delivery date (checks $\le 14$ days for return, or $\le 5$ years for warranty), saves claim.
   * `getUserReturns`: Returns customer claims.
3. Create `backend/controllers/inquiryController.js`:
   * `submitInquiry`: Accepts customer message and optional file upload (up to 25MB) saved to `backend/uploads/inquiries/`.
4. Mount in `backend/routes/accountRoutes.js`, `backend/routes/returnRoutes.js`, `backend/routes/inquiryRoutes.js`.
5. Create `backend/tests/support.test.ts`:
   * Tests: 14-day MOC return eligibility date calculation, address book CRUD, default address enforcement, and inquiry submission against `setup.ts`.

### Step 3: Customer Account Profile & Address Book Views
1. Create `frontend/src/components/account/AddressModal.vue` matching Stitch `6e07bc0e...`:
   * Smart Hybrid KSA Address Form with SPL shortcut pill (`JDBE7843`), City dropdown, District, Street, Label, and "Set as Default" checkbox.
2. Create `frontend/src/views/AccountProfileView.vue` matching Stitch `8fe3441b...` (desktop) and `cf5988f3...` (mobile):
   * Desktop 2-column settings layout: Profile info card on the left; saved delivery addresses grid on the right.
   * Mobile touch view with horizontal swipeable tabs and bottom navigation.

### Step 4: Orders Hub & Return/Warranty Intake Views
1. Create `frontend/src/views/OrdersView.vue` matching Stitch `9dadb15f...`:
   * Replaces legacy `PurchasesView.vue`.
   * Status filter tabs: `All`, `Confirmed`, `Processing`, `Shipped`, `Delivered`.
   * Order cards with itemized thumbnails, SAR totals, 4-step stepper, and direct invoice download.
   * Empty state matching Stitch `d5d8c573...` with button to Catalogue.
2. Create `frontend/src/views/ReturnWarrantyView.vue` matching Stitch `acdbc0d1...`:
   * Item checklist from delivered order.
   * Return reason dropdown (Damaged in Transit, Defective Fixture, Cutout Mismatch, Changed Mind).
   * Drag-and-drop photo attachment zone.
   * Legal notice: Saudi Ministry of Commerce 14-day compliance guarantee.

### Step 5: Contact, Store Branch & FAQ Center Views
1. Create `frontend/src/views/ContactView.vue` matching Stitch `cf9ee43d...`:
   * Jeddah Store details (Prince Sultan Rd, Al Rawdah), working hours (with prayer time notice), phone, WhatsApp hotline, Google Maps link.
   * Customer inquiry form (Name, Mobile, Email, Subject, Message) with optional drag-and-drop file upload.
2. Create `frontend/src/views/FaqView.vue` matching Stitch `80f1bc5e...`:
   * Category filter pills (*Orders*, *Cutouts & Installation*, *Warranty*, *Technical Specs*).
   * Live instant search typeahead input (`c2f8905b...`) that filters and auto-expands matching accordions.
   * Direct WhatsApp customer care button fallback.

### Step 6: Universal Legal Center & 404 Recovery View
1. Create `frontend/src/views/LegalPolicyView.vue` matching Stitch `02fcb5b3...`:
   * Clean 2-column legal center with sidebar linking `/policies/returns`, `/policies/privacy`, `/policies/terms`, `/policies/warranty`.
   * Official bilingual text adhering to Saudi MOC, PDPL, and SASO standards.
2. Rebuild `frontend/src/views/404View.vue` matching Stitch `778ea4b6...`:
   * Discard old cyan student styles.
   * Title: *"This Space is Currently Unlit"* (*"هذه المساحة غير مضاءة حالياً"*).
   * Quick search tags and Return to Home button.

---

## 4. Verification Plan

### Automated Tests
Execute the isolated in-memory test runner:
```powershell
# 1. Typecheck frontend & backend
npm run typecheck --prefix frontend
npm run typecheck --prefix backend

# 2. Automated Test Suite (Isolated In-Memory Test Runner)
npm test --prefix backend
```

### 60-Second Human Acceptance Script
1. **Address Book Management**:
   * Open `http://localhost:5173/account/profile`.
   * Click *"Add New Address"* $\rightarrow$ enter SPL code `JDBE7843` $\rightarrow$ City/District auto-fill $\rightarrow$ save as Default $\rightarrow$ confirm address card renders with green "Default" pill.
2. **Orders Hub & Status Filter**:
   * Open `http://localhost:5173/account/orders`.
   * Click *"Shipped"* $\rightarrow$ confirms only in-transit orders appear with live tracking link.
3. **14-Day Return Intake**:
   * Open delivered order detail $\rightarrow$ click *"Request Return"*.
   * Select 1 product, choose reason *"Cutout Mismatch"*, submit $\rightarrow$ confirms success notice `#RET-8912`.
4. **Interactive FAQ Search**:
   * Open `http://localhost:5173/faq`, type `"cutout"` $\rightarrow$ confirms matching question expands automatically with 75mm specifications.
5. **Contact Page & 404 Recovery**:
   * Open `http://localhost:5173/contact` $\rightarrow$ confirms Jeddah store working hours, prayer time notice, and contact form.
   * Open `http://localhost:5173/non-existent-page` $\rightarrow$ confirms Stitch 404 *"This Space is Currently Unlit"* renders with strict 90° edges and zero cyan student styles.

---

## 5. Negative Constraints (Strict Guardrails)
* **NO Pretentious Contracting Fluff**: Abide strictly by **The Abyat Model** (Section 2.7 of `GEMINI.md`).
* **NO Legacy Cyan Styling**: All `#01BBF1` student CSS in `404View.vue` and `PurchasesView.vue` is eliminated.
* **NO Database Pollution**: Automated tests execute strictly against `mongodb-memory-server` via `setup.ts`.
* **NO Tailwind CSS**: Strictly scoped CSS (`<style scoped>`) + CSS variables in `main.css`.
* **NO Rounded Corners**: Strict 90° geometric edges (`border-radius: 0px`).

---

## 6. Step 8: Living Documentation Updates (Post-Verification)
Upon passing machine gates and user verification:
1. Update `.agents/sources/codebase-map.md`: Mark Phase 06 files as `[REFACTORED - PHASE 06]`.
2. Update `roadmap.md`: Mark Phase 06 as completed.
