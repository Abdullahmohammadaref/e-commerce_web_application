# Technical Specification: Phase 07 — Advanced Admin Operations, Promotions, Team Roles & ERPNext Hooks
**Target Phase**: `Phase 07` of 07  
**Artifact Path**: `specs/phase07_advanced_admin_and_erpnext.md`  
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`

---

## 1. Goal & Technical Scope

The goal of Phase 07 is to deliver the executive command center, commercial promotional capabilities, staff access controls, and enterprise integration contracts for Karizma Middle East, adhering to **The Abyat Model** (grounded roles, zero pretentious corporate titles, strict 90° edges, and future-proof ERPNext decoupling):
1. **Master Admin Dashboard (`AdminDashboardView.vue`)**: Rebuild `AdminView.vue` into Stitch `6fdc0c2a...` featuring gross SAR sales (aggregated from immutable `Order` snapshots across any historical tax rates), order count, Average Order Value (AOV), fulfillment action counters (Orders to Pack, Open Returns, New Inquiries), low-stock warnings ($\le 5$ units across active warehouses), and time-range filters (Today, 7D, 30D, All).
2. **Promotions & Coupon Engine (`AdminPromotionsView.vue`)**: Rebuild into Stitch `93c8040f...` allowing staff to create discount codes (Percentage or Fixed Amount in SAR) with minimum cart spend rules and expiration dates. Under Option B (VAT-inclusive pricing), coupon discounts reduce the payable product total first, and included ZATCA VAT is extracted from the discounted total using live `StorefrontSettings.taxSettings.taxRatePercent` (`vatAmount = discountedTotal * (rate / (100 + rate))`).
3. **Grounded Staff Roles & Permissions (`AdminTeamView.vue`)**: Rebuild into Stitch `ee8293fd...` enforcing strict role boundaries per `GEMINI.md` 2.7 (`manager` with full settings/team access vs `employee` with operational orders/catalog/inquiry access; zero inflated corporate titles).
4. **Future-Proof ERPNext Integration Contracts**:
   * Inbound Webhook Listener: `POST /api/webhooks/erpnext/inventory` with HMAC secret validation (`x-erpnext-signature`) updating warehouse inventory in real time.
   * Outbound Order Sync Hook: Decoupled `ErpnextSyncService` formatting confirmed orders into ERPNext Sales Order JSON.
   * Admin Settings Card: `/admin/settings` card for ERPNext connection (URL, API Key, API Secret, Test Ping). Runs silently without errors if ERPNext is not yet connected.
5. **Returns & Warranty Portal (`AdminReturnsView.vue`)**: Rebuild into Stitch `ef94a530...` for staff to review customer return requests, inspect uploaded photo evidence, approve courier pickups, or issue credit notes.
6. **Customer Inquiries Desk (`AdminInquiriesView.vue`)**: Rebuild into Stitch `6a6fd050...` to review store contact inquiries and download uploaded photo/document attachments.
7. **Customer Directory & CRM (`AdminUsersView.vue`)**: Rebuild into Stitch `376b17f2...` listing registered customers, their order history count, and total spend.
8. **Dynamic XML Sitemap & Robots.txt Engine**: Public endpoints `/sitemap.xml` and `/robots.txt` dynamically indexing active store categories, products, and brand landing pages for Googlebot and search crawlers, with automated Lighthouse SEO verification gate.

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Store Manager / Executive Dashboard & Inventory Alerts
> **As a** store manager,  
> **I want** to see today's sales, active orders, and low-stock products upon logging into `/admin`,  
> **So that** I immediately know which orders need packing and which products require re-ordering from suppliers.

* **Scenario 1.1 (Dashboard Metrics & Low-Stock Alerts):**
  * **Given** a manager logs into `http://localhost:5173/admin`,
  * **When** the dashboard renders,
  * **Then** metric cards display Gross Sales (SAR), Total Orders, and the Low-Stock Warning Table lists all products with $\le 5$ units across configured warehouses.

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

### User Story 3: Enterprise Integration / Future-Proof ERPNext Stock Sync
> **As a** system administrator or ERPNext webhook sender,  
> **I want** to send an inventory update payload to Karizma Middle East,  
> **So that** warehouse stock in the online store synchronizes automatically with the central ERP.

* **Scenario 3.1 (Inbound ERPNext Stock Update Webhook):**
  * **Given** an external ERP sends a signed `POST /api/webhooks/erpnext/inventory` with payload `{ sku: 'KZ-HYL-10W-WHT-30K', warehouseStock: [{ code: 'jeddah1', quantity: 75 }] }`,
  * **When** the webhook verifies the HMAC signature,
  * **Then** the product variant's warehouse stock in MongoDB updates immediately with status 200 OK.

---

