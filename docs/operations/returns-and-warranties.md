# Returns & 5-Year Warranty Operations Guide

Karizma separates post-delivery claims into two procedures stored in the `return_claims` collection.

## 1. Two Claim Types

- **Return (`type: 'return'`)**: Available within `returnWindowDays` (default **15 days**, configurable in `/admin/settings/business`). Covers unused or damaged items under Saudi MOC rules.
- **5-Year Warranty (`type: 'warranty'`)**: Available for up to **1,825 days (5 years)** from delivery for defects and electrical failures. Not tied to a payment gateway.

## 2. Order Status Rule

Submitting a return or warranty claim **never** changes `order.status`. The order stays `delivered`, and claims appear as linked records (`RET-100001+` or `WRN-100001+`).

## 3. Quantity Guards

Each item and quantity can only be claimed once across active (non-rejected) claims. The backend blocks over-quantity submissions with HTTP `400` (`OVER_QUANTITY`).

## 4. Customer Entry Points

- **Orders Hub**: `/account/orders`
- **Claim Intake**: `/account/orders/:orderNumber/return`
- **Order Details**: `/orders/:orderNumber` (shows the **Request Return / Warranty** button when `status === 'delivered'`)
