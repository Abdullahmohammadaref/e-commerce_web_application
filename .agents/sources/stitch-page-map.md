# Master Stitch Page Map: Karizma Middle East
**Project ID:** `1201523161346522042` · **Single Source of Truth for Storefront & Admin Screens**

---

## 1. Storefront & Product Discovery

| # | Stitch Canvas Name | Source Screen ID | Target Route | Target Vue Component | Responsiveness & Notes |
|---|--------------------|------------------|--------------|----------------------|------------------------|
| 1 | **`home_page`** ★ | `b2e2ce56d1e34aa19ae50fd24b10348a` | `/` | `views/HomeView.vue` | Master Homepage with hero lighting showcase, monochrome brand partner strip, category carousel, and accordion footer. |
| 2 | **`cataluge_page`** ★ | `471ee07992da487e8a2060f3e3c81c55` | `/catalogue` | `views/CatalogueView.vue` | Master department catalog. (Shares template with items 3–8 below). |
| 3 | **`all_products_page`** | `16501361935887575517` | `/products` | `views/CatalogueView.vue` | All Products grid view. |
| 4 | **`category_products_page`** | `8625922790973552438` | `/categories/:categorySlug/:subCategorySlug` | `views/CatalogueView.vue` | Sub-category product listing (e.g., Magnetic Tracks 48V). |
| 5 | **`catalouge_categories_page`** | `7186378831783804264` | `/categories/:categorySlug` | `views/CatalogueView.vue` | Root category listing (e.g., Indoor Lighting). |
| 6 | **`all_categories_page`** | `3340991916094298347` | `/categories` | `views/CategoriesHubView.vue` | Grid of departmental category tiles. |
| 7 | **`all_brands_page`** | `4548522454216232981` | `/brands` | `views/BrandsHubView.vue` | Grid of certified manufacturer partner brands. |
| 8 | **`specific_brand_page`** | `9069719241008172958` | `/brands/:brandSlug` | `views/CatalogueView.vue` | Brand-specific collection (e.g., *Hylumen*). |
| 9 | **`dedicated_porduct_page`** ★ | `592c7ae4a26943619c7967b8b4096225` | `/products/:productSlug` | `views/ProductView.vue` | Architectural PDP: CCT chips, beam angle, finishes, cutout diameter ($\varnothing 75\text{mm}$), bundled accessories, cut-sheet downloads. |
| 10 | **`search_match_found_page`** ★ | `c33168e2e8d94a978461d85d396320fe` | `/search?q=...` | `views/SearchView.vue` | Active search results with facet pills and removable query chips. |
| 11 | **`no_search_match_found_page`** ★ | `2f0ef318a76048f8b82010a9d74550fa` | `/search` | `views/SearchView.vue` | Zero-results state with suggested query tags and recovery category cards (`v-if="!results.length"`). |

---

## 2. Cart, Wishlist & Checkout Funnel

| # | Stitch Canvas Name | Source Screen ID | Target Route | Target Vue Component | Responsiveness & Notes |
|---|--------------------|------------------|--------------|----------------------|------------------------|
| 12 | **`shopping_cart_page`** ★ | `bfa765b4f972447b9fffcd6cf3bcd21a` | `/cart` | `views/CartView.vue` | 2-column layout with items, line subtotals, 15% ZATCA VAT calculation, Tabby preview, and checkout CTA. |
| 13 | **`Empty Shopping Cart Page`** ★ | `7076917d8939447a806ee807e020277d` | `/cart` | `views/CartView.vue` | Empty cart state (`v-if="cart.isEmpty"`). |
| 14 | **`checkout_page`** ★ | `62a8bd7c96854612b4a40acf55cee965` | `/checkout` | `views/CheckoutView.vue` | Enclosed 3-step checkout: 1) Saudi National Address (SPL short code `RRRD2929`), 2) Shipping, 3) Moyasar (Mada/Apple Pay). |
| 15 | **`sucess_order_page`** | `a40f0e45e2424c9b8252b8cfef723674` | `/checkout/success` | `views/OrderSuccessView.vue` | Order `#KZ-94821`, ZATCA Fatoora QR code notice, SMSA tracking link, and tax invoice download. |
| 16 | **`Payment Unsuccessful / Order Recovery Page`** ★ | `19a7a57af878485fb1391e2757a93d53` | `/checkout/failed` | `views/OrderFailedView.vue` | Clear decline reason, retry trigger, and alternative payment selector. |
| 17 | **`wichlist_page`** ★ | `10b06c0339d74475a048a7c2be5da01c` | `/wishlist` | `views/WishlistView.vue` | Project fixture schedule with share trigger and locked SAR pricing. |
| 18 | **`Empty Wishlist Page`** ★ | `684d691920be4038805c78f0e7dbee43` | `/wishlist` | `views/WishlistView.vue` | Empty wishlist state (`v-if="wishlist.isEmpty"`). |

