# Master Navigation Graph & Topology: Karizma Middle East
**Complete Application Navigation Flow, Funnels & Transition Matrix**  
*Single Source of Truth for Page-to-Page Interconnections, Drawers, and Funnel Boundaries*

---

## 1. System Topology Overview

The application is structured into **four distinct topological zones**:

```mermaid
flowchart TD
    subgraph S1 ["1. The Discovery & Browsing Ring (Strongly Connected Graph)"]
        HOME["Homepage (/)"]
        CAT["Catalog (/catalogue, /categories/:slug, /brands/:slug)"]
        PDP["Product Detail Page (/products/:id)"]
        SEARCH["Search Results (/search)"]
        WISHLIST["Wishlist Page (/wishlist)"]

        HOME <--> CAT
        CAT <--> PDP
        HOME <--> PDP
        HOME <--> SEARCH
        CAT <--> SEARCH
        PDP <--> SEARCH
        PDP <--> WISHLIST
    end

    subgraph S2 ["Global Shell Overlays (Transient Drawers & Modals)"]
        MEGAMENU["Mega-Menu (MegaMenu.vue)"]
        SEARCH_MODAL["Live Search Modal (SearchModal.vue)"]
        CART_DRAWER["Mini-Cart Drawer (CartDrawer.vue)"]
        WISH_DRAWER["Wishlist Drawer (WishlistDrawer.vue)"]
        USER_MENU["User Dropdown (UserDropdown.vue)"]
        FILTERS_DRAWER["Filters Drawer (FiltersDrawer.vue)"]

        HOME -.-> MEGAMENU
        HOME -.-> SEARCH_MODAL
        HOME -.-> CART_DRAWER
        HOME -.-> WISH_DRAWER
        HOME -.-> USER_MENU

        CAT -.-> FILTERS_DRAWER
    end

    subgraph S3 ["2. The Conversion Tunnel (Strict Directed Acyclic Funnel)"]
        CART["Shopping Cart (/cart)"]
        CHECKOUT["Enclosed Checkout (/checkout)"]
        STEP1["Step 1: Details & Saudi National Address (SPL)"]
        STEP2["Step 2: Express Delivery or Branch Pickup"]
        STEP3["Step 3: Moyasar (Mada/Card/Apple Pay) or Pay at Store"]
        CALLBACK["Payment Return & Verify (/checkout/callback)"]
        SUCCESS["Order Success & Tax Invoice (/checkout/success)"]
        FAIL["Payment Failed / Recovery (/checkout/failed)"]
        INVOICE["Printable Tax Invoice / Credit Note (/orders/:orderNumber/invoice)"]
        TRACK_TOKEN["Tracking via Email Link (/orders/track?order=&token=)"]
        ACCOUNT_CLAIM["Set Password from Claim Link (/account/claim?token=)"]

        CART_DRAWER -->|"View Cart"| CART
        CART_DRAWER -->|"Express Checkout"| CHECKOUT
        CART -->|"Proceed to Checkout"| CHECKOUT
        PDP -->|"Buy Now"| CHECKOUT

        CHECKOUT --> STEP1 --> STEP2 --> STEP3
        STEP3 -->|"3-D Secure / Mock panel"| CALLBACK
        STEP3 -->|"Pay at Store"| SUCCESS
        CALLBACK -->|"Payment Verified"| SUCCESS
        CALLBACK -->|"Payment Declined"| FAIL
        FAIL -->|"Retry on same order"| FAIL
        FAIL -->|"Other method / Start again"| CHECKOUT
        SUCCESS --> INVOICE
        SUCCESS --> TRACK_TOKEN
        TRACK_TOKEN --> INVOICE
    end

    subgraph S4 ["3. Customer Account & Order Tracking Orbit"]
        AUTH["Login / Register (/login)"]
        ACCOUNT["Account Profile & SPL Addresses (/account)"]
        ORDERS["Orders History (/account/orders)"]
        TRACKING["Live Tracking Stepper (/account/orders/:orderNumber)"]
        PURCHASES["My Orders (temporary, /purchases)"]
        CLAIM["14-Day Return / Warranty Claim (/account/orders/:id/return)"]

        USER_MENU --> AUTH
        USER_MENU --> ACCOUNT
        USER_MENU --> ORDERS
        SUCCESS -->|"Track Order (logged in)"| TRACKING
        ORDERS --> TRACKING
        PURCHASES --> TRACKING
        ACCOUNT_CLAIM -->|"View my orders"| PURCHASES
        TRACKING --> CLAIM
    end

    subgraph S5 ["4. Support & Corporate Information"]
        CONTACT["Showroom & BOQ Upload (/contact)"]
        FAQ["Technical FAQ & Cutouts (/faq)"]
        LEGAL["Legal & MOC Policies (/policies/:slug)"]
        NOTFOUND["404 Space Unlit (/404)"]
    end

    subgraph S6 ["5. Admin Management Console (/admin)"]
        ADMIN_LOGIN["Admin Login (/admin/login)"]
        ADMIN_DASH["Admin Dashboard (/admin)"]
        ADMIN_PROD["Products Table (/admin/products)"]
        ADMIN_EDIT["Product Spec Editor (/admin/products/new, :id/edit)"]
        ADMIN_CAT["Categories & Brands Hub (/admin/categories)"]
        ADMIN_ORDERS["Orders & Logistics (/admin/orders)"]
        ADMIN_FULFILL["Fulfillment Detail (/admin/orders/:orderNumber)"]
        ADMIN_RETURNS["Disputes & Claims (/admin/returns)"]
        ADMIN_CMS["Storefront Hero Customizer (/admin/settings/storefront)"]

        ADMIN_LOGIN --> ADMIN_DASH
        ADMIN_DASH <--> ADMIN_PROD <--> ADMIN_EDIT
        ADMIN_DASH <--> ADMIN_CAT
        ADMIN_DASH <--> ADMIN_ORDERS <--> ADMIN_FULFILL
        ADMIN_DASH <--> ADMIN_RETURNS
        ADMIN_DASH <--> ADMIN_CMS
    end
```

