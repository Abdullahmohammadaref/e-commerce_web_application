# Technical Specification: Phase 07 — Advanced Admin Operations, Promotions, Team Roles & ERPNext Hooks
**Target Phase**: `Phase 07` of 07  
**Artifact Path**: `specs/phase07_advanced_admin_and_erpnext.md`  
**Revision**: 2 (2026-12-02 — aligned with Phase 05C Rev 2 provider/carrier/refund architecture, Phase 06 claims, and `GEMINI.md` `.ts` backend rules)
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`, `specs/phase05c_order_safety_fixes.md`, `specs/phase06_customer_portal_and_support.md`

---

## 1. Goal & Technical Scope

The goal of Phase 07 is to deliver the executive command center, commercial promotional capabilities (including single-use store-credit vouchers), staff access controls, admin returns & warranty execution (using Phase 05C's provider/carrier layers), and enterprise integration contracts for Karizma Middle East, adhering to **The Abyat Model** (grounded roles, zero pretentious corporate titles, strict 90° edges, and future-proof ERPNext decoupling):
1. **Master Admin Dashboard (`AdminDashboardView.vue`)**: Rebuild `AdminView.vue` into Stitch `6fdc0c2a...` featuring gross SAR sales (aggregated from immutable `Order` snapshots across any historical tax rates), order count, Average Order Value (AOV), fulfillment action counters (Orders to Pack, **Needs Attention** orders from Phase 05C, Open Returns/Warranties, New Inquiries), low-stock warnings ($\le 5$ units across active warehouses), and time-range filters (Today, 7D, 30D, All).
2. **Promotions & Coupon Engine (`AdminPromotionsView.vue`)**: Rebuild into Stitch `93c8040f...` allowing staff to create discount codes (Percentage or Fixed Amount in SAR) with minimum cart spend rules and expiration dates, **plus single-use `store_credit` vouchers** issued by Phase 07 return/warranty resolutions (fulfilling Phase 05C §2.2 item 7). Under Option B (VAT-inclusive pricing), coupon discounts reduce the payable product total first, and included ZATCA VAT is extracted from the discounted total using live `StorefrontSettings.taxSettings.taxRatePercent` (`vatAmount = discountedTotal * (rate / (100 + rate))`).
3. **Grounded Staff Roles & Permissions (`AdminTeamView.vue`)**: Rebuild into Stitch `ee8293fd...` enforcing strict 4-tier role boundaries per `GEMINI.md` §2.7 (`admin` with provider state/priority switches per Phase 05C D7; `manager` with store ops, promotions, refunds, team `employee` management; `employee` with orders/catalog/inquiries; zero inflated corporate titles).
4. **Future-Proof ERPNext Integration Contracts**:
   * Inbound Webhook Listener: `POST /api/webhooks/erpnext/inventory` with HMAC secret validation (`x-erpnext-signature`) updating warehouse inventory in real time.
   * Outbound Order Sync Hook: Decoupled `ErpnextSyncService` formatting confirmed orders into ERPNext Sales Order JSON.
   * **Upgrade `AdminBusinessSettingsView.vue`** (already at `/admin/settings/business` with warehouses, shipping/tax, `supportContact`, and Phase 05C's `ProviderSettingsPanel.vue`) to add the ERPNext connection card (URL, API Key, API Secret, Test Ping — runs silently without error if unconfigured). Do **not** create a duplicate `AdminSettingsView.vue`.
5. **Returns & Warranty Portal (`AdminReturnsView.vue`)**: Rebuild into Stitch `ef94a530...` for staff to review Phase 06 return & warranty claims, inspect uploaded photo evidence, and resolve them cleanly across provider switches:
   * **15-Day Return Resolution (`type: 'return'`)**:
     * *Return pickup shipping*: Calls **`CarrierRegistry.active()`** (`OtoCarrierAdapter.createReturnShipment` when OTO is active & configured, else manual pickup instructions) — **always uses the currently active shipping provider**, regardless of who shipped the original order.
     * *Money back*: Calls Phase 05C's `refundService.refundOrderPayment(order, ...)` which automatically routes to **`order.payment.provider`** (even if that gateway is `off` during the 30-day overlap window). If the gateway call fails permanently (`REFUND_FAILED`, keys missing, account closed), offers the **Manual Refund** path (bank transfer reference, cash at store, or auto-generated single-use **`store_credit`** coupon) + credit note `CN-...`. Optional `restock` checkbox (default `false` until inspected).
   * **5-Year Warranty Resolution (`type: 'warranty'`)**:
     * **Never calls any payment gateway.**
     * Options: **Repair**, **Replacement Shipment** (dispatched via **`CarrierRegistry.active()`** with zero payment), **Single-use Store Credit voucher**, or **Manual IBAN Transfer** (via `refundService` manual mode with credit note if refunding money).
6. **Customer Inquiries Desk (`AdminInquiriesView.vue`)**: Rebuild into Stitch `6a6fd050...` to review Phase 06 store contact inquiries and download uploaded photo/document attachments.
7. **Customer Directory & CRM (`AdminUsersView.vue`)**: Rebuild into Stitch `376b17f2...` listing registered customers, their order history count, and total spend.
8. **Dynamic XML Sitemap & Robots.txt Engine**: Public endpoints `/sitemap.xml` and `/robots.txt` dynamically indexing active store categories, products, and brand landing pages for Googlebot and search crawlers.
9. **Operator Manuals (`docs/operations/`)**: Per Phase 05C §2.9 standing rule, add `erpnext-integration.md` and update `returns-and-warranties.md` / `shipping-providers.md` with return-pickup & store-credit procedures.

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Store Manager / Executive Dashboard & Inventory Alerts
> **As a** store manager,  
> **I want** to see today's sales, active orders, attention alerts, and low-stock products upon logging into `/admin`,  
> **So that** I immediately know which orders need packing, which deliveries/refunds need attention, and which products require supplier restock.

* **Scenario 1.1 (Dashboard Metrics & Low-Stock Alerts):**
  * **Given** a manager logs into `http://localhost:5173/admin`,
  * **When** the dashboard renders,
  * **Then** metric cards display Gross Sales (SAR), Total Orders, Needs Attention count, Open Returns/Warranties, New Inquiries, and the Low-Stock Warning Table lists all products with $\le 5$ units across active warehouses.