---

## 3. Customer Account & Order Tracking

| # | Stitch Canvas Name | Source Screen ID | Target Route | Target Vue Component | Responsiveness & Notes |
|---|--------------------|------------------|--------------|----------------------|------------------------|
| 19 | **`Login_or_register_page`** ★ | `cd9ea5a775c64d8bb219fe6a34f6c5fe` | `/login` / `/register` | `views/AuthView.vue` | Split 50/50 authentication: Saudi mobile `+966` with WhatsApp OTP, email/password, Apple/Google SSO. |
| 20 | **`account_page`** ★ | `8fe3441b4fb442f8a40450d5604f02cb` | `/account/profile` | `views/AccountProfileView.vue` | Desktop profile settings: Personal info, SPL addresses, password setup. |
| 21 | **`Karizma Middle East - Account Settings (Mobile)`** ★ | `cf5988f30fa5442099217f9b37d09408` | `/account/profile` | `views/AccountProfileView.vue` | Smartphone viewport ($390\text{px}$) with horizontal swipeable tabs and bottom navigation bar. |
| 22 | **`orders_page`** ★ | `9dadb15fd08a4c78ab4c8a475fe2361e` | `/account/orders` | `views/OrdersView.vue` | Orders list with status tabs (`All`, `In Transit`, `Processing`, `Delivered`). |
| 23 | **`Empty Orders Page`** ★ | `d5d8c573dedd4dfe98dfdd0b05abb5cf` | `/account/orders` | `views/OrdersView.vue` | Empty state when user has no order history. |
| 24 | **`specifit_order_page`** / **`Order Details & Live Tracking`** ★ | `7d627e52f70b4beda4cbbcae227464ff` | `/account/orders/:orderId` | `views/OrderDetailView.vue` | 5-step fulfillment stepper (Confirmed $\rightarrow$ Picked $\rightarrow$ Shipped $\rightarrow$ Out $\rightarrow$ Delivered), SMSA deep link, and invoice download. |
| 25 | **`Return & Warranty Claim Page`** ★ | `acdbc0d16874459fb7a6519bc5f9a1f9` | `/account/orders/:orderId/return` | `views/ReturnWarrantyView.vue` | 14-day Saudi Ministry of Commerce (MOC) return and 5-year technical warranty diagnostic submission. |

---

## 4. Support, Corporate & Legal

| # | Stitch Canvas Name | Source Screen ID | Target Route | Target Vue Component | Responsiveness & Notes |
|---|--------------------|------------------|--------------|----------------------|------------------------|
| 26 | **`contact_us_page`** ★ | `cf9ee43d3db5412d918d1f94b7c5d48b` | `/contact` | `views/ContactView.vue` | Jeddah Flagship Showroom hours (with prayer time notice), Google Maps, WhatsApp desk, and **drag-and-drop BOQ CAD/PDF upload zone (up to 25MB)**. |
| 27 | **`faq_page`** ★ | `80f1bc5eea394c7a8887b2e987f73822` | `/faq` | `views/FaqView.vue` | Help center with category pills and accordions (Drivers, KSA shipping, Warranty, B2B trade). |
| 28 | **`llegal_pages`** ★ | `02fcb5b3cb234e7ba44becefc1aa6b3c` | `/policies/:policySlug` | `views/LegalPolicyView.vue` | Universal legal center (MOC 14-day return right, SASO compliance, PDPL data protection, ZATCA credit notes). |
| 29 | **`404_page`** ★ | `778ea4b6667f47c8bec3c4c79696f27b` | `/404` | `views/404View.vue` | *"This Space is Currently Unlit"* with quick search tags and WhatsApp concierge hotline. |

