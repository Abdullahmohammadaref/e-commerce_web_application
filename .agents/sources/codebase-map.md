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
| `backend/index.js` | Express entrypoint, CORS (`exposedHeaders: ['x-guest-session']`), guest sessions, static `/uploads`, API route mounting (`/api/products`, `/api/categories`, `/api/attributes`, `/api/brands`, `/api/settings/*`, `/api/cart`, `/api/wishlist`, `/api/orders`, `/api/admin/orders`, `/api/payments`, `/api/address`), and the 5-minute unpaid-reservation sweeper. | **Phase 01 / 03 / 04 / 05** | Mounted Phase 05 routers, registered Order/Counter/AddressLookupCache models, removed `/api/purchases` + `/purchase`, starts `releaseExpiredReservations` outside tests. | `REFACTORED - PHASE 05` |
| `backend/package.json` | Backend dependencies & scripts (`test`, `typecheck`, `dev`, `seed`). | **Phase 01 / 05** | Added `nodemailer`, `express-rate-limit`, `@types/nodemailer`; removed `@paypal/paypal-server-sdk`. | `REFACTORED - PHASE 05` |
| `backend/tsconfig.json` | TypeScript configuration (`strict: true`, `allowJs: true`). | **Phase 01** | Verified and locked. | `[VERIFIED - PHASE 01]` |
| `backend/src/types/catalog.ts` | Strict TS contracts for Categories, Attributes, Brands, Products, Variants, Warehouses, and Storefront/Shipping Settings. | **Phase 03** | Dynamic spec entries, warehouse stock, and `IShippingSettings`. | `[CREATED - PHASE 03]` |
| `backend/models/user.model.js` | User schema: unique lowercase email, 4-tier role enum, phone, `isPasswordSet` (default `true`), hashed single-use `claimTokenHash` + `claimTokenExpiresAt` for passwordless guest-checkout accounts. | **Phase 02 / 05** | Added claim-token fields (sparse index) for guest checkout without account takeover. | `REFACTORED - PHASE 05` |
| `backend/controllers/authController.js` | Register / login / staff login / set-password / profile, plus `claimAccount` (claim token → password → JWT) and generic `resendClaim`; register answers `409 ACCOUNT_NEEDS_ACTIVATION` for passwordless accounts and emails a fresh link. | **Phase 02 / 05** | Guest-account claim flow through `accountClaimService` + `EmailService`. | `REFACTORED - PHASE 05` |
| `backend/routes/authRoutes.js` | Auth router incl. rate-limited `POST /claim-account` and `POST /claim-account/resend` (`express-rate-limit`). | **Phase 02 / 05** | Claim endpoints with per-IP throttling. | `REFACTORED - PHASE 05` |
| `backend/src/middlewares/authMiddleware.ts` | JWT extraction & RBAC guards (`requireAuth`, `optionalAuth`, `requireStaff`, `requireManager`, `requireAdmin`). | **Phase 02 / 03** | Added `optionalAuth` for conditional staff vs public catalog views. | `[REFACTORED - PHASE 03]` |
| `backend/models/product.model.js` | Bilingual product schema, category ancestors, dynamic `specs`, SKU `variants` (`variantSpecs`, `warehouseStock`), and `effectiveMinPrice`. | **Phase 03** | Bidirectional spec sync (`syncProductSpecArrays`) & automatic ancestor maintenance. | `[REFACTORED - PHASE 03]` |
| `backend/models/category.model.js` | 2-tier bilingual taxonomy (`category` / `subcategory`), `ancestors`, `specTemplate`, and `excludedAttributes`. | **Phase 03** | Supports inherited category attributes and per-category overrides. | `[REFACTORED - PHASE 03]` |
| `backend/models/attribute.model.js` | Dynamic product attribute registry (`enum`, `multi`, `number`, `boolean`), filter widget config, swatch `colorHex`, and `variantAxis`. | **Phase 03** | Drives Admin Product Edit, Categories Hub, and Storefront Filters. | `[CREATED - PHASE 03]` |
| `backend/models/brand.model.js` | Bilingual brand schema, auto-generated `slug`, `logoUrl`, `countryOfOrigin`, `isPartner`. | **Phase 03** | Partner strip display and brand filtering. | `[REFACTORED - PHASE 03]` |
| `backend/models/storefront_settings.model.js` | Storefront singleton: hero/announcement/promo/shelves, multi-warehouse toggle, shipping & tax settings, `paymentSettings` (card / Apple Pay / pay-at-store toggles) and `businessInfo` (bilingual legal name, VAT, CR, address for ZATCA invoices), Draft/Publish. | **Phase 03 / 05** | Added payment method toggles and invoice seller info. | `REFACTORED - PHASE 05` |
| `backend/src/models/warehouse.model.ts` | Bilingual `Warehouse` Mongoose model managed from Business Settings. | **Phase 03** | Dynamic fulfillment locations replacing fixed Riyadh/Jeddah-only fields. | `[CREATED - PHASE 03]` |
| `backend/utils/catalogSpecs.js` | Default attributes (`DEFAULT_ATTRIBUTES`), category inheritance resolver (`resolveCategoryInheritedTemplate`), and spec array sync utilities. | **Phase 03** | Shared normalization between product saves, facets, and backfills. | `[CREATED - PHASE 03]` |
| `backend/services/catalogFacetService.js` | Disjunctive faceted search & catalog query engine (`queryCatalogWithFacets`) across category tree, dynamic specs, finishes, brands, stock state, price brackets, and server sorts. | **Phase 03** | Powers public `/api/products` discovery and Admin Products table filtering/sorting. | `[CREATED - PHASE 03]` |
| `backend/controllers/productController.js` | Product CRUD, faceted list (`readProducts`), search (`searchProducts`), quick-edit, and guarded `readProduct` (`410` unavailable for non-staff inactive products). | **Phase 03** | Enforces inactive-product read guard and Multer/Sharp WebP/PDF saves. | `[REFACTORED - PHASE 03]` |
| `backend/controllers/categoryController.js` | 2-tier tree retrieval, inherited spec template resolver, multipart WebP image uploads, and auto-slug generation. | **Phase 03** | Supports `FormData` bilingual parsing via `parseBilingualField`. | `[REFACTORED - PHASE 03]` |
| `backend/controllers/attributeController.js` | Admin CRUD for dynamic specification attributes with collision-safe key generation. | **Phase 03** | Handles URL-safe value normalization and duplicate key prevention. | `[CREATED - PHASE 03]` |
| `backend/controllers/brandController.js` | Brand list/detail queries, multipart WebP logo upload handling, and auto-slug generation. | **Phase 03** | Supports `FormData` upload + URL fallback seamlessly. | `[REFACTORED - PHASE 03]` |
| `backend/controllers/storefrontController.js` | Storefront settings read, draft/publish, and manager operations endpoint validating/saving shipping, VAT, `paymentSettings` and `businessInfo` (VAT `3…3` 15 digits, CR 10 digits). | **Phase 03 / 05** | Operations endpoint extended for payment toggles + seller info. | `REFACTORED - PHASE 05` |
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
| `backend/src/services/cartPricingService.ts` | Shared pricing: live product/variant resolution, active-warehouse stock clamping, and the one totals formula (`computeSharedTotals`) used by cart, checkout quote and orders — fee from `ShippingService`, VAT extracted from items + VAT-inclusive shipping; `computeOrderPricing` snapshot helper. | **Phase 04 / 05** | Shipping VAT, `ShippingService` delegation, order pricing export. | `REFACTORED - PHASE 05` |
| `backend/src/controllers/cartController.ts` | Cart REST controller (`GET/DELETE /`, `POST /items`, `PUT/DELETE /items/:variantSku`, `POST /sync`, `POST /share`, `GET /share/:token`). | **Phase 04** | Enforces active stock clamping, guest-to-user merge, and snapshot sharing. | `[CREATED - PHASE 04]` |
| `backend/src/controllers/wishlistController.ts` | Wishlist REST controller (`GET /`, `POST /toggle`, `POST /sync`, `POST /move-to-cart`, `POST /share`, `GET /share/:token`). | **Phase 04** | Variant-aware toggling, atomic move-to-cart, and token sharing. | `[CREATED - PHASE 04]` |
| `backend/src/routes/cartRoutes.ts` | Express router mounted at `/api/cart`. | **Phase 04** | Optional auth + guest session verification. | `[CREATED - PHASE 04]` |
| `backend/src/routes/wishlistRoutes.ts` | Express router mounted at `/api/wishlist`. | **Phase 04** | Optional auth + guest session verification. | `[CREATED - PHASE 04]` |
| `backend/middlewares/handleImageUpload.js` | Multer + Sharp pipeline converting product/category/brand uploads to 1600px WebP + 400px `_thumb.webp`, plus PDF validation. | **Phase 03** | Shared upload middleware across Products, Categories, and Brands. | `[REFACTORED - PHASE 03]` |
| `backend/tests/catalog.test.ts` | Core catalog CRUD, bilingual validation, optical filters, draft/publish, operational settings, and `410` inactive guard tests. | **Phase 03** | Isolated in-memory tests via `setup.ts`. | `[CREATED - PHASE 03]` |
| `backend/tests/dynamic_faceting.test.ts` | Disjunctive faceting, inherited spec overrides, price brackets, and search/sort tests. | **Phase 03** | Isolated in-memory tests via `setup.ts`. | `[CREATED - PHASE 03]` |
| `backend/tests/admin_dynamic_catalog.test.ts` | Dynamic attributes, collision-safe option keys, dynamic warehouses, and Multer+Sharp category/brand upload tests. | **Phase 03** | Isolated in-memory tests via `setup.ts`. | `[CREATED - PHASE 03]` |
| `backend/tests/cart.test.ts` | Active-warehouse stock clamping, OOS guard, Option B VAT (now incl. shipping VAT at 15%, 20%, 0%), configurable shipping, guest sync merge, Share Cart snapshots, and `isAvailable: false` guard tests. | **Phase 04 / 05** | Only VAT expectations updated where shipping is charged. | `REFACTORED - PHASE 05` |
| `backend/models/purchase.model.js` | Legacy PayPal (EUR) purchase record. | **Phase 05** | Deleted; replaced by `src/models/order.model.ts`. | `REMOVED - PHASE 05` |
| `backend/controllers/purchaseController.js` | Legacy PayPal order capture. | **Phase 05** | Deleted; replaced by `src/controllers/orderController.ts` + `PaymentService`. | `REMOVED - PHASE 05` |
| `backend/routes/purchaseRoutes.js` | Legacy `/api/purchases` + `/purchase` routes. | **Phase 05** | Deleted; replaced by `/api/orders`, `/api/admin/orders`, `/api/payments`. | `REMOVED - PHASE 05` |
| `backend/scripts/seedDevData.js` | Dev seeder (staff, taxonomy, brands, warehouse, storefront settings, sample fixtures) incl. payment toggles and clearly labelled SAMPLE invoice seller info. | **Phase 03 / 05** | Added `paymentSettings` + sample `businessInfo`. | `REFACTORED - PHASE 05` |
| `backend/src/types/order.ts` | Order, item, allocation, address, frozen pricing, status history, invoice, credit note, and quote/create/verify/track/admin DTO contracts. | **Phase 05** | Orders pipeline contracts. | `CREATED - PHASE 05` |
| `backend/src/types/payment.ts` | `PaymentProvider` interface (create / verify / refund), method/provider/status unions, client configs, verification & refund results. | **Phase 05** | Pluggable payment contract (GEMINI §2.1). | `CREATED - PHASE 05` |
| `backend/src/models/order.model.ts` | Order schema: sequential `orderNumber`, unique `checkoutAttemptId`, owner/guest, customer, fulfillment (branch), national address + map pin, items with per-warehouse allocations, frozen pricing, status history, payment record (provider, intents, transaction, refund), reservation expiry, shipping, invoice, credit note, hashed tracking token. | **Phase 05** | Replaces the legacy purchase model. | `CREATED - PHASE 05` |
| `backend/src/models/counter.model.ts` | Atomic named sequences for order / invoice / credit note numbers. | **Phase 05** | `KZ-100001`, `INV-000001`, `CN-000001`. | `CREATED - PHASE 05` |
| `backend/src/models/addressLookupCache.model.ts` | MongoDB cache of normalized national-address lookups by short code + provider. | **Phase 05** | Protects the SPL quota. | `CREATED - PHASE 05` |
| `backend/src/services/payment/PaymentProvider.ts` | Re-exports the provider contract + halalas / description / verification helpers. | **Phase 05** | Shared adapter helpers. | `CREATED - PHASE 05` |
| `backend/src/services/payment/PaymentService.ts` | Method → adapter routing (`CARD_PAYMENT_PROVIDER`), provider lookup for existing orders, mock refused in production, test overrides. | **Phase 05** | Switch providers by `.env`; old orders stay refundable. | `CREATED - PHASE 05` |
| `backend/src/services/payment/MoyasarAdapter.ts` | Moyasar payment intents (secret key, halalas), fetch-and-verify (status, amount, currency, order link), refunds; native fetch. | **Phase 05** | Mada / card / Apple Pay rails. | `CREATED - PHASE 05` |
| `backend/src/services/payment/MockPaymentAdapter.ts` | In-memory approve/decline simulator with test seeding and refund log. | **Phase 05** | Dev + tests. | `CREATED - PHASE 05` |
| `backend/src/services/payment/StorePickupPayAdapter.ts` | Pay-at-store adapter (`pay_on_collection`, refund recorded only). | **Phase 05** | Store pickup payments. | `CREATED - PHASE 05` |
| `backend/src/services/order/orderNumberService.ts` | Sequential numbers from counters + peppered tracking tokens (HMAC with `ORDER_TOKEN_SECRET`, SHA-256 stored, constant-time compare). | **Phase 05** | Order identifiers. | `CREATED - PHASE 05` |
| `backend/src/services/order/stockReservationService.ts` | Allocation planning (pickup branch / delivery greedy split), atomic conditional decrements with compensation, exact release, expiry sweep, pickup availability. | **Phase 05** | No check-then-write stock. | `CREATED - PHASE 05` |
| `backend/src/services/order/orderStatusService.ts` | Transition table + roles, idempotent payment confirmation, invoice/cart/claim/email side effects, staff transitions, tracking, mark paid, manager cancel (refund on recorded provider, stock release, credit note), late-payment refunds. | **Phase 05** | Order lifecycle engine. | `CREATED - PHASE 05` |
| `backend/src/services/order/accountClaimService.ts` | Resolve/create checkout customer, passwordless accounts, single-use claim tokens (create / consume / reissue). | **Phase 05** | Guest checkout without takeover. | `CREATED - PHASE 05` |
| `backend/src/services/shipping/ShippingService.ts` | The only fee decision: pickup free, free above threshold, else flat fee (VAT-inclusive). | **Phase 05** | GEMINI §2.2. | `CREATED - PHASE 05` |
| `backend/src/services/shipping/CarrierProvider.ts` | `CarrierProvider` contract + `SHIPPING_CARRIER_PROVIDER` registry. | **Phase 05** | Courier adapters plug in here. | `CREATED - PHASE 05` |
| `backend/src/services/shipping/ManualCarrierAdapter.ts` | Staff-entered carrier + tracking number, per-carrier tracking URL templates. | **Phase 05** | Default courier adapter. | `CREATED - PHASE 05` |
| `backend/src/services/shipping/MockCarrierAdapter.ts` | Fake tracking numbers/statuses for tests. | **Phase 05** | Offline courier. | `CREATED - PHASE 05` |
| `backend/src/services/invoice/ZatcaInvoiceService.ts` | ZATCA Phase 1 invoice snapshot + TLV (UTF-8 byte lengths) Base64 QR; behind `TaxInvoiceService` for a future Fatoora service. | **Phase 05** | Simplified tax invoices. | `CREATED - PHASE 05` |
| `backend/src/services/email/EmailService.ts` | Fire-and-forget transactional email routed by `EMAIL_PROVIDER`; `flush()` for tests. | **Phase 05** | GEMINI §2.8. | `CREATED - PHASE 05` |
| `backend/src/services/email/SmtpEmailAdapter.ts` | nodemailer SMTP (Gmail app password). | **Phase 05** | Live email. | `CREATED - PHASE 05` |
| `backend/src/services/email/MockEmailAdapter.ts` | In-memory outbox with failure switch. | **Phase 05** | Dev + tests. | `CREATED - PHASE 05` |
| `backend/src/services/email/templates.ts` | Bilingual (AR first) order confirmed / shipped / ready for pickup / cancelled / claim link templates. | **Phase 05** | Escaped, square-edged HTML + text. | `CREATED - PHASE 05` |
| `backend/src/services/address/AddressLookupService.ts` | Short-code validation, Mongo cache, 4-second adapter timeout, manual fallback, reverse lookup (SPL only). | **Phase 05** | GEMINI §2.9. | `CREATED - PHASE 05` |
| `backend/src/services/address/SplNationalAddressAdapter.ts` | SPL API adapter (`api_key` header, `encode=utf8`, longitude-first `ObjLatLng`, `_L2` twins). | **Phase 05** | Off until a key exists; responses to verify. | `CREATED - PHASE 05` |
| `backend/src/services/address/MockAddressLookupAdapter.ts` | Returns the documented `RRRD2929` sample, "not found" otherwise. | **Phase 05** | Default + tests. | `CREATED - PHASE 05` |
| `backend/src/controllers/orderController.ts` | `quote`, `createOrder` (idempotent, reserve, pay init), `verifyPayment`, `getPaymentConfig`, `trackOrder`, `getMyOrders`, `getOrder`, `getInvoice`; shared DTO mappers + `applyVerification`. | **Phase 05** | Storefront orders API. | `CREATED - PHASE 05` |
| `backend/src/controllers/adminOrderController.ts` | `listOrders`, `getOrder`, `updateStatus`, `setTracking`, `markPaid`, `cancelOrder`. | **Phase 05** | Staff console API. | `CREATED - PHASE 05` |
| `backend/src/controllers/paymentWebhookController.ts` | Moyasar webhook (body `secret_token`, re-fetch + idempotent confirm, `webhook_verification` logging) + dev-only mock completion. | **Phase 05** | Payment events. | `CREATED - PHASE 05` |
| `backend/src/controllers/addressController.ts` | `lookupShortCode`, `reverseGeocode` (always 200 with a status). | **Phase 05** | Checkout address helpers. | `CREATED - PHASE 05` |
| `backend/src/routes/orderRoutes.ts` | `/api/orders` router. | **Phase 05** | Optional auth + owner guards. | `CREATED - PHASE 05` |
| `backend/src/routes/adminOrderRoutes.ts` | `/api/admin/orders` router (staff; cancel manager-only). | **Phase 05** | RBAC guarded. | `CREATED - PHASE 05` |
| `backend/src/routes/paymentRoutes.ts` | `/api/payments` router (webhook, mock completion). | **Phase 05** | Payment events. | `CREATED - PHASE 05` |
| `backend/src/routes/addressRoutes.ts` | `/api/address` router with `express-rate-limit`. | **Phase 05** | Quota protection. | `CREATED - PHASE 05` |
| `backend/tests/order.test.ts` | Quote, card checkout, retry, pickup + pay at store, concurrency, expiry + late refund, VAT incl. shipping, frozen pricing/invoice, transitions + roles, cancel/refund/credit note, numbering, tracking, re-pricing, admin list (15 tests). | **Phase 05** | Isolated in-memory tests via `setup.ts`. | `CREATED - PHASE 05` |
| `backend/tests/payment.test.ts` | Adapter contract suite (mock, store counter, Moyasar stubbed fetch), verify mismatches, replayed verify/webhook, webhook secret, Moyasar end-to-end, provider switch refunds, production guard (15 tests). | **Phase 05** | Isolated in-memory tests via `setup.ts`. | `CREATED - PHASE 05` |
| `backend/tests/checkout_support.test.ts` | Claim tokens + takeover protection, register/resend, email outbox + failure isolation, address lookup (mock, cache, fallback, rate limit), input validation, ZATCA TLV round-trip (12 tests). | **Phase 05** | Isolated in-memory tests via `setup.ts`. | `CREATED - PHASE 05` |

