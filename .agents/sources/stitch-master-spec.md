# Karizma Middle East — Comprehensive UI/UX Specification & Screen Catalog

## Architectural Identity & Global Design Standards
- **Aesthetic Direction**: High-End Architectural Lighting & Specification Commerce ("Light Luxury").
- **Geometry**: Strict 90-degree geometric edges (`rounded-none`). Rounded borders, pills, and squircles are eliminated across all surfaces, cards, buttons, and form inputs.
- **Color Palette**:
  - **Obsidian / Dark Bronze (`#121110` / `#1a1816`)**: Primary typography, high-contrast dark banners, solid primary buttons, active badge backgrounds.
  - **Champagne Gold (`#c5a880`)**: Accent trims, selected state outlines, active tab borders, rating stars, primary hover highlights, key conversion buttons.
  - **Warm Stone Low (`#f6f3f2` / `#fcf9f8`)**: Secondary container backgrounds, product card stages, alternating sections, form inputs.
  - **Surface White (`#ffffff`)**: Pure card bodies, elevated dialogs, and active content canvas.
  - **Hairline Dividers (`#e5e0dc` / `#f0ebe7`)**: Precise 1px structural framing.
- **Typography**:
  - Headings & Editorial Titles: *Playfair Display* (Light / Semi-bold serif).
  - Metadata, Technical Specs, Nav, & Body: Geometric clean sans-serif paired with monospaced specifiers (CRI, UGR, CCT, SKU).
- **Localization**: Saudi Arabia & GCC trade and residential retail ready. Dual SAR currency notation, bilingual toggles (AR/EN), ZATCA electronic tax invoicing compliance, SASO 2870/2927 standards, and official payment rails (Mada, Visa, Mastercard, Apple Pay, Tabby, Tamara).

---

## 1. Core Storefront & Catalog Screens

### 1.1 Architectural Retail Homepage (`{{DATA:SCREEN:SCREEN_54}}`)
- **Route / Context**: `/` (Desktop)
- **Visual Composition**:
  - **Top Announcement Bar**: `#121110` obsidian banner with uppercase tracking (*"Flash Sale: Up to 30% Off Villa Lighting Packages — Limited Time Only"*).
  - **Persistent Header**: High-resolution Karizma emblem, search bar with shortcut trigger, language toggle (`العربية`), wishlist counter (`2`), mini-bag counter (`3`), and Sign In CTA.
  - **Department Strip**: 6 root architectural categories with Champagne Gold active border.
  - **Hero Stage**: Immersive full-width interior photography (`{{DATA:IMAGE:IMAGE_119}}`) overlaid with serif headline (*"Illuminating Spaces with Architectural Precision"*).
  - **Editorial Matrix ("Mastering the Art and Science of Illumination")**: Split asymmetrical visual grid highlighting *Indoor Lighting*, *Magnetic Tracks*, *Light Bulbs*, and *Outdoor Lighting*.
  - **Explore Best Sellers Tabs**: Filterable category carousel with active Champagne Gold underline on *"ALL FIXTURES"*.
  - **Thematic Subcategory Carousels**: Full-width architectural banners paired with 4-card horizontal shelves for *Magnetic Track Systems*, *Downlights*, *Light Switches*, and *Outdoor & Façade Illumination*.
  - **Partner Showcase**: Full-color logos for *Luxify Lights*, *Hylumen*, *FSL*, *TM Lighting*, and *Philips Dynalite*.
  - **Reassurance Grid & Footer**: 4-column trust strip (Free KSA Express, 5-Year Warranty, 12-Hour Support, 14-Day Returns) and corporate footer with Saudi payment rails.

---

### 1.2 Dedicated Architectural Product Detail Page (PDP) (`{{DATA:SCREEN:SCREEN_41}}`)
- **Route / Context**: `/products/hylumen-10w-anti-glare` (Desktop)
- **Visual Composition**:
  - **Breadcrumbs**: `Home > Catalogue > Indoor Architectural Lighting > Downlights > Hylumen 10W Anti-Glare`.
  - **Gallery Stage**: Multi-angle 2-column layout. High-resolution main viewport flanked by a 4-thumbnail inspection selector. Badges show `DEEP ANTI-GLARE • UGR < 10` and wishlist bookmark.
  - **Product Configuration Panel**:
    - Title (*Hylumen 10W Deep Anti-Glare Downlight*) with SKU (`KZ-HYL-10W-30K`) and SASO/CE certifications.
    - Prominent SAR pricing (`145.00 SAR` VAT Incl.) with Tabby 4x split payment teaser.
    - Finish selector swatches (Matte White, Matte Black, Champagne Gold, Raw Brass).
    - Color Temperature (CCT) chips (`2700K Warm`, `3000K Warm White` [Selected], `4000K Neutral`).
    - Beam Angle selectors (`15° Narrow Spot`, `24° Medium`, `36° Wide Flood`).
    - Recessed technical callout: Cutout diameter (`Ø75mm`) and minimum depth (`65mm`).
    - Quantity stepper, solid Champagne Gold `ADD TO PROJECT CART →` button, and technical spec-sheet PDF/IES download.
  - **Tabbed Technical Specifications**: Matrix detailing power consumption (10W), luminous flux (950 lm), CRI 95+, UGR < 10, input voltage (220-240V AC), and IP44 protection.
  - **Application Showcase**: Dual real-world case study cards showcasing beam throw in residential and executive lounge settings.
  - **Frequently Specified Together**: Interactive bundle kit (Luminaire + Osram Driver + Brass Dimmer) with combined bundle pricing.
  - **Related Collection Shelf**: 4-card cross-sell grid for the *Hylumen Anti-Glare Collection*.

