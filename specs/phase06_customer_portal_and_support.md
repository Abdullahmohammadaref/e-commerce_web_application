# Technical Specification: Phase 06 — Customer Account, Orders Hub, Returns/Warranty & Support Center
**Target Phase**: `Phase 06` of 08 (Single-Provider Architecture)
**Artifact Path**: `specs/phase06_customer_portal_and_support.md`
**Revision**: 3 (2026-12-06 — aligned with Single-Provider Phase 05: Moyasar + OTO + clean Map↔ShortCode↔Manual AddressFinder, `user.addresses[]` address book, clickable OTO tracking URLs, strict 15-day Return vs. 5-year Warranty separation, and `backend/src/*.ts` rules)
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`, `specs/phase05_checkout_and_orders.md`

---

## 1. Goal & Technical Scope

Build the post-purchase customer self-service portal, account & saved address book, return/warranty intake, and store support pages across Karizma Middle East, strictly adhering to **The Abyat Model** (grounded terminology, accessible self-service, Saudi MOC & PDPL compliance) on top of Phase 05:
1. **Customer Account Profile & Saved Address Book (`AccountProfileView.vue`)**: Rebuild into Stitch `account_page` (`8fe3441b...`) and mobile view (`cf5988f3...`). Manages personal profile, password security, and the saved addresses stored on `user.addresses[]` (created/used in Phase 05 Checkout too!). Uses `AddressModal.vue` (Stitch `6e07bc0e...`) which **reuses Phase 05's clean vertical `AddressFinder.vue`** (Map ↔ Short Address ↔ *"Enter address manually"* toggle, two-way live sync, plus empty-state `+ Add address` when no saved addresses exist).
2. **Customer Orders Hub (`OrdersView.vue`)**: Replaces Phase 05's temporary `PurchasesView.vue` (reading `GET /api/orders/mine`) with Stitch `orders_page` (`9dadb15f...`), featuring status tabs (`All`, `Confirmed`, `Processing`, `Shipped`, `Delivery Failed`, `Delivered`, `Cancelled`), order cards with product thumbnails, frozen VAT-inclusive SAR totals, empty state (`d5d8c573...`), and links to `OrderDetailView.vue` and `InvoiceView.vue` (including credit notes).
3. **Order Details & Tracking Upgrade (`OrderDetailView.vue`)**: Upgrade Phase 05's view (Stitch `7d627e52...`) to display linked return/warranty claim badges and the **"Request Return / Warranty"** button on `delivered` orders, keeping the clickable OTO/carrier `shipping.trackingUrl` intact (never hardcoding SMSA).
4. **Self-Service Return & 5-Year Warranty Intake (`ReturnWarrantyView.vue`)**: Rebuild into Stitch `acdbc0d1...` at `/account/orders/:orderNumber/return`, strictly separating two procedures:
   * **Return (`type: 'return'`)**: Eligible when `now <= deliveredAt + settings.paymentSettings.returnWindowDays` (default **15 days**, configurable in Business Settings, covering MOC's 14-day minimum). Phase 07 refunds via **Moyasar** (or manual IBAN / store credit fallback).
   * **5-Year Warranty (`type: 'warranty'`)**: Eligible up to **5 years (1,825 days)** from delivery. Independent procedure never tied to any payment gateway (Phase 07 resolves via repair, OTO replacement shipment, single-use store credit, or manual IBAN transfer).
   * **Phase 05 Invariant**: Submitting a claim **NEVER modifies `order.status`** (`return_requested` is NOT added to `OrderStatus`). Claims live in `return_claims` and display as linked claim badges on orders.
5. **Contact & Jeddah Store Branch (`ContactView.vue`)**: Rebuild into Stitch `contact_us_page` (`cf9ee43d...`) reading live phone, WhatsApp, email, and working hours from `catalogStore.supportContact` (never fake numbers!), showing structured Jeddah Store branch details from active `Warehouse` / `businessInfo` + inquiry form with drag-and-drop attachment upload (up to 25MB via Multer).
6. **Interactive FAQ & Technical Help Center (`FaqView.vue`)**: Rebuild into Stitch `faq_page` (`80f1bc5e...`) with live typeahead search (`c2f8905b...`) that auto-expands matching accordions + WhatsApp customer care button reading `catalogStore.supportContact`.
7. **Universal Saudi Legal Center (`LegalPolicyView.vue`)**: Rebuild into Stitch `02fcb5b3...` at `/policies/:policySlug` covering: 1) Return Policy (`returnWindowDays` / MOC compliance), 2) PDPL Privacy Policy, 3) Terms of Service, 4) 5-Year Warranty & SASO Standards.
8. **Storefront 404 Recovery (`404View.vue`)**: Rebuild legacy `#01BBF1` cyan page into Stitch `778ea4b6...` (*"This Space is Currently Unlit"* / *"هذه المساحة غير مضاءة حالياً"*) with quick catalog tags and Return Home button.
9. **Operator Manual (`docs/operations/returns-and-warranties.md`)**: Document customer claim intake, configurable `returnWindowDays`, and claim escalation.

---

