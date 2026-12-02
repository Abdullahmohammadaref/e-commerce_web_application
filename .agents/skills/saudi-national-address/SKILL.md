---
name: saudi-national-address
description: Integrate or debug Saudi Post (SPL) National Address lookups — short address code (e.g. RRRD2929) to full address, map pin reverse geocoding, checkout address fields. Use when working on checkout address capture, AddressLookupService, the SPL API key, or anything mentioning national address / short address / العنوان الوطني.
---

# Saudi National Address (SPL) integration

> Mirror of `.claude/skills/saudi-national-address/SKILL.md` for Gemini / Antigravity. Keep both in sync.

Already built in Phase 05: `backend/src/services/address/` (`AddressLookupService`,
`SplNationalAddressAdapter`, `MockAddressLookupAdapter`), `addressController.ts`,
`addressRoutes.ts` (rate-limited `/api/address/*`), `addressLookupCache.model.ts`, and the
checkout `AddressMapPicker.vue`.

1. Read `.agents/sources/national-address-api.md` in full (host, auth header, quotas, endpoints,
   response shape, errors, Karizma rules). Don't rely on memory.
2. Follow its section 8 rules:
   - Backend only; key in `backend/.env` as `SPL_NATIONAL_ADDRESS_API_KEY`, never in the frontend.
   - Switch with `ADDRESS_LOOKUP_PROVIDER=spl|mock` (default mock). Tests always use the mock.
   - Always send `encode=utf8`; `ObjLatLng` is longitude **then** latitude; 4-second timeout.
   - A lookup failure never blocks checkout: fall back to manual fields, still save the short code.
   - Cache by short code; the free plan is 100 calls/month.
3. Going live with a real key: set the two env vars above, restart the backend, then make at most
   a couple of test calls from a script in `.agents/scratch/`. Record what the real responses look
   like in sections 6/9 of the reference doc and fix `SplNationalAddressAdapter` mapping if fields
   differ from the documented samples.
4. New facts about the API go into the reference doc, not this skill.
