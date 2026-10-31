# Technical Specification: Phase 03 — Dynamic Homepage, Catalog Taxonomy & Product CRUD
**Target Phase**: `Phase 03` of 07  
**Artifact Path**: `specs/phase03_catalog_and_products.md`  
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`, `codebase-map.md`, `stitch-page-map.md`

---

## 1. Goal & Technical Scope

The goal of Phase 03 is to build the core product discovery and catalog management engine of Karizma Middle East, connecting the Staff Admin Console with the Public Storefront:
1. **Dynamic Homepage CMS with Draft/Publish Workflow**: Power the homepage from MongoDB (`storefront_settings` collection) with hero slides, promotional announcement bar, featured category pins, and brand partner strip. Includes an isolated Admin Draft mode with a private preview link (`/?preview=true`) and confirmation modal before going live.
2. **3-Tier Catalog Taxonomy Tree**: Mongoose models for Department $\rightarrow$ Category $\rightarrow$ Sub-Category with mandatory bilingual fields (`{ ar: string, en: string }`), slugs, and hierarchical parent references.
3. **Product Model with Explicit Matrix Variants**: Luminaires with core optical attributes (Wattage, Lumens, Cutout Ø, CRI, UGR, base price, cut-sheet PDF attachment) and an explicit array of variant SKUs (CCT, beam angle, finish, price adjustment, and multi-warehouse stock breakdown for Riyadh and Jeddah).
4. **Storefront Multi-Warehouse Stock Feature Toggle**: System setting (`showMultiWarehouseStock: boolean`, default `false`). When disabled, customers see unified stock availability (*"In Stock • 45 available"*); when enabled, displays regional warehouse breakdown (*"Riyadh Hub: 30 | Jeddah Hub: 15"*). Admin always sees the granular breakdown.
5. **Desktop 3-Column Cascading Mega-Menu (`MegaMenu.vue`) & Upgraded Mobile Drawer**: Desktop hover menu (`0f509ccc...`) navigating Departments $\rightarrow$ Subcategories $\rightarrow$ Featured cards, while upgrading existing `SideBar.vue` with the dynamic 3-tier taxonomy.
6. **Live Search Modal (`SearchModal.vue`) & Search View (`SearchView.vue`)**: Centered typeahead overlay (`ea90ef48...`) showing matching fixtures and categories in real-time, with full results page (`/search?q=...`) and empty state recovery (`2f0ef318...`).
7. **Slide-Over Filter Drawer (`FiltersDrawer.vue`)**: Desktop slide-over drawer (`c2415367...`) for optical filtering (CCT, UGR < 10, Beam Angle, Cutout Ø, Finish, Brand, Price) keeping the 4-column product grid spacious. Mobile full-screen filter panel (`12b82e44...`).
8. **Admin Product & Taxonomy Management**: Admin Products Table (`/admin/products`, Stitch `16619a7c...`), Product Specification Editor (`/admin/products/new`, Stitch `03163e06...`), Taxonomy & Brands Hub (`/admin/categories`, Stitch `6f76b25f...`), and Storefront Visual Customizer (`/admin/settings/storefront`, Stitch `3bb6674f...`).
9. **Local Media Optimization via Sharp**: Automated WebP conversion and thumbnail generation for images stored in `backend/uploads/products/`, with PDF validation in `backend/uploads/documents/`. 100% offline and zero third-party API dependencies.
10. **Bilingual Catalog SEO & Head Management (`@unhead/vue`)**: Dynamic `<title>` generation, localized meta descriptions, canonical URLs (`/categories/:slug`), semantic PLP breadcrumbs (`BreadcrumbList`), and descriptive image `alt` attributes in both Arabic and English.

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Everyday Shopper / Lighting Catalog Discovery
> **As an** everyday homeowner, contractor, or electrician,  
> **I want** to browse lighting fixtures through a clear 3-tier department menu and filter by optical specs,  
> **So that** I can find the exact fixture (e.g. 3000K warm downlight with low glare) matching my ceiling cutouts.

* **Scenario 1.1 (Mega-Menu Department Navigation):**
  * **Given** a customer hovers over *"Lighting"* in the sticky header,
  * **When** the desktop mega-menu (`MegaMenu.vue`) opens,
  * **Then** 3 columns appear: 1) Departments (*Indoor*, *Magnetic 48V*, *Outdoor*), 2) Sub-categories for the active department, and 3) Featured fixture preview cards.
* **Scenario 1.2 (Slide-Over Optical Filtering):**
  * **Given** a customer views the catalog at `/catalogue`,
  * **When** they click *"All Filters"*,
  * **Then** the slide-over filter drawer slides in from the right edge, allowing selection of CCT (`3000K`), Glare (`UGR < 10`), and Finish (`Matte White`), updating the product grid reactively without full page reloads.

### User Story 2: Mobile Shopper / Touch Navigation & Search
> **As a** mobile user browsing on a smartphone,  
> **I want** to search fixtures by typing in an instant modal and expand categories in a touch drawer,  
> **So that** I can discover luminaires quickly on smaller screens.

* **Scenario 2.1 (Live Search Typeahead):**
  * **Given** a user taps the search icon in the header,
  * **When** `SearchModal.vue` opens and the user types `"downlight"`,
  * **Then** within 200ms, matching category chips and fixture cards with CRI ratings and SAR prices appear. Tapping "View All Results" or pressing Enter navigates to `/search?q=downlight`.
* **Scenario 2.2 (Mobile Taxonomy Drawer):**
  * **Given** a mobile visitor taps the hamburger menu,
  * **When** the upgraded `SideBar.vue` drawer slides out,
  * **Then** 3-tier collapsible accordions allow drilling into *Indoor* $\rightarrow$ *Downlights* $\rightarrow$ *Trimless Downlights*.

### User Story 3: Store Manager / Product Specification & Inventory Management
> **As a** store manager or employee,  
> **I want** to create luminaires with bilingual Arabic/English names, optical specifications, and variant SKUs with separate warehouse stock,  
> **So that** inventory across Riyadh and Jeddah is accurately maintained and published to the store.

* **Scenario 3.1 (Product Matrix Creation in Admin):**
  * **Given** a manager visits `/admin/products/new`,
  * **When** they fill in bilingual details (*"Hylumen Deep Anti-Glare Downlight"* / *"سبوت لايت مضاد للتوهج هيلومين"*), Cutout `Ø75mm`, CRI `95+`, UGR `< 10`, upload a WebP image and PDF cut-sheet, and add two variant SKUs:
    * Variant 1: Matte White / 3000K / 24° (Riyadh: 20, Jeddah: 10, Price: 145 SAR)
    * Variant 2: Matte Black / 4000K / 36° (Riyadh: 15, Jeddah: 5, Price: 145 SAR)
  * **Then** the product saves with valid ObjectIds and appears immediately in `/admin/products` and the storefront catalog.

### User Story 4: Store Manager / Dynamic Homepage Draft & Safe Publish Workflow
> **As a** store manager,  
> **I want** to edit the homepage hero slides and featured collections in Draft mode and preview them privately before publishing,  
> **So that** I can verify that high-resolution banners and Arabic typography render without visual errors before customers see them.

* **Scenario 4.1 (Draft Saving & Private Admin Preview):**
  * **Given** a manager edits the hero slide headline at `/admin/settings/storefront`,
  * **When** they click *"Save Draft"*,
  * **Then** the draft is saved to MongoDB (`storefront_settings.draft`), and clicking *"Preview Live Draft"* opens `/?preview=true` with a top warning banner visible only to authenticated staff.
* **Scenario 4.2 (Confirmation Modal & Customer Publish):**
  * **Given** the manager verified the draft in preview mode,
  * **When** they click *"Publish Changes"* in the Storefront Customizer,
  * **Then** a modal dialog prompts: *"Are you sure you want to publish these changes to all customers?"*, and confirming copies the draft to active settings, making it instantly visible to all public shoppers.

### User Story 5: Developer / Zero-Pollution Automated Tests
> **As the** developer running automated test suites,  
> **I want** all catalog queries, optical filters, bilingual validations, and multi-warehouse calculations to execute in-memory,  
> **So that** tests run in $<3$ seconds offline without touching production or Atlas databases.

* **Scenario 5.1 (Catalog & Optical Filter Tests):**
  * **Given** `backend/tests/catalog.test.ts` runs against `setup.ts`,
  * **When** Vitest seeds dummy luminaires and executes filter queries (`cct: '3000K'`, `ugr: { $lt: 19 }`, `brand: brandId`),
  * **Then** returned documents match expected query results with 100% precision.

---

## 2. Exact File Manifest

### A. Files to Create:
| File Path | Responsibility |
| :--- | :--- |
| `backend/src/types/catalog.ts` | TypeScript interfaces for Category (3-tier), Brand, Product, Variant Matrix, Optical Specs, and Storefront Settings. |
| `backend/models/storefront_settings.model.js` | Mongoose schema for dynamic homepage (hero slides, promo banner, pinned categories, partner brand strip) with draft/publish fields. |
| `backend/controllers/storefrontController.js` | Endpoints to fetch active storefront settings, save draft, preview draft, and publish to production. |
| `backend/routes/storefrontRoutes.js` | Routes: `GET /api/settings/storefront`, `GET /api/settings/storefront/draft`, `PUT /api/settings/storefront/draft`, `POST /api/settings/storefront/publish`. |
| `backend/tests/catalog.test.ts` | Vitest in-memory test suite verifying product CRUD, bilingual validation, optical filter queries, and multi-warehouse stock logic. |
| `frontend/src/types/catalog.ts` | Client-side TypeScript contracts for Products, Variants, Categories, Brands, Filters, and Storefront Settings. |
| `frontend/src/stores/catalogStore.ts` | Pinia store managing active products, active filters, search query, category tree, and pagination. |
| `frontend/src/components/nav/MegaMenu.vue` | Desktop 3-column cascading hover mega-menu matching Stitch `0f509ccc...`. |
| `frontend/src/components/search/SearchModal.vue` | Centered typeahead search overlay matching Stitch `ea90ef48...`. |
| `frontend/src/components/catalog/FiltersDrawer.vue` | Desktop slide-over optical filter drawer matching Stitch `c2415367...`. |
| `frontend/src/components/catalog/MobileFiltersModal.vue`| Mobile full-screen filter panel matching Stitch `12b82e44...`. |
| `frontend/src/views/SearchView.vue` | Search results view matching Stitch `c33168e2...` and zero-results fallback `2f0ef318...`. |
| `frontend/src/views/CategoriesHubView.vue` | Grid of departmental category tiles matching Stitch `33409919...`. |
| `frontend/src/views/BrandsHubView.vue` | Grid of manufacturer partner brands matching Stitch `45485224...`. |
| `frontend/src/views/admin/AdminProductsView.vue` | Admin Products & Inventory table matching Stitch `16619a7c...` with Riyadh/Jeddah stock editing. |
| `frontend/src/views/admin/AdminProductEditView.vue` | Admin Product Specification Editor matching Stitch `03163e06...` with bilingual inputs, optical specs, and variant matrix generator. |
| `frontend/src/views/admin/AdminCategoriesView.vue` | Admin Taxonomy & Brands Hub matching Stitch `6f76b25f...`. |
| `frontend/src/views/admin/AdminStorefrontCmsView.vue` | Admin Storefront Visual Customizer matching Stitch `3bb6674f...` with Draft/Publish workflow. |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `backend/models/category.model.js` | Add bilingual `{ ar, en }` name & description, `slug`, `tier` (`'department' | 'category' | 'subcategory'`), `parentCategory` (self-referencing ObjectId), and `displayOrder`. |
| `backend/models/brand.model.js` | Add bilingual `{ ar, en }` name & description, `slug`, `logoUrl`, `countryOfOrigin`, and `isPartner`. |
| `backend/models/product.model.js` | Enforce bilingual `{ ar, en }` name & description, optical specs (`wattage`, `lumens`, `cri`, `ugr`, `cutoutDiameter`, `ipRating`), `specSheetPdfUrl`, `brand` ref, `category` ref, and `variants` array (SKU, finish, cct, beamAngle, priceAdjustment, stockRiyadh, stockJeddah, image). |
| `backend/controllers/productController.js` | Add optical filtering (`cct`, `ugr`, `beamAngle`, `cutout`, `finish`), text search, brand/category filters, and multi-warehouse stock calculation. |
| `backend/controllers/categoryController.js`| Return 3-tier nested taxonomy tree for MegaMenu and Admin Hub. |
| `backend/controllers/brandController.js` | Support brand catalog retrieval and partner brand queries. |
| `backend/routes/productRoutes.js` | Mount `/api/products` (list with filters), `/api/products/search`, `/api/products/:id`, `/api/admin/products` (protected). |
| `backend/routes/categoryRoutes.js` | Mount `/api/categories` (tree & flat), `/api/admin/categories` (protected). |
| `backend/routes/brandRoutes.js` | Mount `/api/brands`, `/api/admin/brands` (protected). |
| `backend/middlewares/handleImageUpload.js` | Support WebP optimization for images via Sharp and validation/storage for technical PDF cut-sheets. |
| `backend/index.js` | Mount `storefrontRoutes`, serve `/uploads/products` and `/uploads/documents`. |
| `frontend/src/views/HomeView.vue` | Rebuild into Stitch `b2e2ce56...`: Dynamic Hero stage from `storefront_settings`, brand partner strip, category carousel, and value cards. Supports `?preview=true` banner for staff. |
| `frontend/src/views/CatalogueView.vue` | Rebuild into Stitch `471ee079...`: Dynamic breadcrumbs, 4-column product grid, "All Filters" drawer trigger, sorting dropdown, and active filter chips. Handles `/catalogue`, `/categories/:categorySlug`, `/categories/:categorySlug/:subCategorySlug`, `/products`, and `/brands/:brandSlug`. |
| `frontend/src/components/ItemCard.vue` | Upgrade to Stitch product card: 90° edges, optical spec badges (`CRI 90+`, `UGR < 10`), price in SAR with VAT, quick-add trigger, and variant swatch dots. |
| `frontend/src/components/ItemsGrid.vue` | Upgrade to responsive CSS Grid (4 cols desktop, 2 cols tablet, 1 col mobile) with strict 1px hairline framing. |
| `frontend/src/components/NavBar.vue` | Mount desktop `MegaMenu.vue`, wire search trigger to open `SearchModal.vue`. |
| `frontend/src/components/SideBar.vue` | Populate with dynamic 3-tier category taxonomy from `catalogStore`. |
| `frontend/src/router/index.js` | Register `/catalogue`, `/categories`, `/categories/:categorySlug`, `/categories/:categorySlug/:subCategorySlug`, `/brands`, `/brands/:brandSlug`, `/search`, `/admin/products`, `/admin/products/new`, `/admin/products/:id`, `/admin/categories`, `/admin/settings/storefront`. |

### C. Files to Delete:
| File Path | Rationale |
| :--- | :--- |
| `frontend/src/components/AdminForms.vue` | Monolithic legacy student form replaced by clean, modular admin views (`AdminProductEditView.vue`, `AdminCategoriesView.vue`). |
| `frontend/src/views/admin/products/NewProductView.vue` | Replaced by `AdminProductEditView.vue`. |
| `frontend/src/views/admin/products/ProductsAdminView.vue` | Replaced by `AdminProductsView.vue`. |
| `frontend/src/views/admin/products/ProductView.vue` | Replaced by `AdminProductEditView.vue`. |
| `frontend/src/views/admin/categories/CategoriesAdminView.vue` | Replaced by `AdminCategoriesView.vue`. |
| `frontend/src/views/admin/categories/CategoryView.vue` | Replaced by `AdminCategoriesView.vue`. |
| `frontend/src/views/admin/categories/NewCategoryView.vue` | Replaced by `AdminCategoriesView.vue`. |
| `frontend/src/views/admin/brands/BrandsAdminView.vue` | Replaced by `AdminCategoriesView.vue`. |
| `frontend/src/views/admin/brands/BrandView.vue` | Replaced by `AdminCategoriesView.vue`. |
| `frontend/src/views/admin/brands/NewBrandView.vue` | Replaced by `AdminCategoriesView.vue`. |

---

## 3. Implementation Sequence

### Step 1: Strict TypeScript Contracts & Data Models Evolution
1. Create `backend/src/types/catalog.ts` and `frontend/src/types/catalog.ts`.
2. Upgrade `backend/models/category.model.js` with 3-tier hierarchy (`department`, `category`, `subcategory`), parent category ref, and bilingual text.
3. Upgrade `backend/models/brand.model.js` with bilingual text and partner badges.
4. Upgrade `backend/models/product.model.js` with optical specs and `variants` array (SKU, finish, cct, beamAngle, stockRiyadh, stockJeddah).
5. Create `backend/models/storefront_settings.model.js` with `active` and `draft` configurations.

### Step 2: Multer File Upload & Sharp Optimization Pipeline
1. Upgrade `backend/middlewares/handleImageUpload.js`:
   * Validate image mime types (`image/jpeg`, `image/png`, `image/webp`).
   * Process via Sharp: Convert to WebP, resize max width $1600\text{px}$, generate $400\text{px}$ catalog thumbnail.
   * Add PDF file filter for technical cut-sheets (up to 25MB).
   * Save images to `backend/uploads/products/` and PDFs to `backend/uploads/documents/`.

### Step 3: Backend Controllers, Routes & Isolated Tests
1. Upgrade `productController.js` and `productRoutes.js`:
   * Implement optical filtering query engine (`cct`, `ugr`, `beamAngle`, `cutout`, `brand`, `category`, `priceMin`, `priceMax`).
   * Implement text search with MongoDB index on bilingual names and descriptions.
   * Implement admin product CRUD with variant matrix generation.
2. Upgrade `categoryController.js` and `brandController.js`:
   * Return 3-tier category tree and brand collections.
3. Create `storefrontController.js` and `storefrontRoutes.js`:
   * Implement `getStorefrontSettings`, `saveDraftStorefrontSettings`, `publishStorefrontSettings`.
4. Create `backend/tests/catalog.test.ts`:
   * Tests product creation, bilingual validation, optical filter queries, search typeahead, and warehouse stock calculations against `backend/tests/setup.ts`.

### Step 4: Pinia Catalog State & Layout Integration
1. Create `frontend/src/stores/catalogStore.ts`:
   * State: `products`, `categoriesTree`, `brands`, `activeFilters`, `searchQuery`, `storefrontSettings`, `isFilterDrawerOpen`, `isSearchModalOpen`.
   * Actions: `fetchProducts()`, `fetchCategories()`, `fetchStorefrontSettings()`, `setFilter()`, `resetFilters()`.
2. Upgrade `frontend/src/components/NavBar.vue`:
   * Mount `MegaMenu.vue` on desktop hovering over *"Lighting"* or *"Catalogue"*.
   * Wire search bar to trigger `catalogStore.openSearchModal()`.
3. Upgrade `frontend/src/components/SideBar.vue`:
   * Render dynamic 3-tier collapsible accordion tree.
4. Create `frontend/src/components/nav/MegaMenu.vue` matching Stitch `0f509ccc...`.
5. Create `frontend/src/components/search/SearchModal.vue` matching Stitch `ea90ef48...`.

### Step 5: Storefront Catalog View & Filter Drawers
1. Upgrade `frontend/src/components/ItemCard.vue`:
   * Strict 90° edges, optical spec chips (`CRI 90+`, `UGR < 10`), finish swatch dots, SAR price with VAT, quick-add trigger.
2. Upgrade `frontend/src/components/ItemsGrid.vue`:
   * Responsive CSS Grid with 1px hairline framing (`--kz-border`).
3. Create `frontend/src/components/catalog/FiltersDrawer.vue`:
   * Slide-over right drawer on desktop with CCT chips, UGR slider, Cutout Ø pills, finish swatches, brand checklist.
4. Create `frontend/src/components/catalog/MobileFiltersModal.vue`:
   * Mobile full-screen version matching Stitch `12b82e44...`.
5. Rebuild `frontend/src/views/CatalogueView.vue`:
   * Universal catalog template servicing `/catalogue`, `/categories/:categorySlug`, `/categories/:categorySlug/:subCategorySlug`, `/products`, and `/brands/:brandSlug`.
6. Create `frontend/src/views/SearchView.vue`:
   * Results layout matching Stitch `c33168e2...` and empty state fallback `2f0ef318...`.
7. Create `frontend/src/views/CategoriesHubView.vue` and `frontend/src/views/BrandsHubView.vue`.

### Step 6: Dynamic Homepage Rebuild with Draft Preview Banner
1. Rebuild `frontend/src/views/HomeView.vue`:
   * Reads dynamic hero slides, promo banner, and featured categories from `catalogStore.storefrontSettings`.
   * If URL contains `?preview=true` and user is authenticated staff, fetches `draft` settings and displays fixed amber preview banner: *"Preview Mode — Viewing Unpublished Draft Changes"*.
   * Monochrome partner brands strip matching Stitch `b2e2ce56...`.
   * Reassurance value cards (Free KSA Express, 5-Year Warranty, 14-Day Returns).

### Step 7: Admin Console Views & Draft/Publish Workflow
1. Create `frontend/src/views/admin/AdminProductsView.vue` matching Stitch `16619a7c...`:
   * Product matrix table with search, category filter, quick price edit, and Riyadh/Jeddah stock indicators.
2. Create `frontend/src/views/admin/AdminProductEditView.vue` matching Stitch `03163e06...`:
   * Bilingual name & description fields, 3-tier category dropdown, brand selector, optical specs inputs (Wattage, Lumens, Cutout Ø, CRI, UGR), cut-sheet file upload, and Variant Matrix table (adding White 3000K 24°, Black 4000K 36° with individual warehouse counts).
3. Create `frontend/src/views/admin/AdminCategoriesView.vue` matching Stitch `6f76b25f...`:
   * Department, Category, and Sub-category tree management with bilingual labels.
4. Create `frontend/src/views/admin/AdminStorefrontCmsView.vue` matching Stitch `3bb6674f...`:
   * Tabbed editor: Hero Slides, Announcement Message, Featured Category Pins, Partner Brands.
   * *"Save Draft"* button.
   * *"Preview Live Draft"* button (opens `/?preview=true` in new tab).
   * *"Publish Changes"* button with confirmation modal (*"Are you sure you want to publish these changes to all customers?"*).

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
1. **Admin Product Creation**:
   * Open `http://localhost:5173/admin/products/new`.
   * Create fixture: *"Hylumen Anti-Glare Downlight"*, Cutout: `Ø75mm`, CCT: `3000K`, Riyadh Stock: `20`, Jeddah Stock: `10`, Price: `145 SAR`. Save.
   * Confirm fixture appears in `/admin/products`.
