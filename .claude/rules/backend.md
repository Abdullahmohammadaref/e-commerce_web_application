---
paths:
  - "backend/**/*.ts"
  - "backend/**/*.js"
---

# Backend rules (auto-loaded when touching backend files)

- New modules (controllers, models, routes, services, middlewares, types) → `.ts` in `backend/src/`.
  Never add new `.js` files to legacy `backend/controllers|models|routes|services|utils`.
  Editing an existing legacy `.js` file in place is fine when the spec says MODIFY it.
- `strict: true`; no `any`, `@ts-ignore`, or lint disables.
- Express ES modules, Mongoose. Wire new routers in `backend/index.js`.
- Bilingual DB content is `{ ar: string; en: string }` (both mandatory).
- Payments only through `PaymentService` + `PaymentProvider` adapters; shipping only through
  `ShippingService`. Tests use the Mock adapters — no network.
- Money/tax: prices are VAT-inclusive ("Option B"); read `StorefrontSettings.taxSettings` /
  `shippingSettings`, never hard-code 15% or fees. Orders snapshot tax and prices immutably.
- Auth guards live in `backend/src/middlewares/authMiddleware.ts`
  (`requireAuth`, `optionalAuth`, `requireStaff`, `requireManager`, `requireAdmin`). Guest
  sessions travel in the `x-guest-session` header.
- **Tests**: import the harness from `backend/tests/setup.ts` (mongodb-memory-server). New suite =
  `backend/tests/<phase_name>.test.ts`. Never connect to the dev/Atlas DB, never add another runner.
- File starts with the `@file` / `@description` header block.