---

## 2. Global Navigation Shell (Present on All Discovery Pages)

All storefront discovery and browsing pages inherit the **Master App Shell** (`App.vue`), which hosts the persistent Header and Footer.

### Header Navigation Hooks:
| Trigger Element | Type | Destination / Action | Condition |
| :--- | :--- | :--- | :--- |
| **Karizma Logo** | Link | `/` (Homepage) | Always |
| **Department Nav Links** | Hover / Tap | Opens `MegaMenu.vue` overlay | Desktop view |
| **Mobile Hamburger Button** | Tap | Opens `MobileNavDrawer.vue` | Mobile view ($\le 768\text{px}$) |
| **Search Bar / Search Icon** | Click | Opens `SearchModal.vue` overlay | Always |
| **Wishlist Heart Icon** | Click | Opens `WishlistDrawer.vue` slide-over | Always (shows active badge count) |
| **Cart Bag Icon** | Click | Opens `CartDrawer.vue` slide-over | Always (shows active badge count) |
| **User Account Icon** | Click | If Unauthenticated $\rightarrow$ `/login`<br>If Authenticated $\rightarrow$ Opens `UserDropdown.vue` | Dynamic auth state |
| **Language Switcher (AR/EN)** | Toggle | In-place switch (`dir="rtl"` $\leftrightarrow$ `dir="ltr"`) | Zero page reload |

### Footer Navigation Hooks:
| Section | Outbound Destinations |
| :--- | :--- |
| **Department Links** | `/catalogue`, `/categories/indoor`, `/categories/outdoor`, `/categories/magnetic-tracks`, `/brands` |
| **Customer Support** | `/contact` (Showroom & BOQ upload), `/faq` (Technical help & Cutout tolerances) |
| **Legal & Commerce** | `/policies/return-policy` (MOC 14-day), `/policies/terms`, `/policies/privacy`, `/policies/zatca-tax` |
| **Showroom Details** | External Google Maps link (Prince Sultan Rd, Jeddah) & WhatsApp concierge trigger |