---

### 1.3 Category Department Page (`{{DATA:SCREEN:SCREEN_55}}`)
- **Route / Context**: `/lighting/indoor` (Desktop)
- **Visual Composition**:
  - Clean departmental hub featuring the persistent store navigation and an editorial taxonomy hero for *Indoor Lighting*.
  - Visual category navigation tiles: Anti-Glare Downlights, Magnetic Tracks, Linear & COB Profiles, Recessed Step Lights, Wall Sconces, Adjustable Spots, and Surface Cylinders.
  - Filter bar with quick facets: Subcategory, CCT, Finish, Beam Angle, Price, and All Filters.
  - 12-card architectural listing grid with instant `+ ADD TO CART` conversion triggers.

---

### 1.4 Category Department Page (`{{DATA:SCREEN:SCREEN_57}}`)
- **Route / Context**: `/brands/hylumen` (Desktop)
- **Visual Composition**:
  - Dedicated brand collection view for certified manufacturing partner *Hylumen*.
  - Visual system chips displaying brand-specific architectural product groupings.
  - Consistent 12-card grid with optical metric pills (`CRI 95`, `UGR < 10`), real-time KSA stock status, and direct-to-cart actions.

---

### 1.5 Category Department Page (`{{DATA:SCREEN:SCREEN_59}}`)
- **Route / Context**: `/lighting/indoor` (Desktop)
- **Visual Composition**:
  - Comprehensive category catalog showcasing the full breadth of indoor commercial and residential systems.
  - Integrated dual-carousel horizontal category scroller at top with left/right directional arrows.
  - Standardized multi-parameter filter toolbar with sorting options (`Relevance`, `Price: Low to High`, `New Arrivals`).

---

### 1.6 Category Department Page (`{{DATA:SCREEN:SCREEN_61}}`)
- **Route / Context**: `/lighting/indoor` (Desktop)
- **Visual Composition**:
  - Clean white-label architectural PLP baseline artboard.
  - Structured 4-column product grid with hairline borders, complete SAR pricing, VAT disclaimers, and interactive wishlist hearts.
  - Bottom pagination and `LOAD MORE PRODUCTS` button.

---

### 1.7 Category Department Page (`{{DATA:SCREEN:SCREEN_63}}`)
- **Route / Context**: `/catalogue/indoor-lighting` (Desktop)
- **Visual Composition**:
  - Deep-level category view featuring complete breadcrumb hierarchy.
  - High-density typography hierarchy emphasizing specification data over generic marketing copy.
  - Uniform grey-stage product photography cards with sharp borders.

---

### 1.8 Category Department Page (`{{DATA:SCREEN:SCREEN_65}}`)
- **Route / Context**: `/catalogue/indoor-lighting/magnetic-tracks` (Desktop)
- **Visual Composition**:
  - Sub-category PLP tailored specifically for *Magnetic Tracks*.
  - Prominent page title with live product counter (`184 Products Available`).
  - Active specification filters pre-scoped to 48V low voltage systems.

---

### 1.9 Category Department Page (`{{DATA:SCREEN:SCREEN_69}}`)
- **Route / Context**: `/lighting/indoor` (Desktop)
- **Visual Composition**:
  - Standardized master PLP artboard integrating full corporate footer and persistent store header.
  - Complete 12-fixture product card matrix with high-resolution imagery and direct cart actions.

---

## 2. Search & Discovery States

### 2.1 Search Results Page ("magnetic track 48v 3000k") (`{{DATA:SCREEN:SCREEN_5}}`)
- **Route / Context**: `/search?q=magnetic+track+48v+3000k` (Desktop)
- **Visual Composition**:
  - **Search Header**: Active search bar displaying `"magnetic track 48v 3000k"` with clear trigger (`✕`) and obsidian `SEARCH` button.
  - **Results Metric**: Headline indicating *"Results for 'magnetic track 48v 3000k'"* showing `24 architectural luminaires & system modules`.
  - **Quick Taxonomy Pills**: Direct category matches: `All Matches (24)`, `Recessed Tracks (8)`, `Spotlight Modules (10)`, `Diffuser Linear Modules (4)`, `Drivers & Power Feeds (2)`.
  - **Active Criteria Strip**: Removable tag chips for `Query: magnetic track 48v 3000k ✕`, `CCT: 3000K Warm White ✕`, `Voltage: 48V DC ✕`, and `Clear All Filters`.
  - **Results Grid**: 8 specialized architectural cards including 2M trimless rails, corner connectors, internal drivers, and spotlight inserts with live stock locations (Riyadh / Jeddah).
  - **Pagination Controls**: Numbered pages (`1`, `2`, `3`) with `LOAD 16 MORE SYSTEM MODULES` action.

