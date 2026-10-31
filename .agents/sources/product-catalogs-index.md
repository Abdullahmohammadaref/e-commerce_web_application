# Supplier Product Catalogs & Corporate Documents Index
**Directory Location:** `.agents/sources/documents sent by father/`

This document indexes all 41 supplier catalogs, pricing spreadsheets, engineering cut-sheets, and official commercial records provided by the company for **Karizma Middle East**.

---

## 1. Official Corporate & Legal Certificates (KSA)

| Document Filename | Language / Type | Business Value & Key Invariants |
| :--- | :--- | :--- |
| **`شهادة اشتراك المنشأة - شركة كارزما ميدل إيست.pdf`** | Arabic / PDF | Official Commercial Registration & Chamber of Commerce certificate for **شركة كارزما ميدل إيست** (Karizma Middle East Co.). Establishes corporate name, CR number, and licensed activities. |
| **`طباعة اثبات عنوان وطني.pdf`** | Arabic / PDF | Official Saudi National Address (SPL) certificate. Provides company headquarters building, district, postal code, and short address in Jeddah. |
| **`شركة البيت السليم التجارية Eng.pdf`** | English / PDF | Commercial corporate partner / distributor certification. |
| **`FAHAD公司详细信息.pdf`** | Chinese/English | Factory manufacturing partner background and technical facility specifications. |

---

## 2. Core Lighting Supplier Catalogs & Pricing

### 2.1 Hylumen Architectural Lighting (Primary Manufacturer)
* **`HYLUMEN CATALOG.pdf`** ($4.01\text{ MB}$): Core product catalog for anti-glare downlights, recessed spotlights, and trimless architectural plaster-in luminaires. Contains cut-sheet diagrams, beam angles ($15^\circ, 24^\circ, 36^\circ$), and CCT options.
* **`HYLUMEN Item price list.xls`** ($22.24\text{ MB}$): Complete master item pricing spreadsheet in SAR/USD with model SKUs, wholesale rates, and packaging specifications.
* **`HYLUMEN Magnetic Lamp Quotation.pdf`** & **`HYLUMEN magnetic pre order.pdf`**: 48V magnetic track lighting fixtures, linear diffusers, corner joints, and power feed accessories.
* **`HYLUMEN SWITCH & SOCKET CATALOG.pdf`** ($31.02\text{ MB}$): Architectural switches, brass rotary dimmers, smart Tuya/Zigbee wall plates, and hotel bedside panels.

### 2.2 FSL Lighting (Commercial & Bulk Luminaires)
* **`FSL NEW PRODUCT CATALOG (SAUDI) 2024.pdf`** ($32.92\text{ MB}$): 2024 catalog tailored specifically to the Saudi market (SASO standards, 220–240V AC, IP65/IP67 rated commercial and outdoor luminaires).
* **`FSL PDF 2023.pdf`** ($30.44\text{ MB}$): Comprehensive commercial LED panels, tri-proof lights, high-bays, and downlights.

### 2.3 Ideal Power (Electrical Distribution & Lighting Hardware)
* **`IDEAL POWER_ اسعار البضاعة.xlsx`** ($1.64\text{ MB}$): Master inventory and price list for electrical components, LED drivers, power supplies, and distribution boxes.

### 2.4 YouCandle (Decorative & Luxury Lighting)
* **`كاتلوج الإنارة الديكورية 24-25 - يوكاندل.pdf`** ($49.47\text{ MB}$): Decorative chandeliers, modern linear pendants, artistic wall sconces, and ambient residential lighting collection for 2024–2025.

### 2.5 Technical Spot Light Frames (TM & PHL Series Data Sheets)
Engineering cut-sheets with exact ceiling cutout dimensions, spring clips, and heat-sink depths:
* `TM DATA SHEET SPOT LIGHT FRAME TM-SF03-(1,2,3).pdf`: Cutout $\varnothing 75\text{mm}$, round anti-glare deep baffle.
* `TM DATA SHEET SPOT LIGHT FRAME TM-SF04-(10,14).pdf`: Dual and triple linear multi-spot trimless frames.
* `TM DATA SHEET SPOT LIGHT FRAME TM-SF07-(1,2,3).pdf`: Plaster-in trimless architectural spotlights.
* `TM DATA SHEET SPOT LIGHT FRAME TM-SSF05-(1,2,3).pdf`: Surface-mounted architectural cylinders.

---

## 3. Catalog Data Ingestion Workflow for Coding Agents

When building database seeders or listing products:
1. Reference `HYLUMEN Item price list.xls` and `IDEAL POWER_ اسعار البضاعة.xlsx` for realistic SKUs, prices, and optical specs.
2. Ensure both Arabic and English names are populated (e.g. *Downlight Hylumen Anti-Glare 10W* $\leftrightarrow$ *سبوت لايت مانع للتوهج هايلومن 10 واط*).
3. Associate ceiling cutout diameter ($\varnothing 75\text{mm}$ / $\varnothing 90\text{mm}$) and minimum recessed depth from the TM data sheets.
