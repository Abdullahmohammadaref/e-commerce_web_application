# Technical Specification: Phase 01 — Foundation, Global Shell & Isolated Test Harness
**Target Phase**: `Phase 01` of 07  
**Artifact Path**: `specs/phase01_foundation_and_harness.md`  
**Governing Documents**: `GEMINI.md`, `idea.md`, `design-tokens.md`, `roadmap.md`, `navigation-graph.md`

---

## 1. Goal & Technical Scope

The goal of Phase 01 is to establish the permanent engineering foundations of Karizma Middle East without touching business logic or catalog data:
1. **Zero-Contamination Test Harness**: Equip the backend with `vitest` and `mongodb-memory-server` so automated test suites can execute deterministically offline without touching the development database or MongoDB Atlas cloud.
2. **Master App Shell & Design System**: Configure global CSS variables (`src/assets/main.css`) enforcing strict 90° geometric edges (`--kz-radius-none: 0px`), brand colors (Obsidian `#121110`, Champagne Gold `#c5a880`), and typography scales (`Playfair Display`, `Tajawal`, `Inter`).
3. **Bilingual Layout & RTL/LTR Switcher**: Implement the reactive locale engine (defaulting to Saudi Arabic with RTL direction; toggleable to English with LTR direction) across the top announcement bar, header, and footer.
4. **Header with User-Provided Yellow/Gold Vector SVG Logo**: Ingest and mount the official Karizma yellow/gold vector SVG logo provided by the user (replacing the legacy blue student logo), styled with champagne gold/obsidian design tokens and complete with navigation triggers for search, wishlist, cart, and account.
5. **Responsive Mobile Accordion Footer**: Implement the Stitch canvas component `Component: Mobile Accordion Footer`, transforming into collapsible touch accordions on mobile devices ($\le 768\text{px}$) and 4-column layout on desktop.
6. **Semantic SEO & Accessibility Baseline**: Enforce strict semantic HTML across the global app shell (`<header>`, `<nav>`, `<aside>`, `<main>`, `<footer>`), reactive `<html lang="ar|en" dir="rtl|ltr">` synchronization, accessible `aria-label` attributes on all interactive controls, and zero amateur raw text emojis (clean, crisp inline SVG icons throughout).

---

## 1.1 Target User Stories & Ground-Truth Acceptance Scenarios

### User Story 1: Everyday Saudi Customer / Cultural Bilingual Experience (The Abyat Model)
> **As an** everyday Saudi customer (homeowner, apartment renovator, or contractor) shopping for quality lighting fixtures,  
> **I want** the storefront to default to authentic Saudi Arabic with a natural RTL layout and instant English toggling,  
> **So that** I can browse effortlessly with clear, competitive SAR pricing and local terms (ZATCA VAT, SPL delivery), without feeling like the store is an absurd luxury club.

* **Scenario 1.1 (Default Arabic RTL):**
  * **Given** a user navigates to `http://localhost:5173`,
  * **When** the page finishes rendering,
  * **Then** `<html dir="rtl" lang="ar">` is active, text aligns right-to-left, and the top announcement bar displays: *"شحن سريع مجاني لجميع مناطق المملكة للطلبات فوق ١,٠٠٠ ر.س"*.
* **Scenario 1.2 (Instant Locale Flip):**
  * **Given** the site is loaded in Arabic mode,
  * **When** the user clicks the `EN` toggle button in the header,
  * **Then** the page flips direction to `dir="ltr"` in $<100\text{ms}$ with zero page refresh, header navigation labels switch to English (*Catalogue*, *Stores*, *Cart*), and the announcement bar updates to: *"Free express delivery across KSA for orders above 1,000 SAR"*.

### User Story 2: Everyday Shopper & Contractor / Sticky Navigation
> **As an** interior designer or electrical contractor reviewing large fixture collections,  
> **I want** the Navbar to remain pinned at the top of the viewport as I scroll down,  
> **So that** I never lose quick access to Search, Wishlist, or the Cart while reviewing long specifications.

* **Scenario 2.1 (Scrolling past Announcement Bar):**
  * **Given** the user is viewing the page,
  * **When** the user scrolls down more than $50\text{px}$,
  * **Then** the top announcement bar scrolls away naturally with the page content, but the main Navbar stays sticky at `top: 0` with a subtle hairline border and backdrop blur.

### User Story 3: Mobile Smartphone Buyer / Accordion Footer
> **As a** mobile shopper browsing on an iPhone ($390\text{px}$ viewport),  
> **I want** the footer columns to collapse into touch-friendly accordions,  
> **So that** I am not overwhelmed by 40 vertical links and can quickly tap the exact section I need.

