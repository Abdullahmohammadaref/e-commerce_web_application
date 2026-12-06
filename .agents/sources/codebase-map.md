# Master Codebase Map & Asset Evolution Tracker
**Artifact**: `.agents/sources/codebase-map.md`  
**Purpose**: Complete inventory of all existing backend and frontend assets, their current architectural state, and their exact phase-by-phase evolution plan.  
**Rule**: This file documents what exists right now. It is updated only when code is actually implemented in an execution phase.

---

## 1. Executive Summary: The Current State

Karizma Middle East is an Arabic-first (RTL/LTR) MEVN e-commerce lighting & electrical retail store built on Vue 3 (`<script setup>`), Pinia, Scoped CSS (`border-radius: 0px`), Node/Express, and MongoDB/Mongoose, with isolated `mongodb-memory-server` Vitest testing.

---

## 2. Backend Asset Inventory & Evolution Plan

| File Path | Current Responsibility | Target Phase | Planned / Implemented Evolution | Status |
| :--- | :--- | :---: | :--- | :---: |
| `backend/index.js` | Express entrypoint, CORS (`exposedHeaders: ['x-guest-session']`), guest sessions, static `/uploads`, API routes, startup validators & payment/carrier schedulers. | **Phase 05** | Mounted `/api/orders`, `/api/admin/orders`, `/api/payments`, `/api/shipping`, `/api/address`; removed legacy `/purchase`. | `[REFACTORED - PHASE 05]` |
| `backend/package.json` | Dependencies (Express, Mongoose, Multer, Sharp, `nodemailer`, `express-rate-limit`, `vitest`, `mongodb-memory-server`). | **Phase 05** | Removed `@paypal/paypal-server-sdk`; added `nodemailer` & `express-rate-limit`. | `[REFACTORED - PHASE 05]` |
| `backend/tsconfig.json` | TypeScript configuration (`strict: true`, `allowJs: true`). | **Phase 01** | Verified and locked. | `[VERIFIED - PHASE 01]` |
| `backend/src/types/catalog.ts` | Strict TS contracts for Categories, Attributes, Brands, Products, Variants, Warehouses, and Storefront/Shipping Settings. | **Phase 03** | Dynamic spec entries, warehouse stock, and `IShippingSettings`. | `[CREATED - PHASE 03]` |
| `backend/models/user.model.js` | Strict User schema with email unique index, 4-tier RBAC roles (`customer`, `employee`, `manager`, `admin`), Arabic name (`nameAr`), phone, and bcrypt password. | **Phase 02 / 03** | Added `nameAr` and profile update support alongside 4-tier RBAC. | `[REFACTORED - PHASE 02]` |
| `backend/controllers/authController.js` | Customer register/login, staff `adminLogin`, `setPassword`, `me`, and `updateProfile`. | **Phase 02 / 03** | Password hashing, JWT issuance, staff portal guard, profile updates. | `[REFACTORED - PHASE 02]` |
| `backend/routes/authRoutes.js` | Auth endpoints (`/api/auth/register`, `/login`, `/admin-login`, `/set-password`, `/me`, `/profile`). | **Phase 02 / 03** | Added `/profile` route on top of Phase 02 endpoints. | `[REFACTORED - PHASE 02]` |
| `backend/src/middlewares/authMiddleware.ts` | JWT extraction & RBAC guards (`requireAuth`, `optionalAuth`, `requireStaff`, `requireManager`, `requireAdmin`). | **Phase 02 / 03** | Added `optionalAuth` for conditional staff vs public catalog views. | `[REFACTORED - PHASE 03]` |
| `backend/models/product.model.js` | Bilingual product schema, category ancestors, dynamic `specs`, SKU `variants` (`variantSpecs`, `warehouseStock`), and `effectiveMinPrice`. | **Phase 03** | Bidirectional spec sync (`syncProductSpecArrays`) & automatic ancestor maintenance. | `[REFACTORED - PHASE 03]` |
| `backend/models/category.model.js` | 2-tier bilingual taxonomy (`category` / `subcategory`), `ancestors`, `specTemplate`, and `excludedAttributes`. | **Phase 03** | Supports inherited category attributes and per-category overrides. | `[REFACTORED - PHASE 03]` |
| `backend/models/attribute.model.js` | Dynamic product attribute registry (`enum`, `multi`, `number`, `boolean`), filter widget config, swatch `colorHex`, and `variantAxis`. | **Phase 03** | Drives Admin Product Edit, Categories Hub, and Storefront Filters. | `[CREATED - PHASE 03]` |
| `backend/models/brand.model.js` | Bilingual brand schema, auto-generated `slug`, `logoUrl`, `countryOfOrigin`, `isPartner`. | **Phase 03** | Partner strip display and brand filtering. | `[REFACTORED - PHASE 03]` |
| `backend/models/storefront_settings.model.js` | Singleton storefront settings (`heroSlides`, `announcementBar`, `promoBar`, `categoryShelves`, `pinnedCategories`, `partnerBrands`, `showMultiWarehouseStock`, `shippingSettings`, `taxSettings`, plus `draft`). | **Phase 03** | Supports draft preview (`?preview=true`), publish workflow, and operational shipping/tax/stock flags. | `[CREATED - PHASE 03]` |
| `backend/src/models/warehouse.model.ts` | Bilingual `Warehouse` Mongoose model managed from Business Settings. | **Phase 03** | Dynamic fulfillment locations replacing fixed Riyadh/Jeddah-only fields. | `[CREATED - PHASE 03]` |
| `backend/utils/catalogSpecs.js` | Default attributes (`DEFAULT_ATTRIBUTES`), category inheritance resolver (`resolveCategoryInheritedTemplate`), and spec array sync utilities. | **Phase 03** | Shared normalization between product saves, facets, and backfills. | `[CREATED - PHASE 03]` |
| `backend/services/catalogFacetService.js` | Disjunctive faceted search & catalog query engine (`queryCatalogWithFacets`) across category tree, dynamic specs, finishes, brands, stock state, price brackets, and server sorts. | **Phase 03** | Powers public `/api/products` discovery and Admin Products table filtering/sorting. | `[CREATED - PHASE 03]` |
| `backend/controllers/productController.js` | Product CRUD, faceted list (`readProducts`), search (`searchProducts`), quick-edit, and guarded `readProduct` (`410` unavailable for non-staff inactive products). | **Phase 03** | Enforces inactive-product read guard and Multer/Sharp WebP/PDF saves. | `[REFACTORED - PHASE 03]` |
| `backend/controllers/categoryController.js` | 2-tier tree retrieval, inherited spec template resolver, multipart WebP image uploads, and auto-slug generation. | **Phase 03** | Supports `FormData` bilingual parsing via `parseBilingualField`. | `[REFACTORED - PHASE 03]` |
| `backend/controllers/attributeController.js` | Admin CRUD for dynamic specification attributes with collision-safe key generation. | **Phase 03** | Handles URL-safe value normalization and duplicate key prevention. | `[CREATED - PHASE 03]` |
| `backend/controllers/brandController.js` | Brand list/detail queries, multipart WebP logo upload handling, and auto-slug generation. | **Phase 03** | Supports `FormData` upload + URL fallback seamlessly. | `[REFACTORED - PHASE 03]` |
| `backend/controllers/storefrontController.js` | Storefront CMS draft/publish controller plus operational `PUT /api/settings/storefront/operations` endpoint (`shippingSettings`, `taxSettings`, & `showMultiWarehouseStock`). | **Phase 03** | Keeps live shipping/tax/stock flags synchronized with any open CMS draft. | `[CREATED - PHASE 03]` |
| `backend/src/controllers/warehouseController.ts` | Strictly typed CRUD controller for dynamic warehouses with automatic product stock recalculation on deletion and public `activeOnly=true` filtering. | **Phase 03 / 04** | Supports public active warehouse listing on PDP while protecting inactive warehouses. | `[REFACTORED - PHASE 04]` |
| `backend/routes/productRoutes.js` | Express routes for `/api/products` (`optionalAuth` on list & single read, Multer fields for images/PDF, quick-edit). | **Phase 03** | Protected write routes + staff visibility on draft/archived reads. | `[REFACTORED - PHASE 03]` |
| `backend/routes/categoryRoutes.js` | Routes for `/api/categories` (tree, effective-template, Multer single image upload). | **Phase 03** | Supports multipart image upload + hierarchy endpoints. | `[REFACTORED - PHASE 03]` |
| `backend/routes/attributeRoutes.js` | Routes for `/api/attributes` (public list/detail + staff CRUD). | **Phase 03** | Powers dynamic filters and Admin Attributes UI. | `[CREATED - PHASE 03]` |
| `backend/routes/brandRoutes.js` | Routes for `/api/brands` (public list/detail + Multer single logo upload). | **Phase 03** | Supports multipart logo upload. | `[REFACTORED - PHASE 03]` |
| `backend/routes/storefrontRoutes.js` | Routes for `/api/settings/storefront` (public read, staff draft, manager publish, manager operations). | **Phase 03** | Added `/operations` route for Settings form updates. | `[CREATED - PHASE 03]` |
| `backend/src/routes/warehouseRoutes.ts` | Express router for `/api/settings/warehouses` (`optionalAuth` allowing public `activeOnly=true`). | **Phase 03 / 04** | Public active warehouse read + Manager write/delete guards. | `[REFACTORED - PHASE 04]` |
| `backend/src/types/cart.ts` | Strict TS contracts for Cart, Wishlist, SharedCart snapshots, resolved DTOs, and Option B ZATCA VAT/Shipping totals. | **Phase 04** | Client/server contract parity for Cart & Wishlist engine. | `[CREATED - PHASE 04]` |
| `backend/src/models/cart.model.ts` | Mongoose `CartModel` (`guestId` / `userId` hybrid owner) & `SharedCartModel` (30-day TTL read-only cart snapshots). | **Phase 04** | Hybrid guest/user persistence & shareable cart snapshots. | `[CREATED - PHASE 04]` |
| `backend/src/models/wishlist.model.ts` | Mongoose `WishlistModel` (`guestId` / `userId`, unique product+variantSku entries, live `shareToken`). | **Phase 04** | Hybrid variant-aware saved items & accountless sharing. | `[CREATED - PHASE 04]` |
| `backend/src/services/cartPricingService.ts` | Shared backend pricing, Option B VAT extraction, active-warehouse stock summation/clamping, `shippingSettings` evaluator, and unavailable item resolver. | **Phase 04** | Single authoritative server-side pricing/stock calculator. | `[CREATED - PHASE 04]` |
| `backend/src/controllers/cartController.ts` | Cart REST controller (`GET/DELETE /`, `POST /items`, `PUT/DELETE /items/:variantSku`, `POST /sync`, `POST /share`, `GET /share/:token`). | **Phase 04** | Enforces active stock clamping, guest-to-user merge, and snapshot sharing. | `[CREATED - PHASE 04]` |
| `backend/src/controllers/wishlistController.ts` | Wishlist REST controller (`GET /`, `POST /toggle`, `POST /sync`, `POST /move-to-cart`, `POST /share`, `GET /share/:token`). | **Phase 04** | Variant-aware toggling, atomic move-to-cart, and token sharing. | `[CREATED - PHASE 04]` |
| `backend/src/routes/cartRoutes.ts` | Express router mounted at `/api/cart`. | **Phase 04** | Optional auth + guest session verification. | `[CREATED - PHASE 04]` |
| `backend/src/routes/wishlistRoutes.ts` | Express router mounted at `/api/wishlist`. | **Phase 04** | Optional auth + guest session verification. | `[CREATED - PHASE 04]` |
| `backend/middlewares/handleImageUpload.js` | Multer + Sharp pipeline converting product/category/brand uploads to 1600px WebP + 400px `_thumb.webp`, plus PDF validation. | **Phase 03** | Shared upload middleware across Products, Categories, and Brands. | `[REFACTORED - PHASE 03]` |
| `backend/tests/catalog.test.ts` | Core catalog CRUD, bilingual validation, optical filters, draft/publish, operational settings, and `410` inactive guard tests. | **Phase 03** | Isolated in-memory tests via `setup.ts`. | `[CREATED - PHASE 03]` |
| `backend/tests/dynamic_faceting.test.ts` | Disjunctive faceting, inherited spec overrides, price brackets, and search/sort tests. | **Phase 03** | Isolated in-memory tests via `setup.ts`. | `[CREATED - PHASE 03]` |
| `backend/tests/admin_dynamic_catalog.test.ts` | Dynamic attributes, collision-safe option keys, dynamic warehouses, and Multer+Sharp category/brand upload tests. | **Phase 03** | Isolated in-memory tests via `setup.ts`. | `[CREATED - PHASE 03]` |
| `backend/tests/cart.test.ts` | Active-warehouse stock clamping, OOS guard, Option B VAT (15%, 20%, 0%), configurable shipping, guest sync merge, Share Cart snapshots, and `isAvailable: false` guard tests. | **Phase 04** | Isolated in-memory tests via `setup.ts`. | `[CREATED - PHASE 04]` |
| `backend/models/purchase.model.js` | Legacy user purchase order record with PayPal capture ID. | **Phase 05** | Deleted; replaced by `backend/src/models/order.model.ts`. | `[REMOVED - PHASE 05]` |
| `backend/controllers/purchaseController.js` | Order creation and PayPal capture verification. | **Phase 05** | Deleted; replaced by `orderController.ts`, `adminOrderController.ts`, & `PaymentService.ts`. | `[REMOVED - PHASE 05]` |
| `backend/routes/purchaseRoutes.js` | Endpoints for `/api/purchases`. | **Phase 05** | Deleted; replaced by `/api/orders`, `/api/admin/orders`, `/api/payments`, `/api/shipping`. | `[REMOVED - PHASE 05]` |
| `backend/src/types/{order.ts,payment.ts}` | Strict TS contracts for Order lifecycle, Option B pricing, ZATCA invoices, Credit Notes, PaymentProvider, and CarrierProvider. | **Phase 05** | Core Phase 05 backend contracts. | `[CREATED - PHASE 05]` |
| `backend/src/models/{order,counter,addressLookupCache}.model.ts` | Order ledger (`KZ-`/`INV-`/`CN-` atomic sequences via `Counter`), 30-day cached address lookups, and credit notes. | **Phase 05** | Schema, indexes, & TTL persistence. | `[CREATED - PHASE 05]` |
| `backend/src/services/payment/*` | `PaymentProvider.ts`, `PaymentService.ts`, `MoyasarAdapter.ts`, `StorePickupPayAdapter.ts`, `MockPaymentAdapter.ts`. | **Phase 05** | Single online provider (Moyasar) + Pay-at-Store + test mock. | `[CREATED - PHASE 05]` |
| `backend/src/services/shipping/*` | `CarrierProvider.ts`, `ShippingService.ts`, `OtoCarrierAdapter.ts`, `ManualCarrierAdapter.ts`, `MockCarrierAdapter.ts`, `otoStatusMap.ts`, `carrierSyncService.ts`. | **Phase 05** | OTO REST v2 shipping, webhook/poll sync, & manual fallback. | `[CREATED - PHASE 05]` |
| `backend/src/services/address/*` | `AddressLookupService.ts`, `SplNationalAddressAdapter.ts`, `OtoAddressAdapter.ts`, `NominatimAddressAdapter.ts`, `MockAddressLookupAdapter.ts`. | **Phase 05** | SPL -> OTO short-code / OSM Nominatim chain with KSA bounds guard. | `[CREATED - PHASE 05]` |
| `backend/src/services/order/*` & `invoice/ZatcaInvoiceService.ts` & `email/*` | `orderNumberService`, `stockReservationService`, `accountClaimService`, `orderStatusService`, `refundService`, `paymentReconciliationService`, `ZatcaInvoiceService`, `EmailService` (SMTP + Mock). | **Phase 05** | Atomic reservations, SHA-256 claim tokens, 30-min sweep, ZATCA TLV QR, & staff alerts. | `[CREATED - PHASE 05]` |
| `backend/src/controllers/{order,adminOrder,address,paymentWebhook,shippingWebhook}Controller.ts` & `routes/*` | Complete storefront checkout, guest tracking, admin fulfillment/refund, SPL address, Moyasar webhook, and OTO HMAC webhook endpoints. | **Phase 05** | Full API & webhook execution layer. | `[CREATED - PHASE 05]` |
| `backend/tests/{order,payment,shipping,checkout_support}.test.ts` | Isolated Vitest integration tests covering stock reservation, Option B VAT, Moyasar, OTO, webhooks, ZATCA TLV, email outbox, and address fallback. | **Phase 05** | Verified in-memory via `setup.ts`. | `[CREATED - PHASE 05]` |

