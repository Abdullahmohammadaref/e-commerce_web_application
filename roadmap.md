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
| **Phase 05** | **Checkout, Moyasar, OTO Shipping & Orders** | `checkout_page` (Fulfillment-first + clean Map/SPL/Manual + Guest Checkout), `sucess_order_page`, `Payment Unsuccessful / Order Recovery Page`, `Orders & Logistics Hub` (`/admin/orders`), `Order Fulfillment Detail` (`/admin/orders/KZ-94821`), Moyasar + OTO APIs, Order Safety (Sweep/Refund Ledger/`delivery_failed`). |
| **Phase 06** | **Customer Portal, Returns & Support** | `account_page`, `Karizma Middle East - Account Settings (Mobile)`, `my_profile_dropdowns_missing_state`, `sdd_or_edit_adddress_missing_state`, `orders_page`, `Empty Orders Page`, `Order Details & Live Tracking` (`/account/orders/KZ-94821`), `Return & Warranty Claim Page`, `contact_us_page`, `faq_page`, `faq_live_autosearch_complete_missing_state`, `legal_pages`, `404_page`. |
| **Phase 07** | **Admin Operations, CMS & ERPNext** | `Master Admin Dashboard` (`/admin`), `Customer Directory & CRM` (`/admin/users`), `Customer Inquiries Desk` (`/admin/inquiries`), `Promotions & Coupon Hub` (`/admin/promotions`), `Returns & Warranty Portal` (`/admin/returns`), `Store Configuration & Integrations` (`/admin/settings/business`), `Administrative Staff & Permissions` (`/admin/settings/team`), `Storefront Visual Customizer` (`/admin/settings/storefront`), ERPNext Webhook Hooks, Dynamic XML Sitemap & Robots.txt Engine. |
| **Phase 08** | **Multi-Provider Switching & BNPL** | Add Tap & Geidea adapters, Tabby/Tamara BNPL, 4-gate `PaymentAvailabilityService`, `ProviderSettingsPanel`, 30-day gateway overlap counter, multi-carrier switching, and operator switching runbooks. |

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

### Phase 05: Fulfillment-First Checkout, Moyasar, OTO Shipping & Orders Pipeline (COMPLETE)
* **Status**: Complete & Verified (`79` Vitest tests passing across `10` isolated backend suites, backend & frontend `tsc --noEmit` clean, Oxlint & ESLint clean, Vite production build clean).
* **Objective**: Complete the transaction lifecycle using **one payment provider (Moyasar)** + pay-at-store and **one shipping provider (OTO)** + manual fallback, with Guest Checkout, Fulfillment-first Step 1 + clean two-way Map/SPL/Manual Address Finder, clickable OTO tracking URLs, automatic status sync, sweep/refund safety, ZATCA Phase 1 invoices, and operator manuals (`docs/operations/`).
* **Backend Deliverables**:
  * Single-provider `PaymentService`: `MoyasarAdapter` (mada, Visa/MC, Apple Pay, STC Pay), `MockPaymentAdapter` (dev/tests), `StorePickupPayAdapter` (pickup), plus `refundService` (re-check + ledger + credit notes + manual fallback) and `paymentReconciliationService` (30-min sweep).
  * `ShippingService` (fee calculation) + `OtoCarrierAdapter` (`createOrder`, `createShipment`, opaque `trackingUrl`, `carrierSyncService` polling/webhook, `ManualCarrierAdapter` fallback).
  * `AddressLookupService` (`spl,oto,osm` chain + two-way reverse geocode + manual verification) and structured `Warehouse` branch addresses.
  * Order creation (`POST /api/orders`), atomic per-warehouse stock reservation, sequential `KZ-`/`INV-`/`CN-`, ZATCA Phase 1 TLV QR invoices, SMTP/Mock transactional email, real `supportContact` + `staffAlertEmail`, and `delivery_failed` transitions.
* **Frontend Deliverables**:
  * Enclosed Checkout (`views/CheckoutView.vue`): Step 1 chooses **Express Delivery vs. Store Pickup** first; clean Map → Short Code → Manual address card + Saved Address picker; Step 3 Moyasar form (`Moyasar.init` fixed) or pay at store.
  * Callback (`CheckoutCallbackView.vue`), Success (`OrderSuccessView.vue`), Failed (`OrderFailedView.vue`), Tracking (`OrderDetailView.vue` with clickable OTO link), Invoice (`InvoiceView.vue`), Claim (`AccountClaimView.vue`), and Admin Orders (`AdminOrdersView.vue`, `AdminOrderDetailView.vue`).

