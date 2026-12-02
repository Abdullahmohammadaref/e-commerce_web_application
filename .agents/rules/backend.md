# Backend rules (apply when touching `backend/**`)

> Mirror of `.claude/rules/backend.md` for Gemini / Antigravity. Keep both in sync.

- New modules (controllers, models, routes, services, middlewares, types) → `.ts` in `backend/src/`.
  Never add new `.js` files to legacy `backend/controllers|models|routes|services|utils`.
  Editing an existing legacy `.js` file in place is fine when the spec says MODIFY it.
- `strict: true`; no `any`, `@ts-ignore`, or lint disables.
- Express ES modules, Mongoose. Wire new routers in `backend/index.js`.
- Bilingual DB content is `{ ar: string; en: string }` (both mandatory).
- Payments only through `PaymentService` (`forMethod` for new payments, `forProvider` for existing
  orders); shipping fees only through `ShippingService.calculateFee`; email only through
  `EmailService`, queued after the DB write; address lookups only through `AddressLookupService`.
  Tests use the Mock adapters — no network.
- Money/tax: prices and shipping fees are VAT-inclusive; read `StorefrontSettings.taxSettings` /
  `shippingSettings`, never hard-code 15% or fees. Payment amounts are in halalas. Orders snapshot
  tax and prices immutably.
- Order status changes go through `orderStatusService`; stock holds through `stockReservationService`.
- Auth guards: `backend/src/middlewares/authMiddleware.ts` (`requireAuth`, `optionalAuth`,
  `requireStaff`, `requireManager`, `requireAdmin`). Guest sessions use the `x-guest-session` header.
- Tests: import the harness from `backend/tests/setup.ts` (mongodb-memory-server). New suite =
  `backend/tests/<phase_name>.test.ts`. Never connect to the dev/Atlas DB, never add another runner.
- File starts with the `@file` / `@description` header block.
