# Technical Specification: Phase 04 — Product Detail Page (PDP), Cart & Wishlist Engine
**Target Phase**: `Phase 04` of 07  
**Artifact Path**: `specs/phase04_pdp_cart_and_wishlist.md`  
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`, `.agents/rules/grounded-terminology.md`, `.agents/rules/no-contracting-or-projects.md`

---

## 1. Goal & Technical Scope

The goal of Phase 04 is to deliver the complete product detail, shopping cart, wishlist, and accountless sharing experience across Karizma Middle East, adhering to **The Abyat / Dayzer Standard** (everyday retail e-commerce terminology, dynamic category-driven attributes & warehouses from Phase 03, and 100% guest accessibility):

1. **Interactive Product Detail Page (`ProductView.vue` at `/product/:idOrSlug`)**:
   * Rebuild the legacy placeholder into Stitch `dedicated_porduct_page` (`592c7ae4...`), reachable directly from `ItemCard.vue` (`/product/${slug || _id}`) without conflicting with the `/products` catalog route.
   * **Gallery & Media**: High-resolution photo gallery (`image`, `hoverImage`, `gallery`), thumbnail picker, zoom preview, and one-click technical spec-sheet PDF download (`specSheetPdfUrl`).
   * **Dynamic Category-Scoped Option Selectors (Aligned with Phase 03)**:
     * Rather than hardcoding downlight-only pickers (`finish / cct / beamAngle`), query the product's assigned category effective attributes (`GET /api/categories/effective-template` + `GET /api/attributes`) and render interactive selector groups ONLY for the product's active option axes (`variantAxis: true`) populated in `variants[].variantSpecs` (with backward-compatible fallback to `variant.finish`, `variant.cct`, `variant.beamAngle`).
     * Option groups with `colorHex` swatches (like Color / Finish) render tactile square color swatch tiles; enum/multi-value axes (CCT, Beam Angle, Switch Gang, Amperage, or any custom attribute) render clean 90° pill buttons.
   * **Dynamic Specifications Table**: Render all non-option `product.specs` using localized attribute labels and units from `/api/attributes` (falling back gracefully to `opticalSpecs`), instead of fixed downlight-only headers.
   * **Live Variant SKU, Price & Warehouse Stock Display**:
     * Updates active `variant.sku` and computed price (`basePrice + variant.priceAdjustment`) reactively as options are selected.
     * Calculates available quantity dynamically from `variant.warehouseStock` across **active** `Warehouse` records (`GET /api/settings/warehouses?activeOnly=true`).
     * Reads `showMultiWarehouseStock` from `storefrontSettings`: when `false`, shows consolidated stock (*"In Stock • 45 available"*); when `true`, renders the per-warehouse availability breakdown by localized warehouse name.
   * **Related Products Shelf**: 4-card horizontal shelf displaying related items from the same category using `ItemCard.vue`.

2. **Slide-Over Mini-Cart Drawer (`CartDrawer.vue`)**:
   * Right-edge slide-over drawer matching Stitch `cf5b67b3...` that automatically opens upon clicking **"Add to Cart"**.
   * Displays selected variant SKU + localized option labels, quantity steppers clamped to real-time warehouse stock, line subtotals, and triggers for **View Full Cart** (`/cart`) and **Proceed to Checkout**.
   * **Configurable Free Delivery Progress Bar (No Hardcoded Threshold)**: Reads `storefrontSettings.shippingSettings` (`freeShippingEnabled`, `freeShippingThreshold`, `flatShippingFee`) directly from `catalogStore.storefrontSettings`:
     * When `freeShippingEnabled === true`, shows live progress toward `freeShippingThreshold` SAR (or *"Free Express Delivery Unlocked"*).
     * When `freeShippingEnabled === false`, hides the free-delivery progress bar cleanly and displays the standard delivery fee notice (`flatShippingFee` SAR).

3. **Full 2-Column Cart Page (`CartView.vue`)**:
   * Rebuild the legacy PayPal placeholder into Stitch `shopping_cart_page` (`bfa765b4...`) with itemized configured variants, 90° quantity steppers (`IncrementOrDecrementButton.vue`), itemized ZATCA VAT breakdown, configurable shipping calculation (`shippingSettings`), Tabby 4x installment preview, promo code input UI, **"Share Cart"** trigger, and empty cart recovery state (`7076917d...`).
   * **VAT-Inclusive Pricing & Dynamic Tax Rate (Option B — Locked Decision)**:
     * All catalog prices (`basePrice + variant.priceAdjustment`) are **VAT-inclusive** (e.g., an item listed at `115.00 SAR` stays `115.00 SAR` in Cart — zero surprise markup added at checkout).
     * **Zero Hardcoded Tax Percent**: Cart and Order Summary read `taxRatePercent` live from `storefrontSettings.taxSettings.taxRatePercent` (configurable `0–100%` under Settings `/admin/settings/business`, default `15`).
     * Included VAT is extracted directly from the item subtotal:
       `vatAmount = itemsSubtotal * (rate / (100 + rate))` and `subtotalExclVat = itemsSubtotal - vatAmount`.
     * Changing `taxRatePercent` in Settings affects active shopping carts and all new orders immediately while past sold orders retain their purchase-time invoice snapshot (enforced in Phase 05/06).

4. **Saved Items / Wishlist Page (`WishlistView.vue`) & Wishlist Drawer (`WishlistDrawer.vue`)**:
   * Rebuild matching Stitch `10b06c03...`, `d50d6d11...`, and empty wishlist state (`684d6919...`) with saved items, current SAR pricing, **"Move to Cart"** / **"Add All to Cart"** triggers, and lock-in stock status checks.
   * **Seamless `ItemCard.vue` & `NavBar.vue` Wiring (Preserve Existing Card UI)**:
     * Keep the clean existing heart icon button inside `ItemCard.vue` visually untouched (do NOT re-add optical badges, finish dots, or quick-add clutter to `ItemCard.vue`).
     * Replace `ItemCard.vue`'s temporary local `isWishlisted` state with `useWishlistStore` (`isInWishlist` + `toggleItem`), and wire `NavBar.vue`'s `wishlistCount` badge and wishlist button to open `WishlistDrawer.vue`.

5. **Accountless Wishlist & Cart Sharing (`ShareModal.vue`, `SharedWishlistView.vue`)**:
   * Unique read-only share URLs (`/wishlist/share/:token` and `/cart/share/:token`) and 1-click WhatsApp trigger. Anyone can open a shared link without creating an account and click **"Copy All to My Cart"**.

6. **Graceful Handling of Inactive (`draft` / `archived`) & Non-Existent Products**:
   * **Non-existent URL** (`GET /api/products/:idOrSlug` → `404`): Renders `404View` (*"This Space is Currently Unlit"*).
   * **Inactive / Unpublished / Archived Product** (`GET /api/products/:idOrSlug` → `410` with `{ available: false, message: 'Product no longer available', product: { name, category, brand } }` for non-staff requests): Renders a clean **"Product no longer available"** notice with category/brand alternative links, never allowing add-to-cart or exposing unpublished pricing.
   * **In Shared Carts / Wishlists**: Displays a clear disabled card stating *"This product is no longer available"* with zero crashes while remaining active items stay copyable to cart.

7. **Hybrid Client/Server Cart & Wishlist Sync**:
   * Instant 0ms reactive UI backed by `localStorage`, asynchronously synchronized to MongoDB via the existing anonymous `guestId` (`guestSession` middleware) or authenticated user JWT.

8. **Real-Time Stock Validation**:
   * Prevents adding out-of-stock variants to the cart while still allowing **"Save to Wishlist"**. Dynamically clamps cart quantities to available active-warehouse inventory if stock drops.

9. **Product Rich Snippets (JSON-LD) & OpenGraph Preview (`@unhead/vue`)**:
   * Set `@unhead/vue` `title`, `meta` (`description`, `og:title`, `og:description`, `og:image`, `og:price:amount`, `og:price:currency: SAR`), `canonical` link (`/product/:slug`), `BreadcrumbList` JSON-LD, and `schema.org/Product` JSON-LD structured data on `ProductView.vue`.

---

## 1.1 Target User Stories & Acceptance Scenarios

### User Story 1: Everyday Shopper / Product Option Selection & Carting
> **As an** everyday homeowner, apartment renovator, or electrician,  
> **I want** to view a product's specifications and select its available options (such as Color, CCT, Beam Angle, or Switch Outlets),  
> **So that** I see the exact SKU, price, and stock availability before adding to cart.

* **Scenario 1.1 (Dynamic Variant Selection):**
  * **Given** a customer opens `/product/hylumen-anti-glare-downlight`,
  * **When** they choose option *Champagne Gold*, *3000K Warm White*, and *24°*,
  * **Then** the SKU updates to `KZ-HYL-10W-GLD-30K-24`, the price updates reactively (`basePrice + priceAdjustment`), and stock status reflects the sum of active warehouses for that variant (with breakdown if `showMultiWarehouseStock` is enabled).
* **Scenario 1.2 (Adding Configured Product to Cart):**
  * **Given** the customer selected an in-stock variant,
  * **When** they click **"Add to Cart"**,
  * **Then** the slide-over Mini-Cart Drawer (`CartDrawer.vue`) automatically opens on the right edge showing the product, chosen options, line subtotal, and the configurable free-delivery bar (when `shippingSettings.freeShippingEnabled` is `true`).

### User Story 2: Guest Customer / Accountless Cart & Wishlist Sharing via WhatsApp
> **As an** everyday shopper coordinating lighting purchases with a family member or electrician,  
> **I want** to share my wishlist or cart via WhatsApp or link without anyone creating an account,  
> **So that** they can review the exact items and copy them into their own cart in one click.

* **Scenario 2.1 (Generating Public Share Link):**
  * **Given** an unauthenticated guest has 5 items in their wishlist,
  * **When** they click **"Share Wishlist"**,
  * **Then** `ShareModal.vue` opens with a public URL (`/wishlist/share/<token>`) and a WhatsApp share button containing localized text (*"Check out my saved items from Karizma Middle East: ..."*).
* **Scenario 2.2 (Recipient Opening Shared Link):**
  * **Given** another person opens the shared link in a private browser window,
  * **When** the page renders,
  * **Then** they see the saved items without any login prompt, and clicking **"Copy All to My Cart"** adds all in-stock items directly into their own cart.
* **Scenario 2.3 (Unavailable Item Handling in Shared List & PDP):**
  * **Given** a product was later set to `archived` or `draft` in Admin,
  * **When** a customer visits its `/product/:slug` URL or opens a shared list containing it,
  * **Then** `/api/products/:idOrSlug` returns `410` (for non-staff), PDP renders *"Product no longer available"* with category links, and shared lists display a disabled notice card while other active items remain copyable.

### User Story 3: Transparent Totals & Dynamic Shipping Thresholds
> **As a** customer reviewing my cart,  
> **I want** clear ZATCA VAT, shipping fees, and live free-shipping eligibility reflecting store settings,  
> **So that** cart totals are accurate before proceeding to checkout.

* **Scenario 3.1 (Shipping Settings Integration):**
  * **Given** an admin toggles `freeShippingEnabled` or updates `freeShippingThreshold` / `flatShippingFee` in `/admin/settings/business`,
  * **When** the customer opens `CartDrawer.vue` or `/cart`,
  * **Then** the delivery progress bar and shipping fee calculation update dynamically with zero hardcoded numbers.

---

## 2. Exact File Manifest

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/cart.ts` | Strict TypeScript interfaces for Cart Item (with dynamic `selectedSpecs`), Cart Payload, Wishlist Item, Share Token, and Stock Validation Response. |
| `backend/models/cart.model.js` | Mongoose schema for Guest & User Cart sessions (`guestId`, `userId`, `items: [{ product, variantSku, selectedSpecs, quantity, priceAtAddition }]`). |
| `backend/models/wishlist.model.js` | Mongoose schema for Guest & User Wishlists (`guestId`, `userId`, `items: [{ product, variantSku }]`, `shareToken`). |
| `backend/controllers/cartController.js` | Cart endpoints: Get cart, Add/Update/Remove item, Sync guest cart, Validate active-warehouse stock, Calculate configurable shipping, Share cart token, Get shared cart. |
| `backend/controllers/wishlistController.js` | Wishlist endpoints: Get wishlist, Toggle item, Move to cart, Share wishlist token, Get shared wishlist. |
| `backend/routes/cartRoutes.js` | Routes for `/api/cart/*`. |
| `backend/routes/wishlistRoutes.js` | Routes for `/api/wishlist/*`. |
| `backend/tests/cart.test.ts` | Automated in-memory test suite verifying cart math, ZATCA VAT, dynamic warehouse stock clamping, configurable shipping rules, `410` unavailable item flagging, guest session sync, and share tokens via `backend/tests/setup.ts`. |
| `frontend/src/types/cart.ts` | Client-side TypeScript contracts for Cart, CartItem, Wishlist, WishlistItem, and SharePayload. |
| `frontend/src/stores/wishlistStore.ts` | Pinia store managing client wishlist, `isInWishlist`, drawer toggle, backend guest sync, and share token generation. |
| `frontend/src/components/cart/CartDrawer.vue` | Right-edge slide-over Mini-Cart Drawer matching Stitch `cf5b67b3...` with configurable shipping progress bar. |
| `frontend/src/components/wishlist/WishlistDrawer.vue` | Right-edge slide-over Wishlist Drawer matching Stitch `d50d6d11...`. |
| `frontend/src/components/wishlist/ShareModal.vue` | Universal Share Dialog for Wishlist and Cart matching Stitch `5f248cc6...` with WhatsApp trigger and 1-click link copy. |
| `frontend/src/components/ui/ToastNotification.vue` | Floating alert toast for Added to Cart (`e73d1eee...`) and Saved to Wishlist (`10e25a93...`). |
| `frontend/src/views/WishlistView.vue` | Full Saved Items / Wishlist view matching Stitch `10b06c03...` and empty state `684d6919...`. |
| `frontend/src/views/SharedWishlistView.vue` | Public read-only shared wishlist and cart receiver (`/wishlist/share/:token` and `/cart/share/:token`) with unavailable-item fallbacks. |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `frontend/src/stores/cartStore.js` $\rightarrow$ `cartStore.ts` | **Upgrade Store to TypeScript**: Replace legacy localStorage-only array with strict Pinia store (`useCartStore`) storing `variantSku`, localized `variantSpecs` option labels, live warehouse stock validation, VAT & configurable `shippingSettings` getters, drawer toggle, and guest/JWT backend sync. |
| `frontend/src/views/ProductView.vue` | **Upgrade PDP (`/product/:idOrSlug`)**: Rebuild into Stitch `dedicated_porduct_page` (`592c7ae4...`): Image gallery + zoom preview, dynamic attribute option pickers driven by category `specTemplate` & `variantSpecs`, dynamic technical specs table, PDF spec-sheet download, warehouse-aware stock status (`showMultiWarehouseStock`), `@unhead/vue` Product JSON-LD + OG meta + canonical URL, related products shelf, and `410` unavailable vs `404` guards. |
| `frontend/src/views/CartView.vue` | **Upgrade Cart View**: Rebuild legacy PayPal placeholder into Stitch `shopping_cart_page` (`bfa765b4...`): 2-column layout, variant details, 90° quantity steppers, Option B VAT-inclusive breakdown reading live `taxSettings.taxRatePercent`, configurable delivery fee / free delivery indicator, Tabby preview, Share Cart trigger, and empty cart state (`7076917d...`). |
| `frontend/src/components/ItemCard.vue` | **Keep Heart Icon UI / Upgrade Logic Only**: Preserve the card's clean layout and existing heart button design verbatim (zero extra badges or quick-add clutter); wire `handleToggleWishlist` and `isWishlisted` directly to `useWishlistStore`. |
| `frontend/src/components/IncrementOrDecrementButton.vue` | **Upgrade Stepper**: Rebuild with strict 90° geometric edges (`border-radius: 0px`), tactile +/- buttons, and disabled max-stock state. |
| `frontend/src/components/NavBar.vue` | Wire Cart trigger and Wishlist icon (`wishlistCount` computed from `useWishlistStore` replacing `ref(0)`) to toggle `CartDrawer.vue` and `WishlistDrawer.vue`. |
| `frontend/src/App.vue` | Mount `CartDrawer.vue`, `WishlistDrawer.vue`, `ShareModal.vue`, and `ToastNotification.vue` globally. |
| `frontend/src/router/index.js` | Register `/wishlist`, `/wishlist/share/:token`, and `/cart/share/:token`, keeping `/product/:idOrSlug` (with `product` route name matching `ItemCard.vue`). |

