# Master Development Roadmap: Karizma Middle East
**Architecture**: Vue 3 SPA (Composition API) + Scoped CSS + Node.js/Express + MongoDB + Pluggable Adapters  
**Design Standard**: Strict 90° Geometry (`rounded-none`, 0px radius) · Light Luxury Architectural Aesthetic

---

## 1. Master Screen Allocation Table

This table maps every single one of the 42 screens and states from your Stitch canvas into its specific implementation phase:

| Phase | Phase Name | Stitch Canvas Labels Covered |
| :--- | :--- | :--- |
| **Phase 01** | **Foundation, Shell & Test Harness** | Global Layout Shell, `Component: Mobile Accordion Footer`, Design System CSS Variables, RTL/LTR Switcher, Semantic App Shell & Accessibility Baseline. |
| **Phase 02** | **Authentication & Role Security** | `Login_or_register_page`, `account password missing state`, `Admin Portal Login` (`/admin/login`), Guest Checkout Session Engine. |
| **Phase 03** | **Catalog Taxonomy & Product CRUD** | `home_page`, `cataluge_page`, `all_products_page`, `category_products_page`, `catalouge_categories_page`, `all_categories_page`, `all_brands_page`, `specific_brand_page`, `browsing_bar_missing_state`, `responsive_browsing_sidebsar_with burger_for_phone_missing_state`, `live_searching_missing_state`, `search_match_found_page`, `no_search_match_found_page`, `all_filters_missing_state`, `all_filterss_missing_content_responsive_phone`, `filter_dropdown_missing_state`, `sorting_droptdown_missing_state`, `Taxonomy, Categories & Brands Hub` (`/admin/categories`), `Product Specification Editor` (`/admin/products/new`), `Products & Inventory Table` (`/admin/products`), Bilingual Catalog SEO & Head Management (`@unhead/vue`). |
| **Phase 04** | **PDP, Cart & Wishlist Engine** | `dedicated_porduct_page`, `shopping_cart_page`, `Empty Shopping Cart Page`, `quci_shopping_cart_view_missing_state`, `added_to_cart_missing_state`, `wichlist_page`, `Empty Wishlist Page`, `quick_witchlist_view_missing_state`, `added_to_wichlist_missing_state`, `Share Wishlist Modal State`, Product Rich Snippets (JSON-LD) & OpenGraph WhatsApp Preview. |
| **Phase 05** | **Checkout, Moyasar Rails & Orders** | `checkout_page` (with Guest Checkout), `sucess_order_page`, `Payment Unsuccessful / Order Recovery Page`, `Orders & Logistics Hub` (`/admin/orders`), `Order Fulfillment Detail` (`/admin/orders/KZ-94821`). |
| **Phase 06** | **Customer Portal, Returns & Support** | `account_page`, `Karizma Middle East - Account Settings (Mobile)`, `my_profile_dropdowns_missing_state`, `sdd_or_edit_adddress_missing_state`, `orders_page`, `Empty Orders Page`, `Order Details & Live Tracking` (`/account/orders/KZ-94821`), `Return & Warranty Claim Page`, `contact_us_page` (Showroom & BOQ Upload), `faq_page`, `faq_live_autosearch_complete_missing_state`, `llegal_pages`, `404_page`. |
| **Phase 07** | **Admin Operations, CMS & ERPNext** | `Master Admin Dashboard` (`/admin`), `Customer Directory & CRM` (`/admin/users`), `Customer Inquiries & Project Desk` (`/admin/inquiries`), `Promotions & Coupon Hub` (`/admin/promotions`), `Returns & Warranty Portal` (`/admin/returns`), `Store Configuration & Integrations` (`/admin/settings`), `Administrative Staff & Permissions` (`/admin/settings/team`), `Storefront Visual Customizer` (`/admin/settings/storefront`), ERPNext Webhook Hooks, Dynamic XML Sitemap & Robots.txt Engine. |

---

## 2. Phase-by-Phase Technical Specifications & Verification Gates

---

### Phase 01: Foundation, Shell & Isolated Test Harness
* **Objective**: Establish the non-negotiable verification gates, global CSS variables, App layout shell, and isolated in-memory test runner so future phases have zero risk of database pollution.
* **Backend Deliverables**:
  * Set up `vitest` with `mongodb-memory-server` in `backend/`.
  * Create baseline test verifying isolated connection, document write, and clean teardown.
  * Define core TypeScript interfaces (`Product`, `Order`, `BilingualText`).
