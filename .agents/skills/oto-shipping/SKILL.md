---
name: oto-shipping
description: Integrates OTO Shipping & Logistics API (OAuth refresh-token caching, order creation, delivery rate quoting, shipment booking/AWB printing, returns, tracking, and HMAC-SHA256 webhook verification) on a Node.js backend. Use when writing specs, endpoints, webhook handlers, or debugging anything involving OTO, tryoto.com, /rest/v2/, or carrier shipments.
---

# OTO Shipping & Logistics Integration

## Quick Reference & Environments
- **Production Base URL:** `https://api.tryoto.com`
- **Sandbox Base URL:** `https://staging-api.tryoto.com` (separate account, token, hubs, and test carriers).
- **Config Rule:** Keep base URL, refresh token, hub/pickup location codes, and carrier IDs in environment variables—never hardcode sandbox IDs.
- **Connectivity Probe:** `GET /rest/v2/healthCheck` (Free+).

## Authentication (Mandatory Caching Pattern)
OTO uses a two-token model:
1. **Permanent `OTO_REFRESH_TOKEN`:** Obtained from Dashboard (**Settings → API Integrations → Connect**). Treat as a password—backend secrets/env only. Cannot call business endpoints directly.
2. **1-Hour `access_token`:** Exchange via `POST /rest/v2/refreshToken` with `{ "refresh_token": "<OTO_REFRESH_TOKEN>" }`.
3. **Header:** Send `Authorization: Bearer <access_token>` on every API request.

**Implementation Rules:**
- **Never** call `/rest/v2/refreshToken` per API request.
- Cache `access_token` and its expiry in memory or Redis, refresh proactively a few minutes before expiry, and on any HTTP `401`, refresh once and replay the original request (alert only if the refresh itself fails).

## Core 5-Step Integration Lifecycle
| Step | Method & Path | Plan | Purpose |
| :--- | :--- | :--- | :--- |
| 1 | `POST /rest/v2/refreshToken` | Free+ | Get/cache 1-hour Bearer access token |
| 2 | `POST /rest/v2/createOrder` | Free+ | Push order (customer, address, items, payment method; up to 1000 boxes) |
| 3 | `POST /rest/v2/checkOTODeliveryFee` | Free+ | Optional: quote OTO carrier rates, estimates, and cut-off times (`checkDeliveryFee` for own carrier contracts, Starter+) |
| 4 | `POST /rest/v2/createShipment` | Free+ | Book carrier (`deliveryOptionId` or auto-pick) and generate AWB |
| 5 | `POST /rest/v2/webhook` | Starter+ | Register webhook once; avoid polling `orderStatus` in production |

## Key Additional Endpoints
- **Orders:** `POST /rest/v2/updateOrder` (before shipment), `POST /rest/v2/cancelOrder` (before shipping), `GET /rest/v2/orders`, `GET /rest/v2/orderDetails`, `POST /rest/v2/holdOrder`, `POST /rest/v2/unHoldOrder`, `POST /rest/v2/updateOrderStatus` (Scale+; supports `revertStatus: true` for manual changes only).
- **Shipments & Labels:** `POST /rest/v2/cancelShipment`, `GET /rest/v2/print/{orderId}` (AWB), `POST /rest/v2/printLabel`.
- **Returns:** `POST /rest/v2/createReturnShipment` (supports optional `approvalStatus` — do **not** assume returns are auto-approved), `POST /rest/v2/getReturnDetails` (pass `parentOrderId` to list all returns on an order), `POST /rest/v2/getReturnLink` (Starter+), `POST /rest/v2/triggerReturnSms` (Starter+).
- **Tracking & Cities:** `POST /rest/v2/orderStatus`, `POST /rest/v2/orderHistory`, `POST /rest/v2/availableCities` (Free+), `POST /rest/v2/getCities`, `POST /rest/v2/getNationalAddressFromShortCode` (Saudi short address expansion).
- **Pickup Hubs & COD:** `POST /rest/v2/createPickupLocation` (warehouses on Free+; `type: "branch"` is **Enterprise only**), `GET /rest/v2/getPickupLocationList`, `GET /rest/v2/codTransactions` (COD balance/remittances).
- **Webhooks CRUD (Starter+):** `POST`, `GET`, `PUT`, `DELETE /rest/v2/webhook`.

## Webhooks & Signature Verification
Register webhooks for **`orderStatus`** AND **`shipmentError`** (critical: carrier booking failures often do not fire status changes and leave orders stuck silently). Third type: `newOrders`.

- **HMAC-SHA256 Verification:** Payloads carry `signature` = Base64-encoded HMAC-SHA256 computed with your registered `secretKey`:
  - `orderStatus` signed string: `${orderId}:${status}:${timestamp}` - `shipmentError` signed string: `${orderId}:${errorCode}:${timestamp}`
- **Security Checks:**
  1. Recompute HMAC-SHA256 and compare using constant-time comparison (`crypto.timingSafeEqual`).
  2. Reject stale UTC `timestamp` values to prevent replay attacks.
  3. Optionally validate `authorizationKey` if configured on registration.
- **Reliability Rules:**
  - Log the raw request body before parsing.
  - Return HTTP `200` immediately and process asynchronously (queue/worker).
  - Deduplicate idempotently on `(orderId, status, timestamp)`.
  - Guard your order state machine against out-of-order deliveries (never regress state on a late event).
  - Store `approvalStatus` (`approved` | `rejected` | `waiting approval`) and `returnSource` (`customer portal` | `admin dashboard`) on return events.
  - Treat tracking URLs as opaque strings—never parse their URL format.

## Error Handling & Sandbox Gotchas
- **4xx:** Payload/validation error—log and fix; do not retry unchanged.
- **401:** Access token expired—refresh token and replay once.
- **5xx / Timeout:** Exponential backoff with a retry cap and dead-letter queue.
- **Idempotency Warning:** **Never blindly retry `createOrder` or `createShipment` after a timeout.** Query `GET /rest/v2/orderDetails` first to check whether the object was created so you avoid duplicate shipments.
- **Status Mapping:** Centralize all OTO-to-internal status translations in a single lookup table.
- **Sandbox Addresses:** Carrier coverage is enforced even in staging—always use a real city returned by `POST /rest/v2/availableCities` or quotes will return "no carriers available".

## Schema Verification Rule
`references/oto-guides.md` contains auth, webhooks, gotchas, and the full 83-endpoint index, **not** full JSON request/response field schemas.
- Before writing payload DTOs for any OTO endpoint, read `references/oto-postman.json` (exported from `apis.tryoto.com`) if present.
- If `oto-postman.json` is not in `references/` yet, ask the user for the Postman collection export or exact endpoint schema from `apis.tryoto.com` rather than guessing field names.

## References
- `references/oto-guides.md` — Complete developer guides, plan gates (Free+/Starter+/Scale+/Pro+/Enterprise+), 83-endpoint index, webhook payloads, and error-handling rules.
- `references/oto-postman.json` — *(Add from `apis.tryoto.com`)* Exact request/response JSON schemas and status/error code tables.