### C. Files to Delete:
* **None**. Existing files are upgraded in-place.

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & Cart/Wishlist Schemas
1. Create `backend/src/types/cart.ts` and `frontend/src/types/cart.ts`.
2. Create `backend/models/cart.model.js` (`guestId`, optional `userId`, `items` with `product`, `variantSku`, `quantity`, `priceAtAddition`).
3. Create `backend/models/wishlist.model.js` (`guestId`, optional `userId`, `items` with `product`, `variantSku`, unique `shareToken`).

### Step 2: Backend Cart & Wishlist Controllers, Routes & Tests
1. Create `backend/controllers/cartController.js`:
   * Shared stock helper computing variant stock from `variants[].warehouseStock` summed across active `Warehouse` records (`WarehouseModel.find({ isActive: true })`).
   * `getCart`: Resolves live product status (`status === 'active'`), flags inactive/deleted items (`isAvailable: false`), computes shipping dynamically from active `StorefrontSettings.shippingSettings`, and clamps out-of-range quantities.
   * `addToCart` / `updateQuantity`: Validates real-time variant stock and clamps quantities cleanly.
   * `createShareToken` / `getSharedCart`: Public read-only shared cart support with unavailable-item fallback cards.
2. Create `backend/controllers/wishlistController.js`:
   * `getWishlist`, `toggleWishlistItem`, `moveToCart`, `createShareToken`, `getSharedWishlist`.
