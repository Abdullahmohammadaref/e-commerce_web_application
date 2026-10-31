# Technical Specification: Phase 04 — Product Detail Page (PDP), Cart & Wishlist Engine
**Target Phase**: `Phase 04` of 07  
**Artifact Path**: `specs/phase04_pdp_cart_and_wishlist.md`  
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`

---

## 1. Goal & Technical Scope

The goal of Phase 04 is to deliver the complete individual luminaire specification, cart management, and wishlist sharing experience across Karizma Middle East, adhering to **The Abyat Model** (complete finished luminaires, zero pretentious jargon, 100% accountless accessibility):
1. **Interactive Product Detail Page (`ProductView.vue`)**: Rebuild into Stitch `dedicated_porduct_page` (`592c7ae4...`) featuring multi-angle photo gallery, optical variant matrix selector (Finish swatches, CCT chips `2700K/3000K/4000K`, Beam Angle buttons `15°/24°/36°`), Cutout diameter callout (`Ø75mm`), live SKU and SAR price updates, tabbed technical specs matrix (Power, Lumens, CRI, UGR, IP rating), technical PDF cut-sheet download, and Related Products shelf (like Dayzer and Abyat).
2. **Slide-Over Mini-Cart Drawer (`CartDrawer.vue`)**: Right-edge slide-over drawer matching Stitch `cf5b67b3...` that automatically slides out upon clicking "Add to Cart", displaying configured fixture variants, line subtotals, free delivery progress bar, and triggers for full cart review and checkout.
3. **Full 2-Column Cart Page (`CartView.vue`)**: Rebuild into Stitch `shopping_cart_page` (`bfa765b4...`) with itemized configured variants, quantity steppers, 15% ZATCA VAT breakdown, Tabby installment teaser, promo code input, and empty cart recovery state (`7076917d...`).
4. **Project Wishlist & Wishlist Drawer (`WishlistView.vue` & `WishlistDrawer.vue`)**: Project schedule matching Stitch `10b06c03...` and slide-over wishlist drawer (`d50d6d11...`) with locked-in SAR pricing, move-to-cart triggers, and empty wishlist state (`684d6919...`).
5. **Accountless Wishlist & Cart Sharing**: Unique read-only share URLs (`/wishlist/share/:token` and `/cart/share/:token`) and 1-click WhatsApp trigger. Anyone can view without creating an account and click "Copy to My Cart".
6. **Graceful Handling of Unlisted / Removed Products**:
   * If an item in a shared cart or wishlist was unlisted, unpublished, or deleted: displays a clear friendly notice: *"This product is no longer available"* (zero crashes or blank rows).
   * If a visitor enters an invalid product URL that never existed: renders 404 Page (*"This Space is Currently Unlit"*).
   * If a product exists in the database but is currently unlisted/unpublished: displays a polite *"Product no longer available"* notice with category suggestions.
7. **Hybrid Client/Server Cart & Wishlist Sync**: Instant 0ms reactive UI updates backed by `localStorage`, asynchronously synchronized to MongoDB via anonymous `guestId` (or user JWT).
8. **Real-Time Stock Validation**: Prevents adding out-of-stock variants to the cart, while keeping "Save to Wishlist" available. Dynamically clamps cart quantities to available stock if warehouse inventory changes.
9. **Product Rich Snippets (JSON-LD) & OpenGraph WhatsApp Preview**: Implement `@unhead/vue` OpenGraph meta tags (`og:title`, `og:description`, `og:image`, `og:price:amount`, `og:price:currency: SAR`) so sharing on WhatsApp / social media displays an attractive product preview card, alongside JSON-LD `schema.org/Product` structured data for Google search rich snippets (ratings, price, and in-stock badges).

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Everyday Shopper / Luminaire Specification & Variant Configuration
> **As an** everyday homeowner, contractor, or electrician,  
> **I want** to inspect a lighting fixture's optical specifications and select my desired finish, CCT, and beam angle,  
> **So that** I see the exact SKU, price, and cutout diameter for my ceiling cutouts before adding to cart.

* **Scenario 1.1 (Interactive Variant Selection):**
  * **Given** a user navigates to `/products/hylumen-anti-glare-downlight`,
  * **When** they click finish *Champagne Gold*, CCT *3000K Warm White*, and beam angle *24°*,
  * **Then** the SKU updates to `KZ-HYL-10W-GLD-30K-24`, the price updates reactively (including VAT), and the stock status reflects availability for that specific variant.
* **Scenario 1.2 (Adding Configured Variant to Cart):**
  * **Given** the customer configured a valid in-stock variant,
  * **When** they click *"Add to Cart"*,
  * **Then** the slide-over Mini-Cart Drawer (`CartDrawer.vue`) automatically opens on the right edge showing the luminaire, chosen attributes (*Champagne Gold / 3000K / 24°*), line total, and updated free express delivery progress bar.

### User Story 2: Accountless Contractor / Wishlist & Cart Sharing via WhatsApp
> **As an** electrical contractor or homeowner coordinating with an electrician,  
> **I want** to share my configured wishlist or cart via WhatsApp or a link without anyone needing to create an account,  
> **So that** the other party can immediately review the fixtures and add them to their own cart.

* **Scenario 2.1 (Generating Public Share Link):**
  * **Given** an unauthenticated guest has 5 luminaires in their wishlist,
  * **When** they click *"Share Wishlist"*,
  * **Then** `ShareWishlistModal.vue` opens with a generated link (`http://localhost:5173/wishlist/share/abc123xyz`) and a WhatsApp button containing pre-formatted text (*"Review my lighting fixtures list from Karizma Middle East: ..."*).