---

### 2.2 Zero-Results Search Page (`{{DATA:SCREEN:SCREEN_7}}`)
- **Route / Context**: `/search?q=magnetic+pendant+3000k+bronze+48v` (Desktop)
- **Visual Composition**:
  - **Empty Notice**: Editorial Playfair headline (*"No matching architectural fixtures found."*) with clear recovery guidance.
  - **Recovery Actions**: Sharp outline buttons for `Reset Search Parameters` and `Clear All Filters`.
  - **Suggested Queries**: Search tags for `48V Magnetic Tracks`, `Deep Cut-Off Downlights`, `COB Dotless Strip`, `Brass Rotary Dimmers`, and `IP67 Bollards`.
  - **Core Product Divisions**: 4 visual category recovery cards directing specifiers to root divisions.
  - **Project Favorites**: 4-card shelf of verified stock luminaires ready for immediate addition to cart.

---

### 2.3 Active Search Overlay (`{{DATA:SCREEN:SCREEN_114}}`)
- **Route / Context**: Interactive Modal / Dropdown State (Desktop)
- **Visual Composition**:
  - Semi-transparent scrim darkening the storefront background.
  - Centered floating search modal with active cursor and typed query `"downlight"`.
  - Two-column instant autocomplete layout:
    - **Left Column**: Category Matches (Downlights, Magnetic Lights, Light switches, Light Bulbs).
    - **Right Column**: Product Matches with high-resolution thumbnail, CRI rating, UGR rating, SKU, SAR price, and KSA stock status.
  - Footer hotkey prompt: `Press ENTER to view all 42 'downlight' results →`.

---

## 3. Cart, Wishlist & Checkout Journeys

### 3.1 Shopping Cart Page (`{{DATA:SCREEN:SCREEN_52}}`)
- **Route / Context**: `/cart` (Desktop)
- **Visual Composition**:
  - **Layout**: 2-column e-commerce checkout layout.
  - **Left Column (Cart Items)**: 3 configured line items (Hylumen Downlight, Magnetic Track Rail, Brass Rotary Dimmer) with product renders, unit pricing, quantity steppers, `Move to Wishlist`, and `Remove` actions.
  - **Right Column (Order Summary)**:
    - Subtotal, 15% ZATCA VAT calculation, Free Express KSA Delivery indicator.
    - Total SAR payable callout.
    - Promo code entry input with `APPLY` trigger.
    - Tabby 4-month installment preview.
    - Primary CTA: `PROCEED TO SECURE CHECKOUT →`.
    - Trust badges: 100% Encrypted Checkout, 5-Year Warranty, 14-Day Free Returns.
  - **Cross-Sell Shelf**: *"Complete Your Project (Frequently Paired Items)"* carousel featuring LED drivers, cove channels, and connection accessories.

---

### 3.2 Mini-Cart Drawer (`{{DATA:SCREEN:SCREEN_112}}`)
- **Route / Context**: Slide-over Drawer State (Desktop)
- **Visual Composition**:
  - Slides out from the right edge with a dark blurred backdrop.
  - Header: *"Shopping Bag (3 items)"* with close trigger (`✕`).
  - Scrollable fixture list showing configured items, CRI/Wattage badges, quantities, and line prices.
  - Subtotal summary with free KSA delivery reminder.
  - Stacked CTAs: Solid black `PROCEED TO CHECKOUT • 1,550 SAR →` and outline `VIEW & EDIT FULL SHOPPING BAG →`.
  - Footer compliance badges: SASO Certified, 5-Year Warranty, VAT Invoiced.

---

### 3.3 Added to Cart Notification State (`{{DATA:SCREEN:SCREEN_11}}`)
- **Route / Context**: Toast / Micro-Drawer State (Desktop)
- **Visual Composition**:
  - Compact confirmation banner anchored to the top right below the header.
  - Header checkmark: `✓ ADDED TO SHOPPING BAG` with dismiss icon.
  - Mini product preview card displaying thumbnail, model name, selected specs (`3000K Warm White • 24° Beam • Qty: 1`), and SAR price.
  - Dual action buttons: Solid Champagne Gold `PROCEED TO CHECKOUT →` and outline `VIEW CART & SPECIFY`.
  - The underlying product card updates its CTA to an active state: `✓ ADDED TO BAG`.

---

### 3.4 Saved Wishlist Page (`{{DATA:SCREEN:SCREEN_51}}`)
- **Route / Context**: `/wishlist` (Desktop)
- **Visual Composition**:
  - Header: *"My Wishlist (4)"* with dual top actions: `SHARE WISHLIST` and `ADD ALL TO CART`.
  - 4-column saved fixture grid with filled gold heart icons, availability status (`In Stock • Ships in 24-48h`), and individual `MOVE TO CART` buttons.
  - Curated bottom shelf: *"Recommended to Complete Your Setup"* featuring complementary drivers, diffusers, and switches.

