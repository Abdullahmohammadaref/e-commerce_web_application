# Master Codebase Map & Asset Evolution Tracker
**Artifact**: `.agents/sources/codebase-map.md`  
**Purpose**: Complete inventory of all existing backend and frontend assets, their current architectural state, and their exact phase-by-phase evolution plan.  
**Rule**: This file documents what exists right now. It is updated only when code is actually implemented in an execution phase.

---

## 1. Executive Summary: The Existing Baseline

The existing project is a functioning MEVN (Vue 3 + Node/Express + MongoDB) university assignment. 

### What is Good (Keep & Build Upon):
* Working Express server with Mongoose ODM connection and Multer file upload handling.
* Working Vue Router 4 setup with routes for Home, Products, Product, Categories, Brands, Cart, Purchases, Auth, and Admin.
* Working Pinia state stores (`authStore.ts`, `cartStore.js`).
* Real vector assets (`karizma_logo.svg`, placeholder icons).
* Clear Separation of Concerns: MVC on backend (controllers, models, routes) and Component-driven Vue on frontend.

### What Must Evolve (To Match the Karizma Standard):
1. **Frontend Styling & Design**: Current UI uses dark `#0f172a` slate colors, rounded pill corners, and basic student CSS. Must be elevated to strict 90° edges (`border-radius: 0px`), Karizma luxury obsidian/gold tokens, and scoped CSS.
2. **TypeScript Migration**: Existing files are JavaScript (`.js`). All new modules, store types, and backend services must be strictly typed `.ts` under `allowJs: true`. Existing working files get upgraded to `.ts` phase by phase when touched.
3. **Bilingual Data Models**: Current Mongoose schemas store strings (`name: String`). Must enforce bilingual objects (`name: { ar: String, en: String }`).
4. **Missing Production Engines**: No Saudi payment rails (Moyasar), no SPL Saudi National Address, no in-memory test isolation, no ZATCA VAT calculations.

---

## 2. Backend Asset Inventory & Evolution Plan

