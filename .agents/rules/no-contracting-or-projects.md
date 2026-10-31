# Absolute Prohibition of Contracting & "Project" Terminology

> [!CAUTION]
> **STRICT INVARIANT: THIS IS AN E-COMMERCE STORE, NOT A CONTRACTING FIRM.**  
> Under NO circumstances should any agent, developer, or spec file refer to this business as a contracting company, nor use the word "project" in UI text, code symbols, routes, or database schemas.

---

## 1. Context: What This Business Is (And What It Is NOT)
* **What Karizma Middle East IS**: A direct-to-consumer and business-to-business **e-commerce retail store** selling finished lighting products (recessed downlights, magnetic tracks, spotlights, linear profiles, switches, bulbs), exactly like **Abyat** and **Dayzer**.
* **What Karizma Middle East IS NOT**: A construction contractor, MEP contracting firm, engineering consultancy, or project estimation desk. We do NOT bid on tenders, do NOT execute contracting jobs, and do NOT manage building projects.

Stitch AI mockups occasionally hallucinated contracting buzzwords (*"Submit Project Schedule"*, *"AutoCAD Floor Plan"*, *"Bill of Quantities (BOQ)"*, *"Project Cart"*). **All of these are strictly prohibited.**

---

## 2. Forbidden Contracting Jargon & Mandatory Retail Replacements

| Forbidden Term | Where It Must NEVER Appear | Mandatory E-Commerce Store Replacement |
| :--- | :--- | :--- |
| **Project Cart** (سلة المشروع) | Buttons, modals, drawers, store actions | **Cart** or **Shopping Bag** (سلة المشتريات / السلة) |
| **Project Schedule / Fixture Schedule** (جدول المشروع) | Wishlist views, sharing modals, buttons | **Wishlist** or **Saved Items** (قائمة الرغبات / المنتجات المحفوظة) |
| **Project Desk / Estimator Desk** (مكتب المشاريع) | Navigation links, admin views, headers | **Customer Care** or **Inquiries Desk** (خدمة العملاء / استفسارات العملاء) |
| **BOQ / Bill of Quantities** (جدول الكميات) | Contact forms, file upload zones, admin CRM | **Customer Inquiry** or **Attached List/Image** (رسالة العميل / ملف أو قائمة مرفقة) |
| **Contracting / Contractor Drawings** (مقاولات / مخططات مقاول) | Marketing copy, contact forms, file inputs | **Product Inquiry / Order Inquiry** (استفسار عن المنتجات / استفسار عن الطلبات) |
| **Lead Architect / Project Manager** | Form input labels, database fields | **Full Name / Customer Name** (الاسم الكامل / اسم العميل) |
| **Project Type (Residential/Commercial Project)** | Dropdown selectors, inquiry forms | **General Inquiry / Product Question** (استفسار عام / سؤال عن منتج) |

---

## 3. Implementation Rules for Autonomous Agents

1. **Cart & Wishlist Code**:
   * Pinia stores: `useCartStore`, `useWishlistStore`. NEVER `useProjectCartStore`.
   * Button labels: `"Add to Cart"`, `"Save to Wishlist"`. NEVER `"Add to Project Cart"`.
   * Wishlist sharing: `"Share Wishlist"`. NEVER `"Share Project Schedule"`.
2. **Contact & Inquiries Code**:
   * Route: `/contact`. Page title: `"Contact Us"` (`"تواصل معنا"`).
   * Backend collection: `inquiries`. Controller: `inquiryController.js`. NEVER `boqController.js` or `projectController.js`.
   * File upload on `/contact`: Accepts standard customer attachments (e.g. photos of a ceiling, product lists, or PDFs) labeled simply as *"Attach File / Photo (Optional)"*, NEVER *"Upload AutoCAD BOQ Drawing"*.
3. **Admin Management Code**:
   * Admin route: `/admin/inquiries` labeled as `"Customer Inquiries"` (`"استفسارات العملاء"`).
   * Never label any admin tab as `"Project Desk"` or `"Contractor CRM"`.