---

## 5. Global Interactive States, Drawers & Modals

| # | Stitch Canvas Name | Source Screen ID | Target Component | Description |
|---|--------------------|------------------|------------------|-------------|
| 30 | **`quci_shopping_cart_view_missing_state`** ★ | `cf5b67b35ab448c281cb02ff359454a1` | `components/cart/CartDrawer.vue` | Slide-over Mini-Cart Drawer on the right edge with blur scrim. |
| 31 | **`quick_witchlist_view_missing_state`** ★ | `d50d6d111d2a4b3ea6d471b142a92050` | `components/wishlist/WishlistDrawer.vue` | Slide-over Wishlist Drawer. |
| 32 | **`browsing_bar_missing_state`** ★ | `0f509ccc839d47a28c4f63c46e058861` | `components/nav/MegaMenu.vue` | Desktop 3-column cascading mega-menu (Divisions $\rightarrow$ Subcategories $\rightarrow$ Featured cards). |
| 33 | **`responsive_browsing_sidebsar_with burger_for_phone_missing_state`** ★ | `4471fcd41aa24a7bb4167d9a8fa82e36` | `components/nav/MobileNavDrawer.vue` | Mobile touch navigation drawer with multi-tier hierarchy. |
| 34 | **`live_searching_missing_state`** ★ | `ea90ef48433143249d1fb321d55ae7f6` | `components/search/SearchModal.vue` | Centered search modal with live category and product preview cards. |
| 35 | **`all_filters_missing_state`** ★ | `c24153672fdf451a9be137e633a906c6` | `components/catalog/FiltersDrawer.vue` | Desktop slide-over filter drawer with UGR, CCT, beam angles, and finishes. |
| 36 | **`all_filterss_missing_content_responsive_phone`** ★ | `12b82e44910b48e9af32e55985d5c21d` | `components/catalog/MobileFiltersModal.vue` | Mobile full-screen filter panel with price range slider and IP rating cards. |
| 37 | **`filter_dropdown_missing_state`** ★ | `9a3f2bd1b9ff45628d34e7763bc030ef` | `components/catalog/FilterDropdown.vue` | Individual filter dropdown open state (e.g. CCT chips selector). |
| 38 | **`sorting_droptdown_missing_state`** ★ | `513b5a1037004537989b50db0dac4e0c` | `components/catalog/SortDropdown.vue` | Sort dropdown (Relevance, Lowest Glare, Highest CRI, Price). |
| 39 | **`my_profile_dropdowns_missing_state`** ★ | `cecd9b1377b048d284ad8615f61dd591` | `components/nav/UserDropdown.vue` | User header menu dropdown anchored beneath profile avatar. |
| 40 | **`sdd_or_edit_adddress_missing_state`** ★ | `6e07bc0e866d4ba8b7d09aec666e6d5a` | `components/account/AddressModal.vue` | Address modal with live Saudi National Address (SPL) validation pill. |
| 41 | **`account password missing state`** ★ | `3952015f007a44ea964bc20cd92b87fb` | `components/account/PasswordSetupModal.vue` | Password definition modal with 4-tier visual strength meter. |
| 42 | **`Share Wishlist Modal State`** ★ | `5f248cc60a784b2dad92374defb6547d` | `components/wishlist/ShareWishlistModal.vue` | Wishlist share dialog with direct URL, WhatsApp trigger, and BOQ download. |
| 43 | **`faq_live_autosearch_complete_missing_state`** ★ | `c2f8905b504f410b9e0180a7ddff4ed0` | `views/FaqView.vue` | FAQ search active state with matching articles and cutout tolerances. |
| 44 | **`added_to_cart_missing_state`** ★ | `e73d1eeeac3649728cc3e71b6677ad76` | `components/ui/ToastNotification.vue` | Added to Cart toast alert. |
| 45 | **`added_to_wichlist_missing_state`** ★ | `10e25a9379944f3ab354b21b92b00c7d` | `components/ui/ToastNotification.vue` | Added to Wishlist toast alert. |