---

### 3.5 Saved Fixtures Wishlist Drawer (`{{DATA:SCREEN:SCREEN_94}}`)
- **Route / Context**: Slide-over Drawer State (Desktop)
- **Visual Composition**:
  - Slide-out panel from the right edge showing 4 saved specification items.
  - Each item displays technical badges (`CRI 98`, `48V`, `12W`, `BRASS`), stock status (Riyadh Hub), unit pricing, and a removal trigger (`✕`).
  - Backdrop blur isolating the user's saved project schedule.

---

### 3.6 Added to Wishlist Notification State (`{{DATA:SCREEN:SCREEN_13}}`)
- **Route / Context**: Toast Notification State (Desktop)
- **Visual Composition**:
  - Anchored top-right confirmation dialog with gold bookmark icon: `✓ SAVED TO WISHLIST`.
  - Item preview (*Minimalist Dual-Beam Up/Down Sconce • 210 SAR*).
  - Primary button: `VIEW SAVED SCHEDULE (5) →`.
  - The clicked luminaire's heart button changes to a filled Champagne Gold state.

---

### 3.7 Share Wishlist Modal State (`{{DATA:SCREEN:SCREEN_4}}`)
- **Route / Context**: Modal Dialog State (Desktop)
- **Visual Composition**:
  - Darkened ambient background scrim over the Wishlist page.
  - Centered dialog with header: `KARIZMA SPECIFICATION SUITE` and title *"Share Project Fixture List"*.
  - **Direct Project Link**: Pre-generated URL (`https://karizma.me/wishlist/share/KZ-WL-84920`) with gold `COPY LINK` button.
  - **Quick Channels**: Fast share buttons for `WhatsApp Spec`, `Email Architect`, and `Download BOQ`.
  - **Permissions Toggle**: Active switch for *"Allow recipients to add notes or suggest fixture alternatives"*.
  - **Project Reference Input**: Pre-filled note field (*"Villa Al-Malqa — Ground Floor Living & Reception Schedule"*).
  - Reassurance line: *"Link valid for 30 days • Prices locked in SAR (VAT Incl.)"*.
  - Action buttons: Sharp `CANCEL` and solid black `SEND INVITE →`.

---

### 3.8 Enclosed Checkout Page (`{{DATA:SCREEN:SCREEN_45}}`)
- **Route / Context**: `/checkout` (Desktop)
- **Visual Composition**:
  - **Distraction-Free Header**: Brand emblem centered, `← RETURN TO CART` link, 3-step progress breadcrumb (`1. DELIVERY` [Active], `2. PAYMENT`, `3. REVIEW`), and 256-bit SSL encrypted badge.
  - **Left Form Container**:
    - **Step 01 (Project Delivery Details)**: Client/Lead Architect Name, Site Mobile (+966), Billing Email, Region dropdown, District & Street, Villa/Plot number, and Contractor Access Notes.
    - **Step 02 (Fulfillment Method)**: Radio selection between *Express Architectural White-Glove Delivery* (Free/Included) and *Showroom Collection (Riyadh Flagship Gallery)*.
    - **Step 03 (Payment Method)**: Multi-tab selector supporting *Mada / Credit Card*, *Apple Pay*, *Tabby / Tamara (Split in 4)*, and *Commercial Bank Transfer / B2B Pro-Forma Invoice*. Card inputs include auto-formatting number, MM/YY expiry, CVV, and cardholder name.
  - **Right Container (Order Summary)**:
    - 3-item line summary with mini-thumbnails and quantities.
    - Trade discount voucher input.
    - Subtotal, 15% ZATCA VAT, and Total SAR payable.
    - Primary CTA: `COMPLETE SECURE ORDER (2,190 SAR) →`.
    - Secondary CTA: `DOWNLOAD OFFICIAL PRO-FORMA QUOTE (PDF)`.

---

### 3.9 Order Confirmation & Success Page (`{{DATA:SCREEN:SCREEN_43}}`)
- **Route / Context**: `/checkout/success` (Desktop)
- **Visual Composition**:
  - Centered luxury celebration layout.
  - Gold geometric checkmark emblem with subtitle *"ORDER CONFIRMED & SPECIFICATION RECEIVED"*.
  - Headline: *"Thank You for Entrusting Your Space to Karizma"*.
  - Order overview card: Order Number (`#KZ-94821`), Order Date, Total Paid (`2,190.00 SAR`), and Payment Method (`Mada •••• 4092`).
  - Site dispatch card: Recipient name, street address, and SMSA Express white-glove tracker.
  - Purchased fixtures preview table listing all 12 units.
  - Primary CTAs: Solid gold `TRACK ORDER & LIVE SHIPMENT →` and outline `DOWNLOAD ZATCA TAX INVOICE (PDF)`.
  - Official Saudi ZATCA electronic invoicing compliance footer.

---

## 4. User Account & Order Management

