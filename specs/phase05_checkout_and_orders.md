# Technical Specification: Phase 05 — 3-Step Checkout, Moyasar Payment Rails & Admin Orders Pipeline
**Target Phase**: `Phase 05` of 07  
**Artifact Path**: `specs/phase05_checkout_and_orders.md`  
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`

---

## 1. Goal & Technical Scope

The goal of Phase 05 is to complete the transactional and fulfillment lifecycle of Karizma Middle East, connecting the customer checkout funnel with Saudi payment rails, carrier logistics, and the staff management console:
1. **Enclosed 3-Step Checkout Funnel (`CheckoutView.vue`)**: Rebuild into Stitch `checkout_page` (`62a8bd7c...`):
   * **Step 1 (Customer & Delivery Address)**: Smart Hybrid KSA Address Form. City dropdown, District, Street description, Full Name, Email, and Mobile Number (accepting `05xxxxxxxx` or `+9665xxxxxxxx`). Includes a 1-click shortcut for shoppers with an SPL Short Code (e.g. `JDBE7843`) to auto-fill City and District. Zero friction, 100% carrier API compliant.
   * **Step 2 (Fulfillment Method)**: Choice between Express Delivery (reads configurable `StorefrontSettings.shippingSettings`: `freeShippingEnabled`, `freeShippingThreshold`, `flatShippingFee`) and Store Pickup (dynamically populated from active `Warehouse` records via `GET /api/settings/warehouses?activeOnly=true`, 0 SAR).
   * **Step 3 (Payment Rails)**: Moyasar Saudi rails (Mada, Apple Pay, Visa/Mastercard) and Pay at Store on Pickup (for store pickup).
2. **Pluggable Payment Service (Adapter Pattern)**: Implementing `PaymentProvider` interface from `GEMINI.md` 2.1:
   * `MoyasarAdapter`: Production/Sandbox integration with Moyasar API.
   * `StorePickupPayAdapter`: Confirms order for counter payment on store pickup.
   * `MockPaymentAdapter`: In-memory instant payment simulator used exclusively during automated tests and offline development.
3. **Automatic Account Creation & Direct Order Tracking**:
   * Placing an order automatically registers the customer (`role: 'customer'`, `isPasswordSet: false`).
   * Order confirmation email contains a secure signed direct tracking link (`/orders/track?id=KZ-94821&token=...`) allowing the customer to track their fulfillment status directly without requiring an upfront password.
   * Passwordless login via email verification code or 1-click password definition on the Order Success page (`a40f0e45...`).
4. **Clean 4-Step Fulfillment Pipeline**: Status transitions: `confirmed` (*Order Confirmed*) $\rightarrow$ `processing` (*Packing & Preparation*) $\rightarrow$ `shipped` (*Shipped via Courier*) $\rightarrow$ `delivered` (*Delivered*) (plus `cancelled`).
5. **ZATCA Phase 1 Electronic Invoicing & Tax Rate Immutability**: Automated tax invoice generation with official Karizma 15-digit VAT number, timestamp, configurable tax rate (`StorefrontSettings.taxSettings.taxRatePercent`, Option B VAT-inclusive extraction), and standard Base64 TLV QR code scannable by ZATCA inspection apps. **Every Order permanently snapshots `taxRatePercent`, `priceIncludesVat`, `subtotalBeforeTax`, `vatAmount`, and `total` at checkout time** so future government VAT changes take effect immediately for new orders without ever altering past orders or historical invoices.
6. **Admin Orders Management Console**:
   * Orders & Logistics Hub (`/admin/orders`, Stitch `4e50f5d2...`): Real-time order pipeline with status filters and quick search.
   * Order Fulfillment Detail (`/admin/orders/:orderId`, Stitch `162e8140...`): Customer address details, itemized variant specs, status transition buttons, SMSA tracking number assignment, and tax invoice download.

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Everyday Shopper / Friction-Free Checkout with Mada / Apple Pay
> **As an** everyday Saudi customer shopping without an account,  
> **I want** to enter my mobile number, city, and street, select Express Delivery, and pay with Mada or Apple Pay,  
> **So that** I complete my purchase in under 60 seconds without complex forms or forced account creation.

* **Scenario 1.1 (Address Entry with SPL Shortcut):**
  * **Given** a customer has 1,200 SAR of lighting products in their cart and clicks Checkout,
  * **When** they type their Name, Mobile (`0501234567`), and enter SPL code `JDBE7843`,
  * **Then** City (*Jeddah*) and District (*Ar Rabwah*) are populated automatically, and the free delivery badge displays: *"Free Express Delivery"*.
* **Scenario 1.2 (Mada Payment Execution):**
  * **Given** the customer reaches Step 3 (Payment),
  * **When** they submit valid Mada card details,
  * **Then** the payment is processed via `PaymentService`, stock is decremented from warehouse inventory, and the customer is redirected to `/checkout/success`.

### User Story 2: Jeddah Customer / Store Pickup with Pay on Pickup
> **As a** customer in Jeddah needing products quickly,  
> **I want** to select Store Pickup and choose "Pay on Collection",  
> **So that** I can pick up my order today from the store counter.

* **Scenario 2.1 (Store Pickup Flow):**
  * **Given** a customer selects *"Store Pickup"* and chooses an active Store Branch (e.g., `Jeddah1` from active `Warehouse` records) in Step 2,
  * **When** they proceed to Step 3,
  * **Then** shipping fee is 0 SAR, and the payment options include *"Pay at Store Counter on Pickup"*. Confirming places the order with status `confirmed`.

### User Story 3: Buyer / Direct Tracking & Optional Password Setup
> **As a** customer who completed a purchase,  
> **I want** to track my order from my email link without logging in, and have the option to set a password in 5 seconds,  
> **So that** I have full visibility of my delivery without account friction.

* **Scenario 3.1 (Order Success Page & Account Claiming):**
  * **Given** an order is completed,
  * **When** `/checkout/success` renders,
  * **Then** the page displays Order `#KZ-94821`, ZATCA QR code notice, and a 1-click password setup input. Entering a password sets it on their new account immediately.