3. Mount routes in `backend/routes/cartRoutes.js` and `backend/routes/wishlistRoutes.js` inside `backend/index.js`.
4. Create `backend/tests/cart.test.ts` testing active-warehouse stock summation, configurable `shippingSettings` (enabled & disabled free shipping), ZATCA VAT rounding, `draft`/`archived` item unavailability flagging, guest cart merge/sync, and share tokens against `backend/tests/setup.ts`.

### Step 3: Upgraded Pinia State Stores (`cartStore.ts` & `wishlistStore.ts`)
1. Upgrade `frontend/src/stores/cartStore.js` $\rightarrow$ `cartStore.ts` (`useCartStore`) with getters consuming `useCatalogStore().storefrontSettings?.shippingSettings` (`freeShippingEnabled`, `freeShippingThreshold`, `flatShippingFee`) and `taxSettings.taxRatePercent` (Option B VAT-inclusive extraction) cleanly with zero hardcoded numbers.
2. Create `frontend/src/stores/wishlistStore.ts` (`useWishlistStore`) and wire it into `ItemCard.vue` (heart icon logic only) and `NavBar.vue` (`wishlistCount` + drawer trigger). Keep `vatIncluded` UI labels dynamic with live `taxRatePercent`.

### Step 4: Upgraded Product Detail Page (`ProductView.vue`)
1. Rebuild `frontend/src/views/ProductView.vue`:
   * Fetch `GET /api/products/${idOrSlug}`: handle `404` $\rightarrow$ 404 route/state, `410` (`available: false`) $\rightarrow$ clean *"Product no longer available"* view with category/brand alternative links.
   * Render dynamic variant option pickers (`variantAxis: true` attributes with `colorHex` swatches where set) and dynamic localized technical specs table from `GET /api/categories/effective-template` + `GET /api/attributes`.
   * Live SKU, price (`basePrice + variant.priceAdjustment`), PDF spec-sheet download button, and stock display (respecting `storefrontSettings.showMultiWarehouseStock` across active `Warehouse` entries).
   * `@unhead/vue` Product JSON-LD (`schema.org/Product`), `BreadcrumbList` JSON-LD, OpenGraph tags, and canonical URL (`/product/${slug}`).
   * 4-card related products shelf (`ItemCard.vue`).

