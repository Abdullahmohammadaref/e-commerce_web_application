# Karizma Middle East — E-Commerce Store

Bilingual (Arabic RTL / English LTR) e-commerce web application for retail lighting fixtures in Saudi Arabia, built with Vue 3, Node.js/Express, TypeScript, and MongoDB.

## Features

- **Storefront & Catalog**: Dynamic homepage banners and categories (stored in MongoDB), faceted product discovery, search, bilingual (`ar` / `en`) product data, and SEO routes.
- **Product Detail, Cart & Wishlist**: Variant/fixture selection, persistent cart and wishlist, and guest browsing.
- **Guest & Account Checkout**: Full checkout without requiring an account, Saudi National Address (SPL) lookup with interactive Leaflet/OpenStreetMap pin picker, and store pickup option.
- **Payments (Adapter Pattern)**: Moyasar integration (Mada, Visa/Mastercard, Apple Pay, STC Pay), pay-at-store (`pay_at_store`), and deterministic mock adapter for offline development/testing.
- **Shipping & Fulfillment (Adapter Pattern)**: Rule-based KSA shipping rates, OTO REST v2 carrier aggregator with cached refresh tokens and tracking, manual carrier fallback, and ZATCA QR invoices.
- **Customer Portal & Support**: Saved address book, order history, returns & warranty intake, FAQ, contact, and legal pages.
- **Admin Console & Roles**: Role-based access control (`customer`, `employee`, `manager`), storefront settings management, order fulfillment, coupons, returns processing, team management, and ERPNext sync hooks.

## Tech Stack

- **Frontend**: Vue 3 (`<script setup>`), Vite 7, Pinia, Vue Router 4, TypeScript, Leaflet, QRCode, native scoped CSS with CSS variables (zero Tailwind, strict 90° edges / `border-radius: 0px`).
- **Backend**: Node.js, Express 4 (ES Modules), Mongoose 8, TypeScript (gradual migration under `backend/src/`), Multer, Sharp, Nodemailer, JWT, bcrypt.
- **Database**: MongoDB (Atlas in development or self-hosted via `.env`).
- **Testing**: Vitest, Supertest, and `mongodb-memory-server` (isolated in-memory DB — tests never touch dev or Atlas databases).

## Prerequisites

- **Node.js**: `^20.19.0` or `>=22.12.0`
- **MongoDB**: Atlas cluster or local MongoDB instance

## Repository Structure

```text
├── backend/
│   ├── src/                # TypeScript backend modules (controllers, models, routes, services, middlewares, types)
│   ├── scripts/            # Database seeding scripts (seedDevData.js)
│   ├── tests/              # Isolated Vitest + mongodb-memory-server test suites
│   └── .env.example        # Environment variable template
├── frontend/
│   └── src/                # Vue 3 + Pinia + Vue Router frontend
├── docs/operations/        # Operational runbooks (Moyasar, OTO, SPL, ERPNext, env vars, returns)
├── specs/                  # Phase specifications (phase01 through phase08)
├── GEMINI.md               # Repository constitution and architecture rules
└── roadmap.md              # Project roadmap
```

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/Abdullahmohammadaref/e-commerce_web_application
   cd e-commerce_web_application
   ```

2. **Configure environment variables**
   Copy `backend/.env.example` to `backend/.env` and fill in your values (MongoDB URI, JWT secrets, Moyasar, OTO, SPL, SMTP, etc.). See [docs/operations/integrations-env.md](docs/operations/integrations-env.md) for details.

3. **Run the backend**
   ```bash
   cd backend
   npm install
   npm run seed   # Optional: seed development data
   npm run dev
   ```

4. **Run the frontend** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. Open the local URL shown in the terminal (e.g., `http://localhost:5173/` or configured Vite port).

## Verification & Testing

Run these checks before shipping changes:

```bash
# Typecheck
npm run typecheck --prefix frontend
npm run typecheck --prefix backend

# Lint & Format (frontend)
npm run lint --prefix frontend
npm run format --prefix frontend

# Tests (isolated in-memory MongoDB for backend)
npm test --prefix backend
npm test --prefix frontend
```

## Build & Deployment

1. Build the frontend:
   ```bash
   npm run build --prefix frontend
   ```
2. Copy the generated `frontend/dist` contents to `backend/public` (or serve via your reverse proxy).
3. Start the backend with production environment variables set (never use mock payment/carrier providers in production).

## Documentation

- **Architecture & Rules**: [GEMINI.md](GEMINI.md)
- **Phase Specs**: [specs/](specs/) (Phases 01–07 implemented; Phase 08 multi-provider switching planned)
- **Operations Runbooks**: [docs/operations/README.md](docs/operations/README.md)
