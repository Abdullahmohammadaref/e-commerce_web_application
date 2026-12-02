# Master Development Roadmap: Karizma Middle East
**Architecture**: Vue 3 SPA (Composition API) + Scoped CSS + Node.js/Express + MongoDB + Pluggable Adapters  
**Design Standard**: Strict 90° Geometry (`rounded-none`, 0px radius) · Light Practical Store Aesthetic (The Abyat / Dayzer Standard)

---

## 1. Master Screen Allocation Table

This table maps every screen and state across your Stitch canvas into its implementation phase:

| Phase | Phase Name | Stitch Canvas Labels Covered |
| :--- | :--- | :--- |
| **Phase 01** | **Foundation, Shell & Test Harness** *(Completed)* | Global Layout Shell, `Component: Mobile Accordion Footer`, Design System CSS Variables, RTL/LTR Switcher, Semantic App Shell & Accessibility Baseline. |
| **Phase 02** | **Authentication & Role Security** *(Completed)* | `Login_or_register_page`, `account password missing state`, `Admin Portal Login` (`/admin/login`), Guest Checkout Session Engine. |
| **Phase 03** | **Catalog Taxonomy, Dynamic Specs & Product CRUD** *(Completed)* | `home_page`, `cataluge_page`, `all_products_page`, `category_products_page`, `catalouge_categories_page`, `all_categories_page`, `all_brands_page`, `specific_brand_page`, `browsing_bar_missing_state`, `responsive_browsing_sidebsar_with burger_for_phone_missing_state`, `live_searching_missing_state`, `search_match_found_page`, `no_search_match_found_page`, `all_filters_missing_state`, `all_filterss_missing_content_responsive_phone`, `filter_dropdown_missing_state`, `sorting_droptdown_missing_state`, `Taxonomy, Categories & Brands Hub` (`/admin/categories`), `Product Specification Editor` (`/admin/products/new`), `Products & Inventory Table` (`/admin/products`), Settings & Warehouses (`/admin/settings/business`), Bilingual Catalog SEO (`@unhead/vue`: canonical links & `BreadcrumbList` JSON-LD). |
| **Phase 04** | **PDP, Cart & Wishlist Engine** *(Completed)* | `dedicated_porduct_page`, `shopping_cart_page`, `Empty Shopping Cart Page`, `quci_shopping_cart_view_missing_state`, `added_to_cart_missing_state`, `wichlist_page`, `Empty Wishlist Page`, `quick_witchlist_view_missing_state`, `added_to_wichlist_missing_state`, `Share Wishlist Modal State`, Product Rich Snippets (JSON-LD) & OpenGraph WhatsApp Preview. |
| **Phase 05** | **Checkout, Moyasar Rails & Orders** *(Completed)* | `checkout_page` (with Guest Checkout), `sucess_order_page`, `Payment Unsuccessful / Order Recovery Page`, `Orders & Logistics Hub` (`/admin/orders`), `Order Fulfillment Detail` (`/admin/orders/KZ-94821`). |
| **Phase 06** | **Customer Portal, Returns & Support** | `account_page`, `Karizma Middle East - Account Settings (Mobile)`, `my_profile_dropdowns_missing_state`, `sdd_or_edit_adddress_missing_state`, `orders_page`, `Empty Orders Page`, `Order Details & Live Tracking` (`/account/orders/KZ-94821`), `Return & Warranty Claim Page`, `contact_us_page`, `faq_page`, `faq_live_autosearch_complete_missing_state`, `legal_pages`, `404_page`. |
| **Phase 07** | **Admin Operations, CMS & ERPNext** | `Master Admin Dashboard` (`/admin`), `Customer Directory & CRM` (`/admin/users`), `Customer Inquiries Desk` (`/admin/inquiries`), `Promotions & Coupon Hub` (`/admin/promotions`), `Returns & Warranty Portal` (`/admin/returns`), `Store Configuration & Integrations` (`/admin/settings/business`), `Administrative Staff & Permissions` (`/admin/settings/team`), `Storefront Visual Customizer` (`/admin/settings/storefront`), ERPNext Webhook Hooks, Dynamic XML Sitemap & Robots.txt Engine. |