### 4.1 User Profile & Account Settings Page (`{{DATA:SCREEN:SCREEN_29}}`)
- **Route / Context**: `/account/profile` (Desktop)
- **Visual Composition**:
  - **Sidebar Navigation**: User monogram avatar (`LA` - Layla Al-Farsi, Private Client Riyadh), tier status, and menu links:
    - `Profile & Security` (Active)
    - `My Orders & Tracking`
    - `Saved Project Addresses`
    - `Saved Wishlist` (Count: 4)
    - `Sign Out of Account`
  - **Main Form Card (Personal Details)**: First Name, Last Name, Verified Email, Saudi Mobile (`+966 50 123 4567`), and `SAVE CHANGES` action.
  - **Default Delivery Address Card**: Tagged villa project details with SPL National Address short code (`RRRD2929`), and `+ ADD NEW ADDRESS` trigger.
  - **Login & Security Card**: Google Single Sign-On link indicator and `CREATE DIRECT ACCOUNT PASSWORD →` action.

---

### 4.2 Account Settings (Mobile) (`{{DATA:SCREEN:SCREEN_15}}`)
- **Route / Context**: `/account/profile` (Mobile, 390px)
- **Visual Composition**:
  - Top mobile app bar with back chevron, Karizma wordmark, and action icons.
  - VIP Member badge and Active Commission banner (*Al Malqa Villa Residence*).
  - Horizontal swipeable tabs: `Profile & Security` [Active], `My Orders (3)`, `Site Delivery`.
  - Compact vertical form sections with high-contrast inputs and SPL short code validator.
  - Dedicated *"Personal Lighting Consultant"* advisory banner with direct contact trigger.
  - Sign Out button and bottom mobile tab bar (`Catalog`, `Spaces`, `Search`, `Saved`, `Account` [Active]).

---

### 4.3 Account Password Setup Modal (`{{DATA:SCREEN:SCREEN_17}}`)
- **Route / Context**: Interactive Dialog State (Desktop)
- **Visual Composition**:
  - Modal over dimmed account dashboard.
  - Padlock icon with title *"Set Direct Account Password"*.
  - Authenticated Google account indicator (`layla.alfarsi@gmail.com • Verified`).
  - New Password field with visibility toggle and 4-tier visual strength meter (`Tier 3 / 4: Strong`).
  - Validation checklist: 8+ chars, uppercase letter, number, special symbol.
  - Confirm Password input with match checkmark.
  - WhatsApp 2FA switch toggle.
  - Action buttons: `CANCEL` and solid gold `CONFIRM PASSWORD & UPDATE`.

---

### 4.4 Account Add Address Modal (`{{DATA:SCREEN:SCREEN_19}}`)
- **Route / Context**: Interactive Dialog State (Desktop)
- **Visual Composition**:
  - Modal dialog with title *"Add Project Delivery Address"*.
  - Form grid: Project Tag/Label, Site Recipient Name, SMSA Mobile Alert number, Region dropdown (Riyadh), District, Street, Building/Plot, and SPL National Address Short Code input with live green validation pill (`SPL VALIDATED`).
  - Site gate access & contractor delivery instructions textarea.
  - Checkbox: *"Set as default dispatch address for all architectural lighting fixtures & tracks"*.
  - Actions: `CANCEL` and `SAVE & SET AS DEFAULT →`.

---

### 4.5 My Orders & Tracking Page (`{{DATA:SCREEN:SCREEN_49}}`)
- **Route / Context**: `/account/orders` (Desktop)
- **Visual Composition**:
  - Page title: *"My Orders"*.
  - Status tabs with counts: `All Orders (3)` [Active], `In Transit (1)`, `Processing (1)`, `Delivered (1)`.
  - **Order Card 1 (`#KZ-94821` - In Transit)**:
    - Placed date, 3 items / 12 fixtures, estimated delivery date.
    - Product rows with thumbnails, titles, SKUs, quantities, and line costs.
    - Total SAR payable with ZATCA tax invoice disclaimer.
    - Action bar: `DOWNLOAD INVOICE (PDF)`, solid gold `TRACK SHIPMENT (SMSA) →`, and `View Full Details`.
  - **Order Card 2 (`#KZ-94710` - Processing)**: Reel of COB LED strips being prepared for dispatch at Riyadh hub.
  - **Order Card 3 (`#KZ-93104` - Delivered)**: Dual-beam wall sconces signed for by project engineer, featuring `BUY AGAIN / REORDER` trigger.

---

