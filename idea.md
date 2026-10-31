# Product Definition: Karizma Middle East (كارايزما الشرق الأوسط)
Specialized Lighting Retail & Project Commerce for the Kingdom of Saudi Arabia

---

## 1. Executive Summary & Brand Positioning

**Karizma Middle East** is a specialized lighting retail and e-commerce platform serving customers across the Kingdom of Saudi Arabia (KSA).

### The Abyat Model for Lighting:
* **Accessible, Dependable Quality**: Similar to how **Abyat** revolutionized home improvement, Karizma provides high-quality, modern, durable lighting products at fair, competitive prices.
* **Not Cheap, Not Unattainable**: It is not cheap, disposable lighting with flimsy build quality, but it is also **not absurd luxury like Rolex**. Anyone—from an apartment owner upgrading a living room to a family renovating their house or a contractor outfitting an office—can walk in, browse, and buy with confidence.
* **Open to Everyone**: The store and website are 100% open to the public with transparent, competitive pricing in Saudi Riyals (SAR), backed by expert advice and solid product specifications.

---

## 2. Target User Personas

### 2.1 The Everyday Homeowner & Apartment Renovator (General Public)
* **Profile**: Any customer looking to buy clean, modern, reliable lighting for their home, apartment, or renovation.
* **Key Needs**:
  - Clear browsing by room/space (Living Room, Kitchen, Bedroom, Outdoor, Office) and fixture type (Downlights, Spotlights, Tracks, Pendants, Wall Lights).
  - Straightforward product details without overwhelming jargon (e.g., Warm White 3000K vs. Neutral White 4000K, simple cutout dimensions).
  - Honest, transparent pricing in SAR inclusive of 15% ZATCA VAT.
  - Familiar Saudi payment options (Mada, Apple Pay, credit cards, Tabby installments).
  - Fast, reliable delivery across all Saudi cities (Riyadh, Jeddah, Dammam, Mecca, Medina, Khobar, etc.) with courier tracking.
  - **Guest Checkout**: Ability to buy quickly without being forced to create an account first.

### 2.2 Electricians, Installers & Small Contractors
* **Profile**: Technicians and electrical contractors purchasing reliable fixtures and components for client jobs.
* **Key Needs**:
  - Dependable specifications: driver compatibility, voltage, wattages, hole cutout sizes, and heat-sink quality.
  - Quick multi-unit ordering and cart adjustments.
  - Transparent stock availability in Saudi warehouses.
  - Downloadable spec sheets and fast digital tax invoices for customer billing.

### 2.3 Interior Designers & Project Specifiers
* **Profile**: Professionals selecting fixtures to match specific interior aesthetics and project layouts.
* **Key Needs**:
  - Optical details: Color rendering (CRI 90+), beam angle options (15°, 24°, 36°), anti-glare ratings, and finish options (Matte Black, Pure White, Champagne Gold).
  - Project Wishlists that can be named, saved, and shared directly via WhatsApp with clients.
  - Clear technical cut-sheets and dimension diagrams.

### 2.4 Store Administrator & Inventory Manager
* **Profile**: Karizma staff managing products, prices, stock levels, and order fulfillment.
* **Key Needs**:
  - Intuitive bilingual catalog management (Arabic & English product titles, specs, and descriptions).
  - Fast stock updates across warehouses.
  - Clean order fulfillment dashboard (status updates, customer contact, invoice generation).

---

## 3. Core User Journeys

### Journey 1: Customer Discovery $\rightarrow$ Selection $\rightarrow$ Guest Checkout
1. Customer visits the store, navigates via category cards or search (e.g., *Recessed Downlights* or *Magnetic Track Rails*).
2. Uses simple filters to find the right look: finish (Matte Black / White), color temperature (Warm White 3000K), and size.
3. On the Product Detail Page (PDP), selects quantity and adds items to the cart or quick-cart sidebar.
4. Proceeds to checkout:
   - Enters delivery info via Saudi National Address (SPL short code or standard city/district/street).
   - Chooses guest checkout or logs in.
   - Selects express courier delivery.
   - Pays seamlessly with Mada or Apple Pay.
5. Receives instant SMS/Email order confirmation with tax invoice and courier tracking link.

### Journey 2: Designer / Contractor $\rightarrow$ Project Wishlist $\rightarrow$ Purchase
1. Designer browses products for a client’s renovation project.
2. Adds recommended downlights and track lights to a dedicated Wishlist.
3. Shares the Wishlist via a public link or WhatsApp with the client for approval.
4. Client or designer moves approved items straight to cart and completes payment.

### Journey 3: Store Operations $\rightarrow$ Product Listing & Order Fulfillment
1. Admin logs into the portal, opens `/admin/products/new`.
2. Adds bilingual names, descriptions, images, competitive retail prices, and optical specs.
3. Sets available inventory and publishes the product live to the storefront.
4. When orders arrive, updates processing status and dispatches with courier shipping labels.

---

## 4. Non-Negotiable Saudi Market & Operational Invariants

1. **Bilingual Standard (Arabic Default, English Secondary)**:
   * Public storefront defaults to Arabic with complete RTL layout and natural Saudi phrasing.
   * Seamless one-click switch to English (LTR).
   * Static UI keys in English code; dynamic product data stored in both Arabic and English (`{ ar: string, en: string }`).
2. **Saudi ZATCA Tax Compliance**:
   * All prices displayed in Saudi Riyals (`SAR` / `ر.س`) inclusive of 15% VAT.
   * Itemized breakdown: Subtotal, 15% VAT, and Grand Total at checkout and on receipts.
3. **Saudi Logistics & Address Standard (SPL)**:
   * Checkout supports Saudi National Address short codes (`RRRD2929`) along with standard city and district fields.
4. **Local Payment Rails**:
   * Primary checkout through Saudi-preferred rails: Mada, Apple Pay, and Credit Cards via Moyasar.
5. **Guest Checkout Priority**:
   * Any customer can complete a purchase without creating an account. Post-purchase account registration remains strictly optional.

---

## 5. Definition of Success (Done)
* Any customer can find a lighting fixture, choose options, and checkout with Mada/Apple Pay in under 90 seconds.
* The store represents an approachable, dependable lighting brand—modern, high quality, and fairly priced for all Saudi households and businesses.
* The system is type-safe, cleanly tested on an isolated database, and matches the sleek 90-degree geometric design standard.
