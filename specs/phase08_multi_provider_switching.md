# Technical Specification: Phase 08 — Multi-Provider Payment & Shipping Switching (Post-Launch Scale)
**Target Phase**: `Phase 08` of 08 (Optional Scale / Redundancy Upgrade)
**Artifact Path**: `specs/phase08_multi_provider_switching.md`
**Revision**: 1 (2026-12-06 — cleanly separated from Phases 05–07 so launch uses single-provider Moyasar + OTO first, then adds Tap, Geidea, BNPL, and multi-carrier switching when volume/commercial terms require it)
**Governing Documents**: `GEMINI.md`, `roadmap.md`, `specs/phase05_checkout_and_orders.md`, `specs/phase07_advanced_admin_and_erpnext.md`, `.agents/sources/provider-research-2026-11.md`, `.agents/sources/tap-docs.md`, `.agents/sources/tap-ref.md`, `.agents/sources/geidea-docs.md`, `.agents/sources/geidea-ref.md`

---

## 1. Goal & Technical Scope

Upgrade Karizma's launched single-provider store (Phase 05–07) to support **multiple live payment gateways and shipping aggregators** with admin switching, per-method routing, and safe legacy-order overlap:
1. **Additional Payment Adapters**:
   * **`TapAdapter.ts`** (`.agents/skills/tap-payments`, `.agents/sources/tap-docs.md`): Hosted redirect (`POST /v2/charges` → `transaction.url`), verification (`GET /v2/charges/:id`), full/partial refunds (`POST /v2/refunds`), `hashstring` webhook validation, supporting **mada (`src_sa.mada`), Cards (`src_card`), Apple Pay, STC Pay (`src_sa.stcpay`), Tabby (`src_tabby.installement`), and Tamara (`src_tamara`)**. Never sends `src_all` (respects toggled methods).
   * **`GeideaAdapter.ts`** (`.agents/skills/geidea-payments`, `.agents/sources/geidea-docs.md`): Hosted Payment Page (`POST /payment-intent/api/v2/direct/session`, 15-min expiry, KSA host `https://api.ksamerchant.geidea.net`), order verify/reconcile (`GET /pgw/api/v1/direct/order`), and full/partial refunds (`POST /pgw/api/v2/direct/refund` with HMAC signature).
   * *(Optional)* Direct **Tabby / Tamara** adapters if the owner chooses direct BNPL contracts instead of routing BNPL through Tap/Geidea.
2. **4-Gate `PaymentAvailabilityService` & Priority Routing**:
   * Gates: (1) Code `capabilities`, (2) Env `configCheck().ok` + `PAYMENT_PROVIDERS_ALLOWED`, (3) Admin `providers[id].state`, per-provider `methods[method]`, store master `methods[method]`, and `maintenance`, (4) Priority order (`moyasar`, `tap`, `geidea`, `mock`) — allowing e.g. Moyasar for mada/cards while Tap serves Tabby/Tamara simultaneously.
   * Missing-key resilience: never crashes startup for an admin-activated provider; logs missing variable names, hides unavailable methods, sends throttled staff alerts.
3. **30-Day Gateway Overlap & Safe Switching (`ProviderSettingsPanel.vue`)**:
   * **Existing orders ignore active-provider switches**: `PaymentService.forProvider(order.payment.provider)` continues verifying, handling webhooks, and issuing Phase 07 refunds on the order's original gateway even after it is switched `off`.
   * Panel displays **"N orders still on this provider — safe to close account after `<date>`"** (`gatewayOverlapDays`, default 30 days).
   * Admin-only state/priority switches (`requireAdmin`) + `ProviderAuditEntry` log (who, when, before, after — zero secrets).
4. **Multi-Carrier Shipping Registry (`CarrierRegistry`)**:
   * Extend `CarrierProvider` registry so multiple shipping aggregators (e.g., **OTO** + **Torod** / **ShipTag** + **Manual**) can be toggled by admins while in-flight shipments stay tracked via `order.shipping.provider`.
5. **Operator Switching Manuals (`docs/operations/`)**:
   * Add `docs/operations/payment-providers.md` (switch X → Y with 30-day overlap, retire a provider, add new adapter checklist, Tap/Geidea sandbox findings) and update `shipping-providers.md`.

---

## 2. Exact File Manifest (Summary)

### A. Create (`backend/src/` + `frontend/src/`)
* `backend/src/services/payment/providerCatalog.ts`, `PaymentAvailabilityService.ts`, `TapAdapter.ts`, `GeideaAdapter.ts`
* `backend/src/models/providerAudit.model.ts`
* `backend/src/controllers/adminProviderController.ts`, `backend/src/routes/adminProviderRoutes.ts`
* `backend/tests/providers.test.ts` (4-gate routing, priority handover, missing-key degradation, 30-day overlap & `safeToCloseAfter`, Tap/Geidea contract suite with stubbed fetch, role audit)
* `frontend/src/types/providers.ts`, `frontend/src/components/checkout/RedirectPaymentPanel.vue`, `frontend/src/components/admin/ProviderSettingsPanel.vue`
* `docs/operations/payment-providers.md`

### B. Modify
* `backend/src/types/payment.ts`, `backend/src/services/payment/PaymentService.ts`, `MoyasarAdapter.ts`, `MockPaymentAdapter.ts`
* `backend/src/controllers/paymentWebhookController.ts`, `backend/src/routes/paymentRoutes.ts` (`/webhooks/:provider`)
* `backend/models/storefront_settings.model.js`, `backend/controllers/storefrontController.js`
* `backend/src/services/shipping/CarrierProvider.ts` (multi-aggregator `CarrierRegistry`)
* `frontend/src/views/CheckoutView.vue`, `CheckoutCallbackView.vue`, `AdminBusinessSettingsView.vue`
* `backend/.env.example`, `GEMINI.md`, `.agents/sources/provider-research-2026-11.md` §11

---

## 3. Verification & Guardrails
* Automated tests verify Tap `POST /v2/charges` + `hashstring`, Geidea session/refund signatures, 4-gate availability, cross-provider refund routing after switching providers, and `mock` blocked in production.
* **NO deleting old `PaymentProvider` or `CarrierProvider` adapters** once orders exist on them.
* **NO storing secrets in MongoDB or returning secrets in admin API responses.**