### 4.6 Order Details & Live Tracking (`{{DATA:SCREEN:SCREEN_47}}`)
- **Route / Context**: `/account/orders/KZ-94821` (Desktop)
- **Visual Composition**:
  - Header: *"Order #KZ-94821"* with `Back to All Orders`, `Download ZATCA Invoice (PDF)`, and `Print Receipt`.
  - **Fulfillment Status Stepper**: 5-step milestone timeline:
    - `✓ Order Confirmed` (24 Sep)
    - `✓ Picked & Quality Checked` (24 Sep)
    - `[Active] Shipped via SMSA Express` (25 Sep, In transit to Riyadh Hub)
    - `Out for Delivery` (Expected 26 Sep)
    - `Delivered` (Pending sign-off)
    - Tracking details bar with direct `TRACK ON SMSA PORTAL ↗` link.
  - **Dual Address & Payment Grid**: Site delivery recipient & access notes paired with Mada payment verification.
  - **Purchased Fixtures Manifest**: Tabular breakdown of luminaires, SKUs, unit rates, and totals.
  - **Financial Summary**: Subtotal, 15% VAT, and final SAR grand total.
  - **Engineering Support Banner**: Direct hotline to lighting engineers for wiring diagrams and installation help.

---

## 5. Navigation, Filters & Dropdown Menus

### 5.1 Desktop Cascading Mega-Menu Navigation (`{{DATA:SCREEN:SCREEN_96}}`)
- **Route / Context**: Navigation Dropdown State (Desktop)
- **Visual Composition**:
  - Storefront background dimmed with a dark backdrop blur.
  - Active hover underline on *"INDOOR"* category in top navbar.
  - 3-column structured mega-menu container:
    - **Column 1 (Catalogue Divisions)**: Indoor Lighting [Selected], Magnetic Tracks 48V, LED Profiles & Strips, Switches & Plates, Outdoor & Façade, Smart & DALI-2.
    - **Column 2 (Subcategories)**: Deep Anti-Glare Downlights [Active], Trimless Plaster-In Spots, Continuous Cove Profiles, Asymmetric Wall Grazers, Miniature Pinspots.
    - **Column 3 (Featured Luminaires)**: 4-card product showcase with photos, model titles, CRI ratings, and SAR pricing, plus `VIEW ALL →` link.

---

### 5.2 Mobile Cascading Navigation Drawer (`{{DATA:SCREEN:SCREEN_98}}`)
- **Route / Context**: Navigation Menu State (Mobile, 390px)
- **Visual Composition**:
  - Full-screen multi-column responsive drawer.
  - Integrated search input at top.
  - Multi-tiered column layout allowing seamless browsing between root divisions, subcategories, and featured luminaire cards on touch devices.
  - Footer shortcuts: Specifier Portal (DIALux/BIM files) and Riyadh Concierge hotline.

---

### 5.3 Account Menu Dropdown (`{{DATA:SCREEN:SCREEN_108}}`)
- **Route / Context**: User Header Dropdown State (Desktop)
- **Visual Composition**:
  - Darkened store backdrop with dropdown anchored below the profile avatar icon.
  - User header card: Monogram badge (`FA`), user name (*Eng. Fahad Al-...*), and close trigger.
  - Navigation rows: `My Profile →`, `Orders →`.
  - Divider followed by high-contrast red `SIGN OUT` action.

---

### 5.4 PLP Filter Dropdown Open State (`{{DATA:SCREEN:SCREEN_25}}`)
- **Route / Context**: Filter Menu State (Desktop)
- **Visual Composition**:
  - Category listing page with the `CCT (2700K - 4000K)` filter button in active expanded state.
  - Clean vertical dropdown panel (`rounded-none`, hairline border, white background):
    - Header with reset action.
    - Checkbox options with product count tallies: `2700K Warm Incandescent (58)`, `3000K Warm White (94)` [Checked], `3500K Neutral (32)`, `4000K Commercial (45)`, `Dim-to-Warm (16)`.
    - Action bar: `Clear` link and solid gold `APPLY (152)` button.

---

### 5.5 PLP Sort By Dropdown Open State (`{{DATA:SCREEN:SCREEN_27}}`)
- **Route / Context**: Sorting Menu State (Desktop)
- **Visual Composition**:
  - PLP toolbar with `Sort by: Relevance` trigger expanded.
  - Dropdown menu offering architectural ordering options:
    - `✓ Relevance` (Selected)
    - `Most Popular / Specifier Choice`
    - `New Arrivals`
    - `Price: Low to High`
    - `Price: High to Low`
    - `Lowest Glare (UGR < 6)`
    - `Highest CRI (CRI 98+)`

---

### 5.6 PLP All Filters Drawer (Desktop) (`{{DATA:SCREEN:SCREEN_23}}`)
- **Route / Context**: Filter Slide-over State (Desktop)
- **Visual Composition**:
  - Slide-out drawer on the right edge over dimmed product grid.
  - Header: *"All Architectural Filters (184)"* with `Reset All` and close trigger (`✕`).
  - Active filter tags strip at top.
  - Collapsible specification accordions:
    - **Category & Subcategory**: Checkbox list with counts.
    - **Unified Glare Rating (UGR)**: Card selectors (`UGR < 6`, `UGR < 10`, `UGR < 19`).
    - **Color Temperature (CCT)**: Chips (`2700K`, `3000K`, `3500K`, `4000K`, `Dim-To-Warm`, `Tunable`).
    - **Beam Angle**: Multi-select cards (`Narrow Spot`, `Medium Flood`, `Wide Diffuse`, `Wallwash`).
    - **Finish & Architectural Material**: Swatches with counts (Matte Black, Brushed Brass, Pure White, Raw Brass).
  - Sticky bottom action bar: `CLEAR ALL` and solid gold `SHOW 184 FIXTURES →`.