| Existing File Path | Current Baseline Responsibility | Target Phase | Planned Evolution / Changes | Status |
| :--- | :--- | :---: | :--- | :---: |
| `backend/index.js` | Server entrypoint, express middlewares, MongoDB connection, static routes. | **Phase 01** | Support in-memory test mode, clean error handling, environment validation. | `[BASELINE]` |
| `backend/package.json` | Dependencies (Express, Mongoose, Multer, PayPal SDK, nodemon). | **Phase 01** | Added `vitest`, `mongodb-memory-server`, `@types/node` for in-memory tests. | `[REFACTORED - PHASE 01]` |
| `backend/tsconfig.json` | TypeScript configuration (`strict: true`, `allowJs: true`). | **Phase 01** | Verified and locked. | `[VERIFIED - PHASE 01]` |
| `backend/models/user.model.js` | Strict User schema with email, name, role enum (`customer`, `employee`, `manager`, `admin`), and bcrypt password. | **Phase 02** | Add email unique index, clean 4-tier RBAC role enum, phone. | `[REFACTORED - PHASE 02]` |
| `backend/controllers/authController.js` | Authentication controller: customer register, login, adminLogin, setPassword, me. | **Phase 02** | Support bcrypt encryption, JWT issuance, staff role checks, password complexity. | `[REFACTORED - PHASE 02]` |
| `backend/routes/authRoutes.js` | Authentication endpoints: `/api/auth/register`, `/login`, `/admin-login`, `/set-password`, `/me`. | **Phase 02** | Refactor to standard email/password endpoints, staff portal login, guest session middleware. | `[REFACTORED - PHASE 02]` |
| `backend/models/product.model.js` | Flat name, price, stock, description, image, category, brand. | **Phase 03** | Enforce bilingual `{ ar, en }`, optical specs (CCT, UGR, CRI, beam angles, cutout $\varnothing$), multi-warehouse inventory. | `[BASELINE]` |
| `backend/models/category.model.js` | Flat category name and image. | **Phase 03** | Enforce bilingual `{ ar, en }`, slug, department parent/child tree hierarchy. | `[BASELINE]` |
| `backend/models/brand.model.js` | Flat brand name and logo image. | **Phase 03** | Enforce bilingual `{ ar, en }`, manufacturer description, slug, partner certificate status. | `[BASELINE]` |
| `backend/controllers/productController.js` | Basic CRUD product operations. | **Phase 03** | Add optical filtering queries (CCT, UGR, beam angle), typeahead search, warehouse stock deductions. | `[BASELINE]` |
| `backend/controllers/categoryController.js` | Basic CRUD category operations. | **Phase 03** | Support hierarchical department tree queries. | `[BASELINE]` |
| `backend/controllers/brandController.js` | Basic CRUD brand operations. | **Phase 03** | Support brand collections and product lookups. | `[BASELINE]` |
| `backend/routes/productRoutes.js` | Endpoints for `/api/products`. | **Phase 03** | Add search and optical filter endpoints. | `[BASELINE]` |
| `backend/routes/categoryRoutes.js` | Endpoints for `/api/categories`. | **Phase 03** | Support category tree endpoints. | `[BASELINE]` |
| `backend/routes/brandRoutes.js` | Endpoints for `/api/brands`. | **Phase 03** | Support brand partner endpoints. | `[BASELINE]` |
| `backend/middlewares/handleImageUpload.js` | Multer file upload handler with Sharp image resizing. | **Phase 03** | Expand to support cut-sheet PDFs and BOQ attachments (up to 25MB). | `[BASELINE]` |
| `backend/models/purchase.model.js` | Basic user purchase order record with PayPal capture ID. | **Phase 05** | Refactor to full `Order` schema: SPL Address, Moyasar transaction ID, 15% VAT, SMSA tracking, ZATCA QR code. | `[BASELINE]` |
| `backend/controllers/purchaseController.js` | Order creation and PayPal capture verification. | **Phase 05** | Refactor to use pluggable `PaymentService` (Moyasar Saudi Rails, PayPal fallback, Mock test adapter). | `[BASELINE]` |
| `backend/routes/purchaseRoutes.js` | Endpoints for `/api/purchases`. | **Phase 05** | Refactor to `/api/orders` with guest order lookup and webhook listeners. | `[BASELINE]` |

---

## 3. Frontend Asset Inventory & Evolution Plan

### 3.1 Layout & Core Infrastructure

| Existing File Path | Current Baseline Responsibility | Target Phase | Planned Evolution / Changes | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/App.vue` | Master layout shell hosting `NavBar`, `SideBar`, `RouterView`, `SiteFooter`. | **Phase 01** | Mounted `AnnouncementBar`, `NavBar`, `SideBar`, `SiteFooter`, bound reactive `dir` attribute (`rtl` $\leftrightarrow$ `ltr`) from `localeStore`. | `[REFACTORED - PHASE 01]` |
| `frontend/src/assets/main.css` | Basic global styles (`#0f172a` background, Rubik font). | **Phase 01** | Replaced with strict 90° reset (`border-radius: 0px !important`), CSS variables (`--kz-obsidian`, `--kz-gold`), local WOFF2 fonts. | `[REFACTORED - PHASE 01]` |
| `frontend/src/components/NavBar.vue` | Header with logo, cart, account toggle, and desktop navigation links. | **Phase 01** | **Upgrade Header**: Refactored with design tokens, vector SVG logo styling, instant `AR` $\leftrightarrow$ `EN` switcher, wishlist trigger, drawer toggle. | `[REFACTORED - PHASE 01]` |
| `frontend/src/components/SiteFooter.vue` | Student footer with basic links and contact info. | **Phase 01** | **Upgrade Footer**: Rebuilt into 4-column desktop layout and collapsible touch accordions on mobile. | `[REFACTORED - PHASE 01]` |
| `frontend/src/components/SideBar.vue` | Simple slide-out sidebar navigation menu. | **Phase 01** | Upgraded slide-out drawer shell with 90° edges, search, and bilingual navigation links (prepared for Phase 03 taxonomy). | `[REFACTORED - PHASE 01]` |
| `frontend/src/router/index.js` | Vue Router route definitions and role security guards. | **Phase 02** | Wired `/admin/login`, role guards protecting `/admin/*`, guest session initialization, unlocked guest `/cart`. | `[REFACTORED - PHASE 02]` |

