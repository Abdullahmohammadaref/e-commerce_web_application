# Saudi National Address API (SPL) — Reference

**Artifact**: `.agents/sources/national-address-api.md`
**Researched**: 2026-11-27 by reading every page of the official developer portal and its API metadata.
**Purpose**: Everything an agent needs to integrate Saudi Post's National Address lookups (short code →
full address, map pin → address) into Karizma checkout. Shared by all agents (Claude skill:
`.claude/skills/saudi-national-address/`).

---

## 1. Why we need it

- Since **2026-01-01** the national address is **mandatory on domestic shipments** in KSA (Transport
  Authority rules). Salla and Zid now force it at checkout. Karizma's delivery orders must capture it.
- Customers know their **short address**: 8 characters, **4 letters + 4 digits** (e.g. `RRRD2929`),
  printed on their national address certificate and shown in the SPL app.
  Format check: `/^[A-Z]{4}\d{4}$/` after uppercasing and removing spaces.

## 2. Portal, gateway, account

| Item | Value |
| :--- | :--- |
| Developer portal | https://nationaladdressapis.developer.azure-api.net (Azure API Management) |
| Older portal (same APIs) | https://api.address.gov.sa |
| **Gateway host (live calls)** | `https://apina.address.gov.sa` |
| Auth | Subscription key as header `api_key: <key>` (or query `?api_key=`). Prefer the header. |
| Sign up | Form asks email, password, first + last name — but **self sign-up is disabled** (2026-11-28: "User registration is not supported"). Account must come from SPL directly. |
| Where the key is | Portal → Profile → "Your subscriptions" after subscribing to a product. |

**Signup status (2026-11-27):** submitting the signup form failed for the user with "Server error. Unable
to send request." DevTools showed the real response: `POST /signup` → `400 {"code":"ValidationError",
"message":"Proof-of-Work validation failed.","details":[{"target":"Captcha","message":"Invalid solution"}]}`.
Not a geo-block (portal, config and captcha all load from Germany with 200). The portal uses Azure's
proof-of-work captcha; cause unconfirmed — possibly a stale challenge (page left open for minutes) or a
fault on SPL's / Azure's side. (Azure's HIP→PoW captcha deadline of 2026-11-20 applies to self-hosted
portals only; SPL's portal is Azure-managed, so it is probably unrelated.) **Update 2026-11-28:** (unknown whether sign-up was already disabled on 11-27 behind the captcha error, or
was disabled since — possibly temporary; retry in a few days) with the captcha passing, `POST /signup` → `400 {"code":"ValidationError",
"message":"User registration is not supported."}` — SPL has disabled self sign-up on the portal. Only SPL can
create the account / issue a key. Contact: SPL WhatsApp
+966 11 289 8888 (linked from splonline.com.sa/en/national-address-api). Retry with a
fresh page load, submit right after the check turns green, extensions off. No key yet: build against the
mock adapter and verify the real adapter once a key exists.

Probe without a key (2026-11-27): `address-geocode` → `401 missing subscription key` (gateway alive);
`NationalAddressByShortAddress` → `500 Internal server error` (returns 500 instead of 401 without a key).

## 3. Plans ("Products")

| Plan | Approval | Quota | APIs included |
| :--- | :--- | :--- | :--- |
| **Development** | **Not required (instant)** | 100 calls / month, 1 call / 5 s | Address, Maps, **NationalAddressByShortAddress** |
| Business | Admin approval | 4,000,000 / month, 200 / s | Address, Lookups, Maps |
| Unlimited | Admin approval | 6,000,000 / month, 400 / s | Address, Lookups, Maps |

Caveats found while reading:
- **No prices are published anywhere on the portal.** Ask SPL after signing up whether Business is paid.
- The doc pages give different limits ("Starter: 5 calls/min, max 100 calls/week"). Trust the
  product page numbers above until a real key shows otherwise.
- **Business/Unlimited do NOT list the ShortAddress API**, and Development does NOT include Lookups.
  Before going live, confirm with SPL that the production plan can call short-address lookup.
- 100 calls/month is enough for development only, not for a live store.

## 4. Common query parameters

| Param | Values | Notes |
| :--- | :--- | :--- |
| `format` | `json` \| `xml` | Default json. |
| `language` | `A` \| `E` | Default **Arabic**. Call twice (A and E) or use the `_L2` fields to fill our `{ar, en}` objects. |
| `encode` | `utf8` | **Always pass `encode=utf8`.** Default response charset is windows-1256 (Arabic breaks). |
| `page` | number | 10 results per page; `totalSearchResults` tells how many exist. |

## 5. Endpoints (base `https://apina.address.gov.sa`)

### 5.1 Short address → full address (the one we want)
`GET /NationalAddress/NationalAddressByShortAddress/NationalAddressByShortAddress`
Params: `shortaddress` (e.g. `RRRD2929`), `format`, `language`, `encode`, `page`.
Plan: Development (see caveat about Business).