* **Frontend Deliverables**:
  * Verify CSS custom properties in `src/assets/main.css` (`--kz-color-gold`, `--kz-color-obsidian`, `--kz-radius-none: 0px`).
  * Master `App.vue` layout with persistent announcement bar, Karizma logo header, RTL/LTR toggle, and accordion footer.
* **Screens Covered**: App Shell, Header, `Mobile Accordion Footer`.
* **Tier 1 (Machine Verification Gate)**:
  ```powershell
  npm run typecheck --prefix frontend
  npm run typecheck --prefix backend
  npm test --prefix backend
  ```
* **Tier 2 (60-Second Human Acceptance Script)**:
  1. Run `npm run dev --prefix frontend` and open `http://localhost:5173`.
  2. Verify: Pure architectural layout with hairline borders, 0px border radius, and dark bronze accents.
  3. Click the language toggle (`AR` $\leftrightarrow$ `EN`): Verify the document direction flips between `dir="rtl"` and `dir="ltr"` instantly.
  4. Run `npm test --prefix backend`: Verify baseline in-memory test passes with 0 errors and local Atlas DB is completely untouched.

---

### Phase 02: Authentication, Role Security & Guest Session Engine
* **Objective**: Provide secure staff role authentication for Admin, customer login via Saudi Mobile OTP, and an anonymous guest session engine for zero-friction purchasing.
* **Backend Deliverables**:
  * User Mongoose model updated with roles: `admin`, `lighting_engineer`, `dispatch_manager`, `customer`.
  * Admin JWT auth endpoints (`POST /api/auth/admin-login`).
  * Customer auth endpoints with Saudi phone format validation (`+9665xxxxxxxx`) and OTP verification mock/service.
  * Guest Session middleware: Issues signed anonymous session token (`guest_cart_id`) so unauthenticated users can configure fixtures and checkout without an account.
* **Frontend Deliverables**:
  * `/admin/login`: Administrative login form with role routing.
  * `/login` & `/register`: Split 50/50 customer auth portal (`Login_or_register_page`) with Saudi phone input, OTP input, and password fallback.
  * Password setup modal (`account password missing state`) with visual strength meter.
* **Screens Covered**: `Login_or_register_page`, `account password missing state`, `Admin Portal Login`.
* **Tier 1 (Machine Verification Gate)**:
  * Unit tests: Admin login success/rejection, invalid role access guard, guest token generation, Saudi phone number regex validation.
* **Tier 2 (60-Second Human Acceptance Script)**:
  1. Open `http://localhost:5173/admin/login`, enter admin credentials $\rightarrow$ successfully redirects to `/admin`.
  2. Try opening `/admin` without credentials $\rightarrow$ automatically redirected to `/admin/login`.
  3. Open `http://localhost:5173/login`, test entering `+966 50 123 4567` $\rightarrow$ transitions smoothly to OTP input.
  4. Open `/` as an incognito user $\rightarrow$ verify an anonymous session token exists in cookies/storage ready for guest carting.

---

### Phase 03: Dynamic Homepage, Catalog Taxonomy & Product CRUD
* **Objective**: Build the dynamic catalog engine pairing the Admin Product Specification Editor with the Storefront Catalog and Search, allowing administrators to publish fixtures and customers to discover them.
* **Backend Deliverables**:
  * Mongoose models for `Category`, `Brand`, and `Product` with mandatory bilingual fields (`name: { ar, en }`, `description: { ar, en }`), optical attributes (CRI, UGR, CCT options, beam angles, cutout diameter), and warehouse inventory (Riyadh & Jeddah).
  * Storefront settings model for dynamic homepage hero slides and featured divisions (`storefront_settings`).
  * Endpoints: `GET /api/products` (with filters for CCT, UGR, brand, price), `GET /api/categories`, `POST/PUT /api/admin/products`, `PUT /api/settings/storefront`.