* **Scenario 2.2 (Recipient Opening Shared Wishlist):**
  * **Given** another person opens the shared link in a private browser window,
  * **When** the page renders,
  * **Then** they see the full fixture schedule without any login prompts, and tapping *"Copy to My Cart"* adds all available fixtures directly into their own active cart.
* **Scenario 2.3 (Unlisted / Deleted Item Handling in Shared Schedule):**
  * **Given** a shared wishlist contains an item that was subsequently unlisted by store staff,
  * **When** the recipient opens the link,
  * **Then** the unlisted item is shown with a disabled gray card stating: *"This product is no longer available"*, while all remaining active items remain fully copyable to cart.

### User Story 3: Everyday Shopper / Transparent Cart & ZATCA Tax Calculation
> **As an** everyday Saudi customer,  
> **I want** my cart to display transparent 15% ZATCA VAT calculations and local Tabby installments,  
> **So that** there are no hidden surprises when I proceed to checkout.

* **Scenario 3.1 (Cart Page Mathematical Integrity):**
  * **Given** a customer views `/cart` with 1,000 SAR of lighting fixtures,
  * **When** the order summary calculates totals,
  * **Then** it clearly itemizes: Subtotal before tax, 15% ZATCA VAT (`150.00 SAR`), Free Delivery notification, and Tabby 4x monthly installment preview (`287.50 SAR / mo`).

---