---

## 6. Administrative Management Console (`/admin`)

| # | Screen Context | Source Screen ID | Target Route | Target Vue Component | Role & Scope |
|---|----------------|------------------|--------------|----------------------|--------------|
| 46 | **Admin Portal Login** ★ | `ba6caa0856574da582db03f91b0b3962` | `/admin/login` | `views/admin/AdminLoginView.vue` | Dedicated administrative authentication. |
| 47 | **Master Admin Dashboard** ★ | `6fdc0c2a6ad849e99739b6ce1e695e34` | `/admin` | `views/admin/AdminDashboardView.vue` | Key metrics: Gross sales (SAR), order velocity, KSA region distribution, low-stock warnings. |
| 48 | **Products & Inventory Table** ★ | `16619a7cd9ba4ab281c393c4909821d6` | `/admin/products` | `views/admin/AdminProductsView.vue` | Product matrix across Riyadh & Jeddah hubs with quick price/stock edit. |
| 49 | **Product Specification Editor** ★ | `03163e06e9f74a448500ff2b21ad23ee` | `/admin/products/new` | `views/admin/AdminProductEditView.vue` | Mandatory bilingual AR/EN inputs, optical specs (CRI/UGR/CCT), IES/CAD file uploads. |
| 50 | **Taxonomy & Brands Hub** ★ | `6f76b25fc7d244c084e332049f77628b` | `/admin/categories` | `views/admin/AdminCategoriesView.vue` | Hierarchical department tree and manufacturer partner brand management. |
| 51 | **Orders & Logistics Hub** ★ | `4e50f5d2af084cc4bb1aa36bda569d51` | `/admin/orders` | `views/admin/AdminOrdersView.vue` | Real-time order pipeline and Mada/Apple Pay verification status. |
| 52 | **Order Fulfillment Detail** ★ | `162e814060ce4730a7e517fe3796b09e` | `/admin/orders/:orderId` | `views/admin/AdminOrderDetailView.vue` | Split dispatch, SMSA air waybill generation, and ZATCA tax invoice issuance. |
| 53 | **Customer Directory & CRM** ★ | `376b17f207bb4189bdf9c93d4cb35a89` | `/admin/users` | `views/admin/AdminUsersView.vue` | Directory of trade architects, MEP contractors, and private villa clients. |
| 54 | **Customer Inquiries & Project Desk** ★ | `6a6fd050a9d4472ca715bde3201facff` | `/admin/inquiries` | `views/admin/AdminInquiriesView.vue` | Review submitted project schedules and download attached CAD/PDF BOQ files. |
| 55 | **Promotions & Coupon Hub** ★ | `93c8040f9d7f47bb851ab267c328a5dc` | `/admin/promotions` | `views/admin/AdminPromotionsView.vue` | Voucher codes, trade contractor percentage discounts, and minimum order rules. |
| 56 | **Returns & Warranty Portal** ★ | `ef94a530d2e74f759b22b5fc30f96956` | `/admin/returns` | `views/admin/AdminReturnsView.vue` | Inspect returned merchandise, approve warranty replacements, and issue credit notes. |
| 57 | **Store Configuration & Integrations** ★ | `1f1d3558d1f2489b94effd9d3ea874bd` | `/admin/settings` | `views/admin/AdminSettingsView.vue` | Moyasar credentials, 15% VAT toggle, and ERPNext integration hooks. |
| 58 | **Administrative Staff & Permissions** ★ | `ee8293fde30a40fb8dd9c57b4a50cf12` | `/admin/settings/team` | `views/admin/AdminTeamView.vue` | Role permissions (Super Admin, Lighting Engineer, Dispatch Operator). |
| 59 | **Storefront Visual Customizer** ★ | `3bb6674fe9d94f43bb1565f072d86824` | `/admin/settings/storefront` | `views/admin/AdminStorefrontCmsView.vue` | Banner management, hero lighting features, and promotional strips. |