* **Frontend Deliverables**:
  * Homepage (`/`): Dynamic hero slide, partner brands strip, category carousel, and value cards reading from database.
  * Admin Product Editor (`/admin/products/new` & `/admin/products`): Bilingual text inputs, optical specs selector, cut-sheet file upload, warehouse stock counts.
  * Admin Category Hub (`/admin/categories`): Category tree management.
  * Reusable Storefront Catalog (`views/CatalogueView.vue`): Dynamic title, breadcrumbs, and product grid handling `/catalogue`, `/lighting/:slug`, and `/brands/:slug`.
  * Navigation: Desktop 3-column cascading mega-menu (`MegaMenu.vue`) & Mobile navigation drawer (`MobileNavDrawer.vue`).
  * Search: Active search modal overlay (`SearchModal.vue`) with instant typeahead and zero-results fallback.
  * Filters: Desktop slide-over filter drawer (`all_filters_missing_state`) & Mobile full-screen filter panel (`all_filterss_missing_content_responsive_phone`).
* **Screens Covered**: 19 screens (Homepage, Catalog, Brands, Categories, Search, Mega-Menu, Filter Drawers, Admin Products & Categories).
* **Tier 1 (Machine Verification Gate)**:
  * Unit tests: Product creation validation, bilingual field enforcement, optical filter query logic (`UGR < 10`, `3000K`), search indexing.
* **Tier 2 (60-Second Human Acceptance Script)**:
  1. Open `http://localhost:5173/admin/products/new`.
  2. Create luminaire: Name: *"Hylumen Anti-Glare Downlight"*, Cutout: `Ø75mm`, CCT: `3000K`, Price: `145 SAR`. Save.
  3. Open `http://localhost:5173/lighting/indoor` $\rightarrow$ new fixture appears immediately.
  4. Click the search bar, type `"downlight"` $\rightarrow$ search overlay shows fixture with thumbnail and CRI rating.
  5. Apply filter `3000K` $\rightarrow$ fixture remains; apply `4000K` $\rightarrow$ fixture filters out.

---

### Phase 04: Product Detail Page (PDP), Cart & Wishlist Engine
* **Objective**: Deliver the luxury specification experience on the Product Detail Page and build the cart and project wishlist engines.
* **Backend Deliverables**:
  * Endpoint `GET /api/products/:slug`: Returns full fixture spec, bundled items (Osram driver + brass dimmer), and related fixtures.
  * Cart & Wishlist session endpoints: Adding/removing items, updating optical configurations (chosen finish, CCT, beam angle), stock reservation checks.
* **Frontend Deliverables**:
  * Architectural PDP (`views/ProductView.vue`): High-res photo gallery, finish swatches (Matte Black, Champagne Gold, Raw Brass), CCT chips (`2700K`, `3000K`, `4000K`), beam angle buttons (`15°`, `24°`, `36°`), cutout callout (`Ø75mm`), spec sheet download, bundle pricing kit.
  * Slide-over Mini-Cart Drawer (`CartDrawer.vue`): Right-edge slide-over with configured fixtures, line totals, free delivery progress bar.
  * Full Cart Page (`views/CartView.vue`): 2-column layout with 15% ZATCA VAT calculation, Tabby installment teaser, promo code input, empty cart state.
  * Project Wishlist Page (`views/WishlistView.vue`) & Drawer (`WishlistDrawer.vue`): Fixture schedule, lock-in price notices, empty state.
  * Share Wishlist Modal (`ShareWishlistModal.vue`): Direct link generation, WhatsApp sharing, pre-filled project reference (*"Villa Al-Malqa"*).
  * Toast Notifications: Added to Cart & Added to Wishlist alerts.
* **Screens Covered**: `dedicated_porduct_page`, `shopping_cart_page`, `Empty Shopping Cart Page`, `quci_shopping_cart_view_missing_state`, `added_to_cart_missing_state`, `wichlist_page`, `Empty Wishlist Page`, `quick_witchlist_view_missing_state`, `added_to_wichlist_missing_state`, `Share Wishlist Modal State`.
* **Tier 1 (Machine Verification Gate)**:
  * Unit tests: Cart line item calculation, 15% VAT exact math assertion, stock availability validation on add-to-cart, wishlist share token generation.
* **Tier 2 (60-Second Human Acceptance Script)**:
  1. Open a product page (`/products/hylumen-anti-glare`).
  2. Select finish *Champagne Gold*, beam angle *24°*, CCT *3000K*. Click `ADD TO PROJECT CART →`.
  3. Mini-cart slides out from the right showing the exact configured attributes and subtotal.
  4. Click `PROCEED TO CART` $\rightarrow$ opens `/cart`. Verify 15% VAT is itemized correctly.
  5. Click *Save to Wishlist* $\rightarrow$ fixture moves to `/wishlist`. Click *Share* $\rightarrow$ generates valid share URL.