---

## 3. Detailed Page-by-Page Inbound & Outbound Transition Matrix

---

### 3.1 Homepage (`views/HomeView.vue` · Route: `/`)
* **Inbound Links (How you arrive here)**:
  * Brand logo click from any page header or checkout exit link.
  * Root URL visit (`https://karizmalighting.com/`).
  * Breadcrumb root item (`Home`).
* **Outbound Body Page Links**:
  * **Hero Banner CTA**: $\rightarrow$ `/catalogue` (or featured seasonal campaign).
  * **Department & Category Carousel Cards**: $\rightarrow$ `/categories/:categorySlug` (e.g. `/categories/recessed-downlights`).
  * **Brand Strip Logos**: $\rightarrow$ `/brands/:brandSlug` (e.g. `/brands/hylumen`).
  * **Featured Fixture Cards**: $\rightarrow$ `/products/:productSlug`.
  * **"Explore All Architectural Lighting" Button**: $\rightarrow$ `/catalogue`.
* **Transient Overlays Triggered**:
  * Quick-Add button on featured cards $\rightarrow$ Adds item to `cartStore` and opens `CartDrawer.vue`.
  * Quick-Wishlist heart on featured cards $\rightarrow$ Adds item to `wishlistStore` and opens `WishlistDrawer.vue`.
  * Header/Footer global hooks (MegaMenu, Search Modal, Mini-Cart Drawer).

---

### 3.2 Master Catalog & Category Listing (`views/CatalogueView.vue`)
* **Routes Handled**:
  * `/catalogue` (All Departments)
  * `/products` (All Products Grid)
  * `/categories/:categorySlug` (e.g. `/categories/indoor-lighting`)
  * `/categories/:categorySlug/:subCategorySlug` (e.g. `/categories/indoor-lighting/magnetic-tracks-48v`)
  * `/brands/:brandSlug` (e.g. `/brands/hylumen`)
* **Inbound Links**:
  * Header MegaMenu division and category links.
  * Homepage hero, category carousel, and brand strip cards.
  * Search results page "Browse Catalog" fallback.
  * Breadcrumb parent category links.
* **Outbound Body Page Links**:
  * **Product Grid Card Click**: $\rightarrow$ `/products/:productSlug` (Opens PDP).
  * **Breadcrumbs**: $\rightarrow$ `/` (Home), `/categories/:categorySlug` (Parent Category).
  * **Sub-Category Filter Chips**: Updates route parameter in-place without page reload.
  * **Active Filter Badges (X)**: Removes filter query parameter from current URL.
* **Transient Overlays Triggered**:
  * **"All Filters" Button**:
    * On Desktop: Opens `FiltersDrawer.vue` (slide-over with UGR, CCT, beam angles).
    * On Mobile: Opens `MobileFiltersModal.vue` (full-screen modal).
  * **Sort Dropdown Button**: Opens `SortDropdown.vue` (Price, Relevance, CRI, Lowest Glare).
  * **Product Card "Add to Cart"**: Opens `CartDrawer.vue`.
  * **Product Card "Add to Wishlist"**: Opens `WishlistDrawer.vue`.

---

### 3.3 Product Detail Page - PDP (`views/ProductView.vue` · Route: `/products/:productSlug`)
* **Inbound Links**:
  * Product card clicks from Catalog (`/catalogue`), Category pages, or Brand pages.
  * Product card clicks from Homepage featured sections.
  * Live Search Modal preview card clicks.
  * Direct product link sharing (via WhatsApp, SMS, or QR code).
  * Mini-Cart / Wishlist thumbnail clicks.
* **Outbound Body Page Links**:
  * **Breadcrumb Trail**: $\rightarrow$ `/` (Home), `/categories/:categorySlug`, `/categories/:categorySlug/:subCategorySlug`.
  * **Manufacturer Brand Pill**: $\rightarrow$ `/brands/:brandSlug`.
  * **"Buy Now" (Express Checkout)**: Adds configured item to cart and immediately navigates $\rightarrow$ `/checkout`.
  * **Cross-Sell / Bundled Fixture Cards** (*"Frequently Specified Together"*): $\rightarrow$ `/products/:relatedProductSlug`.
  * **Download PDF Cut-Sheet / IES Photometrics**: Initiates direct technical file download.