---

### 5.7 PLP All Filters Drawer (Mobile) (`{{DATA:SCREEN:SCREEN_21}}`)
- **Route / Context**: Filter Drawer State (Mobile, 390px)
- **Visual Composition**:
  - Full-screen mobile filter interface.
  - Active filter chips (`2700K ✕`, `3000K ✕`, `UGR < 10 ✕`) with `Clear all`.
  - Full mobile-optimized facet stack: UGR cards, CCT chips, Beam Angle cards, Finish list with color swatches, Price range dual-slider (50 to 500 SAR), and IP Rating cards (IP20, IP44, IP54, IP67).
  - Fixed bottom bar: `CLEAR ALL` and full-width `APPLY (184 ITEMS) →`.

---

## 6. Information, Support & Corporate Pages

### 6.1 Architectural Contact & Showroom Page (`{{DATA:SCREEN:SCREEN_35}}`)
- **Route / Context**: `/contact` (Desktop)
- **Visual Composition**:
  - Subtitle: `CLIENT CARE & PROJECT DESK`, Headline: *"Connect with Karizma"*.
  - **Left Column (Direct Channels)**:
    - Instant Engineering Desk banner with priority response badge and `CHAT ON WHATSAPP` trigger.
    - Toll-Free phone numbers (Riyadh & Jeddah desks).
    - Email addresses for General Inquiries and Projects/BOQs.
    - Flagship Experience Center & HQ address (Prince Sultan Road, Al Rawdah, Jeddah) with Google Maps deep link.
    - Showroom consultation hours (including prayer time notice).
  - **Right Column (Project Schedule & BOQ Form)**:
    - Inputs: Lead Architect/Client Name, Mobile/WhatsApp, Email, Project City/Region, Scope dropdown.
    - Project specifications textarea.
    - Drag-and-drop BOQ upload zone for CAD/PDF files up to 25MB.
    - Primary CTA: `SUBMIT ARCHITECTURAL INQUIRY →` with PDPL privacy protection seal.
  - **Bottom Experience Section**: *"Experience Architectural Light in Reality"* featuring dark room lab photo, interactive map module, and parking/valet notes.

---

### 6.2 Architectural FAQ & Help Center (`{{DATA:SCREEN:SCREEN_37}}`)
- **Route / Context**: `/faq` (Desktop)
- **Visual Composition**:
  - Centered search hero with search input: *"Search questions (e.g., driver placement, cutout diameter, SMSA delivery)..."*.
  - Category navigation pills: `All Questions` [Active], `Technical & Installation`, `Shipping & KSA Delivery`, `Warranty & Returns`, `Trade, B2B & Pro-Forma Quotes`.
  - **Categorized Accordion Groups**:
    - **1. Fixture Specifications & Installation**: Driver inclusion rules (Osram/Tridonic), cutout diameters, smart home compatibility (KNX, Control4, Tuya).
    - **2. Shipping & Site Logistics Across Saudi Arabia**: Dispatch timelines across Riyadh/Jeddah/Khobar, free delivery thresholds.
    - **3. Warranty, Replacements & Returns**: 5-year replacement scope, uninstalled return rules.
    - **4. Trade, B2B & Contractor Services**: Commercial project pricing workflows.
  - **Technical Concierge Card**: Contact box with WhatsApp lighting engineer hotline and engineering email.

---

### 6.3 Architectural FAQ Active Search State (`{{DATA:SCREEN:SCREEN_9}}`)
- **Route / Context**: `/faq?q=cutout+diameter` (Desktop)
- **Visual Composition**:
  - Active search bar showing typed query `"cutout diameter"`.
  - Live typeahead autocomplete dropdown showing 3 matching articles with specifier category pills (`FIXTURE SPECS`, `INSTALLATION`, `TECHNICAL`).
  - Search results indicator bar: `Search Results for: "cutout diameter"` with `Clear Search ✕` and sub-filter pills (`All Results (3)`, `Specs (2)`, `Installation (1)`).
  - Expanded technical accordion revealing exact ceiling cutout diameter tolerances (`75mm to 85mm` for trimmed downlights, `90mm` for plaster-in trimless mounting frames) with highlighted search terms.
  - Direct download chips: `Download CAD Stencil PDF (1.2 MB)` and `View Hylumen Cut-sheet`.

---