---

### Phase 05: 3-Step Checkout, Moyasar Payment Rails & Admin Orders Pipeline
* **Objective**: Complete the transaction lifecycle supporting Guest Checkout, Saudi National Address validation, Moyasar payment rails, and real-time admin order fulfillment.
* **Backend Deliverables**:
  * Pluggable `PaymentService` with `MoyasarAdapter` (Mada, Apple Pay, Credit Card) and `MockAdapter`.
  * Shipping calculation engine: Free delivery threshold rule in SAR, flat-rate fallback, KSA city dispatch matrix.
  * Order creation endpoint (`POST /api/orders`) supporting both authenticated users and **Guest Checkout** (`guest_email`, `site_mobile`).
  * Order status pipeline: `Pending Payment` $\rightarrow$ `Paid` $\rightarrow$ `Processing` $\rightarrow$ `Shipped` $\rightarrow$ `Delivered`.
  * Admin order management endpoints: Listing orders, updating dispatch tracking, split fulfillment.
* **Frontend Deliverables**:
  * Enclosed 3-Step Checkout (`views/CheckoutView.vue`):
    * **Step 1:** Saudi National Address (SPL short code input `RRRD2929`, building, street, villa/plot, access notes).
    * **Step 2:** Fulfillment method (Express Site Delivery vs. Showroom Collection).
    * **Step 3:** Moyasar payment tab (Mada, Apple Pay, Credit Card, Bank Transfer) with credit card auto-formatting.
  * Order Success Page (`views/OrderSuccessView.vue`): Order `#KZ-94821`, ZATCA QR compliance notice, SMSA tracker link, tax invoice download.
  * Payment Failed Page (`views/OrderFailedView.vue`): Decline reason, retry button, switch payment method.
  * Admin Orders & Logistics Hub (`views/admin/AdminOrdersView.vue`): Real-time pipeline, payment verification tags.
  * Admin Order Fulfillment Detail (`views/admin/AdminOrderDetailView.vue`): Split dispatch, SMSA tracking number assignment.
* **Screens Covered**: `checkout_page`, `sucess_order_page`, `Payment Unsuccessful / Order Recovery Page`, `Orders & Logistics Hub`, `Order Fulfillment Detail`.
* **Tier 1 (Machine Verification Gate)**:
  * Unit tests: Payment verification lifecycle, mock adapter execution, guest order creation, stock decrement upon successful payment, ZATCA tax invoice data structure validation.
* **Tier 2 (60-Second Human Acceptance Script)**:
  1. Open `/cart` in an incognito window (unauthenticated guest), click `CHECKOUT`.
  2. Fill in guest name, Saudi mobile `+966 50 123 4567`, SPL code `RRRD2929`.
  3. Select *Mada* payment, complete test transaction in Moyasar sandbox.
  4. Success page loads with Order `#KZ-94821` and ZATCA compliance badge.
  5. In another tab, log into `/admin/orders` $\rightarrow$ new guest order `#KZ-94821` is listed with status *Paid* and itemized SAR total.

---

### Phase 06: Order Tracking, Customer Portal, Returns & Showroom BOQ
* **Objective**: Implement post-purchase customer self-service, SMSA shipment stepper, 14-day MOC returns, FAQ technical help, and the showroom CAD/BOQ inquiry upload.
* **Backend Deliverables**:
  * Customer orders endpoint (`GET /api/account/orders`, `GET /api/account/orders/:id`).
  * Shipment tracking status endpoint simulating SMSA milestone updates.
  * Return & warranty claim submission endpoint (`POST /api/account/orders/:id/return`) with photo/diagnostic attachments.
  * BOQ upload endpoint (`POST /api/inquiries`) handling multipart CAD/PDF uploads up to 25MB with storage in `uploads/boq/`.