---

## 2. Phase-by-Phase Technical Specifications & Verification Gates

---

### Phase 01: Foundation, Shell & Isolated Test Harness (COMPLETE)
* **Objective**: Establish the non-negotiable verification gates, global CSS variables, App layout shell, and isolated in-memory test runner so future phases have zero risk of database pollution.
* **Backend Deliverables**:
  * Set up `vitest` with `mongodb-memory-server` in `backend/`.
  * Baseline test verifying isolated connection, document write, and clean teardown.
  * Core TypeScript interfaces (`Product`, `Order`, `BilingualText`).
* **Frontend Deliverables**:
  * CSS custom properties in `src/assets/main.css` (`--kz-color-gold`, `--kz-color-obsidian`, `--kz-radius-none: 0px`).
  * Master `App.vue` layout with persistent announcement bar, Karizma logo header, RTL/LTR toggle, and accordion footer.

---

### Phase 02: Authentication, Role Security & Guest Session Engine (COMPLETE)
* **Objective**: Provide secure staff authentication for Admin, customer login/registration, and an anonymous guest session engine for zero-friction purchasing.
* **Backend Deliverables**:
  * User Mongoose model updated with 4-tier RBAC roles: `customer`, `employee`, `manager`, `admin`.
  * Admin JWT auth endpoints (`POST /api/auth/admin-login`).
  * Customer auth & profile endpoints (`/api/auth/register`, `/login`, `/set-password`, `/me`, `/profile`).
  * Guest Session middleware: Issues signed anonymous session token (`guestId`) so unauthenticated users can save items and checkout without an account.
* **Frontend Deliverables**:
  * `/admin/login`: Staff login portal with role routing.
  * `/login` & `/register`: Split 50/50 customer auth portal with visual strength meter and password setup modal.

---

### Phase 03: Dynamic Homepage, Catalog Taxonomy & Product CRUD (COMPLETE)
* **Status**: Complete & Verified (`57` Vitest unit/integration tests passing across 5 isolated suites, frontend & backend `tsc --noEmit` clean, Oxlint & ESLint 0 errors, Vite production bundle clean).
* **Objective**: Build the dynamic catalog engine pairing the Admin Console with the Storefront Catalog, Dynamic Faceted Filtering, Business Settings, and Search.
* **Backend Deliverables**:
  * Bilingual `Category` (2-tier hierarchy: `category` $\rightarrow$ `subcategory` with `specTemplate` inheritance + `excludedAttributes`), `AttributeDefinition` (dynamic spec registry + collision-safe keys + swatch colors), `Brand`, `Warehouse`, and `Product` (dynamic `specs` array + SKU `variants` with `variantSpecs` and `warehouseStock`).
  * `StorefrontSettings` singleton model (`heroSlides`, `announcementBar`, `promoBar`, `categoryShelves`, `showMultiWarehouseStock`, `shippingSettings` with `freeShippingEnabled`/`freeShippingThreshold`/`flatShippingFee`, `taxSettings` with `taxRatePercent` default `15` & `priceIncludesVat: true`, and `draft` subdocument).
  * Endpoints: `GET /api/products` (disjunctive dynamic faceting via `catalogFacetService.js`), `GET /api/products/:idOrSlug` (with `optionalAuth` & `410` unavailable guard for non-staff inactive products), `GET /api/categories/tree` & `effective-template`, `GET/POST/PUT/DELETE /api/attributes`, `GET/POST/PUT/DELETE /api/settings/warehouses`, `PUT /api/settings/storefront/operations`, Multer + Sharp WebP/PDF uploads across products, categories, and brands.