### 5.2 Address API — `/NationalAddress/v3.1/Address/...`
| Path | Required params | Use |
| :--- | :--- | :--- |
| `address-geocode` | `lat`, `long` | **Reverse geocode a map pin** → parcel address (or no result outside KSA). |
| `address-verify` | `buildingnumber`, `zipcode`, `additionalnumber` | Returns true/false: does this address exist. |
| `address-free-text` | `addressstring` | Free-text search (e.g. `8228 12643`). A `v2/address-free-text` exists with `pageSize`, default `language=E`, `encode=utf8`. Docs also show a `/NationalAddress/v4/address/address-free-text` URL. |
| `address-fixed-params` | any of `cityId`, `districtId`, `buildingnumber`, `zipcode`, `additionalnumber`, `cityname`, `districtname`, `streetname` | Structured search. |
| `address-bulk` | `addressstring` = `Bldg\|Zip\|Additional;...` (max 10) | Batch lookup. |
| `get-feature-extents` | `layername` (`regions`/`cities`/`districts`/`streets`/`zipcodes`), `featureid` | Bounding box to zoom a map. |
| `poi-nearest`, `poi-free-text`, `poi-fixed-params` | lat/long or `servicestring` | Points of interest. Not needed by Karizma. |

### 5.3 Lookups API — `/NationalAddress/v3.1/lookup/...` (Business/Unlimited only)
`regions`, `cities?regionid=-1`, `districts?cityid=`, `service-categories`, `services-sub-categories`.
Requires `language` + `format`. Useful to seed our city/district dropdowns with official IDs.

### 5.4 Maps API — JS map engine
`<script src="https://apina.address.gov.sa/NationalAddress/v3.1/maps/map-engine?api_key=KEY">`
**Don't use it**: it puts the secret key in the browser, and most of its events (mouse click,
identify, extent changed) are marked "Not Active" in the reference. Use Leaflet + OpenStreetMap for
the map and call `address-geocode` from our backend.

### 5.5 Address By Phone (OTP) — private, not available to us yet
`.../v3.1/AddressByPhoneWithPinCode/UPDS API/api/OTP/GetPinCode?StoreId=&MobileNo=` then
`.../GetAddresses?StoreId=&MobileNo=&PinCode=` → customer's registered addresses after an SMS PIN.
Needs a `StoreId` issued by SPL to specific customers. Not in any public plan. Nice future option
("enter mobile → get address"), only via a business agreement with SPL.

## 6. Response shape (address search family)

```json
{
  "success": true,
  "statusdescription": "SUCCESS",
  "totalSearchResults": "1",
  "Addresses": [{
    "Address1": "8228 king abdul aziz road - al amal",
    "Address2": "riyadh 12643 - 2121",
    "ObjLatLng": "30829 46.71670870 24.65017630",
    "BuildingNumber": "8228", "Street": "king abdul aziz road", "District": "al amal",
    "City": "riyadh", "PostCode": "12643", "AdditionalNumber": "2121", "RegionName": "Ar Riyadh"
  }]
}
```
- `ObjLatLng` = `"<ObjectId> <Longitude> <Latitude>"`: **longitude comes before latitude.**
- Extra fields documented: `Latitude`, `Longitude`, `CityId`, `RegionId`, `DistrictID`, `GovernorateID`,
  `Governorate`, and `_L2` twins (`City_L2`, `District_L2`, `Street_L2`, `RegionName_L2`, …) holding the
  other language. Field casing is inconsistent between versions (`PostCode` vs `postCode`); parse defensively.
- The docs sample for `address-geocode` returns only `PostCode: [{postCode, regionName, hasParcels}]`
  with `Addresses: null`. **Verify the real geocode output with a key** before relying on it for auto-fill.
- Numbers come back as strings.

## 7. Errors

| HTTP | Meaning | What we do |
| :--- | :--- | :--- |
| 400 | Bad request | Log; show manual entry. |
| 401 | Missing/invalid key | Log loudly (config problem); show manual entry. |
| 403 | Quota for the plan reached | Show manual entry; alert staff. |
| 500 | Server error (also returned for a missing key on short-address) | Show manual entry. |
| 200 + `success:false` / empty `Addresses` | Not found | "We couldn't find this code, please check it or fill the address manually." |

## 8. How Karizma should integrate it

1. **Backend only.** The key lives in `backend/.env` as `SPL_NATIONAL_ADDRESS_API_KEY`; the browser
   never sees it. Expose our own endpoint, e.g. `GET /api/address/lookup?shortCode=RRRD2929` and
   `GET /api/address/reverse?lat=&lng=`.
2. **Adapter pattern** (same as payments): `AddressLookupService` → `SplNationalAddressAdapter` or
   `MockAddressLookupAdapter`, chosen by `ADDRESS_LOOKUP_PROVIDER=spl|mock` (default `mock`, always mock
   in tests). Adapter returns a normalized `{ shortCode, buildingNumber, street, district, city,
   postCode, additionalNumber, region, lat, lng }` with bilingual `{ar, en}` for names.
3. **Never block checkout.** Timeout ~4 s; on any error or no result, the customer fills city/district/
   street manually and the short code is still saved (format-checked) for the courier.
4. **Protect the quota.** Only call when the code passes the regex; cache results in MongoDB by short
   code (addresses rarely change); rate-limit our lookup endpoint per guest session/IP so bots can't
   burn the monthly calls.
5. **Map pin**: Leaflet + OpenStreetMap tiles (free, attribution required), browser
   `navigator.geolocation` for "use my location", then backend reverse geocode. Save `lat/lng` on the
   order either way — couriers can use it.
6. **Store pickup** orders don't need any of this.

## 9. Open questions (answer after signing up)

- Is the Business plan free or paid, and how long does approval take?
- Does the production plan include `NationalAddressByShortAddress`? (Not listed today.)
- What does `address-geocode` really return with a valid key (full parcel address or postcode only)?
- Can Karizma get a `StoreId` for Address By Phone (OTP)?