* **Frontend Deliverables**:
  * User Profile & Account Settings (`views/AccountProfileView.vue`): Desktop & Mobile view, saved SPL addresses, password setup.
  * Saved Address Modal (`components/account/AddressModal.vue`) with live green SPL validation pill.
  * My Orders Hub (`views/OrdersView.vue`) with status tabs (`All`, `In Transit`, `Processing`, `Delivered`) and empty state.
  * Order Details & Live Tracking (`views/OrderDetailView.vue`): 5-step fulfillment stepper (`Confirmed` $\rightarrow$ `Picked` $\rightarrow$ `Shipped via SMSA` $\rightarrow$ `Out for Delivery` $\rightarrow$ `Delivered`).
  * Return & Warranty Claim Page (`views/ReturnWarrantyView.vue`): 14-day return right and 5-year warranty intake form.
  * Contact & Showroom Page (`views/ContactView.vue`): Jeddah Prince Sultan Rd hours, prayer time notice, Google Maps, WhatsApp hotline, **drag-and-drop BOQ CAD/PDF upload**.
  * FAQ & Technical Help Center (`views/FaqView.vue`): Search typeahead (querying *"cutout diameter"* expands accordion with 75mm tolerances and CAD stencil download).
  * Universal Legal Policy Center (`views/LegalPolicyView.vue`) & 404 Recovery Page (`views/404View.vue`).
* **Screens Covered**: 13 screens (Account, Mobile Account, Address Modal, Orders list, Order Tracking, Returns, Contact & BOQ upload, FAQ, Legal, 404).
* **Tier 1 (Machine Verification Gate)**:
  * Unit tests: File upload size limit enforcement (25MB cap), return eligibility calculation (14 days from delivery), address CRUD operations.
* **Tier 2 (60-Second Human Acceptance Script)**:
  1. Open `http://localhost:5173/account/orders/KZ-94821` $\rightarrow$ verify 5-step SMSA tracking stepper and invoice button.
  2. Open `http://localhost:5173/faq`, type `"cutout"` $\rightarrow$ accordion automatically expands showing 75mm specs.
  3. Open `http://localhost:5173/contact`, drag a 5MB PDF into the BOQ zone $\rightarrow$ upload completes with green confirmation badge.

---

### Phase 07: Advanced Admin Operations, Coupons & ERPNext Hooks
* **Objective**: Finalize commercial administrative tools including client BOQ review, trade contractor coupon vouchers, visual storefront CMS settings, and future-proof ERPNext webhook contracts.
* **Backend Deliverables**:
  * Inquiries review endpoint (`GET /api/admin/inquiries`, download attached CAD/PDF files).
  * Promotions & Coupons engine (`POST/PUT /api/admin/promotions`): Percentage discounts, trade contractor codes, minimum spend thresholds.
  * Staff permissions middleware: Super Admin, Lighting Engineer, Dispatch Operator.
  * ERPNext integration hooks: Clean REST webhook listener (`POST /api/webhooks/erpnext/inventory`) and order push hook (`POST /api/webhooks/erpnext/order-sync`) ready for zero-friction ERP synchronization.
* **Frontend Deliverables**:
  * Master Admin Dashboard (`views/admin/AdminDashboardView.vue`): Gross SAR revenue, order fulfillment velocity, KSA regional distribution, inventory warnings.
  * Customer Directory & CRM (`views/admin/AdminUsersView.vue`): Trade contractor profiles, trade discount assignments.
  * Inquiries & Project Desk (`views/admin/AdminInquiriesView.vue`): Review client BOQ submissions, download attached CAD drawings.
  * Promotions & Coupon Hub (`views/admin/AdminPromotionsView.vue`): Trade voucher creation and validity tracking.
  * Returns & Warranty Portal (`views/admin/AdminReturnsView.vue`): Review returned merchandise, approve replacements, generate credit notes.
  * Store Configuration & Team Roles (`views/admin/AdminSettingsView.vue`, `AdminTeamView.vue`).
  * Storefront CMS Settings (`views/admin/AdminStorefrontCmsView.vue`): Simple image URL and heading updater for the homepage hero.
* **Screens Covered**: 8 admin management screens.
* **Tier 1 (Machine Verification Gate)**:
  * Unit tests: Coupon discount math validation, ERPNext webhook signature verification and payload serialization, staff permission authorization tests.
* **Tier 2 (60-Second Human Acceptance Script)**:
  1. Open `http://localhost:5173/admin/inquiries` $\rightarrow$ verify the BOQ submitted in Phase 06 is listed with its CAD/PDF attachment ready for download.
  2. Open `http://localhost:5173/admin/promotions`, create coupon `TRADE10` (10% off).
  3. Open `/cart` in another tab, apply `TRADE10` $\rightarrow$ verify total deducts 10% before VAT.
  4. Open `/admin` $\rightarrow$ verify Master Dashboard charts and metrics reflect all test purchases.