* **Frontend Deliverables**:
  * Homepage (`/`): Dynamic hero slider, featured product carousel, dynamic category shelves, partner brand strip, trust pillars, `?preview=true` staff preview banner, canonical URL & Store JSON-LD.
  * Storefront Catalog (`CatalogueView.vue`, `CategoriesHubView.vue`, `BrandsHubView.vue`, `SearchView.vue`): Unified discovery pages with quick toolbar popovers, `FiltersDrawer.vue`, `MobileFiltersModal.vue`, dynamic `BreadcrumbList` JSON-LD & canonical links.
  * Navigation: `MegaMenu.vue`, `SideBar.vue`, and `SearchModal.vue`.
  * Admin Console: `AdminProductsView.vue`, `AdminProductEditView.vue`, `AdminCategoriesView.vue`, `AdminStorefrontCmsView.vue`, and `AdminBusinessSettingsView.vue` (**Settings** page managing Store, Tax & Shipping settings + Warehouses).

---

### Phase 04: Product Detail Page (PDP), Cart & Wishlist Engine (COMPLETE)
* **Status**: Complete & Verified (`63` Vitest unit/integration tests passing across `6` isolated suites including `cart.test.ts`, frontend & backend `tsc --noEmit` clean, Oxlint & ESLint 0 errors, Vite production bundle clean).
* **Objective**: Deliver the full product detail, cart management, and accountless wishlist/cart sharing experience driven by Phase 03's dynamic attributes, dynamic warehouses, configurable shipping, and VAT-inclusive tax rate (`Option B`).
* **Backend Deliverables**:
  * Cart & Wishlist session endpoints (`/api/cart/*`, `/api/wishlist/*`) built as strict `.ts` modules inside `backend/src/` (`cart.model.ts`, `wishlist.model.ts`, `cartPricingService.ts`, `cartController.ts`, `wishlistController.ts`, `cartRoutes.ts`, `wishlistRoutes.ts`), plus public `activeOnly=true` query support on `/api/settings/warehouses` and exposed `x-guest-session` CORS header: Adding/removing items, validating stock across active `Warehouse` records (`warehouseStock`), dynamic shipping calculation from `StorefrontSettings.shippingSettings`, dynamic Option B VAT extraction from `StorefrontSettings.taxSettings.taxRatePercent`, `410` inactive-item detection, and share link token generation (`SharedCartModel` snapshots + live `WishlistModel` tokens).
* **Frontend Deliverables**:
  * Strictly typed Pinia stores & types: `cartStore.ts` (replacing legacy `cartStore.js`), `wishlistStore.ts`, `toastStore.ts`, `authStore.ts` guest session capture helpers, `types/cart.ts`, and extended `translations.ts`.
  * Product Detail Page (`views/ProductView.vue` at `/product/:idOrSlug`): Gallery + zoom preview lightbox, dynamic option selectors (`variantAxis` attributes & color swatches), live SKU/price/warehouse stock (`showMultiWarehouseStock`), dynamic technical specs table, PDF spec-sheet download, `@unhead/vue` Product + Breadcrumb JSON-LD & OpenGraph tags, related products shelf, and `410` unavailable vs `404` states.
  * Slide-over Drawers & Modals: `CartDrawer.vue` (conditional Free Express Shipping progress bar, stock-clamped `IncrementOrDecrementButton` steppers, Option B VAT totals), `WishlistDrawer.vue` (Move to Cart, Add All to Cart, live stock badges), `ShareModal.vue`, and floating `ToastNotification.vue`.
  * Storefront Views: `CartView.vue` (2-column layout, Option B ZATCA VAT breakdown reading live `taxRatePercent`, shipping status, Tabby installment teaser, promo input UI, Share Cart trigger, empty state + recommended shelf), `WishlistView.vue`, `SharedWishlistView.vue` (`/wishlist/share/:token` & `/cart/share/:token` with *"Copy All to My Cart"* and disabled unavailable cards), and `CheckoutPlaceholderView.vue` (`/checkout`). Also wired `ItemCard.vue` heart toggle (with zero card visual changes), `NavBar.vue` drawer triggers, `App.vue`, and `router/index.js`.