---

### Phase 06: Order Tracking, Customer Portal, Returns & Support
* **Objective**: Implement post-purchase customer self-service, saved address book (reusing `AddressFinder`), Orders Hub with OTO tracking, 15-day return vs. 5-year warranty intake (without mutating `order.status`), FAQ technical help, and customer inquiry uploads.
* **Backend Deliverables**:
  * Strictly typed `.ts` modules in `backend/src/`: Account & saved addresses (`accountController.ts`), Return/Warranty claims (`returnController.ts`, reading `returnWindowDays`), and Customer Inquiry uploads (`inquiryController.ts`, up to 25MB).
* **Frontend Deliverables**:
  * User Profile & Account Settings (`views/AccountProfileView.vue`), Saved Address Modal (`components/account/AddressModal.vue` reusing `AddressFinder.vue`), My Orders Hub (`views/OrdersView.vue`), Order Details upgrade (`views/OrderDetailView.vue`), Return & Warranty Claim (`views/ReturnWarrantyView.vue`).
  * Contact & Jeddah Store Branch (`views/ContactView.vue` reading live `supportContact`), FAQ (`views/FaqView.vue`), Legal Policy Center (`views/LegalPolicyView.vue`), and upgraded `404View.vue`.

---

### Phase 07: Advanced Admin Operations, Coupons & ERPNext Hooks
* **Objective**: Finalize executive dashboard, coupons & single-use `store_credit` vouchers, returns/warranty execution (Moyasar + manual/store-credit refunds + OTO `createReturnShipment`), team permissions, and decoupled ERPNext webhook contracts.
* **Backend Deliverables** (all `.ts` in `backend/src/`):
  * Dashboard aggregation (`adminDashboardController.ts`), Promotions & single-use store-credit engine (`couponController.ts`), Admin Return/Warranty resolution (`adminReturnController.ts` + `OtoCarrierAdapter.createReturnShipment`), Inquiries & CRM (`adminInquiryController.ts`, `adminUserController.ts`), Team permissions (`teamController.ts`), dynamic `/sitemap.xml` & `/robots.txt`, and ERPNext sync (`ErpnextSyncService.ts`).
* **Frontend Deliverables**:
  * Master Dashboard (`AdminView.vue`), `AdminPromotionsView.vue`, `AdminReturnsView.vue`, `AdminInquiriesView.vue`, `AdminUsersView.vue`, `AdminTeamView.vue`, and ERPNext card inside `AdminBusinessSettingsView.vue`.

---

### Phase 08: Multi-Provider Switching & BNPL (Post-Launch Scale)
* **Objective**: Upgrade the single-provider Phase 05–07 store to support multiple payment gateways (`Moyasar`, `Tap`, `Geidea`, `Tabby`/`Tamara` BNPL) and multiple shipping aggregators with admin switching, 4-gate routing, and 30-day overlap protection for refunds on historical orders.

---

## 3. Deferred / Cross-Phase Architectural Backlog (Must Complete Before Launch)

* **Smart Spec-Aware Catalog Search (`backend/controllers/productController.js`, `SearchModal.vue`, `SearchView.vue`)**:
  * **Current Gap**: `/api/products/search?q=...` currently runs regex matching only on `name.ar`, `name.en`, `description.ar`, `description.en`, and `slug`. Customer intent queries by specification values (e.g., `"500W"`, `"3000K"`, `"IP65"`, `"75mm"`, SKU codes) or everyday Arabic/English room terms (`حمام`, `bathroom`, `حديقة`, `garden`) fail unless those exact words appear in the product title or description.
  * **Required Upgrade (Schedule Mid-Phases / Before Launch)**:
    1. Index and search `specs`, `opticalSpecs`, `variants.sku`, and `variants.variantSpecs` inside `/api/products/search` and the catalog facet engine.
    2. Parse common unit intents cleanly (e.g., `"500W"` $\rightarrow$ `wattage = 500`, `"3000K"` $\rightarrow$ `cct = 3000K`, `"IP65"` $\rightarrow$ `ip_rating = IP65`) plus bilingual room/environment synonyms (`حمام` / `bathroom`, `حديقة` / `garden`, `outdoor` / `خارجي`).
    3. Route `/search?q=...` through the unified facet filter & sort experience (`CatalogueView.vue` / `catalogFacetService.js`) so buyers searching technical values land directly on matching products with dynamic filters enabled.
    4. Support global Tier-1 `environment` / `room` / `ip_rating` facets (and optional `secondaryCategories` on `Product` if needed for cross-aisle items) while keeping every category strictly single-parent.