## 1.1 User Stories & Acceptance Scenarios
* **US1 (Address Book Sync with Checkout)**: Customer adds/edits a saved address in `/account/profile` via the Map ↔ Short Code ↔ Manual modal (`AddressFinder`), sets it as Default, and sees it immediately as their pre-selected address card in `/checkout`. Users with 0 addresses see a clean `+ Add address` prompt.
* **US2 (Orders Hub & OTO Tracking)**: Customer filters `/account/orders` by *Shipped*, clicks the order's **clickable OTO `trackingUrl`** or opens `/account/orders/:orderNumber`, and downloads the ZATCA tax invoice + any credit notes.
* **US3 (15-Day Return vs. 5-Year Warranty)**: Order delivered 4 days ago allows `type: 'return'` (`#RET-100001`), while **`order.status` stays `'delivered'`**. Order delivered 400 days ago disables `'return'` and allows `type: 'warranty'` (`#WRN-100001`).
* **US4 (FAQ Live Search)**: Typing `"cutout"` or `"قطر الفتحة"` in `/faq` filters and auto-expands the matching installation answer.

---

## 2. Exact File Manifest
*(Per `GEMINI.md` §1, ALL new backend modules MUST be `.ts` files inside `backend/src/`.)*

### A. Files to Create
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/support.ts` | TS contracts for Return/Warranty Claims (`type: 'return' | 'warranty'`), Inquiries, FAQ Items, and Saved Address Book DTOs. |
| `backend/src/models/returnClaim.model.ts` | Mongoose schema (`claimNumber`, `type`, `order`, `orderNumber`, `user`, `items`, `evidencePhotos`, `status: 'requested' | 'approved' | 'rejected' | 'resolved'`, `resolution`, `pickupShipment`, `refundReference`). |
| `backend/src/models/inquiry.model.ts` | Mongoose schema (`name`, `email`, `phone`, `subject`, `message`, `attachmentUrl`, `status: 'new' | 'in_review' | 'resolved'`). |
| `backend/src/controllers/accountController.ts` | Profile read/update + Saved Address CRUD (`getAddresses`, `addAddress`, `updateAddress`, `deleteAddress`, `setDefaultAddress`). |
| `backend/src/controllers/returnController.ts` | `submitClaim` (reads `returnWindowDays`, enforces return vs warranty eligibility without changing `order.status`, queues email), `getUserClaims`, `getClaim`. |
| `backend/src/controllers/inquiryController.ts` | `submitInquiry` (optional 25MB file saved to `backend/uploads/inquiries/`). |
| `backend/src/routes/accountRoutes.ts`, `returnRoutes.ts`, `inquiryRoutes.ts` | `/api/account/*`, `/api/returns/*`, `/api/inquiries/*`. |
| `backend/tests/support.test.ts` | Isolated tests via `setup.ts`: `returnWindowDays` (15d default + override), 5-year warranty eligibility, `order.status` immutability, over-quantity guard, address book CRUD, inquiry submission. |
| `frontend/src/types/support.ts` | Client TS contracts. |
| `frontend/src/views/AccountProfileView.vue` | Profile & Saved Address Book (Stitch `8fe3441b...`, mobile `cf5988f3...`). |
| `frontend/src/components/account/AddressModal.vue` | Saved address modal reusing Phase 05's `AddressFinder.vue`. |
| `frontend/src/views/OrdersView.vue` | Orders Hub replacing `PurchasesView.vue` (Stitch `9dadb15f...`, empty `d5d8c573...`). |
| `frontend/src/views/ReturnWarrantyView.vue` | Return vs Warranty Claim intake (Stitch `acdbc0d1...`). |
| `frontend/src/views/ContactView.vue` | Store contact & inquiry form reading `catalogStore.supportContact` (Stitch `cf9ee43d...`). |
| `frontend/src/views/FaqView.vue` | Live auto-expanding FAQ (Stitch `80f1bc5e...`, `c2f8905b...`). |
| `frontend/src/views/LegalPolicyView.vue` | Legal center (Stitch `02fcb5b3...`). |
| `docs/operations/returns-and-warranties.md` | Operator manual for customer claims & return window. |

### B. Files to Modify
* `frontend/src/views/OrderDetailView.vue` (add claim badges + **"Request Return / Warranty"** CTA on `delivered` orders)
* `frontend/src/views/PurchasesView.vue` (redirect `/purchases` → `/account/orders`)
* `frontend/src/views/404View.vue` (Stitch `778ea4b6...`, zero `#01BBF1` cyan)
* `frontend/src/components/checkout/AddressFinder.vue` (wire saved-address load/save hooks cleanly if needed)
* `frontend/src/locales/translations.ts`, `frontend/src/router/index.js`
* `backend/src/services/email/templates.ts` (`claimSubmittedEmail`), `backend/index.js`

---

## 3. Verification & Guardrails
* Full `GEMINI.md` §4 gate (`typecheck`, `lint`, `format`, `npm test --prefix backend`, `npm test --prefix frontend`, `npm run build`).
* **NO new `.js` files in legacy backend folders**, **NO mutating `order.status` on claim submit**, **NO hardcoded SMSA or fake phone numbers**, **NO Tailwind / rounded corners**, **NO contracting/BOQ/showroom copy**.
* Post-verification: update `.agents/sources/codebase-map.md`, `roadmap.md`, and `docs/operations/returns-and-warranties.md`.