---

### Phase 05: 3-Step Checkout, Moyasar Payment Rails & Admin Orders Pipeline (COMPLETE)
* **Status**: Complete & Verified (`105` Vitest unit/integration tests passing across `9` isolated suites — new `order.test.ts` (15), `payment.test.ts` (15), `checkout_support.test.ts` (12) — frontend & backend `tsc --noEmit` clean (`.vue` files are not type-checked: `vue-tsc` is incompatible with TypeScript 7), Oxlint & ESLint 0 errors, Prettier clean, Vite production bundle clean). Spec: `specs/phase05_checkout_and_orders.md` (rev 2). Human acceptance script (spec §6) pending with the owner.
* **Objective**: Complete the transaction lifecycle supporting Guest Checkout, Saudi National Address validation, Moyasar payment rails, and real-time admin order fulfillment.
* **Backend Deliverables**:
  * Pluggable `PaymentService` with method routing: `MoyasarAdapter` (payment intents; Mada, Visa/Mastercard, Apple Pay), `MockPaymentAdapter` (dev/tests, never in production) and `StorePickupPayAdapter` (pay at the store); every adapter supports `refundPayment` and passes one shared contract suite. PayPal removed.
  * `ShippingService` (pickup free, free above threshold, flat fee — VAT-inclusive) + `CarrierProvider` (`ManualCarrierAdapter`, `MockCarrierAdapter`); VAT is extracted from items + shipping by one shared totals function.
  * Order creation endpoint (`POST /api/orders`) supporting both authenticated users and **Guest Checkout** without account takeover (single-use claim tokens; existing emails never get a token or JWT), idempotent `checkoutAttemptId`, atomic per-warehouse stock reservation (30-minute hold for card payments, swept every 5 minutes), and frozen pricing/VAT/invoice snapshots.
  * Order status pipeline (spec §2.1): `pending_payment` $\rightarrow$ `confirmed` $\rightarrow$ `processing` $\rightarrow$ `shipped` / `ready_for_pickup` $\rightarrow$ `delivered` (shown as *Collected* for pickup), plus `cancelled` (manager-only after confirmation; refund through the recorded provider, stock release, credit note).
  * Admin order management endpoints: listing with filters/search/counts, status transitions, carrier tracking, mark paid & collected, cancellation; Moyasar webhook; national address lookup with cache and rate limit; ZATCA Phase 1 TLV QR invoices; transactional email (SMTP / mock).
* **Frontend Deliverables**:
  * Enclosed 3-Step Checkout (`views/CheckoutView.vue`):
    * **Step 1:** Saudi National Address (SPL short code input `RRRD2929`, building, street, access notes).
    * **Step 2:** Fulfillment method (Express Delivery vs. Store Branch Pickup).
    * **Step 3:** Moyasar payment form (Mada, Apple Pay, credit card) or pay at the store; mock Approve/Decline panel in development.
  * Payment return (`views/CheckoutCallbackView.vue`), tracking (`views/OrderDetailView.vue`), printable invoice / credit note (`views/InvoiceView.vue`), and account claim (`views/AccountClaimView.vue`).
  * Order Success Page (`views/OrderSuccessView.vue`): sequential order number (`KZ-100001`), ZATCA QR invoice link, tracking link, set-password box for new accounts.
  * Payment Failed Page (`views/OrderFailedView.vue`): Decline reason, retry button, switch payment method.
  * Admin Orders Hub (`views/admin/AdminOrdersView.vue`) & Order Fulfillment Detail (`views/admin/AdminOrderDetailView.vue`).

---