* **Scenario 3.1 (Touch Accordion Expansion):**
  * **Given** the user is viewing on a screen $\le 768\text{px}$,
  * **When** they scroll to the footer,
  * **Then** the 4 columns display as collapsed accordion headers with `+` triggers.
  * **When** the user taps *"Lighting Departments"* (*"أقسام الإضاءة"*),
  * **Then** the accordion expands smoothly to reveal the subcategories, while the other sections remain cleanly closed.

### User Story 4: Engineering Lead / Zero Data Pollution Invariant
> **As the** project developer running automated test suites,  
> **I want** all backend tests to execute against an ephemeral in-memory MongoDB server,  
> **So that** tests run completely offline and never write dummy records to the local development database or MongoDB Atlas cloud.

* **Scenario 4.1 (Isolated Test Execution):**
  * **Given** the developer runs `npm test --prefix backend`,
  * **When** Vitest executes `backend/tests/setup.ts`,
  * **Then** an in-memory MongoDB instance boots on an ephemeral port, verifies connection, creates a test collection, wipes it on completion, and exits with 0 errors while `MONGODB_CONNECTION_STRING` is completely bypassed.

---

## 2. Exact File Manifest

### A. Files to Create / Ingest:
| File Path | Responsibility |
| :--- | :--- |
| `backend/tests/setup.ts` | In-memory MongoDB lifecycle hooks (`beforeAll`, `afterEach`, `afterAll`) typed in TypeScript. |
| `backend/tests/harness.test.ts` | Baseline test verifying connection, in-memory collection write, and clean tear-down. |
| `frontend/src/stores/locale.ts` | Reactive Pinia store managing language (`ar` / `en`), direction (`rtl` / `ltr`), and dynamic `<html dir="..." lang="...">` toggling. |
| `frontend/src/locales/translations.ts` | Side-by-side bilingual TypeScript dictionary (Arabic & English together per key for zero missed translations). |
| `frontend/src/components/AnnouncementBar.vue` | Top ticker with Saudi delivery promise, VAT notice, and customer care WhatsApp link (scrolling naturally with page). |
| `frontend/src/assets/images/karizma_logo.svg` | **Ingest New Brand Asset**: To be provided by user upon Phase 01 implementation (replacing legacy blue student logo). |
| `frontend/src/assets/fonts/*` | Local WOFF2 font files for `Playfair Display`, `Tajawal`, and `Plus Jakarta Sans` for 100% offline, zero-layout-shift rendering. |

### B. Files to Modify (Upgrades to Existing Assets):
| File Path | Changes Required |
| :--- | :--- |
| `backend/package.json` | Add `vitest` and `mongodb-memory-server` devDependencies, set `"test": "vitest run"`. |
| `frontend/src/assets/main.css` | Lock in the strict 90° reset (`border-radius: 0px !important`), CSS variables, local `@font-face` definitions, and font-family declarations (zero leakage from old student CSS). |
| `frontend/src/components/NavBar.vue` | **Upgrade Existing Header**: Completely rebuild presentation using Stitch tokens, sticky positioning (`position: sticky; top: 0`), RTL/LTR switcher, authentic yellow/gold vector SVG logo, clean inline SVG icons (replacing amateur raw emojis 🔍, ♡, 🛒, 👤), accessible `aria-label`s, wishlist trigger, and drawer toggle event (discarding all old student CSS). |
| `frontend/src/components/SideBar.vue` | **Upgrade Existing Mobile Drawer**: Rebuild slide-out drawer shell to match Stitch `4471fcd4...` layout (header with Karizma mark, close button, language/currency pill, and basic navigation links), using strict 90° edges and design variables (ready to receive 3-panel cascading taxonomy in Phase 03). |
| `frontend/src/components/SiteFooter.vue` | **Upgrade Existing Footer**: Rebuild into the 4-column layout on desktop and Stitch collapsible touch accordions on mobile (discarding all old student CSS). |
| `frontend/src/App.vue` | Mount `AnnouncementBar`, `NavBar`, existing upgraded `SideBar`, `RouterView`, and `SiteFooter`, binding reactive `dir` attribute from `localeStore`. |

### C. Files to Delete:
* **None**. Existing components remain intact until their respective replacement phases.

---

## 3. Implementation Sequence

### Step 1: Backend Zero-Pollution Test Harness (Strict TypeScript)
1. Install `vitest` and `mongodb-memory-server` in `backend/`.
2. Configure `backend/tests/setup.ts`:
   * `beforeAll`: Spins up an ephemeral `MongoMemoryServer` instance and connects Mongoose to its URI.
   * `afterEach`: Purges all collections to guarantee test isolation.
   * `afterAll`: Disconnects Mongoose and stops the in-memory server.