* **Transient Overlays Triggered**:
  * **"Add to Cart" Button**: Adds configured luminaire (chosen CCT, beam angle, finish, accessories) to `cartStore` and opens `CartDrawer.vue`.
  * **"Save to Project Wishlist" Button**: Opens `WishlistDrawer.vue`.
  * **Finishes & Beam Angle Selectors**: Reactive in-page state mutation (updates SKU, gallery photo, and stock status).

---

### 3.4 Desktop Cascading Mega-Menu (`components/nav/MegaMenu.vue` · Hover/Tap Overlay)
* **Inbound**: Hovering or clicking any primary department link in the Desktop Header (*"Indoor Lighting"*, *"Magnetic Tracks"*, *"Outdoor"*).
* **Outbound Internal & Page Links**:
  * **Division 1 Links (Left Column)**: Clicking divisions switches active panel (Indoor, Tracks, LED Profiles, Switches, Outdoor, Smart).
  * **Subcategory Links (Center Column)**: $\rightarrow$ Navigates to `/categories/:categorySlug/:subCategorySlug` (e.g. `/categories/indoor/deep-anti-glare`).
  * **"View All Subcategory" CTA**: $\rightarrow$ `/categories/:categorySlug`.
  * **Featured Luminaire Preview Card (Right Column)**: $\rightarrow$ `/products/:productSlug`.
  * **Mouse Leave / Close Trigger**: Closes mega-menu smoothly without page navigation.

---

### 3.5 Mobile Touch Navigation Drawer (`components/nav/MobileNavDrawer.vue` · Canvas: `responsive_browsing_sidebsar_with burger_for_phone_missing_state`)
* **Inbound**: Tapping the **Hamburger (☰) button** in the Mobile Header from any page on screens $\le 768\text{px}$.
* **Internal Multi-Tier Cascading Drill-Down**:
  * **Top Quick Search Field**: Typing auto-suggests products or switches to `SearchModal.vue`.
  * **Tier 1 Divisions Column**:
    * `01 Indoor Lighting`
    * `02 Magnetic Tracks 48V`
    * `03 LED Profiles & Strips`
    * `04 Switches & Plates`
    * `05 Outdoor & Façade`
    * `06 Smart & DALI-2`
    * *Tapping any division expands or slides into Tier 2.*
  * **Tier 2 Subcategories Column**:
    * Lists all subcategories with optical specs (e.g., *Deep Anti-Glare Downlights UGR < 10*, *Trimless Plaster-In Spots IP65*, *Continuous Cove Profiles*).
    * Tapping a subcategory $\rightarrow$ Navigates to `/categories/:categorySlug/:subCategorySlug` and closes drawer.
  * **Tier 3 Featured Product Card**:
    * Shows thumbnail, title, and price $\rightarrow$ Tapping navigates to `/products/:productSlug`.
    * *"View All"* link $\rightarrow$ Navigates to `/categories/:categorySlug`.
  * **Drawer Bottom Quick Links**:
    * **User Account**: If guest $\rightarrow$ `/login`; if logged in $\rightarrow$ `/account`.
    * **Wishlist Shortcut**: $\rightarrow$ `/wishlist`.
    * **WhatsApp Engineering Desk**: Direct deep-link `https://wa.me/966...`.
    * **Language Switcher (AR/EN)**: In-place toggle.
  * **Close Button (X) / Swipe / Backdrop Tap**: Closes the drawer and returns user to their exact mobile scroll position.

---

### 3.6 Live Search Modal & Search Page
* **Live Search Overlay (`components/search/SearchModal.vue`)**:
  * **Inbound**: Clicking search icon/bar in Header from any page.
  * **Outbound Direct**:
    * Clicking a suggestion card $\rightarrow$ `/products/:productSlug`.
    * Clicking a category pill $\rightarrow$ `/categories/:categorySlug`.
    * Pressing `Enter` or clicking *"View All Results"* $\rightarrow$ `/search?q=query`.
    * Clicking backdrop / close (X) $\rightarrow$ Closes modal, returns to current page.