### Phase 06: Order Tracking, Customer Portal, Returns & Support
* **Objective**: Implement post-purchase customer self-service, SMSA shipment stepper, 14-day MOC returns, FAQ technical help, and customer inquiry uploads.
* **Backend Deliverables**:
  * Customer orders endpoint (`GET /api/account/orders`, `GET /api/account/orders/:id`).
  * Shipment tracking status endpoint simulating SMSA milestone updates.
  * Return & warranty claim submission endpoint (`POST /api/account/orders/:id/return`) with photo attachments.
  * Customer Inquiry upload endpoint (`POST /api/inquiries`, controller `inquiryController.js`) handling multipart PDF/image attachments up to 25MB in `uploads/inquiries/`.
* **Frontend Deliverables**:
  * User Profile & Account Settings (`views/AccountProfileView.vue`), Saved Address Modal (`components/account/AddressModal.vue`), My Orders Hub (`views/OrdersView.vue`), Order Details & Tracking (`views/OrderDetailView.vue`), Return & Warranty Claim (`views/ReturnWarrantyView.vue`).
  * Contact & Store Branches Page (`views/ContactView.vue`): Store hours, map, WhatsApp hotline, and simple customer attachment upload (`"Attach File / Photo (Optional)"`).
  * FAQ & Technical Help (`views/FaqView.vue`), Legal Policy Center (`views/LegalPolicyView.vue`), and upgraded `404View.vue`.

---

### Phase 07: Advanced Admin Operations, Coupons & ERPNext Hooks
* **Objective**: Finalize commercial administrative tools including customer inquiry review, coupon vouchers, team role permissions, and future-proof ERPNext webhook contracts.
* **Backend Deliverables**:
  * Inquiries review endpoint (`GET /api/admin/inquiries`, download attached customer files).
  * Promotions & Coupons engine (`POST/PUT /api/admin/promotions`): Percentage discounts, promo codes, minimum spend thresholds.
  * Staff permission verification across `employee`, `manager`, and `admin` roles.
  * ERPNext integration hooks: Clean REST webhook listener (`POST /api/webhooks/erpnext/inventory`) and order push hook (`POST /api/webhooks/erpnext/order-sync`).
* **Frontend Deliverables**:
  * Admin Operations Views (`AdminUsersView.vue`, `AdminInquiriesView.vue`, `AdminPromotionsView.vue`, `AdminReturnsView.vue`, `AdminTeamView.vue`), expanding Master Dashboard (`AdminView.vue`) charts and extending **Settings** (`/admin/settings/business`).

---

## 3. Deferred / Cross-Phase Architectural Backlog (Must Complete Before Launch)

* **Smart Spec-Aware Catalog Search (`backend/controllers/productController.js`, `SearchModal.vue`, `SearchView.vue`)**:
  * **Current Gap**: `/api/products/search?q=...` currently runs regex matching only on `name.ar`, `name.en`, `description.ar`, `description.en`, and `slug`. Customer intent queries by specification values (e.g., `"500W"`, `"3000K"`, `"IP65"`, `"75mm"`, SKU codes) or everyday Arabic/English room terms (`حمام`, `bathroom`, `حديقة`, `garden`) fail unless those exact words appear in the product title or description.
  * **Required Upgrade (Schedule Mid-Phases / Before Launch)**:
    1. Index and search `specs`, `opticalSpecs`, `variants.sku`, and `variants.variantSpecs` inside `/api/products/search` and the catalog facet engine.
    2. Parse common unit intents cleanly (e.g., `"500W"` $\rightarrow$ `wattage = 500`, `"3000K"` $\rightarrow$ `cct = 3000K`, `"IP65"` $\rightarrow$ `ip_rating = IP65`) plus bilingual room/environment synonyms (`حمام` / `bathroom`, `حديقة` / `garden`, `outdoor` / `خارجي`).
    3. Route `/search?q=...` through the unified facet filter & sort experience (`CatalogueView.vue` / `catalogFacetService.js`) so buyers searching technical values land directly on matching products with dynamic filters enabled.
    4. Support global Tier-1 `environment` / `room` / `ip_rating` facets (and optional `secondaryCategories` on `Product` if needed for cross-aisle items) while keeping every category strictly single-parent.