2. **Dynamic Catalog Discovery**:
   * Open `http://localhost:5173/catalogue` $\rightarrow$ fixture is displayed with CRI chip and SAR price.
   * Open slide-over filter drawer $\rightarrow$ select `3000K` $\rightarrow$ fixture remains; select `4000K` $\rightarrow$ fixture filters out.
3. **Live Search Modal**:
   * Click search icon $\rightarrow$ type `"downlight"` $\rightarrow$ instant typeahead card displays fixture thumbnail. Press Enter $\rightarrow$ navigates to `/search?q=downlight`.
4. **Mega-Menu**:
   * Hover over *"Lighting"* $\rightarrow$ 3-column mega-menu opens smoothly.
5. **Dynamic Storefront CMS Draft & Publish**:
   * In `/admin/settings/storefront`, edit hero slide headline $\rightarrow$ click *"Save Draft"*.
   * Open `http://localhost:5173/?preview=true` $\rightarrow$ confirms amber preview banner and new headline.
   * Open `http://localhost:5173` in incognito window $\rightarrow$ confirms original headline is unchanged.
   * In Admin, click *"Publish Changes"* $\rightarrow$ confirm modal $\rightarrow$ incognito window refreshes with published headline.

---

## 5. Negative Constraints (Strict Guardrails)
* **NO Tailwind CSS**: All styles strictly component-scoped (`<style scoped>`) with global CSS variables.
* **NO Rounded Corners**: Strict 90° geometric edges (`border-radius: 0px`) across all cards, chips, buttons, and inputs.
* **NO Database Pollution**: Tests execute exclusively against `mongodb-memory-server` via `setup.ts`.
* **NO Pretentious Buzzwords**: Abide strictly by **The Abyat Model** (Section 2.7 of `GEMINI.md`).
* **NO Duplicate Legacy Code**: Delete legacy monolithic `AdminForms.vue` and replace with modular views.

---

## 6. Step 8: Living Documentation Updates (Post-Verification)
Upon passing machine gates and user verification:
1. Update `.agents/sources/codebase-map.md`: Mark Phase 03 files as `[REFACTORED - PHASE 03]`.
2. Update `roadmap.md`: Mark Phase 03 as completed.