### 6.4 Universal Legal & Policy Center (`{{DATA:SCREEN:SCREEN_39}}`)
- **Route / Context**: `/policies/returns` (Desktop)
- **Visual Composition**:
  - Breadcrumbs: `Home / Legal & Compliance / Return & Warranty Policy`.
  - Compliance banner citing Saudi Ministry of Commerce (MOC) and Personal Data Protection Law (PDPL).
  - **Left Sidebar Navigation**:
    - `Return & Warranty Policy` (Active)
    - `Privacy & Data Protection (PDPL)`
    - `Terms of Service & Commercial Sale`
    - `Shipping & Site Logistics`
    - `Contractor Trade & B2B Specifier Terms`
  - **Main Legal Specification Document (`KZ-LGL-2026-V4`)**:
    - Effective date, SASO governance notice, and bilingual EN/AR certification.
    - **1. 14-Day Consumer Return Right**: Unopened, pristine packaging requirements and seal tamper rules.
    - **2. Non-Returnable Custom & Installed Hardware**: Energized fixtures, cut LED profiles, and custom brass plates.
    - **3. 5-Year Comprehensive Architectural Warranty**: 3-step claim workflow (Submit Behavior, Remote Diagnostic within 4 hours, Priority Dispatch).
    - **4. ZATCA-Compliant Electronic Credit Notes & Refunds**: 5-7 business day refund timeline with QR-coded Fatoora note.
    - **5. Escalation & Architectural Concierge**: Legal desk contact and WhatsApp hotline.
    - Bottom CTAs: `DOWNLOAD FULL POLICY PDF (ZATCA & MOC VERIFIED)` and solid gold `SUBMIT WARRANTY CLAIM →`.

---

### 6.5 Client & Trade Authentication Portal (`{{DATA:SCREEN:SCREEN_31}}`)
- **Route / Context**: `/login` (Desktop)
- **Visual Composition**:
  - Split 50/50 authentication layout.
  - **Left Stage**: High-resolution architectural photography (`{{DATA:IMAGE:IMAGE_119}}`) overlaid with brand statement (*"Precision Light for Distinctive Spaces. Access saved project specifications, track white-glove site dispatches, and manage ZATCA tax invoices."*).
  - **Right Form Stage**:
    - Top bar: Karizma logo, `← Return to Store`, and Arabic language toggle.
    - Title: *"Welcome to Karizma"* with dual tab selector (`Sign In` [Active] / `Create Account`).
    - Saudi Mobile Number input with `+966 SA` prefix and WhatsApp OTP verification toggle.
    - Solid gold CTA: `SEND VERIFICATION CODE →`.
    - Divider: *"OR CONTINUE WITH EMAIL / CREDENTIALS"*.
    - Work/Personal Email input, Password input with reveal eye, and `Remember this device` checkbox.
    - Solid black CTA: `SIGN IN WITH PASSWORD`.
    - Social SSO row: High-contrast buttons for `Apple` and `Google`.

---

### 6.6 Architectural 404 Error & Recovery Page (`{{DATA:SCREEN:SCREEN_33}}`)
- **Route / Context**: `/404` (Desktop)
- **Visual Composition**:
  - Centered recovery layout.
  - Large Champagne Gold Playfair numeral: `404`.
  - Subtitle: `PAGE OR FIXTURE NOT FOUND`.
  - Headline: *"This Space is Currently Unlit."*
  - Contextual copy explaining that the specified luminaire, cut-sheet, or page may have been repositioned or retired.
  - In-page search bar with quick query tags (Anti-Glare Downlights, 48V Magnetic Tracks, Linear COB Profiles, Luxury Switches & Dimmers).
  - Dual recovery CTAs: Solid gold `RETURN TO MASTER CATALOGUE →` and outline `CONTACT PROJECT CONCIERGE`.
  - Dedicated specifier callout: *"Looking for legacy cut-sheets or photometrics? Our engineering desk can assist you directly on WhatsApp"* with direct chat button.

---

## 7. Global Reusable Design Tokens & UI Atoms

| Design Dimension | Specification Token | Implementation Rule |
| :--- | :--- | :--- |
| **Geometry** | `rounded-none` (0px radius) | Enforced on every container, card, button, tag, and modal. |
| **Borders** | `border border-[#e5e0dc]` / `border-[#f0ebe7]` | Crisp 1px hairline framing dividing elements cleanly. |
| **Surface Elevations** | Flat architectural planes | Shadows replaced with high-contrast hairline borders and subtle hover borders (`hover:border-[#c5a880]`). |
| **Primary Typography** | `font-serif` (*Playfair Display*) | Used for brand headlines, department titles, and major pricing. |
| **Secondary Typography** | `font-sans` (Clean Geometric Sans) | Used for body copy, optical specifications, metadata, and form labels. |
| **Monospace Accents** | Monospaced optical tags | Formatted uppercase with tracking for technical attributes (`CRI 98+`, `UGR < 10`, `3000K`, `48V DC`, `IP67`). |
| **Primary Action (CTA)** | `#c5a880` Champagne Gold | High-priority conversion actions (`Proceed to Checkout`, `Add to Cart`, `Apply Filters`). |
| **Secondary Action** | `#121110` Obsidian Black | High-contrast actions (`Sign In`, `Search`, `Sign Out`, `Send Invite`). |
| **Tertiary Action** | Outline / Ghost | `#ffffff` background with `#e5e0dc` border and `#121110` text for cancel and secondary navigation. |
| **Localization & Rails** | KSA SASO / ZATCA / SPL | Standard Saudi National Address inputs, Fatoora QR code notices, and official payment badge strips. |