### Step 5: Slide-Over Drawers & Global Modals
1. Build `CartDrawer.vue`, `WishlistDrawer.vue`, `ShareModal.vue`, and `ToastNotification.vue` with strict `border-radius: 0px` and scoped CSS.

### Step 6: Full Cart Page, Wishlist Page & Shared Receiver
1. Rebuild `CartView.vue`, create `WishlistView.vue` and `SharedWishlistView.vue`, and mount drawers/modals in `App.vue`.

---

## 4. Verification Plan

### Automated Verification Gate
```powershell
npm run format --prefix frontend
npm run typecheck --prefix frontend
npm run lint --prefix frontend
npm run build --prefix frontend
npm run typecheck --prefix backend
npm test --prefix backend
```

### 60-Second Human Acceptance Script
1. **Dynamic Option Selection & Stock on PDP**: Open an active product at `/product/:slug`, select variant options, verify SKU, price, specs table, and stock display (toggle *"Show per-warehouse stock breakdown"* under **Settings** `/admin/settings/business` and verify PDP updates accordingly).
2. **Add to Cart & Configurable Free Shipping**: Click **"Add to Cart"** $\rightarrow$ `CartDrawer.vue` slides open; toggle *"Enable Free Express Shipping"* and change threshold in `/admin/settings/business` and confirm Cart drawer/page updates dynamically.
3. **Wishlist Heart Icon & Sharing**: Click the existing heart icon on an `ItemCard`, open `WishlistDrawer.vue` / `/wishlist`, click **"Share Wishlist"**, open the share link in incognito, and click **"Copy All to My Cart"**.
4. **Unavailable Product Guard**: Set a product to `archived` or `draft` in Admin, visit `/product/:slug` logged out, and confirm the friendly *"Product no longer available"* page renders instead of `200` product details or a crash.