### User Story 2: Store Manager / Creating a ZATCA-Compliant Promotional Voucher
> **As a** store manager,  
> **I want** to create a promotional coupon code `WELCOME10` (10% off for orders above 500 SAR),  
> **So that** customers receive a discount while ZATCA VAT is computed dynamically from the store's configured `taxRatePercent`.

* **Scenario 2.1 (Coupon Creation in Admin):**
  * **Given** a manager navigates to `/admin/promotions`,
  * **When** they create code `WELCOME10` with type `percentage`, value `10`, min spend `500 SAR`,
  * **Then** the coupon is saved in MongoDB (`coupons` collection) and active immediately.
* **Scenario 2.2 (Customer Applying Coupon in Cart):**
  * **Given** a shopper has 1,150 SAR (VAT-inclusive) of products in their cart (with configured `taxRatePercent = 15`) and applies `WELCOME10`,
  * **When** the cart recalculates totals,
  * **Then** the payable product total decreases by 10% (net `1,035.00 SAR`), and extracted ZATCA VAT displays cleanly using current `taxRatePercent` (`1,035 * 15 / 115 = 135.00 SAR` included VAT).

### User Story 3: Store Manager / Approving a Return After Switching Providers
> **As a** store manager after switching from Moyasar + Manual shipping to Tap + OTO,  
> **I want** to approve a 15-day return on an older Moyasar order and arrange pickup via the currently active carrier (OTO),  
> **So that** pickup uses our current courier while the refund still goes back to the customer's original card (or manual IBAN / store-credit voucher if the old account closed).

