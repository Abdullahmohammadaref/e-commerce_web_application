# Technical Specification: Phase 07 — Advanced Admin Operations, Promotions, Team Roles & ERPNext Hooks
**Target Phase**: `Phase 07` of 08 (Single-Provider Architecture)
**Artifact Path**: `specs/phase07_advanced_admin_and_erpnext.md`
**Revision**: 3 (2026-12-06 — aligned with Single-Provider Phase 05 Moyasar + OTO, Phase 06 claims, and `GEMINI.md` `.ts` backend rules)
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`, `specs/phase05_checkout_and_orders.md`, `specs/phase06_customer_portal_and_support.md`

---

## 1. Goal & Technical Scope

Deliver the executive admin dashboard, promotions & single-use store-credit vouchers, returns & warranty execution (using Phase 05's Moyasar + OTO services), inquiries desk, CRM, staff team permissions, and decoupled ERPNext integration contracts:
1. **Master Admin Dashboard (`AdminView.vue` upgraded in-place)**: Stitch `6fdc0c2a...` with gross SAR sales (from frozen order snapshots), order count, AOV, Orders to Pack, **Needs Attention** orders (from Phase 05), Open Returns/Warranties, New Inquiries, low-stock warnings ($\le 5$ units across active warehouses), and time filters (`Today`, `7D`, `30D`, `All`).
2. **Promotions & Coupon Hub (`AdminPromotionsView.vue`)**: Stitch `93c8040f...` for percentage/fixed promo codes (min spend, max uses, expiry) **plus single-use `store_credit` vouchers** (`maxUses: 1`, `isStoreCredit: true`) generated when resolving returns/warranties. Under Option B, discounts reduce the payable product total first and ZATCA VAT extracts dynamically from `StorefrontSettings.taxSettings.taxRatePercent`.
3. **Grounded Staff Roles & Permissions (`AdminTeamView.vue`)**: Stitch `ee8293fd...` enforcing `admin`, `manager`, and `employee` roles (zero inflated corporate titles).
4. **Future-Proof ERPNext Integration Contracts**:
   * Inbound webhook `POST /api/webhooks/erpnext/inventory` (`x-erpnext-signature` HMAC-SHA256) updating variant `warehouseStock`.
   * Outbound `ErpnextSyncService` Sales Order payload builder.
   * **Upgrade existing `AdminBusinessSettingsView.vue`** (`/admin/settings/business`) to add the ERPNext Integration card (URL, API Key, Secret, Test Ping — silent when unconfigured). Do **not** create a duplicate `AdminSettingsView.vue`.
5. **Admin Returns & Warranty Portal (`AdminReturnsView.vue`)**: Stitch `ef94a530...` separating 15-day Returns from 5-year Warranties:
   * **15-Day Return Resolution (`type: 'return'`)**:
     * *Return Pickup*: Calls **`OtoCarrierAdapter.createReturnShipment`** (implementing `POST /rest/v2/createReturnShipment` per `oto-shipping` skill with `parentOrderId`, storing OTO's returned reverse `trackingUrl` verbatim), gracefully falling back to manual pickup instructions if OTO is disabled/unconfigured.
     * *Money Back*: Calls Phase 05's `refundService.refundOrderPayment(order, ...)` via **Moyasar** (or `StorePickupPayAdapter` for pay-at-store), with **Manual Refund** fallback (bank transfer reference, cash at store, or auto-generated single-use **`store_credit`** coupon) + credit note `CN-...` and optional `restock` checkbox (default `false` until inspected).
   * **5-Year Warranty Resolution (`type: 'warranty'`)**:
     * **Never calls Moyasar or any payment gateway.**
     * Options: **Repair**, **Replacement Shipment** (dispatched via OTO/manual carrier with zero payment), **Single-Use Store Credit Voucher**, or **Manual IBAN Bank Transfer** (via `refundService` manual mode with credit note if refunding money).
6. **Customer Inquiries Desk (`AdminInquiriesView.vue`)**: Stitch `6a6fd050...` to review Phase 06 inquiries and download attachments.
7. **Customer Directory & CRM (`AdminUsersView.vue`)**: Stitch `376b17f2...` showing customers, order count, and total spend.
8. **Dynamic XML Sitemap & Robots.txt (`/sitemap.xml`, `/robots.txt`)**.
9. **Operator Manuals (`docs/operations/`)**: Add `erpnext-integration.md` and update `returns-and-warranties.md` with OTO return pickup + store-credit procedures.

---

## 2. Exact File Manifest
*(Per `GEMINI.md` §1, ALL new backend modules MUST be `.ts` files inside `backend/src/`.)*

### A. Files to Create
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/admin.ts` | TS contracts for DashboardMetrics, Coupons (incl. `isStoreCredit`), ERPNext webhooks, Return/Warranty Admin DTOs, TeamMembers. |
| `backend/src/models/coupon.model.ts` | Mongoose schema (`code`, `discountType`, `discountValue`, `minOrderAmount`, `maxUses`, `usedCount`, `expiresAt`, `isActive`, `isStoreCredit`, `issuedForClaim`). |
| `backend/src/services/erpnext/ErpnextSyncService.ts` | HMAC verification, inbound SKU stock sync, outbound Sales Order builder, connection ping. |
| `backend/src/controllers/adminDashboardController.ts` | Sales/order/AOV aggregation, `needsAttention`, open claims, low stock ($\le 5$). |
| `backend/src/controllers/couponController.ts` | `validateCoupon`, `issueStoreCreditCoupon`, admin CRUD. |
| `backend/src/controllers/adminReturnController.ts` | List claims, approve OTO/manual return pickup, refund via Moyasar or manual/`store_credit`, resolve warranty (repair/replacement/credit/IBAN), reject. |
| `backend/src/controllers/adminInquiryController.ts`, `adminUserController.ts`, `erpnextWebhookController.ts`, `teamController.ts`, `seoController.ts` | Admin inquiries + attachment download, CRM users, ERPNext webhook, team management, dynamic `/sitemap.xml` & `/robots.txt`. |
| `backend/src/routes/adminDashboardRoutes.ts`, `couponRoutes.ts`, `adminReturnRoutes.ts`, `adminInquiryRoutes.ts`, `adminUserRoutes.ts`, `erpnextWebhookRoutes.ts`, `teamRoutes.ts` | RBAC-guarded Express routers. |
| `backend/tests/admin.test.ts` | Isolated tests via `setup.ts`: dashboard math, Option B ZATCA coupon discount, single-use `store_credit` voucher, Moyasar return refund + OTO `createReturnShipment` (stubbed fetch), warranty non-gateway resolution, ERPNext HMAC, role guards. |
| `frontend/src/types/admin.ts` | Client TS contracts. |
| `frontend/src/views/admin/AdminPromotionsView.vue`, `AdminUsersView.vue`, `AdminInquiriesView.vue`, `AdminReturnsView.vue`, `AdminTeamView.vue` | Commercial admin hubs (Stitch `93c8040f...`, `376b17f2...`, `6a6fd050...`, `ef94a530...`, `ee8293fd...`). |
| `docs/operations/erpnext-integration.md` | ERPNext setup & webhook runbook. |

