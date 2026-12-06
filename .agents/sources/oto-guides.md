# Source: https://docs.tryoto.com/llms.txt


---
<!-- https://docs.tryoto.com/developers/overview.md -->

> ## Documentation Index
> Fetch the complete documentation index at: https://docs.tryoto.com/llms.txt
> Use this file to discover all available pages before exploring further.

# OTO API overview

> Build on the OTO API: 76 REST endpoints for orders, hubs, shipments and carriers, plus webhooks, a sandbox and a Postman collection.

Everything the dashboard does, the API does. If you are running OTO underneath your own system — a storefront, an ERP, a WMS, a marketplace — this is the whole surface.

## What you can build

The API is organized around the same objects as the product, which means the mental model transfers: an **order** arrives, it is assigned to a **hub**, a **shipment** is booked with a **carrier**, and the customer is told. Four verbs, **76 endpoints** across **20 groups**.

| If you want to… | Start at |
| - | - |
| Push orders in from a system with no connector | [Authentication](https://docs.tryoto.com/developers/authentication.md), then `createOrder` |
| Show live shipping options and delivery dates at checkout | [Checkout API](https://docs.tryoto.com/modules/sales-channels/checkout-api.md) |
| Be told when something happens, instead of polling | [Webhooks](https://docs.tryoto.com/developers/webhook-events.md) |
| Run your own WMS and keep stock in step | Stock Management, in the [endpoint index](https://docs.tryoto.com/developers/rest-api-reference.md) |
| Resell OTO to your own sellers | Marketplace, in the [endpoint index](https://docs.tryoto.com/developers/rest-api-reference.md) |

## The shape of an integration

Most integrations are the same five calls, in the same order. The rest of the surface exists for the cases around them.

| # | Call | Why |
| - | - | - |
| 1 | `POST /rest/v2/refreshToken` | Get an access token. Once an hour, not once a request. |
| 2 | `POST /rest/v2/createOrder` | The order now exists in OTO and is subject to [routing](https://docs.tryoto.com/modules/omnichannel-oms/order-routing.md). |
| 3 | `POST /rest/v2/checkOTODeliveryFee` | Optional. What the options and prices are, if you want to choose rather than let automation choose. |
| 4 | `POST /rest/v2/createShipment` | The carrier is booked and an AWB exists. |
| 5 | `POST /rest/v2/webhook` | Registered once, not per order. Everything after this point is pushed to you. |

> [!TIP]
>
> **Step 5 is the one people skip**
>
> It is tempting to poll `orderStatus` on a timer, because it works on day one with no endpoint of your own to host.
>
> It stops working at volume: you are making thousands of calls to learn that nothing changed, and the one status you actually needed arrives up to a polling interval late. A webhook is a morning's work and removes the problem permanently.

## Where it lives

| Resource | Where |
| - | - |
| **Your refresh token** | **Settings → API Integrations → Connect** |
| **Full request and response schemas** | [apis.tryoto.com](https://apis.tryoto.com) — the live reference, with examples in 30+ languages |
| **Production base URL** | `https://api.tryoto.com` |
| **Sandbox base URL** | `https://staging-api.tryoto.com` |

## In this section

> [card] [Authentication](https://docs.tryoto.com/developers/authentication.md)
>
> Tokens, headers, the sandbox and plan availability.

> [card] [REST API reference](https://docs.tryoto.com/developers/rest-api-reference.md)
>
> All 76 endpoints, with the plan each one needs.

> [card] [Webhook events](https://docs.tryoto.com/developers/webhook-events.md)
>
> The three event types, payloads and signature verification.

> [card] [Postman collection](https://docs.tryoto.com/developers/postman-collection.md)
>
> Run every endpoint against the sandbox without writing code.

> [card] [Errors & rate limits](https://docs.tryoto.com/developers/errors-and-rate-limits.md)
>
> What failure looks like, and how to handle it.

## What it connects to

* [Sales Channels](https://docs.tryoto.com/modules/sales-channels/overview.md) — the prebuilt integrations, for when you do not need to build one.
* [Order sync](https://docs.tryoto.com/modules/omnichannel-oms/order-sync.md) — what happens to an order you push in.
* [Hubs Management](https://docs.tryoto.com/modules/hubs-management/overview.md) — pickup locations, created here as hubs.


This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.


---
<!-- https://docs.tryoto.com/developers/authentication.md -->

> ## Documentation Index
> Fetch the complete documentation index at: https://docs.tryoto.com/llms.txt
> Use this file to discover all available pages before exploring further.

# API authentication

> Get a refresh token from the OTO dashboard, exchange it for a one-hour access token, and send it as a Bearer header on every API call.

Two tokens. One you keep, one you throw away every hour.

## Get your refresh token

In the dashboard, go to **Settings → API Integrations** and press **Connect**. That produces your `refresh_token`.

It is **permanent**, and it is the only long-lived credential you hold. It cannot be used to call anything except the token endpoint.

> [!WARNING]
>
> **Treat the refresh token as a password**
>
> It does not expire, so a leaked one stays useful to whoever has it until somebody notices and regenerates it.
>
> It belongs in a secrets manager or an environment variable — never in client-side code, a mobile app bundle, a repository, a support ticket or a screenshot. Anything that reaches a browser can be read by the person using that browser.

## Exchange it for an access token

`POST /rest/v2/refreshToken` Free+

```json theme={null}
{ "refresh_token": "<your permanent token>" }
```

The response carries an `access_token` with a lifetime of **one hour**. Send it on every other call:

```text theme={null}
Authorization: Bearer <access_token>
```

> [!TIP]
>
> **Cache the access token; do not fetch one per request**
>
> A token is valid for an hour, so a job that calls the API a thousand times in that hour needs one token, not a thousand.
>
> The pattern that holds up: keep the token and its expiry in memory, refresh when it is within a few minutes of expiring, and refresh again on a 401 rather than assuming your clock and theirs agree. Requesting a fresh token per call is the single most common way an integration becomes slow.

## Check the connection

`GET /rest/v2/healthCheck` Free+

Confirms the platform is reachable and responding. Worth wiring into your own monitoring, so that when something breaks you already know which side it broke on.

## The sandbox

A separate environment with its own account, its own token and test carriers, at `https://staging-api.tryoto.com`. Same paths, same shapes.

> [!NOTE]
>
> **Build against the sandbox, but test the switch**
>
> The sandbox is where you create orders that do not become real parcels and bookings that do not become real invoices. Nothing else is safe to iterate against.
>
> The failure to plan for is the cutover: production has different carrier contracts, different hubs and different codes. A configuration value hard-coded during development is the classic first-day-live incident, so keep every environment-specific value in configuration from the first commit.

## Plan availability

Endpoints are gated by subscription tier, and some also require an add-on. Every endpoint in the [index](https://docs.tryoto.com/developers/rest-api-reference.md) carries the lowest plan that includes it.

| Tier | What it opens up |
| - | - |
| Free+ | Orders, shipments, printing, tracking, products, carrier lookup, national address. Enough to run a working integration end to end. |
| Starter+ | Webhooks, your own carrier contracts, brands, returns automation, OTO FLEX, and Stock Management with the WMS add-on. |
| Scale+ | Forcing order status from your side, customer-notification history, and delivery estimation including the AI-predicted dates. |
| Pro+ | Pre-commit availability checks, and unlimited sales channels. |
| Enterprise+ | Carrier-level shipment tracking, unlimited carrier contracts, and **branch** pickup locations. |

> [!NOTE]
>
> **Ship-from-store over the API is an Enterprise capability**
>
> Pickup locations can be created on every plan, but only as **warehouses**. Creating one of `type: "branch"` — a shop that also ships — is Enterprise only.
>
> If your plan is to make stores fulfill orders programmatically, that is the line to check before you design around it. See [Hubs Management](https://docs.tryoto.com/modules/hubs-management/overview.md) for what a branch is and why it matters.

## Related

* [Webhooks](https://docs.tryoto.com/developers/webhook-events.md) — being told instead of asking.
* [Endpoint index](https://docs.tryoto.com/developers/rest-api-reference.md) — the full surface.


This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.


---
<!-- https://docs.tryoto.com/developers/rest-api-reference.md -->

> ## Documentation Index
> Fetch the complete documentation index at: https://docs.tryoto.com/llms.txt
> Use this file to discover all available pages before exploring further.

# REST API reference

> All 83 OTO REST API endpoints in 22 groups, with what each one does and the lowest plan that includes it. Full schemas are on apis.tryoto.com.

Every endpoint on the platform, what it is for, and the lowest plan that includes it. Request and response schemas live on [apis.tryoto.com](https://apis.tryoto.com), which is generated from the collection itself and is always current.

> [!NOTE]
>
> **How to read the plan column**
>
> The pill names the **lowest** plan that includes the endpoint, so Starter+ means Starter, Scale, Pro and Enterprise. Notes beside it are additional conditions — an add-on, a quota, or a restriction on what the endpoint will accept.
>
> Base URL for all of them: `https://api.tryoto.com`. Every call needs `Authorization: Bearer <access_token>` — see [Authentication](https://docs.tryoto.com/developers/authentication.md).

**83 endpoints** in **22 groups**.

> [!WARNING]
>
> **Five of these are named without a path**
>
> Bank details, withdrawal requests, user shifts, client routes and the subscription endpoints shipped recently and their paths are not yet confirmed against the published collection. They are listed by name so you know they exist; take the path from [apis.tryoto.com](https://apis.tryoto.com) rather than from here.

### Authorization

| Endpoint | Path | Plan |
| - | - | - |
| **Refresh Token** Exchange your permanent refresh token for a one-hour access token. | `POST` `/rest/v2/refreshToken` | Free+ |
| **Health Check** Is the platform up. No auth required in practice; useful as a connectivity probe. | `GET` `/rest/v2/healthCheck` | Free+ |

### Account

| Endpoint | Path | Plan |
| - | - | - |
| **Account Info** Your account's profile and current balance. | `GET` `/rest/v2/accountInfo` | Free+ |
| **Buy Credit** Top up the shipping wallet. | `POST` `/rest/v2/buyCredit` | Free+ |
| **Request Mobile Verification** Send a verification code to a mobile number. | `POST` `/rest/v2/requestMobileVerification` | Free+ |
| **Verify Mobile Number** Confirm the code. Added for marketplace sub-accounts, March 2026. | `POST` `/rest/v2/verifyMobileNumber` | Free+ |

### Transactions

| Endpoint | Path | Plan |
| - | - | - |
| **Get Shipping Price Transactions List** What each shipment was charged, with the price row that produced it. | `POST` `/rest/v2/getShippingPriceTransactionsList` | Starter+ |
| **Credit Transactions** Wallet movements. | `GET` `/rest/v2/creditTransactions` | Free+ |
| **Shipment Transactions** Shipment-level charges, filterable by date and order. | `GET` `/rest/v2/shipmentTransactions` | Free+ |
| **COD Transactions** COD wallet balance, upcoming transfers, withdrawals and history. Added September 2026. | `GET` `/rest/v2/codTransactions` | Free+ |
| **Bank Details** Submit or update the bank account COD is remitted to. | `POST` *path not yet published* | Free+ |
| **Withdrawal Request** Request a withdrawal of the COD balance. | `POST` *path not yet published* | Free+ |

> [!NOTE]
>
> **Why this group matters**
>
> COD is the dominant payment method across this region, which means a merchant's cash position lives in OTO rather than in their payment gateway. Until these endpoints existed, reconciling that cash into an accounting system meant somebody exporting a screen once a week.

### Marketplace

| Endpoint | Path | Plan |
| - | - | - |
| **Register** Create a seller sub-account under a marketplace master account. | `POST` `/rest/v2/marketplace/register` | Free+ *marketplace token required* |
| **Client Info** Update a sub-account's details. | `POST` `/rest/v2/marketplace/clientInfo` | Free+ *marketplace token required* |
| **Client Info** Read a sub-account's details. | `GET` `/rest/v2/marketplace/clientInfo` | Free+ *marketplace token required* |

### Orders

| Endpoint | Path | Plan |
| - | - | - |
| **Create Order** The entry point. Customer, address, items, payment method. Up to **1000 boxes** per order. | `POST` `/rest/v2/createOrder` | Free+ |
| **Update Order** Change an order before a shipment exists for it. | `POST` `/rest/v2/updateOrder` | Free+ |
| **Update Order Status** Force a status — delivered, returned, pickedUp — from your own system. Also accepts **hold** and **unhold**, and **`revertStatus`** to undo a manual change. | `POST` `/rest/v2/updateOrderStatus` | Scale+ |
| **Cancel Order** Cancel before shipping. | `POST` `/rest/v2/cancelOrder` | Free+ |
| **Get Orders** Paginated, filterable list. Takes an optional **`customerEmail`** filter, and returns the delivery company **service type** plus `approvalStatus` and `returnSource` on returns. | `GET` `/rest/v2/orders` | Free+ |
| **Hold Order** Park an order without cancelling it. | `POST` `/rest/v2/holdOrder` | Free+ |
| **Unhold Order** Release it back into the queue. | `POST` `/rest/v2/unHoldOrder` | Free+ |
| **Get Order Details** Everything held against one order. Returns `approvalStatus` and `returnSource` on returns. | `GET` `/rest/v2/orderDetails` | Free+ |
| **Check Order Availability** Can this order be fulfilled, and from where, before you commit to it. | `POST` `/rest/v2/checkOrderAvailability` | Pro+ |

### Shipping Prices

| Endpoint | Path | Plan |
| - | - | - |
| **Check OTO Delivery Fee** Rates, delivery estimates and cut-off times for a prospective parcel. This is the checkout endpoint. | `POST` `/rest/v2/checkOTODeliveryFee` | Free+ |
| **Check Delivery Fee** Rates against your own negotiated carrier contracts. Takes **`pickupLocationCode`** to quote from a specific hub and **`skipCityMappingCheck`**; returns **`isShortAddressCodeMandatory`**. | `POST` `/rest/v2/checkDeliveryFee` | Starter+ |
| **Get Delivery Fee** Fee for an order that already exists. | `POST` `/rest/v2/getDeliveryFee` | Free+ |
| **Get Delivery Options** The delivery options configured on your account. | `GET` `/rest/v2/getDeliveryOptions` | Starter+ |

### Shipments

| Endpoint | Path | Plan |
| - | - | - |
| **Create Shipment** Book the parcel with a carrier. Takes a deliveryOptionId, or picks for you. | `POST` `/rest/v2/createShipment` | Free+ |
| **Cancel Shipment** Cancel with the carrier. | `POST` `/rest/v2/cancelShipment` | Free+ |

### Return Shipments

| Endpoint | Path | Plan |
| - | - | - |
| **Create Return Shipment** Book the reverse leg. Takes an optional **`approvalStatus`**, so a return can be created rejected or held at waiting approval rather than always approved. | `POST` `/rest/v2/createReturnShipment` | Free+ |
| **Get Return Link** A customer-facing return portal link for one order. | `POST` `/rest/v2/getReturnLink` | Starter+ |
| **Get Return Details** State of a return. Sending only `parentOrderId` lists every return on that order. Returns `approvalStatus` and `returnSource`. | `POST` `/rest/v2/getReturnDetails` | Free+ |
| **Trigger Return SMS** Send the customer the return link by SMS. | `POST` `/rest/v2/triggerReturnSms` | Starter+ |

### Print

| Endpoint | Path | Plan |
| - | - | - |
| **Print AWB** The air waybill for an order. | `GET` `/rest/v2/print/orderId` | Free+ |
| **Print Label** An order's documents: AWB, proforma, order details or return document. | `POST` `/rest/v2/printLabel` | Free+ *not in the plan matrix* |

### Tracking

| Endpoint | Path | Plan |
| - | - | - |
| **Order Tracking** Current status of an order. | `POST` `/rest/v2/orderStatus` | Free+ |
| **Order History** The full event trail, normalized across carriers. | `POST` `/rest/v2/orderHistory` | Free+ |
| **Track Shipment** Carrier-level shipment tracking. Returns the ACS pickup ID on Trendyol shipments. | `POST` `/rest/v2/trackShipment` | Enterprise+ |

### Customer Notifications

| Endpoint | Path | Plan |
| - | - | - |
| **Customer Notifications** Which messages were sent to the customer for an order, and what happened to them. | `GET` `/rest/v2/orders/{orderId}/customer-notifications` | Scale+ |

### Carrier Integrations

| Endpoint | Path | Plan |
| - | - | - |
| **Get Delivery Estimation** Expected delivery window for a lane. | `POST` `/rest/v2/getDeliveryEstimation` | Scale+ |
| **AI Estimated Delivery Dates** Model-predicted delivery dates, rather than the carrier's stated service level. | `POST` `/rest/v2/aiEstimatedDeliveryDates` | Scale+ |
| **Check Coverage** Will anyone deliver to this destination. | `POST` `/rest/v2/checkCoverage` | Starter+ |
| **Available Cities** Cities your active carriers cover. | `POST` `/rest/v2/availableCities` | Free+ |
| **Available Time Slots** Bookable delivery windows. | `POST` `/rest/v2/availableTimeslots` | Starter+ |
| **DC List** The carrier catalog. | `POST` `/rest/v2/dcList` | Free+ |
| **DC Config** The credential template a given carrier needs. | `POST` `/rest/v2/dcConfig` | Starter+ |
| **DC Activation** Activate a carrier contract. | `POST` `/rest/v2/dcActivation` | Starter+ *3 / 7 / 20 / unlimited contracts by plan* |
| **Get Cities** City reference data. | `POST` `/rest/v2/getCities` | Free+ |
| **Check DC Branch List** Carrier drop-off branches and lockers. | `POST` `/rest/v2/checkDCBranchList` | Free+ |

### Pickup Locations

| Endpoint | Path | Plan |
| - | - | - |
| **Create Pickup Location** Create a hub. Carries the national-address fields, servingRadius and preparationSla. | `POST` `/rest/v2/createPickupLocation` | Free+ *branch type is Enterprise only* |
| **Update Pickup Location** Change one. | `POST` `/rest/v2/updatePickupLocation` | Free+ *branch type is Enterprise only* |
| **Get Pickup Location List** List them. | `GET` `/rest/v2/getPickupLocationList` | Free+ *branch type is Enterprise only* |

### Brands

| Endpoint | Path | Plan |
| - | - | - |
| **Get List of Brands** Brands on the account. | `GET` `/rest/v2/getBrandList` | Starter+ |
| **Create Brand** Add one. | `POST` `/rest/v2/createBrand` | Starter+ |

### Sales Channels

| Endpoint | Path | Plan |
| - | - | - |
| **Sales Channels List** The catalog, with each channel's integration code. | `GET` `/rest/v2/salesChannel/getSalesChannelsList` | Free+ |
| **Sales Channel Config** The credential template for one channel. | `POST` `/rest/v2/salesChannel/getSalesChannelConfig` | Free+ |
| **Sales Channel Activation** Connect it. The plan's channel limit is enforced here as on every other connection path. | `POST` `/rest/v2/salesChannel/salesChannelActivation` | Free+ *1 / 3 / 5 / 20 / unlimited channels by plan* |

### Products

| Endpoint | Path | Plan |
| - | - | - |
| **Create Product** Add a SKU. | `POST` `/rest/v2/createProduct` | Free+ |
| **Product List** List SKUs. | `POST` `/rest/v2/productList` | Free+ |
| **Add Box** Define a packaging box. | `POST` `/rest/v2/addBox` | Free+ |
| **Update Box** Change one. | `POST` `/rest/v2/updateBox` | Free+ |
| **Get Box** Read one. | `GET` `/rest/v2/getBox` | Free+ |

### Stock Management

| Endpoint | Path | Plan |
| - | - | - |
| **Update Stock Quantity** Set stock for a SKU at a location. | `POST` `/rest/v2/updateStockQuantity` | Starter+ *WMS add-on required* |
| **Check Inventory Stock** Stock at one location. | `GET` `/rest/v2/checkInventoryStock` | Starter+ *WMS add-on required* |
| **Check Global Stock** Stock across all locations. | `GET` `/rest/v2/checkGlobalStock` | Starter+ *WMS add-on required* |
| **Create Inventory Order** An inbound or transfer order. | `POST` `/rest/v2/createInventoryOrder` | Starter+ *WMS add-on required* |
| **Update Packing Status** Report packing progress from your own WMS. | `POST` `/rest/v2/updatePackingStatus` | Starter+ *WMS add-on required* |
| **Get Orders Ready For Packing** The pick-and-pack queue for one warehouse code. | `POST` `/rest/v2/getPackingOrders` | Starter+ *WMS add-on required* |
| **Check Available Stores For Pickup** Which branches hold the items and can hand them over. | `POST` `/rest/v2/availableStoresForPickup` | Starter+ *WMS add-on required* |
| **Available Cities For Pickup** Cities where click-and-collect is possible. | `POST` `/rest/v2/availableCitiesForPickup` | Starter+ *WMS add-on required · not in the plan matrix* |

### National Address

| Endpoint | Path | Plan |
| - | - | - |
| **Get National Address From Short Code** Expand a Saudi short address code into a full address. | `POST` `/rest/v2/getNationalAddressFromShortCode` | Free+ |

### Webhook

| Endpoint | Path | Plan |
| - | - | - |
| **Register a webhook** Subscribe a URL to an event type. | `POST` `/rest/v2/webhook` | Starter+ |
| **List webhooks** Your registered subscriptions. | `GET` `/rest/v2/webhook` | Starter+ |
| **Update a webhook** Change one in place, by id. | `PUT` `/rest/v2/webhook` | Starter+ |
| **Delete a webhook** Remove one. | `DELETE` `/rest/v2/webhook` | Starter+ |

### Tags

| Endpoint | Path | Plan |
| - | - | - |
| **Add Tags** Attach one or more tags to an order, regardless of its status. | `POST` `/rest/v2/addTags` | Starter+ |
| **Get Tags** List the tags on an order. | `GET` `/rest/v2/getTags` | Starter+ |

Tags are how orders get grouped for [shipping automation](https://docs.tryoto.com/modules/shipping-management/shipping-automation.md) conditions and for filtering. Because they can be added after an order has shipped, they work for reporting as well as for routing.

### Plans & Subscriptions

| Endpoint | Path | Plan |
| - | - | - |
| **Subscription** The plan a company is on, its add-ons and its subscription state. Aimed at resellers and integrators who provision accounts programmatically. | *path not yet published* | Free+ |

See [Plans & packaging](https://docs.tryoto.com/pricing/plans-and-packaging.md) for what the plans contain.

### OTO FLEX

| Endpoint | Path | Plan |
| - | - | - |
| **Assign Driver** Put an order on one of your own drivers. | `POST` `/rest/v2/assignDriver` | Starter+ |
| **Track Driver** Where that driver is. | `POST` `/rest/v2/trackDriver` | Starter+ |
| **User Shifts** Working shifts for warehouse and driver users, for workforce systems that need to know who is on duty. | `GET` *path not yet published* | Starter+ |
| **Client Routes** The routes built for your own fleet, per account — for a driver-facing app of your own, or to feed a transport planning tool. | `GET` *path not yet published* | Starter+ |

## Recent behavior changes worth checking

> [!WARNING]
>
> **`createReturnShipment` no longer auto-approves**
>
> Returns created through this endpoint used to be approved on creation, always. They can now be created with an explicit decision, and API-created returns can be held at **waiting approval** until a merchant approves or rejects them.
>
> This is backward compatible — an integration that does not send `approvalStatus` keeps the old behavior. But any integration that assumed a created return was an approved return should be checked, because that assumption is now a choice rather than a guarantee.

> [!TIP]
>
> **`revertStatus` is a safety check, not a formality**
>
> Send `revertStatus: true` with the order's **current** status and the order goes back to whatever it was before. The revert only runs if the order is still in the status you sent, so if something moved it in the meantime the call does nothing rather than undoing a change you did not know about.
>
> Revertible statuses: `delivered` · `returned` · `reverseReturned` · `pickedUp` · `hold` · `unHold`. Only manual changes can be reverted, and not on aggregator or omni-aggregator carriers — a status that came from a carrier is the carrier's statement about the parcel. Reverting does not recall the customer SMS, the feedback link or the carrier events the original change triggered.

## Related

* [Authentication](https://docs.tryoto.com/developers/authentication.md) — how to call any of these.
* [Webhooks](https://docs.tryoto.com/developers/webhook-events.md) — the events that come back.
* [apis.tryoto.com](https://apis.tryoto.com) — full schemas and runnable examples.


This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.


---
<!-- https://docs.tryoto.com/developers/webhook-events.md -->

> ## Documentation Index
> Fetch the complete documentation index at: https://docs.tryoto.com/llms.txt
> Use this file to discover all available pages before exploring further.

# Webhook events and payloads

> Register a webhook with the OTO API, see what each of the three event types sends, verify HMAC-SHA256 signatures, and build an endpoint that holds up.

A webhook turns the integration around. Instead of asking OTO what happened every few minutes, you host a URL and OTO tells you.

## The three event types

| Type | Fires when | Use it for |
| - | - | - |
| `orderStatus` | An order's status changes — processing, delivered, returned and everything between — and when a **return is approved or rejected**. | Keeping your own system, and your customer, current. This is the default. |
| `shipmentError` | A shipment fails to be created with the carrier. | Catching the orders that would otherwise sit still. Carries the carrier's own message. |
| `newOrders` | An order arrives in OTO. | Pushing orders onward into a different WMS. |

> [!TIP]
>
> **Subscribe to shipmentError even if you subscribe to nothing else**
>
> A failed booking is silent by nature: the order does not move, and no status change fires because nothing changed.
>
> The payload names the cause — an `errorCode`, and the carrier's own words in `deliveryCompanyResponse`, typically something like a missing city or postcode. Those are fixable in seconds if someone knows, and invisible for days if nobody does.

## Registering one

`POST /rest/v2/webhook` Starter+

| Field | Required | What it does |
| - | - | - |
| `url` | Yes | Your endpoint. |
| `method` | Yes | `POST` or `PUT`. |
| `webhookType` | No | One of the three above. Defaults to `orderStatus` and `newOrders`. |
| `secretKey` | No | The shared secret the payload signature is computed with. |
| `authorizationKey` | No | A token sent with the request so your endpoint can reject anything else. |
| `timestampFormat` | No | The timestamp format you want, e.g. `yyyy-MM-dd HH:mm:ss`. |
| `orderPrefix` | No | A prefix to strip from order IDs before sending, if OTO's IDs carry one your system does not expect. |

`GET` lists your subscriptions, `PUT` updates one by `id`, and `DELETE` removes it. All at the same path.

## What arrives

An `orderStatus` payload carries the order and its new state, the carrier and driver where there is one, the tracking number and URL, a link to the AWB, and a `timestamp` in **UTC**.

Where the event concerns a return, it carries two further fields:

| Field | Values | What it tells you |
| - | - | - |
| `approvalStatus` | approved · rejected · waiting approval | What the merchant decided about this return |
| `returnSource` | customer portal · admin dashboard | Who raised it |

The same two fields appear identically on `GET /rest/v2/orders`, `GET /rest/v2/orderDetails` and `POST /rest/v2/getReturnDetails`, with the same names and the same values — so a system reading returns by webhook and a system reading them by API see the same thing.

> [!TIP]
>
> **`returnSource` is the one to log**
>
> Approval status you will act on. Source you will want in six months, when somebody asks whether the self-service return portal is actually reducing agent workload or simply adding a channel.
>
> A return raised in the customer portal cost you nothing to collect. A return raised in the admin dashboard cost an agent a conversation. The ratio between them is the portal's return on investment, and it is only measurable if you have been storing the field all along.

> [!NOTE]
>
> **What a return decision deliberately does not send**
>
> There is no rejection reason and no decision timestamp. A rejection tells you the decision, not the argument behind it, and if your system needs to show the customer why, that text has to come from somewhere else.
>
> The decision is also always for the whole return. There is no partial approval per item or per quantity.

Reverse shipments send their tracking URL through the webhook in the same way forward shipments do, so a customer returning an item can be given a link to follow its journey back. **The return shipment tracking URL format changed recently** — any integration that parses the tracking URL rather than passing it through should be checked, and, better, changed to pass it through. A tracking URL is an opaque string by design.

A `shipmentError` payload carries the `orderId`, an `errorCode`, OTO's `errorMessage` and the carrier's raw `deliveryCompanyResponse`.

A `newOrders` payload carries the whole order — address, items, weight, totals, payment method, sales channel and warehouse.

## Carrier webhooks

The webhooks above are the ones OTO sends to you. Separately, OTO receives webhooks **from carriers** — several carriers push shipment status updates rather than waiting to be polled.

Whether a given carrier supports this is a property of the carrier, not a setting. Where it is supported, a webhook URL has to exist for your connection and the carrier has to be told about it.

### When you connect a carrier that supports webhooks

Creating a connection for a webhook-capable carrier raises a **warning that the webhook URL still needs to be generated and shared with the carrier**. It appears when the connection is created, which is the moment it is cheapest to act on.

Take it seriously. A connection without a registered webhook still works — tracking falls back to polling — so nothing visibly breaks. What you get instead is tracking that lags, on one carrier, for as long as nobody notices.

> [!TIP]
>
> **Aggregator connections can share one registration**
>
> A webhook token belongs to one connection. If you run several connections against the same carrier — a common pattern on aggregator and omni-aggregator setups, where Starter, Scale and Enterprise connections sit side by side — you do not need a separate registration for each.
>
> When you create a new connection for a carrier that already has one with a token, OTO offers to **link the new connection to the existing one** instead of warning you. The linked connections share the registration, and the carrier only ever has to be told about it once.

### Checking that updates are arriving

Each connection records when a webhook last arrived from that carrier, so a connection that has gone quiet is visible rather than inferred.

> [!NOTE]
>
> **The date is a day, not a timestamp**
>
> The last-update date is written at most once every 24 hours per connection, so it tells you which **day** an update last arrived — not the exact time.
>
> That is enough for the question it answers. *Has this carrier sent anything this week?* is a real diagnostic; *did it send something at 14:06?* is not something you would act on. A connection showing no update for several days when the carrier is actively carrying parcels is the signal to chase.

### Why this is worth your attention at all

Polling has a floor: the interval. A parcel delivered at 10:02 becomes delivered in your system when the next poll runs. Registered webhooks remove that floor for the carriers that support them.

So two carriers on the same account can behave noticeably differently — one updating within seconds, the other on a cycle — and the explanation is usually a missing registration rather than a carrier being slow. That is the thing the warning and the last-update date exist to make visible.

## Verifying that it came from OTO

Every payload carries a `signature`: an **HMAC-SHA256** over a colon-joined string, base64 encoded, using the `secretKey` you registered.

| Event type | Signed string |
| - | - |
| `orderStatus` | `orderId:status:timestamp` |
| `shipmentError` | `orderId:errorCode:timestamp` |

> [!WARNING]
>
> **Verify the signature, and reject stale timestamps**
>
> Your webhook URL is reachable by anyone who learns it. Without verification, anyone who does can tell your system an order was delivered.
>
> Recompute the HMAC over the signed string and compare it with a constant-time comparison. Then check the timestamp is recent — a valid signature on an old payload is a replay, and marking yesterday's order delivered again is the mildest thing it can do.

## Building an endpoint that holds up

* **Answer immediately.** Return 200 as soon as you have the payload, and do the work afterwards. A slow endpoint looks like a broken one.
* **Expect duplicates.** Deliveries can repeat. Key on `orderId` plus status plus timestamp and make reprocessing harmless.
* **Expect them out of order.** Network timing does not respect your state machine. Never move an order backwards because an older event arrived late.
* **Log the raw body before parsing it.** When an integration misbehaves at 2am, the payload you did not keep is the one you needed.

## Related

* [Authentication](https://docs.tryoto.com/developers/authentication.md) — tokens and the sandbox.
* [Status and tracking updates](https://docs.tryoto.com/modules/sales-channels/updates.md) — the same events, pushed to a sales channel instead.
* [Endpoint index](https://docs.tryoto.com/developers/rest-api-reference.md) — everything else.


This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.


---
<!-- https://docs.tryoto.com/developers/postman-collection.md -->

> ## Documentation Index
> Fetch the complete documentation index at: https://docs.tryoto.com/llms.txt
> Use this file to discover all available pages before exploring further.

# OTO API Postman collection

> Call the OTO API from Postman against the sandbox before you write code, with a ten-minute first run from access token to first request.

The fastest way to understand an API is to call it. The published collection lets you do that against the sandbox before you write a line of your own code.

## The collection

The full reference lives at [apis.tryoto.com](https://apis.tryoto.com). It is generated from the Postman collection itself, which means it does not drift from the API: every endpoint carries its real request body, a live example response, and runnable code in more than thirty languages.

| What you get | Why it matters |
| - | - |
| **Request and response schemas** | Every field, its type, and whether it is required. |
| **Worked examples** | Real payloads rather than field lists — including the awkward ones, like a multi-box shipment. |
| **Code in your language** | cURL, JavaScript, Python, PHP, Java, Go, C#, Ruby, Swift and more, generated from the request. |
| **An AI assistant** | Built into the portal, for asking which endpoint does what rather than reading all of them. |

## Working against the sandbox

Point the collection at `https://staging-api.tryoto.com` and it behaves exactly as production does, with test carriers instead of real ones. Same paths, same payloads, same responses — no parcels, no invoices.

> [!TIP]
>
> **Set the base URL as a variable on day one**
>
> The only difference between sandbox and production is the host and the token. If both are collection variables from the start, switching environments is a dropdown.
>
> If they are typed into each request instead, switching means editing every request and missing one. The one you miss is usually the one that creates something.

## A ten-minute first run

1. Get a sandbox account, and its `refresh_token` from **Settings → API Integrations**.
2. Call `POST /rest/v2/refreshToken`. Save the `access_token` into a variable.
3. Call `GET /rest/v2/healthCheck` to confirm the token and the host are both right.
4. Call `POST /rest/v2/createOrder` with the example body, changing the address to somewhere your test carriers cover.
5. Call `POST /rest/v2/checkOTODeliveryFee` for that route and look at what comes back — prices, delivery estimates and cut-off times per carrier.
6. Call `POST /rest/v2/createShipment`. You now have an AWB you can print.

That sequence is the whole integration in miniature. Everything else is a variation on it.

> [!NOTE]
>
> **Use a real address in the sandbox**
>
> Carrier coverage is checked even in the sandbox, so an invented city produces “no carriers available” and looks like a broken integration rather than a bad test fixture.
>
> Pick a city you can see in `availableCities` and keep using it.

## Related

* [Authentication](https://docs.tryoto.com/developers/authentication.md) — getting the token this all depends on.
* [REST API reference](https://docs.tryoto.com/developers/rest-api-reference.md) — what else is there.
* [apis.tryoto.com](https://apis.tryoto.com) — the collection itself.


This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.


---
<!-- https://docs.tryoto.com/developers/errors-and-rate-limits.md -->

> ## Documentation Index
> Fetch the complete documentation index at: https://docs.tryoto.com/llms.txt
> Use this file to discover all available pages before exploring further.

# API errors and rate limits

> How OTO API failures arrive, how to retry safely, how to handle token expiry, what the rate limits are, and what every status and error code means.

Integrations are not judged on the happy path. They are judged on what they do when a carrier is down, a token has expired, or an address will not geocode.

## How failures arrive

There are three different shapes of failure, and they need three different responses.

| Shape | Looks like | What to do |
| - | - | - |
| **Your request was wrong** | A 4xx with a message naming the field. | Fix and resend. Retrying unchanged will fail identically. |
| **Your token expired** | A 401. | Get a new access token and retry once. Build this in from the start — it will happen every hour. |
| **Something downstream failed** | A 5xx, a timeout, or a success response carrying a carrier error. | Retry with backoff. The request may have partly succeeded, so make it safe to repeat. |

> [!WARNING]
>
> **The third shape is the one that bites**
>
> A carrier rejecting a booking is not an OTO error, so it does not always arrive as an HTTP failure. The shipment simply does not exist, and the order sits still.
>
> This is exactly what the `shipmentError` [webhook](https://docs.tryoto.com/developers/webhook-events.md) is for: it carries an `errorCode`, OTO’s own `errorMessage`, and the carrier’s raw words in `deliveryCompanyResponse` — usually something small and fixable, like a missing city or postcode. Without it, nobody learns until a customer asks.

## Retrying safely

* **Never retry a create blindly.** `createOrder` and `createShipment` change state. If a call times out, check whether the object exists before sending it again — `orderDetails` is cheaper than a duplicate shipment.
* **Back off exponentially.** A tight retry loop against a struggling service makes it worse and gets you nothing faster.
* **Cap the attempts and then escalate.** An order that has failed five times needs a person, not a sixth attempt.
* **Keep the failures.** A dead-letter table of requests that never succeeded is how you find the pattern — one carrier, one city, one product without a weight.

## Token expiry is not an error condition

Access tokens last an hour, so a long-running integration will meet a 401 as a matter of routine. Treat it as a signal, not a fault: refresh the token and replay the request once. Alert only if the refresh itself fails, because that means the credential is wrong rather than old.

## Rate limits

Polling is what pushes an integration into trouble — usually a loop asking for order statuses that have not changed. A [webhook](https://docs.tryoto.com/developers/webhook-events.md) removes the loop entirely, which is the real fix. Where you must poll, poll narrowly: filter by date and status rather than fetching everything and comparing.

## Status and error-code reference

The full list of order statuses and of platform error codes is maintained on [apis.tryoto.com](https://apis.tryoto.com), under **List Of Statuses** and **Error Codes**. Both are generated alongside the endpoints, so they stay in step with what the API actually returns.

> [!TIP]
>
> **Map statuses once, in one place**
>
> Your system and OTO will not use the same words, and the translation belongs in a single mapping rather than scattered through the code as string comparisons.
>
> When a new status appears, one table changes. The alternative is finding the seven places that check for `delivered`.

## Related

* [Webhook events](https://docs.tryoto.com/developers/webhook-events.md) — where shipment errors surface.
* [Authentication](https://docs.tryoto.com/developers/authentication.md) — token lifetime and refresh.
* [Carrier integration](https://docs.tryoto.com/modules/shipping-management/carrier-integration.md) — why a carrier refuses a booking.


This documentation is built and hosted on [Mintlify](https://mintlify.com), a developer documentation platform.