## 2. Exact File Manifest

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/admin.ts` | Strict TypeScript interfaces for Dashboard Metrics, Coupons, ERPNext Webhooks, and Team Members. |
| `backend/models/coupon.model.js` | Mongoose schema for discount codes (`code`, `discountType: 'percentage' | 'fixed'`, `discountValue`, `minOrderAmount`, `maxUses`, `usedCount`, `expiresAt`, `isActive`). |
| `backend/src/services/erpnext/ErpnextSyncService.ts` | Decoupled ERPNext integration service (inbound inventory webhook processor, outbound sales order JSON builder, connection ping). |
| `backend/controllers/adminDashboardController.js` | Aggregation endpoints: Gross sales, order velocity, low stock alerts, pending action counters. |
| `backend/controllers/couponController.js` | Endpoints: Validate coupon in cart, Admin CRUD for coupons. |
| `backend/controllers/erpnextWebhookController.js` | Webhook endpoints: Inbound inventory sync, connection health check. |
| `backend/controllers/teamController.js` | Endpoints: List staff team members, invite/update staff role (`manager` or `employee`), deactivate staff member. |
| `backend/routes/adminDashboardRoutes.js` | Routes for `/api/admin/dashboard/*`. |
| `backend/routes/couponRoutes.js` | Routes for `/api/coupons/*` and `/api/admin/promotions/*`. |
| `backend/routes/erpnextWebhookRoutes.js` | Routes for `/api/webhooks/erpnext/*`. |
| `backend/routes/teamRoutes.js` | Routes for `/api/admin/team/*`. |
| `backend/tests/admin.test.ts` | Automated in-memory test suite verifying dashboard metrics aggregation, ZATCA coupon discount math, ERPNext webhook signature verification, and team role security guards using `backend/tests/setup.ts`. |
| `frontend/src/types/admin.ts` | Client-side TypeScript contracts for DashboardMetrics, Coupon, TeamMember, and ErpSettings. |
| `frontend/src/views/admin/AdminDashboardView.vue` | Master Admin Dashboard matching Stitch `6fdc0c2a...`. |
| `frontend/src/views/admin/AdminPromotionsView.vue` | Promotions & Coupon Hub matching Stitch `93c8040f...`. |
| `frontend/src/views/admin/AdminUsersView.vue` | Customer Directory & CRM matching Stitch `376b17f2...`. |
| `frontend/src/views/admin/AdminInquiriesView.vue` | Customer Inquiries Desk matching Stitch `6a6fd050...`. |
| `frontend/src/views/admin/AdminReturnsView.vue` | Returns & Warranty Portal matching Stitch `ef94a530...`. |
| `frontend/src/views/admin/AdminSettingsView.vue` | Store Configuration & ERPNext Integration matching Stitch `1f1d3558...`. |
| `frontend/src/views/admin/AdminTeamView.vue` | Staff Team & Permissions matching Stitch `ee8293fd...`. |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `frontend/src/views/admin/AdminView.vue` | Replaced by `AdminDashboardView.vue`. Legacy route `/admin` permanently points to `AdminDashboardView.vue`. |
| `backend/index.js` | Mount `adminDashboardRoutes`, `couponRoutes`, `erpnextWebhookRoutes`, `teamRoutes`. |
| `frontend/src/stores/cartStore.ts` | Wire `applyCoupon(code)` and `removeCoupon()` to compute discounts and extract included VAT dynamically from live `taxRatePercent`. |
| `frontend/src/router/index.js` | Register `/admin`, `/admin/promotions`, `/admin/users`, `/admin/inquiries`, `/admin/returns`, `/admin/settings`, `/admin/settings/team`, with `requireManager` guard on settings and team. |

### C. Files to Delete:
* **None**. `AdminView.vue` is upgraded in-place.

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & Coupon Schema
1. Create `backend/src/types/admin.ts` and `frontend/src/types/admin.ts`.
2. Create `backend/models/coupon.model.js`:
   * `code`: String, uppercase, unique indexed.
   * `discountType`: Enum `['percentage', 'fixed']`.
   * `discountValue`: Number.
   * `minOrderAmount`: Number, default 0.
   * `maxUses`: Number (optional).
   * `usedCount`: Number, default 0.
   * `expiresAt`: Date (optional).
   * `isActive`: Boolean, default true.

### Step 2: Decoupled ERPNext Integration Service & Webhooks
1. Create `backend/src/services/erpnext/ErpnextSyncService.ts`:
   * `verifySignature(payload, signature)`: Validates HMAC-SHA256 signature using `ERPNEXT_WEBHOOK_SECRET`.
   * `handleInventorySync(items)`: Loops through SKU items and updates matching active `warehouseStock` entries on product variants in MongoDB.
   * `buildSalesOrderPayload(order)`: Serializes order into ERPNext Sales Order format.
   * `testConnection()`: Pings ERPNext endpoint; returns status without failing server.
2. Create `backend/controllers/erpnextWebhookController.js` and mount `backend/routes/erpnextWebhookRoutes.js`.

### Step 3: Admin Dashboard Metrics Aggregation & Coupon Controllers
1. Create `backend/controllers/adminDashboardController.js`:
   * Aggregates completed orders for selected time range: Gross sales in SAR, total order count, average order value.
   * Counts pending fulfillment items (`confirmed`, `processing`), open returns, new inquiries.
   * Queries products with variant warehouse stocks $\le 5$ units.
2. Create `backend/controllers/couponController.js`:
   * `validateCoupon`: Evaluates cart subtotal against minimum spend and expiration date, computes discount.
   * `adminListCoupons`, `adminCreateCoupon`, `adminDeleteCoupon`.
3. Create `backend/controllers/teamController.js`:
   * Staff listing and role management (`manager`, `employee`).
4. Create `backend/tests/admin.test.ts`:
   * Tests: Dashboard metrics aggregation math, coupon discount calculation (pre-VAT deduction), ERPNext HMAC signature verification, and team permission guards against `setup.ts`.

### Step 4: Master Admin Dashboard View (`AdminDashboardView.vue`)
1. Rebuild `frontend/src/views/admin/AdminDashboardView.vue` matching Stitch `6fdc0c2a...`:
   * Time range pills: `Today`, `Last 7 Days`, `Last 30 Days`, `All Time`.
   * Metric cards: Gross Sales in SAR, Total Orders, Average Order Value.
   * Action badges: Orders to Pack, Pending Returns, New Inquiries.
   * Low-Stock Alert Table with quick links to product editor.

### Step 5: Commercial Hubs (Promotions, Inquiries, Returns, CRM)
1. Create `frontend/src/views/admin/AdminPromotionsView.vue` matching Stitch `93c8040f...`:
   * Coupon table with code, discount badge, usage count, expiration date, and create modal.
2. Create `frontend/src/views/admin/AdminInquiriesView.vue` matching Stitch `6a6fd050...`:
   * Customer inquiry table with name, phone, message preview, and attachment download links.
3. Create `frontend/src/views/admin/AdminReturnsView.vue` matching Stitch `ef94a530...`:
   * Return requests review table with photo inspection modal and "Approve Pickup" / "Issue Credit" buttons.
4. Create `frontend/src/views/admin/AdminUsersView.vue` matching Stitch `376b17f2...`:
   * Customer directory with order count, total spend, and contact details.

### Step 6: Store Settings & Team Permissions (`AdminSettingsView.vue` & `AdminTeamView.vue`)
1. Create `frontend/src/views/admin/AdminSettingsView.vue` matching Stitch `1f1d3558...`:
   * Shipping Thresholds card (Free delivery minimum spend, flat rate).
   * ERPNext Integration card (URL, API Key, Secret, Test Ping button).
2. Create `frontend/src/views/admin/AdminTeamView.vue` matching Stitch `ee8293fd...`:
   * Staff list with `Manager` and `Employee` badges.
   * Invite staff member modal with email and role selection.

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
1. **Master Admin Dashboard**:
   * Open `http://localhost:5173/admin` as a manager.
   * Verify metric cards (Gross Sales in SAR, Total Orders) reflect completed test purchases.
   * Confirm low-stock table lists products with $\le 5$ units.
2. **Promotions & ZATCA Coupon Math**:
   * In `/admin/promotions`, create coupon `SPECIAL10` (10% off, min spend 200 SAR).
   * Open `/cart` with 1,150 SAR (VAT-inclusive) of products, apply `SPECIAL10`.
   * Confirm payable total discounts by 10% to `1,035.00 SAR`, and included VAT updates dynamically using live `taxRatePercent`.
3. **ERPNext Inbound Webhook**:
   * Send test POST request to `/api/webhooks/erpnext/inventory` with updated stock counts.
   * Confirm product variant inventory reflects the new stock without server reload.
4. **Team Permissions Boundary**:
   * Log in as an `employee` account.
   * Confirm `/admin/products` and `/admin/orders` are fully accessible.
   * Navigate to `/admin/settings` $\rightarrow$ verify access is blocked and redirects cleanly.

---

## 5. Negative Constraints (Strict Guardrails)
* **NO Pretentious Corporate Roles**: Staff roles are strictly `manager` and `employee` per **The Abyat Model** (Section 2.7 of `GEMINI.md`).
* **NO Tightly-Coupled ERP Code**: Webhooks and listeners must operate independently via `ErpnextSyncService`, never breaking e-commerce operations if ERPNext is unreachable.
* **NO Database Pollution**: Automated tests execute strictly against `mongodb-memory-server` via `setup.ts`.
* **NO Tailwind CSS**: Strictly scoped CSS (`<style scoped>`) + CSS variables in `main.css`.
* **NO Rounded Corners**: Strict 90° geometric edges (`border-radius: 0px`).

---

## 6. Step 8: Living Documentation Updates (Post-Verification)
Upon passing machine gates and user verification:
1. Update `.agents/sources/codebase-map.md`: Mark Phase 07 files as `[REFACTORED - PHASE 07]`.
2. Update `roadmap.md`: Mark Phase 07 as completed.