### B. Files to Modify
* `frontend/src/views/admin/AdminView.vue` (upgraded in-place into Master Dashboard Stitch `6fdc0c2a...`)
* `frontend/src/views/admin/AdminBusinessSettingsView.vue` (add ERPNext card; **no duplicate `AdminSettingsView.vue`**)
* `frontend/src/components/admin/AdminLayout.vue` (sidebar links for Promotions, Returns, Inquiries, Customers, Team)
* `backend/src/services/shipping/OtoCarrierAdapter.ts` & `MockCarrierAdapter.ts` (implement `createReturnShipment`)
* `backend/src/services/cartPricingService.ts` & `frontend/src/stores/cartStore.ts` (server/client coupon discount + Option B VAT extraction)
* `backend/index.js`, `frontend/src/router/index.js`, `docs/operations/returns-and-warranties.md`

---

## 3. Verification & Guardrails
* Full `GEMINI.md` §4 gate + human acceptance script (Dashboard metrics, Option B coupon math, OTO return pickup + Moyasar refund, single-use `store_credit` warranty voucher, ERPNext HMAC webhook, employee vs manager/admin route blocks).
* **NO new `.js` files in legacy backend folders**, **NO duplicate `AdminSettingsView.vue`**, **NO gateway calls for warranties**, **NO tightly-coupled ERP code**, **NO Tailwind / rounded corners**, **NO pretentious corporate roles**.
* Post-verification: update `.agents/sources/codebase-map.md`, `roadmap.md`, and `docs/operations/*`.