---

## 3. Frontend Asset Inventory & Evolution Plan

### 3.1 Layout & Core Infrastructure

| File Path | Current Responsibility | Target Phase | Planned / Implemented Evolution | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/App.vue` | Master layout shell hosting `AnnouncementBar`, `NavBar`, `SideBar`, `RouterView`, `SiteFooter`, global `CartDrawer`, `WishlistDrawer`, `ShareModal`, `ToastNotification`, and auth/cart/wishlist sync. | **Phase 01 / 03 / 04** | Mounts Phase 04 drawers/modals/toasts and syncs session on login/logout. | `[REFACTORED - PHASE 04]` |
| `frontend/src/assets/main.css` | Global strict 90° CSS reset (`border-radius: 0px`), Karizma CSS variables, local WOFF2 fonts. | **Phase 01** | Core design token stylesheet. | `[REFACTORED - PHASE 01]` |
| `frontend/src/components/NavBar.vue` | Sticky header mounting desktop `MegaMenu`, `SearchModal` trigger, language switcher, live cart/wishlist drawer triggers & badge counters, staff link. | **Phase 01 / 03 / 04** | Wired live wishlist & cart drawer buttons + counters. | `[REFACTORED - PHASE 04]` |
| `frontend/src/components/SiteFooter.vue` | 4-column desktop footer and collapsible touch accordions on mobile. | **Phase 01 / 03** | Upgraded bilingual retail footer. | `[REFACTORED - PHASE 01]` |
| `frontend/src/components/SideBar.vue` | Slide-out mobile navigation drawer with dynamic 2-tier collapsible category tree, search trigger, and language toggle. | **Phase 01 / 03** | Wired to `catalogStore.categoriesTree` dynamic hierarchy. | `[REFACTORED - PHASE 03]` |
| `frontend/src/router/index.js` | Vue Router definitions for `/product/:idOrSlug`, `/cart`, `/wishlist`, `/wishlist/share/:token`, `/cart/share/:token`, `/checkout`, catalog views, and staff-guarded `/admin/*`. | **Phase 02 / 03 / 04** | Updated `/product/:idOrSlug` and added wishlist, share, and checkout placeholder routes. | `[REFACTORED - PHASE 04]` |

---

### 3.2 State Stores & Utilities

| File Path | Current Responsibility | Target Phase | Planned / Implemented Evolution | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/stores/authStore.ts` | Pinia store for User, JWT session, `guestId`, `captureGuestSession`/`getSessionHeaders`, role getters (`isStaff`, `isManager`, `isAdmin`). | **Phase 02 / 04** | Added guest-session HMAC header helpers for cart/wishlist sync. | `[REFACTORED - PHASE 04]` |
| `frontend/src/stores/catalogStore.ts` | Pinia store managing 2-tier tree, dynamic facets, price brackets, active filters, search typeahead, and storefront/shipping settings. | **Phase 03** | Central discovery and CMS state management. | `[CREATED - PHASE 03]` |
| `frontend/src/stores/locale.ts` / `localeStore.ts` | Bilingual EN/AR state store + re-export alias (`useLocaleStore`) and `localize()` helper. | **Phase 01 / 03** | Clean modular bilingual localization store. | `[CREATED - PHASE 03]` |
| `frontend/src/locales/translations.ts` | Strict bilingual `LocaleDictionary` covering nav, catalog, admin, `pdp`, `cart`, `wishlist`, and `share`. | **Phase 01 / 03 / 04** | Extended with grounded PDP, Cart, Wishlist, and Share translations. | `[REFACTORED - PHASE 04]` |
| `frontend/src/types/catalog.ts` | Client TypeScript contracts matching backend catalog, dynamic facets, warehouses, and shipping settings. | **Phase 03** | Shared frontend typing across Admin & Storefront. | `[CREATED - PHASE 03]` |
| `frontend/src/types/cart.ts` | Strict client TypeScript contracts for Cart, Wishlist, Share payloads, and Toast notifications. | **Phase 04** | Matches backend `/api/cart` & `/api/wishlist` DTOs. | `[CREATED - PHASE 04]` |
| `frontend/src/utils/priceBrackets.ts` | Price bracket generator for quick catalog price filtering. | **Phase 03** | Dynamic SAR price bracket helpers. | `[CREATED - PHASE 03]` |
| `frontend/src/composables/useHorizontalCarousel.ts` | Horizontal carousel scroll & edge-fade composable for `HomeView.vue`. | **Phase 03** | Shared horizontal rail scrolling logic. | `[CREATED - PHASE 03]` |
| `frontend/src/stores/cartStore.js` | Legacy untyped cart store. | **Phase 04** | Replaced completely by strictly typed `cartStore.ts`. | `[REMOVED - PHASE 04]` |
| `frontend/src/stores/cartStore.ts` | Pinia store with 0ms localStorage reactivity, active-warehouse clamping, live Option B VAT & shipping getters, and async MongoDB sync. | **Phase 04** | Full Cart & ZATCA Option B VAT reactivity engine. | `[CREATED - PHASE 04]` |
| `frontend/src/stores/wishlistStore.ts` | Variant-aware Pinia Wishlist store supporting guest/user sync, Move to Cart, Add All to Cart, and Share Modal triggers. | **Phase 04** | Full Wishlist state & backend sync. | `[CREATED - PHASE 04]` |
| `frontend/src/stores/toastStore.ts` | Floating toast notification store for Cart, Wishlist, Warning, and Info alerts. | **Phase 04** | Powers global `ToastNotification.vue`. | `[CREATED - PHASE 04]` |

---

### 3.3 Components & Views

| File Path | Current Responsibility | Target Phase | Planned / Implemented Evolution | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/views/LoginView.vue` | Customer sign in view mounting `AuthForm`. | **Phase 02** | Split 50/50 portal. | `[REFACTORED - PHASE 02]` |
| `frontend/src/views/RegisterView.vue` | Customer registration view mounting `AuthForm`. | **Phase 02** | Split 50/50 portal. | `[REFACTORED - PHASE 02]` |
| `frontend/src/components/AuthForm.vue` | Editorial 50/50 auth portal with password strength indicator & guest bypass. | **Phase 02** | Responsive bilingual auth portal. | `[REFACTORED - PHASE 02]` |
| `frontend/src/views/admin/AdminLoginView.vue` | Dedicated obsidian staff login portal. | **Phase 02** | Role-guarded staff entrypoint. | `[CREATED - PHASE 02]` |
| `frontend/src/components/account/PasswordSetupModal.vue` | Post-guest password setup dialog. | **Phase 02** | 4-tier password strength meter. | `[CREATED - PHASE 02]` |
| `frontend/src/components/admin/AdminLayout.vue` | Master administrative shell with dark sidebar, breadcrumbs, storefront link, and locale switcher. | **Phase 03** | Shared layout across all `/admin/*` views. | `[CREATED - PHASE 03]` |
| `frontend/src/components/admin/AdminSelect.vue` | Custom 90° geometric dropdown component for admin toolbars & forms. | **Phase 03** | Replaces native selects cleanly across Admin views. | `[CREATED - PHASE 03]` |
| `frontend/src/components/nav/MegaMenu.vue` | Desktop 3-column cascading hover mega-menu (`Catalogue Options` $\rightarrow$ Subcategories $\rightarrow$ Featured Products). | **Phase 03** | Live category & product previews. | `[CREATED - PHASE 03]` |
| `frontend/src/components/search/SearchModal.vue` | Centered typeahead overlay with debounced API queries and category chips. | **Phase 03** | Live search modal triggered from `NavBar` and `SideBar`. | `[CREATED - PHASE 03]` |
| `frontend/src/components/catalog/FiltersDrawer.vue` | Desktop slide-over dynamic filter drawer hosting `TriStateCategoryTree`, `PriceRangeFilter`, and `DynamicFilterBody`. | **Phase 03** | Category-scoped faceted filtering on desktop. | `[CREATED - PHASE 03]` |
| `frontend/src/components/catalog/MobileFiltersModal.vue` | Mobile full-screen touch filter modal sharing `DynamicFilterBody` and `TriStateCategoryTree`. | **Phase 03** | Responsive mobile filter experience. | `[CREATED - PHASE 03]` |
| `frontend/src/components/catalog/DynamicFilterBody.vue` | Shared filter UI renderer supporting swatches, checkboxes, toggles, boolean yes/no, and min/max numeric inputs. | **Phase 03** | Reused identically by `FiltersDrawer` and `MobileFiltersModal`. | `[CREATED - PHASE 03]` |
| `frontend/src/components/catalog/PriceRangeFilter.vue` | SAR price bracket + custom min/max range control. | **Phase 03** | Reused across quick toolbar popover & drawers. | `[CREATED - PHASE 03]` |
| `frontend/src/components/catalog/TriStateCategoryTree.vue` | Multi-select expandable 2-tier category filter tree with indeterminate parent state. | **Phase 03** | Scopes dynamic specs to selected categories cleanly. | `[CREATED - PHASE 03]` |
| `frontend/src/components/catalog/DiscoveryCardStrip.vue` | Horizontal discovery strip of category/brand tiles across catalog hub pages. | **Phase 03** | Clean visual navigation above product grid. | `[CREATED - PHASE 03]` |
| `frontend/src/components/catalog/CategoryShelfSection.vue` | Homepage lifestyle category banner + product carousel shelf. | **Phase 03** | Dynamic sections driven by CMS settings. | `[CREATED - PHASE 03]` |
| `frontend/src/views/HomeView.vue` | Dynamic Hero slider, featured carousel, category shelves, partner brand strip, trust pillars, `?preview=true` banner, SEO canonical + Store JSON-LD. | **Phase 03** | Rebuilt homepage reading from `storefront_settings`. | `[REFACTORED - PHASE 03]` |
| `frontend/src/views/CatalogueView.vue` | Unified 7-mode catalog discovery view (`/catalogue`, `/categories/...`, `/brands/...`, `/products`) with popovers, active filter chips, `@unhead/vue` canonical URL & `BreadcrumbList` JSON-LD. | **Phase 03** | Single dynamic catalog shell replacing multiple legacy pages. | `[CREATED - PHASE 03]` |
| `frontend/src/views/CategoriesHubView.vue` | Wrapper rendering `CatalogueView` in `categories-all` mode. | **Phase 03** | Clean unified category browse view. | `[CREATED - PHASE 03]` |
| `frontend/src/views/BrandsHubView.vue` | Wrapper rendering `CatalogueView` in `brands-index` mode. | **Phase 03** | Clean unified brand browse view. | `[CREATED - PHASE 03]` |
| `frontend/src/views/SearchView.vue` | Search results and empty-state recovery view with SEO canonical + `noindex, follow`. | **Phase 03** | Displays search matches & suggested tags. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminView.vue` | Admin Console overview dashboard linking Products, Categories/Specs/Brands, Storefront Visual Customizer, and Settings. | **Phase 03** | Clean operational hub. | `[REFACTORED - PHASE 03]` |
| `frontend/src/views/admin/AdminProductsView.vue` | Admin Products & Inventory table with toolbar filters, server sorts, warehouse stock breakdown, and quick inline price/stock edit. | **Phase 03** | Multi-warehouse matrix & status badges. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminProductEditView.vue` | Dynamic bilingual Product Editor with coupled Category/Subcategory selectors, dynamic category specs, Multer+Sharp uploads, and SKU Variant Matrix. | **Phase 03** | Supports any attribute set and dynamic warehouses. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminCategoriesView.vue` | Taxonomy tree, inherited spec template & override checkboxes, dynamic Attribute builder (with Custom Keys & swatches), and Brands management (both with Multer+Sharp local uploads). | **Phase 03** | Unified Categories, Specs & Brands hub. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminStorefrontCmsView.vue` | Storefront Visual Customizer with Draft Preview (`?preview=true`) and Publish confirmation modal. | **Phase 03** | Manages hero slides, bars, and category shelves safely. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminBusinessSettingsView.vue` | Settings screen (`/admin/settings/business`) managing dynamic Store Warehouses plus Store, Tax & Shipping settings (`showMultiWarehouseStock`, `freeShippingEnabled`, `freeShippingThreshold`, `flatShippingFee`, `taxRatePercent`). | **Phase 03** | Form-based operational settings & warehouse CRUD. | `[CREATED - PHASE 03]` |
| `frontend/src/components/ItemCard.vue` | Product card with 90° edges, secondary hover image, brand label, SAR `⃁` price, and heart wishlist toggle wired to `wishlistStore`. | **Phase 03 / 04** | Preserved Phase 03 layout; wired heart state/toggle to `wishlistStore`. | `[REFACTORED - PHASE 04]` |
| `frontend/src/components/IncrementOrDecrementButton.vue` | Tactile 90° geometric quantity stepper button for PDP, CartDrawer, and CartView. | **Phase 04** | Enforced 0px corners, border contrast, and disabled states. | `[REFACTORED - PHASE 04]` |
| `frontend/src/components/ui/ToastNotification.vue` | Floating RTL-aware toast alert card mounted globally in `App.vue`. | **Phase 04** | Instant cart/wishlist action confirmation with CTAs. | `[CREATED - PHASE 04]` |
| `frontend/src/components/cart/CartDrawer.vue` | Right/left RTL-aware slide-over shopping bag with conditional Free Shipping progress bar and clamped steppers. | **Phase 04** | Reads live `shippingSettings` and `taxSettings` from `cartStore`. | `[CREATED - PHASE 04]` |
| `frontend/src/components/wishlist/WishlistDrawer.vue` | Slide-over wishlist drawer with stock badges, Move to Cart, Add All to Cart, and Share trigger. | **Phase 04** | Mirrors `CartDrawer` RTL slide mechanics. | `[CREATED - PHASE 04]` |
| `frontend/src/components/wishlist/ShareModal.vue` | Public link generator modal for Wishlist & Cart snapshots with copy, WhatsApp, and email sharing. | **Phase 04** | Zero-account recipient sharing modal. | `[CREATED - PHASE 04]` |
| `frontend/src/components/ItemsGrid.vue` | Responsive CSS Grid (4 cols desktop, 2 cols tablet, 1 col mobile) with 1px hairline framing. | **Phase 03** | Rebuilt responsive grid. | `[REFACTORED - PHASE 03]` |
| `frontend/src/views/ProductView.vue` | Dynamic PDP (`/product/:idOrSlug`) with gallery zoom lightbox, PDF download, category-scoped variant pickers, warehouse stock breakdown, specs table, `@unhead/vue` Product + Breadcrumb JSON-LD, `410`/`404` guards, and related shelf. | **Phase 04** | Full Phase 04 Product Detail implementation. | `[REFACTORED - PHASE 04]` |
| `frontend/src/views/CartView.vue` | 2-column Shopping Cart page with Option B VAT breakdown, configurable shipping threshold/fee, promo input, Share Cart, payment pills, and empty shelf. | **Phase 04** | Full Phase 04 Shopping Cart implementation. | `[REFACTORED - PHASE 04]` |
| `frontend/src/views/WishlistView.vue` | 4-column Saved Items grid with Move to Cart, Add All to Cart, Share Wishlist, stock indicators, and empty shelf. | **Phase 04** | Full Phase 04 Wishlist implementation. | `[CREATED - PHASE 04]` |
| `frontend/src/views/SharedWishlistView.vue` | Accountless public Shared Wishlist / Shared Cart viewer with Copy All to My Cart and disabled `isAvailable: false` cards. | **Phase 04** | Serves `/wishlist/share/:token` & `/cart/share/:token`. | `[CREATED - PHASE 04]` |
| `frontend/src/views/CheckoutPlaceholderView.vue` | Temporary Phase 04 `/checkout` coming-soon placeholder displaying cart summary prior to Phase 05 Moyasar checkout. | **Phase 05** | Deleted and replaced by `CheckoutView.vue`. | `[REMOVED - PHASE 05]` |
| `frontend/src/constants/ksaCities.ts` & `frontend/src/types/order.ts` & `frontend/src/stores/checkoutStore.ts` | KSA city coordinates, strict order/payment/address TypeScript contracts, and checkout Pinia store. | **Phase 05** | Phase 05 frontend state & contracts (`cartStore.ts` updated for Option B VAT without BNPL teasers). | `[CREATED - PHASE 05]` |
| `frontend/src/components/checkout/*` | `AddressMapPicker.vue` (Leaflet/OSM KSA bounds), `AddressFinder.vue`, `CheckoutOrderSummary.vue`, `MoyasarPaymentForm.vue`, `MockPaymentPanel.vue`. | **Phase 05** | Progressive Map -> Short Code -> Manual address capture & payment form components. | `[CREATED - PHASE 05]` |
| `frontend/src/views/{Checkout,CheckoutCallback,OrderSuccess,OrderFailed,OrderDetail,Invoice,AccountClaim,Purchases}View.vue` | Enclosed checkout, 3DS verification callback, success + inline account claim, retry recovery, guest tracking, printable ZATCA QR invoice, & SAR order history. | **Phase 05** | Complete customer post-cart transaction flow. | `[CREATED - PHASE 05]` |
| `frontend/src/views/admin/{AdminOrdersView,AdminOrderDetailView,AdminBusinessSettingsView}.vue` & `AdminConfirmModal.vue` | Admin Orders & Dispatch queue, OTO shipment booking, address verification, refund & cancel console, Moyasar/ZATCA/Support settings, & branch short code + OTO pickup config. | **Phase 05** | Complete operations & fulfillment backoffice. | `[CREATED - PHASE 05]` |
| `docs/operations/{README,integrations-env,moyasar-payments,oto-shipping,address-lookup}.md` | Verified setup, sandbox/live credentials, webhook handshakes, and troubleshooting manuals. | **Phase 05** | Operator onboarding & integration runbooks. | `[CREATED - PHASE 05]` |
| `frontend/src/views/admin/products/*` | Legacy student admin product views. | **Phase 03** | Deleted and replaced by `AdminProductsView.vue` & `AdminProductEditView.vue`. | `[REMOVED - PHASE 03]` |
| `frontend/src/views/admin/categories/*` | Legacy student admin category views. | **Phase 03** | Deleted and replaced by `AdminCategoriesView.vue`. | `[REMOVED - PHASE 03]` |
| `frontend/src/views/admin/brands/*` | Legacy student admin brand views. | **Phase 03** | Deleted and replaced by `AdminCategoriesView.vue`. | `[REMOVED - PHASE 03]` |
| `frontend/src/components/AdminForms.vue` | Legacy student admin form wrapper. | **Phase 03** | Deleted and replaced by modular admin views. | `[REMOVED - PHASE 03]` |

---

## 4. Lifecycle Protocol: When is this Map Updated?

1. **During Planning & Spec Creation**:
   * Every spec authored MUST check this map to verify which existing files already exist before creating any new file (modify/upgrade existing assets rather than duplicating).
2. **During Implementation**:
   * When an agent implements a phase, it updates the `Status` column (`[BASELINE]` $\rightarrow$ `[REFACTORED - PHASE XX]`, `[CREATED - PHASE XX]`, or `[REMOVED - PHASE XX]`) upon passing verification gates.