---

### 3.2 State Stores

| Existing File Path | Current Baseline Responsibility | Target Phase | Planned Evolution / Changes | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/stores/authStore.ts` | Strict Pinia store for User, JWT session, guestId, role getters (`isStaff`, `isManager`, `isAdmin`). | **Phase 02** | Created strict TypeScript Pinia store with full lifecycle actions. | `[CREATED - PHASE 02]` |
| `frontend/src/stores/cartStore.js` | Basic cart array, add, remove, total items. | **Phase 04** | Refactor to `cartStore.ts` (TypeScript): optical variants (CCT, beam, finish), 15% ZATCA VAT calculation, guest session sync. | `[BASELINE]` |

---

### 3.3 Components & Views

| Existing File Path | Current Baseline Responsibility | Target Phase | Planned Evolution / Changes | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/views/LoginView.vue` | Customer sign in view mounting split 50/50 `AuthForm`. | **Phase 02** | Mounts upgraded `AuthForm.vue` with `action="login"`. | `[REFACTORED - PHASE 02]` |
| `frontend/src/views/RegisterView.vue` | Customer registration view mounting split 50/50 `AuthForm`. | **Phase 02** | Mounts upgraded `AuthForm.vue` with `action="register"`. | `[REFACTORED - PHASE 02]` |
| `frontend/src/components/AuthForm.vue` | Stitch split 50/50 customer auth portal (`cd9ea5a7...`). | **Phase 02** | Rebuilt into editorial 50/50 portal with tabbed Sign In / Register, visual password strength indicator, and guest bypass. | `[REFACTORED - PHASE 02]` |
| `frontend/src/views/admin/AdminLoginView.vue` | Dedicated obsidian staff login portal (`ba6caa08...`). | **Phase 02** | Created dedicated administrative entrypoint with role protection and telemetry status. | `[CREATED - PHASE 02]` |
| `frontend/src/components/account/PasswordSetupModal.vue` | Post-guest-checkout password definition modal (`3952015f...`). | **Phase 02** | Created modal dialog with 4-tier visual strength indicator and password validation. | `[CREATED - PHASE 02]` |
| `frontend/src/views/HomeView.vue` | University homepage composing multiple sub-sections. | **Phase 03** | Rebuild to match Stitch Master Homepage (`home_page`): dynamic hero slide, partner brands strip, category carousel. | `[BASELINE]` |
| `frontend/src/components/HomeView/*` | Student subcomponents (`AboutUs`, `CarouselTwo`, `HeroView`, `PhotoBar`, `ValuesSection`). | **Phase 03** | Replaced with clean Stitch-designed homepage sections reading dynamically from MongoDB `storefront_settings`. | `[BASELINE]` |
| `frontend/src/views/ProductsView.vue` | Simple all-products grid. | **Phase 03** | Consolidated into unified `CatalogueView.vue` handling dynamic filters and search params. | `[BASELINE]` |
| `frontend/src/views/CategoriesView.vue` | Simple categories list. | **Phase 03** | Consolidated into `CategoriesHubView.vue` matching Stitch department tiles. | `[BASELINE]` |
| `frontend/src/views/CategoryProductsView.vue` | Products by category ID. | **Phase 03** | Handled dynamically by `CatalogueView.vue` (`/categories/:categorySlug`). | `[BASELINE]` |
| `frontend/src/views/BrandsView.vue` | Simple brands grid. | **Phase 03** | Rebuilt into Stitch `all_brands_page` partner directory. | `[BASELINE]` |
| `frontend/src/views/BrandProductsView.vue` | Products by brand ID. | **Phase 03** | Handled dynamically by `CatalogueView.vue` (`/brands/:brandSlug`). | `[BASELINE]` |
| `frontend/src/components/ItemCard.vue` | Basic product card in grid. | **Phase 03** | Upgraded to Stitch luxury card: optical specs chips (CRI 90+, UGR<10), price in SAR with VAT, quick-add button. | `[BASELINE]` |
| `frontend/src/components/ItemsGrid.vue` | Basic flex grid container for item cards. | **Phase 03** | Upgraded to responsive CSS Grid with strict 90° hairline borders. | `[BASELINE]` |
| `frontend/src/views/ProductView.vue` | Student PDP with basic image, price, and add to cart. | **Phase 04** | Rebuilt into Stitch `dedicated_porduct_page`: CCT chips, beam angle, finishes, cutout diameter ($\varnothing 75\text{mm}$), PDF cut-sheet downloads. | `[BASELINE]` |
| `frontend/src/views/CartView.vue` | Basic cart table with PayPal button. | **Phase 04** | Rebuilt into Stitch 2-column Cart (`shopping_cart_page`): itemized subtotal, 15% ZATCA VAT, Tabby preview, empty cart recovery. | `[BASELINE]` |
| `frontend/src/components/IncrementOrDecrement.vue` | Basic quantity stepper (+ / -). | **Phase 04** | Upgraded to strict 90° geometric luxury stepper. | `[BASELINE]` |
| `frontend/src/views/PurchasesView.vue` | Simple table of past purchases. | **Phase 06** | Rebuilt into Stitch `orders_page` and `OrderDetailView.vue` with 5-step live SMSA tracking stepper and tax invoice download. | `[BASELINE]` |
| `frontend/src/views/404View.vue` | Student 404 page. | **Phase 06** | Upgraded to Stitch `404_page` (*"This Space is Currently Unlit"*). | `[BASELINE]` |
| `frontend/src/views/admin/AdminView.vue` | Student admin hub with basic links. | **Phase 07** | Rebuilt into Stitch Master Admin Dashboard (`6fdc0c2a...`) with gross revenue, order velocity, and low-stock alerts. | `[BASELINE]` |
| `frontend/src/views/admin/products/*` | Student admin product forms (`NewProductView`, `ProductsView`, `ProductView`). | **Phase 03** | Upgraded to Stitch `Products & Inventory Table` and bilingual `Product Specification Editor`. | `[BASELINE]` |
| `frontend/src/views/admin/categories/*`| Student admin category forms. | **Phase 03** | Upgraded to Stitch `Taxonomy & Brands Hub`. | `[BASELINE]` |
| `frontend/src/views/admin/brands/*` | Student admin brand forms. | **Phase 03** | Integrated with `Taxonomy & Brands Hub`. | `[BASELINE]` |
| `frontend/src/components/AdminForms.vue` | Student admin form wrapper. | **Phase 03** | Replaced by modular, strictly typed admin form components. | `[BASELINE]` |

---

## 4. Lifecycle Protocol: When is this Map Updated?

1. **During Planning & Spec Creation (Now)**:
   * Every spec authored MUST check this map to verify which existing files already exist before creating any new file.
   * If a feature already has an existing file (e.g. `NavBar.vue`, `cartStore.js`, `product.model.js`), the spec MUST designate it as **MODIFY / UPGRADE**, never CREATE DUPLICATE.
2. **During Implementation (When Coding Starts)**:
   * When an agent implements a phase, it updates the `Status` column from `[BASELINE]` to `[REFACTORED - PHASE XX]` upon passing verification gates.
