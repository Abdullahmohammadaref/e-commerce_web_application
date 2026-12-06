# Moyasar Payments Integration & Operations Manual

Karizma uses Moyasar (`https://api.moyasar.com/v1`) through `MoyasarAdapter.ts`, `PaymentService.ts`, and `paymentWebhookController.ts`.

## 1. Test Keys vs Live Keys & Form Rules

1. Sign in to Moyasar Dashboard -> **Settings -> API Keys**.
   - Test mode keys start with `pk_test_...` and `sk_test_...`.
   - Production keys start with `pk_live_...` and `sk_live_...`.
2. Add keys to `backend/.env`:
   - `CARD_PAYMENT_PROVIDER=moyasar`
   - `MOYASAR_PUBLISHABLE_KEY=pk_test_...`
   - `MOYASAR_SECRET_KEY=sk_test_...`
   - `MOYASAR_WEBHOOK_SECRET=<your_random_shared_secret>`
3. **Never place `sk_test_` / `sk_live_` in `frontend/`**: the frontend fetches `publishableKey` dynamically from `GET /api/orders/payment-config`.
4. **Apple Pay Requirement**: Apple Pay requires domain verification and a real HTTPS origin. On `http://localhost`, `MoyasarPaymentForm.vue` intentionally omits `'applepay'` from `Moyasar.init({ methods })` and displays an HTTPS notice instead of triggering `"Form configuration issue!"`.

## 2. Webhook Setup & Handshake Verification

1. In Moyasar Dashboard -> **Settings -> Webhooks**, add webhook URL:
   `https://<your-public-domain-or-tunnel>/api/payments/webhooks/moyasar`
2. Select events: `payment_paid`, `payment_failed`, `payment_refunded`, `webhook_verification`.
3. Put the secret into `MOYASAR_WEBHOOK_SECRET` in `backend/.env`.
4. Trigger Moyasar Dashboard verification test: `paymentWebhookController.ts` prints:
   `[Moyasar Webhook Verification Code]: <6-digit-code>`
   Copy that code into Moyasar Dashboard within 30 minutes to activate the webhook.

## 3. Verification, Reconciliation & Refunds

- Every browser callback (`POST /api/orders/:orderNumber/verify`) re-fetches `GET /v1/payments/:id` from Moyasar using `MOYASAR_SECRET_KEY` and asserts `status === 'paid'`, `currency === 'SAR'`, and `amount === order.pricing.totalHalalas`.
- Background safety sweep (`PaymentReconciliationService`): checks unpaid orders older than 10 minutes against `GET /v1/payment_intents/:id` (catches closed tabs after 3DS!) and releases stock once `reservationExpiresAt` passes cleanly.
- **Refunds (`/admin/orders/:orderNumber`)**: Only **Manager** or **Admin** roles can refund paid orders (`gateway` via `POST /v1/payments/:id/refund` in halalas, or offline `bank_transfer`, `store_credit`, `cash_at_store`). Every refund automatically generates a ZATCA Credit Note (`CN-YYYY-NNNNN`).
- **Maintenance Toggle**: Enable/disable individual methods or flip Checkout Maintenance Mode instantly in `/admin/settings/business`.