## 2. Exact File Manifest

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/cart.ts` | Strict TypeScript interfaces for Cart Item, Cart Payload, Wishlist Item, Share Token, and Stock Validation Response. |
| `backend/models/cart.model.js` | Mongoose schema for Guest & User Cart sessions (`guestId`, `userId`, `items: [{ product, variantSku, quantity, priceAtAddition }]`). |
| `backend/models/wishlist.model.js` | Mongoose schema for Guest & User Wishlists (`guestId`, `userId`, `items: [{ product, variantSku }]`, `shareToken`). |
| `backend/controllers/cartController.js` | Cart endpoints: Get cart, Add/Update/Remove item, Sync guest cart, Validate stock, Share cart token, Get shared cart. |
| `backend/controllers/wishlistController.js` | Wishlist endpoints: Get wishlist, Toggle item, Move to cart, Share wishlist token, Get shared wishlist. |
| `backend/routes/cartRoutes.js` | Routes for `/api/cart/*`. |
| `backend/routes/wishlistRoutes.js` | Routes for `/api/wishlist/*`. |
| `backend/tests/cart.test.ts` | Automated in-memory test suite verifying cart calculations, 15% VAT, stock clamping, guest cart merging, and share tokens using `backend/tests/setup.ts`. |
| `frontend/src/types/cart.ts` | Client-side TypeScript contracts for Cart, CartItem, Wishlist, WishlistItem, and SharePayload. |
| `frontend/src/stores/wishlistStore.ts` | Pinia store managing client wishlist, drawer toggle, and share token generation. |
| `frontend/src/components/cart/CartDrawer.vue` | Slide-over Mini-Cart Drawer on right edge matching Stitch `cf5b67b3...`. |
| `frontend/src/components/wishlist/WishlistDrawer.vue` | Slide-over Wishlist Drawer on right edge matching Stitch `d50d6d11...`. |
| `frontend/src/components/wishlist/ShareModal.vue` | Universal Share Dialog for Wishlist and Cart matching Stitch `5f248cc6...` with WhatsApp trigger and link copy. |
| `frontend/src/components/ui/ToastNotification.vue` | Floating alert toast for Added to Cart (`e73d1eee...`) and Added to Wishlist (`10e25a93...`). |
| `frontend/src/views/WishlistView.vue` | Full Wishlist Project Schedule matching Stitch `10b06c03...` and empty state `684d6919...`. |
| `frontend/src/views/SharedWishlistView.vue` | Public read-only shared wishlist and cart receiver (`/wishlist/share/:token` and `/cart/share/:token`) with unlisted item fallbacks. |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `frontend/src/stores/cartStore.js` $\rightarrow$ `cartStore.ts` | **Upgrade Store to TypeScript**: Replace untyped localStorage logic with strict Pinia store (`useCartStore`) supporting variant SKUs, optical option labels, stock validation, VAT calculations, drawer toggle, and backend session sync. |
| `frontend/src/views/ProductView.vue` | **Upgrade PDP to Stitch**: Rebuild into Stitch `dedicated_porduct_page` (`592c7ae4...`): High-res gallery with thumbnail picker, finish swatches, CCT chips, beam angle buttons, cutout callout, reactive SKU & SAR price, tabbed technical specs, PDF cut-sheet download, related products shelf, and unlisted item handling. |
| `frontend/src/views/CartView.vue` | **Upgrade Cart View**: Rebuild into Stitch `shopping_cart_page` (`bfa765b4...`): 2-column layout, line item variant details, 90° quantity steppers, 15% ZATCA VAT calculation, free delivery indicator, Tabby preview, share cart button, and empty cart state (`7076917d...`). |
| `frontend/src/components/IncrementOrDecrementButton.vue` | **Upgrade Stepper**: Rebuild with strict 90° sharp geometry (`border-radius: 0px`), tactile +/- buttons, and disabled max-stock state. |
| `frontend/src/components/NavBar.vue` | Wire Cart and Wishlist icons to toggle `CartDrawer.vue` and `WishlistDrawer.vue`, with live reactive count badges. |
| `frontend/src/App.vue` | Mount `CartDrawer.vue`, `WishlistDrawer.vue`, `ShareModal.vue`, and `ToastNotification.vue` globally. |
| `frontend/src/router/index.js` | Register routes for `/cart`, `/wishlist`, `/wishlist/share/:token`, `/cart/share/:token`. |

### C. Files to Delete:
* **None**. Existing files are upgraded in-place.

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & Cart/Wishlist Schemas
1. Create `backend/src/types/cart.ts` and `frontend/src/types/cart.ts`.
2. Create `backend/models/cart.model.js`:
   * Fields: `guestId` (indexed), `userId` (indexed, optional), `items: [{ product, variantSku, quantity, priceAtAddition }]`, `updatedAt`.
3. Create `backend/models/wishlist.model.js`:
   * Fields: `guestId` (indexed), `userId` (indexed, optional), `items: [{ product, variantSku }]`, `shareToken` (unique string).

### Step 2: Backend Cart & Wishlist Controllers, Routes & Tests
1. Create `backend/controllers/cartController.js`:
   * `getCart`: Resolves items with live product status and stock availability. If product is unlisted/deleted, flags `isAvailable: false`.
   * `addToCart`: Validates variant stock in real-time, adjusts quantity if requested exceeds stock.
   * `updateQuantity`: Clamps to available warehouse inventory.
   * `createShareToken`: Generates unique share token for public cart inspection.
   * `getSharedCart`: Returns public read-only cart for given token.
2. Create `backend/controllers/wishlistController.js`:
   * `getWishlist`: Returns saved fixtures.
   * `toggleWishlistItem`: Adds or removes luminaire variant.
   * `createShareToken`: Generates unique token for public wishlist inspection.
   * `getSharedWishlist`: Returns public read-only wishlist for given token.
3. Mount routes in `backend/routes/cartRoutes.js` and `backend/routes/wishlistRoutes.js`.
4. Create `backend/tests/cart.test.ts`:
   * Tests: 15% VAT exact rounding, stock limit assertion, unlisted item flag, guest cart session sync, and share token retrieval against `setup.ts`.

### Step 3: Upgraded Pinia State Stores (`cartStore.ts` & `wishlistStore.ts`)
1. Re-write `frontend/src/stores/cartStore.js` to strictly typed `cartStore.ts`:
   * State: `items: CartItem[]`, `isOpen: boolean`, `isSyncing: boolean`.
   * Getters: `itemCount`, `subtotal`, `vatAmount` (15%), `totalAmount`, `freeDeliveryRemaining` (threshold: 1,000 SAR).
   * Actions: `addItem(product, variant, qty)`, `removeItem(variantSku)`, `updateQty(variantSku, qty)`, `openDrawer()`, `closeDrawer()`, `syncWithBackend()`, `generateShareLink()`.
2. Create `frontend/src/stores/wishlistStore.ts`:
   * State: `items: WishlistItem[]`, `isOpen: boolean`.
   * Getters: `itemCount`, `isInWishlist(productId, variantSku)`.
   * Actions: `toggleItem(product, variant)`, `removeItem()`, `openDrawer()`, `closeDrawer()`, `generateShareLink()`.

### Step 4: Upgraded Product Detail Page (`ProductView.vue`)
1. Rebuild `frontend/src/views/ProductView.vue`:
   * **Breadcrumbs**: Home > Catalogue > Department > Category > Luminaire Name.
   * **Gallery Stage**: High-resolution active image with 4-thumbnail picker and zoom preview.
   * **Optical Spec Badges**: `ANTI-GLARE • UGR < 10`, `CRI 95+`, `IP44`.
   * **Variant Selection Matrix**:
     * Finish Swatches with color code indicators (Matte White `#ffffff`, Matte Black `#121110`, Champagne Gold `#c5a880`).
     * CCT Chips: `2700K Warm`, `3000K Warm White`, `4000K Neutral`.
     * Beam Angle Pills: `15° Spot`, `24° Medium`, `36° Wide`.
     * Cutout Callout: Recessed ceiling indicator `Ø75mm`.
   * **Pricing & Availability**: SAR price with 15% VAT notice, Tabby 4x split preview, and real-time stock status (with feature toggle for multi-warehouse breakdown).
   * **Actions**: 90° Quantity Stepper, solid Gold `ADD TO CART →` (auto-opens `CartDrawer.vue`), and bookmark `Save to Wishlist`.
   * **Downloads & Specs**: One-click download for technical PDF cut-sheet. Tabbed specifications table (Watts, Lumens, CRI, UGR, Voltage, Cutout).
   * **Related Products**: 4-card horizontal shelf for related fixtures (matching Dayzer and Abyat).
   * **Unlisted / 404 Guard**: If product is not found, renders 404 page; if unlisted, renders *"Product no longer available"* banner.

### Step 5: Slide-Over Drawers & Global Modals
1. Create `frontend/src/components/cart/CartDrawer.vue` (Stitch `cf5b67b3...`):
   * Right-edge slide-over with backdrop blur (`backdrop-filter: blur(8px)`).
   * Configured fixtures with variant chips, quantity stepper, and remove trigger.
   * Free Delivery progress bar.
   * `View Full Cart` and `Proceed to Checkout` CTA buttons.
2. Create `frontend/src/components/wishlist/WishlistDrawer.vue` (Stitch `d50d6d11...`):
   * Right-edge slide-over for quick wishlist access.
   * Move-to-cart trigger per item.
3. Create `frontend/src/components/wishlist/ShareModal.vue` (Stitch `5f248cc6...`):
   * Direct URL input with 1-click Copy button.
   * 1-click WhatsApp Share button with localized message.
4. Create `frontend/src/components/ui/ToastNotification.vue`:
   * Lightweight toast for Cart and Wishlist actions.

### Step 6: Full Cart Page, Wishlist Page & Shared Receiver
1. Rebuild `frontend/src/views/CartView.vue` (Stitch `bfa765b4...`):
   * 2-column layout: Left column item list; right column sticky Order Summary.
   * Clear 15% ZATCA VAT breakdown.
   * Tabby installment teaser.
   * Promo code input box.
   * "Share Cart" button opening `ShareModal.vue`.
   * Empty cart recovery state with link to Catalogue.
2. Rebuild `frontend/src/views/WishlistView.vue` (Stitch `10b06c03...`):
   * Project luminaire schedule table with lock-in SAR prices.
   * "Add All to Cart" action.
   * Empty wishlist state (`684d6919...`).
3. Create `frontend/src/views/SharedWishlistView.vue`:
   * Universal receiver for `/wishlist/share/:token` and `/cart/share/:token`.
   * Accessible to anyone without logging in.
   * "Copy All to My Cart" button.
   * Handles unlisted or deleted items gracefully with disabled notification cards.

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
1. **Interactive PDP Configuration**:
   * Open `http://localhost:5173/products/hylumen-anti-glare-downlight`.
   * Click *Champagne Gold*, *3000K*, *24°*.
   * Verify SKU updates to `KZ-HYL-10W-GLD-30K-24` and price updates.
2. **Add to Cart & Mini-Cart Drawer**:
   * Click `ADD TO CART →`.
   * Confirm the Mini-Cart Drawer slides out immediately from the right with the chosen variant options and subtotal.
3. **Cart Page & VAT Calculation**:
   * Click `View Full Cart` $\rightarrow$ navigates to `/cart`.
   * Confirm 15% ZATCA VAT is calculated accurately (e.g. 150.00 SAR on a 1,000.00 SAR subtotal).
4. **Accountless Wishlist & Cart Sharing**:
   * Click *"Share Cart"* or go to `/wishlist` and click *"Share Wishlist"*.
   * Copy the share link and open it in a new incognito window.
   * Verify the schedule renders perfectly without requiring any account login, and click *"Copy to My Cart"*.
5. **Unlisted Product Fallback**:
   * If a product is unlisted or disabled in Admin, verify that viewing its direct URL displays a friendly *"Product no longer available"* notice instead of crashing.

---

## 5. Negative Constraints (Strict Guardrails)
* **NO Mandatory Login for Cart / Wishlist**: Guests can add to cart, configure fixtures, view wishlist, and share without creating an account.
* **NO Separate Raw Accessory Kits**: Finished luminaires only, matching **The Abyat Model** and Dayzer. Accessories are standalone catalog items.
* **NO Broken Shared Links**: Shared carts/wishlists must never break or crash if an item was unlisted; show a clear *"Product no longer available"* message.
* **NO Tailwind CSS**: Strictly scoped CSS (`<style scoped>`) + CSS variables in `main.css`.
* **NO Rounded Corners**: Strict 90° geometric edges (`border-radius: 0px`).

---

## 6. Step 8: Living Documentation Updates (Post-Verification)
Upon passing machine gates and user verification:
1. Update `.agents/sources/codebase-map.md`: Mark Phase 04 files as `[REFACTORED - PHASE 04]`.
2. Update `roadmap.md`: Mark Phase 04 as completed.