* **Scenario 3.1 (Cross-Provider Return Pickup & Original-Gateway Refund):**
  * **Given** an order paid via Moyasar (now `off`, still within the 30-day overlap with keys in `.env`), while active carrier is `oto`,
  * **When** the manager approves the return in `/admin/returns` and requests pickup + refund,
  * **Then** `OtoCarrierAdapter.createReturnShipment` creates the reverse leg using `OTO` (the active carrier) and `refundService` refunds the card via `MoyasarAdapter` (the order's recorded `payment.provider`) and issues a credit note.
* **Scenario 3.2 (Warranty Claim with Store Credit Voucher):**
  * **Given** a 5-year warranty claim `#WRN-100001`,
  * **When** the manager approves resolution `"Store Credit"` for `SAR 250.00`,
  * **Then** NO payment gateway is called, a single-use `store_credit` coupon (`maxUses: 1`, `discountType: 'fixed'`, `discountValue: 250`) is generated and emailed to the customer, and `refundOrderPayment` logs the manual ledger entry and credit note.

### User Story 4: Enterprise Integration / Future-Proof ERPNext Stock Sync
> **As a** system administrator or ERPNext webhook sender,  
> **I want** to send an inventory update payload to Karizma Middle East,  
> **So that** warehouse stock in the online store synchronizes automatically with the central ERP.

* **Scenario 4.1 (Inbound ERPNext Stock Update Webhook):**
  * **Given** an external ERP sends a signed `POST /api/webhooks/erpnext/inventory` with payload `{ sku: 'KZ-HYL-10W-WHT-30K', warehouseStock: [{ code: 'jeddah1', quantity: 75 }] }`,
  * **When** the webhook verifies the HMAC signature,
  * **Then** the product variant's warehouse stock in MongoDB updates immediately with status 200 OK.

---

## 2. Exact File Manifest
*(Per `GEMINI.md` §1, ALL new backend modules MUST be strictly typed `.ts` files inside `backend/src/` — never `.js` in legacy folders.)*

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/admin.ts` | Strict TypeScript interfaces for Dashboard Metrics, Coupons (incl. `isStoreCredit`), ERPNext Webhooks, Return/Warranty Admin Actions, and Team Members. |
| `backend/src/models/coupon.model.ts` | Mongoose schema for discount codes & single-use store-credit vouchers (`code`, `discountType: 'percentage' | 'fixed'`, `discountValue`, `minOrderAmount`, `maxUses`, `usedCount`, `expiresAt`, `isActive`, `isStoreCredit`, `issuedForClaim`). |
| `backend/src/services/erpnext/ErpnextSyncService.ts` | Decoupled ERPNext integration service (inbound inventory webhook processor, outbound sales order JSON builder, connection ping). |
| `backend/src/controllers/adminDashboardController.ts` | Aggregation endpoints: Gross sales, order velocity, low stock alerts, pending action counters (`needsAttention`, returns, inquiries). |
| `backend/src/controllers/couponController.ts` | Endpoints: Validate coupon in cart, Admin CRUD for coupons + helper `issueStoreCreditCoupon(...)`. |
| `backend/src/controllers/adminReturnController.ts` | Admin endpoints for Phase 06 `ReturnClaim`: list/filter claims, approve pickup (`CarrierRegistry.active().createReturnShipment`), resolve return (`refundService`), resolve warranty (repair/replacement/store-credit/manual IBAN), reject. |
| `backend/src/controllers/adminInquiryController.ts` | Admin endpoints for Phase 06 `Inquiry`: list, status update, secure attachment download. |
| `backend/src/controllers/adminUserController.ts` | Admin customer CRM listing (`GET /api/admin/users`) with order counts & total spend. |
| `backend/src/controllers/erpnextWebhookController.ts` | Webhook endpoints: Inbound inventory sync, connection health check. |
| `backend/src/controllers/teamController.ts` | Endpoints: List staff team members, invite/update staff role (`manager` or `employee`; `admin` reserved), deactivate staff member. |
| `backend/src/controllers/seoController.ts` | Dynamic `/sitemap.xml` and `/robots.txt` controller indexing active products, categories, and brands. |
| `backend/src/routes/adminDashboardRoutes.ts` | Routes for `/api/admin/dashboard/*`. |
| `backend/src/routes/couponRoutes.ts` | Routes for `/api/coupons/*` and `/api/admin/promotions/*`. |
| `backend/src/routes/adminReturnRoutes.ts` | Routes for `/api/admin/returns/*`. |
| `backend/src/routes/adminInquiryRoutes.ts` | Routes for `/api/admin/inquiries/*`. |
| `backend/src/routes/adminUserRoutes.ts` | Routes for `/api/admin/users/*`. |
| `backend/src/routes/erpnextWebhookRoutes.ts` | Routes for `/api/webhooks/erpnext/*`. |
| `backend/src/routes/teamRoutes.ts` | Routes for `/api/admin/team/*`. |
| `backend/tests/admin.test.ts` | Automated in-memory test suite verifying dashboard metrics aggregation, ZATCA coupon discount math, single-use `store_credit` vouchers, cross-provider return refund + active-carrier return pickup (`createReturnShipment` mock/stubbed OTO), warranty non-gateway resolution, ERPNext HMAC signature verification, and team role security guards using `backend/tests/setup.ts`. |
| `frontend/src/types/admin.ts` | Client-side TypeScript contracts for DashboardMetrics, Coupon, TeamMember, and ErpSettings. |
| `frontend/src/views/admin/AdminPromotionsView.vue` | Promotions & Coupon Hub matching Stitch `93c8040f...` (includes Store Credit badge filter). |
| `frontend/src/views/admin/AdminUsersView.vue` | Customer Directory & CRM matching Stitch `376b17f2...`. |
| `frontend/src/views/admin/AdminInquiriesView.vue` | Customer Inquiries Desk matching Stitch `6a6fd050...`. |
| `frontend/src/views/admin/AdminReturnsView.vue` | Returns & Warranty Portal matching Stitch `ef94a530...`, wired to `refundService` (gateway + manual + store credit) and active-carrier pickup/replacement. |
| `frontend/src/views/admin/AdminTeamView.vue` | Staff Team & Permissions matching Stitch `ee8293fd...`. |
| `docs/operations/erpnext-integration.md` | Operator manual for ERPNext webhook secret, URL, and test ping (Phase 05C §2.9). |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `frontend/src/views/admin/AdminView.vue` | Upgraded in-place into Master Admin Dashboard matching Stitch `6fdc0c2a...` (today/7D/30D/All metrics, Needs Attention, Open Returns, New Inquiries, Low-Stock table). |
| `frontend/src/views/admin/AdminBusinessSettingsView.vue` | Add ERPNext Integration card (URL, API Key, Secret, Test Ping) alongside existing warehouses, shipping/tax, `supportContact`, and Phase 05C `ProviderSettingsPanel.vue`. |
| `frontend/src/components/admin/AdminLayout.vue` | Add sidebar links for Dashboard, Promotions, Returns & Warranties, Inquiries, Customers, and Team. |
| `backend/src/services/shipping/OtoCarrierAdapter.ts` | Implement `createReturnShipment` (declared in Phase 05C §2.7, following `oto-shipping` skill: optional `approvalStatus`, `parentOrderId` = `order.shipping.providerOrderId`). |
| `backend/src/services/shipping/MockCarrierAdapter.ts` | Implement `createReturnShipment` for offline test coverage. |
| `backend/src/services/cartPricingService.ts` | Support server-side `couponCode` evaluation (Option B VAT extraction after discount) across Cart and Checkout quote/create. |
| `backend/index.js` | Register `coupon.model.ts`; mount `adminDashboardRoutes`, `couponRoutes`, `adminReturnRoutes`, `adminInquiryRoutes`, `adminUserRoutes`, `erpnextWebhookRoutes`, `teamRoutes`, and `/sitemap.xml` / `/robots.txt`. |
| `frontend/src/stores/cartStore.ts` | Wire `applyCoupon(code)` and `removeCoupon()` to compute discounts and extract included VAT dynamically from live `taxRatePercent`. |
| `frontend/src/router/index.js` | Register `/admin/promotions`, `/admin/users`, `/admin/inquiries`, `/admin/returns`, `/admin/settings/team`, with `requireManager` guard on business settings, promotions, and team. |
| `docs/operations/returns-and-warranties.md` | Update with Phase 07 admin return pickup (`CarrierRegistry.active()`), gateway vs. manual refund fallback, and `store_credit` coupon runbooks. |

### C. Files to Delete:
* **None**. `AdminView.vue` and `AdminBusinessSettingsView.vue` are upgraded in-place.

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & Coupon Schema
1. Create `backend/src/types/admin.ts` and `frontend/src/types/admin.ts`.
2. Create `backend/src/models/coupon.model.ts`:
   * `code`: String, uppercase, unique indexed.
   * `discountType`: Enum `['percentage', 'fixed']`.
   * `discountValue`: Number.
   * `minOrderAmount`: Number, default 0.
   * `maxUses`: Number (optional; `1` for store credit).
   * `usedCount`: Number, default 0.
   * `expiresAt`: Date (optional).
   * `isActive`: Boolean, default true.
   * `isStoreCredit`: Boolean, default false; `issuedForClaim`: String (optional claim number).

### Step 2: Decoupled ERPNext Integration Service & Webhooks
1. Create `backend/src/services/erpnext/ErpnextSyncService.ts`:
   * `verifySignature(payload, signature)`: Validates HMAC-SHA256 signature using `ERPNEXT_WEBHOOK_SECRET`.
   * `handleInventorySync(items)`: Updates matching active `warehouseStock` entries on product variants in MongoDB.
   * `buildSalesOrderPayload(order)`: Serializes order into ERPNext Sales Order format.
   * `testConnection()`: Pings ERPNext endpoint; returns status without failing server.
2. Create `backend/src/controllers/erpnextWebhookController.ts` and mount `backend/src/routes/erpnextWebhookRoutes.ts`.

### Step 3: Admin Dashboard, Promotions, Returns/Warranty Resolution & Team Controllers
1. Create `backend/src/controllers/adminDashboardController.ts`:
   * Aggregates completed orders for selected time range: Gross sales in SAR, total order count, average order value.
   * Counts pending fulfillment items (`confirmed`, `processing`), `needsAttention` orders, open return/warranty claims, new inquiries.
   * Queries products with variant warehouse stocks $\le 5$ units.
2. Create `backend/src/controllers/couponController.ts` and wire `cartPricingService.ts`:
   * `validateCoupon` + `issueStoreCreditCoupon`.
   * `adminListCoupons`, `adminCreateCoupon`, `adminDeleteCoupon`.
3. Implement `createReturnShipment` on `OtoCarrierAdapter.ts` & `MockCarrierAdapter.ts` (gracefully degrades to manual pickup instructions if OTO is off/unconfigured or fails).
4. Create `backend/src/controllers/adminReturnController.ts`, `adminInquiryController.ts`, `adminUserController.ts`, `teamController.ts`, `seoController.ts`.
5. Create `backend/tests/admin.test.ts`:
   * Tests: Dashboard metrics aggregation math, coupon discount calculation (Option B VAT extraction), single-use `store_credit` voucher lifecycle, cross-provider return refund (`order.payment.provider`) + active-carrier return pickup, warranty resolution without gateway call, ERPNext HMAC verification, and team permission guards against `setup.ts`.

### Step 4: Master Admin Dashboard (`AdminView.vue`) & Commercial Hubs
1. Upgrade `frontend/src/views/admin/AdminView.vue` matching Stitch `6fdc0c2a...` (time range pills, metric cards, Needs Attention / Open Returns / New Inquiries badges, Low-Stock table).
2. Create `frontend/src/views/admin/AdminPromotionsView.vue` matching Stitch `93c8040f...`.
3. Create `frontend/src/views/admin/AdminInquiriesView.vue` matching Stitch `6a6fd050...`.
4. Create `frontend/src/views/admin/AdminReturnsView.vue` matching Stitch `ef94a530...`:
   * Separates Return vs. Warranty tabs/badges cleanly.
   * Return actions: Request Pickup (`CarrierRegistry.active()` or manual), Issue Refund (`order.payment.provider` via `refundService`, with Manual IBAN / Cash / Single-Use Store Credit fallback if gateway fails or is closed), optional Restock toggle.
   * Warranty actions: Approve Repair, Dispatch Replacement (`CarrierRegistry.active()`), Issue Single-Use Store Credit, or Manual IBAN Transfer.
5. Create `frontend/src/views/admin/AdminUsersView.vue` matching Stitch `376b17f2...`.

### Step 5: Business Settings Upgrade, Team Permissions & Operator Manuals
1. Upgrade `frontend/src/views/admin/AdminBusinessSettingsView.vue` to add the **ERPNext Integration card** (URL, API Key, Secret, Test Ping) alongside `ProviderSettingsPanel.vue` and existing store/tax/shipping/support settings.
2. Create `frontend/src/views/admin/AdminTeamView.vue` matching Stitch `ee8293fd...` (`Manager`, `Employee`, read-only `Admin` badges; invite modal).
3. Write `docs/operations/erpnext-integration.md` and update `docs/operations/returns-and-warranties.md`.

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
1. **Master Admin Dashboard**:
   * Open `http://localhost:5173/admin` as a manager → verify Gross Sales (SAR), Total Orders, Needs Attention count, Open Returns, and Low-Stock table ($\le 5$ units).
2. **Promotions & ZATCA Coupon Math**:
   * In `/admin/promotions`, create coupon `SPECIAL10` (10% off, min spend 200 SAR) → apply in `/cart` on 1,150 SAR → confirms payable total becomes `1,035.00 SAR` and VAT updates to `135.00 SAR`.
3. **Return & Warranty Resolution**:
   * In `/admin/returns`, approve a return on a prior-provider order → confirm refund calls the original provider (or manual/store-credit fallback creates a usable single-use coupon), and pickup uses the active carrier.
   * Resolve a warranty claim with `"Store Credit"` → verify a single-use voucher works once in `/cart` and then rejects a second use.
4. **ERPNext Inbound Webhook**:
   * Send signed test POST to `/api/webhooks/erpnext/inventory` → confirm variant inventory updates cleanly.
5. **Team Permissions Boundary**:
   * Log in as an `employee` → `/admin/products` and `/admin/orders` work; `/admin/settings/business` and `/admin/settings/team` block access cleanly.

---

## 5. Negative Constraints (Strict Guardrails)
* **NO New `.js` Files in Legacy Backend Folders**: All new backend modules MUST be `.ts` inside `backend/src/` (`GEMINI.md` §1).
* **NO Duplicate Settings View**: Upgrade `AdminBusinessSettingsView.vue` at `/admin/settings/business`; do not create `AdminSettingsView.vue`.
* **NO Gateway Calls for Warranties**: Warranty money is strictly manual IBAN or single-use `store_credit` coupon.
* **NO Pretentious Corporate Roles**: Staff roles are strictly `admin`, `manager`, and `employee` per `GEMINI.md` §2.7.
* **NO Tightly-Coupled ERP Code**: Webhooks and listeners operate independently via `ErpnextSyncService`, never breaking checkout or admin if ERPNext is unconfigured.
* **NO Database Pollution**: Automated tests execute strictly against `mongodb-memory-server` via `setup.ts`.
* **NO Tailwind CSS & NO Rounded Corners**: Strictly scoped CSS (`<style scoped>`) with `border-radius: 0px`.

---

## 6. Living Documentation Updates (Post-Verification)
Upon passing machine gates and user verification:
1. Update `.agents/sources/codebase-map.md`: Mark Phase 07 files as `CREATED - PHASE 07` / `REFACTORED - PHASE 07`.
2. Update `roadmap.md`: Mark Phase 07 as completed.
3. Commit `docs/operations/erpnext-integration.md` and updated `docs/operations/returns-and-warranties.md`.
