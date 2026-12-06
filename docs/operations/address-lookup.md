# Saudi National Address & Geocoding Manual

Karizma resolves Saudi National Address short codes (e.g. `RRRD2929`), map pin coordinates, and manual address queries cleanly through `AddressLookupService.ts`.

## 1. Resolution Fallback Chain

1. **Mock Mode (`ADDRESS_LOOKUP_PROVIDER=mock` or `NODE_ENV=test`)**:
   - Returns deterministic fixtures (`RRRD2929` Riyadh, `JEDH4411` Jeddah, and mock coordinates inside KSA `[16.0..32.5, 34.4..55.7]`).
2. **Short Code Lookup (`GET /api/address/lookup?code=RRRD2929`)**:
   - Checks 30-day MongoDB cache (`addresslookupcaches`).
   - Primary: Saudi Post SPL (`SplNationalAddressAdapter` -> `apina.address.gov.sa`, requires `SPL_NATIONAL_ADDRESS_API_KEY`).
   - Fallback: If SPL misses, times out, or returns HTTP `429`, automatically falls back to `OtoAddressAdapter` (`POST /rest/v2/getNationalAddressFromShortCode`) and caches successful hits.
3. **Map Reverse Geocode (`GET /api/address/reverse?lat=...&lng=...`)**:
   - Enforces Kingdom of Saudi Arabia bounds first (`outside_ksa` immediately outside KSA).
   - Primary: SPL reverse geocode -> Fallback: OpenStreetMap Nominatim (`NominatimAddressAdapter`, filtered to `countrycodes=sa`).
4. **Manual Search Verification (`GET /api/address/search?...`)**:
   - Queries OSM Nominatim (`countrycodes=sa`) so customers typing an address manually can verify and jump the map pin cleanly before placing an order.

## 2. Rate Limiting & Quota Monitoring

- `/api/address/*` is protected by `express-rate-limit` (default `ADDRESS_RATE_LIMIT_MAX=40` requests per 15 minutes per IP) to safeguard SPL quotas.
- If SPL returns HTTP `429` or `401/403`, `SplNationalAddressAdapter` dispatches a cooldown-throttled alert email (`spl_quota_exceeded`) to `staffAlertEmail` while seamlessly serving customers via OTO/OSM fallbacks.