* **Search Results View (`views/SearchView.vue` · Route: `/search?q=...`)**:
  * **Inbound**: Submitted query from Search Modal or URL query parameter.
  * **Outbound**:
    * Result card click $\rightarrow$ `/products/:productSlug`.
    * Zero-Results Category recovery card $\rightarrow$ `/categories/:categorySlug`.
    * *"Browse Complete Catalog"* button $\rightarrow$ `/catalogue`.

---

### 3.5 Mini-Cart Drawer (`components/cart/CartDrawer.vue` · Slide-Over Overlay)
* **Inbound**:
  * Clicking the shopping cart bag icon in Header from any page.
  * Clicking *"Add to Cart"* on any product card or PDP.
* **Outbound Paths**:
  * **"View & Edit Shopping Cart" CTA**: $\rightarrow$ Navigates to `/cart`.
  * **"Proceed to Checkout" CTA**: $\rightarrow$ Navigates directly to `/checkout`.
  * **Item Row Click**: $\rightarrow$ `/products/:productSlug`.
  * **Close Button / Backdrop Click**: Closes drawer, preserves current page and scroll position.

---

### 3.6 Shopping Cart View (`views/CartView.vue` · Route: `/cart`)
* **Inbound**:
  * Header cart icon or Mini-Cart *"View Cart"* link.
  * Direct URL visit `/cart`.
* **Outbound Page Links**:
  * **"Proceed to Checkout" CTA**: $\rightarrow$ `/checkout` (Enters the Conversion Tunnel).
  * **"Continue Shopping" Link**: $\rightarrow$ `/catalogue`.
  * **Cart Item Title/Thumbnail Click**: $\rightarrow$ `/products/:productSlug`.
  * **Empty Cart "Explore Catalog" Button**: $\rightarrow$ `/catalogue` (shown when `cart.isEmpty === true`).
* **Transient Overlays**:
  * Promo code input validation (reactive in-page).
  * Tabby / Tamara 4x installment preview modal.

---

### 3.7 The Checkout Tunnel (`views/CheckoutView.vue` · Route: `/checkout`)
> [!IMPORTANT]
> **Enclosed / Distraction-Free Boundary**: The global mega-menu, header search bar, brand partner links, and footer department trees are **deliberately stripped** from this layout to eliminate cart abandonment.

* **Inbound**:
  * *"Proceed to Checkout"* button on Cart Page (`/cart`).
  * *"Proceed to Checkout"* button in Mini-Cart Drawer.
  * *"Buy Now"* button on Product Detail Page.
* **Step Progression (Internal Single-Page Stepper)**:
  1. **Step 1: Details & Address** (Phase 05):
     * Name, email, Saudi mobile (`05XXXXXXXX` → stored `+9665XXXXXXXX`), prefilled for logged-in customers.
     * Delivery / Store pickup toggle. Delivery requires the national short address (`RRRD2929`, lookup fills city/district/street when the SPL provider is on), city, district, street; building/postal/additional numbers, notes and a Leaflet map pin are optional.
     * Proceed $\rightarrow$ Moves to Step 2.
  2. **Step 2: Delivery**:
     * Express delivery (free above the threshold, else the flat fee) vs. store pickup from an active branch; branches missing any item are disabled.
     * Proceed $\rightarrow$ Moves to Step 3.
  3. **Step 3: Payment**:
     * Mada / credit card (Moyasar form fulfilling a backend payment intent), Apple Pay (when enabled), or pay at the store (pickup only). Development shows a mock Approve / Decline panel.
