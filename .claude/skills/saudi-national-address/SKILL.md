---
name: saudi-national-address
description: Integrate or debug Saudi Post (SPL) National Address lookups — short address code (e.g. RRRD2929) to full address, map pin reverse geocoding, address verification, checkout address fields. Use when working on checkout address capture, AddressLookupService, the SPL API key, or anything mentioning national address / short address / العنوان الوطني.
---

# Saudi National Address (SPL) integration

1. Read `.agents/sources/national-address-api.md` in full. It has the gateway host, auth header,
   plans and quotas, every endpoint with params, the response shape, errors, and Karizma's
   integration rules. Don't rely on memory for any of it.
2. Follow its section 8 rules. The most important:
   - Call SPL only from the backend; key in `backend/.env` (`SPL_NATIONAL_ADDRESS_API_KEY`), never in the frontend.
   - Adapter pattern: `AddressLookupService` + `SplNationalAddressAdapter` + `MockAddressLookupAdapter`
     (`ADDRESS_LOOKUP_PROVIDER=spl|mock`). Tests always use the mock; no network in tests.
   - Always send `encode=utf8`; `ObjLatLng` is longitude **then** latitude.
   - Lookup failure never blocks checkout: fall back to manual fields, still save the short code.
   - Cache by short code and rate-limit our endpoint: the free plan is 100 calls/month.
3. If a real key is available and the user asks to test it, make at most a couple of calls (quota),
   from a script in `.agents/scratch/`, and record what the real responses look like in section 6/9
   of the reference doc (the docs' samples are incomplete).
4. If you learn something new about the API (limits, pricing, fields), update the reference doc,
   not this skill.