---

## 5. Negative Constraints (Strict Guardrails)
* **NO Mandatory Login for Cart / Wishlist**: Guests can add to cart, configure product options, manage wishlists, and share without creating an account.
* **NO Hardcoded Downlight-Only Specs, Tax Rates, or Thresholds**: Variant pickers, spec tables, warehouse stock totals, `taxRatePercent`, and `shippingSettings` MUST read dynamically from database settings and category attributes.
* **NO Unwanted Card Clutter**: Keep `ItemCard.vue`'s visual layout clean; only wire the heart icon's click/active logic behind it.
* **NO Contracting or Pretentious Terminology**: Strictly follow `.agents/rules/grounded-terminology.md` and `.agents/rules/no-contracting-or-projects.md` (zero `project cart`, `project wishlist`, `fixture`, `luminaire`, `showroom`, `BOQ`).
* **NO Tailwind CSS & NO Rounded Corners**: Scoped CSS + strict `border-radius: 0px`.

---

## 6. Living Documentation Updates (Post-Verification)
Upon passing verification gates:
1. Update `.agents/sources/codebase-map.md`: Mark Phase 04 files as `[REFACTORED - PHASE 04]` / `[CREATED - PHASE 04]`.
2. Update `roadmap.md`: Mark Phase 04 as completed.