* **Scenario 3.2 (Direct Link Tracking from Email):**
  * **Given** the customer clicks the tracking link in their email (`/orders/track?id=KZ-94821&token=...`),
  * **When** the page opens in an incognito window,
  * **Then** it displays the 4-step fulfillment status (*Confirmed* $\rightarrow$ *Processing* $\rightarrow$ *Shipped* $\rightarrow$ *Delivered*) and tax invoice download without prompting for login.

### User Story 4: Store Manager / Fulfillment & SMSA Waybill Assignment
> **As a** store manager or warehouse operator,  
> **I want** to view new orders in `/admin/orders` and assign an SMSA tracking number when shipped,  
> **So that** the customer receives live courier tracking updates automatically.

* **Scenario 4.1 (Order Processing & SMSA AWB Assignment):**
  * **Given** an order with status `confirmed` exists in `/admin/orders`,
  * **When** the manager opens `/admin/orders/:orderId`, changes status to `shipped`, and enters tracking number `SMSA-98124012`,
  * **Then** the order record updates, and the customer's tracking page immediately displays the live SMSA tracking button.

---

## 2. Exact File Manifest

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/order.ts` | Strict TypeScript contracts for Order, Address, Payment DTO, Shipping Calculation, and ZATCA Invoice. |
| `backend/src/services/payment/PaymentProvider.ts` | Abstract interface for pluggable payment providers (`createPayment`, `verifyPayment`). |
| `backend/src/services/payment/MoyasarAdapter.ts` | Production/sandbox Moyasar adapter (Mada, Apple Pay, Credit Card). |
| `backend/src/services/payment/StorePickupPayAdapter.ts` | Adapter for Pay at Store on Pickup. |
| `backend/src/services/payment/MockPaymentAdapter.ts` | In-memory payment simulator for automated offline tests. |
| `backend/src/services/payment/PaymentService.ts` | Unified payment dispatcher routing requests to the configured adapter. |
| `backend/src/services/shipping/ShippingService.ts` | Rule-based KSA shipping engine reading `StorefrontSettings.shippingSettings` (`freeShippingEnabled`, `freeShippingThreshold`, `flatShippingFee`) plus 0 SAR store pickup. |
| `backend/src/services/invoice/ZatcaInvoiceService.ts` | TLV Base64 QR code generator and ZATCA tax invoice data builder strictly reading the order's frozen `pricing` tax snapshot. |
| `backend/src/models/order.model.ts` | Strict TypeScript Mongoose Order schema inside `backend/src/` (`orderNumber`, `user` ref, `guestEmail`, `guestPhone`, `address`, `pickupWarehouseId`, `items` with price/tax/warehouse snapshots, `pricing` with `taxRatePercent`, `priceIncludesVat`, `subtotalBeforeTax`, `vatAmount`, `shippingFee`, `total`, `status`, `payment`, `shipping`, `trackingToken`). |
| `backend/src/controllers/orderController.ts` | Strict TypeScript controller (`createOrder` reusing `cartPricingService.ts`, `getOrderByTrackingToken`, `getOrderById`, `adminListOrders`, `adminUpdateStatus`). |
| `backend/src/routes/orderRoutes.ts` | Strict TypeScript Express router for `/api/orders/*`. |
| `backend/tests/order.test.ts` | Automated in-memory test suite verifying order creation, mock payment execution, stock deduction, shipping rule math, and ZATCA QR code generation using `backend/tests/setup.ts`. |
| `frontend/src/types/order.ts` | Client-side TypeScript contracts for Checkout Form, Address, Order, and Payment Payload. |
| `frontend/src/views/CheckoutView.vue` | Enclosed 3-Step Checkout View matching Stitch `62a8bd7c...` (replaces Phase 04 `CheckoutPlaceholderView.vue`). |
| `frontend/src/views/OrderSuccessView.vue` | Order confirmation view matching Stitch `a40f0e45...` with ZATCA invoice download and password claiming via `POST /api/auth/set-password`. |
| `frontend/src/views/OrderFailedView.vue` | Payment unsuccessful & recovery view matching Stitch `19a7a57af878...`. |
| `frontend/src/views/OrderDetailView.vue` | 4-step live fulfillment tracking view matching Stitch `7d627e52...` accessible via account or secure tracking token. |
| `frontend/src/views/admin/AdminOrdersView.vue` | Orders & Logistics Hub matching Stitch `4e50f5d2...` with status filter tabs and search. |
| `frontend/src/views/admin/AdminOrderDetailView.vue` | Order Fulfillment Detail matching Stitch `162e8140...` with status steppers and SMSA tracking input. |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `backend/models/purchase.model.js` | Replaced by `backend/src/models/order.model.ts`. Deprecated schema re-exports `OrderModel` to ensure backwards compatibility. |
| `backend/controllers/purchaseController.js` | Refactored to delegate to `backend/src/controllers/orderController.ts` using `PaymentService`. |
| `backend/routes/purchaseRoutes.js` | Mounts/forwards clean order endpoints `/api/orders`. |
| `backend/index.js` | Mounts `/api/orders` (`backend/src/routes/orderRoutes.ts`). |
| `frontend/src/App.vue` | Add `/checkout*` routes to `isMinimalLayout` so checkout uses enclosed layout without storefront navbar/footer chrome. |
| `frontend/src/stores/cartStore.ts` | Expose helper / clear state cleanly on order completion (`clearCart` / localStorage reset). |
| `frontend/src/router/index.js` | Replace `CheckoutPlaceholderView.vue` on `/checkout` with `CheckoutView.vue`; register `/checkout/success`, `/checkout/failed`, `/orders/track`, `/account/orders/:orderId`, `/admin/orders`, `/admin/orders/:orderId`. |

### C. Files to Delete:
* `frontend/src/views/CheckoutPlaceholderView.vue` (temporary Phase 04 placeholder replaced by `CheckoutView.vue`).

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & Order Data Model
1. Create `backend/src/types/order.ts` and `frontend/src/types/order.ts`.
2. Create `backend/src/models/order.model.ts`:
   * `orderNumber`: String (e.g. `KZ-94821`), unique indexed.
   * `user`: ObjectId ref `'User'`, required.
   * `contact`: `{ name: String, email: String, phone: String }`.
   * `fulfillment`: `{ type: 'express_delivery' | 'store_pickup', address: { city, district, street, splCode }, warehouseId: ObjectId, warehouseName: BilingualText }`.
   * `items`: Array of ordered variant items with snapshot unit price (VAT-inclusive), SKU, title, chosen dynamic attributes (`selectedSpecDisplays`), line VAT snapshot, and decremented warehouse source.
   * `pricing`: `{ taxRatePercent: Number, priceIncludesVat: Boolean, subtotalBeforeTax: Number, vatAmount: Number, shippingFee: Number, total: Number }` — **immutable snapshot frozen at checkout time** (calculated at order creation via live `StorefrontSettings.taxSettings.taxRatePercent` as `vatAmount = itemsTotal * (rate / (100 + rate))`). Never recalculated when global VAT settings later change.
   * `status`: Enum `['confirmed', 'processing', 'shipped', 'delivered', 'cancelled']`, default `'confirmed'`.
   * `payment`: `{ provider: 'moyasar' | 'store_pickup_pay' | 'mock', transactionId: String, method: String, paidAt: Date }`.
   * `shipping`: `{ carrier: String, trackingNumber: String, dispatchedAt: Date, deliveredAt: Date }`.
   * `trackingToken`: String (HMAC-signed random token for direct guest tracking).

### Step 2: Pluggable Payment Engine & Shipping Service
1. Create `backend/src/services/payment/PaymentProvider.ts`.
2. Create `backend/src/services/payment/MockPaymentAdapter.ts`:
   * Used for automated Vitest suites and offline development. Instantly confirms payment.
3. Create `backend/src/services/payment/MoyasarAdapter.ts`:
   * Production/sandbox integration verifying Mada, Apple Pay, and Card tokens.
4. Create `backend/src/services/payment/StorePickupPayAdapter.ts`:
   * Sets payment status to `pay_on_collection` for store counter payment.
5. Create `backend/src/services/payment/PaymentService.ts`:
   * Factory returning active adapter based on `PAYMENT_PROVIDER` environment variable (defaults to `mock` in tests/dev).
6. Create `backend/src/services/shipping/ShippingService.ts`:
   * Reads `StorefrontSettings.shippingSettings`: returns 0 SAR for store pickup; when `freeShippingEnabled` is `true` and total $\ge$ `freeShippingThreshold`, returns 0 SAR; otherwise returns `flatShippingFee`.
7. Create `backend/src/services/invoice/ZatcaInvoiceService.ts`:
   * Implements standard Tag-Length-Value (TLV) Base64 QR code encoding strictly from the persisted Order's `pricing.total` and `pricing.vatAmount` snapshot (Seller: "كاريزما الشرق الأوسط", VAT: `310123456700003`, Timestamp, Total, VAT).

### Step 3: Backend Order Controller, Routes & Automated Tests
1. Create `backend/src/controllers/orderController.ts`:
   * `createOrder`: Reuses `cartPricingService.ts` helpers to validate active-warehouse stock (`variants[].warehouseStock` matching active `Warehouse` records) and read live `StorefrontSettings.taxSettings.taxRatePercent` + `shippingSettings`, snapshots extracted VAT and totals immutably onto `order.pricing`, creates/resolves customer user (`isPasswordSet: false`) + returns claim session JWT when needed for post-purchase `POST /api/auth/set-password`, executes payment via `PaymentService`, decrements matching active `Warehouse` `variants[].warehouseStock[].quantity` & recalculates `product.stock`, clears `CartModel` (matching `userId` and/or `req.guestId`), and generates `trackingToken`.
   * `getOrderByTrackingToken`: Returns order details and invoice data for direct email links without requiring authentication.
   * `getOrderById`: Returns order for authenticated customer or admin.
   * `adminListOrders`: Returns paginated orders with status filters.
   * `adminUpdateStatus`: Updates fulfillment status (`processing`, `shipped`, `delivered`) and assigns carrier tracking number.
2. Mount in `backend/src/routes/orderRoutes.ts` (and `backend/index.js`).
3. Create `backend/tests/order.test.ts`:
   * Tests: Order creation, mock payment execution, stock deduction, shipping rule math, guest account creation, and ZATCA QR code generation against `setup.ts`.

### Step 4: Enclosed 3-Step Checkout View (`CheckoutView.vue`)
1. Update `frontend/src/App.vue` `isMinimalLayout` to include `/checkout*` routes and create `frontend/src/views/CheckoutView.vue` matching Stitch `62a8bd7c...` (deleting Phase 04's `CheckoutPlaceholderView.vue`):
   * Enclosed layout (header shows only Karizma logo + secure checkout lock icon, removing distracting navigation).
   * **Step 1 (Customer & Address)**:
     * Full Name, Email, Mobile Number (`+9665...`).
     * SPL Short Code shortcut pill (`JDBE7843`) with auto-population of City/District.
     * City dropdown, District, and Street description inputs.
   * **Step 2 (Fulfillment)**:
     * Card 1: Express Delivery (KSA) — dynamically displays Free Threshold or Standard Fee from `shippingSettings`.
     * Card 2: Store Pickup — dynamically lists active `Warehouse` store branches via `GET /api/settings/warehouses?activeOnly=true` (0 SAR).
   * **Step 3 (Payment)**:
     * Tabbed selector: Mada / Apple Pay / Credit Card (via Moyasar) vs. Pay at Store Counter.
   * Sticky Order Summary on the side reading `cartStore` (live item count, extracted VAT via `taxRatePercent`, shipping fee, VAT-inclusive total in SAR), clearing `cartStore` cleanly upon successful order placement.

### Step 5: Order Confirmation & Live Tracking Views
1. Create `frontend/src/views/OrderSuccessView.vue` matching Stitch `a40f0e45...`:
   * Order `#KZ-94821` confirmed banner.
   * ZATCA Phase 1 Tax Invoice preview with QR code and PDF download button.
   * Post-purchase account claiming card: Set password with visual strength indicator calling Phase 02's existing `POST /api/auth/set-password`.
   * Link to live tracking.
2. Create `frontend/src/views/OrderFailedView.vue` matching Stitch `19a7a57af878...`:
   * Clear decline reason and retry button.
3. Create `frontend/src/views/OrderDetailView.vue` matching Stitch `7d627e52...`:
   * 4-step live fulfillment stepper: *Order Confirmed* $\rightarrow$ *Processing* $\rightarrow$ *Shipped* $\rightarrow$ *Delivered*.
   * If shipped: SMSA tracking number badge with 1-click external tracking link.
   * Accessible via authenticated account OR direct tracking link (`/orders/track?id=...&token=...`).

### Step 6: Admin Orders & Logistics Console
1. Create `frontend/src/views/admin/AdminOrdersView.vue` matching Stitch `4e50f5d2...`:
   * Filter tabs: `All`, `Confirmed`, `Processing`, `Shipped`, `Delivered`.
   * Order matrix showing Order ID, Customer Name, City, Items count, Total SAR, and Status badge.
2. Create `frontend/src/views/admin/AdminOrderDetailView.vue` matching Stitch `162e8140...`:
   * Customer details, delivery address, ordered variant specifications.
   * Status transition buttons (*"Mark as Processing"*, *"Dispatch Order"*).
   * Carrier tracking input modal (e.g. entering SMSA AWB `#SMSA-89472198`).
   * ZATCA Tax Invoice viewer.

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
1. **Checkout Flow as Guest**:
   * Open `/cart` in an incognito window, click `CHECKOUT`.
   * Step 1: Enter Name, Mobile `0501234567`, SPL code `JDBE7843` $\rightarrow$ City/District auto-fill.
   * Step 2: Select *Express Delivery*.
   * Step 3: Choose Mada (mock payment) $\rightarrow$ click `Pay Now`.
2. **Order Success & Account Claiming**:
   * Page redirects to `/checkout/success` with Order `#KZ-94821`.
   * Confirm ZATCA QR code renders.
   * Enter password `Karizma@2026` in the claim account box $\rightarrow$ click Save $\rightarrow$ confirms account activated.
3. **Direct Email Link Tracking**:
   * Copy the direct tracking link (`/orders/track?id=KZ-94821&token=...`) into a new incognito window.
   * Confirm order status renders cleanly without requesting login.
4. **Admin Order Fulfillment**:
   * Open `http://localhost:5180/admin/orders`.
   * Find Order `#KZ-94821` $\rightarrow$ open detail $\rightarrow$ advance status to `shipped` with SMSA tracking number `SMSA-123456`.
   * Refresh the customer tracking window $\rightarrow$ confirms status displays *Shipped* with live SMSA link.

---

## 5. Negative Constraints (Strict Guardrails)
* **NO Forced Account Creation**: Anyone can complete checkout as a guest. Account creation is strictly automatic post-purchase.
* **NO Unfrozen Tax Rate on Past Orders**: Every order must persist `pricing.taxRatePercent` and `vatAmount` snapshots; changing VAT in Settings must include an automated Vitest assertion confirming old orders & ZATCA QR invoices remain unchanged while new orders immediately apply the updated rate.
* **NO Missing ZATCA QR**: Invoices must include standard Base64 TLV QR codes.
* **NO Database Pollution**: Automated tests execute strictly against `mongodb-memory-server` via `setup.ts` using `MockPaymentAdapter`.
* **NO Tailwind CSS**: Strictly scoped CSS (`<style scoped>`) + CSS variables in `main.css`.
* **NO Rounded Corners**: Strict 90° geometric edges (`border-radius: 0px`).

---

## 6. Step 8: Living Documentation Updates (Post-Verification)
Upon passing machine gates and user verification:
1. Update `.agents/sources/codebase-map.md`: Mark Phase 05 files as `[REFACTORED - PHASE 05]`.
2. Update `roadmap.md`: Mark Phase 05 as completed.