3. Write `backend/tests/harness.test.ts`:
   * Test 1: Verifies `mongoose.connection.readyState === 1`.
   * Test 2: Writes a dummy document to an ephemeral test collection and verifies persistence.
   * Test 3: Verifies environment is strictly `NODE_ENV === 'test'` and never references Atlas cloud URI.

### Step 2: Global CSS Design Tokens, Local Fonts & 90-Degree Geometry
1. In `frontend/src/assets/main.css`:
   * Enforce `* { border-radius: 0px !important; }` across all surfaces, buttons, and inputs.
   * Define brand color variables:
     * `--kz-obsidian: #121110;`
     * `--kz-gold: #c5a880;`
     * `--kz-gold-hover: #b8986d;`
     * `--kz-canvas-bg: #fcfbf9;`
     * `--kz-surface-white: #ffffff;`
     * `--kz-border: #e5e0dc;`
     * `--kz-text-primary: #121110;`
     * `--kz-text-muted: #8c827a;`
   * Define local `@font-face` rules loading WOFF2 files from `frontend/src/assets/fonts/`:
     * `Playfair Display` (editorial headings)
     * `Tajawal` (Arabic headings & UI text)
     * `Plus Jakarta Sans` / `Inter` (body copy, specs, and price displays)

### Step 3: Reactive Bilingual Locale Engine & Side-by-Side Dictionary
1. Create `frontend/src/locales/translations.ts`:
   * Side-by-side bilingual TypeScript object containing exact translations for announcement bar, header navigation, mobile drawer shell, and footer columns.
2. Create `frontend/src/stores/locale.ts` using Pinia:
   * State: `currentLocale: 'ar' | 'en'` (default: `'ar'`).
   * Getter: `isRtl: boolean` (`true` when `ar`).
   * Helper: `t(path)` to retrieve active localized string from `translations.ts`.
   * Action: `toggleLocale()`:
     * Switches between `'ar'` and `'en'`.
     * Dynamically updates `<html lang="..." dir="...">` on `document.documentElement`.
     * Persists user choice in `localStorage.getItem('kz_locale')`.

### Step 4: Upgrade Existing Header Component (`NavBar.vue`)
1. Modernize `frontend/src/components/NavBar.vue`:
   * Position: `position: sticky; top: 0; z-index: 40;` with subtle backdrop blur (`backdrop-filter: blur(12px)`) and hairline border when scrolling.
   * Header row mounts the user-provided yellow/gold Karizma vector SVG logo.
   * Add instant Language Toggle button (`AR` $\leftrightarrow$ `EN`) wired to `localeStore.toggleLocale()`.
   * Add Wishlist button trigger (emitting `open-wishlist`).
    * Wire hamburger button to emit `@toggleSidebar` to open the mobile drawer.
    * Ensure layout cleanly mirrors between RTL and LTR without visual breaking.

### Step 5: Upgrade Existing Mobile Drawer (`SideBar.vue`)
1. Rebuild `frontend/src/components/SideBar.vue` matching Stitch `4471fcd4...`:
   * Retain existing `isShown` prop and `@closeSidebar` event emission for clean component continuity.
   * Slide-out drawer shell with backdrop scrim overlay.
   * Header inside drawer: Karizma wordmark + tagline, language/currency pill (`العربية / SAR`), and close (`✕`) button.
   * Search input placeholder.
   * Clean navigation links for Phase 01 (Home, Catalogue, Branches & Stores, WhatsApp Care).
   * Architecture structured to receive the 3-panel cascading category taxonomy in Phase 03.

### Step 6: Upgrade Existing Footer Component (`SiteFooter.vue`)
1. Rebuild `frontend/src/components/SiteFooter.vue`:
   * **Desktop View ($\gt 768\text{px}$)**:
     * 4-Column Grid:
       * Col 1: Brand mission, ZATCA tax registration notice, SPL address, payment badges (Mada, Apple Pay, Visa, Mastercard).
       * Col 2: Lighting Departments (*Indoor, Magnetic 48V, Outdoor, Profiles*).
       * Col 3: Customer Care & Services (*Store Branches, Order Support, Technical FAQ, Warranty*).
       * Col 4: Ministry of Commerce compliance, 14-day return notice, Saudi commercial registration.
   * **Mobile View ($\le 768\text{px}$)**:
     * Replicates Stitch screen `Component: Mobile Accordion Footer`.
     * Column headers become touch-friendly accordion toggles with expanding/collapsing lists and smooth height transitions.