* **Outbound Exits**:
  * **Card payment**: Moyasar 3-D Secure (or mock panel) $\rightarrow$ `/checkout/callback?order=KZ-100001&id=<paymentId>` $\rightarrow$ server verification $\rightarrow$ `/checkout/success?order=KZ-100001` or `/checkout/failed?order=KZ-100001&reason=…`.
  * **Pay at store**: order confirmed immediately $\rightarrow$ `/checkout/success?order=KZ-100001`.
  * **"Back to cart" Link**: $\rightarrow$ `/cart`.
  * **Minimal Header Logo**: $\rightarrow$ `/`.

---

### 3.8 Order Confirmation & Live Tracking
* **Order Success (`views/OrderSuccessView.vue` · Route: `/checkout/success`)**:
  * **Inbound**: Successful payment completion from Moyasar webhook / verify endpoint.
  * **Outbound**:
    * **"Track order" Button**: $\rightarrow$ `/orders/track?order=&token=` (token link, no login) or `/account/orders/:orderNumber` for logged-in owners.
    * **"Tax invoice" Button (with QR)**: $\rightarrow$ `/orders/:orderNumber/invoice?token=` (printable page; browser "Save as PDF").
    * **"Continue shopping" Link**: $\rightarrow$ `/products`.
    * **"Set your password" box** (only when this order created a new account): uses the single-use claim token in place; existing accounts see "log in to see this order" $\rightarrow$ `/login`.
* **Email links**: confirmation email carries `/orders/track?order=&token=`, the invoice link, and (new accounts) `/account/claim?token=` (`views/AccountClaimView.vue`, valid 7 days, generic resend).
* **Payment Unsuccessful / Order Recovery (`views/OrderFailedView.vue` · Route: `/checkout/failed`)**:
  * **Inbound**: Declined card, expired session, or 3D-Secure failure.
  * **Outbound**:
    * **"Try paying again" Button**: new payment session on the same order while its 30-minute stock hold is valid (payment form opens on the same page).
    * **"Choose another payment method"**: $\rightarrow$ `/checkout` step 3 with a new attempt.
    * **"Check out again"** (hold expired / late payment refunded): $\rightarrow$ `/checkout`.

---

### 3.9 Wishlist & Project Specifier Schedules
* **Wishlist Drawer (`components/wishlist/WishlistDrawer.vue`)**:
  * **Inbound**: Heart icon click in Header or *"Add to Wishlist"* on any luminaire.
  * **Outbound**:
    * *"View Full Wishlist Page"* $\rightarrow$ `/wishlist`.
    * *"Move All to Cart"* $\rightarrow$ Pushes items to `cartStore` and opens `CartDrawer.vue`.
* **Wishlist View (`views/WishlistView.vue` · Route: `/wishlist`)**:
  * **Inbound**: Header link, Wishlist Drawer link, or direct shared URL `/wishlist?ref=project-malqa`.
  * **Outbound**:
    * **"Move Item to Cart"**: Adds line item to cart.
    * **"Share Project Wishlist" Button**: Opens `ShareWishlistModal.vue` (copies WhatsApp link or generates project BOQ PDF).
    * **"Explore Products" (Empty state)**: $\rightarrow$ `/catalogue`.

---

### 3.10 Customer Account Portal & Orders Orbit
* **Authentication View (`views/AuthView.vue` · Routes: `/login`, `/register`)**:
  * **Inbound**: Header user icon (when guest), checkout prompt, or direct link.
  * **Outbound**:
    * Successful OTP / password verification $\rightarrow$ Redirects to requested route (or `/account`).
    * Switch between Login and Register tabs (reactive in-page toggle).
* **Account Settings (`views/AccountProfileView.vue` · Route: `/account`)**:
  * **Inbound**: User dropdown *"Account Settings"* or `/account`.
  * **Outbound**:
    * Tabs: Personal Info, Saudi National Addresses, Password & Security.
    * *"Add / Edit SPL Address"* $\rightarrow$ Opens `AddressModal.vue`.
    * *"My Orders"* tab $\rightarrow$ `/account/orders`.