---

## 3. Frontend Asset Inventory & Evolution Plan

### 3.1 Layout & Core Infrastructure

| File Path | Current Responsibility | Target Phase | Planned / Implemented Evolution | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/App.vue` | Master layout shell (announcement, nav, sidebar, footer, drawers, toasts, auth/cart/wishlist sync); minimal layout for admin, auth, the enclosed `/checkout*` pages and printable invoices. | **Phase 01 / 03 / 04 / 05** | Added `/checkout*` + `/orders/:n/invoice` to `isMinimalLayout`. | `REFACTORED - PHASE 05` |
| `frontend/src/assets/main.css` | Global strict 90° CSS reset (`border-radius: 0px`), Karizma CSS variables, local WOFF2 fonts. | **Phase 01** | Core design token stylesheet. | `[REFACTORED - PHASE 01]` |
| `frontend/src/components/NavBar.vue` | Sticky header mounting desktop `MegaMenu`, `SearchModal` trigger, language switcher, live cart/wishlist drawer triggers & badge counters, staff link. | **Phase 01 / 03 / 04** | Wired live wishlist & cart drawer buttons + counters. | `[REFACTORED - PHASE 04]` |
| `frontend/src/components/SiteFooter.vue` | 4-column desktop footer and collapsible touch accordions on mobile. | **Phase 01 / 03** | Upgraded bilingual retail footer. Removed the PayPal payment badge (Phase 05). | `[REFACTORED - PHASE 05]` |
| `frontend/src/components/SideBar.vue` | Slide-out mobile navigation drawer with dynamic 2-tier collapsible category tree, search trigger, and language toggle. | **Phase 01 / 03** | Wired to `catalogStore.categoriesTree` dynamic hierarchy. | `[REFACTORED - PHASE 03]` |
| `frontend/src/router/index.js` | Routes for catalog, PDP, cart/wishlist/share, checkout (`/checkout`, `/checkout/callback`, `/checkout/success`, `/checkout/failed`), orders (`/orders/track`, `/orders/:orderNumber/invoice`, `/account/orders/:orderNumber`, `/account/claim`), and staff `/admin/*` incl. `/admin/orders[/:orderNumber]`. | **Phase 02 / 03 / 04 / 05** | Replaced the checkout placeholder with the Phase 05 flow and order routes. | `REFACTORED - PHASE 05` |

---

### 3.2 State Stores & Utilities

| File Path | Current Responsibility | Target Phase | Planned / Implemented Evolution | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/stores/authStore.ts` | User/JWT session, guest-session header helpers, role getters, and `claimAccount` / `resendClaim` for guest-checkout accounts. | **Phase 02 / 04 / 05** | Added claim-link actions. | `REFACTORED - PHASE 05` |
| `frontend/src/stores/catalogStore.ts` | Pinia store managing 2-tier tree, dynamic facets, price brackets, active filters, search typeahead, and storefront/shipping settings. | **Phase 03** | Central discovery and CMS state management. | `[CREATED - PHASE 03]` |
| `frontend/src/stores/locale.ts` / `localeStore.ts` | Bilingual EN/AR state store + re-export alias (`useLocaleStore`) and `localize()` helper. | **Phase 01 / 03** | Clean modular bilingual localization store. | `[CREATED - PHASE 03]` |
| `frontend/src/locales/translations.ts` | Strict bilingual `LocaleDictionary` (nav, catalog, PDP, cart, wishlist, share, `checkout`, `orderCopy`, `orderStatus`, `paymentStatus`, `paymentMethod`, `invoice`, `claim`, `adminOrders`). | **Phase 01 / 03 / 04 / 05** | Added all checkout, order, invoice, tracking, claim and admin-orders copy (AR + EN). | `REFACTORED - PHASE 05` |
| `frontend/src/types/catalog.ts` | Client catalog contracts incl. `StorefrontSettings` with `PaymentSettings` and `BusinessInfo`. | **Phase 03 / 05** | Added payment toggles + invoice seller info types. | `REFACTORED - PHASE 05` |
| `frontend/src/types/cart.ts` | Strict client TypeScript contracts for Cart, Wishlist, Share payloads, and Toast notifications. | **Phase 04** | Matches backend `/api/cart` & `/api/wishlist` DTOs. | `[CREATED - PHASE 04]` |
| `frontend/src/utils/priceBrackets.ts` | Price bracket generator for quick catalog price filtering. | **Phase 03** | Dynamic SAR price bracket helpers. | `[CREATED - PHASE 03]` |
| `frontend/src/composables/useHorizontalCarousel.ts` | Horizontal carousel scroll & edge-fade composable for `HomeView.vue`. | **Phase 03** | Shared horizontal rail scrolling logic. | `[CREATED - PHASE 03]` |
| `frontend/src/stores/cartStore.js` | Legacy untyped cart store. | **Phase 04** | Replaced completely by strictly typed `cartStore.ts`. | `[REMOVED - PHASE 04]` |
| `frontend/src/stores/cartStore.ts` | Pinia cart store with localStorage reactivity, active-warehouse clamping, VAT/shipping getters mirroring the backend formula (VAT on items + shipping), and MongoDB sync. | **Phase 04 / 05** | Mirrors shipping VAT; cleared via `clearCart()` after confirmed orders. | `REFACTORED - PHASE 05` |
| `frontend/src/stores/wishlistStore.ts` | Variant-aware Pinia Wishlist store supporting guest/user sync, Move to Cart, Add All to Cart, and Share Modal triggers. | **Phase 04** | Full Wishlist state & backend sync. | `[CREATED - PHASE 04]` |
| `frontend/src/stores/toastStore.ts` | Floating toast notification store for Cart, Wishlist, Warning, and Info alerts. | **Phase 04** | Powers global `ToastNotification.vue`. | `[CREATED - PHASE 04]` |

---
| `frontend/src/types/order.ts` | Client contracts for quote, create, verify, payment config, tracking, invoice and admin order DTOs. | **Phase 05** | Matches backend `types/order.ts`. | `CREATED - PHASE 05` |
| `frontend/src/stores/checkoutStore.ts` | Checkout form + national address lookup, server quote, payment config, idempotent order create / retry, mock completion, verify, per-tab attempt snapshot. | **Phase 05** | Checkout state engine. | `CREATED - PHASE 05` |
| `frontend/src/constants/ksaCities.ts` | Bilingual Saudi city list for the delivery address. | **Phase 05** | City dropdown + SPL matching. | `CREATED - PHASE 05` |
| `frontend/index.html` | Vite HTML entry (`#app` mount + `src/main.js`). | **Phase 01 / 05** | Removed the PayPal SDK `<script>` tag (Phase 05). | `REFACTORED - PHASE 05` |
| `frontend/package.json` | Frontend dependencies & scripts. | **Phase 01 / 05** | Added `leaflet`, `qrcode` (+ types). | `REFACTORED - PHASE 05` |

### 3.3 Components & Views

| File Path | Current Responsibility | Target Phase | Planned / Implemented Evolution | Status |
| :--- | :--- | :---: | :--- | :---: |
| `frontend/src/views/LoginView.vue` | Customer sign in view mounting `AuthForm`. | **Phase 02** | Split 50/50 portal. | `[REFACTORED - PHASE 02]` |
| `frontend/src/views/RegisterView.vue` | Customer registration view mounting `AuthForm`. | **Phase 02** | Split 50/50 portal. | `[REFACTORED - PHASE 02]` |
| `frontend/src/components/AuthForm.vue` | Editorial 50/50 auth portal with password strength indicator & guest bypass. | **Phase 02** | Responsive bilingual auth portal. | `[REFACTORED - PHASE 02]` |
| `frontend/src/views/admin/AdminLoginView.vue` | Dedicated obsidian staff login portal. | **Phase 02** | Role-guarded staff entrypoint. | `[CREATED - PHASE 02]` |
| `frontend/src/components/account/PasswordSetupModal.vue` | Post-guest password setup dialog. | **Phase 02** | 4-tier password strength meter. | `[CREATED - PHASE 02]` |
| `frontend/src/components/admin/AdminLayout.vue` | Master administrative shell with dark sidebar, breadcrumbs, storefront link, and locale switcher. | **Phase 03** | Shared layout across all `/admin/*` views. Added the Sales → Orders sidebar link (Phase 05). | `[REFACTORED - PHASE 05]` |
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
| `frontend/src/views/admin/AdminView.vue` | Admin Console overview dashboard linking Products, Categories/Specs/Brands, Storefront Visual Customizer, and Settings. | **Phase 03** | Clean operational hub. Added the Orders hub card (Phase 05). | `[REFACTORED - PHASE 05]` |
| `frontend/src/views/admin/AdminProductsView.vue` | Admin Products & Inventory table with toolbar filters, server sorts, warehouse stock breakdown, and quick inline price/stock edit. | **Phase 03** | Multi-warehouse matrix & status badges. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminProductEditView.vue` | Dynamic bilingual Product Editor with coupled Category/Subcategory selectors, dynamic category specs, Multer+Sharp uploads, and SKU Variant Matrix. | **Phase 03** | Supports any attribute set and dynamic warehouses. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminCategoriesView.vue` | Taxonomy tree, inherited spec template & override checkboxes, dynamic Attribute builder (with Custom Keys & swatches), and Brands management (both with Multer+Sharp local uploads). | **Phase 03** | Unified Categories, Specs & Brands hub. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminStorefrontCmsView.vue` | Storefront Visual Customizer with Draft Preview (`?preview=true`) and Publish confirmation modal. | **Phase 03** | Manages hero slides, bars, and category shelves safely. | `[CREATED - PHASE 03]` |
| `frontend/src/views/admin/AdminBusinessSettingsView.vue` | Settings (`/admin/settings/business`): warehouses CRUD; store, tax & shipping settings; checkout payment method toggles; seller legal name / VAT / CR / address for ZATCA invoices. | **Phase 03 / 05** | Added payment toggles + business info form. | `REFACTORED - PHASE 05` |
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
| `frontend/src/views/CheckoutPlaceholderView.vue` | Temporary Phase 04 checkout placeholder. | **Phase 05** | Deleted; replaced by `CheckoutView.vue`. | `REMOVED - PHASE 05` |
| `frontend/src/views/admin/products/*` | Legacy student admin product views. | **Phase 03** | Deleted and replaced by `AdminProductsView.vue` & `AdminProductEditView.vue`. | `[REMOVED - PHASE 03]` |
| `frontend/src/views/admin/categories/*` | Legacy student admin category views. | **Phase 03** | Deleted and replaced by `AdminCategoriesView.vue`. | `[REMOVED - PHASE 03]` |
| `frontend/src/views/admin/brands/*` | Legacy student admin brand views. | **Phase 03** | Deleted and replaced by `AdminCategoriesView.vue`. | `[REMOVED - PHASE 03]` |
| `frontend/src/components/AdminForms.vue` | Legacy student admin form wrapper. | **Phase 03** | Deleted and replaced by modular admin views. | `[REMOVED - PHASE 03]` |
| `frontend/src/views/CheckoutView.vue` | Enclosed 3-step checkout: details + national address (lookup, map pin), delivery or branch pickup with availability, Moyasar / mock / pay at store. | **Phase 05** | Stitch `checkout_page`. | `CREATED - PHASE 05` |
| `frontend/src/views/CheckoutCallbackView.vue` | Provider return page: server-side verification, then success / failed. | **Phase 05** | 3-D Secure return. | `CREATED - PHASE 05` |
| `frontend/src/views/OrderSuccessView.vue` | Confirmation with invoice QR link, tracking link, claim box / existing-account notice. | **Phase 05** | Stitch `sucess_order_page`. | `CREATED - PHASE 05` |
| `frontend/src/views/OrderFailedView.vue` | Decline reason, retry on the same order while reserved, start again. | **Phase 05** | Stitch Payment Unsuccessful. | `CREATED - PHASE 05` |
| `frontend/src/views/OrderDetailView.vue` | Tracking stepper via token link or logged-in owner (masked phone for token view). | **Phase 05** | Stitch Order Details & Live Tracking. | `CREATED - PHASE 05` |
| `frontend/src/views/InvoiceView.vue` | Printable bilingual simplified tax invoice / credit note with client-side QR. | **Phase 05** | Browser "Save as PDF". | `CREATED - PHASE 05` |
| `frontend/src/views/AccountClaimView.vue` | Set password from the emailed claim link; generic resend. | **Phase 05** | Guest account activation. | `CREATED - PHASE 05` |
| `frontend/src/views/PurchasesView.vue` | Temporary "My orders" list from `GET /api/orders/mine`. | **Phase 05** | Rewired from the PayPal purchases API; Phase 06 replaces it. | `REFACTORED - PHASE 05` |
| `frontend/src/views/admin/AdminOrdersView.vue` | Orders hub: status tabs + counts, fulfillment filter, search, pagination, VAT-missing banner. | **Phase 05** | Stitch Orders & Logistics Hub. | `CREATED - PHASE 05` |
| `frontend/src/views/admin/AdminOrderDetailView.vue` | Fulfillment detail: allocations, customer/address, payment, history, allowed actions (status, tracking, mark paid, manager cancel). | **Phase 05** | Stitch Order Fulfillment Detail. | `CREATED - PHASE 05` |
| `frontend/src/components/checkout/CheckoutOrderSummary.vue` | Sticky summary from the server quote. | **Phase 05** | Checkout sidebar. | `CREATED - PHASE 05` |
| `frontend/src/components/checkout/AddressMapPicker.vue` | Leaflet + OSM map pin with geolocation. | **Phase 05** | Optional delivery location. | `CREATED - PHASE 05` |
| `frontend/src/components/checkout/MoyasarPaymentForm.vue` | Loads moyasar-payment-form 2.3.1 and fulfills the payment intent. | **Phase 05** | Card data never touches our servers. | `CREATED - PHASE 05` |
| `frontend/src/components/checkout/MockPaymentPanel.vue` | Dev-only Approve / Decline panel. | **Phase 05** | Mock card provider UI. | `CREATED - PHASE 05` |

---

## 4. Lifecycle Protocol: When is this Map Updated?

1. **During Planning & Spec Creation**:
   * Every spec authored MUST check this map to verify which existing files already exist before creating any new file (modify/upgrade existing assets rather than duplicating).
2. **During Implementation**:
   * When an agent implements a phase, it updates the `Status` column (`[BASELINE]` $\rightarrow$ `[REFACTORED - PHASE XX]`, `[CREATED - PHASE XX]`, or `[REMOVED - PHASE XX]`) upon passing verification gates.
