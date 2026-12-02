# KSA Payment & Shipping Providers: Research, Decisions and API Names (Nov 2026)

Notes from the 2026-11-28 working session. Prices are what each provider published in Oct–Nov 2026.
Gateway fees are **before 15% VAT**; ShipTag shipping prices **include VAT**. Prices change and many
are negotiable: treat every number as a starting point and get the final terms in writing.
Where a figure comes from a review site rather than the provider, the source says so.

Related files: `specs/phase05c_order_safety_fixes.md` (approved fix spec, not started),
`.agents/sources/national-address-api.md`, Miro board "paypal api explination"
(https://miro.com/app/board/uXjVNTzGLRg=/).

---

## 1. Decisions in short

- **Payments:** activate **Moyasar** (already integrated in our code). Get **Tap**'s quote as the
  bargaining number (the only big Saudi gateway with published prices). Sign nothing with a monthly
  fee, a minimum or a 2-year lock-in before the first sale.
- **Instalments (BNPL):** apply to **Tabby** and **Tamara** once the site is live.
- **Shipping:** open a free **OTO** account; staff book parcels in OTO's dashboard and paste the
  tracking number into our admin (works today through `ManualCarrierAdapter`). Cheap couriers for
  small items, **Naqel or Aramex** for big chandelier boxes.
- **Riyadh warehouse:** not yet. Jeddah → Riyadh is already about 2 business days for about
  SAR 13–21. Decide after 3 months of real order data.
- **Cash on delivery:** skip at launch (a refused bulky parcel costs shipping both ways; "pay at
  store" already covers pickup).

---

## 2. Payment gateways (mada, Visa/Mastercard, Apple Pay, STC Pay)

- Apple Pay is charged at the rate of the card inside it (mada in Apple Pay = mada rate)
  ([PaymentReview](https://paymentreview.com/blog/saudi-arabia-card-payment-fees-2026),
  [Tap blog](https://blog.tap.company/new-mada-fees-saudi)).
- You can't add the card fee on top of the customer's price
  ([PaymentReview](https://paymentreview.com/blog/saudi-arabia-card-payment-fees-2026)).
- SAMA caps online mada at **1.75%**
  ([SAMA rulebook](https://rulebook.sama.gov.sa/en/use-mada-bank-cards-buying-products-through-internet));
  in practice everyone who publishes a price charges about 1%.

| # | Provider | mada | Visa / MC (Saudi cards) | Monthly / setup | Payout timing & catches | Fit for us |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Moyasar** | Not published, from sales ([FAQ](https://moyasar.com/en/resources/faqs)) | Not published | Not published | Pays out Mon + Thu. SAR 200 chargeback fee. Saudi only ([PaymentReview](https://paymentreview.com/reviews/moyasar)) | **Already integrated.** CR + Saudi bank account; approval 2–5 business days ([FAQ](https://moyasar.com/en/resources/faqs)) |
| 2 | **Tap** | 1% + SAR 1 | 2.5% + SAR 1; foreign cards 3.75% + SAR 1 | "Up to SAR 600/month **or** setup up to SAR 5,000" ([Tap Saudi T&C §14](https://www.tap.company/en-sa/terms-and-conditions)) | mada in 3 working days, cards in 5. 1-year auto-renewing contract. Trustpilot 1.7 ([PaymentReview](https://paymentreview.com/comparisons/tap-payments-vs-paytabs)) | Best published price; covers all 6 GCC countries. Needs a new adapter |
| 3 | **Telr** | **1%, no fixed fee**; STC Pay 0.9%, urpay 0.8% | 3% + SAR 1 (2.6% at higher volume) | **SAR 99/month** for SAR 0–30k sales ([Telr KSA pricing](https://telr.com/sa-en/pricing/)) | Fully published price list | Clear, but SAR 99 even with zero sales |
| 4 | **Paymob** | Two different published prices | 2.9% + SAR 1 flat ([Paymob KSA](https://www.paymob.sa/en/pricing.html)) or 2.7% + SAR 1 ([PaymentReview](https://paymentreview.com/blog/saudi-arabia-card-payment-fees-2026)) | None listed | Pages disagree on mada; ask in writing | Possible after confirming mada |
| 5 | **Geidea** | 1% | 2.5% + SAR 1 | SAR 499 setup + SAR 99/month ([Geidea terms PDF](https://d23r9m22xg868b.cloudfront.net/public/files/KSA-Terms-and-Conditions-CP-CNP-English-Version-%2817-08-2025%29.pdf)) | **2-year auto-renewing contract, early exit up to 24 months of fees** ([PaymentReview](https://paymentreview.com/reviews/geidea)) | Avoid for now |
| 6 | **PayTabs** | Set by partner bank | Set by partner bank | SAR 999 setup + SAR 199/month + SAR 1/transaction **on top of** the bank's fee ([PaymentReview](https://paymentreview.com/comparisons/tap-payments-vs-paytabs)) | Buying Amazon Payment Services' MENA business | Avoid; fees stack up |
| 7 | **HyperPay** / **Checkout.com** | Quote only ([HyperPay review](https://paymentreview.com/reviews/hyperpay)) | Quote only | Quote only | Aimed at large merchants | Later, at volume |
| ✗ | **Stripe** | — | — | — | **Not available to Saudi businesses** ([PaymentReview](https://paymentreview.com/blog/saudi-arabia-card-payment-fees-2026)) | — |

### Example month: 40 orders × SAR 500 (28 mada, 12 Visa/Mastercard)

| Gateway | Fees for the month |
| :--- | :--- |
| Tap list price, monthly fee waived | **SAR 330** |
| Paymob, if mada is 1% + 1 | SAR 342 |
| Geidea | SAR 401 (+ SAR 499 setup once) |
| Telr | SAR 431 |
| Paymob, if flat 2.9% + 1 | SAR 620 |
| Tap list price with the maximum SAR 600 monthly fee | SAR 930 |
| Moyasar | Unknown until quoted |

**Lesson:** while sales are low, the monthly fee matters more than the percentage. Ask Moyasar to
match Tap's list price (mada 1%, cards 2.5%) with no monthly fee.

---

## 3. Instalments (BNPL)

| | **Tabby** | **Tamara** |
| :--- | :--- | :--- |
| Licence | SAMA BNPL licence since Nov 2025 ([review](https://paymentreview.com/reviews/tabby)) | SAMA licence since Mar 2025 ([review](https://paymentreview.com/reviews/tamara)) |
| Store fee | Percentage by industry + fixed fee per order, **not published** ([Tabby](https://tabby.ai/en-AE/help-business/about-tabby/pricing)) | Fixed + variable fee in the onboarding form, **not published** ([review](https://paymentreview.com/reviews/tamara)) |
| Typical rate (estimates) | About 6–7% for small merchants ([estimate](https://termsheet.substack.com/p/tabby-vs-tamara-gmv-and-market-share)); UAE lists 5.5–7% Tabby, 6–8% Tamara ([estimate](https://convfetti.com/blog/shopify-bnpl-fees-tabby-tamara-cost-uae)) | Same |
| Payout fees | SAR 6 per weekly payout, SAR 25 if under SAR 2,500 | SAR 25 on a weekly payout under SAR 2,500 ([PaymentReview](https://paymentreview.com/blog/saudi-arabia-card-payment-fees-2026)) |
| Refunds and disputes | Gentler: keeps the fixed fee + 2% of its percentage, no dispute fee | Can keep all fees on a refund; USD 5–10 per dispute ([comparison](https://paymentreview.com/comparisons/tabby-vs-tamara)) |
| Money held back | Published UAE terms allow a reserve held 180+ days | Can hold up to 75% of each weekly payout |

The customer pays nothing extra; the store pays the fee. Smaller licensed players: **Madfu**
([list](https://saudicompliance.com/en/insights/sama-licensed-finance-companies-saudi-arabia)) and
**MISpay** ([SAMA](https://www.sama.gov.sa/en-US/MediaCenter/News/pages/news-1141.aspx)).

---

## 4. Shipping

### Aggregators (one account, many couriers, no contract or minimum volume)

| Platform | Monthly fee | Rates | Connects to our own code? | Cash-on-delivery payouts |
| :--- | :--- | :--- | :--- | :--- |
| **OTO** | **Free plan: SAR 0, unlimited shipments.** Paid: 59 / 279 / 1,599 ([OTO](https://www.tryoto.com/ai-information)) | From SAR 12 ([calculator](https://www.tryoto.com/shipping-rates-calculator)) | Custom channels over the API only on Enterprise ([OTO docs](https://docs.tryoto.com/pricing/plans-and-packaging)); free API demo account + sandbox available ([OTO API](https://www.tryoto.com/api-integration)) | Every 14 days (Free); every 7 days (Scale+) |
| **Torod** | Free / **SAR 199** / SAR 399 ([Torod](https://torod.co/en/price)) | SAR 199 plan: SAR 16.10 inside Riyadh/Jeddah/Dammam, SAR 20.70 elsewhere (weight limit not stated) | Yes, from the SAR 199 plan | Weekly on the SAR 199 plan |
| **ShipTag** | No subscription, pay per shipment, VAT included ([ShipTag](https://www.shiptag.com/en)) | See courier table | Page mentions a custom connection | — |

### Couriers: 2 kg parcel, Jeddah → Riyadh, via ShipTag free plan (VAT incl., Nov 2026)

| Courier | Price | Heaviest parcel | Cash on delivery | Best for |
| :--- | :--- | :--- | :--- | :--- |
| **J&T** | SAR 15.00 | 50 kg | Yes, SAR 8 via OTO | Cheap door-to-door ([ShipTag](https://www.shiptag.com/en/carriers/jt-express), [COD fees](https://sell-middle-east-production.up.railway.app/logistics/saudi-couriers)) |
| **SPL (Saudi Post)** | SAR 15.00 (3 days, branch pickup) | 30 kg | Not via ShipTag | Small light items ([ShipTag](https://www.shiptag.com/en/carriers/spl)); SPL business bundles SAR 29.95 → 20 per parcel ([Qoyod](https://www.qoyod.com/en/blog/online-stores/shipping-companies-in-saudi-arabia)); walk-in SAR 54 ([SPL](https://splonline.com.sa/en/economy)) |
| **Redbox** (lockers) | SAR 13.50 | — | — | Locker pickup ([ShipTag](https://www.shiptag.com/en/carriers/redbox)) |
| **Aramex** | SAR 20.99 | **70 kg** | Yes, SAR 6 via OTO | Fast in big cities, COD ([ShipTag](https://www.shiptag.com/en/carriers/aramex)) |
| **Naqel** (SPL-owned) | SAR 19.99 | **70 kg** + pallets | SAR 14 via OTO | **Heavy and bulky chandeliers** ([ShipTag](https://www.shiptag.com/en/carriers/naqel)) |
| **SMSA** | SAR 25.99 (SAR 19.53 dropped at a branch) | 50 kg | Via OTO | Small towns, remote areas ([ShipTag](https://www.shiptag.com/en/carriers/smsa)) |
| iMile / Shipa | About SAR 17 | — | SAR 4 / SAR 3 | Cheap COD ([AidleTech](https://www.aidletech.in/blog/shipping-companies-saudi-arabia-prices)) |

**Box size matters for lighting:** couriers bill length × width × height ÷ 5,000 or 6,000 when that is
more than the real weight ([source](https://sell-middle-east-production.up.railway.app/logistics/saudi-couriers)).
A 60×60×40 cm chandelier box is billed as about **29 kg** even if it weighs 5 kg. Get quotes on real
box sizes. A walk-in 1 kg Aramex parcel costs about SAR 110 (same source): always book through an aggregator.

**Shipping order of steps:** OTO free plan (manual booking) → Torod SAR 199 plan when shipments
should be created automatically from our system → direct courier contracts at about 1,000 parcels a month.

---

## 5. Can a business with zero sales get approved?

Yes. No provider lists sales history as a requirement. What they check:

- **Moyasar:** CR or freelance licence + Saudi bank account in the business name; the site need not
  be live to apply, but products, prices, refund policy and contact details are reviewed before live
  payments ([FAQ](https://moyasar.com/en/resources/faqs)).
- **Tap:** CR, owners list, signatory ID, IBAN certificate; the account's English name must match the
  CR ([Tap docs](https://support.tap.company/en/support/solutions/articles/153000242639-what-are-the-documents-needed-to-get-started-with-tap-payments-)).
- **Tabby / Tamara:** registered business, live store, business bank account
  ([ArabyBot](https://arabybot.com/guides/freelance-payment-gateway-saudi?lang=en)).
- **OTO, Torod, ShipTag:** free sign-up, no contract.

The real risk for a new merchant is **money held back for a while**, not rejection (Tabby, Tamara
and Moyasar all allow it in their terms).

---

## 6. Things that could cause real trouble

- **SABER certificates for the China shipment.** Every commercial import needs a shipment certificate
  (mandatory since 1 Oct 2025); lighting also needs product certificates; only the CR holder can apply
  ([Pivot](https://www.pivotscl.com/blog/saber-shipment-certificate-saudi-arabia),
  [UL](https://www.ul.com/news/saudi-arabia-market-access-new-requirements-lighting-products-saso-iecee-and-saso-ee)).
  Sort out before the goods leave China.
- **VAT.** Our checkout adds 15% VAT and a ZATCA QR. Only correct if the company is VAT-registered
  (mandatory above SAR 375k over 12 months, optional from SAR 187.5k,
  [ZATCA](https://zatca.gov.sa/en/HelpCenter/guidelines/Documents/Guideline-for-Tax-Invoicing-and-Records-under-VAT-Provisions.pdf)).
  **Confirm the company's VAT status.**
- **National Address.** Since 1 Jan 2026 couriers must reject parcels without the short address
  ([Saudi Gazette](https://saudigazette.com.sa/article/657494/SAUDI-ARABIA/TGA-National-address-mandatory-for-receiving-parcel-shipments-from-1-January-2026)).
  Our checkout already requires it for delivery.

---

## 7. Sandbox access without documents

| Provider | What you get | How |
| :--- | :--- | :--- |
| **Moyasar** (payments) | Full sandbox: test keys, test cards, 3-D Secure test pages, dashboard | Register and verify email; no sales contact needed for the sandbox ([Moyasar](https://moyasar.com/en/)). **Our code already supports it.** |
| **Tap** (payments) | Test secret + public keys | "Get started" questionnaire, then goSell → API credentials ([Tap docs](https://developers.tap.company/docs/get-started)); the shared doc keys reportedly time out ([video](https://www.youtube.com/watch?v=K9D2dmflDt8&vl=en)) |
| **Aramex** (shipping) | Test credentials printed in its API manual | No sign-up ([Aramex Shipping API manual §4.1.1](https://www.aramex.com/docs/default-source/resourses/resourcesdata/shipping-services-api-manual.pdf)); older SOAP API |
| OTO | Free API demo account + sandbox, requested from a free OTO account ([OTO API](https://www.tryoto.com/api-integration)) | Production API for custom stores is Enterprise |
| Torod | Developer apps run in a sandbox; "Request publishing" to go live ([Torod help](https://help.torod.co/en/support/solutions/articles/10000024579-move-your-integration-from-sandbox-to-production)) | |
| Tabby | Test keys after registering at merchant.tabby.sa and completing the application ([docs](https://docs.tabby.ai/pay-in-4-custom-integration/quick-start)) | Likely needs the CR |
| Tamara | Sandbox issued by Tamara after merchant sign-up ([docs](https://docs.tamara.co/reference/tamara-api-reference-documentation)) | |

**To try Moyasar locally:** put `CARD_PAYMENT_PROVIDER=moyasar`, `MOYASAR_SECRET_KEY=sk_test_...`,
`MOYASAR_PUBLISHABLE_KEY=pk_test_...` in `backend/.env` (by hand; agents never read or write it),
restart, pay with Moyasar test cards. On localhost the webhook can't reach you (a tunnel like ngrok
fixes it) and Apple Pay needs a verified domain.

---

## 8. API names cheat sheet (used on the Miro board)

### Moyasar (base `https://api.moyasar.com/v1`, Basic auth with the secret key)
| Name | Endpoint | Notes |
| :--- | :--- | :--- |
| Create Payment Intent | `POST /v1/payment_intents` | Locks amount, currency, description, callback_url; returns `id` + `client_secret`; expires 1 h after creation |
| Fulfill Payment Intent | `POST /v1/payment_intents/:id/fulfill` | Sent by Moyasar.js from the browser (`use_payment_intent: true`) |
| Fetch Payment Intent | `GET /v1/payment_intents/:id` | Status `created` / `fulfilled` / `canceled` (not the payment result) |
| Cancel Payment Intent | `POST /v1/payment_intents/:id/cancel` | Kills the `client_secret`; `400 intent_not_cancelable` if fulfilled or expired |
| Fetch Payment | `GET /v1/payments/:id` | Status `initiated`, `paid`, `authorized`, `failed`, `refunded`, `captured`, `voided`, `verified`, `expired` |
| List Payments | `GET /v1/payments?metadata[order_number]=…` | Metadata is searchable |
| Refund Payment | `POST /v1/payments/:id/refund` `{ amount }` | Full or partial |
| Capture Payment | `POST /v1/payments/:id/capture` | Only for `manual: true` (authorize-only); **mada must be captured within 14 days** |
| Void Payment | `POST /v1/payments/:id/void` | Allowed from `authorized`, `paid`, `captured` |
| Webhook events | `payment_paid`, `payment_failed`, `payment_voided`, `payment_authorized`, `payment_captured`, `payment_refunded`, `payment_abandoned`, `payment_verified` | `secret_token` inside the JSON body |
| Browser form | `Moyasar.init({ methods: ['creditcard' \| 'applepay' \| 'stcpay'], use_payment_intent, payment_intent, callback_url, on_completed })` | Return URL gets `?id=&status=&message=` |

Refund timing to the customer: mada 24 h to 3 business days, credit cards 7–14 business days.
Default payouts to the merchant: Monday and Thursday.

### OTO (production `https://api.tryoto.com/rest/v2`, sandbox `https://staging-api.tryoto.com`)
| Name | Endpoint | Notes |
| :--- | :--- | :--- |
| Refresh Token | `POST /rest/v2/refreshToken` | Permanent `refresh_token` (dashboard → API Integrations) → `access_token` valid 1 h, sent as Bearer |
| Check OTO Delivery Fee | `POST /rest/v2/checkOTODeliveryFee` | Rates at checkout |
| Create Order | `POST /rest/v2/createOrder` | `orderId`, `payment_method: paid \| cod`, `amount`, `amount_due`, customer, address, items, `pickupLocationCode` |
| Create Shipment | `POST /rest/v2/createShipment` | `{ orderId, deliveryOptionId }` → carrier + tracking number |
| Cancel Shipment / Order | `POST /rest/v2/cancelShipment`, `POST /rest/v2/cancelOrder` | |
| Print AWB / label | `GET /rest/v2/print/orderId`, `POST /rest/v2/printLabel` | |
| Order Tracking | `POST /rest/v2/orderStatus`, `POST /rest/v2/orderHistory` | |
| Returns | `POST /rest/v2/createReturnShipment`, `getReturnLink`, `getReturnDetails`, `triggerReturnSms` | |
| National address | `POST /rest/v2/getNationalAddressFromShortCode` | |
| Webhook | `POST /rest/v2/webhook` (register) | Types `orderStatus`, `shipmentError`, `newOrders`; `signature` = base64 HMAC-SHA256 of `orderId:status:timestamp`; expect duplicates |
| Status words | `pickedUp`, In Transit, `outForDelivery`, `delivered`, `returned`, Undelivered Attempt, Shipment On Hold, Reverse Picked Up, Confirmed Return | From OTO help centre + API docs |

Other providers, for the "different per provider" panel: Tap `POST /v2/charges`, `GET /v2/charges/:id`,
`POST /v2/refunds` (status `CAPTURED`); Tabby `POST /api/v2/checkout` (statuses `AUTHORIZED` then
`CLOSED`); Aramex SOAP `CreateShipments`, `TrackShipments` with `ClientInfo` (UserName, Password,
AccountNumber, AccountPin, AccountEntity).

---

## 9. Miro board and the risks it surfaced

The board "paypal api explination" (https://miro.com/app/board/uXjVNTzGLRg=/) now has, under the
original PayPal map and in the same style, **"Karizma order lifecycle: Moyasar + OTO"**:

- Zones: Frontend (customer pages + staff admin), Backend (routes, order services, provider
  adapters), Moyasar API, OTO API. Only the adapters column talks to providers.
- Phases A–G: A checkout and card payment (built), B other payment choices and outcomes, C cancel and
  refund before shipping (built), D shipping and tracking with OTO (planned), E returns within
  14 days (planned), F warranty up to 5 years (planned), G support and contact (planned).
- Side panels: legend, same-for-every-provider vs different-per-provider, status translation,
  before-going-live risks. Dashed boxes = planned; red boxes = gaps.

Risks found in our code while drawing it (all handled by the approved, not-yet-started
`specs/phase05c_order_safety_fixes.md`):

1. The 30-minute sweep (`releaseExpiredReservations`) cancels unpaid card orders without asking
   Moyasar: paid + tab closed + no webhook = charged but cancelled.
2. A failed refund only returns `502 REFUND_FAILED`; nothing stored, nobody alerted, retry could double-refund.
3. Shipped or delivered orders can't be refunded from the admin.
4. No "delivery failed" handling when a parcel comes back.
5. Contact details on the site are placeholders (`+966 12 654 3210`, `wa.me/966500000000`, `care@karizma.sa`).

Also noted: STC Pay is not wired (`createPayment()` sends only `creditcard` / `applepay`).

---

## 10. Open follow-ups

- Get written quotes from **Moyasar** and **Tap**, then redo the example month with real numbers.
- Confirm the company's **VAT registration** and arrange **SABER** certificates before importing.
- Provide the real phone, WhatsApp, email, hours and a staff alert inbox (entered in Business
  Settings once Phase 05C-2 is built).
- In the Moyasar sandbox, check whether payments made through our form carry `metadata.order_number`
  (needed by Phase 05C's sweep lookup).
- Start Phase 05C when ready ("start 05C-1"), then refresh the Phase 06 spec against the current code.

---

## 11. Switching providers & closing old accounts (checklist for future sweeps)

Operational and codebase rules agreed during the 2026-11-28 review. Any future agent sweeping the codebase for order, refund, return, or warranty edge cases should check these:

1. **30-day overlap rule when switching payment gateways:**
   - Never close or cancel the old gateway account (or remove its keys from `backend/.env`) on the same day `CARD_PAYMENT_PROVIDER` is switched to a new provider.
   - Keep the old gateway account open for ~30 days until all orders on it are delivered, payouts have settled, and the 14-day return window has passed.
2. **Refunds cannot be routed to a different gateway:**
   - A card refund reverses a specific transaction ID on the **original** gateway's ledger (`order.payment.provider`). The new gateway has no record of that charge and cannot refund it.
   - `PaymentService.forProvider(order.payment.provider)` already routes refunds to the order's original adapter — **never delete old `PaymentProvider` adapters** from `backend/src/services/payment/` while orders from that provider may still be queried or refunded.
3. **Fallback when an old gateway is closed or past refund limits (1-year warranties):**
   - If an old gateway subscription/account is already closed, or the order is past card-network refund limits (~180 days, e.g. a 1-year warranty claim), calling `refundPayment()` on the old adapter will fail.
   - **Codebase sweep check:** Verify that Admin / Phase 06 (returns & warranties) provides a **manual / off-gateway resolution path** (recording a manual IBAN bank transfer, store credit, or warranty repair/replacement) so staff are not blocked if the gateway refund API cannot be used.
4. **In-transit orders & shipping aggregator switches:**
   - Switching shipping aggregators (e.g. OTO ↔ ShipTag ↔ Torod) only affects new shipments. Couriers still deliver parcels that already have a label and were picked up.
   - Keep the old aggregator account active until all in-transit shipments are delivered and any COD payouts have cleared to the bank.