* **Orders History & Live Tracking (`views/OrdersView.vue` & `views/OrderDetailView.vue`)**:
  * **Inbound**: User dropdown *"Orders"*, Order Success page link, or direct email/SMS dispatch link.
  * **Outbound**:
    * Order row click $\rightarrow$ `/account/orders/:orderId` (Opens 5-step fulfillment stepper).
    * *"Initiate 14-Day Return / Warranty Claim"*: $\rightarrow$ `/account/orders/:orderId/return`.
    * *"Download Official ZATCA Tax Invoice"*: Direct PDF download.
    * *"Track on Carrier Website"*: External SMSA tracking deep-link (`https://smsaexpress.com/track/...`).

---

### 3.11 Support, Corporate & Fallback
* **Contact & Showroom Hub (`views/ContactView.vue` · Route: `/contact`)**:
  * **Inbound**: Footer link, Header support trigger, or direct URL.
  * **Outbound**:
    * BOQ schedule drag-and-drop upload zone (CAD/PDF up to 25MB).
    * WhatsApp Engineering Desk deep-link.
    * Google Maps showroom directions (Prince Sultan Rd, Jeddah).
* **Technical FAQ (`views/FaqView.vue` · Route: `/faq`)**:
  * **Inbound**: Footer link, PDP *"Cutout & Installation Help"* link.
  * **Outbound**: Interactive category tabs, search input, and direct links to `/contact`.
* **Legal Policies (`views/LegalPolicyView.vue` · Route: `/policies/:policySlug`)**:
  * **Inbound**: Footer links, checkout VAT & MOC return notices.
  * **Outbound**: Sidebar switching between Return Policy, Terms, Privacy, and Tax.
* **404 Unlit Space (`views/404View.vue` · Route: `/:pathMatch(.*)*`)**:
  * **Inbound**: Any non-existent or deprecated URL.
  * **Outbound**: *"Back to Homepage"* (`/`), *"Browse Catalog"* (`/catalogue`), or search input.

---

### 3.12 Administrative Operations Console (`/admin`)
> [!NOTE]
> All admin routes reside behind the `adminAuthGuard` middleware. Unauthenticated access immediately redirects to `/admin/login`.

* **Admin Login (`views/admin/AdminLoginView.vue` · Route: `/admin/login`)**:
  * Inbound: Direct URL or redirect from protected admin routes.
  * Outbound: Successful auth $\rightarrow$ `/admin`.
* **Admin Global Sidebar (`components/admin/AdminSidebar.vue`)**:
  * Persistent on all admin views:
    * `/admin` $\rightarrow$ Executive Dashboard (Sales, Orders, Regional KSA breakdown)
    * `/admin/products` $\rightarrow$ Product Matrix & Stock Table
    * `/admin/products/new` $\rightarrow$ Bilingual Product Specification Editor
    * `/admin/categories` $\rightarrow$ Taxonomy, Categories & Brands Hub
    * `/admin/orders` $\rightarrow$ Orders & Logistics Hub
    * `/admin/returns` $\rightarrow$ Disputes, Claims & Warranty Portal
    * `/admin/settings/storefront` $\rightarrow$ Storefront Hero Customizer
    * `/admin/settings` $\rightarrow$ Moyasar, VAT, ERPNext Webhooks
    * *Sign Out Button* $\rightarrow$ Invalidates admin session $\rightarrow$ `/admin/login`
* **Admin Products Table (`/admin/products`)**:
  * Inbound: Admin sidebar.
  * Outbound:
    * *"Add New Luminaire"* button $\rightarrow$ `/admin/products/new`.
    * *"Edit Product"* row click $\rightarrow$ `/admin/products/:productId/edit`.
    * *"View Live on Storefront"* link $\rightarrow$ Opens `/products/:slug` in new browser tab.
* **Admin Orders Hub (`/admin/orders`)**:
  * Inbound: Admin sidebar.
  * Outbound:
    * Status tabs with counts, fulfillment filter, search (order number / name / email / mobile).
    * Order number click $\rightarrow$ `/admin/orders/:orderNumber` (Fulfillment detail: stock source per warehouse, next status, courier + tracking number, mark paid / collected, manager-only cancel with refund and credit note, links to the invoice and the order page).