### Step 7: Master Shell Assembly (`App.vue`)
1. Assemble components in `frontend/src/App.vue`:
   ```vue
   <template>
     <div id="appContainer" :dir="localeStore.isRtl ? 'rtl' : 'ltr'">
       <AnnouncementBar />
       <NavBar @toggleSidebar="toggleSidebar" :isShown="isSidebarShown" />
       <main>
         <SideBar @closeSidebar="toggleSidebar" :isShown="isSidebarShown" />
         <router-view />
       </main>
       <SiteFooter />
     </div>
   </template>
   ```

### Step 8: Update Living Documentation & Future Agent Handoff (`GEMINI.md` & `codebase-map.md`)
1. **Update `codebase-map.md`**:
   * Change status of Phase 01 assets (`index.js`, `package.json`, `App.vue`, `main.css`, `NavBar.vue`, `SiteFooter.vue`) from `[BASELINE]` to `[REFACTORED - PHASE 01]`.
2. **Update `GEMINI.md`**:
   * Now that the harness actually exists in code, append the permanent directive under Section 3:
     > *"Permanent Test Harness Reuse Invariant: The backend test harness is permanently established in `backend/tests/setup.ts`. All future agents working on subsequent phases MUST import/utilize `backend/tests/setup.ts` and author their phase-specific tests under `backend/tests/<phase_name>.test.ts`. Agents MUST NEVER create duplicate test runners, bypass `vitest`, or spin up alternative database connections."*
   * This guarantees future agents in fresh sessions inherit the live reality and reuse the test harness without confusion or duplication.

---

## 4. Contract Signatures & Store Interfaces

```typescript
// frontend/src/stores/locale.ts
export type SupportedLocale = 'ar' | 'en';

export interface LocaleState {
  currentLocale: SupportedLocale;
  messages: Record<SupportedLocale, Record<string, string>>;
}

export interface NavActionItem {
  key: string;
  label: { ar: string; en: string };
  route?: string;
  action?: () => void;
  badgeCount?: number;
}
```

---

## 5. Dual-Tier Verification Gates

### Tier 1: Machine Verification Gate
Before declaring Phase 01 complete, run:
```powershell
# 1. Typecheck frontend & backend
npm run typecheck --prefix frontend
npm run typecheck --prefix backend

# 2. Automated In-Memory Test Suite (Zero DB pollution)
npm test --prefix backend
```
* **Success Criteria**:
  * Vitest boots in-memory server, performs tests, and tears down in $< 5$ seconds.
  * Local/Atlas MongoDB is never pinged.
  * TypeScript passes with 0 diagnostic errors.

### Tier 2: 60-Second Human Acceptance Script
1. Start frontend development server: `npm run dev --prefix frontend`.
2. Open `http://localhost:5173` in your browser.
3. **Verify Geometry**: Inspect borders on buttons and header—confirm strict 90° sharp corners (`border-radius: 0px`).
4. **Verify Logo**: Confirm the authentic Karizma vector SVG logo is prominently rendered in the header without visual clipping or distortion.
5. **Verify Language Switcher**:
   * Click the `AR` / `EN` toggle button.
   * Confirm the entire page direction flips instantly between `dir="rtl"` (Arabic right-to-left) and `dir="ltr"` (English left-to-right).
   * Confirm announcement bar and footer texts update their language immediately.
6. **Verify Mobile Accordion Footer**:
   * Resize the browser to mobile viewport ($390\text{px}$) or inspect in Device Mode.
   * Tap any footer accordion heading (e.g. *"Lighting Departments"* or *"أقسام الإضاءة"*).
   * Confirm the panel expands and collapses smoothly without layout breaking.

---

## 6. Negative Constraints (Strict Guardrails)
* **NO Tailwind CSS**: All styles must be component-scoped (`<style scoped>`) utilizing the global CSS variables in `main.css`.
* **NO Database Pollution**: Automated tests must never execute against `.env`'s `MONGODB_CONNECTION_STRING`.
* **NO Rounded Corners**: Any `border-radius` $\gt 0\text{px}$ is an instant defect.
* **NO Plain-Text Logo**: The header logo must use the authentic vector SVG asset, not generic unstyled text.

---

## 7. Not in this Phase (Scope Boundaries)
* **No Database Models or Collections**: Zero creation or modification of `Product`, `Category`, `Brand`, `Order`, or `User` schemas (reserved for Phases 02 and 03).
* **No Authentication or Login Forms**: Zero user auth, admin login, or session endpoints (reserved for Phase 02).
* **No Payment Gateways or Checkout Logic**: Zero Moyasar, PayPal, or Cart business logic (reserved for Phases 04 and 05).
* **No Catalog Queries or Search API**: Zero product listing, live search typeahead, or filter queries (reserved for Phase 03).
* **No Modifying Existing Working Views**: Existing university project files in `frontend/src/views/` must remain untouched in this phase.
