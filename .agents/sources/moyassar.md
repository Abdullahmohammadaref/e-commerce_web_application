\# Moyasar Documentation



> Payment integration guides, REST API reference, and SDKs for accepting payments with Moyasar.



This file contains all documentation content in a single document following the llmstxt.org standard.



\## 5-Minute Integration



\# 5-Minute Integration



Use this guide to accept \*\*mada\*\*, \*\*Visa\*\*, \*\*Mastercard\*\*, \*\*American Express\*\*, and \*\*UnionPay\*\* in minutes using \*\*Moyasar Form\*\*.



\## Before You Start



Before integration, prepare these requirements:



1\. \*\*Moyasar account and test mode\*\*



&#x20;  - Create an account on the \[dashboard](https://dashboard.moyasar.com/register/new).

&#x20;  - Start with \*\*test mode\*\* first so you can validate your flow safely before going live.



2\. \*\*API keys (important difference)\*\*



&#x20;  - Copy your \*\*publishable key\*\* (`pk\_test\_...`) for frontend form initialization.

&#x20;  - Keep your \*\*secret key\*\* (`sk\_test\_...`) for backend verification only.

&#x20;  - Never expose `sk\_\*` in browser code, HTML, or mobile apps.

&#x20;  - Learn more here: \[Get your API keys](../guides/dashboard/get-your-api-keys.md).



3\. \*\*Callback URL\*\*



&#x20;  - Prepare a callback page on your website (for example: `https://example.com/payment-result`).

&#x20;  - This page receives the payment `id` in the query string after redirect.

&#x20;  - Your backend should use this `id` to fetch and verify payment details before confirming the order.



4\. \*\*Basic security checklist\*\*

&#x20;  - Use HTTPS.

&#x20;  - Verify payment server-side (`status`, `amount`, `currency`) and do not trust redirect alone.

&#x20;  - Save payment IDs for reconciliation and support.



\## Step 1: Add Moyasar Form Assets



Place the following tags in your page `<head>`:



\## Step 2: Add Payment Container



```html title="HTML"



```



\## Step 3: Initialize the Form



```html title="HTML"

<script>

&#x20; Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   amount: 1000, // 10.00 SAR (smallest currency unit)

&#x20;   currency: 'SAR',

&#x20;   description: 'Order #1001',

&#x20;   publishable\_api\_key: 'pk\_test\_xxxxxxxxxxxxxxxxx',

&#x20;   callback\_url: 'https://example.com/payment-result',

&#x20;   methods: \['creditcard'],

&#x20;   supported\_networks: \['mada', 'visa', 'mastercard', 'amex', 'unionpay'],

&#x20; });

</script>

```



\## Step 4: Verify Payment on Callback



After redirect, read the `id` query parameter from your callback URL, then fetch the payment from your backend and verify:



\- `status` is `paid`

\- `amount` matches your order amount

\- `currency` matches your order currency



Use the payment API here: \[Fetch payment](../api/payments/02-fetch-payment.api.mdx)



Example backend verification:



```javascript

const paymentId = req.query.id;



const response = await fetch(`https://api.moyasar.com/v1/payments/${paymentId}`, {

&#x20; headers: {

&#x20;   Authorization: `Basic ${Buffer.from('sk\_test\_xxx:').toString('base64')}`,

&#x20; },

});



const payment = await response.json();



if (payment.status === 'paid' \&\& payment.amount === 1000 \&\& payment.currency === 'SAR') {

&#x20; // Mark order as paid

}

```



```python



payment\_id = request.args.get("id")

response = requests.get(

&#x20;   f"https://api.moyasar.com/v1/payments/{payment\_id}",

&#x20;   auth=("sk\_test\_xxx", ""),

)

payment = response.json()



if payment\["status"] == "paid" and payment\["amount"] == 1000 and payment\["currency"] == "SAR":

&#x20;   # Mark order as paid

&#x20;   pass

```



```php

<?php

$paymentId = $\_GET\['id'] ?? null;



$ch = curl\_init("https://api.moyasar.com/v1/payments/" . $paymentId);

curl\_setopt($ch, CURLOPT\_RETURNTRANSFER, true);

curl\_setopt($ch, CURLOPT\_USERPWD, "sk\_test\_xxx:");

$result = curl\_exec($ch);

curl\_close($ch);



$payment = json\_decode($result, true);



if (

&#x20; $payment\['status'] === 'paid' \&\&

&#x20; $payment\['amount'] === 1000 \&\&

&#x20; $payment\['currency'] === 'SAR'

) {

&#x20; // Mark order as paid

}

```



```ruby

require "net/http"

require "json"



payment\_id = params\[:id]

uri = URI("https://api.moyasar.com/v1/payments/#{payment\_id}")

request = Net::HTTP::Get.new(uri)

request.basic\_auth("sk\_test\_xxx", "")



response = Net::HTTP.start(uri.hostname, uri.port, use\_ssl: true) { |http| http.request(request) }

payment = JSON.parse(response.body)



if payment\["status"] == "paid" \&\& payment\["amount"] == 1000 \&\& payment\["currency"] == "SAR"

&#x20; # Mark order as paid

end

```



\## Go Live Checklist



\- Replace `pk\_test\_...` with your live key `pk\_live\_...`

\- Make sure your website runs on \*\*HTTPS\*\*

\- Never trust frontend redirect alone; always verify server-side

\- Store payment IDs in your order records for auditing and support



\---



\## Authentication



\## Introduction



Moyasar's API uses \[API Keys](../guides/dashboard/get-your-api-keys.md) to authenticate requests.



You can view and manage your API keys in the \[Moyasar Dashboard.](https://dashboard.moyasar.com)



\## Publishable Key\&#x20;



Sending cardholder data to the merchant backend is prohibited and will result in canceling the agreement between Moyasar and the merchant in addition to the immediate termination of the service.



To address this issue, Moyasar has implemented a publishable API key, enabling merchants to initiate payments directly from the frontend or to tokenize card payments for later use in the merchant's backend.



The publishable API key is restricted to a single operation only:



\- Create Payment



With this restriction, this API key is safe to be shipped into client code like browsers and mobile apps.



\## Secret Key



The secret API key allows you to perform all operations related to your account.



Unlike the publishable API key, the secret API key must be secret and only used from the merchant backend code.



Rotate your secret key regularly. When you do, you can keep the old key working for a short overlap so your servers switch to the new key without downtime. See \[Rotate your secret key](../guides/dashboard/rotating-your-secret-key.md).



If for any reason this key is leaked, regenerate it right away from \*\*Settings > API Keys\*\* in the Moyasar Dashboard and choose \*\*Stop it immediately\*\*, so the leaked key stops working at once.



:::info

For improved security, secret keys are now only partially visible in the dashboard. If you lose a key, you’ll need to regenerate it and store it securely. New keys are shown only once. Only secret key ID (which starts with `sk\_test\_` or `sk\_live\_`) will remain visible and copyable.

:::



\# Sandbox Environment



Moyasar provides a sandbox environment for testing purposes. Using the test mode doesn't affect your \*\*live data\*\* or \*\*interact with the banking networks.\*\* This allows you to test your integration and ensure everything is working correctly before going live with actual payments.



Test API keys are prefixed with the following keywords:



\- pk\_test\\\_

\- sk\_test\\\_



Live API keys on the other hand are prefixed with the following keywords:



\- pk\_live\\\_

\- sk\_live\\\_



\# Basic Auth



Authentication to the API is performed via \[HTTP Basic Auth](http://en.wikipedia.org/wiki/Basic\_access\_authentication).



You should send the Basic authentication scheme with the following fields:



\- Username: \\<your\_api\_key>

\- Password: \\<EMPTY>



:::warning\[Important]

The password must be kept empty

:::



\## HTTPS



All API calls must be made over HTTPS; any API call made over HTTP will be rejected.



\## Example



Here is an example of the \[List Payments](../api/payments/03-list-payments.api.mdx) endpoint in different programming languages



<!-- //TODO:Change tabs with the openAPI -->



&#x20;       ```php

&#x20;       require 'vendor/autoload.php'; // Make sure Guzzle is installed via Composer



&#x20;       use GuzzleHttp\\Client;



&#x20;       $client = new Client();



&#x20;       $response = $client->get('https://api.moyasar.com/v1/payments', \[

&#x20;       'auth' => \['sk\_test\_123', ''],

&#x20;       ]);



&#x20;       echo $response->getBody()->getContents();

&#x20;       ```



&#x20;       ```ruby

&#x20;       # frozen\_string\_literal: true



&#x20;       require 'http'



&#x20;       HTTP.basic\_auth(user: 'sk\_test\_123', pass: '')

&#x20;       .get('https://api.moyasar.com/v1/payments')

&#x20;       ```



&#x20;       ```java

&#x20;       String url = "https://api.moyasar.com/v1/payments";

&#x20;       String username = "sk\_test\_123";

&#x20;       String password = "";



&#x20;       String credentials = username + ":" + password;

&#x20;       String encodedCredentials = java.util.Base64.getEncoder().encodeToString(credentials.getBytes());



&#x20;       HttpClient client = HttpClient.newHttpClient();

&#x20;       HttpRequest request = HttpRequest.newBuilder()

&#x20;               .uri(URI.create(url))

&#x20;               .header("Authorization", "Basic " + encodedCredentials)

&#x20;               .build();



&#x20;       HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());



&#x20;       System.out.println(response.body());

&#x20;       ```



&#x20;       ```python



&#x20;       url = 'https://api.moyasar.com/v1/payments'

&#x20;       response = requests.get(url, auth=('sk\_test\_123', ''))



&#x20;       print(response.text)

&#x20;       ```



&#x20;       ```js

&#x20;       const axios = require('axios');



&#x20;       let config = {

&#x20;       method: 'get',

&#x20;       url: 'https://api.moyasar.com/v1/payments',

&#x20;       auth: {

&#x20;        username: "sk\_test\_123",

&#x20;        password: ""

&#x20;      }

&#x20;    };

&#x20;       axios.request(config)

&#x20;           .then((response) => {

&#x20;             console.log(response.data);

&#x20;           })

&#x20;           .catch((error) => {

&#x20;             console.log(error);

&#x20;          });

&#x20;       ```



&#x20;       ```shell

&#x20;       curl https://api.moyasar.com/v1/payments -u sk\_test\_123:

&#x20;       ```



&#x20;       ```csharp

&#x20;       using (var client = new HttpClient())

&#x20;       {

&#x20;           string url = "https://api.moyasar.com/v1/payments";

&#x20;           string username = "sk\_test\_123";

&#x20;           string password = "";



&#x20;           var byteArray = Encoding.ASCII.GetBytes($"{username}:{password}");

&#x20;           client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Basic", Convert.ToBase64String(byteArray));



&#x20;           var response = await client.GetStringAsync(url);



&#x20;           Console.WriteLine(response);

&#x20;       }

&#x20;       ```



:::tip

You must replace `sk\_test\_123` with your API key.

:::



\---



\## Create Account and API Keys



\# Get Your API Keys



Moyasar provides unique API keys to clients to authenticate API requests. Each account has two pairs of keys - one for testing and one for live transactions.



\---



\## API Keys



!\[Moyasar Dashboard API Key settings](/assets/dashboard/api-keys.png 'API Keys')



| Term            | Description                                                                                                                                                                                                                                                                              |

| :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

| publishable key | The publishable key allows for only one operation - creating a payment and thus can be attached to public web forms, such as an HTML hidden field.                                                                                                                                       |

| secret key      | The secret key provides access to all operations in the documentation. If you have not generated any of your secret keys previously, or if you lose a generated one, you have to \*\*regenerate\*\* it and store it in a safe spot; as you will not be able to view it again -- only its ID. |



:::tip



\- Secret keys start with the prefix: `sk\_`.

\- Publishable keys start with the prefix: `pk\_`.

&#x20; :::



\### 1. Test API Keys



Test API keys allow you to test your integration with Moyasar without risking the usage of real money.



\### 2. Live API Keys



Live API keys are used to accept real payments. (these will appear once you activate your account)



:::tip



\- Test API key start with the prefix: `pk\_test\_` or `sk\_test\_`.

\- Live API keys start with the prefix: `pk\_live\_` or `sk\_live\_`.

&#x20; :::



\---



\### Regenerate API Keys



You can regenerate your API keys by clicking on the `Regenerate Key` button next to the key that you want to regenerate.



When you regenerate a \*\*secret key\*\*, you can keep the old key working for 1 hour, 24 hours or 7 days, so you can deploy the new key without downtime. See \[Rotate your secret key](../guides/dashboard/rotating-your-secret-key.md).



\---



\## Go-Live Checklist



Use this checklist before enabling real customer traffic.



\## Keys and environment



\- Switch to `pk\_live\_\*` and `sk\_live\_\*`

\- Remove any test keys from production config

\- Store keys in secure environment variables



\## Security and correctness



\- Enforce HTTPS across all payment pages

\- Verify payment server-side before order fulfillment

\- Validate `status`, `amount`, and `currency`

\- Confirm callback and webhook endpoints are reachable



\---



\## LLM-Friendly Docs



Moyasar documentation is available in a machine-readable format designed for AI assistants and LLM-powered tools.



\## What is llms.txt?



\[llms.txt](https://llmstxt.org) is an emerging standard for exposing documentation in a clean, structured format that AI tools can consume directly — without parsing HTML or stripping JavaScript noise.



\## Available files



| File                                                       | Description                                                   |

| :--------------------------------------------------------- | :------------------------------------------------------------ |

| \[`/llms.txt`](https://docs.moyasar.com/llms.txt)           | Index of all documentation pages with titles and descriptions |

| \[`/llms-full.txt`](https://docs.moyasar.com/llms-full.txt) | Full content of every page in a single file                   |



Individual pages also have a clean `.md` version available under `/docs/<page-path>.md`.



\## How to use it



Point your AI assistant or LLM tool at `https://docs.moyasar.com/llms.txt` to give it structured access to the Moyasar documentation. Most tools that support context loading or custom knowledge bases can consume these files directly.



\---



\## Overview



\# Getting Started Overview



This section is a complete onboarding path for a new integration.



What you will achieve:



\- Set up a test account and keys correctly

\- Complete one end-to-end test payment

\- Verify payments securely on backend

\- Understand test vs live differences

\- Prepare your production launch checklist



\---



\## SDK and Libraries



\# Mobile SDKs



With Moyasar you can accept payments on many platforms including native and hybrid mobile application.



\## Available SDKs



Here is the available list of SDKs we offer:



\- \[iOS SDK](../sdk/ios/installation.mdx)

\- \[Android SDK](../sdk/android/installation.mdx)

\- \[Flutter SDK](../sdk/flutter/installation.mdx)

\- \[React Native SDK](../sdk/react-native/installation.mdx)



\---



\## Test vs Live Environments



Moyasar provides two environments to separate testing from real transactions.



\## Test environment



\- Keys: `pk\_test\_\*` and `sk\_test\_\*`

\- Purpose: development and QA

\- Uses sandbox behavior and test card numbers



\## Live environment



\- Keys: `pk\_live\_\*` and `sk\_live\_\*`

\- Purpose: real transactions with real customers

\- Requires production-ready security and monitoring



\## What changes when switching to live



1\. Replace test keys with live keys.

2\. Confirm `callback\_url` points to production HTTPS domain.

3\. Re-test full payment lifecycle in production-safe rollout.

4\. Enable logs/alerts for payment failures and webhook failures.



\## Test Cards



Use only documented test card numbers in sandbox:



\- \[Card test scenarios](../guides/card-payments/test-cards.md)



Using random card numbers in test mode will fail.



\---



\## Your First Payment



\# Your First Payment



This page will guide you to complete your first card payment using the Moyasar Form.



\## Before Starting



1\. Sign up for a Moyasar account on our \[dashboard](https://dashboard.moyasar.com/register/new).

2\. Get your publishable API key from \[Get your API keys](../guides/dashboard/get-your-api-keys.md).

3\. Review form configuration \[here](../guides/references/form-configuration/index.md).



\## Include Moyasar Form



Add these tags inside your page `<head>`:



\## Initialize the Payment Form



```html title="HTML"



<script>

&#x20; Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   amount: 1000,

&#x20;   currency: 'SAR',

&#x20;   description: 'Coffee Order #1',

&#x20;   publishable\_api\_key: 'pk\_test\_xxxxxxxxxxxxxxxxx',

&#x20;   callback\_url: 'https://example.com/thanks',

&#x20;   supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20;   methods: \['creditcard'],

&#x20; });

</script>

```



\## Complete a Test Payment



Use one of the \[test cards](../guides/card-payments/test-cards.md) to complete the flow.



After payment, user will be redirected to your `callback\_url` with payment `id`.



\## Verify on Backend



Fetch payment by `id` using \[Fetch Payment API](../api/payments/02-fetch-payment.api.mdx), then verify:



\- `status` is `paid`

\- `amount` and `currency` match your order



Only after backend verification, mark order as paid.



\---



\## 3DS in a Payment



By default, creating a card payment runs 3D Secure automatically — this is the

recommended approach for most integrations. You don't call any 3DS endpoint

yourself; Moyasar authenticates the cardholder as part of the payment.



:::tip

You don't need the Card Authentication API for this flow. Standalone 3D Secure is

only for merchants who want to bring 3DS values from another provider or separate

the 3DS steps from the payment, and it is enabled only for selected merchants.

:::



\## How it works



1\. Create a payment with a card `source`. With 3DS enabled (the default), the

&#x20;  payment comes back `initiated` with a `source.transaction\_url`.

2\. Redirect the cardholder to `source.transaction\_url`. They complete the

&#x20;  challenge with their bank (frictionless authentications complete without a

&#x20;  visible challenge).

3\. The cardholder is returned to your `callback\_url`, and the payment moves to

&#x20;  `paid` or `failed`. Always confirm the final status by

&#x20;  \[fetching the payment](../../api/payments/02-fetch-payment.api.mdx).



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "callback\_url": "https://merchant.example/return",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": "12",

&#x20;   "year": "2030",

&#x20;   "cvc": "123",

&#x20;   "3ds": true

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "callback\_url": "https://merchant.example/return",

&#x20;   "source": {

&#x20;     "type": "creditcard",

&#x20;     "name": "John Doe",

&#x20;     "number": "4111111111111111",

&#x20;     "month": "12",

&#x20;     "year": "2030",

&#x20;     "cvc": "123",

&#x20;     "3ds": true

&#x20;   }

&#x20; }'

```



\## Controlling 3DS



The `source\["3ds"]` flag toggles authentication for the payment. It defaults to

`true`.



| Value            | Behavior                                                                 |

| :--------------- | :----------------------------------------------------------------------- |

| `true` (default) | The payment is authenticated with 3DS before authorization.              |

| `false`          | 3DS is skipped (MOTO). Only allowed if your account is enabled for MOTO. |



:::warning\[MOTO]

Skipping 3DS with `"3ds": false` is only permitted for accounts enabled for

mail-order/telephone-order (MOTO) transactions. Contact your account manager to

enable it. Without 3DS, fraud liability stays with the merchant.

:::



\## Beyond the default



If you need to authenticate without charging, reuse an authentication across

payments, or supply values you obtained elsewhere, see:



\- \[Standalone authentication](./standalone-authentication)

\- \[Use an authentication in a payment](./use-an-authentication-in-a-payment)



When a payment fails during authentication, see \[3DS Errors](../references/3ds-errors.md)

for the failure reasons.



\---



\## Overview(3d-secure)



\# 3D Secure



3D Secure (3DS) is an authentication protocol that adds a layer of security to

online card transactions by letting the card's issuer verify the cardholder —

typically through an OTP or their banking app. A successful authentication also

shifts fraud liability from the merchant to the issuer.



Moyasar gives you several ways to run 3DS, depending on how much control you need.



:::warning

Standalone 3D Secure is enabled only for selected merchants.



Most integrations should not use it. Use \[3DS in a Payment](./3ds-in-a-payment) —

Moyasar runs 3DS for you and no `card\_auth` calls are needed. Use standalone 3DS

only if you need to bring 3DS values from another provider, or you want to separate

the 3DS steps from the payment.

:::



\## The ways to do 3DS



| Approach                                                        | How                                         | When to use it                                                                                                           |

| :-------------------------------------------------------------- | :------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------- |

| \[Inside a payment](./3ds-in-a-payment) \_(default)\_              | Create a payment; Moyasar runs 3DS for you. | The common case — let Moyasar handle authentication and authorization together.                                          |

| \[Standalone authentication](./standalone-authentication)        | `POST /v1/card\_auths`                       | Only if you want to run the 3DS steps separately from the payment — authenticate a card without (or before) charging it. |

| \[Reuse an authentication](./use-an-authentication-in-a-payment) | `source.card\_auth\_id` on a payment          | Charge a card you already authenticated with a Moyasar standalone `card\_auth`.                                           |

| \[Bring your own values](./use-an-authentication-in-a-payment)   | `source.card\_auth\_data` on a payment        | Only if you ran 3DS with another provider and want to pass the resulting values into a payment.                          |



:::note

The standalone and bring-your-own flows are opt-in: a payment uses them only when

you include `source.card\_auth\_id` or `source.card\_auth\_data`. A normal card payment

that omits both still runs 3DS automatically — see \[3DS in a Payment](./3ds-in-a-payment).

:::



\## Reference



\- \[Card Authentication API](../../api/card\_auths/01-create-card-auth.api.mdx) — the `/v1/card\_auths` endpoints.

\- \[Create Payment API](../../api/payments/01-create-payment.api.mdx) — the `source` fields used above.

\- \[3DS Errors](../references/3ds-errors.md) — failure reasons and messages.



Amounts throughout are in the currency's smallest unit (e.g. `10000` is `100.00 SAR`).



\---



\## Standalone Authentication



A standalone authentication (`card\_auth`) is a 3D Secure authentication on its own

— it has an amount, a currency, and a card, but it does not charge anything. Use it

to authenticate now and charge later, or to authenticate on Moyasar and authorize

elsewhere.



Full request/response details are in the

\[Card Authentication API](../../api/card\_auths/01-create-card-auth.api.mdx) reference;

this page walks through the flow.



:::warning

Standalone 3D Secure is enabled only for selected merchants.



Only use this flow if you want to bring 3DS values from another provider, or you

want to separate the 3DS steps from the payment. If you don't, don't call

`/v1/card\_auths` — follow \[3DS in a Payment](./3ds-in-a-payment) instead, where

Moyasar runs 3DS for you.

:::



\## 1. Create the authentication



\*\*Endpoint:\*\* `POST /v1/card\_auths`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/card\_auths"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "callback\_url": "https://merchant.example/3ds/return",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": "12",

&#x20;   "year": "2030",

&#x20;   "cvc": "123"

&#x20; }

}

```



```bash title="POST /v1/card\_auths"

curl -X POST https://api.moyasar.com/v1/card\_auths \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "callback\_url": "https://merchant.example/3ds/return",

&#x20;   "source": {

&#x20;     "type": "creditcard",

&#x20;     "name": "John Doe",

&#x20;     "number": "4111111111111111",

&#x20;     "month": "12",

&#x20;     "year": "2030",

&#x20;     "cvc": "123"

&#x20;   }

&#x20; }'

```



When a challenge is needed, the response is `available` with a `transaction\_url`:



```json

{

&#x20; "id": "ca\_2a1b...",

&#x20; "status": "available",

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "transaction\_url": "https://api.moyasar.com/v1/card\_auth/ca\_2a1b.../prepare",

&#x20; "callback\_url": "https://merchant.example/3ds/return",

&#x20; "card": { "company": "visa", "last\_digits": "1111" },

&#x20; "result": null,

&#x20; "created\_at": "2026-05-20T10:00:00Z"

}

```



If the card isn't enrolled, the status comes back `failed` with no `transaction\_url`.



\## 2. Send the cardholder through the challenge



Redirect the cardholder to `transaction\_url`. The in-browser flow is the same one

used by payments; frictionless authentications complete without a visible challenge.

Afterwards the cardholder is returned to your `callback\_url`.



\## 3. Read the result



\[Fetch the authentication](../../api/card\_auths/02-fetch-card-auth.api.mdx). Once the

cardholder finishes, `status` is `authenticated` or `failed` and `result` is

populated.



\*\*Endpoint:\*\* `GET /v1/card\_auths/{id}`



\*\*Authentication:\*\* Secret key



The `result` object is only returned with secret key authentication. A publishable

key may fetch the authentication for 15 minutes after creation — for example to

check the `status` after the redirect — but `result` is always `null` on those

responses.



```json

{

&#x20; "id": "ca\_2a1b...",

&#x20; "status": "authenticated",

&#x20; "result": {

&#x20;   "eci": "05",

&#x20;   "authentication\_value": "AAICCGhVkQAAACcQaCFSdYh0YUg=",

&#x20;   "ds\_transaction\_id": "f8c3a0d2-7e76-4df1-8ba4-f457386d14bf",

&#x20;   "version": "2.2.0",

&#x20;   "transaction\_status": "Y",

&#x20;   "auth\_scheme": "visa",

&#x20;   "acs\_transaction\_id": "002cef25-c015-4f95-bfd5-220138133161",

&#x20;   "ds\_reference\_number": "VISA.V 17 0003",

&#x20;   "acs\_reference\_number": "3DS\_LOA\_ACS\_MOMD\_020301\_00793",

&#x20;   "three\_ds\_server\_transaction\_id": "f0d50f2f-86c4-47aa-a4e3-c81547c1f8fa",

&#x20;   "is\_frictionless": false,

&#x20;   "message": null

&#x20; }

}

```



See the \[API reference](../../api/card\_auths/02-fetch-card-auth.api.mdx) for every field.



\## Webhook



A webhook fires when the authentication reaches a terminal state:

`card\_auth\_authenticated` on success and `card\_auth\_failed` when it fails or

expires. The payload matches the fetch response. Both events are only available

once standalone authentication is enabled for your account — until then they do

not appear in the webhook event list and cannot be subscribed to. See

\[Setting up webhooks](../dashboard/setting-up-webhooks.md).



\## Next: use it in a payment



Once authenticated, charge the card by referencing the authentication — see

\[Use an authentication in a payment](./use-an-authentication-in-a-payment).



\---



\## Use an Authentication in a Payment



Two optional `source` fields let a payment use a 3DS authentication you already

have, instead of running Moyasar's own 3DS step. Both apply to `creditcard` and

`card` sources, and \*\*either field disables Moyasar's 3DS for that payment\*\*.

Omitting both keeps the \[default flow](./3ds-in-a-payment) unchanged.



:::warning

Standalone 3D Secure is enabled only for selected merchants.



Only use these fields if you want to bring 3DS values from another provider, or you

want to separate the 3DS steps from the payment. Otherwise omit both and follow

\[3DS in a Payment](./3ds-in-a-payment).

:::



\## Reuse a Moyasar authentication — `source.card\_auth\_id`



Reference a \[standalone `card\_auth`](./standalone-authentication). Moyasar attaches

the existing authentication to the payment's card and goes straight to

authorization.



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "callback\_url": "https://merchant.example/return",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": "12",

&#x20;   "year": "2030",

&#x20;   "cvc": "123",

&#x20;   "card\_auth\_id": "ca\_2a1b..."

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "callback\_url": "https://merchant.example/return",

&#x20;   "source": {

&#x20;     "type": "creditcard",

&#x20;     "name": "John Doe",

&#x20;     "number": "4111111111111111",

&#x20;     "month": "12",

&#x20;     "year": "2030",

&#x20;     "cvc": "123",

&#x20;     "card\_auth\_id": "ca\_2a1b..."

&#x20;   }

&#x20; }'

```



The authentication must:



\- belong to the \*\*same account\*\*,

\- be \*\*`authenticated`\*\*,

\- not be \*\*already consumed\*\* (each authentication can back a single payment), and

\- match the payment on \*\*card fingerprint, amount, and currency\*\*.



If any check fails, the request is rejected with an `invalid\_card\_auth` error.



\## Bring your own — `source.card\_auth\_data`



Supply 3DS values you obtained elsewhere directly on the source. Moyasar attaches

them to the payment's card and authorizes without running its own 3DS.



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "callback\_url": "https://merchant.example/return",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": "12",

&#x20;   "year": "2030",

&#x20;   "cvc": "123",

&#x20;   "card\_auth\_data": {

&#x20;     "provider": "acme-mpi",

&#x20;     "eci": "05",

&#x20;     "authentication\_value": "AAICCGhVkQAAACcQaCFSdYh0YUg=",

&#x20;     "ds\_transaction\_id": "f8c3a0d2-7e76-4df1-8ba4-f457386d14bf",

&#x20;     "version": "2.2.0",

&#x20;     "transaction\_status": "Y"

&#x20;   }

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "callback\_url": "https://merchant.example/return",

&#x20;   "source": {

&#x20;     "type": "creditcard",

&#x20;     "name": "John Doe",

&#x20;     "number": "4111111111111111",

&#x20;     "month": "12",

&#x20;     "year": "2030",

&#x20;     "cvc": "123",

&#x20;     "card\_auth\_data": {

&#x20;       "provider": "acme-mpi",

&#x20;       "eci": "05",

&#x20;       "authentication\_value": "AAICCGhVkQAAACcQaCFSdYh0YUg=",

&#x20;       "ds\_transaction\_id": "f8c3a0d2-7e76-4df1-8ba4-f457386d14bf",

&#x20;       "version": "2.2.0",

&#x20;       "transaction\_status": "Y"

&#x20;     }

&#x20;   }

&#x20; }'

```



\### Fields



| Field                  | Required | Description                                                                           |

| :--------------------- | :------- | :------------------------------------------------------------------------------------ |

| `provider`             | Yes      | Identifies where the 3DS data originated (e.g. the MPI or provider that produced it). |

| `eci`                  | Yes      | Electronic Commerce Indicator.                                                        |

| `authentication\_value` | Yes      | The authentication value (CAVV / AAV), Base64.                                        |

| `ds\_transaction\_id`    | Yes      | Directory Server transaction ID.                                                      |

| `version`              | Yes      | 3DS protocol version (e.g. `2.2.0`).                                                  |

| `transaction\_status`   | Yes      | EMVCo transaction status (e.g. `Y`).                                                  |

| `auth\_scheme`          | No       | Directory Server used (`visa`, `mada`, `master`).                                     |

| `acs\_transaction\_id`   | No       | ACS transaction ID.                                                                   |

| `ds\_reference\_number`  | No       | Directory Server reference number.                                                    |

| `acs\_reference\_number` | No       | ACS reference number.                                                                 |



:::warning\[Acquirer requirements]

Some acquirers require the full set of 3DS values, including `acs\_transaction\_id`,

`ds\_reference\_number`, and `acs\_reference\_number`. If your acquirer rejects the

payment with a data validation error, include these optional fields.

:::



\---



\## Account Funding Transactions (AFT)



An Account Funding Transaction (AFT) is a card payment used to load funds into an account rather than to buy goods or services. Typical use cases are wallet top-ups, prepaid card loads, remittances, and peer-to-peer transfers. Card schemes require AFT payments to carry details about the \*\*sender\*\* (the person funding the transaction) and the \*\*recipient\*\* (the person or account receiving the funds).



Moyasar Form lets you collect an AFT payment with the same integration you already use for regular payments. You supply the sender and recipient details in the form configuration, and the form attaches them to the payment request automatically.



\## Before Starting



Make sure you complete the following before enabling AFT:



\- Your Moyasar entity must be enabled for AFT. Contact your account manager or Moyasar support to activate it. The form validates the shape of the data, but the API rejects AFT payments from entities that are not enabled.

\- You have a working Moyasar Form integration. If not, follow the \[Basic Integration](../card-payments/basic-integration.mdx) guide first.

\- You are using the latest version of Moyasar Form.



\## How AFT Is Enabled



There is no separate switch. Passing both `sender` and `recipient` in `Moyasar.init()` turns AFT on for the form. When neither key is present, the form behaves exactly as before and nothing described in this guide applies.



Both keys must be provided together. Passing only one of them is a configuration error and the form does not render.



\## Supported Payment Methods



AFT is supported for the following payment methods:



\- Credit and debit cards (`creditcard`)

\- Apple Pay (`applepay`)

\- Samsung Pay (`samsungpay`)



STC Pay and Google Pay do not support AFT yet. When you enable AFT you \*\*must\*\*:



\- Pass an explicit \[`methods`](../references/form-configuration/index.md#payment-methods-optional) array that does not include `stcpay`. If you omit `methods`, the default list includes STC Pay and the form fails to initialize.

\- Leave out the `google\_pay` configuration key.



\## Configuration Keys



\### `sender`



| Key                   | Required | Max length | Description                                                                   |

| --------------------- | -------- | ---------- | ----------------------------------------------------------------------------- |

| `first\_name`          | Yes      | 30         | Sender's first name.                                                          |

| `last\_name`           | Yes      | 35         | Sender's last name.                                                           |

| `address`             | Yes      | 50         | Sender's street address.                                                      |

| `id\_type`             | Yes      |            | Type of the identification document. See \[Sender ID Types](#sender-id-types). |

| `id`                  | Yes      | 50         | Identification number matching `id\_type`.                                     |

| `phone\_number`        | Yes      | 20         | Sender's phone number, including country code.                                |

| `locality`            | No       | 25         | City or town.                                                                 |

| `postal\_code`         | No       | 50         | Postal or ZIP code.                                                           |

| `administrative\_area` | No       | 2          | State, province, or region code.                                              |

| `country\_code`        | No       | 2          | Two-letter ISO 3166-1 alpha-2 country code, for example `SA`.                 |



\### `recipient`



| Key               | Required | Max length | Description                                                   |

| ----------------- | -------- | ---------- | ------------------------------------------------------------- |

| `first\_name`      | Yes      | 30         | Recipient's first name.                                       |

| `last\_name`       | Yes      | 35         | Recipient's last name.                                        |

| `address`         | Yes      | 50         | Recipient's street address.                                   |

| `middle\_name`     | No       | 35         | Recipient's middle name.                                      |

| `street\_name`     | No       | 50         | Street name, if kept separate from `address`.                 |

| `locality`        | No       | 50         | City or town.                                                 |

| `postal\_code`     | No       | 50         | Postal or ZIP code.                                           |

| `country`         | No       | 2          | Two-letter ISO 3166-1 alpha-2 country code, for example `SA`. |

| `building\_number` | No       | 50         | Building number.                                              |



All values must be strings. Leading and trailing whitespace is trimmed before the values are sent. Optional keys that are empty, `null`, or `undefined` are removed from the request.



\### Sender ID Types



`sender.id\_type` must be one of the following codes:



| Code   | Document                       |

| ------ | ------------------------------ |

| `NTID` | National ID                    |

| `PASN` | Passport number                |

| `DRLN` | Driver's license number        |

| `BTHD` | Birth date                     |

| `CUID` | Customer identification number |

| `SSNB` | Social security number         |

| `ARNB` | Alien registration number      |

| `CPNY` | Company registration number    |

| `EMAL` | Email address                  |

| `PHON` | Phone number                   |

| `PRXY` | Proxy identifier               |

| `LAWE` | Law enforcement identification |

| `MILI` | Military identification        |

| `TRVL` | Travel document                |



\## Complete Example



The following configuration collects an AFT payment by card or Apple Pay. See the \[Form Configuration](../references/form-configuration/index.md) reference for the `apple\_pay` keys.



```js title="JavaScript"

Moyasar.init({

&#x20; element: '.mysr-form',

&#x20; amount: 20000, // 200.00 SAR in the smallest currency unit

&#x20; currency: 'SAR',

&#x20; description: 'Wallet top-up',

&#x20; publishable\_api\_key: 'pk\_test\_YOUR\_PUBLISHABLE\_KEY',

&#x20; callback\_url: 'https://example.com/thanks',



&#x20; // STC Pay must be excluded and google\_pay must be omitted

&#x20; methods: \['creditcard', 'applepay'],

&#x20; apple\_pay: {

&#x20;   country: 'SA',

&#x20;   label: 'Example Wallet',

&#x20;   validate\_merchant\_url: 'https://api.moyasar.com/v1/applepay/initiate',

&#x20; },



&#x20; // Providing both keys enables AFT

&#x20; sender: {

&#x20;   first\_name: 'Mohammed',

&#x20;   last\_name: 'Ali',

&#x20;   address: 'King Fahd Road',

&#x20;   id\_type: 'NTID',

&#x20;   id: '1234567890',

&#x20;   phone\_number: '+966500000000',

&#x20;   locality: 'Riyadh',

&#x20;   country\_code: 'SA',

&#x20; },

&#x20; recipient: {

&#x20;   first\_name: 'Ahmed',

&#x20;   last\_name: 'Ali',

&#x20;   address: 'Olaya Street',

&#x20;   locality: 'Riyadh',

&#x20;   country: 'SA',

&#x20; },



&#x20; on\_completed: async (payment) => {

&#x20;   await savePaymentOnBackend(payment.id);

&#x20; },

});

```



The method `savePaymentOnBackend` is a placeholder, and you must provide your own custom logic.



\## What Is Sent to the API



When the customer pays with a supported method, the form adds `sender` and `recipient` to the body of the payment request. Everything else in the request is unchanged.



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/payments"

{

&#x20; "amount": 20000,

&#x20; "currency": "SAR",

&#x20; "description": "Wallet top-up",

&#x20; "publishable\_api\_key": "pk\_test\_YOUR\_PUBLISHABLE\_KEY",

&#x20; "callback\_url": "https://example.com/thanks",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "...": "..."

&#x20; },

&#x20; "sender": {

&#x20;   "first\_name": "Mohammed",

&#x20;   "last\_name": "Ali",

&#x20;   "address": "King Fahd Road",

&#x20;   "id\_type": "NTID",

&#x20;   "id": "1234567890",

&#x20;   "phone\_number": "+966500000000",

&#x20;   "locality": "Riyadh",

&#x20;   "country\_code": "SA"

&#x20; },

&#x20; "recipient": {

&#x20;   "first\_name": "Ahmed",

&#x20;   "last\_name": "Ali",

&#x20;   "address": "Olaya Street",

&#x20;   "locality": "Riyadh",

&#x20;   "country": "SA"

&#x20; }

}

```



\## Using AFT With Callbacks



All existing callbacks work unchanged with AFT payments: `on\_initiating`, `on\_completed`, `on\_redirect`, and `on\_failure`.



Note that \[`on\_initiating`](../references/form-configuration/index.md#on-initiating-optional) cannot add or change `sender` or `recipient`. The set of keys that callback may update is fixed to `amount`, `currency`, `description`, `metadata`, `callback\_url`, `splits`, and `publishable\_api\_key`. Set the sender and recipient details at initialization time. If they depend on the logged-in customer, resolve them on your backend before calling `Moyasar.init()`.



\## Configuration Errors



The form validates the AFT configuration when `Moyasar.init()` runs, before anything is rendered. If validation fails, the form is replaced by a red box titled \*\*Form configuration issue!\*\* and the exact reason is logged to the browser console. No request is sent to the API.



Common messages and how to fix them:



| Console message                                                                                  | Fix                                                              |

| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |

| `` `sender` and `recipient` must be provided together for AFT payments ``                        | Provide both keys, or remove both to disable AFT.                |

| `AFT payments support only creditcard, applepay, samsungpay; disable stcpay, googlepay when ...` | Remove `stcpay` from `methods` and remove the `google\_pay` key.  |

| `Missing entry: sender.first\_name is required`                                                   | Add the missing required key. The message names the key.         |

| `` `sender.first\_name` must be at most 30 characters ``                                          | Shorten the value to the listed maximum.                         |

| `` `sender.id\_type` must be one of: NTID, PASN, ... ``                                           | Use one of the codes from \[Sender ID Types](#sender-id-types).   |

| `` `sender.country\_code` must be a 2-letter ISO 3166-1 alpha-2 code ``                           | Use a two-letter code such as `SA`.                              |

| `` `recipient.foo` is not a supported field ``                                                   | Remove the unknown key. Only the keys listed above are accepted. |



\## Testing



Use a `pk\_test` publishable key to test the integration. In test mode the validation messages are also printed to the console before the form throws, which makes misconfiguration easier to spot.



\## Merchants Not Using AFT



If you do not pass `sender` and `recipient`, nothing in this guide affects your integration. You may continue to use STC Pay and Google Pay, and the payment request body is unchanged.



\---



\## Apple Developer Account



\# Apple Pay Using Developer Account



This guide walks you through the steps necessary to start accepting Apple Pay payments using Moyasar and your Apple developer account.



\## Who is this guide for?



Follow this guide if you intend on using Apple Pay natively within your iOS application or using a web platform that

does not support Moyasar \[Web Registration](./web-registration.mdx).



\## Before Starting



\- \[Register](https://dashboard.moyasar.com/register) for a free account in Moyasar Dashboard

\- You must have an \*\*Apple Developer Account\*\* with an active subscription.

\- Create a \*\*Merchant ID\*\* by following this guide \[this guide.](https://developer.apple.com/documentation/apple\_pay\_on\_the\_web/configuring\_your\_environment).



\## Configure Payment Processing Certificate



The Payment Processing Certificate (PPC for short) is used during the payment authorization process where an Apple

device will encrypt the Card details using the active certificate.



After the encryption, the merchant will receive a `token` object that they should pass to Moyasar in the payment request as follows:



```json

{

&#x20; "type": "applepay",

&#x20; "source": "<encrypted\_token>"

}

```



Once received, Moyasar will use the certificate to decrypt the token and then perform the payment.



\## Start a New Certificate Request



From Moyasar Dashboard, navigate through \*\*Settings\*\* to \*\*Apple Pay - Certificate\*\*.



The page lists all your certificates. Click \*\*Add Certificate\*\* to start a new certificate request — this opens

the \*\*New Certificate\*\* page with a CSR file ready for you. Click \*\*Download CSR\*\*.



!\[New Certificate page with the CSR file ready to download](/assets/dashboard/ppc/ap-ppc-new-cert-dark.png)



:::tip



You can safely leave this page at any time using \*\*Back to Certificates\*\* — your request is saved, and you can

resume it later by clicking \*\*Continue Setup\*\*. To discard the request instead, click \*\*Cancel Request\*\*.



:::



\## Upload and Sign the CSR with Apple Developer Account



Assuming you have followed the steps in \[Before Starting](#before-starting) you should have your \*\*Merchant ID\*\*

ready within your Apple Developer Account.



Navigate to the Merchant ID you have created then locate the \*\*Apple Pay Payment Processing Certificate\*\* section

where you will find a button called \*\*Create Certificate\*\*.



!\[Payment Processing Certificate Creation](/assets/dashboard/ppc/apd-create-cert.png)



:::warning



You will be presented with a question asking you if the merchant is within \*\*China Mainland\*\*, make sure to

to select \*\*No\*\*.



If you select \*\*Yes\*\*, Apple Pay payments will not work with you as we do not support the RSA algorithm.



:::



\## Select the CSR file and upload it.



!\[Upload CSR](/assets/dashboard/ppc/apd-select-file.png)



\## Download the signed certificate.



!\[Upload CSR](/assets/dashboard/ppc/apd-download-cert.png)



\## Upload Signed Certificate to Moyasar Dashboard



Navigate back to the \*\*New Certificate\*\* page then click the \*\*Upload File\*\* box at the end of the page.

Select `apple\_pay.cer` from your computer and click \*\*Upload\*\*.



If the certificate matches the private key on Moyasar API, you will be returned to the certificates list with

your new certificate showing as \*\*Activated\*\*.



\## Managing Multiple Certificates



Your account can hold more than one Apple Pay certificate at the same time, and every \*\*Activated\*\* certificate

can process payments. This is useful for:



\- \*\*Renewing a certificate\*\*: Apple Pay payment processing certificates expire every 25 months. You can set up

&#x20; the replacement while the current certificate keeps processing payments.

\- \*\*Multiple merchant IDs\*\*: you can keep a separate certificate for each Apple merchant ID you operate.



Certificates are managed from the \*\*Apple Pay - Certificate\*\* page: each certificate in the list shows its status

along with its creation and activation dates, and can be deleted using the trash icon. Once deleted, payments

encrypted with that certificate can no longer be processed.



!\[Certificates list showing an activated certificate and a pending request](/assets/dashboard/ppc/ap-ppc-list-dark.png)



\### Renewing a Certificate



To renew a certificate for the same merchant ID, follow these steps in order — uploading to Moyasar always

comes \*\*before\*\* activating at Apple:



1\. Follow the steps above to request, sign, and upload a new certificate. Your current certificate keeps

&#x20;  processing payments the whole time — \*\*do not revoke it\*\* in the Apple Developer portal, as revoking

&#x20;  stops Apple Pay payments immediately.

2\. Once the new certificate shows as \*\*Activated\*\* in your Moyasar dashboard, go to the Apple Developer

&#x20;  portal and click \*\*Activate\*\* on the new certificate. Apple starts encrypting new transactions with it

&#x20;  immediately, and your previous certificate is deactivated on Apple's side.

3\. Keep the previous certificate in your Moyasar dashboard for a while — some transactions may still arrive

&#x20;  encrypted with it shortly after the switch.

4\. Once the new certificate has been active for a while, delete the old certificate from the list using the

&#x20;  trash icon.



\---



\## Apple Pay iOS



This is a simple guide for using Apple's \*\*PassKit\*\* for implementing Apple Pay in native iOS apps. This guide

is intended for people who want to have full control over the experience, and if you are looking for an easy

setup, please check our \[iOS SDK here](../../sdk/ios/installation.mdx).



\## Who is this guide for?



\- Users looking for advanced Apple Pay features.



\## Before Starting



\- \[Register](https://dashboard.moyasar.com/register) for a free account in Moyasar Dashboard

\- You must have an \*\*Apple Developer Account\*\* with an active subscription.

\- Your payment processing certificate is registered with Moyasar, follow this guide: \[Apple Pay Using Developer Account](./apple-developer-account.mdx)



\## Integration



To start Apple Pay integration, please follow the guide here

\[Apple Developer Documentation](https://developer.apple.com/documentation/passkit).



\## Payment Authorization



When the user authorizes the payment using Face ID or Touch ID on their iOS device, the `didAuthorizePayment` event

will be dispatched. In this step you need to post the `paymentData` to Moyasar found within

the `PKPayment` object. Here is an example:



```swift

struct ApplePaySource: Codable {

&#x20;   var type = "applepay"

&#x20;   var token: String

}



struct PaymentRequest: Codable {

&#x20;   var amount: Int

&#x20;   var description: String

&#x20;   var publishable\_api\_key: String

&#x20;   var source: ApplePaySource

}



let payment: PKPayment = // Payment object we got in the didAuthorizePayment event

let source = ApplePaySource(token: String(data: payment.token.paymentData, encoding: .utf8))

let request = PaymentRequest(

&#x20;   amount: 100, // 100 Halalas == SAR 1.00

&#x20;   description: "iOS Apple Pay Payment",

&#x20;   publishable\_api\_key: "pk\_live\_12345",

&#x20;   source: source)

```



Now you need to serialize the `request` object as JSON and send it to Moyasar API like it was described

in \[Apple Pay on Websites](./apple-pay-web.md).



\---



\## Apple Pay Web



This guide will go through how to integrate Apple Pay JS API with Moyasar, we will go step by step through the process of \*\*including Apple Pay's scripts\*\*, \*\*Creating the payment request\*\*, \*\*Validating the merchant's URL\*\*, and finally \*\*Authorizing the payment.\*\*



\## Who is this guide for?



\- Users looking for advanced Apple Pay features.



\## Before Starting



\- \[Create an account](https://dashboard.moyasar.com) with Moyasar, if you haven't already.

\- Read through the following guides:

&#x20; - \[Apple Developer Documentation](https://developer.apple.com/documentation/apple\_pay\_on\_the\_web).

&#x20; - \[Apple Pay Demo](https://applepaydemo.apple.com/).

&#x20; - \[Web Registration](./web-registration.mdx).



\## Display the Apple Pay Button



First, you need to include Apple Pay's script file into the web page:



```html

<head>

&#x20; <!---other scripts--->

&#x20; <script src="https://applepay.cdn-apple.com/jsapi/1.latest/apple-pay-sdk.js"></script>

</head>

```



Then, you need to set the styles for the Apple Pay button and include the button in your HTML:



```html

<style>

&#x20; apple-pay-button {

&#x20;   --apple-pay-button-width: 150px;

&#x20;   --apple-pay-button-height: 30px;

&#x20;   --apple-pay-button-border-radius: 3px;

&#x20;   --apple-pay-button-padding: 0px 0px;

&#x20;   --apple-pay-button-box-sizing: border-box;

&#x20; }

</style>



<apple-pay-button

&#x20; buttonstyle="black"

&#x20; onclick="onApplePayButtonClicked()"

&#x20; type="plain"

&#x20; locale="en"></apple-pay-button>

```



:::tip



Learn more about Apple Pay button customizations here \[Apple Pay Demo](https://applepaydemo.apple.com/).



:::



\## Initiate Payment Session



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest

&#x20; const applePayPaymentRequest = {

&#x20;   countryCode: 'SA',

&#x20;   currencyCode: 'SAR',

&#x20;   supportedNetworks: \['mada', 'visa', 'masterCard'],

&#x20;   merchantCapabilities: \['supports3DS', 'supportsDebit', 'supportsCredit'],

&#x20;   total: {

&#x20;     label: 'Abdullah Store',

&#x20;     amount: '99.95',

&#x20;   },

&#x20; };



&#x20; // Create Apple Pay Session

&#x20; const session = new ApplePaySession(5, applePayPaymentRequest);



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.begin();

}

```



:::tip



\- Add `amex` to the `supportedNetworks` list if your account supports accepting American Express cards.

\- Add `unionpay` to the `supportedNetworks` list if your account supports accepting UnionPay cards.



:::



\## Merchant Validation



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; session.onvalidatemerchant = async (event) => {

&#x20;   const body = {

&#x20;     validation\_url: event.validationURL,

&#x20;     display\_name: 'Abdullah Software',

&#x20;     domain\_name: window.location.hostname,

&#x20;     publishable\_api\_key: 'pk\_test\_123456',

&#x20;   };



&#x20;   try {

&#x20;     const response = await fetch('https://api.moyasar.com/v1/applepay/initiate', {

&#x20;       method: 'post',

&#x20;       headers: { 'Content-Type': 'application/json' },

&#x20;       body: JSON.stringify(body),

&#x20;     });



&#x20;     session.completeMerchantValidation(await response.json());

&#x20;   } catch (error) {

&#x20;     session.completeMerchantValidation(error);

&#x20;   }

&#x20; };



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.begin();

}

```



:::note



The previous example uses Moyasar API for merchant validation which saves your time by not requiring an Apple Developer

Account. This feature is described here at \[Web Registration](./web-registration.mdx).



:::



\## Payment Authorization



In the `onpaymentauthorized` event, you will receive the encrypted payment token, which will be sent to Moyasar to complete the transaction. We will be using \[Moyasar API](../../api/api-introduction.md) for this.



\### Create the request body to send to Moyasar



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; session.onpaymentauthorized = async (event) => {

&#x20;   const token = event.payment.token;



&#x20;   // prepare request for moyasar

&#x20;   let body = {

&#x20;     amount: applePayPaymentRequest.total.amount \* 100,

&#x20;     currency: applePayPaymentRequest.currencyCode,

&#x20;     description: 'My Awsome Order #1234',

&#x20;     publishable\_api\_key: 'pk\_test\_123456',

&#x20;     source: {

&#x20;       type: 'applepay',

&#x20;       token: token,

&#x20;     },

&#x20;     metadata: {

&#x20;       order: '1234',

&#x20;     },

&#x20;   };



&#x20;   // send the request

&#x20;   const response = await fetch('https://api.moyasar.com/v1/payments', {

&#x20;     method: 'post',

&#x20;     headers: { 'Content-Type': 'application/json' },

&#x20;     body: JSON.stringify(body),

&#x20;   });



&#x20;   const responseJson = await response.json();



&#x20;   if (!response.ok) {

&#x20;     session.completePayment({

&#x20;       status: ApplePaySession.STATUS\_FAILURE,

&#x20;       errors: \[responseJson.message],

&#x20;     });



&#x20;     return;

&#x20;   }



&#x20;   if (responseJson.status != 'paid') {

&#x20;     session.completePayment({

&#x20;       status: ApplePaySession.STATUS\_FAILURE,

&#x20;       errors: \[responseJson.source.message],

&#x20;     });



&#x20;     return;

&#x20;   }



&#x20;   // TODO: Report payment result to merchant backend

&#x20;   // TODO: Add any merchant related bussiness logic here



&#x20;   session.completePayment({

&#x20;     status: ApplePaySession.STATUS\_SUCCESS,

&#x20;   });

&#x20; };



&#x20; session.begin();

}

```



\## Handling Payment Sheet Cancellation (Optional)



The `ApplePaySession` object allows you to handle a special event when the user click away or dismisses the payment

sheet. This is useful when you need to run any custom business logic:



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest

&#x20; // ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.oncancel = (event) => {

&#x20;   // Handle payment cancellation here

&#x20; };



&#x20; session.begin();

}

```



\---



\## Basic Integration



\# Apple Pay Basic Integration



This page will guide you to Apple Pay payments on supported Apple devices using our

Payment Form Javascript library.



\## Before Starting



Before you start accepting credit/debit card payments, make sure you complete these steps first:



1\. Sign up for a Moyasar account on our \[dashboard.](https://dashboard.moyasar.com/register/new)

2\. \[Get your publishable API key ](../dashboard/get-your-api-keys.md)to authenticate your form payment requests.

3\. Review the Moyasar form configuration \[here](../references/form-configuration/index.md).



\## Supported Hardware



Apple Pay is only supported on Apple devices that has the T1 security chip which stores the card details and

provide encryption during the payment authorization process.



\## Including Moyasar Form



Moyasar Form is a lightweight Javascript library that will take care of creating the payment components within your

website using a modern and responsive design.



You can start the integration by including the following tags within the `<head>` tag of your page:



\## Initiating the Payment Form



Once you decide on a good place for the form, add an empty `` tag and then invoke the `init` method on

the global `Moyasar` class.



```html title="HTML"



<script>

&#x20; window.Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   // Amount in the smallest currency unit.

&#x20;   // For example:

&#x20;   // 10 SAR = 10 \* 100 Halalas

&#x20;   // 10 KWD = 10 \* 1000 Fils

&#x20;   // 10 JPY = 10 JPY (Japanese Yen does not have fractions)

&#x20;   amount: 1000,

&#x20;   currency: 'SAR',

&#x20;   description: 'Coffee Order #1',

&#x20;   publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

&#x20;   callback\_url: 'https://moyasar.com/thanks',

&#x20;   supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20;   methods: \['applepay'],

&#x20;   apple\_pay: {

&#x20;     country: 'SA',

&#x20;     label: 'Awesome Cookie Store',

&#x20;     validate\_merchant\_url: 'https://api.moyasar.com/v1/applepay/initiate',

&#x20;   },

&#x20; });

</script>

```



\## Configuration Keys



Learn more about available configuration keys here \[form configuration.](../references/form-configuration/index.md)



\## Payment Form



\## Apple Pay Payment Flow



```mermaid

sequenceDiagram

&#x20;   participant User

&#x20;   participant Merchant

&#x20;   participant Apple

&#x20;   participant Moyasar



&#x20;   User->>Merchant: Click on Apple Pay Button

&#x20;   Merchant->>Apple: Request Session Validation

&#x20;   Apple->>Merchant: Session Token

&#x20;   Merchant->>User: Session Token

&#x20;   User->>User: Verify Identitiy using TouchID or FaceID

&#x20;   User->>Moyasar: Send Payment Authorization Request

&#x20;   Moyasar-->>User: Authorization Response

```



\## Save Payment ID



This step is optional but \*\*highly recommended\*\* to save the payment ID, which grants you the ability to verify payment details in case your user's connection drops.



To save the payment ID you can provide the \*\*on\_completed\*\* configuration option with an async function.



```javascript title="JS"

Moyasar.init({

&#x20; element: '.mysr-form',

&#x20; amount: 1000,

&#x20; currency: 'SAR',

&#x20; description: 'Coffee Order #1',

&#x20; publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

&#x20; supported\_networks: \['visa', 'mastercard', 'mada'],

&#x20; methods: \['applepay'],

&#x20; apple\_pay: {

&#x20;   country: 'SA',

&#x20;   label: 'Awesome Cookie Store',

&#x20;   validate\_merchant\_url: 'https://api.moyasar.com/v1/applepay/initiate',

&#x20; },

&#x20; on\_completed: async function (payment) {

&#x20;   await savePaymentOnBackend(payment);

&#x20; },

});

```



The method `savePaymentOnBackend` is a placeholder, and you must provide your own custom logic.



\## Step 4: Verify Payment



Once the user has completed the payment and got redirected to your website or app using the `callback\_url`

you provided earlier, the following HTTP query parameters will be appended:



\- `id`

\- `status`

\- `message`



Here is an example:



```http request title="Callback URL"

https://www.my-store.com/payments\_redirect?id=79cced57-9deb-4c4b-8f48-59c124f79688\&status=paid\&message=Succeeded

```



Now fetch the payment using its \*\*id\*\* through our \[fetch API](../../api/payments/02-fetch-payment.api.mdx), and verify

its `status`, `amount`, and `currency` before accepting your user's order or completing any business action.



Next, just show success or failure according to the previous validation.



\---



\## Decrypted Token Payments



\# Apple Pay Decrypted Token Payments



If you decrypt Apple Pay tokens on your own servers, you can send the decrypted card data to Moyasar instead of the

encrypted token.



\## Who is this guide for?



\- Merchants who decrypt Apple Pay payment tokens with their own Apple Pay Payment Processing Certificate.



If you want Moyasar to decrypt the token for you, follow \[Apple Pay Basic Integration](./basic-integration.mdx) or

\[Apple Developer Account](./apple-developer-account.mdx) instead.



\## Before Starting



\- You need your own Apple Developer account and Merchant ID. Tokens created through

&#x20; \[Web Registration](./web-registration.mdx) are encrypted for Moyasar, so you can't decrypt them.

\- Decrypt payment tokens with the private key of the Payment Processing Certificate from your own Merchant ID. You

&#x20; don't need to upload this certificate to Moyasar for this flow.

\- Only tokens with `paymentDataType` `3DSecure` are supported.

\- Once decrypted, your systems hold the card number (DPAN) and cryptogram, so they must be PCI DSS compliant.



\## Create the Payment



Send the decrypted fields in `source` from your backend.



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Secret key



```json title="POST /v1/payments"

{

&#x20; "amount": 1000,

&#x20; "currency": "SAR",

&#x20; "description": "Order #1234",

&#x20; "source": {

&#x20;   "type": "applepay",

&#x20;   "number": "<applicationPrimaryAccountNumber>",

&#x20;   "month": 12,

&#x20;   "year": 28,

&#x20;   "cryptogram": "<onlinePaymentCryptogram>",

&#x20;   "device\_id": "<deviceManufacturerIdentifier>",

&#x20;   "eci": "<eciIndicator>",

&#x20;   "last\_four": "1234"

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 1000,

&#x20;   "currency": "SAR",

&#x20;   "description": "Order #1234",

&#x20;   "source": {

&#x20;     "type": "applepay",

&#x20;     "number": "<applicationPrimaryAccountNumber>",

&#x20;     "month": 12,

&#x20;     "year": 28,

&#x20;     "cryptogram": "<onlinePaymentCryptogram>",

&#x20;     "device\_id": "<deviceManufacturerIdentifier>",

&#x20;     "eci": "<eciIndicator>",

&#x20;     "last\_four": "1234"

&#x20;   }

&#x20; }'

```



`amount` is in the smallest currency unit, so `1000` is SAR 10.00.



\## Field Mapping



| Moyasar field       | Decrypted Apple Pay field                                         | Required | Notes                                                                                                                  |

| ------------------- | ----------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |

| `source.number`     | `applicationPrimaryAccountNumber`                                 | Yes      |                                                                                                                        |

| `source.month`      | Third and fourth digits of `applicationExpirationDate` (`YYMMDD`) | Yes      | Integer from 1 to 12.                                                                                                  |

| `source.year`       | First two digits of `applicationExpirationDate` (`YYMMDD`)        | Yes      | Two or four digits.                                                                                                    |

| `source.cryptogram` | `paymentData.onlinePaymentCryptogram`                             | Yes      | Base64, up to 64 characters.                                                                                           |

| `source.device\_id`  | `deviceManufacturerIdentifier`                                    | Yes      | 8 to 16 digits. Sent to the acquirer as the token requestor ID, so pass the decrypted value unchanged.                 |

| `source.eci`        | `paymentData.eciIndicator`                                        | No       | One of `00`, `01`, `02`, `05`, `06`, `07`. Omit it when the decrypted payload has no value.                            |

| `source.last\_four`  | Last four digits of `paymentMethod.displayName`                   | No       | Comes from the unencrypted part of the Apple Pay token. Moyasar returns it as `source.number` in the payment response. |



The full request schema is listed as `ApplePayDecryptTokenRequest` in

\[Create Payment](../../api/payments/01-create-payment.api.mdx).



\## Processing Rules



\- Each cryptogram can be used only once. Create the payment right after decrypting, and get a new Apple Pay token for

&#x20; every payment and every retry.

\- There is no 3-D Secure redirect. The response is final: `status` is `paid` on success, or `failed` with the reason in

&#x20; `source.message`. See \[Payment Status Reference](../../api/payments/payment-status-reference.md).

\- By default, payments are accepted only with ECI `02`, `05` or `07`. Other values fail with

&#x20; `BLOCKED: Authentication failed or not permitted (ECI xx)`.

\- The acquirer receives `source.device\_id` as the token requestor ID, and there is no separate field for it. If the

&#x20; payment fails with `INVALID\_DATA: paymentInformation.tokenizedCard.requestorId`, check that `device\_id` matches

&#x20; `deviceManufacturerIdentifier` in the decrypted token.

\- Never log or store the decrypted card number or cryptogram, and send them only over HTTPS.



\---



\## Mobile SDKs



With Moyasar you can accept Apple Pay payments on many platforms including native and hybrid mobile application.



\## Available SDKs



Here is the available list of SDKs that offer Apple Pay support:



\- \[iOS SDK](../../sdk/ios/installation.mdx)

\- \[Flutter SDK](../../sdk/flutter/installation.mdx)

\- \[React Native SDK](../../sdk/react-native/installation.mdx)



\---



\## Testing



Moyasar provides a sandbox environment for testing Apple Pay payments. This allows you to test your integration and ensure that everything is working correctly before going live with actual payments.



Unlike card payments where you enter different cards to simulate the result, testing Apple Pay is based on the

sent amount to Moyasar API. Different amounts will result into different results.



There are no test cards for Apple Pay. A real card must be added to an Apple Pay Wallet to test Apple Pay payments.

Make sure to use the test environment API keys when testing Apple Pay payments.



\## Test Amounts



| Amount (Minor Unit) | Amount (SAR)       | Status     | Message                            | Response Code |

| ------------------- | ------------------ | ---------- | ---------------------------------- | ------------- |

| 20000 to 30000      | 200.00 to 300.00   | \*\*paid\*\*   | APPROVED                           | 00            |

| 100000 to 110000    | 1000.00 to 1100.00 | \*\*failed\*\* | UNSPECIFIED FAILURE                | 99            |

| 110100 to 120000    | 1101.00 to 1200.00 | \*\*failed\*\* | INSUFFICIENT FUNDS                 | 51            |

| 120100 to 130000    | 1201.00 to 1300.00 | \*\*failed\*\* | DECLINED: LOST CARD                | 41            |

| 130100 to 140000    | 1301.00 to 1400.00 | \*\*failed\*\* | DECLINED                           | 05            |

| 140100 to 150000    | 1401.00 to 1500.00 | \*\*failed\*\* | DECLINED: EXPIRED CARD             | 54            |

| 150100 to 160000    | 1501.00 to 1600.00 | \*\*failed\*\* | DECLINED: EXCEEDS WITHDRAWAL LIMIT | 61            |

| 160100 to 170000    | 1601.00 to 1700.00 | \*\*failed\*\* | DECLINED: STOLEN CARD              | 43            |



:::note



Moyasar accepts payment amount in the minor current unit (e.g. cents), and the test environment uses this amount

to return different results.



:::



:::tip



Using any other amount range than the stated above will result in the payment failing.



:::



\---



\## Web Registration



Web Registration is a feature provided by Moyasar that allows merchants to enable Apple Pay on the web without

the need for an Apple Developer account.



The merchant will register their domain name with Moyasar and use the

\[Request Apple Pay Session](../../api/other/apple-pay/request-apple-pay-session.mdx) to initialize the payment session.



:::note



This feature is for Web implementations only. For mobile you must have an active Apple Developer

Account and setup the payment processing certificate by following the guide

\[Apple Developer Account](./apple-developer-account.mdx).



:::



\## Login Into Dashboard



Login into your account on \[Moyasar Dashboard](https://dashboard.moyasar.com) then navigate through \*\*Settings\*\*

to the \*\*Apple Pay Domains\*\* page.



\## Add Domain Name



Adding the domain name is an easy task, but you must first get the correct hostname that your Apple Pay payment

will start from.



Note that if your website is hosted on a sub-domain name, you must use that name. For example, if your store

is hosted on `store.company.com` then you must register this domain name instead of `company.com`.



\## Upload Verification File



Once you have added your domain name, please download the verification file by clicking on the

\*\*Download Association\*\* button.



This file contains a special text that Apple will use for validating that you actually own and operate the domain just

added.



You must upload this file on your server on the path `/.well-known/apple-developer-merchantid-domain-association`

\*\*without any extension\*\*.



:::warning



Adding extensions like `.txt` or `.data` to the file name will result in failure when trying to

validate the domain name.



:::



:::tip



The `.well-known` directory is not enabled or prohibited by some web servers, please refer to your web server

operation manual to allow public access to `.well-known` for the validation process.



:::



If you have uploaded the file on your web server correctly, try to visit it using your favorate web browser:



!\[Association file opened in a web browser](/assets/dashboard/web-registration/association-file.png).



\## Validate + Register the Domain



Once you have uploaded file correctly, you need now to do the following steps:



\- Click on \*\*Validate\*\*: this will allow us to validate that you have uploaded the file correctly.

\- Click on \*\*Register\*\*: we will ask Apple to validate again and register the domain name to be used with Apple Pay.



\## Register the Domain



Once you have registered the domain name, your screen should look like something like this:





\---



\## 5-Minute Integration(Card-payments)



\# 5-Minute Integration



Use this guide to accept \*\*mada\*\*, \*\*Visa\*\*, \*\*Mastercard\*\*, \*\*American Express\*\*, and \*\*UnionPay\*\* in minutes using \*\*Moyasar Form\*\*.



\## Before You Start



Before integration, prepare these requirements:



1\. \*\*Moyasar account and test mode\*\*



&#x20;  - Create an account on the \[dashboard](https://dashboard.moyasar.com/register/new).

&#x20;  - Start with \*\*test mode\*\* first so you can validate your flow safely before going live.



2\. \*\*API keys (important difference)\*\*



&#x20;  - Copy your \*\*publishable key\*\* (`pk\_test\_...`) for frontend form initialization.

&#x20;  - Keep your \*\*secret key\*\* (`sk\_test\_...`) for backend verification only.

&#x20;  - Never expose `sk\_\*` in browser code, HTML, or mobile apps.

&#x20;  - Learn more here: \[Get your API keys](../dashboard/get-your-api-keys.md).



3\. \*\*Callback URL\*\*



&#x20;  - Prepare a callback page on your website (for example: `https://example.com/payment-result`).

&#x20;  - This page receives the payment `id` in the query string after redirect.

&#x20;  - Your backend should use this `id` to fetch and verify payment details before confirming the order.



4\. \*\*Basic security checklist\*\*

&#x20;  - Use HTTPS.

&#x20;  - Verify payment server-side (`status`, `amount`, `currency`) and do not trust redirect alone.

&#x20;  - Save payment IDs for reconciliation and support.



\## Step 1: Add Moyasar Form Assets



Place the following tags in your page `<head>`:



\## Step 2: Add Payment Container



```html title="HTML"



```



\## Step 3: Initialize the Form



```html title="HTML"

<script>

&#x20; Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   amount: 1000, // 10.00 SAR (smallest currency unit)

&#x20;   currency: 'SAR',

&#x20;   description: 'Order #1001',

&#x20;   publishable\_api\_key: 'pk\_test\_xxxxxxxxxxxxxxxxx',

&#x20;   callback\_url: 'https://example.com/payment-result',

&#x20;   methods: \['creditcard'],

&#x20;   supported\_networks: \['mada', 'visa', 'mastercard', 'amex', 'unionpay'],

&#x20; });

</script>

```



\## Step 4: Verify Payment on Callback



After redirect, read the `id` query parameter from your callback URL, then fetch the payment from your backend and verify:



\- `status` is `paid`

\- `amount` matches your order amount

\- `currency` matches your order currency



Use the payment API here: \[Fetch payment](../../api/payments/02-fetch-payment.api.mdx)



Example backend verification:



```javascript

const paymentId = req.query.id;



const response = await fetch(`https://api.moyasar.com/v1/payments/${paymentId}`, {

&#x20; headers: {

&#x20;   Authorization: `Basic ${Buffer.from('sk\_test\_xxx:').toString('base64')}`,

&#x20; },

});



const payment = await response.json();



if (payment.status === 'paid' \&\& payment.amount === 1000 \&\& payment.currency === 'SAR') {

&#x20; // Mark order as paid

}

```



```python



payment\_id = request.args.get("id")

response = requests.get(

&#x20;   f"https://api.moyasar.com/v1/payments/{payment\_id}",

&#x20;   auth=("sk\_test\_xxx", ""),

)

payment = response.json()



if payment\["status"] == "paid" and payment\["amount"] == 1000 and payment\["currency"] == "SAR":

&#x20;   # Mark order as paid

&#x20;   pass

```



```php

<?php

$paymentId = $\_GET\['id'] ?? null;



$ch = curl\_init("https://api.moyasar.com/v1/payments/" . $paymentId);

curl\_setopt($ch, CURLOPT\_RETURNTRANSFER, true);

curl\_setopt($ch, CURLOPT\_USERPWD, "sk\_test\_xxx:");

$result = curl\_exec($ch);

curl\_close($ch);



$payment = json\_decode($result, true);



if (

&#x20; $payment\['status'] === 'paid' \&\&

&#x20; $payment\['amount'] === 1000 \&\&

&#x20; $payment\['currency'] === 'SAR'

) {

&#x20; // Mark order as paid

}

```



```ruby

require "net/http"

require "json"



payment\_id = params\[:id]

uri = URI("https://api.moyasar.com/v1/payments/#{payment\_id}")

request = Net::HTTP::Get.new(uri)

request.basic\_auth("sk\_test\_xxx", "")



response = Net::HTTP.start(uri.hostname, uri.port, use\_ssl: true) { |http| http.request(request) }

payment = JSON.parse(response.body)



if payment\["status"] == "paid" \&\& payment\["amount"] == 1000 \&\& payment\["currency"] == "SAR"

&#x20; # Mark order as paid

end

```



\## Go Live Checklist



\- Replace `pk\_test\_...` with your live key `pk\_live\_...`

\- Make sure your website runs on \*\*HTTPS\*\*

\- Never trust frontend redirect alone; always verify server-side

\- Store payment IDs in your order records for auditing and support



\---



\## Basic Integration(Card-payments)



\# Basic Integration



This page will guide you to accept \*\*mada\*\*, \*\*Visa\*\*, \*\*Mastercard\*\*, \*\*American Express\*\*, and \*\*UnionPay\*\* payments using our

Payment Form Javascript library.



:::tip

To have your own backend approve each charge before the card is collected, create a

\[payment intent](../payment-intents/overview.mdx) and let the form fulfill it. The form

integration below is otherwise the same.

:::



\## Before Starting



Before you start accepting credit/debit card payments, make sure you complete these steps first:



1\. Sign up for a Moyasar account on our \[dashboard.](https://dashboard.moyasar.com/register/new)

2\. \[Get your publishable API key ](../dashboard/get-your-api-keys.md)to authenticate your form payment requests.

3\. Review the Moyasar form configuration \[here](../references/form-configuration/index.md).



\## Including Moyasar Form



Moyasar Form is a lightweight Javascript library that will take care of creating the payment components within your

website using a modern and responsive design.



You can start the integration by including the following tags within the `<head>` tag of your page:



\## Initiating the Payment Form



Once you decide on a good place for the form, add an empty `` tag and then invoke the `init` method on

the global `Moyasar` class.



```html title="HTML"



<script>

&#x20; Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   // Amount in the smallest currency unit.

&#x20;   // For example:

&#x20;   // 10 SAR = 10 \* 100 Halalas

&#x20;   // 10 KWD = 10 \* 1000 Fils

&#x20;   // 10 JPY = 10 JPY (Japanese Yen does not have fractions)

&#x20;   amount: 1000,

&#x20;   currency: 'SAR',

&#x20;   description: 'Coffee Order #1',

&#x20;   publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

&#x20;   callback\_url: 'https://moyasar.com/thanks',

&#x20;   supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20;   methods: \['creditcard'],

&#x20; });

</script>

```



\## Configuration Keys



| Field                 | Description                                                                                                                                                                                             |

| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

| `amount`              | Payment amount which should be positive integer representing the smallest currency unit (e.g., 100 Halala to charge 1.00 SAR or 100 to charge ¥100, a zero-decimal currency). The minimum value is 100. |

| `currency`            | 3-letter \[ISO Code](https://en.wikipedia.org/wiki/ISO\_4217) for currency. E.g., `SAR`, `CAD`.                                                                                                           |

| `description`         | An arbitrary string that you can attach to a payment object. Payment description is only for your reference and it is \*\*not\*\* displayed to your users.                                                  |

| `publishable\_api\_key` | Your publishable API key, learn more on how to get the key \[here.](../dashboard/get-your-api-keys.md)                                                                                                   |

| `callback\_url`        | URL of your website page to be redirected to after the customer completes a transaction. (e.g., `https://example.com/orders`).                                                                          |

| `methods`             | This is used to enable and disable payment methods on the form. By default, all the methods are enabled \*\*creditcard\*\*, \*\*applepay\*\* and \*\*stcpay\*\*.                                                    |



Learn more about available configuration keys here \[form configuration.](../references/form-configuration/index.md)



\## Payment Form



\## Save Payment ID



This step is optional but \*\*highly recommended\*\* to save the payment ID before redirecting the user to 3-D Secure,

which grants you the ability to verify payment details in case your user's connection drops.



To save the payment ID you can provide the \*\*on\_completed\*\* configuration option with an async function.



```jsx title="JS"

Moyasar.init({

&#x20; element: '.mysr-form',

&#x20; amount: 1000,

&#x20; currency: 'SAR',

&#x20; description: 'Coffee Order #1',

&#x20; publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

&#x20; callback\_url: 'https://moyasar.com/thanks',

&#x20; supported\_networks: \['visa', 'mastercard', 'mada'],

&#x20; methods: \['creditcard'],

&#x20; on\_completed: async function (payment) {

&#x20;   await savePaymentOnBackend(payment);

&#x20; },

});

```



The method `savePaymentOnBackend` is a placeholder, and you must provide your own custom logic.



\## Step 4: Verify Payment



After the user completes the payment and is redirected to your website or app via the previously provided `callback\_url`, the `id` will be appended as an HTTP query parameter.



Here is an example:



```http request title="Callback URL"

https://www.my-store.com/payments\_redirect?id=79cced57-9deb-4c4b-8f48-59c124f79688

```



Now fetch the payment using its \*\*id\*\* through our \[fetch API](../../api/payments/02-fetch-payment.api.mdx), and verify

its `status`, `amount`, and `currency` before accepting your user's order or completing any business action.



Next, just show success or failure according to the previous validation.



\## Payment Flow



```mermaid

sequenceDiagram

&#x20;participant C as Cardholder

&#x20;participant S as Store

&#x20;participant M as Moyasar

&#x20;participant I as Issuing Bank

&#x20;participant A as Accuring Bank



&#x20;C ->> M: POST /v1/payments (by Payment Form)



&#x20;M ->> I: Request bank 3D secure challenge



&#x20;I -->> M: Returns 3D secure challenge URL



&#x20;M -->> C: Redirect cardholder to 3D secure challenge URL



&#x20;C ->> I: Accept's challenge



&#x20;I -->> M: Returns authentication response



&#x20;M ->> A: Requests to authorize the amount



&#x20;A -->> M: Returns authorization result



&#x20;M -->> C: Redirect to URL in callback\_url store.com/thanks?id=d2i1...



&#x20;C ->> S: Requests to view the page



&#x20;S ->> M: GET v1/payments/d2i1... to verify payment



&#x20;M -->> S: {"id":"d2i1...", "amount":"100", ....}



&#x20;S -->>C: Show page to cardholder

```



\---



\## Custom UI



This guide walks you through implementing your own card payment form with custom HTML code. We recommend following

this guide only if the integration provided by our payment form does not meet your requirements,

For more information about the payment form please checkout \[Basic Integration](basic-integration).



\## Overview



In this guide, we'll see how to set up a basic payment form to accept credit/debit card payments. The payment flow will

be as follows:



\- Tokenize card information temporarely.

\- Use generated token to start the payment.

\- Redirect user to 3DS page.

\- Validate payment result.



\## Before Starting



Before you start the integration process, make sure you complete these steps:



1\. Sign up for a Moyasar test account at \[Moyasar's Dashboard.](https://dashboard.moyasar.com)

2\. \[Get your API Key ](../dashboard/get-your-api-keys.md)To authenticate your API request.



For more details about used APIs in this tutorial, please refer to \[Moyasar API Docs](../../api/api-introduction.md)



Due to security considerations, you are not allowed to post user details to your own server and the tokenization process

must be started from the client browser directly against Moyasar API.



\## Integrate Your Payment Form



We need to create a simple HTML form having two different sets of input fields:



\- `Hidden` input fields are required to authenticate the tokenization request.

\- Visible input fields for user-related data.



Here is the specification of the required data and fields to be included in the submission:



\### Step 1: Connect the HTML Payment Form



First, set your form’s action attribute to payment create endpoint URL, and set the method attribute to `POST`



```html

<form action="https://api.moyasar.com/v1/tokens" method="POST">

&#x20; <button type="submit">Pay</button>

</form>

```



You are not allowed to use any other action other than the one indicated earlier.



\### Step 2: Include Authentication Fields



Next, we need to include some required `hidden` fields for the tokenization process, which are:



\- `publishable\_api\_key`: used to identify the merchant account and is safe to include in frontend code. To learn more, check out the \[Authentication](../../api/authentication.mdx) guide.

\- `save\_only`: this fields must be set to `true` to indicate for the server that this is a checkout token.



Here are the HTML elements need to be added:



```html

<input type="hidden" name="publishable\_api\_key" value="your\_publishable\_api\_key\_here" />

<input type="hidden" name="save\_only" value="true" />

```



\### Step 3: Include Payment Details Fields



Finally, we need a few visible elements to allow users to enter their payment details. Here are the required fields for credit card payments:



\- `name` for the card holder name.

\- `number` for the card number.

\- `month` for the card expiry month.

\- `year` for the card expiry year.

\- `cvc` for the card security value CVC/CVV.



\### Final Code



```html

<form

&#x20; id="moyasar-token-form"

&#x20; accept-charset="UTF-8"

&#x20; action="https://api.moyasar.com/v1/tokens"

&#x20; method="POST">

&#x20; <input type="hidden" name="publishable\_api\_key" value="your\_publishable\_api\_key\_here" />

&#x20; <input type="hidden" name="save\_only" value="true" />



&#x20; <input type="text" name="name" />

&#x20; <input type="text" name="number" />

&#x20; <input type="text" name="month" />

&#x20; <input type="text" name="year" />

&#x20; <input type="text" name="cvc" />



&#x20; <button id="moyasar-payment-button" type="submit">Purchase</button>

</form>

```



\## Starting Payment



To start the payment process, we must control the HTML form to create the token then start the payment process from

the merchant backend.



The following Javascript code will create the token then pass it to the backend code to start the payment:



```javascript

async function initiatePayment(event) {

&#x20; // This line is crucial to prevent the default form behaviour

&#x20; event.preventDefault();



&#x20; const form = document.getElementById('moyasar-token-form');

&#x20; const tokenData = Object.fromEntries(new FormData(form));



&#x20; // Create temporary checkout token

&#x20; let response = await fetch('https://api.moyasar.com/v1/tokens', {

&#x20;   method: 'post',

&#x20;   headers: {

&#x20;     'Content-Type': 'application/json',

&#x20;   },

&#x20;   body: JSON.stringify(tokenData),

&#x20; });



&#x20; response = await response.json();



&#x20; // Send token to merchant backend

&#x20; let backendResponse = await fetch('https://mystore.example.com/initiate-payment', {

&#x20;   method: 'post',

&#x20;   headers: {

&#x20;     'Content-Type': 'application/json',

&#x20;   },

&#x20;   body: JSON.stringify({

&#x20;     // You can add any other information related to your business logic here.

&#x20;     token: response.token,

&#x20;   }),

&#x20; });



&#x20; backendResponse = await backendResponse.json();



&#x20; // Redirect the user to payment page

&#x20; window.location.href = backendResponse.transaction\_url;

}



document.addEventListener('DOMContentLoaded', () => {

&#x20; document

&#x20;   .getElementById('moyasar-payment-button')

&#x20;   .addEventListener('click', (e) => initiatePayment(e));

});

```



The previous Javascript code \*\*assumes\*\* you have your backend on `https://mystore.example.com`. Your backend must provide

an endpoint (e.g. `/initiate-payment`) for starting the payment process as follows:



&#x20;   ```php

&#x20;   <?php



&#x20;   namespace App\\Http\\Controllers;



&#x20;   use Illuminate\\Http\\Request;

&#x20;   use Illuminate\\Support\\Facades\\Http;



&#x20;   class PaymentController extends Controller

&#x20;   {

&#x20;       public function initiatePayment(Request $request)

&#x20;       {

&#x20;           // Assuming you have an Order model where we will check if the order exists first

&#x20;           $order = Order::where('number', $request->input('order\_number'))->first();



&#x20;           if (! ($order \&\& $order-payable())) {

&#x20;               return response()

&#x20;                   ->json(\['message' => 'Invalid order'])

&#x20;                   ->setStatusCode(400);

&#x20;           }



&#x20;           $response = Http::asJson()

&#x20;               ->withBasicAuth('pk\_live\_123', '')

&#x20;               ->post('https://api.moyasar.com/v1/payments', \[

&#x20;                   'amount' => 100,

&#x20;                   'currency' => 'SAR',

&#x20;                   'description' => 'Test Payment',

&#x20;                   'callback\_url' => 'https://mystore.example.com/payment-return',

&#x20;                   'source' => \[

&#x20;                       'type' => 'token',

&#x20;                       'token' => $request->input('token')

&#x20;                   ]

&#x20;               ])

&#x20;               ->throw()

&#x20;               ->json();



&#x20;           if ($response\['status'] != 'initiated') {

&#x20;               return response()

&#x20;                   ->json(\['message' => 'Payment cannot be initiated: ' . $response\['source']\['message']])

&#x20;                   ->setStatusCode(400);

&#x20;           }



&#x20;           return response()->json(\[

&#x20;               'transaction\_url' => $response\['source']\['transaction\_url']

&#x20;           ]);

&#x20;       }

&#x20;   }

&#x20;   ```



&#x20;   ```ruby

&#x20;   require 'mint\_http'



&#x20;   class PaymentsController < ApplicationController

&#x20;     def initiate\_payment

&#x20;       # Assuming you have an Order model where we will check if the order exists first

&#x20;       order = Order.find\_by(number: params\[:order\_number])

&#x20;       unless order \&\& order.payable?

&#x20;         render json: { message: 'Invalid order' }, status: :bad\_request and return

&#x20;       end



&#x20;       response = MintHttp

&#x20;         .accept\_json

&#x20;         .basic\_auth('pk\_live\_123')

&#x20;         .post('https://api.moyasar.com/v1/payments', {

&#x20;           amount: 100,

&#x20;           currency: 'SAR',

&#x20;           description: 'Test Payment',

&#x20;           callback\_url: 'https://mystore.example.com/payment-return',

&#x20;           source: {

&#x20;             type: 'token',

&#x20;             token: params\[:token]

&#x20;           }

&#x20;         })

&#x20;         .raise!

&#x20;         .json



&#x20;       if response\['status'] != 'initiated'

&#x20;         render json: { message: "Payment cannot be initiated: #{response\['source']\['message']}" }, status: :bad\_request

&#x20;       else

&#x20;         render json: { transaction\_url: response\['source']\['transaction\_url'] }

&#x20;       end

&#x20;     end

&#x20;   end

&#x20;   ```



&#x20;   ```js

&#x20;   const axios = require('axios');



&#x20;   const initiatePayment = async (req, res) => {

&#x20;     const { order\_number, token } = req.body;



&#x20;     // Assuming Order is a mongoose model or equivalent ORM

&#x20;     const order = await Order.findOne({ number: order\_number });

&#x20;     if (! (order \&\& order.isPayable())) {

&#x20;       return res.status(400).json({ message: 'Invalid order' });

&#x20;     }



&#x20;     try {

&#x20;       const response = await axios.post('https://api.moyasar.com/v1/payments', {

&#x20;         amount: 100,

&#x20;         currency: 'SAR',

&#x20;         description: 'Test Payment',

&#x20;         callback\_url: 'https://mystore.example.com/payment-return',

&#x20;         source: {

&#x20;           type: 'token',

&#x20;           token: token,

&#x20;         },

&#x20;       }, {

&#x20;         auth: {

&#x20;           username: 'pk\_live\_123',

&#x20;           password: '',

&#x20;         },

&#x20;         headers: {

&#x20;           'Content-Type': 'application/json',

&#x20;         },

&#x20;       });



&#x20;       if (response.data.status !== 'initiated') {

&#x20;         return res.status(400).json({

&#x20;           message: `Payment cannot be initiated: ${response.data.source.message}`,

&#x20;         });

&#x20;       }



&#x20;       res.json({ transaction\_url: response.data.source.transaction\_url });

&#x20;     } catch (error) {

&#x20;       res.status(500).json({ message: 'Something went wrong', error: error.message });

&#x20;     }

&#x20;   };



&#x20;   module.exports = { initiatePayment };

&#x20;   ```



:::note



Backend code provided here is only an example and might not be the same backend you are using. You may need to change

or adjust the code in order for it to run within your environment.



:::



:::warning



Error handling is intentionally left out of the previous code examples and it is your responsibility to handle error

cases that might arise.



Here is a non-exhaustive list of error cases:



\- Creating token might return a validation or business error 4xx.

\- Creating payment might return a validation or business error 4xx or might return a payment that has status `failed`.



:::



\### Verify the Payment



Once the user has completed the payment, they are redirected back to your website or app using the

`callback\_url` you provided earlier and the following HTTP query parameters will be appended:



\- \*\*id\*\*

\- \*\*status\*\*

\- \*\*message\*\*



```none

https://www.my-store.com/payments\_redirect?id=79cced57-9deb-4c4b-8f48-59c124f79688\&status=paid\&message=Succeeded

```



Fetch the payment using its \*\*ID\*\* through the API, and verify its status, amount, and currency before accepting or placing any user's purchase or, using the ID we have saved in the Javascript example, perform the same verifications.



\---



\## Mobile SDKs(Card-payments)



With Moyasar you can accept payments on many platforms including native and hybrid mobile application.



\## Available SDKs



Here is the available list of SDKs we offer:



\- \[iOS SDK](../../sdk/ios/installation.mdx)

\- \[Android SDK](../../sdk/android/installation.mdx)

\- \[Flutter SDK](../../sdk/flutter/installation.mdx)

\- \[React Native SDK](../../sdk/react-native/installation.mdx)



\---



\## Test Cards



Moyasar provides a sandbox environment for testing credit card payments without the need to have a live account

or use real card numbers. This allows you to test your integration and ensure that everything is

working correctly before going live with actual payments.



\## Before You Start



You can use any of the cards below to simulate different payment scenarios.



:::warning

Using any card that is not listed below will result in a failed payment.

:::



\## Card Info



The following fields must contain syntactically correct values:



| Field | Value                                        |

| ----- | -------------------------------------------- |

| Name  | Use any name made of at least two words      |

| Year  | Any future year                              |

| Month | Any future month relative the expiry year    |

| CVC   | Any Three digits code (Four digits for Amex) |



\## Mada



| Card Number        | Status     | Message                            | Response Code | 3DS Note |

| ------------------ | ---------- | ---------------------------------- | ------------- | -------- |

| `4201320111111010` | \*\*paid\*\*   | APPROVED                           | 00            | ----     |

| `4201320000013020` | \*\*failed\*\* | UNSPECIFIED FAILURE                | 99            | ----     |

| `4201320000311101` | \*\*failed\*\* | INSUFFICIENT FUNDS                 | 51            | ----     |

| `4201320131000508` | \*\*failed\*\* | DECLINED: LOST CARD                | 41            | ----     |

| `4201321234411220` | \*\*failed\*\* | DECLINED                           | 05            | ----     |

| `4201322267774310` | \*\*failed\*\* | DECLINED: EXPIRED CARD             | 54            | ----     |

| `4201326324640570` | \*\*failed\*\* | DECLINED: EXCEEDS WITHDRAWAL LIMIT | 61            | ----     |

| `4201321144311528` | \*\*failed\*\* | DECLINED: STOLEN CARD              | 43            | ----     |



\## Visa



| Card Number        | Status     | Message                                                                                                      | Response Code | 3DS Note                                |

| ------------------ | ---------- | ------------------------------------------------------------------------------------------------------------ | ------------- | --------------------------------------- |

| `4111118250252531` | \*\*failed\*\* | 3DS: attempted but not available, please ensure that you have enabled Online Purchase from your bank portal. | ----          | ECI 06                                  |

| `4111114005765430` | \*\*paid\*\*   | APPROVED                                                                                                     | 00            | Frictionless Authentication             |

| `4111111111111111` | \*\*paid\*\*   | APPROVED                                                                                                     | 00            | ----                                    |

| `4111113343111067` | \*\*failed\*\* | 3DS service error occurred.                                                                                  | ----          | 3DS fails during enrollement check      |

| `4111116611600661` | \*\*failed\*\* | The card is not enrolled in 3DS service.                                                                     | ----          | ----                                    |

| `4111112205628150` | \*\*failed\*\* | 3DS service error occurred.                                                                                  | ----          | 3DS fails during authentication attempt |

| `4111115784228433` | \*\*failed\*\* | The authentication attempt was rejected by the issuer bank.                                                  | ----          | ----                                    |

| `4111115620358287` | \*\*failed\*\* | The authentication is unavailable, please try again later or contact issuer bank if problem persisted.       | ----          | ----                                    |

| `4123120000000000` | \*\*failed\*\* | UNSPECIFIED FAILURE                                                                                          | 99            | ----                                    |

| `4123120001090000` | \*\*failed\*\* | INSUFFICIENT FUNDS                                                                                           | 51            | ----                                    |

| `4123450131000508` | \*\*failed\*\* | DECLINED: LOST CARD                                                                                          | 41            | ----                                    |

| `4123120001090109` | \*\*failed\*\* | DECLINED                                                                                                     | 05            | ----                                    |

| `4123128518640738` | \*\*failed\*\* | DECLINED: EXPIRED CARD                                                                                       | 54            | ----                                    |

| `4123123033308648` | \*\*failed\*\* | DECLINED: EXCEEDS WITHDRAWAL LIMIT                                                                           | 61            | ----                                    |

| `4123125276780003` | \*\*failed\*\* | DECLINED: STOLEN CARD                                                                                        | 43            | ----                                    |



\## Mastercard



| Card Number        | Status     | Message                            | Response Code | 3DS Note |

| ------------------ | ---------- | ---------------------------------- | ------------- | -------- |

| `5421080101000000` | \*\*paid\*\*   | APPROVED                           | 00            | ----     |

| `5105105105105100` | \*\*failed\*\* | UNSPECIFIED FAILURE                | 99            | ----     |

| `5457210001000092` | \*\*failed\*\* | INSUFFICIENT FUNDS                 | 51            | ----     |

| `5204010101000000` | \*\*failed\*\* | DECLINED: LOST CARD                | 41            | ----     |

| `5204730000002514` | \*\*failed\*\* | DECLINED                           | 05            | ----     |

| `5105107550274126` | \*\*failed\*\* | DECLINED: EXPIRED CARD             | 54            | ----     |

| `5105106475101067` | \*\*failed\*\* | DECLINED: EXCEEDS WITHDRAWAL LIMIT | 61            | ----     |

| `5105107304607225` | \*\*failed\*\* | DECLINED: STOLEN CARD              | 43            | ----     |



\## American Express



| Card Number       | Status     | Message                            | Response Code | 3DS Note |

| ----------------- | ---------- | ---------------------------------- | ------------- | -------- |

| `340000000900000` | \*\*paid\*\*   | APPROVED                           | 00            | ----     |

| `371111111111114` | \*\*failed\*\* | UNSPECIFIED FAILURE                | 99            | ----     |

| `340033000000000` | \*\*failed\*\* | INSUFFICIENT FUNDS                 | 51            | ----     |

| `340012340501000` | \*\*failed\*\* | DECLINED: LOST CARD                | 41            | ----     |

| `340033000000133` | \*\*failed\*\* | DECLINED                           | 05            | ----     |

| `340000018441278` | \*\*failed\*\* | DECLINED: EXPIRED CARD             | 54            | ----     |

| `340000753060788` | \*\*failed\*\* | DECLINED: EXCEEDS WITHDRAWAL LIMIT | 61            | ----     |

| `340000418501838` | \*\*failed\*\* | DECLINED: STOLEN CARD              | 43            | ----     |



\## UnionPay



| Card Number        | Status     | Message                            | Response Code | 3DS Note |

| ------------------ | ---------- | ---------------------------------- | ------------- | -------- |

| `6200000000000005` | \*\*paid\*\*   | APPROVED                           | 00            | ----     |

| `6200000000000013` | \*\*failed\*\* | UNSPECIFIED FAILURE                | 99            | ----     |

| `6200000000000021` | \*\*failed\*\* | INSUFFICIENT FUNDS                 | 51            | ----     |

| `6200000000000039` | \*\*failed\*\* | DECLINED: LOST CARD                | 41            | ----     |

| `6200000000000047` | \*\*failed\*\* | DECLINED                           | 05            | ----     |

| `6200000000000054` | \*\*failed\*\* | DECLINED: EXPIRED CARD             | 54            | ----     |

| `6200000000000062` | \*\*failed\*\* | DECLINED: EXCEEDS WITHDRAWAL LIMIT | 61            | ----     |

| `6200000000000070` | \*\*failed\*\* | DECLINED: STOLEN CARD              | 43            | ----     |



\---



\## Coupons



Moyasar provides a powerful feature for merchants to offer discounts through \*\*Coupons\*\*. This allows merchants to define specific rules for coupon eligibility, which are then automatically checked during the payment process. If a coupon is applicable, it will be applied to the payment, reducing the total amount according to the discount defined by the merchant.



The following section outlines how to set up and apply coupons using the Moyasar API, including the required parameters and a step-by-step guide on how the coupon is processed.



\## Creating a Coupon



Merchants cannot create coupons directly by themselves. Instead, they must provide the following information to Moyasar, who will handle the coupon creation process:



\- \*\*Name\*\*: A human-readable name to identify the coupon.

\- \*\*Code\*\*: A machine-readable identifier for the coupon, for example, `RAJHI15`. This code is for reference only and is not used by customers to apply the coupon.

\- \*\*Discount Percentage\*\*: A value from 1% to 100% indicating the discount to be applied.

\- \*\*Max Discount\*\*: The cap for the discount, for example, `50 SAR`.

\- \*\*Start Day\*\*: The start date for when the coupon becomes valid.

\- \*\*End Day\*\*: The end date for when the coupon expires.

\- \*\*BIN List\*\*: A list of BINs (Bank Identification Numbers) that the coupon applies to.

&#x20; - Note: Physical card and Apple Pay BINs are different, so you’ll need to get both from your card issuer.



\## How Coupons Are Applied



Let’s suppose you have a coupon with the following details:



\- \*\*Coupon Name\*\*: `RAJHI15`

\- \*\*Discount Percentage\*\*: 15%

\- \*\*Max Discount\*\*: 150 SAR

\- \*\*Applicable BIN List\*\*: `48478312`, `50696822`



Please note that the coupon will only be applied if the current date falls within the valid range (between the Start Day and End Day) set for the coupon. For the sake of this example, we will not mention the Start Day and End Day, but they are taken into account when applying the coupon.



If a payment matches the coupon criteria, such as having a valid BIN and being within the applicable date range, the coupon will be applied, and the payment amount will be reduced based on the defined discount.



Now, let’s suppose you make a payment using a \*\*credit card or Apple Pay\*\* with a card BIN starting with `48478312`. If this BIN is on the coupon's applicable list, the coupon will be applied.



In this case, the payment amount was `2000.00` SAR. When the coupon is applied, `300.00` SAR is deducted from the full amount, but only `150.00` SAR is actually deducted because the coupon has a maximum discount cap of `150.00` SAR.



The payment response metadata would look like this:



```json

{

&#x20; "#coupon\_id": "7848a897-10e7-4977-b719-81884d4cc999",

&#x20; "#coupon\_code": "RAJHI15",

&#x20; "#coupon\_discount": 15,

&#x20; "#coupon\_original\_amount": 200000,

&#x20; "#coupon\_max\_discount\_amount": 15000

}

```



:::warning\[Important]

When the merchant receives the payment response, they must check whether a coupon has been applied and update the order in their system accordingly. Failing to do so will result in inconsistencies in their records and the payment gateway.

:::



\## BIN Ranges



Please note that each source has a different BIN range for the same card product, for example, the same exact mada card from a local Saudi issuer has the BIN ranges for:



\- \*\*Card\*\*: 48478312

\- \*\*Apple Pay\*\*: 50696822



\## Coupon Flow



```mermaid

sequenceDiagram

&#x20;   Merchant->>Moyasar API: Payment Request

&#x20;   Moyasar API->>Moyasar API: Apply Coupon

&#x20;   Moyasar API->>Merchant: Payment Response

&#x20;   Merchant->>Merchant: Update Order with new Amount if coupon is applied

```



\## Disable Coupon Per Payment



Moyasar enables merchants to have control whether a coupon should get applied or not per payment. For example, a merchant may want to limit coupon application per user per campaign. For more details, check the \[Create Payment API](../../api/payments/01-create-payment.api.mdx).



\## Checking Available Coupons



Before creating a payment, you can check whether a coupon will apply for a given card or wallet token by calling the \*\*Available Coupon\*\* endpoint. This is useful when you want to display a discount preview in your checkout UI (e.g. "You'll save 15% with this card") before the customer completes the payment.



\### Endpoint



```

POST /v1/payments/available\_coupon

```



Authenticated with your publishable or secret API key, the same as other Moyasar API endpoints.



\### Request Parameters



| Parameter | Type   | Required                                                         | Description                                                                                     |

| --------- | ------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |

| `type`    | string | Yes                                                              | The payment source type. One of: `creditcard`, `applepay`, `googlepay`, `samsungpay`.           |

| `number`  | string | Required when `type` is `creditcard` and `token` is not provided | The card number. Only the BIN is used to evaluate the coupon — the full number is never stored. |

| `token`   | string | Required when `number` is not provided                           | A saved card token. The BIN associated with the token is used to evaluate the coupon.           |



\### Response



If a matching coupon is found, the endpoint returns the coupon object:



```json

{

&#x20; "id": "7848a897-10e7-4977-b719-81884d4cc999",

&#x20; "name": "Rajhi Card 15%",

&#x20; "code": "RAJHI15",

&#x20; "discount": 15,

&#x20; "max\_discount\_amount": 15000,

&#x20; "start\_date": "2026-01-01T00:00:00.000Z",

&#x20; "end\_date": "2026-12-31T23:59:59.000Z",

&#x20; "created\_at": "2026-01-01T00:00:00.000Z",

&#x20; "updated\_at": "2026-01-01T00:00:00.000Z",

&#x20; "disabled\_at": null,

&#x20; "active": true,

&#x20; "criteria": {}

}

```



If no coupon matches the provided card or token, the endpoint returns `null` with HTTP `200 OK`.



| Field                 | Type    | Description                                                                            |

| --------------------- | ------- | -------------------------------------------------------------------------------------- |

| `id`                  | string  | Unique identifier of the coupon.                                                       |

| `name`                | string  | Human-readable name of the coupon.                                                     |

| `code`                | string  | Internal coupon code, e.g. `RAJHI15`. Reference-only, not entered by customers.        |

| `discount`            | integer | Discount percentage (`1`–`100`).                                                       |

| `max\_discount\_amount` | integer | Maximum discount cap, in the smallest currency unit (e.g. halalas).                    |

| `start\_date`          | string  | ISO-8601 timestamp from which the coupon becomes valid.                                |

| `end\_date`            | string  | ISO-8601 timestamp at which the coupon expires.                                        |

| `disabled\_at`         | string  | ISO-8601 timestamp the coupon was disabled, or `null` if still enabled.                |

| `active`              | boolean | `true` if the coupon is currently active (not disabled and within its validity range). |

| `criteria`            | object  | The matching criteria used by the coupon (e.g. applicable BIN list).                   |



\### Example Request



Using a card number:



```bash

curl https://api.moyasar.com/v1/payments/available\_coupon \\

&#x20; -u sk\_test\_xxxx: \\

&#x20; -d "type=creditcard" \\

&#x20; -d "number=4847831234567890"

```



Using a saved card token:



```bash

curl https://api.moyasar.com/v1/payments/available\_coupon \\

&#x20; -u sk\_test\_xxxx: \\

&#x20; -d "type=creditcard" \\

&#x20; -d "token=tok\_xxxx"

```



For Apple Pay, Google Pay, or Samsung Pay, pass the corresponding `type` along with the source token.



\### Typical Use Cases



\- Display a discount badge or "You'll save X%" message in your checkout UI before the customer pays.

\- Conditionally show or hide promotional content based on coupon eligibility.

\- Pre-validate that a coupon will apply, so the customer is not surprised when the final payment is reduced.



:::note

This endpoint only returns whether a coupon is \*\*available\*\* for a given card or token — it does not apply the coupon. The coupon is automatically applied during the `Create Payment` call when the criteria match. See \[How Coupons Are Applied](#how-coupons-are-applied) above.

:::



\---



\## Security Considerations



To ensure compliance with the Payment Card Industry Data Security Standard (PCI DSS), merchants who handle cardholder data must be PCI DSS Level 1 certified. This certification ensures that merchant systems meet the required security standards for processing payment information.



\## PCI DSS and Coupons



When applying marketing coupons or discounts based on cardholder information, such as the card BIN (Bank Identification Number) or IIN (Issuer Identification Number), merchants must handle cardholder data directly. This requires merchants to be PCI DSS certified.



\### How Moyasar Simplifies Compliance



Moyasar simplifies this process by handling cardholder data on behalf of merchants. Cardholder information is securely passed directly to Moyasar servers, which ensures the data is protected. As a result, merchants using Moyasar’s API do not need to manage sensitive payment information or obtain PCI DSS certification themselves.



\### Important Reminder



Merchants who attempt to apply coupons based on cardholder information without the necessary PCI DSS certification risk compliance violations. It's crucial to follow the required procedures to ensure security and avoid potential issues.



\---



\## Configure Apple Pay Certificates



This guide explains how to configure the Apple Pay payment processing certificate via your Moyasar dashboard. Apple Pay requires a payment processing certificate to securely process payments within your iOS app or on your website.



\## Prerequisites



\- An Apple Developer Account

\- A CSR file from Moyasar

\- Access to the Apple Developer portal



\## Configuration Flow



\- \*\*Step 1:\*\* Request the CSR file from the Moyasar dashboard

\- \*\*Step 2:\*\* Generate the payment processing certificate in the Apple Developer portal

\- \*\*Step 3:\*\* Upload the certificate back to the Moyasar dashboard



The \*\*Apple Pay - Certificate\*\* page lists all your certificates. Click \*\*Add Certificate\*\* to start a new

certificate request, then follow the steps on the \*\*New Certificate\*\* page: download the CSR, sign it in the

Apple Developer portal, and upload the signed certificate back. See the

\[Apple Developer Account guide](../apple-pay/apple-developer-account.mdx) for a detailed walkthrough.



!\[New Certificate steps in the Moyasar dashboard](/assets/dashboard/ppc/ap-ppc-new-cert-dark.png 'Apple Pay New Certificate')



\## Certificate Status



Each Apple Pay certificate shows one of these statuses:



\- \*\*Not configured\*\*: No certificate has been uploaded yet

\- \*\*Pending Upload\*\*: A CSR was generated and is waiting for the signed certificate

\- \*\*Activated\*\*: Certificate is successfully configured and can process payments



\## Managing Multiple Certificates



Your account can hold more than one Apple Pay certificate, and all \*\*Activated\*\* certificates can process

payments at the same time. Use this to renew a certificate before it expires without any downtime, or to keep

a separate certificate for each Apple merchant ID you operate.



!\[Certificates list showing an activated certificate and a pending request](/assets/dashboard/ppc/ap-ppc-list-dark.png 'Apple Pay Certificates List')



\- A request in progress can be resumed with \*\*Continue Setup\*\* or discarded with \*\*Cancel Request\*\*

\- A certificate can be deleted using the trash icon in the list — once deleted, payments encrypted with it can

&#x20; no longer be processed



\## Renewing a Certificate



To replace an existing certificate without interrupting payments:



1\. Click \*\*Add Certificate\*\* and complete the steps to upload the new certificate. Your current certificate

&#x20;  keeps processing payments the whole time — \*\*do not revoke it\*\* in the Apple Developer portal, as revoking

&#x20;  stops Apple Pay payments immediately.

2\. Once the new certificate shows as \*\*Activated\*\* in the dashboard, activate it in the Apple Developer portal.

3\. Delete the old certificate only after the new one has been active for a while — some payments may briefly

&#x20;  still use it right after the switch.



:::tip



\- Keep track of certificate expiration dates — Apple Pay certificates expire every 25 months

\- Store downloaded certificates securely

\- Test the payment flow after any certificate changes

&#x20; :::



\---



\## Get Your API Keys



Moyasar provides unique API keys to clients to authenticate API requests. Each account has two pairs of keys - one for testing and one for live transactions.



\---



\## API Keys



!\[Moyasar Dashboard API Key settings](/assets/dashboard/api-keys.png 'API Keys')



| Term            | Description                                                                                                                                                                                                                                                                              |

| :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

| publishable key | The publishable key allows for only one operation - creating a payment and thus can be attached to public web forms, such as an HTML hidden field.                                                                                                                                       |

| secret key      | The secret key provides access to all operations in the documentation. If you have not generated any of your secret keys previously, or if you lose a generated one, you have to \*\*regenerate\*\* it and store it in a safe spot; as you will not be able to view it again -- only its ID. |



:::tip



\- Secret keys start with the prefix: `sk\_`.

\- Publishable keys start with the prefix: `pk\_`.

&#x20; :::



:::warning\[Live secret key and Allowed IPs]

Your live secret key only works from the addresses in your \*\*Allowed IPs\*\* list. Until you add at least one live address, the live secret key is hidden and cannot be regenerated. See \[Set up your Allowed IPs](./setting-up-your-ip-whitelist.md).

:::



\### 1. Test API Keys



Test API keys allow you to test your integration with Moyasar without risking the usage of real money.



\### 2. Live API Keys



Live API keys are used to accept real payments. (these will appear once you activate your account)



:::tip



\- Test API key start with the prefix: `pk\_test\_` or `sk\_test\_`.

\- Live API keys start with the prefix: `pk\_live\_` or `sk\_live\_`.

&#x20; :::



\---



\### Regenerate API Keys



You can regenerate your API keys by clicking on the `Regenerate Key` button next to the key that you want to regenerate.



When you regenerate a \*\*secret key\*\*, you can keep the old key working for 1 hour, 24 hours or 7 days, so you can deploy the new key without downtime. See \[Rotate your secret key](./rotating-your-secret-key.md).



\---



\## Roles and Permissions



Moyasar lets you invite team members to your account and control what each one can do through \*\*roles\*\*. A role is a set of permissions; assigning a role to a member grants them exactly the access that role allows.



\## Getting Started



1\. Go to https://dashboard.moyasar.com/

2\. Log in to your account.

3\. Open the \*\*Team and Roles\*\* tab from the sidebar, under \*\*Configuration\*\*.



The Team page lists every member with their \*\*Role\*\*, \*\*Name\*\*, \*\*Email Address\*\*, \*\*Status\*\*, and \*\*Invitation Date\*\*. From the top of this page you can open \*\*Manage roles\*\* or \*\*Invite Team\*\*, and each row has actions to edit or remove the member.



!\[Team page in the Moyasar dashboard](/assets/dashboard/team-and-roles/team-screen.png 'Team page')



\## Manage Roles



Click \*\*Manage roles\*\* at the top of the Team page to open the \*\*Roles\*\* screen. Each role shows its permission count, how many members are assigned to it, and its \*\*Type\*\*:



\- \*\*System\*\* roles are built-in and cannot be edited or deleted.

\- \*\*Custom\*\* roles are ones you create, and can be edited or deleted from the actions next to them.



Click \*\*New role\*\* to create your own.



!\[Roles screen listing roles and their permissions](/assets/dashboard/team-and-roles/roles-screen.png 'Roles screen')



\### Create a Role



On the \*\*New role\*\* screen, give the role a \*\*Name\*\* and a short \*\*Description\*\*, then select the \*\*Permissions\*\* it should grant. Permissions are grouped by area (Payments, Invoices, and so on), and you enable them individually.



For example, a "Refund \& Void Manager" role might enable \_View payments\_, \_Refund payments\_, and \_Void \& cancel payments\_ while leaving other permissions off.



!\[Creating a new role with selected permissions](/assets/dashboard/team-and-roles/new-role.png 'New role')



Save the role to make it available when inviting or editing members.



\## Invite a Member



Click \*\*Invite Team\*\* at the top of the Team page. In the dialog:



1\. Enter the member's \*\*Email address\*\*.

2\. Choose the \*\*User Role\*\* to assign — both System and Custom roles appear here.

3\. Click \*\*Submit\*\*.



Moyasar sends an invitation email to that address, and the member appears in the list with a \*\*Pending\*\* status until they accept.



!\[Invite Team dialog with email and role selection](/assets/dashboard/team-and-roles/invite-member.png 'Invite a member')



\## Accept and Process an Invite



The invited person receives an email from Moyasar with a link to join your account.



!\[Invitation email received by the new member](/assets/dashboard/team-and-roles/invite-email.png 'Invitation email')



They click the invitation link to accept. If they don't already have a Moyasar account, they complete a short registration form with their \*\*Full Name\*\* and \*\*Password\*\*. Submitting the form completes and accepts the invite, and the member becomes \*\*Active\*\* on your Team page.



!\[Registration form to join the team](/assets/dashboard/team-and-roles/accept-invite.png 'Accept invite')



\## Permissions in Effect



Once a member joins, the dashboard only shows the sections and actions allowed by their role. A member with a limited role sees a reduced sidebar and fewer options — for example, someone assigned the "Refund \& Void Manager" role sees only the payment-related areas their permissions cover, with their role name shown in the top corner.



!\[New member's dashboard limited to their role's permissions](/assets/dashboard/team-and-roles/new-member-permissions.png 'Limited permissions')



\## Set a Role for a Member



You can change a member's role at any time from the Team page. Use the actions next to the member to edit them, then select a different \*\*Role\*\* and save. The new permissions take effect immediately.



\---



\## Rotate your secret key



Rotating your secret key means replacing it with a new one. Do it on a regular schedule, whenever someone who had access to the key leaves, and right away if you think the key leaked.



When you rotate, you choose how long the old key keeps working. That gives you time to deploy the new key to your servers before the old one stops, so your integration has no downtime.



Rotation applies to the \*\*secret key\*\* only. Regenerating a publishable key replaces it immediately.



\## Rotate the key



1\. Log in to the \[Moyasar Dashboard](https://dashboard.moyasar.com/).

2\. Open \*\*Settings\*\*, then the \*\*API Keys\*\* tab.

3\. Next to the secret key of the environment you want, click \*\*Regenerate Key\*\*.

4\. Under \*\*Keep the old secret key working for\*\*, choose how long the old key keeps working:



&#x20;  | Option                  | When to use it                                                     |

&#x20;  | :---------------------- | :----------------------------------------------------------------- |

&#x20;  | \*\*Stop it immediately\*\* | The old key leaked, or no server uses it yet. This is the default. |

&#x20;  | \*\*1 hour\*\*              | You can deploy the new key to all your servers within the hour.    |

&#x20;  | \*\*24 hours\*\*            | You deploy once a day, or need time to reach several servers.      |

&#x20;  | \*\*7 days\*\*              | You have many servers, or deploys go through a longer release.     |



&#x20;  !\[Regenerate Key dialog with Keep the old secret key working for set to 24 hours](/assets/dashboard/rotate-secret-key/regenerate-dialog.png 'Choosing how long the old key keeps working')



5\. Click \*\*Submit\*\*. The new secret key is shown \*\*once\*\*. Copy it and store it in a safe place before you click \*\*I Understand\*\*. You cannot view it again, only its ID.



&#x20;  !\[Dialog showing the new test secret key once, with Copy Key and I Understand buttons](/assets/dashboard/rotate-secret-key/new-secret-key.png 'The new secret key is shown once')



:::danger\[If the key leaked]

Choose \*\*Stop it immediately\*\*. Any overlap keeps the leaked key working for that long.

:::



You need permission to manage API keys to rotate a key. The live secret key cannot be rotated until you add your \[Allowed IPs](./setting-up-your-ip-whitelist.md).



\## While both keys work



If you chose an overlap, the API Keys page shows an \*\*Old key still active\*\* notice with the old key's ID and the time it stops working, in Riyadh time.



!\[Test Keys card with the Old key still active notice, the time the old key stops working and a Stop old key button](/assets/dashboard/rotate-secret-key/old-key-active.png 'Old key still active')



During the overlap:



\- Both the new key and the old key are accepted.

\- The old key follows the same rules as the new one, including your \[Allowed IPs](./setting-up-your-ip-whitelist.md).

\- When the overlap ends, the old key stops working on its own. A request with it is refused with `401 Unauthorized`.



Use this time to:



1\. Update the secret key on every server, worker and scheduled job that calls the Moyasar API.

2\. Deploy, and check that requests succeed with the new key.

3\. Stop the old key early, as described below, once nothing uses it.



\## Stop the old key early



1\. On the \*\*Old key still active\*\* notice, click \*\*Stop old key\*\*.

2\. Click \*\*Stop old key\*\* again to confirm. Any server still using the old key stops working immediately.



!\[Stop old key confirmation dialog](/assets/dashboard/rotate-secret-key/stop-old-key-dialog.png 'Confirming Stop old key')



\## Regenerate again during an overlap



If you did not copy the new key, you can regenerate it while the old key is still active. The dialog then shows \*\*Replace current key\*\*:



\- The \*\*current\*\* key, the one you just created, stops working immediately and is replaced by a new one.

\- The \*\*old\*\* key is not affected. It keeps working until its original stop time.



!\[Regenerate Key dialog during an overlap, with the Replace current key button](/assets/dashboard/rotate-secret-key/replace-current-key-dialog.png 'Replace current key')



This protects the key your servers still run on. If your servers already use the current key, replacing it breaks them, so only do this when the current key is not in use yet.



You cannot pick a new overlap while an old key is still active.



\## Last rotated



Under each secret key, the API Keys page shows when it was \*\*last rotated\*\*, in Riyadh time, or \*\*Never rotated\*\*. Use it to keep track of your rotation schedule.



\## Email notifications



For the \*\*live\*\* secret key, every admin on your account gets an email:



\- When the key is rotated. If you chose an overlap, the email names the old key and the time it stops working.

\- When the old key is stopped early.



\## Related



\- \[Get Your API Keys](./get-your-api-keys.md)

\- \[Set up your Allowed IPs](./setting-up-your-ip-whitelist.md)



\---



\## Configure Samsung Pay Certificate



This guide explains how to configure the Samsung Pay certificate via your Moyasar dashboard. The Samsung Pay certificate lets you accept payments natively within your Samsung app or through platforms that don't support Web Merchant Registration.



\## Prerequisites



\- A CSR file from Moyasar

\- Access to the Samsung Developer Portal



\## Configuration Flow



\- \*\*Step 1:\*\* Request the CSR file from the Moyasar dashboard

\- \*\*Step 2:\*\* Generate the payment processing certificate in the Samsung Developer Portal

\- \*\*Step 3:\*\* Upload the certificate back to the Moyasar dashboard



!\[Samsung Pay Certificate](/assets/dashboard/SamsungPay-Cert.png 'Samsung Pay Certificate')



:::tip



\- Store downloaded certificates securely

\- Test the payment flow after any certificate changes

&#x20; :::



\---



\## Configure Webhooks



This guide will go through how to setup and manage webhooks on your Moyasar account.



\## Getting Started



1\. Go to https://dashboard.moyasar.com/

2\. Log in to your account.

3\. Click on the Settings tab.

4\. Go to the Webhooks tab



\## Webhooks



!\[Webhooks settings of Moyasar Dashboard](/assets/ULcGQapK07eZwBne1hVQ6\_webhooks-tab.png 'Webhooks Tab')



\## Add Webhook



To get started, click on add webhook



!\[Add Weebhook](/assets/E4RkP68Bx6ESLHN4JeD0I\_add-webhook.png)



\### Required Fields



| Term         | Description                                                                                                             |

| :----------- | :---------------------------------------------------------------------------------------------------------------------- |

| Endpoint     | a URL on your server that will receive the notification (must be HTTPS)                                                 |

| Secret Token | is a password you need to validate on your server to make sure the notification is coming from moyasar                  |

| HTTP Method  | Our Server will send the notification through this method, make sure it matches the one you're expecting on your server |

| Events       | The events that you will be notified about                                                                              |



\### Payment Events



| Payment Event        | Description                                                                                                       |

| -------------------- | ----------------------------------------------------------------------------------------------------------------- |

| `payment\_paid`       | Get notified when a payment is successfully processed, indicating that the transaction is complete.               |

| `payment\_failed`     | Receive alerts when a payment attempt fails, indicating that the transaction was not successful.                  |

| `payment\_refunded`   | Stay updated when a payment is refunded, indicating that the funds have been returned to the customer.            |

| `payment\_voided`     | Be notified when a payment is voided, indicating that the transaction has been canceled or invalidated.           |

| `payment\_authorized` | Get notified when a payment is authorized, indicating that the funds have been reserved for the transaction.      |

| `payment\_captured`   | Receive alerts when a payment is captured, indicating that the authorized funds have been successfully collected. |

| `payment\_verified`   | Stay updated when payment is verified, indicating that the payment details have been successfully validated.      |



\### Verify Webhook



A webhook marked \*\*Unverified\*\* doesn't receive events until you verify it. Moyasar sends a `webhook\_verification` event to its URL with a 6-digit code in `data.verification\_code`. Click \*\*Verify Webhook\*\*, enter the code, and the webhook starts receiving events. The code expires after 30 minutes. If it expires, or the request didn't reach your server, click \*\*Resend code\*\*.



\### Delete Webhook



To delete a webhook, click on the delete button (🗑️)



\---



\## Set up your Allowed IPs



Allowed IPs are the addresses your servers call Moyasar from. A request made with your secret key from any other address is refused, so a leaked key cannot be used from somewhere else.



Allowed IPs apply to the \*\*secret key\*\* only. Requests made with the publishable key are not restricted by address.



\## Where to find it



1\. Log in to the \[Moyasar Dashboard](https://dashboard.moyasar.com/).

2\. Open \*\*Settings\*\*, then the \*\*API Keys\*\* tab.

3\. Each environment has its own \*\*Allowed IPs\*\* list under its keys.



You need permission to manage API keys to see this page. Live and test keep separate lists, so adding an address to one does not add it to the other.



| Environment | What applies                                                                                       |

| :---------- | :------------------------------------------------------------------------------------------------- |

| Live        | You must list at least one address. Requests from any address that is not on the list are refused. |

| Test        | Works from any IP address until you choose \*\*Specific addresses\*\* and add your own.                |



:::warning\[Live key that works from any IP address]

Some existing live accounts still accept the live secret key from any IP address. If yours does, the dashboard shows a warning, and the live secret key stays hidden and cannot be rotated until you add your addresses. Once you save a live list, the key works only from those addresses, and live cannot be set back to any IP address.

:::



\## Add your live addresses first



Your live secret key stays hidden, and cannot be regenerated, until the live list has at least one address.



!\[Live Keys card with the secret key hidden until allowed IP addresses are added](/assets/dashboard/allowed-ips/empty.png 'Live secret key hidden until Allowed IPs are added')



\## Add addresses



1\. Under the environment you want, click \*\*Add\*\* (or \*\*Edit\*\* if the list already has addresses).

2\. Type an address and press \*\*Enter\*\*. Repeat for each address.

3\. Click \*\*Save\*\*.



!\[Allowed IPs editor with a single address, a CIDR block and a range](/assets/dashboard/allowed-ips/editor.png 'Adding addresses to the live list')



You can enter addresses in any of these forms:



| Form           | Example                         | Notes                                                             |

| :------------- | :------------------------------ | :---------------------------------------------------------------- |

| Single address | `203.0.113.10`                  | IPv4 or IPv6.                                                     |

| CIDR block     | `198.51.100.0/24`               | The editor shows how many addresses the block covers.             |

| Range          | `203.0.113.20-203.0.113.23`     | IPv4 only. Saved as the CIDR blocks that cover the range exactly. |

| Pasted list    | `203.0.113.10, 198.51.100.0/24` | Separate entries with commas, spaces or new lines.                |



Limits:



\- Up to 100 entries per environment.

\- An IPv4 block can be no wider than `/16`, and an IPv6 block no wider than `/32`.

\- Private, loopback and link-local addresses, such as `10.x.x.x`, `192.168.x.x` or `127.0.0.1`, cannot be added. They never reach Moyasar.



A wide range can turn into several entries, because it is stored as CIDR blocks. Each block counts toward the 100 entries.



\## Confirm the change



Saving the \*\*live\*\* list asks for a six-digit code, so that someone who gets into your dashboard session cannot quietly add their own address.



\- If you turned on two-factor authentication, enter the code from your authenticator app.

\- Otherwise, Moyasar emails a code to your account address. It expires after ten minutes, and you can ask for a new one from the same window.



Changes to the test list do not ask for a code.



Once saved, the new list applies to the next request, and the live secret key ID is shown again.



!\[Live Keys card showing the secret key ID and the saved allowed IPs](/assets/dashboard/allowed-ips/saved.png 'Live list saved')



\## Where to find your server IP



Use the \*\*public outbound IP\*\* of the server that calls the Moyasar API. This is the address Moyasar sees, which is often different from the address your website is served on.



\- \*\*Cloud servers:\*\* your hosting provider lists it as a static IP, elastic IP or reserved IP.

\- \*\*Servers in a private network:\*\* requests leave through a NAT gateway, so add the NAT gateway's public IP.

\- \*\*Serverless and shared hosting:\*\* outbound addresses often change. Set up a static outbound IP with your provider first, then add it.

\- \*\*More than one server:\*\* add the outbound address of every server, worker and scheduled job that uses the secret key.



To check the address a server uses, run this on the server itself, not on your own computer:



```bash

curl https://checkip.amazonaws.com

```



\## When a request is refused



A secret key request from an address that is not on the list is answered with `401 Unauthorized`:



```json

{

&#x20; "type": "authentication\_error",

&#x20; "message": "This IP Address is not whitelisted to do this operation",

&#x20; "errors": null

}

```



If you see this from your own server:



1\. Run the command above on that server and compare the result with your list.

2\. Check that you edited the list for the right environment. Live and test are separate.

3\. If your provider changed your outbound address, add the new one and remove the old one.



\## Related



\- \[Get Your API Keys](./get-your-api-keys.md)

\- \[Rotate your secret key](./rotating-your-secret-key.md)



\---



\## Google Pay Web



\# Introduction



This guide will walk you through adding Google Pay™ to your website and accepting payments using Moyasar.



&#x20; 



\## Before Starting



Check the following key resources from Google Pay™:



\- Web Developer Documentation: https://developers.google.com/pay/api/web/overview

\- Web Integration Checklist: https://developers.google.com/pay/api/web/guides/test-and-deploy/integration-checklist

\- Web Brand Guidelines: https://developers.google.com/pay/api/web/guides/brand-guidelines

\- APIs Acceptable Use Policy: https://payments.developers.google.com/terms/aup

\- API Terms of Service: https://payments.developers.google.com/terms/sellertos



When you are ready, ensure the following:



\- \[Create an account](https://dashboard.moyasar.com) with Moyasar, if you haven't already.

\- Ensure to have your Moyasar \[API Keys](../dashboard/get-your-api-keys.md) ready.



\## Create Your Google Pay Merchant Profile



Follow this \[guide](https://developers.google.com/pay/api/web/guides/test-and-deploy/publish-your-integration#create-your-profile) to set up your merchant profile and acquire your `merchantId` from Google.



\## Add Your Website To Google Wallet



Follow this \[guide](https://developers.google.com/pay/api/web/guides/test-and-deploy/publish-your-integration#integrate-your-website) to accept Google Pay payments from your website.



Ensure you select `Gateway` as the integration type.



\## Initialize The Moyasar Form



Follow our \[basic integration guide](../card-payments/basic-integration.mdx) to successfully show the web form.



:::info

Moyasar only accepts `CRYPTOGRAM\_3DS` type of \[authorization method](https://developers.google.com/pay/api/web/reference/request-objects#CardParameters).

:::



Add the following configuration to show the Google Pay button:



```js

Moyasar.init({

&#x20; element: '.mysr-form',

&#x20; amount: 1000,

&#x20; currency: 'SAR',

&#x20; description: 'Coffee Order #1',

&#x20; publishable\_api\_key: 'YOUR\_PUBLISHABLE\_API\_KEY',

&#x20; callback\_url: 'https://moyasar.com/thanks',

&#x20; supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20; methods: \['creditcard', 'googlepay'], // Add Google Pay Method

&#x20; google\_pay: {

&#x20;   // Add Google Pay Config

&#x20;   merchant\_id: 'MERCHANT\_ID',

&#x20;   country: 'SA',

&#x20;   label: 'MERCHANT\_NAME',

&#x20;   environment: 'PRODUCTION',

&#x20; },

&#x20; on\_completed: async function (payment) {

&#x20;   await savePaymentOnBackend(payment);

&#x20; },

});

```



You are now ready to accept Google Pay payments.



\---



\## Creating invoices



\## Moyasar e-Invoices Overview



Moyasar e-invoice is an additional service dedicated to providing online payment for websites and electronic systems with a structured and secure mechanism. This allows the merchants to create e-invoices through Moyasar’s dashboard or Moyasar’s API and to be sent or presented to customers manually or automatically.



\## Creating Invoice Via Moyasar’s Dashboard



In the Dashboard, you can:



\- Create an invoice

\- Add/Edit Amount, Description, Expire Date, and Metadata to invoices



Click \[here](https://help.moyasar.com/en/article/moyasar-dashboard-invoice-rf3kyd/#2-creating-an-invoice) for the steps to create an invoice through the Dashboard.



\## Creating Invoice Via Moyasar’s API



Moyasar e-Invoices APIs enable merchants to generate invoices programmatically and integrate them with their online stores and backend systems.



\### Invoice LifeCycle



```mermaid



sequenceDiagram



participant Customer



participant Merchant as Merchant System



participant Moyasar as Moyasar API



Customer->>Merchant: Clicks on pay



Merchant->>Moyasar: Sends request to create invoice



Moyasar->>Merchant: Creates invoice instantaneously



Merchant->>Customer: Provides invoice link (via email, social media, or new tab)



Customer->>Moyasar: Perform payment



Moyasar->>Merchant: Sends payment success notification



```



\## Before Starting



Before you start integrating with Moyasar API, make sure you complete these steps:



1\. Sign up for a Moyasar test account at\&#x20;

2\. \[Get Your API Keys](../dashboard/get-your-api-keys.md) to authenticate your requests



\### Step 1: Creating an invoice



Start by sending a request to Moyasar invoices and create an endpoint to create an invoice in your server.



> https://api.moyasar.com/v1/invoices



You will need to specify the following required data to be included in the request:



| Parameter                 | Description                                                                                                                                                                                                                                                                          |

| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |

| \\\* amount (required)      | The amount should be in the smallest currency unit. Means, ( 100 Halals to charges 1 Riyal )                                                                                                                                                                                         |

| currency                  | 3-letter ISO code for currency. (default: SAR)                                                                                                                                                                                                                                       |

| \\\* description (required) | An arbitrary string that you can attach to an invoice object. This may include a description of the merchandise or the service that your customer is billed for. The invoice description is displayed on the invoice alongside the amount when the invoice is presented to the user. |

| expired\_at                | Specifies when the invoice will get expired. An expired invoice cannot have payment attempts as its status will be expired.                                                                                                                                                          |

| success\_url               | An endpoint on your site, that we will redirect to after the customer pays successfully.                                                                                                                                                                                             |

| back\_url                  | An endpoint on your site, that we will redirect to after the user clicks on the back button.                                                                                                                                                                                         |

| metadata                  | Set of key-value pairs that you can attach to an object. This can be useful for storing additional information about the object in a structured format. Individual keys can be unset by posting an empty value to them. All keys can be unset by posting an empty value to metadata. |

| phone                     | A Saudi mobile number (for example `0500000000` or `+966500000000`) to send the invoice link to by SMS. See \[Send the link by SMS](#send-the-link-by-sms). Optional.                                                                                                                 |



\*\*Invoice Notification\*\*



Invoices support asynchronous notification callback when the status changes from initiated to paid upon the customer's successful payment.



To enable notifications for an invoice, you’d provide:



| Parameter    | Description                                                                                                           |

| ------------ | --------------------------------------------------------------------------------------------------------------------- |

| callback\_url | An endpoint on your server, for receiving notifications about paid invoices. (e.g. https\\://yourdomain/some-endpoint) |



\*\*For more technical details about Moyasar invoices API, please refer to our\*\*\[API](../../api/api-introduction.md)



\### Step 2: Share with the customer



Then we will give you a link to the invoice on our website, you can send that link to the user or redirect him to the invoice page, then we will handle the payment form and validations.



\### Send the link by SMS



Instead of sending the link yourself, you can have it sent to the customer by SMS when the invoice is created. Add the `phone` parameter with a Saudi mobile number to the create invoice request.



\- The `phone` field can only be used if you contacted Moyasar to set up your credentials. A request with `phone` fails if they are not configured.

\- The SMS is sent as part of the request. If it cannot be delivered, the invoice is not created and the request fails with the error `SMS could not be delivered`, followed by the reason (for example insufficient balance or an invalid sender name), so you can fix it and safely retry.

\- If the delivery status cannot be confirmed (for example the SMS provider does not answer in time), the invoice is kept and the error message contains its id. Check that invoice before retrying, to avoid creating a duplicate.

\- The message is written in the invoice language of your account (Arabic or English) and contains the invoice amount and link.

\- `phone` is only supported when creating a single invoice, not in bulk or when updating an invoice.



\---



\## Sending invoices by SMS from the dashboard



When you create an invoice in the Moyasar dashboard, you can enter your customer's mobile number and Moyasar sends them the invoice link by SMS.



\## Before you start



The SMS is sent through your own SMS provider account (Msegat). Contact Moyasar support to set up your SMS credentials. Until they are set up, the \*\*Customer mobile number\*\* field does not appear in the dashboard.



\## Send an invoice by SMS



1\. Go to https://dashboard.moyasar.com/ and log in.

2\. Click \*\*Invoices\*\* in the side menu.

3\. Click \*\*Create Invoice\*\*.



!\[Invoices page in the Moyasar dashboard](/assets/dashboard/invoices/invoices-page.png 'Invoices page')



4\. Fill in the \*\*Amount\*\* and \*\*Description\*\*, and optionally the \*\*Expiry date\*\*.

5\. Enter the customer's Saudi mobile number in \*\*Customer mobile number\*\*.

6\. Click \*\*Submit\*\*.



!\[Create Invoice form with the Customer mobile number field](/assets/dashboard/invoices/create-invoice-sms.png 'Create Invoice form')



The invoice is created and its link is sent to the customer by SMS.



\## Mobile number format



Enter a Saudi mobile number in any of these formats:



| Format         | Example          |

| -------------- | ---------------- |

| Local          | `0500000000`     |

| International  | `+966500000000`  |

| International  | `00966500000000` |

| Without prefix | `966500000000`   |



Spaces are ignored. Leave the field empty to create the invoice without sending an SMS.



\## What the customer receives



The SMS comes from your sender name. It contains your business name, the invoice amount and the invoice link, in the invoice language of your account (Arabic or English).



\## If the SMS fails



\- If the SMS cannot be delivered, the invoice is \*\*not\*\* created and the dashboard shows the error `SMS could not be delivered` with the reason (for example insufficient balance or an invalid sender name). Fix the issue and submit again.

\- If the delivery cannot be confirmed (for example the SMS provider does not answer in time), the invoice is kept and the error shows its id. Check the invoice in the \*\*Invoices\*\* page before submitting again, to avoid creating a duplicate.



\## Using the API



To send the invoice link by SMS from your own system, see \[Creating invoices](./creating-invoices.md) and the \[Create Invoice API](../../api/invoices/01-create-invoice.api.mdx).



\---



\## Multi-Currency Introduction



:::warning\[Important]

This section is for aggregation merchants only.

:::



\## Overview



By default, your Moyasar account accepts payments in Saudi Riyal (SAR) only. Multi-currency lets you accept payments in additional currencies on top of SAR.



\## Currently supported currencies



\- SAR (default)

\- AED

\- BHD

\- KWD

\- QAR

\- USD



Multi-currency is not enabled automatically. To start accepting one or more of the currencies above, contact your Moyasar representative with the list of currencies you need.



\## Settlement is always in SAR



:::warning\[Important]

No matter which currency a payment was made in, Moyasar settles it to your bank account in SAR. You do not need a bank account in any other currency.

:::



The amount is converted to SAR using an exchange rate set by Moyasar. This is a fixed rate configured by Moyasar, not a live market rate, and it includes a foreign exchange margin. Read more about how settlement works in general in \[Settlement Introduction](../settlements/settlement-introduction.md).



\## Refunds



Refunds are issued in the same currency as the original payment. Because the conversion to SAR happens at settlement time rather than being locked in at the moment of the original charge, the exchange rate applied to a refund's settlement can differ from the rate that applied to the original payment's settlement.



\## Fees



Processing fees are based on the payment method and card scheme used, not on the currency of the transaction — the same fee rates apply whether a payment is in SAR or in another supported currency. The foreign exchange margin mentioned above is a separate charge that only applies to the conversion into SAR.



\## API usage



No new endpoint or integration is required. Send the currency you want to charge in using the existing `currency` field on the payment request, the same way you would for SAR. Webhook payloads are unchanged and already include the transaction currency.



\## Payment methods



Multi-currency is currently available for card payments (Visa, Mastercard) only.



\---



\## Create an Intent



Your backend creates the intent when the customer reaches checkout, using the amount you

calculated from the cart. This is the step that authorizes the charge.



\*\*Endpoint:\*\* `POST /v1/payment\_intents`



\*\*Authentication:\*\* Secret key



```json title="POST /v1/payment\_intents"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "description": "Order #1234",

&#x20; "callback\_url": "https://example.com/checkout/payer-return"

}

```



```bash title="POST /v1/payment\_intents"

curl -X POST https://api.moyasar.com/v1/payment\_intents \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "description": "Order #1234",

&#x20;   "callback\_url": "https://example.com/checkout/payer-return"

&#x20; }'

```



The response includes the `client\_secret` and the expiry:



```json

{

&#x20; "id": "8f4d1c3e-6a52-4f0b-9a1e-2c7b5d8e0f31",

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "description": "Order #1234",

&#x20; "callback\_url": "https://example.com/checkout/payer-return",

&#x20; "status": "created",

&#x20; "client\_secret": "pi\_secret\_7Kq2mXbN9vT4wPzR1sYcHdLjF6aGuE8oQ3iK5nB0xVtZrWyM",

&#x20; "expires\_at": "2026-08-19T13:20:44.000Z",

&#x20; "fulfilled\_at": null,

&#x20; "created\_at": "2026-08-19T12:20:44.000Z"

}

```



\## Fields



| Field          | Required | Notes                                                                                                    |

| :------------- | :------- | :------------------------------------------------------------------------------------------------------- |

| `amount`       | Yes      | Integer, in the currency's smallest unit. Locked.                                                        |

| `currency`     | No       | ISO-4217 code. Defaults to `SAR`. Locked.                                                                |

| `description`  | No       | Shown to you, never to the payer. Up to 8000 characters. Locked.                                         |

| `callback\_url` | No       | Where the payer returns after the payment. Locked. \*\*Required for card and token payments\*\* — see below. |



All four are fixed at creation. The fulfillment request cannot override them.



:::warning\[Set `callback\_url` here, not at fulfillment]

Card and saved-token payments require a `callback\_url`, and because the field is locked

to the intent, it has to be set when you create the intent. An intent created without one

cannot be fulfilled with a `creditcard` or `token` source — the fulfillment fails

validation, and no payment is created.

:::



\## Handing the secret to your frontend



Return only what the browser needs — the intent `id` and the `client\_secret` — from your

own checkout endpoint:



```json title="Your backend's response to your frontend"

{

&#x20; "intent\_id": "8f4d1c3e-6a52-4f0b-9a1e-2c7b5d8e0f31",

&#x20; "client\_secret": "pi\_secret\_7Kq2mXbN9vT4wPzR1sYcHdLjF6aGuE8oQ3iK5nB0xVtZrWyM"

}

```



Treat the `client\_secret` as a credential for that one payment. It is all a browser needs,

alongside your publishable key, to charge the approved amount — so send it only to the

customer whose checkout it belongs to, over HTTPS, and never log it or put it in a URL.



\## Errors



The secret key is required. A request made with the publishable key, or from a dashboard

session, is rejected with `403`.



Validation failures return `400` with `"type": "validation\_error"` and the offending

fields in `errors` — for example an `amount` below the minimum, a non-integer `amount`,

or an unsupported `currency`.



\## Next



\[Fulfill the intent](./fulfill-an-intent) from the browser.



\---



\## Fulfill an Intent



Fulfillment is where the customer's payment details are submitted. It runs in the browser

with your publishable key and the `client\_secret` your backend

\[obtained when it created the intent](./create-an-intent).



\*\*Endpoint:\*\* `POST /v1/payment\_intents/{id}/fulfill`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/payment\_intents/{id}/fulfill"

{

&#x20; "client\_secret": "pi\_secret\_7Kq2mXbN9vT4wPzR1sYcHdLjF6aGuE8oQ3iK5nB0xVtZrWyM",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": "12",

&#x20;   "year": "2030",

&#x20;   "cvc": "123"

&#x20; }

}

```



```bash title="POST /v1/payment\_intents/{id}/fulfill"

curl -X POST https://api.moyasar.com/v1/payment\_intents/{intent\_id}/fulfill \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "client\_secret": "pi\_secret\_7Kq2mXbN9vT4wPzR1sYcHdLjF6aGuE8oQ3iK5nB0xVtZrWyM",

&#x20;   "source": {

&#x20;     "type": "creditcard",

&#x20;     "name": "John Doe",

&#x20;     "number": "4111111111111111",

&#x20;     "month": "12",

&#x20;     "year": "2030",

&#x20;     "cvc": "123"

&#x20;   }

&#x20; }'

```



Notice what is missing from the body: there is no `amount`, `currency`, `description` or

`callback\_url`. Those come from the intent. Sending them is harmless — they are simply

replaced with the approved values before the request is validated.



Everything else you would send to \[Create Payment](../../api/payments/01-create-payment.api.mdx)

is accepted here: `source` for any payment method, plus `metadata`, `given\_id`,

`invoice\_id`, `splits` and `apply\_coupon`.



\## The response is a payment



A successful fulfillment returns a payment object, `201 Created`, identical to what

\[Create Payment](../../api/payments/01-create-payment.api.mdx) returns:



```json

{

&#x20; "id": "3f1c9d84-5b2a-4e7f-9c10-6d8ba24e5f73",

&#x20; "status": "initiated",

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "description": "Order #1234",

&#x20; "callback\_url": "https://example.com/checkout/payer-return",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "company": "visa",

&#x20;   "transaction\_url": "https://api.moyasar.com/v1/transaction\_auths/..."

&#x20; }

}

```



Handle it exactly as you handle a directly created payment:



\- \*\*`initiated`\*\* — redirect the payer to `source.transaction\_url` for the 3D Secure

&#x20; challenge. They return to your `callback\_url` afterwards. See

&#x20; \[3DS in a Payment](../3d-secure/3ds-in-a-payment.mdx).

\- \*\*`paid`\*\* — the charge succeeded.

\- \*\*`failed`\*\* — the charge was declined. See \[Payment Errors](../references/payment-errors.md).



Always confirm the outcome server-side by fetching the payment with your secret key

before you fulfill the order. Never trust the browser's report of a payment result.



\### Posting an HTML form directly



If you submit an HTML form to the fulfill endpoint rather than calling it with JSON — the

approach in \[Custom UI](../card-payments/custom-ui.mdx) — Moyasar responds with a redirect

into the payment's next step instead of a JSON body, the same as the payments endpoint. In

that case `client\_secret` and `publishable\_api\_key` are form fields:



```html

<form action="https://api.moyasar.com/v1/payment\_intents/INTENT\_ID/fulfill" method="POST">

&#x20; <input type="hidden" name="publishable\_api\_key" value="pk\_test\_YOUR\_PUBLISHABLE\_KEY" />

&#x20; <input type="hidden" name="client\_secret" value="pi\_secret\_..." />

&#x20; <input type="hidden" name="source\[type]" value="creditcard" />

&#x20; <!-- card fields -->

&#x20; <button type="submit">Pay</button>

</form>

```



\## One intent, one payment



Fulfillment is single-use. The first request that gets past authorization, validation and

the `client\_secret` check claims the intent; the intent becomes `fulfilled` and any later

attempt returns `intent\_not\_fulfillable`. Two simultaneous requests cannot both succeed.



\*\*A decline still consumes the intent.\*\* If the card is declined, the fulfillment

succeeded in creating a payment — that payment simply `failed`. To let the customer try

another card, your backend creates a new intent.



Requests that are rejected before a payment is attempted do \*\*not\*\* consume the intent, so

the customer can correct the problem and retry with the same `client\_secret`:



| Outcome                                           | Intent consumed? |

| :------------------------------------------------ | :--------------- |

| Payment created — `paid`, `initiated`             | Yes              |

| Payment created — `failed` (declined)             | Yes              |

| Wrong or missing `client\_secret` (`400`)          | No               |

| Invalid card or other validation error (`400`)    | No               |

| Not authorized (`403`)                            | No               |

| Intent expired, canceled, or already used (`400`) | No               |



\## Errors



| `type`                   | Status | Meaning                                                              |

| :----------------------- | :----- | :------------------------------------------------------------------- |

| `invalid\_client\_secret`  | `400`  | The `client\_secret` is missing or does not match this intent.        |

| `intent\_not\_fulfillable` | `400`  | The intent is already fulfilled, canceled, or past its `expires\_at`. |

| `validation\_error`       | `400`  | The `source` or another payment field is invalid.                    |

| `record\_not\_found`       | `404`  | No such intent on your account.                                      |



An intent id that belongs to another merchant returns `404`, not `403` — an intent is only

ever visible to the account that created it.



:::tip

Show `intent\_not\_fulfillable` as "this checkout session has expired, please start again"

rather than a payment failure. Nothing was charged, and the fix is a new intent — not a

different card.

:::



\## Using the Moyasar.js payment form



The \[payment form](../card-payments/basic-integration.mdx) can fulfill an intent instead

of creating a payment directly. Set `use\_payment\_intent` and pass the intent your backend

created:



```js

Moyasar.init({

&#x20; element: '.mysr-form',

&#x20; amount: 10000,

&#x20; currency: 'SAR',

&#x20; description: 'Order #1234',

&#x20; publishable\_api\_key: 'pk\_test\_YOUR\_PUBLISHABLE\_KEY',

&#x20; callback\_url: 'https://example.com/checkout/payer-return',

&#x20; methods: \['creditcard'],



&#x20; use\_payment\_intent: true,

&#x20; payment\_intent: {

&#x20;   id: '8f4d1c3e-6a52-4f0b-9a1e-2c7b5d8e0f31',

&#x20;   client\_secret: 'pi\_secret\_7Kq2mXbN9vT4wPzR1sYcHdLjF6aGuE8oQ3iK5nB0xVtZrWyM',

&#x20; },

});

```



The form then posts to the fulfill endpoint and adds the `client\_secret` for you. The

`amount` and `currency` you pass to `Moyasar.init` are still used to render the form, so

keep them equal to the intent's — the intent's values are what get charged regardless.



To create the intent only once the customer actually presses pay, return it from the

`on\_initiating` hook instead of hardcoding it:



```js

Moyasar.init({

&#x20; // ...

&#x20; use\_payment\_intent: true,



&#x20; on\_initiating: async () => {

&#x20;   const response = await fetch('/checkout/payment-intent', { method: 'POST' });

&#x20;   const intent = await response.json();



&#x20;   return {

&#x20;     payment\_intent: {

&#x20;       id: intent.id,

&#x20;       client\_secret: intent.client\_secret,

&#x20;     },

&#x20;   };

&#x20; },

});

```



This is the better shape for most checkouts: no intent is created for customers who never

reach the pay button, and the intent's one-hour window starts when the customer is ready

to pay rather than when the page loaded.



:::note

Payment intent support in the payment form requires Moyasar.js \*\*v2.3.0\*\* or later. On

earlier versions, use the fulfill endpoint directly as shown above.

:::



\---



\## Intent Lifecycle



An intent tracks its own lifecycle — whether it has been used — not the outcome of the

payment it created.



```mermaid

stateDiagram-v2

&#x20;   \[\*] --> created: POST /v1/payment\_intents

&#x20;   created --> fulfilled: fulfill succeeds

&#x20;   created --> canceled: POST /v1/payment\_intents/{id}/cancel

&#x20;   created --> created: expires\_at passes(no longer usable)

```



| Status      | Meaning                                                                                       |

| :---------- | :-------------------------------------------------------------------------------------------- |

| `created`   | Awaiting fulfillment. Usable until `expires\_at`.                                              |

| `fulfilled` | Used to create a payment. Whether that payment succeeded is tracked on the payment, not here. |

| `canceled`  | Canceled before use. The `client\_secret` no longer works.                                     |



\## `fulfilled` does not mean paid



An intent becomes `fulfilled` the moment it is used to originate a payment — including

when that payment is declined. The intent's job is to authorize the attempt, and it is

done once the attempt is made.



Never treat `"status": "fulfilled"` as confirmation of a successful charge. To know whether

you were paid, read the payment: \[Fetch Payment](../../api/payments/02-fetch-payment.api.mdx),

or a `payment\_paid` \[webhook](../dashboard/setting-up-webhooks.md).



\## Expiry



Every intent expires \*\*one hour\*\* after it is created. `expires\_at` is always set, and the

window is fixed — it cannot be configured per intent.



Expiry is not a status. An intent past `expires\_at` stays `created`, but it can no longer

be fulfilled or canceled — both return a `400`. Decide whether an intent is still usable

from `expires\_at`, not from `status` alone.



Because the clock starts at creation and not at the pay button, create the intent close to

the moment the customer is ready to pay. See the `on\_initiating` approach in

\[Fulfill an Intent](./fulfill-an-intent#using-the-moyasarjs-payment-form).



\## Read an intent



\*\*Endpoint:\*\* `GET /v1/payment\_intents/{id}`



\*\*Authentication:\*\* Secret key



```bash title="GET /v1/payment\_intents/{id}"

curl https://api.moyasar.com/v1/payment\_intents/{intent\_id} \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY:

```



The secret key is required because the response contains the `client\_secret`. A publishable

key gets `403`.



\## Cancel an intent



\*\*Endpoint:\*\* `POST /v1/payment\_intents/{id}/cancel`



\*\*Authentication:\*\* Secret key



```bash title="POST /v1/payment\_intents/{id}/cancel"

curl -X POST https://api.moyasar.com/v1/payment\_intents/{intent\_id}/cancel \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY:

```



No request body is needed. The intent's status becomes `canceled` and its `client\_secret`

stops working.



Cancel when you know the checkout is over and you would rather the outstanding secret not

be usable — the customer emptied their cart, the order was cancelled, or your backend

priced the order again and needs a new intent for a different amount.



An intent that is already `fulfilled`, already `canceled`, or expired returns `400` with

`"type": "intent\_not\_cancelable"`. Expired intents need no cancellation; they are already

unusable.



\## Quick reference



| Operation | Endpoint                                | Auth            | Allowed when              |

| :-------- | :-------------------------------------- | :-------------- | :------------------------ |

| Create    | `POST /v1/payment\_intents`              | Secret key      | —                         |

| Fulfill   | `POST /v1/payment\_intents/{id}/fulfill` | Publishable key | `created` and not expired |

| Fetch     | `GET /v1/payment\_intents/{id}`          | Secret key      | Always                    |

| Cancel    | `POST /v1/payment\_intents/{id}/cancel`  | Secret key      | `created` and not expired |



\---



\## Overview(Payment-intents)



\# Payment Intents



A payment intent is an approval your backend grants before a customer's card is ever

collected. Your server creates the intent with your \*\*secret key\*\*, fixing the amount

and currency, and gets back a single-use `client\_secret`. Your frontend then submits the

card with your \*\*publishable key\*\* plus that `client\_secret`, completing the one payment

you approved.



This splits payment creation into two steps across two different keys. The publishable

key that ships in your frontend can no longer originate a payment of its own — it can

only fulfill an intent your backend already authorized, for the amount your backend set.



\## The two steps



```mermaid

sequenceDiagram

&#x20;   participant Browser

&#x20;   participant Backend as Your backend

&#x20;   participant Moyasar



&#x20;   Browser->>Backend: Start checkout

&#x20;   Backend->>Moyasar: POST /v1/payment\_intents (secret key)

&#x20;   Moyasar-->>Backend: intent + client\_secret

&#x20;   Backend-->>Browser: client\_secret

&#x20;   Browser->>Moyasar: POST /v1/payment\_intents/{id}/fulfill (publishable key + client\_secret + source)

&#x20;   Moyasar-->>Browser: payment

```



| Step                                                    | Endpoint                                | Key             | Who calls it |

| :------------------------------------------------------ | :-------------------------------------- | :-------------- | :----------- |

| \[Create an intent](./create-an-intent)                  | `POST /v1/payment\_intents`              | Secret key      | Your backend |

| \[Fulfill an intent](./fulfill-an-intent)                | `POST /v1/payment\_intents/{id}/fulfill` | Publishable key | The browser  |

| \[Read an intent](./intent-lifecycle)                    | `GET /v1/payment\_intents/{id}`          | Secret key      | Your backend |

| \[Cancel an intent](./intent-lifecycle#cancel-an-intent) | `POST /v1/payment\_intents/{id}/cancel`  | Secret key      | Your backend |



\## What the intent locks



Four fields are set once, at intent creation, and cannot be changed at fulfillment:

`amount`, `currency`, `description` and `callback\_url`. If the fulfillment request

sends different values for any of them, the intent's values are used instead.



Everything else about the payment — the `source`, `metadata`, `save\_card`, `manual`,

`3ds` and so on — is supplied at fulfillment, because those are properties of the card

the customer chose, not of the charge you approved.



\## What does not change



A fulfillment produces an ordinary payment. The response is the same object

\[Create Payment](../../api/payments/01-create-payment.api.mdx) returns, with the same

statuses and the same 3D Secure challenge in `source.transaction\_url`. Everything

downstream — \[payment operations](../payment-operations/index.mdx), webhooks,

\[tokenization](../tokenization/overview.mdx), invoices, splits — works exactly as it

does for a directly created payment.



Every payment method is supported: card, \[Apple Pay](../apple-pay/basic-integration.mdx),

\[Samsung Pay](../samsung-pay/basic-integration.mdx), \[STC Pay](../stc-pay/basic-integration.mdx),

and saved \[card tokens](../tokenization/tokenized-cards.md).



:::note

The intent flow is available alongside the existing single-step

\[Create Payment](../../api/payments/01-create-payment.api.mdx). Nothing you have today

stops working, and adopting intents is a change you make when you are ready.

:::



\## When you do not need it



Payments your backend creates directly with the secret key — recurring charges on a

saved token, MOTO payments, \[invoices](../invoices/creating-invoices.md) — are already

authorized by your server. There is no publishable key involved and no intent to add.



Payment intents are for the case where a customer's payment details are collected in a

browser or app.



\## Reference



\- \[Payment Intents API](../../api/payment\_intents/01-create-payment-intent.api.mdx) — the `/v1/payment\_intents` endpoints.

\- \[Create Payment API](../../api/payments/01-create-payment.api.mdx) — the `source` fields used at fulfillment.

\- \[Payment Errors](../references/payment-errors.md) — payment failure reasons.



Amounts throughout are in the currency's smallest unit (e.g. `10000` is `100.00 SAR`).



\---



\## Payment Operations



\# Payment Flows



Moyasar supports two payment flows:



\#### 1. Purchase (default)



Authorizes and captures in one step. The card is charged immediately and the payment status is `paid`.



```mermaid

flowchart TD

&#x20;   A(\[Create Payment]) --> B\[paid]

&#x20;   B -->|Refund| C\[refunded]

&#x20;   B -->|Void| D\[voided]

```



\#### 2. Authorization



Only places a hold on the card without capturing the funds. You then decide whether to capture (charge) or void (release) the held amount.



```mermaid

flowchart TD

&#x20;   A(\[Create Payment\\nmanual: true]) --> B\[authorized]

&#x20;   B -->|Capture| C\[captured]

&#x20;   B -->|Void| D\[voided]

&#x20;   C -->|Refund| E\[refunded]

&#x20;   C -->|Void| D

```



\---



\## Authorization



To authorize a payment without charging, set `manual` to `true` in the source when creating the payment.



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/payments"

{

&#x20; "amount": 5000,

&#x20; "currency": "SAR",

&#x20; "description": "Order #1234",

&#x20; "callback\_url": "https://example.com/callback",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": "01",

&#x20;   "year": "2027",

&#x20;   "cvc": "123",

&#x20;   "manual": true

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 5000,

&#x20;   "currency": "SAR",

&#x20;   "description": "Order #1234",

&#x20;   "callback\_url": "https://example.com/callback",

&#x20;   "source": {

&#x20;     "type": "creditcard",

&#x20;     "name": "John Doe",

&#x20;     "number": "4111111111111111",

&#x20;     "month": "01",

&#x20;     "year": "2027",

&#x20;     "cvc": "123",

&#x20;     "manual": true

&#x20;   }

&#x20; }'

```



The response will have `"status": "authorized"` instead of `"paid"`.



:::warning\[Capture Window]

Authorized payments must be captured within \*\*14 days\*\* on the \*\*Mada\*\* scheme. Other card schemes (Visa, Mastercard, etc.) may allow longer capture windows. If you do not capture or void in time, the hold will eventually expire and the funds will be released back to the cardholder.

:::



\---



\## Capture



Captures an authorized payment, charging the cardholder.



\*\*Endpoint:\*\* `POST /v1/payments/{id}/capture`



\*\*Authentication:\*\* Secret key



\### Full Capture



```bash title="POST /v1/payments/{id}/capture"

curl -X POST https://api.moyasar.com/v1/payments/{payment\_id}/capture \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY:

```



No request body is needed. The full authorized amount is captured.



\### Partial Capture



To capture less than the authorized amount, pass the `amount` parameter (in the smallest currency unit).



```json title="POST /v1/payments/{id}/capture"

{

&#x20; "amount": 3000

}

```



```bash title="POST /v1/payments/{id}/capture"

curl -X POST https://api.moyasar.com/v1/payments/{payment\_id}/capture \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{ "amount": 3000 }'

```



\- Capture amount cannot exceed the authorized amount.

\- The payment status changes to `captured`.



\---



\## Void



Releases the hold on an authorized payment, or reverses a paid/captured payment.



\*\*Endpoint:\*\* `POST /v1/payments/{id}/void`



\*\*Authentication:\*\* Secret key



```bash title="POST /v1/payments/{id}/void"

curl -X POST https://api.moyasar.com/v1/payments/{payment\_id}/void \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY:

```



No request body is needed. The payment status changes to `voided`.



:::warning\[Void window]



\- \*\*Authorized payments\*\* — can be voided within \*\*14 days\*\* on the \*\*Mada\*\* scheme. Other card schemes may allow a longer window. If not voided in time, the issuer will automatically release the held funds back to the cardholder.

\- \*\*Paid/captured payments\*\* — can only be voided within approximately \*\*2 hours\*\* of the original transaction. After that, use a refund instead.

&#x20; :::



:::tip

Prefer void over refund when possible. Voids release the hold instantly and avoid processing fees.

:::



\---



\## Refund



Returns funds to the cardholder for a charged payment.



\*\*Endpoint:\*\* `POST /v1/payments/{id}/refund`



\*\*Authentication:\*\* Secret key



\### Full Refund



```bash title="POST /v1/payments/{id}/refund"

curl -X POST https://api.moyasar.com/v1/payments/{payment\_id}/refund \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY:

```



No request body is needed. The full charged amount is refunded.



\### Partial Refund



To refund less than the charged amount, pass the `amount` parameter (in the smallest currency unit).



```json title="POST /v1/payments/{id}/refund"

{

&#x20; "amount": 2000

}

```



```bash title="POST /v1/payments/{id}/refund"

curl -X POST https://api.moyasar.com/v1/payments/{payment\_id}/refund \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{ "amount": 2000 }'

```



\- Refund amount cannot exceed the charged amount.

\- For `paid` payments, the maximum refundable amount is the full `amount`.

\- For `captured` payments, the maximum refundable amount is the `captured` amount.

\- The payment status changes to `refunded`.

\- For live accounts using aggregation, your account balance must be sufficient to cover the refund.



\---



\## Handling Failures



\### Capture Failure



1\. Check the payment status via `GET /v1/payments/{id}`.

2\. If still `authorized`, retry the capture once.

3\. If it fails again, ask the cardholder to use a different card and create a new payment.



```mermaid

flowchart TD

&#x20;   A\[Capture fails] --> B\[GET /v1/payments/id]

&#x20;   B --> C{Status?}

&#x20;   C -->|captured| D\[Done - already succeeded]

&#x20;   C -->|authorized| E\[Retry once]

&#x20;   E --> F{Succeeded?}

&#x20;   F -->|Yes| D

&#x20;   F -->|No| G\[Ask cardholder to use a different card]

```



\### Void Failure



1\. Check the payment status via `GET /v1/payments/{id}`.

2\. If still voidable, retry the void once.

3\. If it fails again:

&#x20;  - \*\*Authorized payments:\*\* No action needed. The hold will expire on its own and the funds will return to the cardholder.

&#x20;  - \*\*Paid/captured payments:\*\* Issue a refund instead.



```mermaid

flowchart TD

&#x20;   A\[Void fails] --> B\[GET /v1/payments/id]

&#x20;   B --> C{Status?}

&#x20;   C -->|voided| D\[Done - already succeeded]

&#x20;   C -->|authorized / paid / captured| E\[Retry once]

&#x20;   E --> F{Succeeded?}

&#x20;   F -->|Yes| D

&#x20;   F -->|No| G{Payment status?}

&#x20;   G -->|authorized| H\[No action needed - hold expires on its own]

&#x20;   G -->|paid / captured| I\[Issue a refund instead]

```



\### Refund Failure



1\. Check the payment status via `GET /v1/payments/{id}`.

2\. If still `paid` or `captured`, retry the refund once.

3\. If it fails again, contact Moyasar support with the payment ID.



```mermaid

flowchart TD

&#x20;   A\[Refund fails] --> B\[GET /v1/payments/id]

&#x20;   B --> C{Status?}

&#x20;   C -->|refunded| D\[Done - already succeeded]

&#x20;   C -->|paid / captured| E\[Retry once]

&#x20;   E --> F{Succeeded?}

&#x20;   F -->|Yes| D

&#x20;   F -->|No| G\[Contact Moyasar support]

```



\---



\## Quick Reference



| Operation | Endpoint                                | Auth            | Allowed From Status              |

| --------- | --------------------------------------- | --------------- | -------------------------------- |

| Authorize | `POST /v1/payments` with `manual: true` | Publishable key | —                                |

| Capture   | `POST /v1/payments/{id}/capture`        | Secret key      | `authorized`                     |

| Void      | `POST /v1/payments/{id}/void`           | Secret key      | `authorized`, `paid`, `captured` |

| Refund    | `POST /v1/payments/{id}/refund`         | Secret key      | `paid`, `captured`               |



\---



\## Payout Account Verification



This feature should enable you to verify the details of an account (destination) before sending a payout to it.



Currently, on STC Pay wallet is supported.



\## Prerequisites



To test the account verification sandbox you will need to have a test account at Moyasar, you can create a test account using the following link:



\- \[Register a new account on Moyasar dashboard](https://dashboard.moyasar.com/register/new)



Once you have created the test account, navigate to `Settings -> API Keys`:



\- If you have not generated any of your secret keys previously, or if you lose a generated one, you have to regenerate it and store it in a safe spot; as you will not be able to view it again -- only its ID (which starts wih `sk\_test\_`).

\- The secret test key should start with the prefix: `sk\_test\_`.



:::tip

When you are ready to use the live account, please contact our support team to enable this feature for you.

:::



\## Example



```shell

curl -u "sk\_test\_123:" --location 'https://api.moyasar.com/v1/account\_verifications' \\

\--header 'Content-Type: application/json' \\

\--data '{

&#x20; "type": "stcpay",

&#x20; "id": "VALID\_NATIONAL\_ID\_OR\_IQAMA\_ID",

&#x20; "mobile": "VALID\_SAUDI\_NUMBER"

&#x20; "consented\_at": "2025-02-05 11:00:00 +0300",

}'

```



```json title="POST Request"

POST /v1/account\_verifications HTTP/1.1

Host: api.moyasar.com

Content-Type: application/json

Authorization: Basic {BASE64 encoded secret key}



{

&#x20; "type": "stcpay",

&#x20; "id": "VALID\_NATIONAL\_ID\_OR\_IQAMA\_ID",

&#x20; "mobile": "VALID\_SAUDI\_NUMBER"

&#x20; "consented\_at": "2025-02-05 11:00:00 +0300",

}

```



Response body:



```json title="POST Request"

{

&#x20; "id": "ee270205-afce-437f-bfb5-ebd173a8e207",

&#x20; "correct": true

}

```



The `correct` value indicates if the account is verified or not. If you want to manipulate the result for testing purposes, please make the hours in the `consented\_at` odd or even.



\---



\## Introduction



Moyasar Payouts allows you to easily send payouts from your bank account or digital wallet to any beneficiary.



:::warning\[Important]

This API does not allow you to transfer your current balance at Moyasar to your bank account. \*\*Settlements\*\* are handled automatically by the system and are described \[here.](../settlements/settlement-introduction.md)

:::



\## Terminology



\- \*\*Payout Account:\*\* Contains the source account information. It could be a bank account or a digital wallet.

\- \*\*Payout:\*\* Represents a single transfer from a \*\*Payout Account\*\* to a \*\*Destination\*\*.



\## Supported Services



We are continuously working to support more services through the unified payouts API.



\### Supported Banks



\- Al Rajhi Bank

\- Saudi National Bank (SNB)



\### Supported Wallets



\- STC Pay

\- URPay (soon)



\---



\## Payout Account Details



\## Introduction



Creating a payout account is the first step in order to start sending payouts.



:::warning\[Live payout accounts are set up by Moyasar]

You can create payout accounts through the API in the \*\*sandbox only\*\*, using your test secret key (`sk\_test\_`).



Live payout accounts are set up by the Moyasar team. A request to `POST /v1/payout\_accounts` made with a live secret key (`sk\_live\_`) is rejected with a `403` error of type `live\_payout\_account\_setup\_restricted`. To go live, follow the steps in \[Getting The Credentials](#getting-the-credentials).

:::



There are two types of payout accounts:



\- Bank

\- Wallet



The following sample is for adding ANB bank account



Verb, Path, and Headers



```http request

POST /v1/payout\_accounts

Authorization: Basic {BASE64 encoded secret key}

```



JSON Body



```json

{

&#x20; "account\_type": "bank",

&#x20; "properties": {

&#x20;   "iban": "SA8430400108057386290038"

&#x20; },

&#x20; "credentials": {

&#x20;   "client\_id": "client\_id",

&#x20;   "client\_secret": "client\_secret"

&#x20; }

}

```



Response



```json

{

&#x20; "id": "ceb461ea-3f35-4027-b20a-beb89f5ee574",

&#x20; "account\_type": "bank",

&#x20; "currency": "SAR",

&#x20; "properties": {

&#x20;   "iban": "SA8430400108057386290038"

&#x20; },

&#x20; "created\_at": "2025-04-08T06:47:00.135Z"

}

```



:::info

In the example request above, the `client\_id` and `client\_secret` are secret information provided by the ANB bank team after enabling B2B service for your bank account. Each bank or wallet will share their on type of credentials. More on that in the coming sections.

:::



\### Create Payout Account Request Details



| Field          | Description                                                                                                                             |

| -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |

| `account\_type` | Indicates the type of the payout account. It can be either `bank` or `wallet`                                                           |

| `properties`   | An object that contains the public information relevant to the payout account. For example, the IBAN of the bank account                |

| `credentials`  | An object that contains the secret information relevant to the payout account. For example, the private key configured for this account |



All information under `properties` and `credentials` relates to the payout account and is acquired from your service provider.



\## Getting The Credentials



To use the service in the live environment:



1\. Ask your bank or wallet provider to enable the B2B service for your account. Moyasar customer care can help you with that.

2\. Share the B2B details listed below with Moyasar customer care through a secure channel. Don't send credentials over email or chat in plain text.

3\. The Moyasar team sets up and tests your live payout account, then shares its `id` with you.

4\. Use that `id` as the `source\_id` when you \[create payouts](../../api/payouts/04-create-payout.api.mdx) with your live secret key.



The tables below list the information the Moyasar team needs for each provider. In the sandbox, any values in the right format are accepted.



\### Banks Details



| Bank                      | Properties                  | Credentials                                   |

| ------------------------- | --------------------------- | --------------------------------------------- |

| Al Rajhi Bank             | `iban`                      | `company\_code`  `cert`  `key`       |

| Saudi National Bank (SNB) | `iban`  `corporate\_id` | `client\_id`  `client\_secret`  `key` |

| Arab National Bank (ANB)  | `iban`                      | `client\_id`  `client\_secret`             |



\### Wallets Details



| Wallet  | Properties    | Credentials        |

| ------- | ------------- | ------------------ |

| STC Pay | `merchant\_id` | `cert`  `key` |



\---



\## Payout Details



\## Introduction



After creating your payout account, you are now ready to send payouts.



You can send payouts to either:



\- Bank

\- Wallet



:::info

The payout account type should match the beneficiary account type. In other words, to send a payout to a bank account, the type of the source payout account should be a bank as well.

:::



\## Create a Payout



The following example is for sending a payout from ANB bank account to ANB beneficiary.



Verb, Path, and Headers



```http request

POST /v1/payouts

Authorization: Basic {BASE64 encoded secret key}

```



```json

{

&#x20; "source\_id": "ceb461ea-3f35-4027-b20a-beb89f5ee574",

&#x20; "amount": 100,

&#x20; "purpose": "personal",

&#x20; "destination": {

&#x20;   "type": "bank",

&#x20;   "iban": "SA5330400108057386290014",

&#x20;   "name": "Faisal Alghurayri",

&#x20;   "mobile": "0555555555",

&#x20;   "country": "SA",

&#x20;   "city": "Riyadh"

&#x20; }

}

```



Response



```json

{

&#x20; "id": "ac2cc6d8-1ffa-48e9-a6eb-d4e98dbdb8ec",

&#x20; "source\_id": "ceb461ea-3f35-4027-b20a-beb89f5ee574",

&#x20; "sequence\_number": "6244377266243449",

&#x20; "channel": "internal",

&#x20; "status": "initiated",

&#x20; "amount": 100,

&#x20; "currency": "SAR",

&#x20; "purpose": "personal",

&#x20; "comment": null,

&#x20; "destination": {

&#x20;   "type": "bank",

&#x20;   "mobile": "0555555555",

&#x20;   "iban": "SA5330400108057386290014",

&#x20;   "name": "Faisal Alghurayri",

&#x20;   "country": "SA",

&#x20;   "city": "Riyadh"

&#x20; },

&#x20; "message": "Payment was received, please check back after 5 minutes",

&#x20; "failure\_reason": null,

&#x20; "created\_at": "2025-04-08T06:52:10.868Z",

&#x20; "updated\_at": "2025-04-08T06:52:10.895Z",

&#x20; "metadata": null

}

```



\## Payout Channel



The payout channel is automatically determined by Moyasar.



| Channel    | Description                                    | Criteria                                                                              | Payout Delivery Timeline                                 |

| ---------- | ---------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------- |

| `internal` | The payout is sent internally                  | Source and destination are in the same bank or wallet                                 | Instant                                                  |

| `ips`      | Instant local transfer between different banks | Amount is less than or equal 20,000 SAR given both source and destination support IPS | Semi-Instant                                             |

| `sarie`    | Local transfer through SARIE between banks     | Amount is more than 20,000 SAR                                                        | Semi-Instant during workdays between 9:00 AM and 3:00 PM |



\## Payout Status



```mermaid

stateDiagram-v2

&#x20;   \[\*] --> Queued

&#x20;   Queued --> Canceled

&#x20;   Queued --> Initiated

&#x20;   Queued --> Failed

&#x20;   Initiated --> Paid

&#x20;   Initiated --> Failed

&#x20;   Paid --> Returned

```



| Status      | Description                                                          |

| ----------- | -------------------------------------------------------------------- |

| `queued`    | The initial status of the payout                                     |

| `initiated` | Moyasar has sent the payout request to the bank or wallet            |

| `paid`      | The payout is successfully done                                      |

| `failed`    | The payout is failed                                                 |

| `canceled`  | You have canceled the payout. Only `queued` payouts can get canceled |

| `returned`  | The payout is reversed                                               |



\## Payout Flows



Below diagrams show normal scenarios. Eventually, all payouts will be processed to either paid or failed.



If there is a transient error like a timeout between Moyasar and the bank or wallet, the flow will become asynchronous. More on that below.



\### Wallet or Bank (Internal Channel)



This flow is synchronous unless a transient error occurs. Almost all banks and wallets instantly process the payout if it is internal.



```mermaid

sequenceDiagram

&#x20;   Merchant->>+Moyasar: Create Payout

&#x20;   Moyasar->>+BankOrWallet: Create Payout

&#x20;   BankOrWallet-->>-Moyasar: Payout Created

&#x20;   Moyasar-->>-Merchant: Payout Created

```



\### Bank (IPS Channel)



This flow is asynchronous.



```mermaid

sequenceDiagram

&#x20;   Merchant->>+Moyasar: Create Payout

&#x20;   Moyasar->>+Bank: Create Payout

&#x20;   Bank-->>-Moyasar: Payout Initiated

&#x20;   Moyasar-->>-Merchant: Payout Initiated

&#x20;   Bank->>+IPS: Create Payout

&#x20;   IPS-->>-Bank: Payout Created

&#x20;   Note over Moyasar,Bank: After some time

&#x20;   Moyasar->>+Bank: Get Payout Status

&#x20;   Bank-->>+Moyasar: Payout Created

&#x20;   Merchant->>+Moyasar: Get Payout Status

&#x20;   Moyasar-->>+Merchant: Payout Created

```



\### Bank (SARIE Channel)



This flow is asynchronous.



If the payout is done within the SARIE working hours, the flow will be as same as IPS flow above.



However, if it is outside the working hours, it will be queued for later processing.



```mermaid

sequenceDiagram

&#x20;   Merchant->>+Moyasar: Create Payout

&#x20;   Moyasar-->>-Merchant: Queued

&#x20;   Note over Moyasar,Bank: When SARIE Opens

&#x20;   Moyasar->>+Bank: Create Payout

&#x20;   Bank-->>-Moyasar: Payout Initiated

&#x20;   Bank->>+SARIE: Create Payout

&#x20;   SARIE-->>-Bank: Payout Created

&#x20;   Note over Moyasar,Bank: After some time

&#x20;   Moyasar->>+Bank: Get Payout Status

&#x20;   Bank-->>-Moyasar: Payout Created

&#x20;   Merchant->>+Moyasar: Get Payout Status

&#x20;   Moyasar-->>-Merchant: Payout Created

```



\### Transient Error



If there is a transient error like a timeout between Moyasar and the bank or wallet, the flow will become asynchronous.



Moyasar is going to retry sending the request after a few minutes for multiple times. When the retries are exhausted, the payout will be marked as failed accordingly. Therefore, you need to check the status every 5-10 minutes.



An alternative would be to set up webhooks to receive a notification once the payout status changes.



Thanks to relying on a `sequence\_number` when trying to create the payout, duplicate payouts should never happen.



```mermaid

sequenceDiagram

&#x20;   Merchant->>+Moyasar: Create Payout

&#x20;   Moyasar->>+BankOrWallet: Create Payout

&#x20;   Note over Moyasar,BankOrWallet: Transient Error (Timeout)

&#x20;   Moyasar-->>-Merchant: Payout Queued

&#x20;   Note over Moyasar,BankOrWallet: After some time

&#x20;   Moyasar->>+BankOrWallet: Create Payout

&#x20;   BankOrWallet-->>-Moyasar: Payout Created

&#x20;   Merchant->>+Moyasar: Get Payout Status

&#x20;   Moyasar-->>-Merchant: Payout Created

```



\## Payout Purposes



| Living \& Expenses   | Financial \& Investments  | Transfers \& Others     |

| ------------------- | ------------------------ | ---------------------- |

| `bills\_or\_rent`     | `saving\_investment`      | `government\_payment`   |

| `expenses\_services` | `investment\_transaction` | `investment\_house`     |

| `purchase\_assets`   | `dividend\_payment`       | `payment\_to\_merchant`  |

| `personal`          | `credit\_card\_loan`       | `own\_account\_transfer` |

| `family\_assistance` | `donation`               |                        |

| `payroll\_benefits`  | `money\_exchange`         |                        |

| `online\_purchase`   |                          |                        |

| `hajj\_and\_umra`     |                          |                        |

| `government\_dues`   |                          |                        |



\---



\## Quick Start



You can start testing the Payout service in the sandbox in just a few seconds.



\### 1. Create your Moyasar Account



:::info

If you already have an account at Moyasar, you can skip this step.

:::



\- Create an account using the following \[link](https://dashboard.moyasar.com/register/new)

\- Once you have created the test account, navigate to `Settings -> API Keys`:

&#x20; - If you have not generated any of your secret keys previously, or if you lose a generated one, you have to regenerate it and store it in a safe spot; as you will not be able to view it again -- only its ID (which starts wih `sk\_test\_`).

&#x20; - The secret test key should start with the prefix: `sk\_test\_`.



\### 2. Create a Payout Account (ANB Bank Example)



:::info

Creating payout accounts through the API works in the sandbox only. Live payout accounts are set up by the Moyasar team, see \[Payout Account Details](./payout-account-details.md#getting-the-credentials).

:::



Verb, Path, and Headers



```http request

POST /v1/payout\_accounts

Authorization: Basic {BASE64 encoded secret key}

```



JSON Body



```json

{

&#x20; "account\_type": "bank",

&#x20; "properties": {

&#x20;   "iban": "SA8430400108057386290038"

&#x20; },

&#x20; "credentials": {

&#x20;   "client\_id": "any-id",

&#x20;   "client\_secret": "any-secret"

&#x20; }

}

```



Response



```json

{

&#x20; "id": "ceb461ea-3f35-4027-b20a-beb89f5ee574",

&#x20; "account\_type": "bank",

&#x20; "currency": "SAR",

&#x20; "properties": {

&#x20;   "iban": "SA8430400108057386290038"

&#x20; },

&#x20; "created\_at": "2025-04-08T06:47:00.135Z"

}

```



\### 3. Send The Payout



:::tip

Add a `given\_id` to the request so you can safely retry it without sending the payout twice. See \[Idempotency](../../api/idempotency.md#payout-idempotency).

:::



Verb, Path, and Headers



```http request

POST /v1/payouts

Authorization: Basic {BASE64 encoded secret key}

```



```json

{

&#x20; "source\_id": "ceb461ea-3f35-4027-b20a-beb89f5ee574",

&#x20; "amount": 100,

&#x20; "purpose": "personal",

&#x20; "destination": {

&#x20;   "type": "bank",

&#x20;   "iban": "SA5330400108057386290014",

&#x20;   "name": "Faisal Alghurayri",

&#x20;   "mobile": "0555555555",

&#x20;   "country": "SA",

&#x20;   "city": "Riyadh"

&#x20; }

}

```



Response



```json

{

&#x20; "id": "ac2cc6d8-1ffa-48e9-a6eb-d4e98dbdb8ec",

&#x20; "source\_id": "ceb461ea-3f35-4027-b20a-beb89f5ee574",

&#x20; "sequence\_number": "6244377266243449",

&#x20; "channel": "internal",

&#x20; "status": "initiated",

&#x20; "amount": 100,

&#x20; "currency": "SAR",

&#x20; "purpose": "personal",

&#x20; "comment": null,

&#x20; "destination": {

&#x20;   "type": "bank",

&#x20;   "mobile": "0555555555",

&#x20;   "iban": "SA5330400108057386290014",

&#x20;   "name": "Faisal Alghurayri",

&#x20;   "country": "SA",

&#x20;   "city": "Riyadh"

&#x20; },

&#x20; "message": "Payment was received, please check back after 5 minutes",

&#x20; "failure\_reason": null,

&#x20; "created\_at": "2025-04-08T06:52:10.868Z",

&#x20; "updated\_at": "2025-04-08T06:52:10.895Z",

&#x20; "metadata": null

}

```



\---



\## Sandbox Testing Payouts



Moyasar provides a sandbox environment that allows you to test how payouts work.



:::info

Make sure to use your test secret key in the request headers.

:::



\## Test Scenarios



| Scenario                                        | Purpose             | Amount |

| ----------------------------------------------- | ------------------- | ------ |

| `failed`                                        | `expenses\_services` | Any    |

| `queued` then `paid`                            | `credit\_card\_loan`  | 1000   |

| `queued` then transient error then `failed`     | `credit\_card\_loan`  | 1001   |

| `queued` then `failed` due to exhausted retries | `credit\_card\_loan`  | 1005   |

| `initiated` then `paid`                         | `government\_dues`   | Any    |

| `initiated` then `failed`                       | `payroll\_benefits`  | Any    |

| `initiated` then transient error then `paid`    | `investment\_house`  | 1000   |

| `initiated` then transient error then `failed`  | `investment\_house`  | 1001   |



:::info

Status change may take up to 5 minutes for internal and IPS channels and up to 10 minutes for SARIE channel.

:::



\---



\## 3DS Errors



3D Secure (3DS) is an authentication protocol that adds an extra layer of security to online card transactions by

requiring cardholders to verify their identity through OTP SMS received from their banks.



Below are the failure reasons and messages when this flow fails. When a payment fails at 3DS, the message is returned in the payment's

`source.message` and `source.response\_code` is `null`.



| \*\*failure\_reason\*\*                          | \*\*message\*\*                                                                                                   |

| :------------------------------------------ | :------------------------------------------------------------------------------------------------------------ |

| \*\*3ds\_no\_3ds\_matching\*\*                     | `No matching 3D Secure service for the transaction.`                                                          |

| \*\*3ds\_timeout\*\*                             | `3DS: request timed out.`                                                                                     |

| \*\*3ds\_open\_timeout\*\*                        | `3DS: connection timed out.`                                                                                  |

| \*\*3ds\_dns\_error\*\*                           | `3DS: DNS error occurred.`                                                                                    |

| \*\*3ds\_connection\_error\*\*                    | `3DS: Service connection failed.`                                                                             |

| \*\*3ds\_authentication\_error\*\*                | `3DS: Authentication error occurred.`                                                                         |

| \*\*3ds\_ds\_timeout\*\*                          | `3DS-DS: 3DS and Directory Server request timed out`                                                          |

| \*\*3ds\_ds\_connection\_error\*\*                 | `3DS-DS: 3DS and Directory Server connection error`                                                           |

| \*\*3ds\_ptsp\_invalid\_request\*\*                | `3DS: Invalid request to the payment processor.`                                                              |

| \*\*3ds\_ptsp\_authentication\_failed\*\*          | `3DS: Authentication with the payment processor failed.`                                                      |

| \*\*3ds\_ptsp\_missing\_required\_field\*\*         | `3DS: Missing required field in the request.`                                                                 |

| \*\*3ds\_ptsp\_invalid\_data\*\*                   | `3DS: Invalid data in the request.`                                                                           |

| \*\*3ds\_service\_error\*\*                       | `3DS: service error occurred.`                                                                                |

| \*\*3ds\_service\_busy\*\*                        | `3DS: service busy.`                                                                                          |

| \*\*3ds\_acs\_error\*\*                           | `3DS: error occurred at the Access Control Server.`                                                           |

| \*\*3ds\_ds\_error\*\*                            | `3DS: error occurred at the Directory Server.`                                                                |

| \*\*3ds\_unsupported\_device\*\*                  | `3DS: The device is unsupported.`                                                                             |

| \*\*3ds\_declined\_exceeds\_frequency\_limit\*\*    | `3DS: Exceeds authentication frequency limit.`                                                                |

| \*\*3ds\_declined\_expired\_card\*\*               | `3DS: The card has expired.`                                                                                  |

| \*\*3ds\_declined\_invalid\_card\*\*               | `3DS: Invalid card number.`                                                                                   |

| \*\*3ds\_invalid\_transaction\*\*                 | `3DS: Invalid transaction.`                                                                                   |

| \*\*3ds\_declined\_card\_unregistered\*\*          | `3DS: The card is not enrolled in 3DS service.`                                                               |

| \*\*3ds\_blocked\_security\_failure\*\*            | `3DS: Security failure.`                                                                                      |

| \*\*3ds\_blocked\_stolen\_card\*\*                 | `3DS: The card has been reported as stolen.`                                                                  |

| \*\*3ds\_blocked\_suspected\_fraud\*\*             | `3DS: The transaction is suspected to be fraudulent.`                                                         |

| \*\*3ds\_confidence\_issue\*\*                    | `3DS: There is a confidence issue with the authentication.`                                                   |

| \*\*3ds\_declined\_exceeds\_acs\_max\_challenges\*\* | `3DS: Exceeds the maximum number of challenges allowed by the ACS.`                                           |

| \*\*3ds\_unsupported\_transaction\*\*             | `3DS: The transaction type is unsupported.`                                                                   |

| \*\*3ds\_decoupled\_issue\*\*                     | `3DS: There is an issue with decoupled authentication.`                                                       |

| \*\*3ds\_declined\_authentication\_failed\*\*      | `3DS: Card authentication declined.`                                                                          |

| \*\*3ds\_declined\_challenge\_bypassed\*\*         | `3DS: The challenge was bypassed and the transaction was declined.`                                           |

| \*\*3ds\_rejected\_transaction\*\*                | `3DS: The authentication attempt was rejected by the issuer bank.`                                            |

| \*\*3ds\_unavailable\_transaction\*\*             | `3DS: The authentication is unavailable, please try again later or contact issuer bank if problem persisted.` |

| \*\*3ds\_expiration\_check\*\*                    | `3DS: The authentication session has expired.`                                                                |

| \*\*3ds\_unspecified\*\*                         | `3DS: An unspecified error occurred.`                                                                         |



\---



\## Form Configuration



\# Overview



Here is a list of acceptable configuration values/options for the form.



\## Element (required)



The element must be a valid CSS selector for the target element to mount the form. Or it can be an instance of a DOM element . Here is an example:



```javascript

element: '.payment-form', // Using a class

element: '#payment-form', // Using an ID

element: document.querySelector('.payment-form'), // or just providing an Element instance

```



\## Language (optional)



This option can be used to set the display language for the form. If left empty,

language will be inferred from `<html>` element then fallback to `en` if it can't

be inferred. Here is an example:



```javascript

language: 'en', // Displaying the form in English

language: 'ar', // Displaying the form in Arabic

language: 'fr', // Displaying the form in French (You need to provide your own translations)

```



\## Translations (optional)



This option is used to add more translations to the form. Here is an example:



```javascript

translations: {

&#x20;   fr: {

&#x20;       "validation.should\_be\_english\_letters\_only": "Le nom ne peut avoir que l'alphabet anglais et des espaces",

&#x20;       "validation.first\_and\_last\_name\_required": "Le prénom et le nom de famille sont obligatoires",

&#x20;   }

},

```



\## Publishable API Key (required)



The \[publishable API key](../../dashboard/get-your-api-keys.md) is required in order to communicate with Moyasar's API

and complete the payment request. Here is an example:



```javascript

// Live key is used in production environemnt and will require a valid SSL certificate

publishable\_api\_key: 'pk\_live\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',



// This will put the form in testing mode and allow you to test without an SSL certificate

publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

```



\## Invoice ID (optional)



This field enables you to pay an \[invoice](../../invoices/creating-invoices.md) that is already created but not paid.



The amount of the invoice should match the amount that the form is initialized with.



```javascript

invoice\_id: '410d6b75-a210-41fb-b6cc-743bc90c7esd';

```



\## Payment Methods (optional)



This is used to enable and disable payment methods on the form. Supported methods are:



\- Credit Card (creditcard)

\- Apple Pay (applepay)

\- Samsung Pay (samsungpay)

\- STC Pay (stcpay)



```javascript

// Enabling only Credit Card and Apple Pay

methods: \['creditcard', 'applepay'];

```



\## Amount (required)



This sets the amount the user must pay. The amount must be in a minor unit of the selected currency, e.g. if we want to receive a payment of $10, we must represent the amount in cents 1000.



```javascript

amount: 1000;

```



\## Currency (required)



This sets which currency is used for the amount to be paid.



```javascript

currency: 'USD', // Get payment in US Dollars

currency: 'SAR', // Get payment in Saudi Riyals

currency: 'JPY', // Get Payment in Japanese Yen

```



The currency must be in ISO 4217 3-letter currency code format.



\## Description (required)



This option is used to set a description to be sent along with other payment information

to Moyasar's API.



```javascript

description: 'Payment for Order #34321';

```



The description can be any string you want.



\## Callback URL (required)



This URL is used by Moyasar to redirect the user back after the payment is either

successful, or the user has completed the 3D Secure stage.



```javascript

callback\_url: 'https://example.com/payment/return';

```



\## Metadata (optional)



Adds searchable key/value pairs to the payments.



```javascript

metadata: {

&#x20;   'order\_id': '10039'

}

```



\## Supported Networks (optional)



This optional configuration option is used to set accepted card networks in the form.\&#x20;



The default value is all networks except `amex`.



Supported Networks:



\- Mada (mada)

\- Visa (visa)

\- Mastercard (mastercard)

\- American Express (amex)

\- UnionPay (unionpay)



```javascript

supported\_networks: \['mada', 'visa', 'mastercard', 'amex', 'unionpay'];

```



\## Fixed Width (optional)



This option is used to limit the form width to only `360px` and it is enabled by default.\&#x20;



To disable this just set it to `false`.



```javascript

fixed\_width: false;

```



\## Apply Coupon (optional)



Controls coupon application; the coupon is applied by default if available, and this option is only needed when you want to disable it.



```javascript

apply\_coupon: false;

```



\## On Initiating (optional)



This callback is used to handle the event when a user starts a payment method

and before any information is sent to Moyasar's API. You can use this to perform

any last-second validations or to prepare something.



When you handle this event, you can return a `false` to stop the payment process,

or a dictionary that is either empty or contains a `description`, `callback\_url`, `amount`, or `metadata`

values to update the form configurations if you need to.



If you need to do a long-running process, you can return a `Promise` that returns

either of the mentioned values before.



Here is an example to stop the form from submitting:



```javascript

on\_initiating: async function() {

&#x20;   if (somethingIsWrong) {

&#x20;       return false;

&#x20;   }

}

```



Make the form proceed:



```javascript

on\_initiating: async function() {

&#x20;   return true;

}

```



Make the form proceed with overriding any of these values:



```javascript

on\_initiating: async function() {

&#x20;   return {

&#x20;       amount: 20000,

&#x20;       description: 'VIP customer',

&#x20;       callback\_url: 'https://vip.bookstore.com/moyasar-callback'

&#x20;       metadata: {

&#x20;           customerType: 'VIP',

&#x20;       }

&#x20;   };

}

```



\## On Completed (optional)



This event is fired when a payment is created by Moyasar's API. You can intercept the payment to save it or do any other processing.



```javascript

on\_completed: async function(payment) {

&#x20;   // Do stuff with payment object

}

```



\## On Failure (optional)



This event is used to handle payment failure, you will get a `string` if there is an error.



```javascript

on\_failure: async function(error) {

&#x20;   // Handle error

}

```



\## On Redirect (optional)



When the form finishes its work and is about to redirect the user, you can intercept this action and handle redirection manually. Here is an example:



```javascript

on\_redirect: async function(url) {

&#x20;   // Handle redirection manually

}

```



\## Tokenize (Save) Credit Card (optional)



This option allows you to tokenize credit card information after successfully completing the transaction.



```javascript

credit\_card: {

&#x20;   save\_card: true,

}

```



\## Manual Payments (optional)



This option allows you to only authorize payments without capturing them. To capture the payment, you need to make an API call to the capture endpoint later on. Please review the API section for more details.



```javascript

credit\_card: {

&#x20;   manual: true,

}

```



```javascript

apple\_pay: {

&#x20;   manual: true,

}

```



```javascript

samsung\_pay: {

&#x20;   manual: true,

}

```



```javascript

apple\_pay: {

&#x20;   manual: true,

}

```



```javascript

samsung\_pay: {

&#x20;   manual: true,

}

```



\## Sender and Recipient (optional)



Passing both `sender` and `recipient` turns the payment into an Account Funding Transaction (AFT), used for wallet top-ups, remittances, and similar transfers. The two keys must be provided together, and AFT is only available for `creditcard`, `applepay`, and `samsungpay`. See the \[Account Funding Transactions](../../account-funding-transactions/introduction.mdx) guide for the full list of keys and validation rules.



```javascript

sender: {

&#x20;   first\_name: 'Mohammed',

&#x20;   last\_name: 'Ali',

&#x20;   address: 'King Fahd Road',

&#x20;   id\_type: 'NTID',

&#x20;   id: '1234567890',

&#x20;   phone\_number: '+966500000000',

},

recipient: {

&#x20;   first\_name: 'Ahmed',

&#x20;   last\_name: 'Ali',

&#x20;   address: 'Olaya Street',

},

```



\## Statement Descriptor



Allows the merchant to add a statement descriptor for the payment that will show in the card statement.



```javascript

{

&#x20; statement\_descriptor: 'Merchant Name';

}

```



\## Apple Pay Configurations (Required)



:::tip

Only required if apple pay is enabled.\&#x20;

:::



This is an object that contains Apple Pay specific configurations. Here is an example:



```javascript

apple\_pay: {

&#x20; // Apple Pay Configurations

}

```



\## Version (optional)



This is used to specify the Apple Pay JS version. The default is `6`. Here is an example:



```javascript

apple\_pay: {

&#x20; version: 7;

}

```



\## Country (required)



Apple Pay merchant country.



```javascript

apple\_pay: {

&#x20; country: 'SA';

}

```



\## Merchant Capabilities (optional)



Merchant capabilities to activate this Apple Pay session. Default is:



```javascript

apple\_pay: {

&#x20;   merchant\_capabilities: \[

&#x20;       'supports3DS',

&#x20;       'supportsCredit',

&#x20;       'supportsDebit'

&#x20;   ],

},

```



\## Label (required)



Label to be displayed in the payment modal.



```javascript

apple\_pay: {

&#x20; label: 'Ali Hardware Store';

}

```



\## Merchant Validation URL (required)



This URL is used to initiate the Apple Pay session. A `POST` request will be made

to the specified endpoint with a `JSON` object containing the URL.\&#x20;



Here is the `JSON`snippet:



```json

{

&#x20; "validation\_url": "https://apple-pay-gateway.apple.com/paymentservices/paymentSession"

}

```



The endpoint must return a response with the header `Content-Type: application/json` and the session object obtained from Apple.



Here is the configuration example:



```javascript

apple\_pay: {

&#x20; validate\_merchant\_url: 'https://mystore.test/applepay/validate-merchant';

}

```



In order to perform merchant validation, you need to register for an \[apple developer account](https://developer.apple.com/apple-pay/) and sign up for the Apple Developer program.



Now you must use the provided URL to perform the \[merchant validation.](https://developer.apple.com/documentation/apple\_pay\_on\_the\_web/apple\_pay\_js\_api/requesting\_an\_apple\_pay\_payment\_session)



\## Supported Countries (Optional)



An array of countries that cards are allowed from.



Default: `\['SA']`. Only Saudi Arabia is enabled by default to prevent fraudulent transactions, you may enable more countries at your own risk.



```javascript

apple\_pay: {

&#x20; supported\_countries: \['SA', 'US'];

}

```



\## Tokenize (Save) Apple Pay (optional)



This option allows you to tokenize credit card information after successfully completing the transaction.



```javascript

apple\_pay: {

&#x20;   save\_card: true,

}

```



\## Samsung Pay Configurations (Required)



:::tip

Only required if Samsung Pay is enabled.\&#x20;

:::



This is an object that contains Samsung Pay specific configurations. Here is an example:



```javascript

samsung\_pay: {

&#x20; // Samsung Pay Configurations

}

```



\## Service ID (required)



This is used to specify the Samsung Pay service ID. Here is an example:



```javascript

samsung\_pay: {

&#x20; service\_id: 'your\_service\_id';

}

```



\## Order Number (required)



This is used to specify the Samsung Pay order number. Here is an example:



```javascript

samsung\_pay: {

&#x20; order\_number: 'unique\_order\_number';

}

```



\## Label (required)



Label to be displayed in the Samsung Pay payment sheet.



```javascript

samsung\_pay: {

&#x20; label: 'Store Name';

}

```



\## Country (required)



Samsung Pay merchant country.



```javascript

samsung\_pay: {

&#x20; country: 'SA';

}

```



\## Environment (required)



This is used to specify the Samsung Pay environment. Options are `PRODUCTION` and `STAGE`.



:::tip

We recommend always setting this option to `PRODUCTION`.

If you are testing, you can use the Moyasar API key along with the Samsung Pay CSR from the testing environment.



`STAGE` should only be used when testing with a Samsung Pay staging wallet APK and Service ID.

:::



```javascript

samsung\_pay: {

&#x20; environment: 'PRODUCTION';

}

```



\## Tokenize (Save) Samsung pay (optional)



This option allows you to tokenize credit card information after successfully completing the transaction.



```javascript

samsung\_pay: {

&#x20;   save\_card: true,

}

```



\## Tokenize (Save) Samsung pay (optional)



This option allows you to tokenize credit card information after successfully completing the transaction.



```javascript

samsung\_pay: {

&#x20;   save\_card: true,

}

```



\# Advanced Integration



If the form does not satisfy your needs, you can always build your own integration solution, and try the \[custom UI approach.](../../card-payments/custom-ui.mdx)



\---



\## Translations



This page contains the reference translations for \*\*Arabic\*\* and \*\*English\*\* languages for the Moyasar payment form.



\## Arabic



```json

{

&#x20; "error.authentication\_error": "خطأ في عملية المصادقة ، خدمة الدفع غير متوفرة حاليًا",

&#x20; "error.authorization\_error": "خطأ في عملية التحقق من الصلاحيات ، خدمة الدفع غير متوفرة حاليًا",

&#x20; "error.network": "خطأ في محاولة الإتصال",

&#x20; "error.unknown": "حصل خطأ غير معروف",

&#x20; "error.invalid\_mobile": "رقم الجوال غير صحيح",

&#x20; "error.invalid\_otp": "رمز التحقق غير صحيح",

&#x20; "error.invalid\_request\_error": "طلب عملية الدفع غير صحيح",

&#x20; "error.mobile\_not\_registered": "رقم الجوال غير مسجل",

&#x20; "error.account\_inactive\_error": "حساب البائع غير فعال",

&#x20; "error.invalid\_name": "يجب إدخال الإسم الأول والأخير",

&#x20; "error.unsupported\_cc\_type": "نوع البطاقة الإئتمانية غير مدعوم",

&#x20; "error.invalid\_cc\_number": "رقم البطاقة الإئتمانية غير صحيح",

&#x20; "error.invalid\_date": "تاريخ الإنتهاء غير صحيح",

&#x20; "error.invalid\_month": "شهر الإنتهاء غير صحيح",

&#x20; "error.invalid\_year": "سنة الإنتهاء غير صحيحة",

&#x20; "error.invalid\_csc": "رمز الأمان للبطاقة غير صحيح",

&#x20; "error.cant\_start\_payment": "حصل خطأ أثناء محاولة بدء عملية الدفع ، نرجوا المحاولة مره أخرى",

&#x20; "error.otp\_time\_out": "الوقت المسموح لإستخدام رمز التحقق إنتهى ، نرجوا المحاولة مره أخرى",

&#x20; "error.api\_error": "حدث خطأ أثناء محاولة الإتصال ، يرجى تحديث الصفحة و المحاولة مره أخرى.",



&#x20; "error.m070": "3Ds غير مسموح للبائع إستخدام ميزة التحقق الثلاثي",

&#x20; "error.m071": "3Ds يجب على البائع إستخدام ميزة التحقق الثلاثي لإستقبال المدفوعات",

&#x20; "error.m072": "لا يوجد للبائع حساب بنكي فعال",

&#x20; "error.m074": "بطاقة الإئتمان تم إصدارها من أحد البلدان الغير مسموح لها بالدفع هنا",

&#x20; "error.m075": "لا يمكن للبائع إستخدام خدمة الفوترة",

&#x20; "error.m076": "لا يمكن للبائع إستخدام طريقة الدفع",

&#x20; "error.m077": "لإستقبال المدفوعات STC Pay لا يمكن للبائع إستخدام خدمة",



&#x20; "form.cc": "بطاقة الإئتمان",

&#x20; "form.code": "رمز التحقق",

&#x20; "form.mobile": "رقم الجوال",

&#x20; "form.otp": "رمز التحقق",

&#x20; "form.required": "مطلوب",

&#x20; "form.name\_on\_card": "الإسم على البطاقة",

&#x20; "form.last\_name": "الإسم الأخير",

&#x20; "form.card\_info": "معلومات بطاقة الإئتمان",

&#x20; "form.date": "تاريخ الإنتهاء",

&#x20; "form.csc": "رمز الأمان CVC",

&#x20; "form.or\_pay\_with\_card": "أو إدفع بإستخدام بطاقتك الإئتمانية",

&#x20; "form.powered\_by": "خدمة الدفع مقدمة من قبل",

&#x20; "form.save\_card\_notice": ".سيتم حفظ بيانات البطاقة عند إتمام العملية",



&#x20; "button.pay": "إدفع",

&#x20; "button.verify": "تحقق",

&#x20; "button.proceed": "إتمام العملية",

&#x20; "button.cancel": "إلغاء",



&#x20; "validation.is\_invalid": "قيمة :attr غير صحيحة",

&#x20; "validation.can\_t\_be\_blank": "قيمة :attr مطلوبة",

&#x20; "validation.should\_be\_english\_letters\_only": "الإسم يجب أن يحتوي على حروف إنجليزية و مسافات فقط",

&#x20; "validation.first\_and\_last\_name\_required": "الإسم الأول والأخير مطلوب",



&#x20; "common.moyasar": "ميسر",

&#x20; "common.test\_mode\_disclaimer": "!وضع المدفوعات التجريبي ، الرجاء عدم إستخدامه في البيئة التشغيلية",



&#x20; "config.error.no\_methods": "لا توجد أي وسيلة دفع متاحة",

&#x20; "config.error.no\_networks": "لم يتم إعداد شبكات الدفع بشكل صحيح"

}

```



\## English



```json

{

&#x20; "error.authentication\_error": "Authentication error, service is unavailable now",

&#x20; "error.authorization\_error": "Authorization error, service is unavailable now",

&#x20; "error.network": "Network Error",

&#x20; "error.unknown": "Unexpected error occurred",

&#x20; "error.invalid\_mobile": "Invalid mobile number",

&#x20; "error.invalid\_otp": "Invalid verification code",

&#x20; "error.invalid\_request\_error": "Invalid payment request",

&#x20; "error.mobile\_not\_registered": "Mobile number is not registered",

&#x20; "error.account\_inactive\_error": "Merchant account is not active",

&#x20; "error.invalid\_name": "First and last names are required",

&#x20; "error.unsupported\_cc\_type": "Unsupported card type",

&#x20; "error.invalid\_cc\_number": "Invalid credit card",

&#x20; "error.invalid\_date": "Invalid date",

&#x20; "error.invalid\_month": "Invalid month",

&#x20; "error.invalid\_year": "Invalid year",

&#x20; "error.invalid\_csc": "Invalid CVC number",

&#x20; "error.cant\_start\_payment": "Error initiating payment, please try again later",

&#x20; "error.otp\_time\_out": "OTP time has finished, please try again",

&#x20; "error.api\_error": "An error has occurred, please refresh the page and try again.",



&#x20; "error.m070": "Merchant is not allowed to transact in 3Ds",

&#x20; "error.m071": "Merchant is not allowed to transact directly without 3Ds",

&#x20; "error.m072": "Merchant does not have bank MID specified",

&#x20; "error.m074": "Credit card country is not allowed",

&#x20; "error.m075": "Merchant account is not subscribed to Moyasar invoices",

&#x20; "error.m076": "Merchant account is not allowed to use this payment method",

&#x20; "error.m077": "Merchant account can't use STC Pay method",



&#x20; "form.cc": "Credit Card",

&#x20; "form.code": "Code",

&#x20; "form.mobile": "Mobile number",

&#x20; "form.otp": "Verification code",

&#x20; "form.required": "Required",

&#x20; "form.name\_on\_card": "Name on card",

&#x20; "form.last\_name": "Last name",

&#x20; "form.card\_info": "Card information",

&#x20; "form.date": "Expiry date",

&#x20; "form.csc": "CVC",

&#x20; "form.or\_pay\_with\_card": "Or pay with card",

&#x20; "form.powered\_by": "Powered by",

&#x20; "form.save\_card\_notice": "You card data will be saved upon submit.",



&#x20; "button.pay": "Pay",

&#x20; "button.verify": "Verify",

&#x20; "button.proceed": "Proceed",

&#x20; "button.cancel": "Cancel",



&#x20; "validation.is\_invalid": "Invalid :attr",

&#x20; "validation.can\_t\_be\_blank": ":attr is required",

&#x20; "validation.should\_be\_english\_letters\_only": "Name may only have English alphabet and spaces",

&#x20; "validation.first\_and\_last\_name\_required": "Both first and last name are required",



&#x20; "common.moyasar": "Moyasar",

&#x20; "common.test\_mode\_disclaimer": "Test Mode Enabled: Please do not use in production!",



&#x20; "config.error.no\_methods": "No payment method available",

&#x20; "config.error.no\_networks": "No networks configured",

&#x20; "config.error.no\_amount": "Amount is not configured",

&#x20; "config.error.no\_currency": "Currency is not configured",

&#x20; "config.error.no\_country": "Country is not configured",

&#x20; "config.error.no\_description": "Payment description is not configured",

&#x20; "config.error.no\_api\_key": "API key is not configured",

&#x20; "config.error.no\_callback\_url": "Callback URL is not configured",

&#x20; "config.error.no\_applepay\_label": "Apple Pay label is missing",

&#x20; "config.error.no\_validate\_merchant\_url": "Apple Pay validate merchant URL is missing"

}

```



\---



\## Response Codes



\# Gateway Response Codes



Gateway response codes are two-character values returned in `source.response\_code` that indicate the status or failure reason of a

given payment. Response codes are only available when the payment has been sent through the acquirer gateway

and will be `null` otherwise (for example 3-D Secure failures, blocked cards, wallet token errors and timeouts, see \[Payment Errors](./payment-errors.md)).



These codes apply to \*\*Card\*\*, \*\*Apple Pay\*\*, \*\*Google Pay\*\* and \*\*Samsung Pay\*\* payments.



:::info

`00` is the approval code. Always rely on the payment `status` (`paid`, `authorized`, `captured` or `failed`) as the final result, and map failures on the code, not on `source.message`, which is the bank's own wording.

:::



| \*\*Code\*\* | \*\*Reason\*\*                                        | \*\*Status\*\* | \*\*Explanation\*\*                                                                                                                                           |

| :------- | :------------------------------------------------ | :--------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |

| \*\*00\*\*   | Transaction Approved                              | paid       | The transaction was successful.                                                                                                                           |

| \*\*01\*\*   | Refer to Issuer                                   | failed     | The card's bank found an issue. Contact the bank or try another card.                                                                                     |

| \*\*02\*\*   | Refer to Issuer, special                          | failed     | The card's bank found an issue. Contact the bank or try another card.                                                                                     |

| \*\*03\*\*   | No Merchant                                       | failed     | The merchant ID is invalid. Contact your bank with the correct merchant account number.                                                                   |

| \*\*04\*\*   | Pick Up Card                                      | failed     | The bank declined the transaction and wants the card to be kept due to it being reported lost or stolen. Use another card.                                |

| \*\*05\*\*   | Do Not Honour                                     | failed     | The bank declined the transaction due to a security issue or lack of funds. Use another card.                                                             |

| \*\*06\*\*   | Error                                             | failed     | The card's bank declined the transaction due to a card number error. Contact the bank or try another card.                                                |

| \*\*07\*\*   | Pick Up Card, Special                             | failed     | The bank declined the transaction and wants the card to be kept due to it being reported lost or stolen. Use another card.                                |

| \*\*08\*\*   | Honor With Identification / Issuer Timeout        | depends    | The card's bank did not respond in time, or asked for identification. Rely on the payment `status` for the final result.                                  |

| \*\*09\*\*   | Request In Progress                               | failed     | The card's bank found an issue. Contact the bank or try another card.                                                                                     |

| \*\*10\*\*   | Approved For Partial Amount                       | depends    | Rely on the payment `status` for the final result.                                                                                                        |

| \*\*11\*\*   | Approved, VIP                                     | depends    | Rely on the payment `status` for the final result.                                                                                                        |

| \*\*12\*\*   | Invalid Transaction                               | failed     | The bank declined the transaction due to incorrect information. Check and retry.                                                                          |

| \*\*13\*\*   | Invalid Amount                                    | failed     | There's an error with the amount entry. Check your website’s code.                                                                                        |

| \*\*14\*\*   | Invalid Card Number                               | failed     | The bank declined the transaction because the card number does not exist. Check the details and retry.                                                    |

| \*\*15\*\*   | No Issuer                                         | failed     | The card's bank does not exist. Check the details and retry.                                                                                              |

| \*\*16\*\*   | Approved, Update Track 3                          | depends    | Rely on the payment `status` for the final result.                                                                                                        |

| \*\*19\*\*   | Re-enter Last Transaction                         | failed     | The transaction was not processed. Try processing again.                                                                                                  |

| \*\*21\*\*   | No Action Taken                                   | failed     | The card's bank found an issue. Contact the bank or try another card.                                                                                     |

| \*\*22\*\*   | Suspected Malfunction                             | failed     | The bank could not be contacted during the transaction. Check the details and retry.                                                                      |

| \*\*23\*\*   | Unacceptable Transaction Fee                      | failed     | An unspecified error occurred.                                                                                                                            |

| \*\*25\*\*   | Unable to Locate Record On File                   | failed     | The bank does not recognize the card details. Check the details and retry.                                                                                |

| \*\*30\*\*   | Format Error                                      | failed     | The bank does not recognize the transaction details. Check and retry, noting the TID might be incorrect.                                                  |

| \*\*31\*\*   | Bank Not Supported By Switch                      | failed     | The bank declined the transaction for mail/telephone, fax, email, or internet orders, particularly with a Discover Card. Use another card.                |

| \*\*33\*\*   | Expired Card, Capture                             | failed     | The bank declined the transaction because the card has expired. Check the expiry date and retry.                                                          |

| \*\*34\*\*   | Suspected Fraud, Retain Card                      | failed     | The bank suspects fraud on this card.                                                                                                                     |

| \*\*35\*\*   | Card Acceptor, Contact Acquirer, Retain Card      | failed     | The bank declined the transaction and wants the card to be kept due to it being reported lost or stolen. Use another card.                                |

| \*\*36\*\*   | Restricted Card, Retain Card                      | failed     | The bank declined the transaction and wants the card to be kept due to it being reported lost or stolen. Use another card.                                |

| \*\*37\*\*   | Contact Acquirer Security Department, Retain Card | failed     | The bank declined the transaction and wants the card to be kept due to it being reported lost or stolen. Use another card.                                |

| \*\*38\*\*   | PIN Tries Exceeded, Capture                       | failed     | The bank declined the transaction due to wrong PIN entered three times. It also requested retaining the card. Use another card and contact your bank.     |

| \*\*39\*\*   | No Credit Account                                 | failed     | The bank declined the transaction as the card is not linked to a credit account. Use another card.                                                        |

| \*\*40\*\*   | Function Not Supported                            | failed     | The bank declined the transaction as it doesn't allow this type of transaction. Use another card.                                                         |

| \*\*41\*\*   | Lost Card                                         | failed     | The bank declined the transaction because the card was reported lost. Use another card.                                                                   |

| \*\*42\*\*   | No Universal Account                              | failed     | The bank declined the transaction as the account type selected is not valid for this card. Use another card.                                              |

| \*\*43\*\*   | Stolen Card                                       | failed     | The bank declined the transaction because the card was reported stolen. Use another card.                                                                 |

| \*\*44\*\*   | No Investment Account                             | failed     | The bank declined the transaction as the account type selected is not valid for this card. Use another card.                                              |

| \*\*46\*\*   | Account Closed                                    | failed     | The bank declined the transaction because the card's account is closed. Use another card.                                                                 |

| \*\*51\*\*   | Insufficient Funds                                | failed     | The bank declined the transaction due to insufficient funds. Use another card.                                                                            |

| \*\*52\*\*   | No Cheque Account                                 | failed     | The bank declined the transaction as the linked cheque account does not exist. Use another card.                                                          |

| \*\*53\*\*   | No Savings Account                                | failed     | The bank declined the transaction as the linked savings account does not exist. Use another card.                                                         |

| \*\*54\*\*   | Expired Card                                      | failed     | The bank declined the transaction because the card has expired. Check the expiry date and retry, or use another card.                                     |

| \*\*55\*\*   | Incorrect PIN                                     | failed     | The bank declined the transaction due to an incorrect PIN. Re-enter PIN or use another card.                                                              |

| \*\*56\*\*   | No Card Record                                    | failed     | The bank declined the transaction because the card number does not exist. Use another card.                                                               |

| \*\*57\*\*   | Function Not Permitted to Cardholder              | failed     | The bank declined the transaction because this card can't be used for this transaction. Use another card.                                                 |

| \*\*59\*\*   | Suspected Fraud                                   | failed     | The bank declined this transaction due to suspected fraud.                                                                                                |

| \*\*60\*\*   | Acceptor Contact Acquirer                         | failed     | The bank declined the transaction. Contact your bank and try again.                                                                                       |

| \*\*61\*\*   | Exceeds Withdrawal Limit                          | failed     | The bank declined the transaction as it exceeds the card's limit. Use another card.                                                                       |

| \*\*62\*\*   | Restricted Card                                   | failed     | The bank declined the transaction due to restrictions on the card. Use another card.                                                                      |

| \*\*63\*\*   | Security Violation                                | failed     | The bank declined the transaction. Use another card.                                                                                                      |

| \*\*64\*\*   | Original Amount Incorrect                         | failed     | The bank declined the transaction due to a wrong amount being processed. Check the amount and retry.                                                      |

| \*\*65\*\*   | Exceeds withdrawal                                | failed     | The bank declined the transaction as the withdrawal limit was exceeded. Use another card.                                                                 |

| \*\*66\*\*   | Acceptor Contact Acquirer, Security               | failed     | The bank declined the transaction and asks the merchant to contact the bank. Use another card.                                                            |

| \*\*67\*\*   | Capture Card                                      | failed     | The bank declined the transaction as the card is suspected counterfeit and should be kept. Use another card.                                              |

| \*\*75\*\*   | PIN Tries Exceeded                                | failed     | The bank declined the transaction because the wrong PIN was entered too many times. Use another card.                                                     |

| \*\*78\*\*   | Inactive Card / Transaction Not Found             | failed     | The card is inactive or blocked by the bank, or the original transaction could not be found. Use another card or contact the bank.                        |

| \*\*79\*\*   | Incorrect CVV / Invalid Card Data                 | failed     | The bank declined the transaction because the CVV or other card data is incorrect. Check the details and retry, or use another card.                      |

| \*\*82\*\*   | CVV Validation Error                              | failed     | The bank declined the transaction because of an incorrect CVV. Check the CVV details and retry. If unsuccessful, use another card.                        |

| \*\*90\*\*   | Cutoff In Progress / Exceeds Limit                | failed     | The bank is temporarily unable to process the card, or the transaction exceeds a card, frequency or recurring limit. Try again later or use another card. |

| \*\*91\*\*   | Card Issuer Unavailable / Timeout                 | failed     | The bank or payment switch could not be contacted, or did not respond in time. Try again later.                                                           |

| \*\*92\*\*   | Unable To Route Transaction                       | failed     | The bank could not be found for routing, often with a test card number. Try the transaction again.                                                        |

| \*\*93\*\*   | Cannot Complete, Violation Of The Law             | failed     | The bank declined the transaction and requests the customer to contact their bank. Use another card.                                                      |

| \*\*94\*\*   | Duplicate Transaction                             | failed     | The bank declined the transaction as it seems to be a duplicate. No further action required.                                                              |

| \*\*96\*\*   | System Error                                      | failed     | The bank could not process the transaction. Try again later.                                                                                              |



\---



\## Payment Errors



When a payment is declined or fails, the API still answers with HTTP `201` and returns the payment with `status` set to `failed`. Two fields on the payment `source` explain the failure:



| Field                  | Description                                                                                                                                                                                                                                   |

| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

| `source.message`       | Human-readable reason. When the issuer or acquirer declines, this is their own text and it can differ between banks and gateways for the same reason (for example `DECLINED`, `DO NOT HONOUR`, `INSUFFICIENT FUNDS` or `INSUFFICIENT\_FUNDS`). |

| `source.response\_code` | Two-character code returned by the acquirer. See \[Response Codes](./gateway-response-codes.md). It is `null` when the payment failed before reaching the acquirer (3-D Secure failures, blocks, token errors, timeouts).                      |



:::tip Mapping errors on your side

Use `status` to decide whether the payment succeeded, and map failures on `source.response\_code` when it is present. Use `source.message` for display and logging only: issuer and acquirer messages are not a fixed list and can change without notice. When `source.response\_code` is `null`, use the \[messages generated by Moyasar](#messages-generated-by-moyasar) and the \[3DS errors](./3ds-errors.md).

:::



Requests that are rejected before a payment is created (invalid parameters, authentication, rate limits) return an HTTP error instead. Those are described in \[API errors](../../api/errors.md).



\## Messages generated by Moyasar



These are the most common messages set by Moyasar itself. Their text is stable and `source.response\_code` is `null` for all of them. This list is not exhaustive: Moyasar can also set other messages, for example when it translates an acquirer result that comes with a `source.response\_code`. In that case, map on the code.



| Message                                                    | Applies to                         | Description (English)                                                                                                                                                                                                                                                              | Description (Arabic)                                                                                                                                                                                                       |

| ---------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

| `TIMED\_OUT`                                                | All card sources                   | No final answer was received from the acquirer in time. The customer can try again. If the payment later turns out to have gone through, Moyasar reverses it: its `status` becomes `voided` or `refunded` and the message becomes `TIMED\_OUT: reversed due to connection timeout`. | لم يصل رد نهائي من البنك المحصّل في الوقت المحدد، يمكن للعميل المحاولة مرة أخرى. إذا تبيّن لاحقاً أن العملية تمت، يلغيها ميسر وتصبح حالتها `voided` أو `refunded` والرسالة `TIMED\_OUT: reversed due to connection timeout` |

| `Acquirer Connection Error`                                | All card sources                   | Moyasar could not connect to the acquirer. The customer can try again.                                                                                                                                                                                                             | تعذر على ميسر الاتصال بالبنك المحصّل، يمكن للعميل المحاولة مرة أخرى                                                                                                                                                        |

| `DNS Error`                                                | All card sources                   | Moyasar could not reach the acquirer. The customer can try again.                                                                                                                                                                                                                  | تعذر على ميسر الوصول إلى البنك المحصّل، يمكن للعميل المحاولة مرة أخرى                                                                                                                                                      |

| `ACQUIRER PG SYSTEM ERROR`                                 | All card sources                   | The acquirer returned a system error. The customer can try again.                                                                                                                                                                                                                  | أعاد البنك المحصّل خطأ في النظام، يمكن للعميل المحاولة مرة أخرى                                                                                                                                                            |

| `BLOCKED: CARD COUNTRY NOT ALLOWED`                        | All card sources                   | The card was issued in a country your account doesn't accept.                                                                                                                                                                                                                      | البطاقة صادرة من دولة غير مسموح بها في حسابك                                                                                                                                                                               |

| `BLOCKED: Card in blocked list`                            | All card sources                   | The card matches a block rule on your account.                                                                                                                                                                                                                                     | البطاقة مدرجة في قائمة الحظر الخاصة بحسابك                                                                                                                                                                                 |

| `BLOCKED: Card is not in allowed list`                     | All card sources                   | Your account only accepts listed cards, and this card isn't one of them.                                                                                                                                                                                                           | حسابك يقبل بطاقات محددة فقط وهذه البطاقة ليست منها                                                                                                                                                                         |

| `BLOCKED: Unauthenticated Transaction`                     | Card                               | The payment was not authenticated with 3-D Secure and your account requires it.                                                                                                                                                                                                    | لم تتم مصادقة العملية عبر `3D-Secure` وحسابك يتطلب ذلك                                                                                                                                                                     |

| `BLOCKED: High Risk Transaction`                           | All card sources                   | The payment was declined by fraud risk checks.                                                                                                                                                                                                                                     | تم رفض العملية من قبل فحوصات مخاطر الاحتيال                                                                                                                                                                                |

| `BLOCKED: Authentication failed or not permitted (ECI xx)` | Apple Pay, Google Pay, Samsung Pay | The wallet's authentication result (ECI value shown) is not accepted for your account.                                                                                                                                                                                             | نتيجة مصادقة المحفظة (قيمة ECI الظاهرة) غير مقبولة لحسابك                                                                                                                                                                  |

| `MALFORMED TOKEN`                                          | Apple Pay, Google Pay, Samsung Pay | The wallet token sent in the request is not in a valid format.                                                                                                                                                                                                                     | رمز المحفظة المرسل في الطلب بصيغة غير صحيحة                                                                                                                                                                                |

| `TOKEN CANNOT BE DECRYPTED`                                | Apple Pay, Google Pay, Samsung Pay | The wallet token couldn't be decrypted, usually because the merchant certificate in the wallet portal doesn't match Moyasar's.                                                                                                                                                     | تعذر فك تشفير رمز المحفظة، غالباً بسبب عدم تطابق شهادة التاجر في بوابة المحفظة مع شهادة ميسر                                                                                                                               |

| Messages starting with `3DS:`                              | Card                               | 3-D Secure authentication failed. See \[3DS errors](./3ds-errors.md) for the full list.                                                                                                                                                                                             | فشلت مصادقة `3D-Secure`، راجع \[أخطاء 3DS](./3ds-errors.md)                                                                                                                                                                 |



\## Common issuer and acquirer messages



The following are messages commonly returned by banks, with a description of each. This list is not exhaustive.



| Error Message                                                                                                  | Description (English)                                                                                                                                                                                                     | Description (Arabic)                                                                                                                                                                                              |

| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

| \*\*1. INSUFFICIENT FUNDS\*\*                                                                                      | The card doesn't have sufficient funds to complete the transaction                                                                                                                                                        | لايوجد رصيد كافي في البطاقة                                                                                                                                                                                       |

| \*\*2. DECLINED\*\*                                                                                                | Transaction declined by the customer’s bank. The customer should use an alternate credit card                                                                                                                             | عملية مرفوضة من بنك العميل، يجب استخدام بطاقة أخرى بديلة                                                                                                                                                          |

| \*\*3. BLOCKED\*\*                                                                                                 | The acquiring bank blocked the transaction without specifying the reason "could be suspected of fraud"                                                                                                                    | البنك المحصل للأموال قام بحجب العملية دون تحديد سبب لذلك ، قد يكون إشتباه لعملية إحتيال                                                                                                                           |

| \*\*4. Allowed time frame for transaction has been expired\*\*                                                     | The payment process took too long (more than 15 minutes) and then failed. Either because the bank message containing the PIN was delayed to the customer’s mobile phone or because the customer was late in completing it | استغرقت عملية الدفع وقت أطول (أكثر من المسموح \*\*15 دقيقة\*\*) ثم فشلت ، إما بسبب تأخر رسالة البنك التي تحتوي على رمز التحقق إلى الهاتف المحمول الخاص بالعميل أو بسبب تأخر العميل في إكمالها                         |

| \*\*5. UNSPECIFIED FAILURE\*\*                                                                                     | The customer’s bank has declined the transaction for an undefined cause in their system. The customer should use an alternate credit card                                                                                 | رفض بنك العميل العملية لسبب غير محدد في نظامهم ، يجب على العميل استخدام بطاقة أخرى بديلة                                                                                                                          |

| \*\*6. EXPIRED CARD\*\*                                                                                            | The transaction failed as the card appears to have expired                                                                                                                                                                | فشلت العملية بسبب انتهاء البطاقة                                                                                                                                                                                  |

| \*\*7. TIMED OUT\*\*                                                                                               | The customer’s bank was unable to be connected. The customer should attempt to process this transaction again                                                                                                             | فشل الإتصال مع بنك العميل، يجب على العميل محاولة معالجة العملية مره أخرى                                                                                                                                          |

| \*\*8. Value 'xxxx' is invalid. value: xxxx - reason: Invalid secure code length\*\*                               | The security number (CVC/CVV) was entered incorrectly by the cardholder                                                                                                                                                   | تم إدخال رمز الأمان (CVC/CVV) بشكل خاطئ من قِبل حامل البطاقة                                                                                                                                                      |

| \*\*9. REFERRED\*\*                                                                                                | The customer’s bank has indicated there is a problem with the credit card number                                                                                                                                          | أشار بنك العميل إلى وجود مشكلة في رقم بطاقة الإئتمان                                                                                                                                                              |

| \*\*10. `3-D Secure` transaction attempt failed (AUTHENTICATION\_FAILED)\*\*                                        | Authentication is unsuccessful or not attempted by the cardholder                                                                                                                                                         | المصادقة غير ناجحة أو قد تم إلغاؤها من قِبل حامل البطاقة                                                                                                                                                          |

| \*\*11. `3-D Secure` transaction attempt failed (AUTHENTICATION\_ATTEMPTED)\*\*                                     | Either the cardholder or card issuing bank is not `3D-Secure` enrolled. `3D-Secure` card authentication is unsuccessful                                                                                                   | إما أن يكون حامل البطاقة أو البنك المصدّر للبطاقة غير مسجل في خدمة التحقق الأمني (`3D-Secure`)   مصادقة البطاقة (`3D-Secure`) غير ناجحة                                                                 |

| \*\*12. `3-D Secure` transaction attempt failed (AUTHENTICATION\_NOT\_AVAILABLE)\*\*                                 | Either the cardholder or card issuing bank is not `3D-Secure` enrolled. `3D-Secure` card authentication is unsuccessful                                                                                                   | إما أن يكون حامل البطاقة أو البنك المصدّر للبطاقة غير مسجل في خدمة التحقق الأمني (`3D-Secure`)  مصادقة البطاقة (`3D-Secure`) غير ناجحة                                                                  |

| \*\*13. `3-D Secure` transaction attempt failed (Missing parameter)\*\*                                            | There was an authentication error                                                                                                                                                                                         | حدث خطأ في المصادقة                                                                                                                                                                                               |

| \*\*14. `3-D Secure` transaction attempt failed (Relationship not found for merchantID XXX, card type VC)\*\*      | The merchant account is not configured to receive `Visa` transactions                                                                                                                                                     | لم يتاح لحساب التاجر من قِبل البنك بإستقبال عمليات فيزا                                                                                                                                                           |

| \*\*15. `3-D Secure` transaction attempt failed (Relationship not found for merchantID XXX, card type MC)\*\*      | The merchant account is not configured to receive `MasterCard` transactions                                                                                                                                               | لم يتاح لحساب التاجر من قِبل البنك بإستقبال عمليات ماستركارد                                                                                                                                                      |

| \*\*16. `3-D Secure` transaction attempt failed (CARD\_NOT\_ENROLLED)\*\*                                            | The card was not listed `3D-Secure` with the issuing bank. The cardholder needs to communicate with his bank to activate the card for online payment. Or the card number was entered incorrectly by the cardholder        | البطاقة غير مدرجة في خدمة التحقق الأمني (`3D-Secure`)، يجب على حامل البطاقة التواصل مع البنك الذي يتعامل معه لتمكين البطاقة من الدفع عبر الإنترنت . أو قد تم إدخال رقم البطاقة بشكل غير صحيح من قِبل حامل البطاقة |

| \*\*17. `3-D Secure` transaction attempt failed (Value 'xxx' is invalid. Cannot determine card brand.)\*\*         | The card number was entered incorrectly by the cardholder                                                                                                                                                                 | تم إدخال رقم البطاقة بشكل غير صحيح من قِبل حامل البطاقة                                                                                                                                                           |

| \*\*18. `3-D Secure` transaction attempt failed (Value 'xxx' is invalid. Unable to determine card payment.)\*\*    | The card number was entered incorrectly by the cardholder                                                                                                                                                                 | تم إدخال رقم البطاقة بشكل غير صحيح من قِبل حامل البطاقة                                                                                                                                                           |

| \*\*19. `3-D Secure` transaction attempt failed (Value 'xxx' is invalid. Amount exceeds maximum allowed limit)\*\* | The amount exceeded the limit per transaction                                                                                                                                                                             | المبلغ تجاوز الحد الأقصى و المسموح لكل عملية                                                                                                                                                                      |



\---



\## Tokenization



\# Tokenization



This page covers saving a card via the Moyasar payment form. For the full tokenization guide — including all approaches, token statuses, and how to charge with a saved token — see the \[Tokenization guides](../tokenization/overview).



\---



\## Step 1: Include Moyasar Form



Add the following tags inside the `<head>` of your page:



\## Step 2: Instantiate the payment form



Add an empty `` and call `Moyasar.init`:



```html title="HTML"



<script>

&#x20; window.Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   amount: 10000,

&#x20;   currency: 'SAR',

&#x20;   description: 'Order #123',

&#x20;   publishable\_api\_key: 'pk\_test\_YOUR\_PUBLISHABLE\_KEY',

&#x20;   callback\_url: 'https://merchant.example/return',

&#x20;   supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20;   methods: \['creditcard'],

&#x20; });

</script>

```



\## Step 3: Enable tokenization



Add `credit\_card.save\_card: true` to your config:



```html title="HTML"

<script>

&#x20; Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   amount: 10000,

&#x20;   currency: 'SAR',

&#x20;   description: 'Order #123',

&#x20;   publishable\_api\_key: 'pk\_test\_YOUR\_PUBLISHABLE\_KEY',

&#x20;   callback\_url: 'https://merchant.example/return',

&#x20;   supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20;   methods: \['creditcard'],

&#x20;   credit\_card: {

&#x20;     save\_card: true,

&#x20;   },

&#x20; });

</script>

```



\## Payment Form



\## Step 4: Save the token



Use `on\_completed` to capture the token before the 3DS redirect:



```js title="JS"

Moyasar.init({

&#x20; element: '.mysr-form',

&#x20; amount: 10000,

&#x20; currency: 'SAR',

&#x20; description: 'Order #123',

&#x20; publishable\_api\_key: 'pk\_test\_YOUR\_PUBLISHABLE\_KEY',

&#x20; callback\_url: 'https://merchant.example/return',

&#x20; supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20; methods: \['creditcard'],

&#x20; credit\_card: {

&#x20;   save\_card: true,

&#x20; },

&#x20; on\_completed: async function (payment) {

&#x20;   await saveTokenOnBackend(payment.source.token);

&#x20; },

});

```



The token ID is in `payment.source.token`. It appears in the `initiated` response — save it before the 3DS redirect. The token becomes `active` after the cardholder completes 3DS.



\## Next steps



\- \[Charge with a Token](../tokenization/tokenized-cards) — use an active token for recurring payments

\- \[Token Status Reference](../../api/other/tokens/token-status-reference.md)



\---



\## Basic Integration(Sadad-bill)



\# Basic Integration



Two ways to issue a bill — \*\*you only need one\*\*:



\- \*\*\[Payment Form](#option-1-payment-form)\*\* — drop-in widget with a SADAD button.

\- \*\*\[Payments API](#option-2-payments-api)\*\* — create it server-side (B2B, custom flows).



Either way, you then \[show the SADAD number](#display-the-sadad-number) and \[reconcile by webhook](#reconcile-the-payment).



\## Before you start



1\. \[Get your API keys](../dashboard/get-your-api-keys.md) — \*\*publishable\*\* for the form, \*\*secret\*\* for the API.

2\. Make sure SADAD Bill is enabled (on by default in \*\*test\*\*; contact support for \*\*live\*\*).

3\. Set up a \[webhook](../dashboard/setting-up-webhooks.md) for `payment\_paid` and `payment\_expired` — SADAD is paid out of band, so this is how you learn the outcome.



\## Option 1: Payment Form



Add `sadadbill` to `methods` and the form shows a SADAD button.



\### Include the form



Add these to your page `<head>`:



\### Initialize



```html title="HTML"



<script>

&#x20; window.Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   amount: 10000, // halalas; min 10000 (100.00 SAR)

&#x20;   currency: 'SAR',

&#x20;   description: 'Order #1001',

&#x20;   publishable\_api\_key: 'pk\_test\_YOUR\_PUBLISHABLE\_KEY',

&#x20;   callback\_url: 'https://your-site.com/sadad/return',

&#x20;   methods: \['sadadbill'],

&#x20; });

</script>

```



\### After the customer confirms



The form issues the bill and redirects to `callback\_url` — note `status=initiated` (issued, not paid):



```http request title="callback\_url"

https://your-site.com/sadad/return?id=e21048bc-378e-47f8-860f-129cfde465a0\&status=initiated\&message=

```



On your return page, \[fetch the payment](../../api/payments/02-fetch-payment.api.mdx) by `id`, then show the number and reconcile (below). To capture the `id` even if the redirect is interrupted, use `on\_completed`:



```javascript title="JS"

Moyasar.init({

&#x20; // ...same options as above

&#x20; on\_completed: async function (payment) {

&#x20;   await savePaymentOnBackend(payment);

&#x20; },

});

```



\## Option 2: Payments API



Set `source\[type]` to `sadadbill`. Amount is in halalas; minimum `10000` (100.00 SAR).



\*\*Endpoint:\*\* `POST /v1/payments`

\*\*Authentication:\*\* Secret key



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "description": "Order #1001",

&#x20; "source": { "type": "sadadbill" }

}

```



```bash title="POST /v1/payments"

curl https://api.moyasar.com/v1/payments \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -d "amount=10000" \\

&#x20; -d "currency=SAR" \\

&#x20; -d "description=Order #1001" \\

&#x20; -d "source\[type]=sadadbill"

```



Returns `initiated` with the bill in `source`:



```json

{

&#x20; "id": "e21048bc-378e-47f8-860f-129cfde465a0",

&#x20; "status": "initiated",

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "source": {

&#x20;   "type": "sadadbill",

&#x20;   "provider\_name": "sandbox-اختبار",

&#x20;   "biller\_code": "001",

&#x20;   "sadad\_number": "1234567890123",

&#x20;   "gateway\_id": "moyasar\_sb\_aQHM2nEqvGKHQyBns4We8",

&#x20;   "expired\_at": "2026-08-15",

&#x20;   "message": null

&#x20; }

}

```



:::note

A \*\*test\*\* key uses the \*\*sandbox\*\* provider (`biller\_code` `001`). Live accounts show your real provider.

:::



\### Set an expiry



Default is 29 days. Pass `source\[expired\_at]` (a `YYYY-MM-DD` future date, ≤29 days) for earlier:



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "description": "Order #1001",

&#x20; "source": { "type": "sadadbill", "expired\_at": "2026-08-01" }

}

```



```bash title="POST /v1/payments"

curl https://api.moyasar.com/v1/payments \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -d "amount=10000" \\

&#x20; -d "currency=SAR" \\

&#x20; -d "description=Order #1001" \\

&#x20; -d "source\[type]=sadadbill" \\

&#x20; -d "source\[expired\_at]=2026-08-01"

```



\## Display the SADAD number



Show `source.sadad\_number` and how to pay it, e.g.:



> Your SADAD bill is ready. In your bank app or an ATM, choose \*\*SADAD bill payment\*\*, select biller \*\*"X"\*\* (or code \*\*"Y"\*\*), enter \*\*"1234 5678 90123"\*\*, and pay before \*\*"15 Aug 2026"\*\*.



\## Reconcile the payment



A SADAD bill is paid later at the bank, so you learn the outcome by \[webhook](../dashboard/setting-up-webhooks.md) (same for form and API):



\- \*\*`payment\_paid`\*\* — fulfil the order.

\- \*\*`payment\_expired`\*\* — treat the order as unpaid.



Each event carries the full payment; match by `data.id` and check `data.status`.



\## For an invoice



If you use \[Moyasar invoices](../invoices/creating-invoices.md), SADAD appears on the hosted invoice page automatically when enabled. The bill's expiry matches the invoice (capped at 29 days); the invoice goes `on\_hold` while awaiting payment, then `paid`.



To create the payment yourself against an invoice, add `invoice\_id`:



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "description": "Invoice #1001",

&#x20; "invoice\_id": "8d444d87-3d8f-4fc4-a928-497496fdfdd4",

&#x20; "source": { "type": "sadadbill" }

}

```



```bash title="POST /v1/payments"

curl https://api.moyasar.com/v1/payments \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -d "amount=10000" \\

&#x20; -d "currency=SAR" \\

&#x20; -d "description=Invoice #1001" \\

&#x20; -d "invoice\_id=8d444d87-3d8f-4fc4-a928-497496fdfdd4" \\

&#x20; -d "source\[type]=sadadbill"

```



\## Not supported



Refund, capture, and void — SADAD bills are paid out of band; calling them returns an `unsupported\_operation` error.



\## Next



\- \[Test your integration](./testing.mdx).

\- \[Create Payment API reference](../../api/payments/01-create-payment.api.mdx).



\---



\## Overview(Sadad-bill)



\# SADAD Bill



Give your customer a \*\*SADAD number\*\* to pay later from any Saudi bank app or ATM — no card. You issue the bill; Moyasar webhooks you when it's paid or expires.



Best for orders and invoices paid out of band (B2B, deferred) — or customers who prefer their bank.



\## How it works



```mermaid

sequenceDiagram

&#x20;   participant Customer

&#x20;   participant Merchant as Merchant System

&#x20;   participant Moyasar as Moyasar API

&#x20;   participant Bank as Customer's Bank / SADAD



&#x20;   Customer->>Merchant: Chooses to pay with SADAD

&#x20;   Merchant->>Moyasar: Create payment (source.type = sadadbill)

&#x20;   Moyasar-->>Merchant: Payment initiated + sadad\_number

&#x20;   Merchant-->>Customer: Display the SADAD number

&#x20;   Note over Customer,Bank: Later, at their convenience

&#x20;   Customer->>Bank: Pays the SADAD number

&#x20;   Bank->>Moyasar: Payment notification

&#x20;   Moyasar-->>Merchant: Webhook payment\_paid

&#x20;   Note over Moyasar,Merchant: Or, if unpaid by expired\_at

&#x20;   Moyasar-->>Merchant: Webhook payment\_expired

```



\## Statuses



| Status      | Meaning                                    |

| ----------- | ------------------------------------------ |

| `initiated` | Issued, waiting to be paid.                |

| `paid`      | Paid. Done.                                |

| `expired`   | Not paid by `expired\_at`.                  |

| `failed`    | Couldn't be issued — see `source.message`. |



\## Response



Creating the payment returns `initiated` with a `source`:



```json

{

&#x20; "id": "e21048bc-378e-47f8-860f-129cfde465a0",

&#x20; "status": "initiated",

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "source": {

&#x20;   "type": "sadadbill",

&#x20;   "provider\_name": "Rosom-رسوم",

&#x20;   "biller\_code": "901",

&#x20;   "sadad\_number": "1234567890123",

&#x20;   "gateway\_id": "moyasar\_sb\_aQHM2nEqvGKHQyBns4We8",

&#x20;   "expired\_at": "2026-08-15",

&#x20;   "message": null

&#x20; }

}

```



Show `sadad\_number` to the customer — it's what they pay at their bank. `provider\_name` and `biller\_code` name the biller; `gateway\_id` is Moyasar's reference; `expired\_at` is the last day to pay.



\## Good to know



\- \*\*SAR only.\*\*

\- \*\*Expires in 29 days\*\* max. On an \[invoice](../invoices/creating-invoices.md), matches the invoice.

\- \*\*No refund, capture, or void.\*\*

\- \*\*On by default in test;\*\* contact support to enable live.



Next: \[Basic Integration](./basic-integration.mdx).



\---



\## Testing(Sadad-bill)



\# Testing SADAD Bill



Use a \*\*test key\*\* (`sk\_test\_...`). In test mode the bill is issued by a \*\*sandbox\*\* provider — a real-looking `sadad\_number` with no bank behind it.



\## Issue a test bill



\*\*Endpoint:\*\* `POST /v1/payments`

\*\*Authentication:\*\* Secret key



```json title="POST /v1/payments"

{

&#x20; "amount": 15000,

&#x20; "currency": "SAR",

&#x20; "description": "Test SADAD bill",

&#x20; "source": { "type": "sadadbill" }

}

```



```bash title="POST /v1/payments"

curl https://api.moyasar.com/v1/payments \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -d "amount=15000" \\

&#x20; -d "currency=SAR" \\

&#x20; -d "description=Test SADAD bill" \\

&#x20; -d "source\[type]=sadadbill"

```



Returns `initiated` with a fake `sadad\_number`:



```json

{

&#x20; "id": "e21048bc-378e-47f8-860f-129cfde465a0",

&#x20; "status": "initiated",

&#x20; "source": {

&#x20;   "type": "sadadbill",

&#x20;   "provider\_name": "sandbox-اختبار",

&#x20;   "biller\_code": "001",

&#x20;   "sadad\_number": "472858584297",

&#x20;   "gateway\_id": "moyasar\_sb\_aQHM2nEqvGKHQyBns4We8",

&#x20;   "expired\_at": "2026-08-17",

&#x20;   "message": null

&#x20; }

}

```



About 5 minutes later the sandbox settles the bill by webhook, just like production.



\## Drive the outcome



Every sandbox bill is \*\*paid\*\* after \~5 minutes — except one magic amount that \*\*expires\*\*:



| Amount                 | Outcome   | Webhook           |

| ---------------------- | --------- | ----------------- |

| `SAR 500.00` (`50000`) | `expired` | `payment\_expired` |

| any other amount       | `paid`    | `payment\_paid`    |



Use both to test your `payment\_paid` and `payment\_expired` handlers.



\## What to verify



\- You display `source.sadad\_number` and `source.expired\_at`.

\- Your `payment\_paid` handler fulfils the order and is idempotent (webhooks can repeat).

\- Your `payment\_expired` handler treats the order as unpaid.



\## Going live



Contact Moyasar support to enable SADAD Bill on your \*\*live\*\* account, then switch to your live key (`sk\_live\_...`).



\---



\## Basic Integration(Samsung-pay)



\# Samsung Pay Basic Integration



This page will guide you to integrate Samsung Pay payments within your website using our

Payment Form Javascript library.



\## Before Starting



Before you start accepting Samsung Pay, make sure you complete these steps first:



1\. Sign up for a Moyasar account on our \[dashboard.](https://dashboard.moyasar.com/register/new)

2\. \[Get your publishable API key ](../dashboard/get-your-api-keys.md)to authenticate your form payment requests.

3\. Create a Samsung Developer Account and Apply for Samsung Pay Service.

4\. Create Service ID and register your application.

5\. Review the Moyasar form configuration \[here](../references/form-configuration/index.md).



\## Supported Hardware



Samsung Pay is only supported on Samsung devices. Customers can add their cards to any Samsung mobile or wearable device

that supports Samsung Wallet.



\## Including Moyasar Form



Moyasar Form is a lightweight Javascript library that will take care of creating the payment components within your

website using a modern and responsive design.



You can start the integration by including the following tags within the `<head>` tag of your page:



\## Initiating the Payment Form



Once you decide on a good place for the form, add an empty `` tag and then invoke the `init` method on

the global `Moyasar` class.



```html title="HTML"



<script>

&#x20; window.Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   // Amount in the smallest currency unit.

&#x20;   // For example:

&#x20;   // 10 SAR = 10 \* 100 Halalas

&#x20;   // 10 KWD = 10 \* 1000 Fils

&#x20;   // 10 JPY = 10 JPY (Japanese Yen does not have fractions)

&#x20;   amount: 1000,

&#x20;   currency: 'SAR',

&#x20;   description: 'Coffee Order #1',

&#x20;   publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

&#x20;   callback\_url: 'https://moyasar.com/thanks',

&#x20;   supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20;   methods: \['samsungpay'],

&#x20;   samsung\_pay: {

&#x20;     service\_id: 'your\_service\_id',

&#x20;     order\_number: 'unique\_order\_number',

&#x20;     country: 'SA',

&#x20;     label: 'Store Name',

&#x20;     environment: 'PRODUCTION',

&#x20;   },

&#x20; });

</script>

```



\## Configuration Keys



Learn more about available configuration keys here \[form configuration.](../references/form-configuration/index.md)



\## Payment Form



\## Save Payment ID



This step is optional but \*\*highly recommended\*\* to save the payment ID which grants you the ability to verify payment details in case your user's connection drops.



To save the payment ID you can provide the \*\*on\_completed\*\* configuration option with an async function.



```jsx title="JS"

Moyasar.init({

&#x20; element: '.mysr-form',

&#x20; amount: 1000,

&#x20; currency: 'SAR',

&#x20; description: 'Coffee Order #1',

&#x20; publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

&#x20; callback\_url: 'https://moyasar.com/thanks',

&#x20; supported\_networks: \['visa', 'mastercard', 'mada'],

&#x20; methods: \['samsungpay'],

&#x20; samsung\_pay: {

&#x20;   service\_id: 'your\_service\_id',

&#x20;   order\_number: 'unique\_order\_number',

&#x20;   country: 'SA',

&#x20;   label: 'Store Name',

&#x20;   environment: 'PRODUCTION',

&#x20; },

&#x20; on\_completed: async function (payment) {

&#x20;   await savePaymentOnBackend(payment);

&#x20; },

});

```



The method `savePaymentOnBackend` is a placeholder, and you must provide your own custom logic.



\## Step 4: Verify Payment



Once the user has completed the payment and got redirected to your website or app using the `callback\_url`

you provided earlier, the following HTTP query parameters will be appended:



\- `id`

\- `status`

\- `message`



Here is an example:



```http request title="Callback URL"

https://www.my-store.com/payments\_redirect?id=79cced57-9deb-4c4b-8f48-59c124f79688\&status=paid\&message=Succeeded

```



Now fetch the payment using its \*\*id\*\* through our \[fetch API](../../api/payments/02-fetch-payment.api.mdx), and verify

its `status`, `amount`, and `currency` before accepting your user's order or completing any business action.



Next, just show success or failure according to the previous validation.



\---



\## Decrypted Token Payments(Samsung-pay)



\# Samsung Pay Decrypted Token Payments



If you decrypt Samsung Pay tokens on your own servers, you can send the decrypted card data to Moyasar instead of the

encrypted token.



\## Who is this guide for?



\- Merchants who decrypt Samsung Pay payment credentials with their own Samsung Pay certificate.



If you want Moyasar to decrypt the token for you, follow \[Samsung Pay Basic Integration](./basic-integration.mdx) instead.



\## Before Starting



\- Decrypt payment credentials with the private key from your own Samsung Pay registration. You don't need to upload a

&#x20; Samsung Pay certificate to Moyasar for this flow.

\- Your Samsung Pay Service ID is created in your own Samsung Developer account. See

&#x20; \[Samsung Developer Account](./samsung-pay-account.md).

\- Once decrypted, your systems hold the card number (DPAN) and cryptogram, so they must be PCI DSS compliant.



\## Create the Payment



Send the decrypted fields in `source` from your backend.



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Secret key



```json title="POST /v1/payments"

{

&#x20; "amount": 1000,

&#x20; "currency": "SAR",

&#x20; "description": "Order #1234",

&#x20; "source": {

&#x20;   "type": "samsungpay",

&#x20;   "number": "<tokenPAN>",

&#x20;   "month": 12,

&#x20;   "year": 28,

&#x20;   "cryptogram": "<cryptogram>",

&#x20;   "eci": "<eci\_indicator>"

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 1000,

&#x20;   "currency": "SAR",

&#x20;   "description": "Order #1234",

&#x20;   "source": {

&#x20;     "type": "samsungpay",

&#x20;     "number": "<tokenPAN>",

&#x20;     "month": 12,

&#x20;     "year": 28,

&#x20;     "cryptogram": "<cryptogram>",

&#x20;     "eci": "<eci\_indicator>"

&#x20;   }

&#x20; }'

```



`amount` is in the smallest currency unit, so `1000` is SAR 10.00.



\## Field Mapping



| Moyasar field       | Decrypted Samsung Pay field                       | Required | Notes                                                                                 |

| ------------------- | ------------------------------------------------- | -------- | ------------------------------------------------------------------------------------- |

| `source.number`     | `tokenPAN`                                        | Yes      |                                                                                       |

| `source.month`      | First two digits of `tokenPanExpiration` (`MMYY`) | Yes      | Integer from 1 to 12.                                                                 |

| `source.year`       | Last two digits of `tokenPanExpiration` (`MMYY`)  | Yes      | Two or four digits.                                                                   |

| `source.cryptogram` | `cryptogram`                                      | Yes      | Base64, up to 64 characters.                                                          |

| `source.eci`        | `eci\_indicator`                                   | No       | One of `00`, `01`, `02`, `05`, `06`, `07`. Omit it when Samsung Pay returns no value. |



The full request schema is listed as `SamsungPayDecryptTokenRequest` in

\[Create Payment](../../api/payments/01-create-payment.api.mdx).



\## Processing Rules



\- Each cryptogram can be used only once. Create the payment right after decrypting, and get a new Samsung Pay token for

&#x20; every payment and every retry.

\- There is no 3-D Secure redirect. The response is final: `status` is `paid` on success, or `failed` with the reason in

&#x20; `source.message`. See \[Payment Status Reference](../../api/payments/payment-status-reference.md).

\- By default, payments are accepted only with ECI `02`, `05` or `07`. Other values fail with

&#x20; `BLOCKED: Authentication failed or not permitted (ECI xx)`.

\- Never log or store the decrypted card number or cryptogram, and send them only over HTTPS.



\---



\## Samsung Developer Account



Before starting with Samsung Pay, a developer account is required for access to the service. This account must also

have access to Samsung Pay.



\## Create a Samsung Developer Account



If you haven't already, please create a Samsung Developer account by following this URL:



\- https://developer.samsung.com/



Once you have created an account, please register a business profile by visiting:



\- https://developer.samsung.com/enroll/business



\## Apply for Samsung Pay Service



Before using the Samsung Pay service, you need to apply to become a partner. This can be done using this URL:



\- https://developer.samsung.com/SamsungPay/business-partner/NTM0NTI4#goto-service



Samsung Wallet team in your respective country will review the application and you should recieve a notification

once it has been approved.



\## Download the CSR (Certificate Signing Request)



Samsung Pay requires you to provide an RSA public key in order for transaction details to be encrypted on the device

the decrypted by the payment gateway for processing. Moyasar takes care of this task for you by allowing you to generate

the required public key in CSR form.



To generate the required CSR, please login to your account on \[Moyasar Dashboard](https://dashboard.moyasar.com)

then navigate to \*\*Settings\*\* -> \*\*Samsung Certificate\*\* and then click on \*\*Request CSR\*\*.



Once you have requested the CSR, you will be presented by the following screen. Click on \*\*Download CSR\*\*

and proceed for the next step.



!\[Moyasar Dashboard, Settings, Samsung Pay Certificate](/assets/samsung-pay/request-csr.png)



\## Create a Sevice ID for Web



If you are planning to support Samsung Pay on your website, you need to create a \*\*Service\*\* which represent a single

application that will provide Samsung Pay as a payment option.



:::tip



Ensure that you have applied for the Samsung Pay service and obtained your `CSR` before proceeding with this step.



:::



Visit the \[Service Management](https://pay.samsung.com/developer/projects/prdnsvc) page on your Samsung account

then proceed by clicking the \*\*Create New Service\*\* button as shown in the next screen.



!\[Service Management](/assets/samsung-pay/create-service-01.png)



In the new service page, fill the data as follows and upload the \*\*CSR\*\* you have acquired earlier from Moyasar Dashboard.



!\[Service Management](/assets/samsung-pay/create-service-02.png)



:::tip



Ensure that you have registered the exact hostname where your checkout page will be served from in the \*\*Service Domain\*\*

section. Example: registering only `example.com` will not allow for sub domains like `checkout.example.com` to function.



:::



Once you proceed to the next page, you will be asked to provide the email address for testing. Please provide the email

address of an active Samsung Account on the device you are testing/developing from.



!\[Test Accounts](/assets/samsung-pay/create-service-03.png)



:::tip



Take a note of your Service ID which should look something like this: `22324f33498f450bbd1dbf`



:::



\## Create a Service ID for Android Apps



For supporting native Samsung Pay implementation, you will need to create a service of type `InApp Online Payment`.



Visit the \[Service Management](https://pay.samsung.com/developer/projects/prdnsvc) page then click on

\*\*Create New Service\*\*.



Choose \*\*InApp Online Payment\*\* as the service type.



!\[InApp Online Payment](/assets/samsung-pay/create-service-04.png)



Complete service information and upload your CSR.



!\[InApp Online Payment Service Creation](/assets/samsung-pay/create-service-05.jpeg)



Register your Android application information and provide the exact package name that you are going to publish your

application under.



!\[Android App Information](/assets/samsung-pay/create-service-06.png)



Add test emails.



!\[Service Test Emails](/assets/samsung-pay/create-service-07.png)



Now you have registered your service, make a note of the \*\*Service ID\*\* and proceed to implementation.



:::note



Once you have completed the intergration and performed test payments, your Service ID needs to be approved by Samsung Pay.

Contact us to assist you with the activation.



:::



\---



\## Samsung Pay Android



\# Samsung Pay on Android



This guide will go through how to integrate Apple Pay JS API with Moyasar, we will go step by step through the process of \*\*including Apple Pay's scripts\*\*, \*\*Creating the payment request\*\*, \*\*Validating the merchant's URL\*\*, and finally \*\*Authorizing the payment.\*\*



\## Who is this guide for?



\- Users looking for advanced Apple Pay features.



\## Before Starting



\- \[Create an account](https://dashboard.moyasar.com) with Moyasar, if you haven't already.

\- Read through the following guides:

&#x20; - \[Apple Developer Documentation](https://developer.apple.com/documentation/apple\_pay\_on\_the\_web).

&#x20; - \[Apple Pay Demo](https://applepaydemo.apple.com/).

&#x20; - \[Web Registration](../apple-pay/web-registration.mdx).



\## Display the Apple Pay Button



First, you need to include Apple Pay's script file into the web page:



```html

<head>

&#x20; <!---other scripts--->

&#x20; <script src="https://applepay.cdn-apple.com/jsapi/1.latest/apple-pay-sdk.js"></script>

</head>

```



The you need to set the styles for the Apple Pay button and include the button in your HTML:



```html

<style>

&#x20; apple-pay-button {

&#x20;   --apple-pay-button-width: 150px;

&#x20;   --apple-pay-button-height: 30px;

&#x20;   --apple-pay-button-border-radius: 3px;

&#x20;   --apple-pay-button-padding: 0px 0px;

&#x20;   --apple-pay-button-box-sizing: border-box;

&#x20; }

</style>



<apple-pay-button

&#x20; buttonstyle="black"

&#x20; onclick="onApplePayButtonClicked()"

&#x20; type="plain"

&#x20; locale="en"></apple-pay-button>

```



:::tip



Learn more about Apple Pay button customizations here \[Apple Pay Demo](https://applepaydemo.apple.com/).



:::



\## Initiate Payment Session



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest

&#x20; const applePayPaymentRequest = {

&#x20;   countryCode: 'SR',

&#x20;   currencyCode: 'SAR',

&#x20;   supportedNetworks: \['mada', 'visa', 'masterCard'],

&#x20;   merchantCapabilities: \['supports3DS', 'supportsDebit', 'supportsCredit'],

&#x20;   total: {

&#x20;     label: 'Abdullah Store',

&#x20;     amount: '99.95',

&#x20;   },

&#x20; };



&#x20; // Create Apple Pay Session

&#x20; const session = new ApplePaySession(5, applePayPaymentRequest);



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.begin();

}

```



:::tip



\- Add `amex` to the `supportedNetworks` list if your account supports accepting American Express cards.

\- Add `unionpay` to the `supportedNetworks` list if your account supports accepting UnionPay cards.



:::



\## Merchant Validation



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; session.onvalidatemerchant = async (event) => {

&#x20;   const body = {

&#x20;     validation\_url: event.validationURL,

&#x20;     display\_name: 'Abdullah Software',

&#x20;     domain\_name: window.location.hostname,

&#x20;     publishable\_api\_key: 'pk\_test\_123456',

&#x20;   };



&#x20;   try {

&#x20;     const response = await fetch('https://api.moyasar.com/v1/applepay/initiate', {

&#x20;       method: 'post',

&#x20;       headers: { 'Content-Type': 'application/json' },

&#x20;       body: JSON.stringify(body),

&#x20;     });



&#x20;     session.completeMerchantValidation(await response.json());

&#x20;   } catch (error) {

&#x20;     session.completeMerchantValidation(error);

&#x20;   }

&#x20; };



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.begin();

}

```



:::note



The previous example uses Moyasar API for merchant validation which saves your time by not requiring an Apple Developer

Account. This feature is described here at \[Web Registration](../apple-pay/web-registration.mdx).



:::



\## Payment Authorization



In the `onpaymentauthorized` event, you will receive the encrypted payment token, which will be sent to Moyasar to complete the transaction. We will be using \[Moyasar API](../../api/api-introduction.md) for this.



\### Create the request body to send to Moyasar



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; session.onpaymentauthorized = async (event) => {

&#x20;   const token = event.payment.token;



&#x20;   // prepare request for moyasar

&#x20;   let body = {

&#x20;     amount: applePayPaymentRequest.total.amount \* 100,

&#x20;     currency: applePayPaymentRequest.currencyCode,

&#x20;     description: 'My Awsome Order #1234',

&#x20;     publishable\_api\_key: 'pk\_test\_123456',

&#x20;     source: {

&#x20;       type: 'applepay',

&#x20;       token: token,

&#x20;     },

&#x20;     metadata: {

&#x20;       order: '1234',

&#x20;     },

&#x20;   };



&#x20;   // send the request

&#x20;   const response = await fetch('https://api.moyasar.com/v1/payments', {

&#x20;     method: 'post',

&#x20;     headers: { 'Content-Type': 'application/json' },

&#x20;     body: JSON.stringify(body),

&#x20;   });



&#x20;   const responseJson = await response.json();



&#x20;   if (!response.ok) {

&#x20;     session.completePayment({

&#x20;       status: ApplePaySession.STATUS\_FAILURE,

&#x20;       errors: \[responseJson.message],

&#x20;     });



&#x20;     return;

&#x20;   }



&#x20;   if (responseJson.status != 'paid') {

&#x20;     session.completePayment({

&#x20;       status: ApplePaySession.STATUS\_FAILURE,

&#x20;       errors: \[responseJson.source.message],

&#x20;     });



&#x20;     return;

&#x20;   }



&#x20;   // TODO: Report payment result to merchant backend

&#x20;   // TODO: Add any merchant related bussiness logic here



&#x20;   session.completePayment({

&#x20;     status: ApplePaySession.STATUS\_SUCCESS,

&#x20;   });

&#x20; };



&#x20; session.begin();

}

```



\## Handling Payment Sheet Cancellation (Optional)



The `ApplePaySession` object allows you to handle a special event when the user click away or dismisses the payment

sheet. This is useful when you need to run any custom business logic:



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest

&#x20; // ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.oncancel = (event) => {

&#x20;   // Handle payment cancellation here

&#x20; };



&#x20; session.begin();

}

```



\---



\## Samsung Pay Web



\# Samsung Pay on Websites



This guide will go through how to integrate Apple Pay JS API with Moyasar, we will go step by step through the process of \*\*including Apple Pay's scripts\*\*, \*\*Creating the payment request\*\*, \*\*Validating the merchant's URL\*\*, and finally \*\*Authorizing the payment.\*\*



\## Who is this guide for?



\- Users looking for advanced Apple Pay features.



\## Before Starting



\- \[Create an account](https://dashboard.moyasar.com) with Moyasar, if you haven't already.

\- Read through the following guides:

&#x20; - \[Apple Developer Documentation](https://developer.apple.com/documentation/apple\_pay\_on\_the\_web).

&#x20; - \[Apple Pay Demo](https://applepaydemo.apple.com/).

&#x20; - \[Web Registration](../apple-pay/web-registration.mdx).



\## Display the Apple Pay Button



First, you need to include Apple Pay's script file into the web page:



```html

<head>

&#x20; <!---other scripts--->

&#x20; <script src="https://applepay.cdn-apple.com/jsapi/1.latest/apple-pay-sdk.js"></script>

</head>

```



The you need to set the styles for the Apple Pay button and include the button in your HTML:



```html

<style>

&#x20; apple-pay-button {

&#x20;   --apple-pay-button-width: 150px;

&#x20;   --apple-pay-button-height: 30px;

&#x20;   --apple-pay-button-border-radius: 3px;

&#x20;   --apple-pay-button-padding: 0px 0px;

&#x20;   --apple-pay-button-box-sizing: border-box;

&#x20; }

</style>



<apple-pay-button

&#x20; buttonstyle="black"

&#x20; onclick="onApplePayButtonClicked()"

&#x20; type="plain"

&#x20; locale="en"></apple-pay-button>

```



:::tip



Learn more about Apple Pay button customizations here \[Apple Pay Demo](https://applepaydemo.apple.com/).



:::



\## Initiate Payment Session



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest

&#x20; const applePayPaymentRequest = {

&#x20;   countryCode: 'SR',

&#x20;   currencyCode: 'SAR',

&#x20;   supportedNetworks: \['mada', 'visa', 'masterCard'],

&#x20;   merchantCapabilities: \['supports3DS', 'supportsDebit', 'supportsCredit'],

&#x20;   total: {

&#x20;     label: 'Abdullah Store',

&#x20;     amount: '99.95',

&#x20;   },

&#x20; };



&#x20; // Create Apple Pay Session

&#x20; const session = new ApplePaySession(5, applePayPaymentRequest);



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.begin();

}

```



:::tip



\- Add `amex` to the `supportedNetworks` list if your account supports accepting American Express cards.

\- Add `unionpay` to the `supportedNetworks` list if your account supports accepting UnionPay cards.



:::



\## Merchant Validation



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; session.onvalidatemerchant = async (event) => {

&#x20;   const body = {

&#x20;     validation\_url: event.validationURL,

&#x20;     display\_name: 'Abdullah Software',

&#x20;     domain\_name: window.location.hostname,

&#x20;     publishable\_api\_key: 'pk\_test\_123456',

&#x20;   };



&#x20;   try {

&#x20;     const response = await fetch('https://api.moyasar.com/v1/applepay/initiate', {

&#x20;       method: 'post',

&#x20;       headers: { 'Content-Type': 'application/json' },

&#x20;       body: JSON.stringify(body),

&#x20;     });



&#x20;     session.completeMerchantValidation(await response.json());

&#x20;   } catch (error) {

&#x20;     session.completeMerchantValidation(error);

&#x20;   }

&#x20; };



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.begin();

}

```



:::note



The previous example uses Moyasar API for merchant validation which saves your time by not requiring an Apple Developer

Account. This feature is described here at \[Web Registration](../apple-pay/web-registration.mdx).



:::



\## Payment Authorization



In the `onpaymentauthorized` event, you will receive the encrypted payment token, which will be sent to Moyasar to complete the transaction. We will be using \[Moyasar API](../../api/api-introduction.md) for this.



\### Create the request body to send to Moyasar



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; session.onpaymentauthorized = async (event) => {

&#x20;   const token = event.payment.token;



&#x20;   // prepare request for moyasar

&#x20;   let body = {

&#x20;     amount: applePayPaymentRequest.total.amount \* 100,

&#x20;     currency: applePayPaymentRequest.currencyCode,

&#x20;     description: 'My Awsome Order #1234',

&#x20;     publishable\_api\_key: 'pk\_test\_123456',

&#x20;     source: {

&#x20;       type: 'applepay',

&#x20;       token: token,

&#x20;     },

&#x20;     metadata: {

&#x20;       order: '1234',

&#x20;     },

&#x20;   };



&#x20;   // send the request

&#x20;   const response = await fetch('https://api.moyasar.com/v1/payments', {

&#x20;     method: 'post',

&#x20;     headers: { 'Content-Type': 'application/json' },

&#x20;     body: JSON.stringify(body),

&#x20;   });



&#x20;   const responseJson = await response.json();



&#x20;   if (!response.ok) {

&#x20;     session.completePayment({

&#x20;       status: ApplePaySession.STATUS\_FAILURE,

&#x20;       errors: \[responseJson.message],

&#x20;     });



&#x20;     return;

&#x20;   }



&#x20;   if (responseJson.status != 'paid') {

&#x20;     session.completePayment({

&#x20;       status: ApplePaySession.STATUS\_FAILURE,

&#x20;       errors: \[responseJson.source.message],

&#x20;     });



&#x20;     return;

&#x20;   }



&#x20;   // TODO: Report payment result to merchant backend

&#x20;   // TODO: Add any merchant related bussiness logic here



&#x20;   session.completePayment({

&#x20;     status: ApplePaySession.STATUS\_SUCCESS,

&#x20;   });

&#x20; };



&#x20; session.begin();

}

```



\## Handling Payment Sheet Cancellation (Optional)



The `ApplePaySession` object allows you to handle a special event when the user click away or dismisses the payment

sheet. This is useful when you need to run any custom business logic:



```javascript

function onApplePayButtonClicked() {

&#x20; if (!ApplePaySession) {

&#x20;   return;

&#x20; }



&#x20; // Define ApplePayPaymentRequest

&#x20; // ...



&#x20; // Create Apple Pay Session

&#x20; // ...



&#x20; // Provide Merchant Validation

&#x20; // ...



&#x20; // Payment Authorization

&#x20; // ...



&#x20; session.oncancel = (event) => {

&#x20;   // Handle payment cancellation here

&#x20; };



&#x20; session.begin();

}

```



\---



\## Testing(Samsung-pay)



Moyasar provides a sandbox environment for testing Samsung Pay payments. This allows you to test your integration and ensure that everything is working correctly before going live with actual payments.



Unlike card payments where you enter different cards to simulate the result, testing Samsung Pay is based on the

sent amount to Moyasar API. Different amounts will result into different results.



There are no test cards for Samsung Pay. A real card must be added to an Samsung Pay Wallet to test Samsung Pay payments.

Make sure to use the test environment API keys when testing Samsung Pay payments.



\## Test Amounts



| Amount (Minor Unit) | Amount (SAR)       | Status     | Message                            | Response Code |

| ------------------- | ------------------ | ---------- | ---------------------------------- | ------------- |

| 20000 to 30000      | 200.00 to 300.00   | \*\*paid\*\*   | APPROVED                           | 00            |

| 100000 to 110000    | 1000.00 to 1100.00 | \*\*failed\*\* | UNSPECIFIED FAILURE                | 99            |

| 110100 to 120000    | 1101.00 to 1200.00 | \*\*failed\*\* | INSUFFICIENT FUNDS                 | 51            |

| 120100 to 130000    | 1201.00 to 1300.00 | \*\*failed\*\* | DECLINED: LOST CARD                | 41            |

| 130100 to 140000    | 1301.00 to 1400.00 | \*\*failed\*\* | DECLINED                           | 05            |

| 140100 to 150000    | 1401.00 to 1500.00 | \*\*failed\*\* | DECLINED: EXPIRED CARD             | 54            |

| 150100 to 160000    | 1501.00 to 1600.00 | \*\*failed\*\* | DECLINED: EXCEEDS WITHDRAWAL LIMIT | 61            |

| 160100 to 170000    | 1601.00 to 1700.00 | \*\*failed\*\* | DECLINED: STOLEN CARD              | 43            |



:::note



Moyasar accepts payment amount in the minor current unit (e.g. cents), and the test environment uses this amount

to return different results.



:::



:::tip



Using any other amount range than the stated above will result in the payment failing.



:::



\---



\## Facilitation Merchants



:::warning\[Important]

This section is intended for facilitation merchants (direct bank merchants). If you are an aggregation merchant, please check out \[Settlements](./settlement-introduction.md)

:::



\## Getting the Settlement File



Facilitation merchants should to contact their acquirer bank and ask for the following file while providing their Merchant ID:



\- Point of Sale (POS) Report



Some bank offer to download this file through the business portal as well, please refer to your bank manuals for more information.



\---



\## File Format



The settlement file provided by Moyasar is a CSV file (Comma Separated Values) encoded using UTF-8.



This file contains the following columns:



| Column           | Possible Values                                                                                    |

| ---------------- | -------------------------------------------------------------------------------------------------- |

| payment\_id       | UUID v4                                                                                            |

| description      | Text                                                                                               |

| scheme           | visa, mastercard, mada, amex, unionpay                                                             |

| source           | Credit Card, Apple Pay                                                                             |

| type             | pay, refund, void, fee, platform\_duties, other\_duties, chargeback, chargeback\_penalty, installment |

| currency         | \[ISO 4217](https://en.wikipedia.org/wiki/ISO\_4217) Currency Code                                   |

| amount           | Payment amount                                                                                     |

| net\_amount       | Amount after taking out fees                                                                       |

| fee              | Transaction fee                                                                                    |

| vat              | Value Added Tax                                                                                    |

| total\_fee        | Fee including VAT                                                                                  |

| transaction\_date | Transaction date (UTC)                                                                             |

| ...metadata      | Payment metadata keys are automatically added (one column per key)                                 |



\## Line Type



Each line is assigned a type reflecting the operation:



\- \*\*pay\*\*: A successful payment or a captured transaction.

\- \*\*refund\*\*: A payment that has been refunded to the payer.

\- \*\*void\*\*: A canceled payment that does not incur any fees, unlike a refund.

\- \*\*fee\*\*: A service fee charged by the platform for processing a payment.

\- \*\*platform\_duties\*\*: Additional charges applied by an entity and paid to the platform.

\- \*\*other\_duties\*\*: Miscellaneous additional charges that do not fall into specific categories.

\- \*\*chargeback\*\*: A refunded payment due to a chargeback dispute.

\- \*\*chargeback\_penalty\*\*: A penalty fee charged when a client loses a chargeback dispute.

\- \*\*installment\*\*: A recurring payment deducted as part of a loan repayment through a partner.



\## Opening in Excel



To open the CSV file in excel, please follow these steps:



Open a new empty document in Excel, the click on `Data -> Get Data -> From Text`



!\[Excel Data menu showing Get Data then From Text](/assets/TkmXtc8mW8v\_dXpRPb5Ja\_screenshot-2024-02-18-at-53608-pm.png)



Choose the file to be opened:



!\[Excel file picker to select the settlement CSV file](/assets/H46aIca5OikKDdc1ZiTiX\_screenshot-2024-02-18-at-53636-pm.png)



Choose `Delimited` and change `File Origin` to `Unicode (UTF-8)`



!\[Excel import wizard with Delimited selected and File Origin set to Unicode UTF-8](/assets/tvWINmkr\_0FwkmumU-AfF\_screenshot-2024-02-18-at-53648-pm.png)



Chnage `Delimiters` to `Comma`and click `Finish`



!\[Excel import wizard with the Comma delimiter selected](/assets/zeYcbNkNAguPpJIRgnkl6\_screenshot-2024-02-18-at-53659-pm.png)



Now click import



!\[Excel import preview with the Import button](/assets/AGnCObOR5L8etBdnLDRgq\_screenshot-2024-02-18-at-53707-pm.png)



\---



\## Settlement Introduction



:::warning\[Important]

This section is for aggregation merchants only. If you are a bank merchant, please refer to \[Facilitation Merchants](facilitation-merchants)

:::



\## Overview



Settlement is the process of transferring successful payments to the merchant bank account that was provided during the on-boarding process.



Moyasar settles payment amounts twice a week (Monday and Thursday) for all clients. This schedule can differ based on the agreement between Moyasar and the merchant.



Moyasar will provide the merchant with a detailed report for each settlement showing the payment ID, creation date and any metadata added the client.



Settlement information are delivered through two channels:



\- Email

\- API



\## Email



With each settlement an email is sent out to the registered client email during the on-boarding process, this email will contain a CSV, a PDF and an invoice for the settlement.



The CSV file format is described here: \[File Format](file-format)



\## API



You can use Moyasar API to get the settlement information about payments. API usage is described here: \[Using API](using-api)



:::tip

The API does not provide the invoice or PDF files, it returns all data as JSON.

:::



\---



\## Settlement Notification



When a settlement is created and sent to the merchant bank account, Moyasar will send a webhook notification to the merchant (if configured).



:::tip

This feature is only available for Moyasar aggregation clients, this is not available for bank mercahnts.

:::



\## Configure Settlement Webhooks



To setup the settlement webhook, you will need to do the following steps:



\- Login into your live account dashboard

\- Navigate to `Settings`

\- Navigate to `Webhooks` tab

\- Add a new webhook

\- Make sure to selected the `balance\_transferred` event.



You can learn more about webhooks and how they work here: \[Webhook Reference](../../api/other/webhooks/webhook-reference.md)



\##



\## Message Example



A webhook message for balance transferred will look like the following example:



The transfer ID can be found in the element `data.id`.



```json

{

&#x20; "id": "762760de-4ac3-44a0-8cec-ba44ebaf670a",

&#x20; "type": "balance\_transferred",

&#x20; "created\_at": "2024-02-18T15:57:27+00:00",

&#x20; "secret\_token": "123",

&#x20; "account\_name": "Test Merchant",

&#x20; "live": true,

&#x20; "data": {

&#x20;   "id": "10af7e38-0af8-4c56-be5d-366ee0efcd86",

&#x20;   "recipient\_type": "Entity",

&#x20;   "recipient\_id": "29153d68-55d9-4afc-b4fe-a68301b468c9",

&#x20;   "currency": "SAR",

&#x20;   "amount": 561743,

&#x20;   "fee": 0,

&#x20;   "tax": 0,

&#x20;   "reference": null,

&#x20;   "transaction\_count": 2,

&#x20;   "created\_at": "2023-09-06T15:46:35.518Z"

&#x20; }

}

```



\---



\## Using API



Moyasar provides an API to fetch the latest settlements or transfers and list all payments involved in said settlement.



\## Prerequists



To use the Transfer API, you need to get your secret API key from the dashboard and follow the authenitcation documentation in order to call the API successfully: \[Authentication](../../api/authentication.mdx).



\## Listing Transfers



To list transfers, you need to use the following API endpoint \[List Settlements](../../api/settlements/01-list-settlements.api.mdx)



\## Listing Transfer Lines



Each transfer will have multiple lines of payments, these can be listed using \[List Settlement Lines](../../api/settlements/03-list-settlement-lines.api.mdx)



\---



\## Basic Integration(Stc-pay)



\# STC Pay Basic Integration



This page will guide you to accept STC Pay wallet payments using our Payment Form Javascript library.



\## Before Starting



Before you start accepting credit/debit card payments, make sure you complete these steps first:



1\. Sign up for a Moyasar account on our \[dashboard.](https://dashboard.moyasar.com/register/new)

2\. \[Get your publishable API key ](../dashboard/get-your-api-keys.md)to authenticate your form payment requests.

3\. Request the STC Pay feature from your account manager or contact us at \[care@moyasar.com](mailto:care@moyasar.com).



\## Including Moyasar Form



Moyasar Form is a lightweight Javascript library that will take care of creating the payment components within your

website using a modern and responsive design.



You can start the integration by including the following tags within the `<head>` tag of your page:



\## Initiating the Payment Form



Once you decide on a good place for the form, add an empty `` tag and then invoke the `init` method on the global `Moyasar` class.



```html title="HTML"



<script>

&#x20; window.Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   // Amount in the smallest currency unit.

&#x20;   // For example:

&#x20;   // 10 SAR = 10 \* 100 Halalas

&#x20;   // 10 KWD = 10 \* 1000 Fils

&#x20;   // 10 JPY = 10 JPY (Japanese Yen does not have fractions)

&#x20;   amount: 1000,

&#x20;   currency: 'SAR',

&#x20;   description: 'Coffee Order #1',

&#x20;   publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

&#x20;   callback\_url: 'https://moyasar.com/thanks',

&#x20;   methods: \['stcpay'],

&#x20; });

</script>

```



\## Payment Form



\## STC Pay Payment Lifecycle



```mermaid



sequenceDiagram

&#x20;   participant User

&#x20;   participant Merchant

&#x20;   participant Moyasar

&#x20;   participant STC Pay



&#x20;   User->>Moyasar: Start Request Using Mobile Number

&#x20;   Moyasar->>STC Pay: Initiate Payment Request

&#x20;   STC Pay->>Moyasar: Initiate Response

&#x20;   Moyasar->>User: Request Challenge OTP

&#x20;   User->>Moyasar: Send Challenge OTP

&#x20;   Moyasar->>STC Pay: Authorize Payment

&#x20;   STC Pay->>Moyasar: Authorization Response

&#x20;   Moyasar->>User: Payment Response

&#x20;   User->>Merchant: Redirect with Result

&#x20;   Merchant->>Moyasar: Fetch Payment

&#x20;   Moyasar->>Merchant: Payment Response

```



\## Save Payment ID



This step is optional but \*\*highly recommended\*\* to save the payment ID, which grants you the ability to verify payment details in case your user's connection drops.



To save the payment ID you can provide the \*\*on\_completed\*\* configuration option with an async function.



```javascript title="JS"

Moyasar.init({

&#x20; element: '.mysr-form',

&#x20; amount: 1000,

&#x20; currency: 'SAR',

&#x20; description: 'Coffee Order #1',

&#x20; publishable\_api\_key: 'pk\_test\_AQpxBV31a29qhkhUYFYUFjhwllaDVrxSq5ydVNui',

&#x20; methods: \['stcpay'],

&#x20; on\_completed: async function (payment) {

&#x20;   await savePaymentOnBackend(payment);

&#x20; },

});

```



The method `savePaymentOnBackend` is a placeholder, and you must provide your own custom logic.



\## Step 4: Verify Payment



Once the user has completed the payment and got redirected to your website or app using the `callback\_url`

you provided earlier, the following HTTP query parameters will be appended:



\- `id`

\- `status`

\- `message`



Here is an example:



```http request title="Callback URL"

https://www.my-store.com/payments\_redirect?id=79cced57-9deb-4c4b-8f48-59c124f79688\&status=paid\&message=Succeeded

```



Now fetch the payment using its \*\*id\*\* through our \[fetch API](../../api/payments/02-fetch-payment.api.mdx), and verify

its `status`, `amount`, and `currency` before accepting your user's order or completing any business action.



Next, just show success or failure according to the previous validation.



\---



\## Custom UI(Stc-pay)



\# STC Pay



Moyasar API provides the required facilities for adding STC pay payment methods to your website or system. STC pay is a digital wallet service that will allow users to utilize wallets to pay for Merchants.



\## Overview



This guide ensures an easy process for how to integrate STC pay into your system.



The process of making an STC pay payment is composed of the following steps:



1\. The user clicks on the

2\. OTP form is presented to the user.

3\. The user enters the OTP they receive from STC pay and verifies it.

4\. Payment details are sent securely to Moyasar servers and then processed.

5\. The user is redirected back to the URL specified in callback\_url when the payment



\## Before Starting



Before you start integrating with Moyasar API, make sure you complete these steps:



1\. Sign up for a Moyasar test account at \[Moyasar's dashboard](https://dashboard.moyasar.com)

2\. \[Get your API key](https://help.moyasar.com/en/article/moyasar-dashboard-api-keys-1srfrtb/) to authenticate your API request.



\## Specifications



\### Step 1: initiate payment



Set up the payment form with an input for mobile number in your website checkout page and send a POST request to Moyasar API to initiate the payment



\*\*Include the endpoint required attributes from your side as a merchant:\*\*



| Parameter                       | Description                                                                                        |

| ------------------------------- | -------------------------------------------------------------------------------------------------- |

| \*\*amount\*\*                      | Should be in the smallest currency unit. \*eg: 100 Halals to charges 1 Riyal.\*                      |

| \*\*currency\*\* \*optional\*         | 3-letter ISO code for currency. (default: SAR)                                                     |

| \*\*publishable\_api\_key\*\*         | To authenticate the payment.                                                                       |

| \*\*description\*\* \*optional\*      | This may include a description of the merchandise or the service that your customer is billed for. |

| \*\*source\\\[type]\*\*               | The value should be \*stcpay\*.                                                                      |

| \*\*source\\\[cashier]\*\* \*optional\* | The cashier ID.                                                                                    |

| \*\*source\\\[branch]\*\* \*optional\*  | The branch ID.                                                                                     |



\*\*The user will provide the mobile number for proceeding to charge:\*\*



| Parameter           | Description                                   |

| ------------------- | --------------------------------------------- |

| \*\*source\\\[mobile]\*\* | Provided by the customer starting with \*\*05\*\* |



```json title="JSON | POST Request"

POST

https://api.moyasar.com/v1/payments

Content-Type: application/json



{

&#x20; "publishable\_api\_key": "`your api key here`",

&#x20; "amount": 5000,

&#x20; "currency": "SAR",

&#x20; "description": "Description",

&#x20; "source": {

&#x20;   "type":"stcpay",

&#x20;   "mobile": "0123456789",

&#x20;   "cashier": "cashier\_1\_id"

&#x20; }

}

```



```json title="JSON | POST Response"

{

&#x20; "id": "760878ec-d1d3-5f72-9056-191683f55872",

&#x20; "status": "initiated",

&#x20; "amount": 5000,

&#x20; "fee": 0,

&#x20; "currency": "SAR",

&#x20; "refunded": 0,

&#x20; "refunded\_at": null,

&#x20; "captured": 0,

&#x20; "captured\_at": null,

&#x20; "voided\_at": null,

&#x20; "description": "Description",

&#x20; "amount\_format": "50.00 SAR",

&#x20; "fee\_format": "0.00 SAR",

&#x20; "refunded\_format": "0.00 SAR",

&#x20; "captured\_format": "0.00 SAR",

&#x20; "invoice\_id": null,

&#x20; "ip": null,

&#x20; "callback\_url": null,

&#x20; "created\_at": "2020-07-03T17:04:17.000Z",

&#x20; "updated\_at": "2020-07-03T17:04:17.000Z",

&#x20; "source": {

&#x20;   "type": "stcpay",

&#x20;   "mobile": "0123456789",

&#x20;   "reference\_number": "1017224325884",

&#x20;   "branch": null,

&#x20;   "cashier": null,

&#x20;   "transaction\_url": "https://api.moyasar.com/v1/stc\_pays/6187b1f9-ihn2-457b-a8bc-e2j5c808ff94/proceed?otp\_token=SOQIbUEGsRTLaIoNDUGM",

&#x20;   "message": null

&#x20; }

}

```



\### Step 2: confirm payment



Once the payment is initiated successfully, handle the JSON response and then use `transaction\_url` to pass the OTP value entered by the user to proceed with the payment by sending a GET/POST request.



| Parameter   | Description                  |

| :---------- | :--------------------------- |

| `otp\_value` | Sent to the customer by SMS. |



&#x20;       ```json title="JSON | GET Request"

&#x20;       GET

&#x20;       https://api.moyasar.com/v1/stc\_pays/6187b1f9-ihn2-457b-a8bc-e2j5c808ff94/proceed?otp\_token=SOQIbUEGsRTLaIoNDUGM

&#x20;       \&otp\_value=12345

&#x20;       ```



&#x20;       ```json title="JSON | POST Request"

&#x20;       POST

&#x20;       https://api.moyasar.com/v1/stc\_pays/6187b1f9-ihn2-457b-a8bc-e2j5c808ff94/proceed?otp\_token=SOQIbUEGsRTLaIoNDUGM

&#x20;       Content-Type: application/json



&#x20;       {

&#x20;           "otp\_value": 12345

&#x20;       }

&#x20;       ```



On success, it returns the `paid` status payment object. If none of the requirements is met, the status will be `failed`.



```json title="JSON | GET/POST Response"

{

&#x20; "id": "760878ec-d1d3-5f72-9056-191683f55872",

&#x20; "status": "paid",

&#x20; "amount": 5000,

&#x20; "fee": 0,

&#x20; "currency": "SAR",

&#x20; "refunded": 0,

&#x20; "refunded\_at": null,

&#x20; "captured": 0,

&#x20; "captured\_at": null,

&#x20; "voided\_at": null,

&#x20; "description": "Description",

&#x20; "amount\_format": "50.00 SAR",

&#x20; "fee\_format": "0.00 SAR",

&#x20; "refunded\_format": "0.00 SAR",

&#x20; "captured\_format": "0.00 SAR",

&#x20; "invoice\_id": null,

&#x20; "ip": null,

&#x20; "callback\_url": null,

&#x20; "created\_at": "2020-07-03T17:04:17.000Z",

&#x20; "updated\_at": "2020-07-03T17:05:16.547",

&#x20; "source": {

&#x20;   "type": "stcpay",

&#x20;   "mobile": "0123456789",

&#x20;   "reference\_number": "1017224325884",

&#x20;   "branch": "1",

&#x20;   "cashier": "cashier\_1\_id",

&#x20;   "transaction\_url": "https://api.moyasar.com/v1/stc\_pays/6187b1f9-ihn2-457b-a8bc-e2j5c808ff94/proceed?otp\_token=SOQIbUEGsRTLaIoNDUGM",

&#x20;   "message": "Paid"

&#x20; }

}

```



\---



\## Mobile SDKs(Stc-pay)



With Moyasar you can accept Stc Pay payments on many platforms including native and hybrid mobile application.



\## Available SDKs



Here is the available list of SDKs that offer Stc Pay support:



\- \[iOS SDK](../../sdk/ios/stc-pay-integration.md)

\- \[Android SDK](../../sdk/android/basic-integration.md#2---stc-pay-payments-integration)

\- \[React Native SDK](../../sdk/react-native/basic-integration.md#configuring-components)



\---



\## Testing(Stc-pay)



\# Testing STC Pay



Moyasar offers a sandbox for STC Pay that allows you to test the service before going live.



\## Test Mobile Numbers



STC Pay payment process is composed of two steps: \*\*payment initiation\*\* and \*\*authentication\*\*. During the initiation

process, error might occur resulting in a \*\*failed\*\* payment.



We provide a list of mobile numbers that can be used to simulate different results:



| Mobile Number | Payment Status | Message                                                                         |

| ------------- | -------------- | ------------------------------------------------------------------------------- |

| 0515555555    | failed         | Mobile number is not registered to use the STC Pay service.                     |

| 0515555556    | failed         | Please update your information using the STC Pay app before attempting payment. |

| 0515555557    | failed         | The customer account status is invalid, please contact STC Pay support.         |

| 0515555558    | failed         | You have exhausted your OTP attempts, please wait 15 minutes then try again.    |

| 0515555559    | failed         | Please wait 60 seconds before attempting a new payment.                         |

| Other         | initiated      | -                                                                               |



\## OTP Result



Once the payment is initiated, you can simulate different results based on the OTP used.



| Mobile Number | Payment Status | Message                                                                         |

| ------------- | -------------- | ------------------------------------------------------------------------------- |

| 123456        | paid           | Paid                                                                            |

| 000000        | paid           | Paid                                                                            |

| 111111        | failed         | Insufficient Balance.                                                           |

| 222222        | failed         | You have exceeded the allowed daily transaction limit for your STC Pay account. |

| 333333        | failed         | You have exceeded the maximum allowed transaction amount.                       |

| 444444        | failed         | Connection timed out while waiting for response from STC Pay service.           |

| Other         | failed         | Invalid OTP                                                                     |



\---



\## Create Token



The `/v1/tokens` endpoint tokenizes a card without requiring a full payment. There are two flows depending on whether you pass `save\_only`.



:::note

This endpoint is for `creditcard` only. To save a card from an Apple Pay or Samsung Pay payment, use \[`source.save\_card: true`](./save-card-in-payment) instead.

:::



\## Default flow {#default-flow}



Creates a token using a 1 SAR card authorization for 3DS verification. The 1 SAR is never captured — it is voided automatically. Once the cardholder completes verification, the token becomes `active` and can be reused for any number of future payments.



\### How it works



1\. Call `POST /v1/tokens`. The token is returned as `initiated` with a `verification\_url`.

2\. Redirect the cardholder to `verification\_url` to complete 3DS.

3\. After 3DS, the cardholder is returned to your `callback\_url` and the token becomes `active`.

4\. Use the `active` token with `POST /v1/payments` to charge the customer later.



\*\*Endpoint:\*\* `POST /v1/tokens`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/tokens"

{

&#x20; "name": "John Doe",

&#x20; "number": "4111111111111111",

&#x20; "month": 12,

&#x20; "year": 30,

&#x20; "cvc": "123",

&#x20; "callback\_url": "https://merchant.example/token-saved"

}

```



```bash title="POST /v1/tokens"

curl -X POST https://api.moyasar.com/v1/tokens \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": 12,

&#x20;   "year": 30,

&#x20;   "cvc": "123",

&#x20;   "callback\_url": "https://merchant.example/token-saved"

&#x20; }'

```



\### Response



```json title="POST /v1/tokens — initiated response"

{

&#x20; "id": "token\_x6okRgkZJrhgDHyqJ9zztW2X1k",

&#x20; "status": "initiated",

&#x20; "brand": "visa",

&#x20; "funding": "credit",

&#x20; "country": "US",

&#x20; "month": "12",

&#x20; "year": "2030",

&#x20; "name": "John Doe",

&#x20; "last\_four": "1111",

&#x20; "metadata": null,

&#x20; "message": null,

&#x20; "verification\_url": "https://api.moyasar.com/v1/...",

&#x20; "created\_at": "2024-01-15T10:00:00.000Z",

&#x20; "updated\_at": "2024-01-15T10:00:00.000Z"

}

```



Redirect the cardholder to `verification\_url`. After 3DS, the token status changes to `active`. Always confirm this by \[fetching the token](../../api/other/tokens/fetch-token.mdx) before using it for a payment.



\---



\## Save-only flow {#save-only-flow}



Creates a token without any charge or 3DS at creation time. The token is short-lived and single-use — it can only be passed to `POST /v1/payments` once. When your backend does so, Moyasar automatically runs 3DS for the actual payment amount.



Use this when you want the frontend to collect the card, but the backend to control the payment amount and initiation.



:::warning

Save-only tokens do not produce a recurring active token after the payment. If you need a recurring token, use the \[default flow](#default-flow) or \[save the card during the payment](./save-card-in-payment).

:::



\### How it works



1\. Frontend calls `POST /v1/tokens` with `save\_only: true`. No charge, no 3DS.

2\. Frontend passes the token ID to your backend (e.g. via your own API).

3\. Backend calls `POST /v1/payments` with `source.type: "token"` and the token ID. 3DS is automatically triggered.

4\. The payment response includes `source.transaction\_url`. Redirect the cardholder to complete 3DS.

5\. After 3DS, the cardholder is returned to your `callback\_url` and the payment completes.



\*\*Endpoint:\*\* `POST /v1/tokens`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/tokens"

{

&#x20; "name": "John Doe",

&#x20; "number": "4111111111111111",

&#x20; "month": 12,

&#x20; "year": 30,

&#x20; "cvc": "123",

&#x20; "save\_only": true

}

```



```bash title="POST /v1/tokens"

curl -X POST https://api.moyasar.com/v1/tokens \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": 12,

&#x20;   "year": 30,

&#x20;   "cvc": "123",

&#x20;   "save\_only": true

&#x20; }'

```



Then your backend initiates the payment:



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "callback\_url": "https://merchant.example/return",

&#x20; "source": {

&#x20;   "type": "token",

&#x20;   "token": "token\_x6okRgkZJrhgDHyqJ9zztW2X1k"

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "callback\_url": "https://merchant.example/return",

&#x20;   "source": {

&#x20;     "type": "token",

&#x20;     "token": "token\_x6okRgkZJrhgDHyqJ9zztW2X1k"

&#x20;   }

&#x20; }'

```



The payment comes back as `initiated` with a `source.transaction\_url`. Redirect the cardholder there to complete 3DS for the actual payment amount.



\---



\## Request parameters



| Field          | Required             | Description                                                                                |

| :------------- | :------------------- | :----------------------------------------------------------------------------------------- |

| `name`         | Yes                  | Cardholder name as it appears on the card                                                  |

| `number`       | Yes                  | Card number (digits only)                                                                  |

| `month`        | Yes                  | Expiry month as an integer (e.g. `12`)                                                     |

| `year`         | Yes                  | Expiry year as a 2-digit integer (e.g. `30`)                                               |

| `cvc`          | Yes                  | Card verification code (3–4 digits)                                                        |

| `callback\_url` | Yes for default flow | URL to redirect the cardholder after 3DS verification. Not required for `save\_only` tokens |

| `save\_only`    | No                   | Set to `true` to create a short-lived token with no charge. Defaults to `false`            |

| `metadata`     | No                   | Custom key-value pairs attached to the token                                               |



\---



\## Overview(Tokenization)



\# Tokenization



A token replaces sensitive payment data with a reusable string, enabling recurring and future charges without asking the customer to re-authenticate. You store the token on your backend and pass it to Moyasar for any subsequent charge.



\## Supported cards



Mada, Visa, Mastercard, Amex, and UnionPay.



\## Ways to get a token



| Approach                                                           | How                                      | When to use it                                                                    |

| :----------------------------------------------------------------- | :--------------------------------------- | :-------------------------------------------------------------------------------- |

| \[Save card during a payment](./save-card-in-payment) (recommended) | `source.save\_card: true` on any payment  | Charge now and save the card in one step                                          |

| \[Create token — default](./create-token#default-flow)              | `POST /v1/tokens`                        | Save card without charging; 1 SAR authorization voided automatically              |

| \[Create token — save only](./create-token#save-only-flow)          | `POST /v1/tokens` with `save\_only: true` | Collect card on the frontend; backend initiates 3DS payment for the actual amount |



\## Token statuses



| Status      | Meaning                                                       |

| :---------- | :------------------------------------------------------------ |

| `initiated` | Token created — cardholder has not yet completed verification |

| `active`    | Verification complete — token is ready for recurring payments |

| `inactive`  | Verification failed, or the payment method has expired        |

| `expired`   | Token has been invalidated due to payment method expiry       |



\## Charging with an active token



Once a token is `active`, see \[Charge with a Token](./tokenized-cards) for how to use it in a payment, display the saved card to your customer, and delete it when the customer removes the card.



\---



\## Save Card During a Payment



The simplest way to tokenize a card: charge the customer and save the card in one step. Moyasar runs 3DS for the actual payment amount, and the resulting token is immediately `active` for future use.



:::note

`save\_card` is supported on `creditcard`, `applepay`, and `samsungpay` sources. Add `"save\_card": true` inside the `source` object on any of these payment types.

:::



\## How it works



1\. Create a payment with `source.save\_card: true`.

2\. The response includes a `source.token` (the new token ID). For `creditcard`, a `source.transaction\_url` is also returned for 3DS. For device payments (Apple Pay, Samsung Pay), authentication happens on the device before the payment reaches Moyasar.

3\. For `creditcard`: redirect the cardholder to `source.transaction\_url` to complete 3DS.

4\. After authentication, the token becomes `active`.

5\. Your backend receives the payment at `callback\_url` — save the token from `source.token`.



:::tip

Save the token from the initial payment response, before the 3DS redirect. It appears even when the payment status is still `initiated`.

:::



\## Via the payment form



The easiest option if you already use \[Moyasar's payment form](../references/tokenization.mdx). Add `credit\_card.save\_card: true` to your `Moyasar.init` config:



```html title="HTML"

<script>

&#x20; Moyasar.init({

&#x20;   element: '.mysr-form',

&#x20;   amount: 10000,

&#x20;   currency: 'SAR',

&#x20;   description: 'Order #123',

&#x20;   publishable\_api\_key: 'pk\_test\_YOUR\_PUBLISHABLE\_KEY',

&#x20;   callback\_url: 'https://merchant.example/return',

&#x20;   supported\_networks: \['visa', 'mastercard', 'mada', 'unionpay'],

&#x20;   methods: \['creditcard'],

&#x20;   credit\_card: {

&#x20;     save\_card: true,

&#x20;   },

&#x20;   on\_completed: async function (payment) {

&#x20;     // Save payment.source.token to your backend before the 3DS redirect.

&#x20;     await saveTokenOnBackend(payment.source.token);

&#x20;   },

&#x20; });

</script>

```



The `on\_completed` callback fires after the payment is created but before the 3DS redirect, giving you a window to persist the token.



\## Via the direct API



If you have a custom card input UI, call `POST /v1/payments` directly from the frontend with `source.save\_card: true`.



\*\*Endpoint:\*\* `POST /v1/payments`



\*\*Authentication:\*\* Publishable key



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "callback\_url": "https://merchant.example/return",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "name": "John Doe",

&#x20;   "number": "4111111111111111",

&#x20;   "month": "12",

&#x20;   "year": "2030",

&#x20;   "cvc": "123",

&#x20;   "save\_card": true

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "callback\_url": "https://merchant.example/return",

&#x20;   "source": {

&#x20;     "type": "creditcard",

&#x20;     "name": "John Doe",

&#x20;     "number": "4111111111111111",

&#x20;     "month": "12",

&#x20;     "year": "2030",

&#x20;     "cvc": "123",

&#x20;     "save\_card": true

&#x20;   }

&#x20; }'

```



\### Response



The payment is returned as `initiated`. The token ID is already present in `source.token` — save it before redirecting the customer.



```json title="POST /v1/payments — initiated response"

{

&#x20; "id": "760878ec-d1d3-5f72-9056-191683faa872",

&#x20; "status": "initiated",

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "callback\_url": "https://merchant.example/return",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "company": "visa",

&#x20;   "name": "John Doe",

&#x20;   "number": "XXXX-XXXX-XXXX-1111",

&#x20;   "token": "token\_qbmmXzo97AESrZLS6KpWvof6uK2hAKcQGfEcKg",

&#x20;   "transaction\_url": "https://api.moyasar.com/v1/transaction\_auths/..."

&#x20; }

}

```



Redirect the cardholder to `source.transaction\_url`. After 3DS, they are sent to your `callback\_url` with the payment ID. Fetch the payment to confirm it is `paid`, then the saved token is `active` and ready for future charges.



\## Using the token



See \[Charge with a Token](./tokenized-cards) for how to use an `active` token for recurring payments.



\---



\## Charge with a Token



Once you have an `active` token — from \[saving a payment method during a payment](./save-card-in-payment) or from the \[default /tokens flow](./create-token#default-flow) — you can use it to charge the customer again without them re-authenticating.



\## Create a payment with a token



Only `active` tokens can be used for payments. If the token is `initiated` or `inactive`, the payment will be rejected.



\*\*Endpoint:\*\* `POST /v1/payments`



```json title="POST /v1/payments"

{

&#x20; "amount": 10000,

&#x20; "currency": "SAR",

&#x20; "callback\_url": "https://merchant.example/return",

&#x20; "source": {

&#x20;   "type": "token",

&#x20;   "token": "token\_qbmmXzo97AESrZLS6KpWvof6uK2hAKcQGfEcKg"

&#x20; }

}

```



```bash title="POST /v1/payments"

curl -X POST https://api.moyasar.com/v1/payments \\

&#x20; -u pk\_test\_YOUR\_PUBLISHABLE\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "callback\_url": "https://merchant.example/return",

&#x20;   "source": {

&#x20;     "type": "token",

&#x20;     "token": "token\_qbmmXzo97AESrZLS6KpWvof6uK2hAKcQGfEcKg"

&#x20;   }

&#x20; }'

```



By default, 3DS is not triggered for token payments — the payment method was already verified when the token was created or saved. Tokens created via the \[save-only flow](./create-token#save-only-flow) always trigger 3DS. To explicitly trigger 3DS on other tokens, add `"3ds": true` inside `source`.



\### Source parameters



| Field    | Required | Description                                                                    |

| :------- | :------- | :----------------------------------------------------------------------------- |

| `type`   | Yes      | Must be `"token"`                                                              |

| `token`  | Yes      | The token ID (e.g. `token\_...`)                                                |

| `cvc`    | No       | Card verification code. Some issuers require it for recurring charges          |

| `3ds`    | No       | Set to `true` to force a 3DS challenge. Defaults to `false`                    |

| `manual` | No       | Set to `true` to place the payment in manual capture mode. Defaults to `false` |



\## Show the saved payment method to your customer



Fetch the token to display the payment method details — useful for letting customers confirm what they're being charged with.



```bash title="GET /v1/tokens/:id"

curl https://api.moyasar.com/v1/tokens/token\_qbmmXzo97AESrZLS6KpWvof6uK2hAKcQGfEcKg \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY:

```



```json title="Token response"

{

&#x20; "id": "token\_qbmmXzo97AESrZLS6KpWvof6uK2hAKcQGfEcKg",

&#x20; "status": "active",

&#x20; "brand": "visa",

&#x20; "funding": "credit",

&#x20; "country": "SA",

&#x20; "month": "12",

&#x20; "year": "2030",

&#x20; "name": "John Doe",

&#x20; "last\_four": "1111",

&#x20; "metadata": null,

&#x20; "created\_at": "2024-01-15T10:00:00.000Z",

&#x20; "updated\_at": "2024-01-15T10:00:00.000Z"

}

```



\## Delete a token



When a customer removes a saved payment method, delete the token so it can no longer be charged.



```bash title="DELETE /v1/tokens/:id"

curl -X DELETE https://api.moyasar.com/v1/tokens/token\_qbmmXzo97AESrZLS6KpWvof6uK2hAKcQGfEcKg \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY:

```



A successful deletion returns an empty `204 No Content` response. Tokens are also automatically invalidated when the underlying payment method expires.



\## Related



\- \[Token Status Reference](../../api/other/tokens/token-status-reference.md)

\- \[Fetch Token](../../api/other/tokens/fetch-token.mdx)

\- \[Delete Token](../../api/other/tokens/delete-token.md)



\---



\## Android Compose



\# Use with Android Compose



:::warning\[important]

To use SDK in `compose` project you need to follow the same steps in `Installation` section, then proceed with the following steps.

:::



The SDK currently provides two types of payment

We can use any of them by first preparing Moyasar's `PaymentRequest` object as follows:



```kotlin

val paymentRequest = PaymentRequest(

&#x20;     apiKey = "pk\_test\_vcFUHJDBwiyRu4Bd3hFuPpTnRPY4gp2ssYdNJMY3",

&#x20;       amount = 1000, // Amount in the smallest currency unit For example: 10 SAR = 10 \* 100 Halalas

&#x20;       currency = "SAR",

&#x20;       description = "Sample Android SDK Payment",

&#x20;       manual = false,

&#x20;       metadata = mapOf(

&#x20;           "order\_id" to "order\_123"

&#x20;       ),

&#x20;       saveCard = false,

&#x20;       buttonType = MoyasarButtonType.PAY, // \[determine button title: Optional]; by default, it's set to `MoyasarButtonType.PAY`.

&#x20;       allowedNetworks = listOf(

&#x20;       CreditCardNetwork.Visa,

&#x20;       CreditCardNetwork.Mastercard,

&#x20;       CreditCardNetwork.Mada

&#x20;   ) // \[set your supported networks: Optional]

)

```



\## Credit Card Payments



Then, we initialize and display Moyasar's `PaymentFragment` as follows:



```kotlin

class PayWithMoyasarActivity : AppCompatActivity() {



&#x20;   companion object {

&#x20;   fun startPaymentWithMoyasar(

&#x20;     context: Context,

&#x20;     getResult: ActivityResultLauncher<Intent>,

&#x20;   ) {

&#x20;     val intent = Intent(context, PayWithMoyasarActivity::class.java)

&#x20;     getResult.launch(intent)

&#x20;   }



&#x20; }



&#x20;   override fun onCreate(savedInstanceState: Bundle?) {

&#x20;       // Other setup code



&#x20;       val paymentFragment = PaymentFragment.newInstance(this.application, paymentConfig) { this.handlePaymentResult(it) }



&#x20;       this.supportFragmentManager.beginTransaction().apply {

&#x20;           // Id for the payment container view

&#x20;           replace(R.id.paymentSheetFragment, paymentFragment)

&#x20;           commit()

&#x20;       }

&#x20;   }



&#x20;   fun handlePaymentResult(result: PaymentResult) {

&#x20;       // ...

&#x20;   }



&#x20;   fun handleCompletedPayment(payment: Payment) {

&#x20;       // ..

&#x20;   }

}

```



:::info

An error will be thrown if the API key format is incorrect.

:::



:::info

You must create a new activity that contains the Moysar UI logic and ensure it extends from `AppCompatActivity`. Then, navigate to this from any `composable` function

:::



And your `composable` function will be like this



```kotlin

@Composable

fun Pay(payData: Any, modifier: Modifier = Modifier) {

&#x20; val context = LocalContext.current

&#x20; val startForResult =

&#x20;   rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result: ActivityResult ->

&#x20;     if (result.resultCode == Activity.RESULT\_OK) {

&#x20;       val data = result.data

&#x20;      // ... here you can get the payment result

&#x20;     }

&#x20;   }

&#x20;     PayWithMoyasarActivity.startPaymentWithMoyasar(context, startForResult)

}

```



The payment fragment appears as follows::



| !\[Android SDK Dark Arabic](https://images.archbee.com/qnusS2w7bjJqCW9OlUPrb/eaDiCtbQ0U4jXyJJcFwMa\_ar-dark.png?format=webp\&width=1080) | !\[Android SDK Light English](https://images.archbee.com/qnusS2w7bjJqCW9OlUPrb/V4RFxtVGaqE9t01wAJLCO\_en-light.png?format=webp\&width=1080) |

| :-----------------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------: |

|                                                        Android SDK Dark Arabic                                                        |                                                        Android SDK Light English                                                         |



\## 2 - STC Pay Payments integration



Then, we initialize and display Moyasar's `EnterMobileNumberFragment`:



```kotlin

class MainActivity : AppCompatActivity() {



&#x20;   override fun onCreate(savedInstanceState: Bundle?) {

&#x20;       // Other setup code



&#x20;       val enterMobileNumberFragment = EnterMobileNumberFragment.newInstance(this.application, paymentRequest) { this.handlePaymentResult(it) }



&#x20;       this.supportFragmentManager.beginTransaction().apply {

&#x20;           //ID for the payment container view

&#x20;           replace(R.id.paymentSheetFragment, enterMobileNumberFragment)

&#x20;           commit()

&#x20;       }

&#x20;   }



&#x20;   fun handlePaymentResult(result: PaymentResult) {

&#x20;       // ...

&#x20;   }



&#x20;   fun handleCompletedPayment(payment: Payment) {

&#x20;       // ..

&#x20;   }

}

```



:::info

An error will be thrown if the API key format is incorrect.

:::



\## Handling Payment Result for (Credit Card or STC Pay)



Now, we can handle the Credit Card payment result as follows:



```kotlin

&#x20;fun handlePaymentResult(result: PaymentResult) {

&#x20;   when (result) {

&#x20;       is PaymentResult.Completed -> {

&#x20;           handleCompletedPayment(result.payment);

&#x20;       }

&#x20;       is PaymentResult.Failed -> {

&#x20;           // Handle error

&#x20;           val error = result.error;

&#x20;       }

&#x20;       PaymentResult.Canceled -> {

&#x20;           // User has canceled the payment

&#x20;       }



&#x20;       else -> { /\* Handle other statuses \*/ }

&#x20;   }

}



fun handleCompletedPayment(payment: Payment) {

&#x20;    when (payment.status) {

&#x20;       "paid" -> { /\* Handle successful payment \*/ }

&#x20;       "failed" -> {

&#x20;           val errorMessage = payment.source\["message"]

&#x20;           /\* Handle failed payment \*/

&#x20;       }

&#x20;       else -> { /\* Handle other statuses \*/ }

&#x20;   }

}

```



:::warning



\- A \*\*Completed\*\* payment does not guarantee success; it indicates that the payment process has been finalized successfully.

\- You need to check the payment \*\*status\*\* to ensure the payment is successful.

&#x20; :::



:::info

\[Payment Status Reference](../../api/payments/payment-status-reference.md)

:::



:::warning

Ensure that the payment view is removed after obtaining the result.

:::



\## Java interoperability



The SDK is developed in \*\*Kotlin\*\* and supports interoperability with Java.



\## Demo Example



You can explore the SDK driver demo in the \[moyasar-android-sdk](https://github.com/moyasar/moyasar-android-sdk/tree/main/sdkdriver) repository.



\---



\## Basic Integration(Android)



The SDK currently provides two types of payment



We can use Any of them by first preparing Moyasar's `PaymentRequest` object as follows:



```kotlin

val paymentRequest = PaymentRequest(

&#x20;      givenID = UUID.randomUUID().toString(), // Optional. The payment ID to be created from your side to apply Idempotency (UUID -- v4 is recommended).

&#x20;       apiKey = "pk\_test\_vcFUHJDBwiyRu4Bd3hFuPpTnRPY4gp2ssYdNJMY3",

&#x20;       amount = 1000, // Amount in the smallest currency unit For example: 10 SAR = 10 \* 100 Halalas

&#x20;       currency = "SAR",

&#x20;       description = "Sample Android SDK Payment",

&#x20;       manual = false,

&#x20;       metadata = mapOf(

&#x20;           "order\_id" to "order\_123"

&#x20;       ),

&#x20;       saveCard = false,

&#x20;       buttonType = MoyasarButtonType.PAY, // \[determine button title: optional]; by default, it's set to `MoyasarButtonType.PAY`.

&#x20;       allowedNetworks = listOf(

&#x20;       CreditCardNetwork.Visa,

&#x20;       CreditCardNetwork.Mastercard,

&#x20;       CreditCardNetwork.Mada

&#x20;   ) // Optional set your supported networks

)

```



:::info

Use the optional parameter `givenID` when you need to apply Idempotency \*\*Retry Payment Creation\*\* if you encounter any of the following:



\- A 5xx server error response.

\- A network error.

\- A timeout error (open, read, or write).



\---



\- ⚠️ Note: If you ever send the same `givenID` value for different payments, you will receive a 400 response with the error message `Payment is already created`.

\- Read more about \[Idempotency](../../api/idempotency.md) to understand the `givenID` parameter and avoid duplicate payments.

&#x20; :::



\## 1 - Credit Card Payments integration



Then, we initialize and display Moyasar's `PaymentFragment`:



```kotlin

class MainActivity : AppCompatActivity() {



&#x20;   override fun onCreate(savedInstanceState: Bundle?) {

&#x20;       // Other setup code



&#x20;       val paymentFragment = PaymentFragment.newInstance(this.application, paymentRequest) { this.handlePaymentResult(it) }



&#x20;       this.supportFragmentManager.beginTransaction().apply {

&#x20;           // Id for the payment container view

&#x20;           replace(R.id.paymentSheetFragment, paymentFragment)

&#x20;           commit()

&#x20;       }

&#x20;   }



&#x20;   fun handlePaymentResult(result: PaymentResult) {

&#x20;       // ...

&#x20;   }



&#x20;   fun handleCompletedPayment(payment: Payment) {

&#x20;       // ..

&#x20;   }

}

```



:::info

An error will be thrown if the API key format is incorrect.

:::



The payment fragment appears as follows:



| !\[Android SDK Dark Arabic](https://images.archbee.com/qnusS2w7bjJqCW9OlUPrb/eaDiCtbQ0U4jXyJJcFwMa\_ar-dark.png?format=webp\&width=1080) | !\[Android SDK Light English](https://images.archbee.com/qnusS2w7bjJqCW9OlUPrb/V4RFxtVGaqE9t01wAJLCO\_en-light.png?format=webp\&width=1080) |

| :-----------------------------------------------------------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------------------------------------------------------------: |

|                                                        Android SDK Dark Arabic                                                        |                                                        Android SDK Light English                                                         |



\## 2 - STC Pay Payments integration



Then, we initialize and display Moyasar's `EnterMobileNumberFragment`:



```kotlin

class MainActivity : AppCompatActivity() {



&#x20;   override fun onCreate(savedInstanceState: Bundle?) {

&#x20;       // Other setup code



&#x20;       val enterMobileNumberFragment = EnterMobileNumberFragment.newInstance(this.application, paymentRequest) { this.handlePaymentResult(it) }



&#x20;       this.supportFragmentManager.beginTransaction().apply {

&#x20;           // Id for the payment container view

&#x20;           replace(R.id.paymentSheetFragment, enterMobileNumberFragment)

&#x20;           commit()

&#x20;       }

&#x20;   }



&#x20;   fun handlePaymentResult(result: PaymentResult) {

&#x20;       // ...

&#x20;   }



&#x20;   fun handleCompletedPayment(payment: Payment) {

&#x20;       // ..

&#x20;   }

}

```



:::info

An error will be thrown if the API key format is incorrect.

:::



The payment fragments appear as follows:



| !\[android-stc-pay-phone-dark.png](../../../static/assets/android-stc-pay-phone-dark.png) | !\[android-stc-pay-otp-dark.png](../../../static/assets/android-stc-pay-otp-dark.png) |

| :--------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------: |

|                               \*\*Enter Phone Dark English\*\*                               |                              \*\*Enter OTP Dark English\*\*                              |



\## Handling Payment Result for (Credit Card or STC Pay)



Now, we can handle the Credit Card payment result or STC Pay payment result as follows:



```kotlin

&#x20;fun handlePaymentResult(result: PaymentResult) {

&#x20;   when (result) {

&#x20;       is PaymentResult.Completed -> {

&#x20;           handleCompletedPayment(result.payment);

&#x20;       }

&#x20;       is PaymentResult.Failed -> {

&#x20;           // Handle error

&#x20;           val error = result.error;

&#x20;       }

&#x20;       PaymentResult.Canceled -> {

&#x20;           // User has canceled the payment

&#x20;       }



&#x20;       else -> { /\* Handle other statuses \*/ }

&#x20;   }

}



fun handleCompletedPayment(payment: Payment) {

&#x20;    when (payment.status) {

&#x20;       "paid" -> { /\* Handle successful payment \*/ }

&#x20;       "failed" -> {

&#x20;           val errorMessage = payment.source\["message"]

&#x20;           /\* Handle failed payment \*/

&#x20;       }

&#x20;       else -> { /\* Handle other statuses \*/ }

&#x20;   }

}

```



:::warning



\- A \*\*Completed\*\* payment does not guarantee success; it indicates that the payment process has been finalized successfully.

\- You need to check the payment \*\*status\*\* to ensure that the payment is successful.

&#x20; :::



:::info

\[Payment Status Reference](../../api/payments/payment-status-reference.md)

:::



:::warning

Ensure that the payment view is removed after obtaining the result.

:::



\## Java interoperability



The SDK is developed in \*\*Kotlin\*\* and supports interoperability with Java.



\## Demo Example



You can explore the SDK driver demo provided in the \[moyasar-android-sdk](https://github.com/moyasar/moyasar-android-sdk/tree/main/sdkdriver) repository.



\---



\## Changelog



A comprehensive log of notable changes made to the Android SDK.



\---



\## Version (Latest): 1.0.12



\### What's New



\- \*\*Features \& Improvements\*\*

&#x20; - support for samsung pay.

&#x20; - splits feature.



\*\*Pros:\*\*



\- Support for using samsung pay method in the Android SDK with very simple steps.

\- Payment splitting allows a merchant or platform to divide the payment amount along multiple recipients programmatically

&#x20; allowing many business models to conduct business while being compliant with SAMA and ZATCA regulations.



\---



\## Version: 1.0.11



\### What's New



\- \*\*Features \& Improvements\*\*

&#x20; - Added `apply\_coupon` to `PaymentConfig`.

&#x20;   EX : A real-world use case is when the merchant wants to run a promo for first-time customers only. The merchant can set this flag to false in subsequent purchases of the same customer.

&#x20; - Apply new UI for payment flows.

&#x20; - Added ProGuard configuration / support to the SDK.



\*\*Pros:\*\*



\- Easier coupon application via `PaymentConfig`.

\- Improved UX with the new Apply UI.

\- Better compatibility \& Security with release builds.



\---



\## Version: 1.0.10



\### What's New



\- \*\*Bug Fixes\*\*



&#x20; - Resolved cache issue When user switch between different payment accounts ex: (adds a payment card to a Bahrain-based account, then switches to a Saudi-based account within the same session and tries to add another card.)



\- \*\*Improvements\*\*

&#x20; - we applied some logic to make API key updated in header.



\*\*Pros:\*\*



\- More stable and predictable payment flows.

\- Fewer crashes and clearer error messages during failures.

\- Better compatibility with current Android build tools.



\---



\## Version: 1.0.9



\### What's New



\- \*\*Added Support for Payment Creation Idempotency\*\*

&#x20; - Introduced the `givenID` parameter to the `PaymentRequest` model as an optional field.

&#x20; - Enables safe retry of payment creation requests without the risk of duplicate charges in the case of network issues.



\*\*Pros:\*\*



\- Ensures idempotent payment creation.

\- Prevents duplicate transactions during retries.



\---



\## Version: 1.0.8



\### What's New



\- \*\*Custom Payment UI Support\*\*

&#x20; - Added support for fully customized UI for:

&#x20;   - Credit Card payments

&#x20;   - STC Pay payments



\*\*Pros:\*\*



\- Design your own payment screens with full control over fonts, colors, styles ... etc.

\- Greater flexibility for branding and UX consistency.



\---



\## Version: 1.0.7



\### What's Changed



\---



\- \*\*Removed Jetifier\*\*



&#x20; - Jetifier, which converted legacy Android Support libraries to AndroidX, has been removed.



\*\*Pros:\*\*



\- Faster builds – Jetifier adds processing overhead; removing it speeds up Gradle builds.

\- Smaller APK/AAB size – Fewer redundant dependencies and mappings.

\- Cleaner dependency graph – Avoids messy mix of AndroidX and legacy support libraries.

\- Modern ecosystem compatibility – Most libraries have dropped support for legacy Android Support, so Jetifier becomes obsolete.



\---



\- \*\*Migrated to AndroidX\*\*



&#x20; - All dependencies have been migrated from the old Android Support libraries to AndroidX.



\*\*Pros:\*\*



\- Access to latest APIs – AndroidX continues to evolve with Jetpack libraries.

\- Better tooling support – Full integration with Android Studio, Lint, R8, etc.

\- Improved testing libraries – Jetpack Test libraries are AndroidX-first.

\- Security updates \& bug fixes – Only AndroidX receives active maintenance.

\- Better interop with modern libraries – Most modern Android libraries are built for AndroidX.



\---



\- \*\*Removed Kotlin Annotation Processing Tool (like KAPT and KS)\*\*



&#x20; - KAPT has been removed from the build process.



\*\*Pros:\*\*



\- Faster builds – No annotation processing = less compile-time work.

\- Fewer dependencies – Reduces the risk of version conflicts and simplifies the build.

\- Simpler Gradle configuration – One less plugin to manage.

\- Cleaner codebase – Moving away from annotation-heavy libraries (e.g., Dagger) often results in more readable code.



\---



\- \*\*Removed Data Binding from `sdkDriver`\*\*



&#x20; - Data Binding has been removed in favor of simpler alternatives like ViewBinding or Jetpack Compose.



\*\*Pros:\*\*



\- Better runtime performance – No data binding reflection overhead or XML-to-Java bridging.

\- Faster builds – Data Binding generates a lot of code at compile time.

\- Easier to debug – Plain old ViewBinding or Compose is easier to trace.

\- Fewer bugs due to silent failures – Data Binding silently fails on incorrect variable names or types.

\- Smaller SDK size – No Data Binding classes or dependency bloat.



\---



\## Version: 1.0.6



\### What's Changed



\- \*\*Currency Symbol Update\*\*

&#x20; - Replaced `SAR` / `﷼` with the localized Saudi currency symbol .



\*\*Pros:\*\*



\- Enhances localization and native user experience.

\- Aligns with industry conventions and local expectations.



\---



\## Version: 1.0.5



\### What's Fixed



\- \*\*Redirect Issue on Some Devices\*\*

&#x20; - Fixed an issue where navigating between apps on some devices would reset the transaction URL to `null`, causing redirects to fail.



\---



\## Version: 1.0.4



\### What's Improved



\- \*\*UI/UX Enhancements\*\*

&#x20; - General improvements to interface for a smoother user experience.



\---



\## Version: 1.0.3



\### What's Changed



\- \*\*Asset Naming\*\*



&#x20; - Prefixed all asset names with unique identifiers to avoid naming conflicts with third-party SDKs.



\- \*\*Fragment Reuse Fix\*\*

&#x20; - Resolved an issue where stale data persisted during fragment reuse for multiple transactions by properly cleaning up data during reinitialization.



\---



\## Version: 1.0.2



\### What's Changed



\- \*\*View Binding Migration\*\*



&#x20; - Migrated from `DataBinding` to `ViewBinding`.



&#x20; - \*\*Pros:\*\*

&#x20;   - Simplifies view management.

&#x20;   - Avoids XML changes and improves performance by eliminating runtime reflection.



\- \*\*Applied Clean Architecture\*\*



&#x20; - \*\*Layer Breakdown:\*\*



&#x20;   1. Presentation/UI



&#x20;   - Handles UI logic with `Activity`, `Fragment`, and `ViewModel`.



&#x20;   2. Domain



&#x20;   - Pure Kotlin module containing use cases and repository interfaces.



&#x20;   3. Data



&#x20;   - Manages data sources and repository implementations.



&#x20; - \*\*Pros:\*\*

&#x20;   - Improves modularity and separation of concerns.

&#x20;   - Easier to test and scale.

&#x20;   - Accelerates feature development.



\- \*\*Testing Strategy\*\*



&#x20; - \*\*Unit Testing:\*\* Covers entities, use cases, and repository logic.

&#x20; - \*\*Integration Testing:\*\* Validates full data flow between UI and SDK.



\---



\## Custom UI(Android)



\# Full Custom UI Integration



:::warning\[important]

To replace the SDK’s default UI with a custom UI (e.g., using your own XML layout, colors, styles, or error screens), follow these steps:

:::



The SDK currently provides two types of payment. We can use any of them by first preparing Moyasar's `PaymentRequest` object as follows:



```kotlin

val paymentRequest = PaymentRequest(

&#x20;     apiKey = "pk\_test\_vcFUHJDBwiyRu4Bd3hFuPpTnRPY4gp2ssYdNJMY3",

&#x20;       amount = 1000, // Amount in the smallest currency unit For example: 10 SAR = 10 \* 100 Halalas

&#x20;       currency = "SAR",

&#x20;       description = "Sample Android SDK Payment",

&#x20;       manual = false,

&#x20;       metadata = mapOf(

&#x20;           "order\_id" to "order\_123"

&#x20;       ),

&#x20;       saveCard = false,

&#x20;       buttonType = MoyasarButtonType.PAY, // \[determine button title: Optional]; by default, it's set to `MoyasarButtonType.PAY`.

&#x20;       allowedNetworks = listOf(

&#x20;       CreditCardNetwork.Visa,

&#x20;       CreditCardNetwork.Mastercard,

&#x20;       CreditCardNetwork.Mada

&#x20;   ) // \[set your supported networks: Optional]

)

```



:::info



\- In our demo, you will find a complete example of Custom UI (Credit Card or STC Pay).

\- An error will be thrown if the API key format is incorrect.

&#x20; :::



\## Credit Card Payments (Custom UI)



We need to create a new fragment called `CustomUIPaymentFragment` that encapsulates the Moyasar logic and displays it as illustrated in the snippet below.

After that, you will need to observe two LiveData (`inputFieldsValidatorLiveData`, `creditCardStatus`) to handle manage error handling and UI logic.



```kotlin

class PayWithMoyasarActivity : AppCompatActivity() {



&#x20;   companion object {

&#x20;   fun startPaymentWithMoyasar(

&#x20;     context: Context,

&#x20;     getResult: ActivityResultLauncher<Intent>,

&#x20;   ) {

&#x20;     val intent = Intent(context, PayWithMoyasarActivity::class.java)

&#x20;     getResult.launch(intent)

&#x20;   }



&#x20; }



&#x20;   override fun onCreate(savedInstanceState: Bundle?) {

&#x20;       // Other setup code



&#x20;       val paymentFragment = CustomUIPaymentFragment.newInstance(this.application, paymentConfig) { this.handlePaymentResult(it) }



&#x20;       this.supportFragmentManager.beginTransaction().apply {

&#x20;           // Id for the payment container view

&#x20;           replace(R.id.paymentSheetFragment, paymentFragment)

&#x20;           commit()

&#x20;       }

&#x20;   }



&#x20;   fun handlePaymentResult(result: PaymentResult) {

&#x20;       // ...

&#x20;   }



&#x20;   fun handleCompletedPayment(payment: Payment) {

&#x20;       // ..

&#x20;   }

}



class CustomUIPaymentFragment : Fragment() {

&#x20;   private lateinit var parentActivity: FragmentActivity

&#x20;   private lateinit var binding: FragmentCustomUIPaymentBinding



&#x20;   companion object {

&#x20;       fun newInstance(

&#x20;           application: Application,

&#x20;           paymentRequest: PaymentRequest,

&#x20;           callback: (PaymentResult) -> Unit,

&#x20;       ): CustomUIPaymentFragment {

&#x20;           val configError = paymentRequest.validate()

&#x20;           if (configError.any()) {

&#x20;               throw InvalidConfigException(configError)

&#x20;           }

&#x20;           MoyasarAppContainer.initialize(application, paymentRequest, callback)

&#x20;           return CustomUIPaymentFragment()

&#x20;       }

&#x20;   }



&#x20;   override fun onCreateView(

&#x20;       inflater: LayoutInflater, container: ViewGroup?,

&#x20;       savedInstanceState: Bundle?,

&#x20;   ): View {

&#x20;       super.onCreateView(inflater, container, savedInstanceState)

&#x20;       parentActivity = requireActivity()

&#x20;       binding = FragmentCustomUIPaymentBinding.inflate(inflater, container, false)

&#x20;       setupObservers()

&#x20;       binding.setupListeners()

&#x20;       return binding.root

&#x20;   }



&#x20;    private fun setupObservers() {

&#x20;       viewModel.creditCardStatus.observe(viewLifecycleOwner, ::handleOnStatusChanged)

&#x20;       viewModel.inputFieldsValidatorLiveData.observe(viewLifecycleOwner) { inputFieldUIModel ->

&#x20;           showInvalidNameErrorMsg(inputFieldUIModel.errorMessage?.nameErrorMsg)

&#x20;           showInvalidCardNumberErrorMsg(inputFieldUIModel.errorMessage?.numberErrorMsg)

&#x20;           showInvalidExpiryErrorMsg(inputFieldUIModel.errorMessage?.expiryDateErrorMsg)

&#x20;           showInvalidCVVErrorMsg(inputFieldUIModel.errorMessage?.cvcErrorMsg)

&#x20;           handleFormValidationState(inputFieldUIModel.isFormValid)

&#x20;           handleShowAllowedCardTypesIcons(inputFieldUIModel.cardNumber)

&#x20;       }

&#x20;   }

}

```



:::info

`CustomUIPaymentFragment` is a newly created fragment built from scratch to encapsulate Moyasar's payment logic.

:::



\## STC Pay Payments integration (Custom UI)



We need to implement a custom fragment `EnterMobileNumberCustomUIFragment`, which encapsulates Moyasar’s logic and handles its display.

Upon successful completion of this screen, we should navigate to another custom screen `EnterOTPCustomUIFragment`.

Thus, we need to observe two LiveData (`inputFieldsValidatorLiveData`, `stcPayStatus`) to manage error handling and UI updates.



```kotlin

class MainActivity : AppCompatActivity() {



&#x20;   override fun onCreate(savedInstanceState: Bundle?) {

&#x20;       // Other setup code



&#x20;       val enterMobileNumberFragment = EnterMobileNumberCustomUIFragment.newInstance(this.application, paymentRequest) { this.handlePaymentResult(it) }



&#x20;       this.supportFragmentManager.beginTransaction().apply {

&#x20;           //ID for the payment container view

&#x20;           replace(R.id.paymentSheetFragment, enterMobileNumberFragment)

&#x20;           commit()

&#x20;       }

&#x20;   }



&#x20;   fun handlePaymentResult(result: PaymentResult) {

&#x20;       // ...

&#x20;   }



&#x20;   fun handleCompletedPayment(payment: Payment) {

&#x20;       // ..

&#x20;   }

}



class EnterMobileNumberCustomUIFragment : Fragment() {



&#x20;   private lateinit var binding: FragmentEnterMobileNumberCustomUIBinding

&#x20;   private lateinit var parentActivity: FragmentActivity



&#x20;   companion object {

&#x20;       fun newInstance(

&#x20;           application: Application,

&#x20;           paymentRequest: PaymentRequest,

&#x20;           callback: (PaymentResult) -> Unit,

&#x20;       ): EnterMobileNumberCustomUIFragment {

&#x20;           val configError = paymentRequest.validate()

&#x20;           if (configError.any()) {

&#x20;               throw InvalidConfigException(configError)

&#x20;           }

&#x20;           MoyasarAppContainer.initialize(application, paymentRequest, callback)

&#x20;           return EnterMobileNumberCustomUIFragment()

&#x20;       }

&#x20;   }



&#x20;   override fun onCreateView(

&#x20;       inflater: LayoutInflater, container: ViewGroup?,

&#x20;       savedInstanceState: Bundle?,

&#x20;   ): View {

&#x20;       super.onCreateView(inflater, container, savedInstanceState)

&#x20;       parentActivity = requireActivity()

&#x20;       binding = FragmentEnterMobileNumberCustomUIBinding.inflate(inflater, container, false)

&#x20;       initView()

&#x20;       setupObservers()

&#x20;       binding.setupListeners()

&#x20;       return binding.root

&#x20;   }



&#x20;   private fun setupObservers() {

&#x20;       viewModel.stcPayStatus.observe(

&#x20;           viewLifecycleOwner,

&#x20;           ::handleOnStatusChanged

&#x20;       )

&#x20;       viewModel.inputFieldsValidatorLiveData.observe(viewLifecycleOwner) { inputFieldUIModel ->

&#x20;           showInvalidPhoneErrorMsg(inputFieldUIModel?.stcPayUIModel?.mobileNumberErrorMsg)

&#x20;           handleFormValidationState(viewModel.inputFieldsValidatorLiveData.value?.stcPayUIModel?.isMobileValid)

&#x20;       }

&#x20;   }

}



class EnterOTPCustomUIFragment : Fragment() {



&#x20;   private lateinit var binding: FragmentEnterOTPCustomUIBinding

&#x20;   private lateinit var parentActivity: FragmentActivity



&#x20;   override fun onCreateView(

&#x20;       inflater: LayoutInflater, container: ViewGroup?,

&#x20;       savedInstanceState: Bundle?,

&#x20;   ): View {

&#x20;       super.onCreateView(inflater, container, savedInstanceState)

&#x20;       parentActivity = requireActivity()

&#x20;       binding = FragmentEnterOTPCustomUIBinding.inflate(inflater, container, false)

&#x20;       initView()

&#x20;       return binding.root

&#x20;   }



&#x20;   private fun initView() {

&#x20;       binding.progressBar.isVisible = false

&#x20;       setupListeners()

&#x20;       setupObservers()

&#x20;   }



&#x20;   private fun setupListeners() {

&#x20;       binding.payButton.setOnClickListener {

&#x20;           val transactionURL = arguments?.getString(TRANSACTION\_URL).orEmpty()

&#x20;           viewModel.submitSTCPayOTP(

&#x20;               transactionURL = transactionURL,

&#x20;               otp = binding.otpEt.text.toString()

&#x20;           )

&#x20;       }

&#x20;       binding.otpEt.doAfterTextChanged { text ->

&#x20;           viewModel.stcPayOTPChanged(text)

&#x20;       }

&#x20;   }



&#x20;   private fun setupObservers() {

&#x20;       viewModel.stcPayStatus.observe(viewLifecycleOwner, ::handleOnStatusChanged)

&#x20;       viewModel.inputFieldsValidatorLiveData.observe(viewLifecycleOwner) { inputFieldUIModel ->

&#x20;           showInvalidOTPErrorMsg(inputFieldUIModel?.stcPayUIModel?.otpErrorMsg)

&#x20;           handleFormValidationState(viewModel.inputFieldsValidatorLiveData.value?.stcPayUIModel?.isOTPValid)

&#x20;       }

&#x20;   }

}

```



\## Handling Payment Result for Credit Card / STC Pay



Now, we can handle the Credit Card payment result as follows:



```kotlin

&#x20;fun handlePaymentResult(result: PaymentResult) {

&#x20;   when (result) {

&#x20;       is PaymentResult.Completed -> {

&#x20;           handleCompletedPayment(result.payment);

&#x20;       }

&#x20;       is PaymentResult.Failed -> {

&#x20;           // Handle error

&#x20;           val error = result.error;

&#x20;       }

&#x20;       PaymentResult.Canceled -> {

&#x20;           // User has canceled the payment

&#x20;       }



&#x20;       else -> { /\* Handle other statuses \*/ }

&#x20;   }

}



fun handleCompletedPayment(payment: Payment) {

&#x20;    when (payment.status) {

&#x20;       "paid" -> { /\* Handle successful payment \*/ }

&#x20;       "failed" -> {

&#x20;           val errorMessage = payment.source\["message"]

&#x20;           /\* Handle failed payment \*/

&#x20;       }

&#x20;       else -> { /\* Handle other statuses \*/ }

&#x20;   }

}

```



:::warning



\- A \*\*Completed\*\* payment does not guarantee success; it indicates that the payment process has been finalized successfully.

\- You need to check the payment \*\*status\*\* to ensure the payment is successful.

&#x20; :::



:::info

\[Payment Status Reference](../../api/payments/payment-status-reference.md)

:::



:::warning

Ensure that the payment view is removed after obtaining the result.

:::



\## Java interoperability



The SDK is developed in \*\*Kotlin\*\* and supports interoperability with Java.



\## Demo Example



You can explore the SDK driver demo in the \[moyasar-android-sdk](https://github.com/moyasar/moyasar-android-sdk/tree/main/sdkdriver) repository.



\---



\## Installation



This guide will walk you through a straightforward solution to accept payments within your Android application. The Moyasar Android SDK helps you accept multiple payment methods in your app including \*\*Mada\*\*, \*\*Visa\*\*, \*\*MasterCard\*\*, \*\*Amex\*\*, \*\*UnionPay\*\* and \*\*STC-Pay\*\*.



\### Installation



Before we can use the SDK, we have to add a couple of things within the `app` module `build.gradle.kts` and `settings.gradle.kts` files.



Add the SDK's hosting repository by adding the following to your `settings.gradle.kts` file:



````kotlin

dependencyResolutionManagement {

&#x20;   // Other configurations



&#x20;   repositories {

&#x20;       // Other repositories



&#x20;       maven {

&#x20;           url = uri("https://jitpack.io")

&#x20;       }

&#x20;   }

}



Now, we can add the SDK dependency in the `dependencies` block inside `build.gradle.kts` file:



```kotlin

dependencies {

&#x20;   // Other dependencies



&#x20;   implementation("com.github.Moyasar:moyasar-android-sdk:1.0.17")

}

````



\### Adding permissions



Make sure you have the following permissions in your \*\*Android Manifest\*\*.



```xml

<uses-permission android:name="android.permission.INTERNET" />

<uses-permission android:name="android.permission.ACCESS\_NETWORK\_STATE" />

```



\---



\## Samsung Pay Integration



\# Samsung Pay Integration Guide (Android)



This guide walks you through integrating \*\*Samsung Pay\*\* payments into your Android application using the Moyasar Android SDK. Samsung Pay support is provided by the Android SDK package and depends on Samsung's native Pay SDK.



\## Prerequisites



Before you begin, ensure you have:



1\. \*\*Moyasar account\*\* — \[Sign up](https://dashboard.moyasar.com/register/new) if you haven't already

2\. \*\*Publishable API key\*\* — \[Get your API keys](../../guides/dashboard/get-your-api-keys.md)

3\. \*\*Samsung Developer Account\*\* — Create and configure your Samsung Pay service

4\. \*\*Moyasar Android SDK\*\* — the SDK publishes artifact coordinates; see Installation below

5\. \*\*Samsung Android device\*\* — Samsung Pay works only on Samsung devices (emulators and non-Samsung devices are not supported)



\## Samsung Pay Setup



Before integrating in your app, complete the Samsung Pay setup:



1\. \[Create a Samsung Developer Account](../../guides/samsung-pay/samsung-pay-account.md) and apply for Samsung Pay service

2\. Generate and download the \*\*CSR\*\* from \[Moyasar Dashboard](https://dashboard.moyasar.com) → \*\*Settings\*\* → \*\*Samsung Certificate\*\* → \*\*Request CSR\*\*

3\. Create an \*\*InApp Online Payment\*\* service in \[Samsung Pay Service Management](https://pay.samsung.com/developer/projects/prdnsvc)

4\. Register your Android app with the \*\*exact package name\*\* you will publish under

5\. Note your \*\*Service ID\*\* — you will need it in the SDK configuration



:::tip



Once you complete integration and perform test payments, your Service ID needs to be approved by Samsung Pay. \[Contact Moyasar](https://moyasar.com/support) to assist with activation.



:::



\## Installation



The SDK is published with groupId `com.moyasar` and artifactId `android-sdk` (the repository's library module includes Samsung Pay integration). As of this writing the SDK version in the repository is `1.0.12` — confirm the latest version in the Android SDK repository/releases before publishing.



Add the dependency to your app module `build.gradle` (Kotlin DSL shown):



```kotlin

dependencies {

&#x20;   implementation("com.moyasar:android-sdk:1.0.12")

}

```



Note: The Moyasar Android SDK bundles the Samsung Pay SDK JAR inside the library (`libs/samsungpay\_2.22.00.jar` in the SDK project). You usually do not need to add the Samsung JAR separately.



\## Android Configuration



:::important Required for Samsung Pay



Both steps below are \*\*required\*\* for Samsung Pay to work on Android. Without them, the Samsung Pay button will not appear or the payment flow will fail.



:::



\### 1. Set Minimum SDK Version



Samsung Pay and the Moyasar SDK require a minimum SDK level. Ensure your app's `minSdkVersion` is at least 21. In `app/build.gradle`:



```gradle

android {

&#x20;   defaultConfig {

&#x20;       minSdkVersion 21

&#x20;   }

}

```



\## Implementation



The Moyasar Android SDK exposes helper classes for Samsung Pay under the package `com.moyasar.android.sdk.samsungpay` (the SDK repository includes `data.SamsungPayConfig`, and presentation helpers such as `SamsungPayFragment` and `SamsungPayManager`). Construct a `SamsungPayConfig` with your Service ID and merchant details and use the SDK's presentation components to start the payment flow.



\### 1. Configure SamsungPayConfig



Create the configuration object required by the SDK:



```kotlin



val samsungConfig = SamsungPayConfig(

&#x20;   serviceId = "YOUR\_SAMSUNG\_SERVICE\_ID",

&#x20;   merchantName = "YOUR\_STORE\_NAME",

&#x20;   orderNumber = "ORDER-1234", // optional: max 36 chars, alphanumeric and hyphen

&#x20;   manual = false // true if you want manual capture (authorize-only)

)

```



Parameter notes:



\- `serviceId`: Your Samsung Pay Service ID from the Samsung Developer Portal

\- `merchantName`: Display name shown to the user during payment

\- `orderNumber`: Optional. Unique alphanumeric transaction ID (max 36 chars). If omitted the SDK generates one.

\- `manual`: Set to `true` for manual capture (authorize without charging)



\### 2. Start the Samsung Pay Flow



The SDK provides presentation helpers in `com.moyasar.android.sdk.samsungpay.presentation` such as `SamsungPayFragment` and `SamsungPayManager` to start the payment UI and handle callbacks. Usage depends on your app architecture (Activity / Fragment). Example (high-level):



```kotlin

// The Android SDK provides Payment with Samsung-Pay:

Using the ready-made Fragment (SamsungPayFragment)



val fragment = SamsungPayFragment.newInstance(application, paymentRequest) { paymentResult: PaymentResult ->

&#x20;   when (paymentResult) {

&#x20;       is PaymentResult.Success -> {

&#x20;           // Payment succeeded

&#x20;       }

&#x20;       is PaymentResult.Failed -> {

&#x20;           // Handle failure/cancellation

&#x20;       }

&#x20;   }

}



supportFragmentManager.beginTransaction()

&#x20;   .replace(R.id.your\_container\_id, fragment)

&#x20;   .commit()



```



Important: refer to the Android SDK source in `sdk/src/main/java/com/moyasar/android/sdk/samsungpay/presentation` for the precise API and callback types (the project provides `SamsungPayFragment.kt` and `SamsungPayManager.kt`).



\## Testing



\### Test Environment



1\. Use \*\*sandbox API keys\*\* (`pk\_test\_...`) for testing

2\. Test on a \*\*real Samsung Android device\*\* — emulators and simulators do not support Samsung Pay

3\. Add a real card to Samsung Wallet on your test device



\### Test Amounts



Samsung Pay testing uses \*\*amount-based simulation\*\*. Different amounts return different results (amounts shown in minor units — halalas for SAR):



| Amount (Minor Unit) | Amount (SAR)       | Status     | Response               |

| ------------------- | ------------------ | ---------- | ---------------------- |

| 20000 to 30000      | 200.00 to 300.00   | \*\*paid\*\*   | APPROVED               |

| 100000 to 110000    | 1000.00 to 1100.00 | \*\*failed\*\* | UNSPECIFIED FAILURE    |

| 110100 to 120000    | 1101.00 to 1200.00 | \*\*failed\*\* | INSUFFICIENT FUNDS     |

| 120100 to 130000    | 1201.00 to 1300.00 | \*\*failed\*\* | DECLINED: LOST CARD    |

| 130100 to 140000    | 1301.00 to 1400.00 | \*\*failed\*\* | DECLINED               |

| 140100 to 150000    | 1401.00 to 1500.00 | \*\*failed\*\* | DECLINED: EXPIRED CARD |



See the full \[Samsung Pay Testing](../../guides/samsung-pay/testing.md) guide for all test amounts.



:::tip



Use amounts between \*\*20000–30000\*\* (SAR 200–300) to simulate successful payments in the sandbox.



:::



\### Running Example



See the Moyasar Android SDK repository for example apps.



\## Production Deployment



Before going live:



1\. Replace test API keys with \*\*live keys\*\* (`pk\_live\_...`)

2\. Ensure your \*\*package name\*\* matches the one registered in Samsung Pay

3\. Complete Samsung Pay service approval with Samsung

4\. Verify payment status on your backend for every transaction

5\. Test the full flow on a production Samsung device



\## Troubleshooting



| Issue                        | Solution                                                                                                              |

| ---------------------------- | --------------------------------------------------------------------------------------------------------------------- |

| Samsung Pay UI not appearing | Ensure you're running on a Samsung device with Samsung Wallet installed and configured                                |

| "Service ID invalid"         | Verify your Service ID in the Samsung Developer Portal and that your app's package name is registered                 |

| Payment fails immediately    | Check that you're using the correct API key (test vs live) and that the amount is in the minor unit (halalas for SAR) |

| Build fails on Android       | Ensure `minSdkVersion` is at least 21 and `spay\_sdk\_api\_level` meta-data is present in AndroidManifest                |

| Samsung Pay not available    | Ensure you are using a recent version of the Moyasar Android SDK that includes Samsung Pay integration.               |



\## Support



For integration help or Samsung Pay activation:



\- \[Moyasar Support](https://moyasar.com/support)

\- \[Moyasar Android SDK on GitHub](https://github.com/moyasar/moyasar-android-sdk)



```



```



\---



\## Testing(Android)



\### Credit Cards



Moyasar provides a sandbox environment for testing credit card payments without charging any real money. This allows you to test your integration and ensure that everything is working correctly before going live with actual payments. Learn more about our testing cards \[here](../../guides/card-payments/test-cards.md).



\### STC Pay



\- Sandbox OTPs

&#x20; - `123456`: Success

&#x20; - `000000`: Success

&#x20; - `111111`: Insufficient Funds

&#x20; - `222222`: Daily Limit Exceeded

&#x20; - `333333`: Transaction Limit Exceeded

&#x20; - `444444`: Timeout

&#x20; - Other: Invalid OTP



\---



\## Apple Pay Integration



\# Apple Pay Integration Guide



This guide walks you through integrating \*\*Apple Pay\*\* payments into your Flutter application using the Moyasar Flutter SDK. Apple Pay enables users to pay securely using Face ID or Touch ID on supported iOS devices.



\## Prerequisites



Before you begin, ensure you have:



1\. \*\*Moyasar account\*\* — \[Sign up](https://dashboard.moyasar.com/register/new) if you haven't already

2\. \*\*Publishable API key\*\* — \[Get your API keys](../../guides/dashboard/get-your-api-keys.md)

3\. \*\*Apple Developer Account\*\* — With an active subscription

4\. \*\*iOS device or simulator\*\* — Apple Pay requires a real device for testing (simulator has limited support)

5\. \*\*macOS with Xcode\*\* — Required for iOS configuration



:::info Platform Support



Apple Pay is \*\*iOS only\*\*. The Apple Pay button will not appear on Android. Use \[Samsung Pay](./samsung-pay-integration.md) for Android wallet payments.



:::



\## Apple Pay Setup



Before integrating in your app, complete the Apple Pay setup:



1\. \[Create a Merchant ID](https://developer.apple.com/documentation/apple\_pay\_on\_the\_web/configuring\_your\_environment) in your Apple Developer Account

2\. \[Configure the Payment Processing Certificate](../../guides/apple-pay/apple-developer-account.mdx) with Moyasar. The flow involves four steps (download → upload → download → upload):

&#x20;  - \*\*Step 1 — Download CSR from Moyasar:\*\* Go to \[Moyasar Dashboard](https://dashboard.moyasar.com) → \*\*Settings\*\* → \*\*Apple Pay - Certificate\*\* → \*\*Request CSR\*\* → \*\*Download CSR\*\*. Save the `.csr` file to your computer.

&#x20;  - \*\*Step 2 — Upload CSR to Apple:\*\* In \[Apple Developer](https://developer.apple.com/account) → your \*\*Merchant ID\*\* → \*\*Apple Pay Payment Processing Certificate\*\* → \*\*Create Certificate\*\* → upload the `.csr` file you downloaded. When asked about China Mainland, select \*\*No\*\*.

&#x20;  - \*\*Step 3 — Download signed certificate from Apple:\*\* After Apple signs it, \*\*Download\*\* the `.cer` file to your computer.

&#x20;  - \*\*Step 4 — Upload to Moyasar:\*\* Go back to Moyasar Dashboard → \*\*Apple Pay - Certificate\*\* → \*\*Upload File\*\* → select the `apple\_pay.cer` file → \*\*Upload\*\*. Once it matches, the certificate will be active.

3\. \[Enable Apple Pay in Xcode](https://help.apple.com/xcode/mac/current/#/dev44ce8ef13) for your app:

&#x20;  - Add the \*\*Apple Pay\*\* capability to your app

&#x20;  - Select your Merchant ID

&#x20;  - Ensure your App ID has Apple Pay enabled in the Apple Developer Portal

4\. Note your \*\*Merchant ID\*\* — you will need it for `ApplePayConfig`



:::warning China Mainland



When creating the Payment Processing Certificate in Apple Developer, if asked whether the merchant is in \*\*China Mainland\*\*, select \*\*No\*\*. Moyasar does not support the RSA algorithm used for China.



:::



\## Installation



Add the `moyasar` package to your `pubspec.yaml`:



```yaml

dependencies:

&#x20; moyasar: ^3.0.5 # or the latest version

```



Then run:



```bash

flutter pub get

```



\## iOS Configuration



:::important Required for Apple Pay



Apple Pay will not work without the following configuration. The Apple Pay button will not appear if the capability is not enabled.



:::



\### Enable Apple Pay Capability in Xcode



1\. Open your Flutter project in Xcode: `ios/Runner.xcworkspace`

2\. Select the \*\*Runner\*\* target → \*\*Signing \& Capabilities\*\*

3\. Click \*\*+ Capability\*\* and add \*\*Apple Pay\*\*

4\. Under \*\*Merchant IDs\*\*, add your Merchant ID (e.g. `merchant.com.yourapp`)

5\. Ensure the Merchant ID matches the one configured in \[Moyasar Dashboard](https://dashboard.moyasar.com) and your Apple Developer Account



\### Verify Entitlements



Your `ios/Runner/Runner.entitlements` file should include:



```xml

<key>com.apple.developer.in-app-payments</key>

<array>

&#x20;   <string>merchant.com.yourapp</string>

</array>

```



Replace `merchant.com.yourapp` with your actual Merchant ID.



\## Implementation



\### 1. Configure ApplePayConfig



Add `ApplePayConfig` to your `PaymentConfig`:



```dart



final paymentConfig = PaymentConfig(

&#x20; publishableApiKey: 'YOUR\_PUBLISHABLE\_API\_KEY',

&#x20; amount: 25758, // SAR 257.58 (amount in minor unit: halalas)

&#x20; description: 'Order #1324',

&#x20; metadata: {'size': '250g'},

&#x20; applePay: ApplePayConfig(

&#x20;   merchantId: 'merchant.com.yourapp',

&#x20;   label: 'YOUR\_STORE\_NAME',

&#x20;   manual: false,

&#x20;   saveCard: false,

&#x20; ),

);

```



| Parameter              | Description                                                                                                        |

| ---------------------- | ------------------------------------------------------------------------------------------------------------------ |

| `merchantId`           | Your Apple Pay Merchant ID (must match Xcode and Apple Developer)                                                  |

| `label`                | Store name displayed in the Apple Pay sheet                                                                        |

| `manual`               | Set to `true` for \[manual payment capture](../../guides/payment-operations/index.mdx) (authorize without charging) |

| `saveCard`             | Set to `true` to tokenize the card for later use                                                                   |

| `merchantCapabilities` | Optional. Default: `\["3DS", "debit", "credit"]`                                                                    |

| `supportedCountries`   | Optional. Default: `\["SA"]`. ISO 3166 country codes.                                                               |



\### 2. Add the ApplePay Widget



Use the built-in `ApplePay` widget to display the Apple Pay button:



```dart

class PaymentMethods extends StatelessWidget {

&#x20; PaymentMethods({super.key});



&#x20; final paymentConfig = PaymentConfig(

&#x20;   publishableApiKey: 'YOUR\_PUBLISHABLE\_API\_KEY',

&#x20;   amount: 25758,

&#x20;   description: 'Order #1324',

&#x20;   metadata: {'size': '250g'},

&#x20;   applePay: ApplePayConfig(

&#x20;     merchantId: 'merchant.com.yourapp',

&#x20;     label: 'YOUR\_STORE\_NAME',

&#x20;     manual: false,

&#x20;     saveCard: false,

&#x20;   ),

&#x20; );



&#x20; void onPaymentResult(result) {

&#x20;   if (result is PaymentResponse) {

&#x20;     switch (result.status) {

&#x20;       case PaymentStatus.paid:

&#x20;         // Payment successful — verify on your backend

&#x20;         break;

&#x20;       case PaymentStatus.failed:

&#x20;         // Payment failed

&#x20;         break;

&#x20;     }

&#x20;   }

&#x20; }



&#x20; @override

&#x20; Widget build(BuildContext context) {

&#x20;   return Column(

&#x20;     children: \[

&#x20;       ApplePay(

&#x20;         config: paymentConfig,

&#x20;         onPaymentResult: onPaymentResult,

&#x20;       ),

&#x20;       const Text("or"),

&#x20;       CreditCard(

&#x20;         config: paymentConfig,

&#x20;         onPaymentResult: onPaymentResult,

&#x20;       ),

&#x20;     ],

&#x20;   );

&#x20; }

}

```



:::info



Always verify the payment on your backend using the \[Fetch Payment API](../../api/payments/02-fetch-payment.api.mdx) before fulfilling the order. Never rely solely on the client-side result.



:::



\### 3. Button Visibility



The `ApplePay` widget manages its own visibility — you do \*\*not\*\* need to wrap it in a platform check. It decides what to render based on the device:



| Situation                           | What the widget renders                                                   |

| ----------------------------------- | ------------------------------------------------------------------------- |

| Not running on iOS (e.g. Android)   | Nothing                                                                   |

| Device cannot support Apple Pay     | Nothing                                                                   |

| iOS 15+, no card in Wallet          | The payment button — the user adds a card from inside the Apple Pay sheet |

| iOS 14 and below, no card in Wallet | Apple's \*\*Set Up Apple Pay\*\* button, which opens Wallet to add a card     |

| A supported card is available       | The payment button                                                        |



Because the widget renders nothing when Apple Pay is unavailable, you can place it directly in a shared checkout column alongside the other payment methods:



```dart

Column(

&#x20; children: \[

&#x20;   ApplePay(config: paymentConfig, onPaymentResult: onPaymentResult),

&#x20;   CreditCard(config: paymentConfig, onPaymentResult: onPaymentResult),

&#x20; ],

)

```



:::note



To add `SamsungPay` to the same column, your `PaymentConfig` must also include a `samsungPay` configuration — the widget asserts that it is present. See the \[Samsung Pay Integration Guide](/sdk/flutter/samsung-pay-integration).



:::



\### 4. Customizing the Button



`buttonType` sets the wording Apple shows on the button, and `buttonStyle` sets its colors. Both are optional.



```dart

ApplePay(

&#x20; config: paymentConfig,

&#x20; onPaymentResult: onPaymentResult,

&#x20; buttonType: ApplePayButtonType.buy,

&#x20; buttonStyle: ApplePayButtonStyle.automatic,

)

```



| Parameter     | Values                                                                                                                                                        | Default   |

| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |

| `buttonType`  | `plain`, `buy`, `setUp`, `inStore`, `donate`, `checkout`, `book`, `subscribe`, `reload`, `addMoney`, `topUp`, `order`, `rent`, `support`, `contribute`, `tip` | `inStore` |

| `buttonStyle` | `white`, `whiteOutline`, `black`, `automatic`                                                                                                                 | `black`   |



:::tip



Use `ApplePayButtonStyle.automatic` to have the button follow the system light/dark appearance, and pick the `buttonType` that matches the action the user is completing (`buy` for a purchase, `subscribe` for a subscription, `donate` for a donation).



:::



\### Custom Apple Pay UI



If you need a custom UI instead of the built-in button, use `Moyasar.pay` with `ApplePayPaymentRequestSource`. See \[UI Customizations](./ui\_customizations.md) for details.



\## Testing



\### Test Environment



1\. Use \*\*sandbox API keys\*\* (`pk\_test\_...`) for testing

2\. Test on a \*\*real iOS device\*\* — Apple Pay has limited support on simulators

3\. Add a real card to Apple Wallet on your test device (or use a sandbox Apple ID with test cards)



:::tip Testing with an empty Wallet



On iOS 15 and later, a device with no card still shows the payment button — tapping it opens the Apple Pay sheet where the card can be added. This is worth testing, since it is what a first-time customer sees.



:::



\### Test Amounts



Apple Pay testing uses \*\*amount-based simulation\*\*. Different amounts return different results:



| Amount (Minor Unit) | Amount (SAR)       | Status     | Response               |

| ------------------- | ------------------ | ---------- | ---------------------- |

| 20000 to 30000      | 200.00 to 300.00   | \*\*paid\*\*   | APPROVED               |

| 100000 to 110000    | 1000.00 to 1100.00 | \*\*failed\*\* | UNSPECIFIED FAILURE    |

| 110100 to 120000    | 1101.00 to 1200.00 | \*\*failed\*\* | INSUFFICIENT FUNDS     |

| 120100 to 130000    | 1201.00 to 1300.00 | \*\*failed\*\* | DECLINED: LOST CARD    |

| 130100 to 140000    | 1301.00 to 1400.00 | \*\*failed\*\* | DECLINED               |

| 140100 to 150000    | 1401.00 to 1500.00 | \*\*failed\*\* | DECLINED: EXPIRED CARD |



See the full \[Apple Pay Testing](../../guides/apple-pay/testing.md) guide for all test amounts.



:::tip



Use amounts between \*\*20000–30000\*\* (SAR 200–300) to simulate successful payments in the sandbox.



:::



\### Running the Example App



The \[moyasar-flutter](https://github.com/moyasar/moyasar-flutter) example app uses product flavors. For Apple Pay:



```bash

flutter run --flavor default\_

```



See the \[example CONFIGURATION\_GUIDE](https://github.com/moyasar/moyasar-flutter/blob/main/example/CONFIGURATION\_GUIDE.md) for details.



\## Production Deployment



Before going live:



1\. Replace test API keys with \*\*live keys\*\* (`pk\_live\_...`)

2\. Ensure your \*\*Merchant ID\*\* in Xcode matches the one in Moyasar Dashboard and Apple Developer

3\. Verify the Payment Processing Certificate is active in Moyasar Dashboard

4\. Verify payment status on your backend for every transaction

5\. Test the full flow on a production device



\## Troubleshooting



| Issue                                | Solution                                                                                                                                                                             |

| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |

| Apple Pay button not showing         | The widget hides itself when Apple Pay is unavailable. Check that you're on a real iOS device, the Apple Pay capability is enabled in Xcode, and the Merchant ID matches everywhere. |

| Button shows "Set Up Apple Pay"      | Expected on iOS 14 and below when Wallet has no supported card. Tapping it opens Wallet; the button becomes the payment button once a card is added.                                 |

| "Invalid merchant" error             | Verify Merchant ID matches across Xcode, Apple Developer Portal, and Moyasar Dashboard                                                                                               |

| Payment fails immediately            | Check that the Payment Processing Certificate is uploaded and active in Moyasar Dashboard                                                                                            |

| Certificate errors                   | Re-upload the signed certificate from Apple Developer to Moyasar. Ensure you selected "No" for China Mainland.                                                                       |

| Apple Pay not available on simulator | Use a real device for full Apple Pay testing                                                                                                                                         |



\## Support



For integration help or Apple Pay setup:



\- \[Moyasar Support](https://moyasar.com/support)

\- \[moyasar-flutter GitHub](https://github.com/moyasar/moyasar-flutter)

\- \[Apple Pay Developer Documentation](https://developer.apple.com/documentation/passkit/apple\_pay)



\---



\## Basic Integration(Flutter)



This guide illustrates the basic integration of Moyasar's Flutter SDK to accept \*\*Credit Card\*\* payments in your Flutter app. For Apple Pay, see the \[Apple Pay Integration Guide](./apple-pay-integration.md).



\## Configuring a Payment Request



```dart



class PaymentMethods extends StatelessWidget {

&#x20; PaymentMethods({super.key});



&#x20; final paymentConfig = PaymentConfig(

&#x20;   publishableApiKey: 'YOUR\_API\_KEY',

&#x20;   amount: 20001, // SAR 200.01

&#x20;   description: 'order #1324',

&#x20;   metadata: {'size': '250g'},

&#x20;   givenID: Uuid().v4(), // Optional. The payment ID to be created from your side to apply Idempotency (UUID -- v4 is recommended).

&#x20;    // Note: The total of all splits must equal the payment amount.

&#x20;/\* splits: \[

&#x20;  PaymentSplit(

&#x20;    recipientId: "7d2d0797-a2be-40fe-bb1b-1fdec9824c95",

&#x20;    amount: 8000),

&#x20;  PaymentSplit(

&#x20;    recipientId: "327680bb-d790-4643-8e10-31455a1ab3a6",

&#x20;    amount: 2000,

&#x20;    reference: "optional-reference-for-split-1fcfcbe9-ba75-4eed",

&#x20;    description: "Platform processing fee",

&#x20;    feeSource: true,

&#x20;    refundable: false

&#x20;  )

&#x20;], \*/

&#x20; );



&#x20; void onPaymentResult(result) {

&#x20;   if (result is PaymentResponse) {

&#x20;     switch (result.status) {

&#x20;       case PaymentStatus.paid:

&#x20;         // handle success.

&#x20;         break;

&#x20;       case PaymentStatus.failed:

&#x20;         // handle failure.

&#x20;         break;

&#x20;     }

&#x20;   }

&#x20; }



&#x20; @override

&#x20; Widget build(BuildContext context) {

&#x20;   return CreditCard(

&#x20;     config: paymentConfig,

&#x20;     onPaymentResult: onPaymentResult,

&#x20;   );

&#x20; }

}

```



:::info

Use the optional parameter `givenID` when you need to apply Idempotency \*\*Retry Payment Creation\*\* if you encounter any of the following:



\- A 5xx server error response.

\- A network error.

\- A timeout error (open, read, or write).



\---



\- ⚠️ Note: If you ever send the same `givenID` value for different payments, you will receive a 400 response with the error message `Payment is already created`.

\- Read more about \[Idempotency](../../api/idempotency.md) to understand the `givenID` parameter and avoid duplicate payments.

&#x20; :::



\## Demo Example



You can explore the demo provided in the \[moyasar-flutter](https://github.com/moyasar/moyasar-flutter) repository ( `example` dir ).



\---



\## Installation(Flutter)



Easily accept payments through \*\*Apple Pay\*\*, \*\*Samsung Pay\*\*, \*\*STC Pay\*\*, or \*\*Credit Card\*\* (with managed \*\*3DS\*\* step) in your Flutter app with Moyasar.



\## Features



Use this plugin to support:



\- \*\*Apple Pay:\*\* Quickly and safely accept Apple Pay payments on iOS.

\- \*\*Samsung Pay:\*\* Accept Samsung Wallet payments on supported Samsung Android devices.

\- \*\*STC Pay:\*\* Accept payments through STC Pay using the mobile number and OTP flow.

\- \*\*Credit Card:\*\* Easily accept many card companies while not worrying about managing the required 3DS step.



Each payment widget hides itself automatically when its method isn't available on the current device, so you can add them all to the same checkout screen without writing platform checks.



\## Getting Started



\### Prerequisites



\#### Accepting Apple Pay Payments on iOS



Complete the following steps to easily accept Apple Pay payments:



\- Follow \[Apple Pay Using Developer Account](../../guides/apple-pay/apple-developer-account.mdx) to set up your Apple developer account and integrate it with Moyasar.

\- Follow \[this guide](https://help.apple.com/xcode/mac/9.3/#/deva43983eb7?sub=dev44ce8ef13) to enable accepting Apple Pay in your application using Xcode.



For the full walkthrough, see the \[Apple Pay Integration Guide](/sdk/flutter/apple-pay-integration).



\#### Accepting Samsung Pay Payments on Android



Samsung Pay requires a Samsung device and extra Android configuration. See the \[Samsung Pay Integration Guide](/sdk/flutter/samsung-pay-integration).



\#### Accepting Credit Card Payments on Android



Due to depending on the `webview\_flutter` package to manage the 3DS step, make sure to set the correct `minSdkVersion` in `android/app/build.gradle` if it was previously lower than 21:



```gradle

android {

&#x20;   defaultConfig {

&#x20;       minSdkVersion 21

&#x20;   }

}

```



\## Installation



```bash

flutter pub add moyasar

```



Or add it directly to your `pubspec.yaml`:



```yaml

dependencies:

&#x20; moyasar: ^3.0.5 # or the latest version

```



\---



\## Samsung Pay Integration(Flutter)



\# Samsung Pay Integration Guide



This guide walks you through integrating \*\*Samsung Pay\*\* payments into your Flutter application using the Moyasar Flutter SDK. Samsung Pay support was added in \*\*moyasar v3.0.0\*\* and enables users to pay securely using their Samsung Wallet on supported Samsung Android devices.



\## Prerequisites



Before you begin, ensure you have:



1\. \*\*Moyasar account\*\* — \[Sign up](https://dashboard.moyasar.com/register/new) if you haven't already

2\. \*\*Publishable API key\*\* — \[Get your API keys](../../guides/dashboard/get-your-api-keys.md)

3\. \*\*Samsung Developer Account\*\* — Create and configure your Samsung Pay service

4\. \*\*Moyasar Flutter SDK\*\* — v3.0.0 or later (Samsung Pay was added in v3.0.0)

5\. \*\*Samsung Android device\*\* — Samsung Pay works only on Samsung devices (emulators and non-Samsung devices are not supported)



\## Samsung Pay Setup



Before integrating in your app, complete the Samsung Pay setup:



1\. \[Create a Samsung Developer Account](../../guides/samsung-pay/samsung-pay-account.md) and apply for Samsung Pay service

2\. Generate and download the \*\*CSR\*\* from \[Moyasar Dashboard](https://dashboard.moyasar.com) → \*\*Settings\*\* → \*\*Samsung Certificate\*\* → \*\*Request CSR\*\*

3\. Create an \*\*InApp Online Payment\*\* service in \[Samsung Pay Service Management](https://pay.samsung.com/developer/projects/prdnsvc)

4\. Register your Android app with the \*\*exact package name\*\* you will publish under

5\. Note your \*\*Service ID\*\* — you will need it for `SamsungPayConfig`



:::tip



Once you complete integration and perform test payments, your Service ID needs to be approved by Samsung Pay. \[Contact Moyasar](https://moyasar.com/support) to assist with activation.



:::



\## Installation



Samsung Pay is available in \*\*moyasar v3.0.0 and later\*\*. Add the package to your `pubspec.yaml`:



```yaml

dependencies:

&#x20; moyasar: ^3.0.0 # Samsung Pay requires v3.0.0 or later

```



Then run:



```bash

flutter pub get

```



\## Android Configuration



:::important Required for Samsung Pay



Both steps below are \*\*required\*\* for Samsung Pay to work on Android. Without them, the Samsung Pay button will not appear or the payment flow will fail.



:::



\### 1. Set Minimum SDK Version



The Moyasar Flutter SDK depends on `webview\_flutter` (used to manage the 3DS step), which requires `minSdkVersion` 21 or higher. In `android/app/build.gradle`:



```gradle

android {

&#x20;   defaultConfig {

&#x20;       minSdkVersion 21

&#x20;   }

}

```



\### 2. Add Samsung Pay Meta-Data



The Samsung Pay SDK requires the `spay\_sdk\_api\_level` meta-data. Add it inside the `<application>` tag in `android/app/src/main/AndroidManifest.xml`:



```xml

<application

&#x20;   android:label="your\_app\_name"

&#x20;   android:icon="@mipmap/ic\_launcher">



&#x20;   <!-- Samsung Pay SDK configuration -->

&#x20;   <meta-data

&#x20;       android:name="spay\_sdk\_api\_level"

&#x20;       android:value="2.22" />



&#x20;   <!-- ... other configuration ... -->

</application>

```



:::note



The `android:value` should match the Samsung Pay SDK API level. Samsung recommends `2.22` for the latest APIs. For Russia, use `2.17`. See \[Samsung Pay SDK Overview](https://developer.samsung.com/pay/native/sdk-overview.html) for details.



:::



\## Implementation



\### 1. Configure SamsungPayConfig



Add `SamsungPayConfig` to your `PaymentConfig`:



```dart



final paymentConfig = PaymentConfig(

&#x20; publishableApiKey: 'YOUR\_PUBLISHABLE\_API\_KEY',

&#x20; amount: 25758, // SAR 257.58 (amount in minor unit: halalas)

&#x20; description: 'Order #1324',

&#x20; metadata: {'size': '250g'},

&#x20; samsungPay: SamsungPayConfig(

&#x20;   serviceId: 'YOUR\_SAMSUNG\_SERVICE\_ID',

&#x20;   merchantName: 'YOUR\_STORE\_NAME',

&#x20;   manual: false,

&#x20; ),

);

```



| Parameter      | Description                                                                                                                         |

| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |

| `serviceId`    | Your Samsung Pay Service ID from the Samsung Developer Portal                                                                       |

| `merchantName` | Display name shown to the user during payment                                                                                       |

| `orderNumber`  | Optional. Unique alphanumeric transaction ID (max 36 chars). If omitted, SDK generates one. Required for refunds and Visa payments. |

| `manual`       | Set to `true` for \[manual payment capture](../../guides/payment-operations/index.mdx) (authorize without charging)                  |



\### 2. Add the SamsungPay Widget



Use the built-in `SamsungPay` widget to display the Samsung Pay button:



```dart

class PaymentMethods extends StatelessWidget {

&#x20; PaymentMethods({super.key});



&#x20; final paymentConfig = PaymentConfig(

&#x20;   publishableApiKey: 'YOUR\_PUBLISHABLE\_API\_KEY',

&#x20;   amount: 25758,

&#x20;   description: 'Order #1324',

&#x20;   metadata: {'size': '250g'},

&#x20;   samsungPay: SamsungPayConfig(

&#x20;     serviceId: 'YOUR\_SAMSUNG\_SERVICE\_ID',

&#x20;     merchantName: 'YOUR\_STORE\_NAME',

&#x20;     manual: false,

&#x20;   ),

&#x20; );



&#x20; void onPaymentResult(result) {

&#x20;   if (result is PaymentResponse) {

&#x20;     switch (result.status) {

&#x20;       case PaymentStatus.paid:

&#x20;         // Payment successful — verify on your backend

&#x20;         break;

&#x20;       case PaymentStatus.failed:

&#x20;         // Payment failed

&#x20;         break;

&#x20;     }

&#x20;   }

&#x20; }



&#x20; @override

&#x20; Widget build(BuildContext context) {

&#x20;   return Column(

&#x20;     children: \[

&#x20;       SamsungPay(

&#x20;         config: paymentConfig,

&#x20;         onPaymentResult: onPaymentResult,

&#x20;       ),

&#x20;       const Text("or"),

&#x20;       CreditCard(

&#x20;         config: paymentConfig,

&#x20;         onPaymentResult: onPaymentResult,

&#x20;       ),

&#x20;     ],

&#x20;   );

&#x20; }

}

```



:::info



Always verify the payment on your backend using the \[Fetch Payment API](../../api/payments/02-fetch-payment.api.mdx) before fulfilling the order. Never rely solely on the client-side result.



:::



\## Testing



\### Test Environment



1\. Use \*\*sandbox API keys\*\* (`pk\_test\_...`) for testing

2\. Test on a \*\*real Samsung Android device\*\* — emulators and simulators do not support Samsung Pay

3\. Add a real card to Samsung Wallet on your test device



\### Test Amounts



Samsung Pay testing uses \*\*amount-based simulation\*\*. Different amounts return different results:



| Amount (Minor Unit) | Amount (SAR)       | Status     | Response               |

| ------------------- | ------------------ | ---------- | ---------------------- |

| 20000 to 30000      | 200.00 to 300.00   | \*\*paid\*\*   | APPROVED               |

| 100000 to 110000    | 1000.00 to 1100.00 | \*\*failed\*\* | UNSPECIFIED FAILURE    |

| 110100 to 120000    | 1101.00 to 1200.00 | \*\*failed\*\* | INSUFFICIENT FUNDS     |

| 120100 to 130000    | 1201.00 to 1300.00 | \*\*failed\*\* | DECLINED: LOST CARD    |

| 130100 to 140000    | 1301.00 to 1400.00 | \*\*failed\*\* | DECLINED               |

| 140100 to 150000    | 1401.00 to 1500.00 | \*\*failed\*\* | DECLINED: EXPIRED CARD |



See the full \[Samsung Pay Testing](../../guides/samsung-pay/testing.md) guide for all test amounts.



:::tip



Use amounts between \*\*20000–30000\*\* (SAR 200–300) to simulate successful payments in the sandbox.



:::



\### Running the Example App



The \[moyasar-flutter](https://github.com/moyasar/moyasar-flutter) example app uses product flavors:



\- \*\*Apple Pay / default:\*\* `flutter run --flavor default\_`

\- \*\*Samsung Pay:\*\* `flutter run --flavor spay`



See the \[example CONFIGURATION\_GUIDE](https://github.com/moyasar/moyasar-flutter/blob/main/example/CONFIGURATION\_GUIDE.md) for details.



\## Production Deployment



Before going live:



1\. Replace test API keys with \*\*live keys\*\* (`pk\_live\_...`)

2\. Ensure your \*\*package name\*\* matches the one registered in Samsung Pay

3\. Complete Samsung Pay service approval with Samsung

4\. Verify payment status on your backend for every transaction

5\. Test the full flow on a production Samsung device



\## Troubleshooting



| Issue                          | Solution                                                                                                              |

| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |

| Samsung Pay button not showing | Ensure you're running on a Samsung device with Samsung Wallet installed and configured                                |

| "Service ID invalid"           | Verify your Service ID in the Samsung Developer Portal and that your app's package name is registered                 |

| Payment fails immediately      | Check that you're using the correct API key (test vs live) and that the amount is in the minor unit (halalas for SAR) |

| Build fails on Android         | Ensure `minSdkVersion` is at least 21 and `spay\_sdk\_api\_level` meta-data is present in AndroidManifest                |

| Samsung Pay not available      | Ensure you are using \*\*moyasar v3.0.0 or later\*\*. Samsung Pay was not supported in earlier versions.                  |



\## Support



For integration help or Samsung Pay activation:



\- \[Moyasar Support](https://moyasar.com/support)

\- \[moyasar-flutter GitHub](https://github.com/moyasar/moyasar-flutter)



\---



\## STC Pay Integration



\# STC Pay Integration Guide



This guide will walk you through integrating STC Pay payments into your Flutter application using the Moyasar Flutter SDK.



\## Prerequisites



Before you begin, ensure you have:



1\. A Moyasar account with STC Pay enabled

2\. Your Moyasar publishable API key

3\. Flutter SDK installed (v2.0.17 or later)



\## Installation



Add the latest version of the `moyasar` package to your `pubspec.yaml`:



```yaml

dependencies:

&#x20; moyasar: ^3.0.5 # or the latest version

```



Then run:



```bash

flutter pub get

```



\## Implementation



\### 1. Add the STCPay Widget



```dart

// Initialize payment config

final paymentConfig = PaymentConfig(

&#x20; publishableApiKey: 'YOUR\_PUBLISHABLE\_API\_KEY',

&#x20; amount: 10000, // 100.00 SAR

&#x20; description: 'Order #12345',

&#x20; metadata: {'order\_id': '12345'},

);



// In your widget

STCPay(

&#x20; config: paymentConfig,

&#x20; onPaymentResult: onPaymentResult,

&#x20; locale: const Localization.ar(), // optional, defaults to English

)



// Payment result handler

void onPaymentResult(result) {

&#x20; if (result is PaymentResponse) {

&#x20;   switch (result.status) {

&#x20;     case PaymentStatus.paid:

&#x20;       print('Payment successful: ${result.id}');

&#x20;       break;

&#x20;     case PaymentStatus.failed:

&#x20;       print('Payment failed: ${result.id}');

&#x20;       break;

&#x20;     case PaymentStatus.initiated:

&#x20;       print('Awaiting OTP: ${result.id}');

&#x20;       break;

&#x20;     default:

&#x20;       break;

&#x20;   }

&#x20; }

}

```



:::caution Deprecated widget



`STCPaymentComponent` is deprecated and will be removed in the next major version. It is a drop-in rename:



```diff

\- STCPaymentComponent(config: paymentConfig, onPaymentResult: onPaymentResult)

\+ STCPay(config: paymentConfig, onPaymentResult: onPaymentResult)

```



:::



\## Testing



\### Test Environment



1\. Use the sandbox environment for testing

2\. Enter a valid Saudi mobile number starting with 05

3\. For testing OTP:

&#x20;  - Use `123456` for successful payment

&#x20;  - Use `000000` for failed payment



\## Error Handling



Handle different payment statuses in your `onPaymentResult` callback:



```dart

void onPaymentResult(result) {

&#x20; if (result is PaymentResponse) {

&#x20;   switch (result.status) {

&#x20;     case PaymentStatus.paid:

&#x20;       // Handle successful payment

&#x20;       ScaffoldMessenger.of(context).showSnackBar(

&#x20;         const SnackBar(content: Text('Payment successful!')),

&#x20;       );

&#x20;       break;

&#x20;     case PaymentStatus.failed:

&#x20;       // Handle failed payment. Details are on the source:

&#x20;       // (result.source as StcResponseSource).message

&#x20;       ScaffoldMessenger.of(context).showSnackBar(

&#x20;         const SnackBar(content: Text('Payment failed')),

&#x20;       );

&#x20;       break;

&#x20;     case PaymentStatus.initiated:

&#x20;       // Handle initiated state (waiting for OTP)

&#x20;       break;

&#x20;     default:

&#x20;       break;

&#x20;   }

&#x20;   return;

&#x20; }



&#x20; // Otherwise the result is one of the SDK error types.

&#x20; if (result is ValidationError) {

&#x20;   ScaffoldMessenger.of(context).showSnackBar(

&#x20;     SnackBar(content: Text('Error: ${result.message}')),

&#x20;   );

&#x20; } else if (result is NetworkError || result is TimeoutError) {

&#x20;   ScaffoldMessenger.of(context).showSnackBar(

&#x20;     const SnackBar(content: Text('Connection problem. Please try again.')),

&#x20;   );

&#x20; }

}

```



:::note



`onPaymentResult` receives a `dynamic` value — either a `PaymentResponse` or one of the error types (`ValidationError`, `AuthError`, `ApiError`, `NetworkError`, `TimeoutError`, `PaymentCanceledError`, `UnprocessableTokenError`, `UnspecifiedError`). Always check the type before reading fields. Note that `PaymentResponse` itself has no `message` field — per-method details live on `result.source`.



:::



\## Production Deployment



Before going live:



1\. Replace the test API key with your live publishable API key

2\. Test the complete payment flow with real STC Pay accounts

3\. Ensure you have proper error handling in place



\## Support



For any issues or questions, please contact \[Moyasar Support](https://moyasar.com/support).



\---



\## UI Customization



\# Custom Payment UI Implementation



:::info



\- View \[Custom example](https://github.com/moyasar/moyasar-flutter/blob/main/example/lib/widgets/stc\_ui\_customization.dart) for the full example

&#x20; :::



\## Unified config for Moyasar API



```dart

&#x20; final paymentConfig = PaymentConfig(

&#x20;   publishableApiKey: 'YOUR\_API\_KEY',

&#x20;   amount: 25758, // SAR 257.58

&#x20;   description: 'order #1324',

&#x20;   metadata: {'size': '250g'},

&#x20;   creditCard: CreditCardConfig(saveCard: true, manual: false),

&#x20;   applePay: ApplePayConfig(

&#x20;       merchantId: 'YOUR\_MERCHANT\_ID',

&#x20;       label: 'YOUR\_STORE\_NAME',

&#x20;       manual: false,

&#x20;       saveCard: false),

&#x20;   samsungPay: SamsungPayConfig(

&#x20;       serviceId: 'YOUR\_SAMSUNG\_SERVICE\_ID',

&#x20;       merchantName: 'YOUR\_STORE\_NAME'),

&#x20; );

```



\### 1. Custom applePay UI



\- Callback once the user clicks on the custom Apple Pay widget



```dart

&#x20; void onSubmitApplePay(applePay) async {

&#x20;   final source = ApplePayPaymentRequestSource(

&#x20;       applePay\['token'],

&#x20;       paymentConfig.applePay!.manual,

&#x20;       paymentConfig.applePay!.saveCard);

&#x20;   final paymentRequest = PaymentRequest(paymentConfig, source);



&#x20;   final result = await Moyasar.pay(

&#x20;       apiKey: paymentConfig.publishableApiKey,

&#x20;       paymentRequest: paymentRequest);



&#x20;   onPaymentResult(result);

&#x20; }

```



\### 2. Custom Credit Card UI



\- Callback once the user fills \& submit their CC information using the custom form widget



```dart

&#x20; void onSubmitCcForm() async {

&#x20;   final source = CardPaymentRequestSource(

&#x20;       creditCardData: CardFormModel(

&#x20;           name: 'John Doe',

&#x20;           number: '4111111111111111',

&#x20;           cvc: '123',

&#x20;           month: '05',

&#x20;           year: '2027'),

&#x20;       tokenizeCard: paymentConfig.creditCard!.saveCard,

&#x20;       manualPayment: paymentConfig.creditCard!.manual);



&#x20;   final paymentRequest = PaymentRequest(paymentConfig, source);



&#x20;   final result = await Moyasar.pay(

&#x20;       apiKey: paymentConfig.publishableApiKey,

&#x20;       paymentRequest: paymentRequest);



&#x20;   onPaymentResult(result);

&#x20; }

```



:::note



With a custom Credit Card UI, handling the 3DS step is your responsibility. When `status` is `initiated`, open `(result.source as CardPaymentResponseSource).transactionUrl` in a web view and watch for the redirect to `PaymentConfig.callbackUrl`.



:::



\### 3. Custom Samsung Pay UI



\- Callback once the Samsung Pay SDK returns a payment token



```dart

&#x20; void onSubmitSamsungPay(String token, String orderNumber) async {

&#x20;   final source = SamsungPayPaymentRequestSource(

&#x20;     samsungPayToken: token,

&#x20;     manualPayment: paymentConfig.samsungPay!.manual,

&#x20;   );



&#x20;   final paymentRequest = PaymentRequest(

&#x20;     paymentConfig,

&#x20;     source,

&#x20;     additionalMetadata: {'samsungpay\_order\_id': orderNumber},

&#x20;   );



&#x20;   final result = await Moyasar.pay(

&#x20;       apiKey: paymentConfig.publishableApiKey,

&#x20;       paymentRequest: paymentRequest);



&#x20;   onPaymentResult(result);

&#x20; }

```



\### 4. Custom STC UI



```dart

&#x20; // STC Pay Implementation

&#x20; String? transactionUrl; // Store this as a class variable

&#x20; final phoneController = TextEditingController();

&#x20; final otpController = TextEditingController();



&#x20; // Callback when user submits their mobile number for STC Pay

&#x20; void onSubmitStcPay() async {

&#x20;   final source = StcRequestSource(

&#x20;     mobile: phoneController.text,

&#x20;   );



&#x20;   final paymentRequest = PaymentRequest(paymentConfig, source);



&#x20;   final result = await Moyasar.pay(

&#x20;     apiKey: paymentConfig.publishableApiKey,

&#x20;     paymentRequest: paymentRequest,

&#x20;   );



&#x20;   if (result is PaymentResponse \&\& result.status == PaymentStatus.initiated) {

&#x20;     final stcResponse = result.source as StcResponseSource;

&#x20;     setState(() {

&#x20;       transactionUrl = stcResponse.transactionUrl;

&#x20;     });

&#x20;   } else {

&#x20;     // Handle error

&#x20;   }

&#x20; }



&#x20; // Callback when user submits OTP for STC Pay

&#x20; void onSubmitStcOtp() async {

&#x20;   if (transactionUrl == null) return;



&#x20;   final otpRequest = OtpRequestSource(

&#x20;     otpValue: otpController.text,

&#x20;   );



&#x20;   final result = await Moyasar.verifyOTP(

&#x20;     transactionURL: transactionUrl!,

&#x20;     otpRequest: otpRequest,

&#x20;   );



&#x20;   onPaymentResult(result);

&#x20; }

```



\## Handling onPaymentResult



\- Unified payment result processor



```dart

&#x20; void onPaymentResult(result) {

&#x20;   if (result is PaymentResponse) {

&#x20;     switch (result.status) {

&#x20;       case PaymentStatus.initiated:

&#x20;         // handle 3DS redirection / awaiting OTP.

&#x20;         break;

&#x20;       case PaymentStatus.paid:

&#x20;         // handle success.

&#x20;         break;

&#x20;       case PaymentStatus.authorized:

&#x20;       case PaymentStatus.captured:

&#x20;         // manual capture flow.

&#x20;         break;

&#x20;       case PaymentStatus.failed:

&#x20;         // handle failure.

&#x20;         break;

&#x20;     }

&#x20;     return;

&#x20;   }



&#x20;   // Otherwise the result is an error.

&#x20;   if (result is PaymentCanceledError) {

&#x20;     // The user dismissed the payment sheet.

&#x20;   } else if (result is ValidationError) {

&#x20;     // Invalid request data — inspect result.errors.

&#x20;   } else if (result is NetworkError || result is TimeoutError) {

&#x20;     // Connectivity problem; the user can retry.

&#x20;   }

&#x20; }

```



\### Error types



| Type                      | Meaning                                           |

| ------------------------- | ------------------------------------------------- |

| `PaymentCanceledError`    | The user dismissed the payment sheet.             |

| `UnprocessableTokenError` | The wallet returned an empty or unusable token.   |

| `ValidationError`         | Invalid request data. Has `message` and `errors`. |

| `AuthError`               | The publishable API key was rejected.             |

| `ApiError`                | Moyasar returned a server-side error.             |

| `NetworkError`            | The request never reached the API.                |

| `TimeoutError`            | The request timed out.                            |

| `UnspecifiedError`        | Anything else.                                    |



\---



\## 1.0 => 2.0



\# 1.0 to 2.0



This page will help you upgrade your \*\*Flutter SDK\*\* from v1 to v2.



\## Migration Guides



\### From 1.0 to 2.0



This upgrade changes how Apple Pay is configured. Do the following changes to complete the upgrade:



\- Delete the `default\_payment\_profile\_apple\_pay.json` file under your assets file.

\- Update the `paymentConfig` instance to include the new `applePay` configuration.



\---



\## Apple Pay Payments Integration



\# Apple Pay Integration



Enable Apple Pay payments for a seamless checkout experience using Face ID or Touch ID.



\---



\## Prerequisites



\- \*\*Moyasar account\*\* — \[Sign up](https://dashboard.moyasar.com/register/new)

\- \*\*Publishable API key\*\* — \[Get your API keys](../../guides/dashboard/get-your-api-keys.md)

\- \*\*Apple Developer Account\*\* — With an active membership

\- \*\*Physical iOS device\*\* — Apple Pay requires a real device (simulator not supported)

\- \*\*Xcode\*\* — For configuring capabilities



\---



\## Step 1: Configure Apple Pay in Apple Developer Account



\### 1.1 Create a Merchant ID



1\. Sign in to your \[Apple Developer Account](https://developer.apple.com/account)

2\. Navigate to \*\*Certificates, Identifiers \& Profiles\*\*

3\. Select \*\*Identifiers\*\* from the left sidebar

4\. Click the \*\*+\*\* button to create a new identifier

5\. Select \*\*Merchant IDs\*\* and click \*\*Continue\*\*

6\. Enter a description (e.g., "Your App Name Apple Pay")

7\. Enter an identifier in the format `merchant.com.yourcompany.yourapp`

8\. Click \*\*Continue\*\* then \*\*Register\*\*



\### 1.2 Enable Apple Pay Capability for Your App ID



1\. In \*\*Certificates, Identifiers \& Profiles\*\*, select \*\*Identifiers\*\*

2\. Find and select your app's Bundle ID

3\. Scroll down to \*\*Capabilities\*\* section

4\. Check the box for \*\*Apple Pay\*\*

5\. Click \*\*Save\*\*



\### 1.3 Create Apple Pay Payment Processing Certificate



1\. In your Apple Developer Account, go to \*\*Certificates, Identifiers \& Profiles\*\*

2\. Select \*\*Merchant IDs\*\* from the left sidebar

3\. Click on your Merchant ID

4\. Under \*\*Apple Pay Payment Processing Certificate\*\*, click \*\*Create Certificate\*\*

5\. You will be asked: "Will payments be processed in China Mainland?" — Select \*\*No\*\* (unless applicable)

6\. Download the CSR (Certificate Signing Request) file from Moyasar Dashboard (see Step 2)

7\. Upload the CSR file to Apple

8\. Download the generated `.cer` certificate file



\### 1.4 Add Apple Pay Capability in Xcode



1\. Open your project in Xcode

2\. Select your app target

3\. Go to \*\*Signing \& Capabilities\*\* tab

4\. Click \*\*+ Capability\*\* and select \*\*Apple Pay\*\*

5\. Check the box next to your Merchant ID (`merchant.com.yourcompany.yourapp`)

6\. Ensure your team is selected for code signing



\---



\## Step 2: Configure Apple Pay in Moyasar Dashboard



\### 2.1 Download CSR from Moyasar



1\. Log in to your \[Moyasar Dashboard](https://dashboard.moyasar.com)

2\. Navigate to \*\*Settings\*\* → \*\*Apple Pay\*\*

3\. Under the \*\*Certificate\*\* section, click \*\*Request CSR\*\*

4\. Click \*\*Download CSR\*\* to save the `.csr` file to your computer



\### 2.2 Upload CSR to Apple Developer Account



1\. Go to \[Apple Developer Account](https://developer.apple.com/account) → \*\*Certificates, Identifiers \& Profiles\*\*

2\. Select \*\*Merchant IDs\*\* and click on your Merchant ID

3\. Under \*\*Apple Pay Payment Processing Certificate\*\*, click \*\*Create Certificate\*\*

4\. Click \*\*Continue\*\* on the instructions page

5\. Upload the `.csr` file you downloaded from Moyasar

6\. Click \*\*Continue\*\* then \*\*Download\*\* to get the `.cer` file



\### 2.3 Upload Certificate to Moyasar



1\. Return to \[Moyasar Dashboard](https://dashboard.moyasar.com) → \*\*Settings\*\* → \*\*Apple Pay\*\*

2\. Under the \*\*Certificate\*\* section, click \*\*Upload File\*\*

3\. Select the `.cer` file you downloaded from Apple

4\. Click \*\*Upload\*\* to complete the certificate exchange



\### 2.4 Verify Configuration



1\. Ensure the certificate status shows as \*\*Active\*\* in Moyasar Dashboard

2\. Verify your Merchant ID matches the one configured in Xcode

3\. Test with a sandbox card to confirm the integration works



\---



\## Step 3: Create the Payment Handler



Create a class that conforms to `PKPaymentAuthorizationControllerDelegate`. This handler manages the entire Apple Pay payment flow.



```swift



class ApplePayPaymentHandler: NSObject, PKPaymentAuthorizationControllerDelegate {

&#x20;   private var applePayService: ApplePayService?

&#x20;   private var controller: PKPaymentAuthorizationController?

&#x20;   private let paymentRequest: PaymentRequest



&#x20;   init(paymentRequest: PaymentRequest) throws {

&#x20;       self.paymentRequest = paymentRequest

&#x20;       self.applePayService = try ApplePayService(

&#x20;           apiKey: paymentRequest.apiKey,

&#x20;           baseUrl: paymentRequest.baseUrl

&#x20;       )

&#x20;   }

}

```



\---



\## Step 4: Present the Apple Pay Sheet



Configure and present the `PKPaymentAuthorizationController`:



```swift

func present() {

&#x20;   let request = PKPaymentRequest()

&#x20;   request.paymentSummaryItems = \[

&#x20;       PKPaymentSummaryItem(label: "Your App Name", amount: 200.00, type: .final)

&#x20;   ]

&#x20;   request.merchantIdentifier = "merchant.com.yourapp"

&#x20;   request.countryCode = "SA"

&#x20;   request.currencyCode = "SAR"

&#x20;   request.supportedNetworks = \[.visa, .mastercard, .mada, .amex, .unionPay]

&#x20;   request.merchantCapabilities = \[.capability3DS, .capabilityCredit, .capabilityDebit]



&#x20;   controller = PKPaymentAuthorizationController(paymentRequest: request)

&#x20;   controller?.delegate = self

&#x20;   controller?.present { presented in

&#x20;       print("Apple Pay presented: \\(presented)")

&#x20;   }

}

```



\---



\## Step 5: Handle Payment Authorization



Process the authorized payment through Moyasar:



```swift

/// This delegate method is called when the user authorizes the payment using Face ID, Touch ID, or passcode.

/// It is the most critical part of the integration — you must:

///   1. Send the Apple Pay token to Moyasar for payment processing

///   2. Call the completion handler with success or failure status

///   3. Never leave this method without calling the completion handler (causes Apple Pay sheet to hang)

func paymentAuthorizationController(

&#x20;   \_ controller: PKPaymentAuthorizationController,

&#x20;   didAuthorizePayment payment: PKPayment,

&#x20;   handler completion: @escaping (PKPaymentAuthorizationResult) -> Void

) {

&#x20;   Task {

&#x20;       do {

&#x20;           // Ensure the service is initialized before proceeding

&#x20;           guard let applePayService else {

&#x20;               let error = NSError(

&#x20;                   domain: "ApplePayError",

&#x20;                   code: -1,

&#x20;                   userInfo: \[NSLocalizedDescriptionKey: "Apple Pay service not initialized"]

&#x20;               )

&#x20;               completion(PKPaymentAuthorizationResult(status: .failure, errors: \[error]))

&#x20;               return

&#x20;           }



&#x20;           // Send the Apple Pay token to Moyasar to process and confirm the payment

&#x20;           // The payment.token contains the encrypted payment data from Apple

&#x20;           let result = try await applePayService.authorizePayment(

&#x20;               request: paymentRequest,

&#x20;               token: payment.token

&#x20;           )



&#x20;           switch result.status {

&#x20;           case .paid:

&#x20;               // Payment was successfully processed — dismiss Apple Pay with success animation

&#x20;               if case let .applePay(source) = result.source {

&#x20;                   // If you enabled Apple Pay tokenization (saveCard = true in PaymentRequest),

&#x20;                   // you can access the tokenized card reference here.

&#x20;                   // Contact Moyasar support to enable this feature.

&#x20;                   print(source.token ?? "")

&#x20;               }

&#x20;               completion(PKPaymentAuthorizationResult(status: .success, errors: \[]))

&#x20;           case .failed:

&#x20;               // Payment failed — show error to user

&#x20;               if case let .applePay(source) = result.source {

&#x20;                   let error = NSError(

&#x20;                       domain: "ApplePayError",

&#x20;                       code: -1,

&#x20;                       userInfo: \[NSLocalizedDescriptionKey: source.message ?? "Payment failed"]

&#x20;                   )

&#x20;                   completion(PKPaymentAuthorizationResult(status: .failure, errors: \[error]))

&#x20;               }

&#x20;           default:

&#x20;               // Unexpected payment status — log and show error

&#x20;               let error = NSError(

&#x20;                   domain: "ApplePayError",

&#x20;                   code: -1,

&#x20;                   userInfo: \[NSLocalizedDescriptionKey: "Unexpected payment status"]

&#x20;               )

&#x20;               completion(PKPaymentAuthorizationResult(status: .failure, errors: \[error]))

&#x20;           }

&#x20;       } catch {

&#x20;           // Network or API error — show error to user

&#x20;           completion(PKPaymentAuthorizationResult(status: .failure, errors: \[error]))

&#x20;       }

&#x20;   }

}

```



> \*\*Note on Tokenization:\*\* If you set `saveCard = true` in your `PaymentRequest` and have Apple Pay tokenization enabled on your Moyasar account, the `source.token` field will contain the tokenized card reference. Contact Moyasar support to enable this feature.



\---



\## Step 6: Dismiss the Apple Pay Sheet



```swift

func paymentAuthorizationControllerDidFinish(\_ controller: PKPaymentAuthorizationController) {

&#x20;   controller.dismiss(completion: nil)

}

```



\---



\## Step 7: Use the Handler in Your App



First, create the `ApplePayButton` wrapper — a SwiftUI wrapper around Apple's `PKPaymentButton`:



```swift



struct ApplePayButton: UIViewRepresentable {

&#x20;   var action: UIAction



&#x20;   func makeUIView(context: Context) -> PKPaymentButton {

&#x20;       let button = PKPaymentButton(paymentButtonType: .checkout, paymentButtonStyle: .black)

&#x20;       button.addAction(action, for: .touchUpInside)

&#x20;       return button

&#x20;   }



&#x20;   func updateUIView(\_ uiView: PKPaymentButton, context: Context) {

&#x20;       // No updates needed for this simple wrapper

&#x20;   }

}

```



Then use it in your view:



```swift



struct ContentView: View {

&#x20;   @State private var handler: ApplePayPaymentHandler?



&#x20;   var body: some View {

&#x20;       ApplePayButton(action: UIAction { \_ in

&#x20;           presentApplePay()

&#x20;       })

&#x20;       .frame(height: 50)

&#x20;   }



&#x20;   func presentApplePay() {

&#x20;       do {

&#x20;           // createPaymentRequest() is defined in the Basic Integration guide

&#x20;           handler = try ApplePayPaymentHandler(paymentRequest: createPaymentRequest())

&#x20;           handler?.present()

&#x20;       } catch {

&#x20;           print("Failed to initialize ApplePay: \\(error)")

&#x20;       }

&#x20;   }

}

```



```swift



class PaymentViewController: UIViewController {

&#x20;   var handler: ApplePayPaymentHandler?



&#x20;   override func viewDidLoad() {

&#x20;       super.viewDidLoad()

&#x20;       setupApplePayButton()

&#x20;   }



&#x20;   func setupApplePayButton() {

&#x20;       let applePayButton = PKPaymentButton(

&#x20;           paymentButtonType: .checkout,

&#x20;           paymentButtonStyle: .black

&#x20;       )

&#x20;       applePayButton.addAction(UIAction { \[weak self] \_ in

&#x20;           self?.presentApplePay()

&#x20;       }, for: .touchUpInside)



&#x20;       view.addSubview(applePayButton)

&#x20;       // Add constraints...

&#x20;   }



&#x20;   func presentApplePay() {

&#x20;       do {

&#x20;           // createPaymentRequest() is defined in the Basic Integration guide

&#x20;           handler = try ApplePayPaymentHandler(paymentRequest: createPaymentRequest())

&#x20;           handler?.present()

&#x20;       } catch {

&#x20;           print("Failed to initialize ApplePay: \\(error)")

&#x20;       }

&#x20;   }

}

```





\---



\## Important Notes



\- \*\*Always call the completion handler\*\* in `didAuthorizePayment` — failing to do so will cause the Apple Pay sheet to hang

\- \*\*Import PassKit\*\* — Required for all Apple Pay functionality

\- \*\*Test on a physical device\*\* — Apple Pay does not work in the simulator

\- \*\*Use test API keys\*\* — Use `pk\_test\_` keys for sandbox testing

\- \*\*Merchant ID must match\*\* — The Merchant ID in your code must match the one configured in Xcode and Apple Developer Account



\---



\## Troubleshooting



| Issue                                | Solution                                                                     |

| ------------------------------------ | ---------------------------------------------------------------------------- |

| Apple Pay button not showing         | Ensure Apple Pay capability is enabled in Xcode and Merchant ID is selected  |

| Payment fails with certificate error | Verify the Apple Pay certificate is uploaded and active in Moyasar Dashboard |

| "Merchant ID not found" error        | Check that the Merchant ID in code matches Xcode configuration               |

| Apple Pay not available on device    | Ensure device supports Apple Pay and has a card added to Wallet              |



\---



\## Next Steps



\- \[Testing Apple Pay](./testing.md) — Test with real cards in sandbox

\- \[STC Pay Integration](./stc-pay-integration.md) — Add STC Pay support

\- \[Payment Status Reference](../../api/payments/payment-status-reference.md) — Understand payment statuses



\---



\## Basic Integration(Ios)



Accept credit card payments using the SDK's built-in `CreditCardView`.



\---



\## Step 1: Create a Payment Request



Create a `PaymentRequest` with your API key and payment details.



```swift



func createPaymentRequest() -> PaymentRequest {

&#x20;   do {

&#x20;       return try PaymentRequest(

&#x20;           apiKey: "pk\_test\_YOUR\_API\_KEY",

&#x20;           amount: 1000,           // 10.00 SAR (amount in smallest currency unit)

&#x20;           currency: "SAR",

&#x20;           description: "Order #12345",

&#x20;           metadata: \[

&#x20;               "order\_id": .stringValue("ios\_order\_3214124"),

&#x20;               "user\_id": .integerValue(12345)

&#x20;           ],

&#x20;           manual: false,          // Auto-capture (set true to authorize only)

&#x20;           saveCard: false,        // Set true to tokenize for recurring payments

&#x20;           givenID: UUID().uuidString,  // Optional: for idempotency

&#x20;           // Note: The sum of all split amounts must equal the total payment amount (1000 = 800 + 200)

&#x20;           splits: \[               // Optional: payment splitting for marketplace

&#x20;               PaymentSplit(

&#x20;                   recipientId: "7d2d0797-a2be-40fe-bb1b-1fdec9824c95",

&#x20;                   amount: 800

&#x20;               ),

&#x20;               PaymentSplit(

&#x20;                   recipientId: "327680bb-d790-4643-8e10-31455a1ab3a6",

&#x20;                   amount: 200,

&#x20;                   reference: "optional-reference-for-split-1fcfcbe9-ba75-4eed",

&#x20;                   description: "Platform processing fee",

&#x20;                   feeSource: true,

&#x20;                   refundable: false

&#x20;               )

&#x20;           ]

&#x20;       )

&#x20;   } catch {

&#x20;       fatalError("Invalid API key: \\(error)")

&#x20;   }

}

```



\### PaymentRequest Parameters



| Parameter         | Type                    | Required | Description                                                               |

| ----------------- | ----------------------- | -------- | ------------------------------------------------------------------------- |

| `apiKey`          | String                  | Yes      | Your publishable API key (starts with `pk\_test\_` or `pk\_live\_`)           |

| `amount`          | Int                     | Yes      | Amount in smallest currency unit (e.g., 10 SAR = 1000 Halalas)            |

| `currency`        | String                  | Yes      | Three-letter ISO currency code (e.g., `"SAR"`)                            |

| `description`     | String                  | Yes      | Payment description shown on the payment page                             |

| `metadata`        | \[String: MetadataValue] | No       | Custom key-value pairs for tracking                                       |

| `manual`          | Bool                    | No       | `true` = authorize only, `false` = authorize + capture (default: `false`) |

| `saveCard`        | Bool                    | No       | `true` = generate token for recurring payments (default: `false`)         |

| `givenID`         | String                  | No       | Unique ID for idempotency (prevents duplicate payments)                   |

| `allowedNetworks` | \[PKPaymentNetwork]      | No       | Restrict card networks (default: all supported)                           |

| `payButtonType`   | ButtonType              | No       | Button text style (default: `.pay`)                                       |

| `splits`          | \[PaymentSplit]          | No       | Payment splitting for marketplaces (see below)                            |



\### PaymentSplit Parameters



| Parameter     | Type   | Required | Description                                                         |

| ------------- | ------ | -------- | ------------------------------------------------------------------- |

| `recipientId` | String | Yes      | The recipient's ID (merchant or platform account)                   |

| `amount`      | Int    | Yes      | Amount in smallest currency unit to split                           |

| `reference`   | String | No       | Custom reference for the split transaction                          |

| `description` | String | No       | Description of the split (e.g., "Platform fee")                     |

| `feeSource`   | Bool   | No       | `true` = this recipient pays the processing fees (default: `false`) |

| `refundable`  | Bool   | No       | `true` = this split is refundable (default: `true`)                 |



> \*\*Important:\*\* The sum of all split amounts must equal the total payment amount. For example, if the payment amount is `10000` (100.00 SAR), the splits must add up to exactly `10000`.



\---



\## Step 2: Add the Credit Card View



```swift



struct ContentView: View {

&#x20;   var body: some View {

&#x20;       CreditCardView(

&#x20;           request: createPaymentRequest()

&#x20;       ) { result in

&#x20;           handlePaymentResult(result)

&#x20;       }

&#x20;   }



&#x20;   func handlePaymentResult(\_ result: PaymentResult) {

&#x20;       switch result {

&#x20;       case .completed(let payment):

&#x20;           handleCompletedPayment(payment)

&#x20;       case .failed(let error):

&#x20;           handlePaymentError(error)

&#x20;       case .canceled:

&#x20;           print("Payment canceled")

&#x20;       @unknown default:

&#x20;           break

&#x20;       }

&#x20;   }

}

```



```swift



class PaymentViewController: UIViewController {



&#x20;   override func viewDidLoad() {

&#x20;       super.viewDidLoad()

&#x20;       setupCreditCardView()

&#x20;   }



&#x20;   func setupCreditCardView() {

&#x20;       let creditCardView = CreditCardView(

&#x20;           request: createPaymentRequest()

&#x20;       ) { result in

&#x20;           self.handlePaymentResult(result)

&#x20;       }



&#x20;       let hostingController = UIHostingController(rootView: creditCardView)

&#x20;       hostingController.view.translatesAutoresizingMaskIntoConstraints = false



&#x20;       addChild(hostingController)

&#x20;       view.addSubview(hostingController.view)

&#x20;       hostingController.didMove(toParent: self)



&#x20;       NSLayoutConstraint.activate(\[

&#x20;           hostingController.view.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),

&#x20;           hostingController.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),

&#x20;           hostingController.view.trailingAnchor.constraint(equalTo: view.trailingAnchor),

&#x20;           hostingController.view.bottomAnchor.constraint(equalTo: view.bottomAnchor)

&#x20;       ])

&#x20;   }



&#x20;   func handlePaymentResult(\_ result: PaymentResult) {

&#x20;       switch result {

&#x20;       case .completed(let payment):

&#x20;           handleCompletedPayment(payment)

&#x20;       case .failed(let error):

&#x20;           handlePaymentError(error)

&#x20;       case .canceled:

&#x20;           print("Payment canceled")

&#x20;       @unknown default:

&#x20;           break

&#x20;       }

&#x20;   }

}

```





\---



\## Step 3: Handle the Payment Result



```swift

func handleCompletedPayment(\_ payment: ApiPayment) {

&#x20;   switch payment.status {

&#x20;   case .paid:

&#x20;       print("Payment successful: \\(payment.id)")

&#x20;       // Navigate to success screen

&#x20;   case .failed:

&#x20;       print("Payment failed")

&#x20;       // Show error to user

&#x20;   case .authorized:

&#x20;       print("Payment authorized (not captured)")

&#x20;       // Capture later via API

&#x20;   default:

&#x20;       print("Payment status: \\(payment.status)")

&#x20;   }

}



func handlePaymentError(\_ error: MoyasarError) {

&#x20;   switch error {

&#x20;   case .apiError(let apiError):

&#x20;       print("API error: \\(apiError.message ?? "Unknown")")

&#x20;   case .apiKeyNotSet:

&#x20;       print("API key not configured")

&#x20;   case .networkError:

&#x20;       print("Network connection failed")

&#x20;   case .webviewTimedOut:

&#x20;       print("3DS authentication timed out")

&#x20;   case .webviewUnexpectedError(\_, let webError):

&#x20;       print("3DS error: \\(webError.localizedDescription)")

&#x20;   default:

&#x20;       print("Unexpected error: \\(error)")

&#x20;   }

}

```



\### PaymentResult Cases



| Case                       | Description                                      |

| -------------------------- | ------------------------------------------------ |

| `.completed(ApiPayment)`   | Payment flow finished successfully               |

| `.failed(MoyasarError)`    | Payment failed with an error                     |

| `.canceled`                | User canceled the payment                        |

| `.saveOnlyToken(ApiToken)` | Token created when `createSaveOnlyToken` is true |



\---



\## Handling 3DS Authentication Errors



If payment fails during 3DS authentication, the result will be `.failed` with a `webview...` error. The payment may still be `paid` on the server.



```swift

func handlePaymentError(\_ error: MoyasarError) {

&#x20;   // Check for 3DS-related errors

&#x20;   switch error {

&#x20;   case .webviewNotConnectedToInternet(let payment),

&#x20;        .webviewTimedOut(let payment),

&#x20;        .webviewUnexpectedError(let payment, \_):

&#x20;       // Fetch payment status from API to confirm

&#x20;       fetchPaymentStatus(payment.id)

&#x20;   default:

&#x20;       handlePaymentError(error)

&#x20;   }

}

```



\---



\## Set Custom Language



The SDK follows the system language by default. Override it to force Arabic or English.



```swift

// Call in AppDelegate (UIKit) or App init (SwiftUI)

MoyasarLanguageManager.shared.setLanguage(.ar)  // or .en

```



\---



\## Next Steps



\- \[Apple Pay Integration](./apple-pay-payments-integration.mdx) — Add wallet payments

\- \[STC Pay Integration](./stc-pay-integration.md) — Add STC Pay support

\- \[Custom Credit Card UI](./custom-credit-card-view.md) — Build your own card form

\- \[Testing Guide](./testing.md) — Test with sandbox cards



\---



\## Customizing Credit Card View



\# Custom Credit Card UI



Build your own credit card form while using Moyasar's payment processing APIs.



\---



\## Overview



To create a custom credit card form:



1\. Collect card details with your own UI

2\. Create an `ApiCreditCardSource` with the card data

3\. Submit the payment via `PaymentService`

4\. Handle 3DS authentication with a web view



\---



\## Step 1: Create the Payment Service



```swift



class CustomPaymentViewModel: ObservableObject {

&#x20;   private let paymentService: PaymentService



&#x20;   init() {

&#x20;       paymentService = PaymentService(apiKey: "pk\_test\_YOUR\_API\_KEY")

&#x20;   }

}

```



\---



\## Step 2: Create the Card Source and Payment Request



```swift

// Create the card source from your form inputs

let cardSource = ApiCreditCardSource(

&#x20;   name: "John Doe",

&#x20;   number: "4111111111111111",

&#x20;   month: "09",

&#x20;   year: "25",

&#x20;   cvc: "456",

&#x20;   manual: "false",

&#x20;   saveCard: "false"

)



// Create the payment request

let paymentRequest = try PaymentRequest(

&#x20;   apiKey: "pk\_test\_YOUR\_API\_KEY",

&#x20;   amount: 1000,

&#x20;   currency: "SAR",

&#x20;   description: "Order #12345"

)



// Wrap it in an ApiPaymentRequest

let apiPaymentRequest = ApiPaymentRequest(

&#x20;   paymentRequest: paymentRequest,

&#x20;   callbackUrl: "https://sdk.moyasar.com/return",

&#x20;   source: ApiPaymentSource.creditCard(cardSource)

)

```



:::info

Include `"sdk": "ios"` in the `ApiPaymentRequest` metadata when using a custom UI.

:::



\---



\## Step 3: Submit the Payment



```swift

func submitPayment() async {

&#x20;   do {

&#x20;       let payment = try await paymentService.createPayment(apiPaymentRequest)

&#x20;       await MainActor.run {

&#x20;           start3DSAuthentication(payment)

&#x20;       }

&#x20;   } catch let error as MoyasarError {

&#x20;       print("Payment creation failed: \\(error)")

&#x20;   } catch {

&#x20;       print("Unexpected error: \\(error)")

&#x20;   }

}

```



\---



\## Step 4: Handle 3DS Authentication



If the payment requires 3DS authentication, redirect to the transaction URL:



```swift

func start3DSAuthentication(\_ payment: ApiPayment) {

&#x20;   // Check if payment is still in initiated state

&#x20;   guard payment.isInitiated() else {

&#x20;       // Payment already completed (paid, failed, authorized, etc.)

&#x20;       return

&#x20;   }



&#x20;   // Extract the transaction URL

&#x20;   guard case let .creditCard(source) = payment.source,

&#x20;         let transactionUrl = source.transactionUrl,

&#x20;         let url = URL(string: transactionUrl) else {

&#x20;       return

&#x20;   }



&#x20;   // Present your web view with the 3DS URL

&#x20;   present3DSWebView(url)

}

```



\---



\## Step 5: Present the 3DS Web View



Create a web view to handle the 3DS authentication flow:



```swift



struct PaymentAuthView: UIViewRepresentable {

&#x20;   let url: URL

&#x20;   let onResult: (WebViewResult) -> Void



&#x20;   func makeUIView(context: Context) -> WKWebView {

&#x20;       let webView = WKWebView()

&#x20;       webView.navigationDelegate = context.coordinator

&#x20;       webView.load(URLRequest(url: url))

&#x20;       return webView

&#x20;   }



&#x20;   func updateUIView(\_ uiView: WKWebView, context: Context) {}



&#x20;   func makeCoordinator() -> Coordinator {

&#x20;       Coordinator(onResult: onResult)

&#x20;   }



&#x20;   class Coordinator: NSObject, WKNavigationDelegate {

&#x20;       let onResult: (WebViewResult) -> Void



&#x20;       init(onResult: @escaping (WebViewResult) -> Void) {

&#x20;           self.onResult = onResult

&#x20;       }



&#x20;       func webView(\_ webView: WKWebView, didFinish navigation: WKNavigation!) {

&#x20;           // Check if URL matches callback URL to detect completion

&#x20;           if let url = webView.url, url.absoluteString.contains("sdk.moyasar.com/return") {

&#x20;               // Parse the result from URL parameters

&#x20;               // Call onResult with the appropriate WebViewResult

&#x20;           }

&#x20;       }

&#x20;   }

}

```



\---



\## Step 6: Handle the Web View Result



```swift

func handleWebViewResult(\_ result: WebViewResult) {

&#x20;   switch result {

&#x20;   case .completed(let info):

&#x20;       // Update your payment object with the result

&#x20;       currentPayment?.status = ApiPaymentStatus(rawValue: info.status)



&#x20;       if currentPayment?.status == .paid {

&#x20;           print("Payment successful: \\(currentPayment!.id)")

&#x20;       } else if case let .creditCard(source) = currentPayment?.source {

&#x20;           print("Payment failed: \\(source.message ?? "Unknown")")

&#x20;       }

&#x20;   case .failed(let error):

&#x20;       print("3DS authentication failed: \\(error.localizedDescription)")

&#x20;   }

}

```



\---



\## Complete Example



See the full implementation in the demo projects:



\- \[SwiftUI Custom View Example](https://github.com/moyasar/moyasar-ios-sdk/tree/master/SwiftUiDemo/SwiftUiDemo/Custom%20View)

\- \[UIKit Custom View Example](https://github.com/moyasar/moyasar-ios-sdk/tree/master/UIKitDemo/UIKitDemo)



\---



\## Next Steps



\- \[Testing Guide](./testing.md) — Test with sandbox cards

\- \[Payment Status Reference](../../api/payments/payment-status-reference.md) — Understand payment statuses



\---



\## Customizing STC Pay



\# Custom STC Pay UI



Build your own STC Pay form while using the SDK's `STCPayViewModel` for payment processing.



\---



\## Overview



The `STCPayViewModel` exposes all the logic you need for STC Pay payments. Your custom view only needs to:



1\. Display the appropriate step (mobile number or OTP)

2\. Call the view model's methods

3\. Listen to published state changes



\---



\## Step 1: Create a Payment Request



```swift



func createSTCPaymentRequest() -> PaymentRequest {

&#x20;   do {

&#x20;       return try PaymentRequest(

&#x20;           apiKey: "pk\_test\_YOUR\_API\_KEY",

&#x20;           amount: 1000,

&#x20;           currency: "SAR",

&#x20;           description: "Order #12345",

&#x20;           metadata: \[

&#x20;               "order\_id": .stringValue("ios\_order\_3214124")

&#x20;           ]

&#x20;       )

&#x20;   } catch {

&#x20;       fatalError("Invalid API key: \\(error)")

&#x20;   }

}

```



\---



\## Step 2: Create Your Custom View



Initialize your view with a `PaymentRequest` and a result callback:



```swift



struct MyCustomSTCPayView: View {

&#x20;   @ObservedObject var viewModel: STCPayViewModel



&#x20;   init(paymentRequest: PaymentRequest, callback: @escaping STCResultCallback) {

&#x20;       self.\_viewModel = ObservedObject(

&#x20;           wrappedValue: STCPayViewModel(

&#x20;               paymentRequest: paymentRequest,

&#x20;               resultCallback: callback

&#x20;           )

&#x20;       )

&#x20;   }



&#x20;   var body: some View {

&#x20;       VStack(spacing: 16) {

&#x20;           switch viewModel.screenStep {

&#x20;           case .mobileNumber:

&#x20;               phoneStep

&#x20;           case .otp:

&#x20;               otpStep

&#x20;           }

&#x20;       }

&#x20;       .padding()

&#x20;   }

}

```



\---



\## Step 3: Build the Mobile Number Step



```swift

private var phoneStep: some View {

&#x20;   VStack(alignment: .leading, spacing: 12) {

&#x20;       Text("Mobile Number")

&#x20;           .font(.headline)



&#x20;       TextField("05XXXXXXXX", text: $viewModel.mobileNumber)

&#x20;           .keyboardType(.phonePad)

&#x20;           .textFieldStyle(.roundedBorder)



&#x20;       if !viewModel.isValidPhoneNumber \&\& viewModel.showErrorHintView.value {

&#x20;           Text("Invalid phone number")

&#x20;               .foregroundColor(.red)

&#x20;               .font(.caption)

&#x20;       }



&#x20;       Button(action: {

&#x20;           Task {

&#x20;               await viewModel.initiatePayment()

&#x20;           }

&#x20;       }) {

&#x20;           if viewModel.isLoading {

&#x20;               ProgressView()

&#x20;           } else {

&#x20;               Text("Pay")

&#x20;                   .frame(maxWidth: .infinity)

&#x20;           }

&#x20;       }

&#x20;       .disabled(!viewModel.isValidPhoneNumber)

&#x20;       .buttonStyle(.borderedProminent)

&#x20;   }

}

```



\---



\## Step 4: Build the OTP Step



```swift

private var otpStep: some View {

&#x20;   VStack(alignment: .leading, spacing: 12) {

&#x20;       Text("Enter OTP")

&#x20;           .font(.headline)



&#x20;       TextField("XXXXXX", text: $viewModel.otp)

&#x20;           .keyboardType(.numberPad)

&#x20;           .textFieldStyle(.roundedBorder)



&#x20;       if !viewModel.isValidOtp \&\& viewModel.showErrorHintView.value {

&#x20;           Text("Invalid OTP")

&#x20;               .foregroundColor(.red)

&#x20;               .font(.caption)

&#x20;       }



&#x20;       Button(action: {

&#x20;           Task {

&#x20;               await viewModel.submitOtp()

&#x20;           }

&#x20;       }) {

&#x20;           if viewModel.isLoading {

&#x20;               ProgressView()

&#x20;           } else {

&#x20;               Text("Confirm")

&#x20;                   .frame(maxWidth: .infinity)

&#x20;           }

&#x20;       }

&#x20;       .disabled(!viewModel.isValidOtp)

&#x20;       .buttonStyle(.borderedProminent)

&#x20;   }

}

```



\---



\## STCPayViewModel Properties



\### Published Properties



| Property             | Type    | Description                                   |

| -------------------- | ------- | --------------------------------------------- |

| `mobileNumber`       | String  | User's phone number (bind to your text field) |

| `otp`                | String  | User's OTP code (bind to your text field)     |

| `screenStep`         | STCStep | Current step: `.mobileNumber` or `.otp`       |

| `isLoading`          | Bool    | True while a network request is in progress   |

| `isValidPhoneNumber` | Bool    | True if phone number passes validation        |

| `isValidOtp`         | Bool    | True if OTP passes validation                 |

| `showErrorHintView`  | Bool    | Whether to show error hints                   |



\### Methods



| Method              | Description                                          |

| ------------------- | ---------------------------------------------------- |

| `initiatePayment()` | Submit the mobile number to initiate STC Pay payment |

| `submitOtp()`       | Submit the OTP to complete the payment               |



\---



\## Step 5: Handle the Payment Result



```swift

func handleSTCResult(\_ result: Result<ApiPayment, MoyasarError>) {

&#x20;   switch result {

&#x20;   case .success(let payment):

&#x20;       switch payment.status {

&#x20;       case .paid:

&#x20;           print("STC Pay successful: \\(payment.id)")

&#x20;       case .failed:

&#x20;           print("STC Pay failed")

&#x20;       default:

&#x20;           print("STC Pay status: \\(payment.status)")

&#x20;       }

&#x20;   case .failure(let error):

&#x20;       print("STC Pay error: \\(error)")

&#x20;   }

}

```



\---



\## Complete Examples



See the full implementations in the demo projects:



\- \[SwiftUI Custom STC Pay Example](https://github.com/moyasar/moyasar-ios-sdk/blob/master/SwiftUiDemo/SwiftUiDemo/Custom%20View/CustomSTCPayView.swift)

\- \[UIKit Custom STC Pay Example](https://github.com/moyasar/moyasar-ios-sdk/blob/master/UIKitDemo/UIKitDemo/CustomSTCPayView.swift)



\---



\## Next Steps



\- \[Testing Guide](./testing.md) — Test with sandbox OTP codes

\- \[Payment Status Reference](../../api/payments/payment-status-reference.md) — Understand payment statuses



\---



\## Installation(Ios)



Install the Moyasar iOS SDK using \*\*CocoaPods\*\* or \*\*Swift Package Manager (SPM)\*\*.



\## Requirements



\- iOS 13.0+

\- Xcode 16+

\- Swift 5.7+



\---



\## Option 1: CocoaPods



\### Step 1: Install CocoaPods (if not already installed)



&#x20;   ```shell brew install cocoapods ```

&#x20;   ```shell gem install cocoapods ```



\### Step 2: Initialize CocoaPods in your project



```shell

pod init

```



\### Step 3: Add the Moyasar SDK to your `Podfile`



```ruby

use\_frameworks!



pod 'MoyasarSdk', git: 'https://github.com/moyasar/moyasar-ios-pod.git'

```



\### Step 4: Install the pod



```shell

pod install

```



\---



\## Option 2: Swift Package Manager (SPM)



\### Step 1: Add the package



In Xcode, navigate to \*\*File > Add Packages...\*\* and enter the repository URL:



```

https://github.com/moyasar/moyasar-ios-sdk

```



\### Step 2: Add the dependency to your target



Select the \*\*MoyasarSdk\*\* package and add it to your app target.



\---



\## Verify Installation



Import the SDK in your Swift file:



```swift



```



\---



\## Next Steps



\- \[Basic Integration](./basic-integration.mdx) — Accept your first payment

\- \[Apple Pay](./apple-pay-payments-integration.mdx) — Add wallet payments

\- \[STC Pay](./stc-pay-integration.md) — Add STC Pay support



\---



\## STC Pay Integration(Ios)



Accept payments via STC Pay using the SDK's built-in `STCPayView`.



\---



\## Step 1: Create a Payment Request



Create a `PaymentRequest` configured for STC Pay:



```swift



func createSTCPaymentRequest() -> PaymentRequest {

&#x20;   do {

&#x20;       return try PaymentRequest(

&#x20;           apiKey: "pk\_test\_YOUR\_API\_KEY",

&#x20;           amount: 1000,           // 10.00 SAR (amount in smallest currency unit)

&#x20;           currency: "SAR",

&#x20;           description: "Order #12345",

&#x20;           metadata: \[

&#x20;               "order\_id": .stringValue("ios\_order\_3214124"),

&#x20;               "user\_id": .integerValue(12345)

&#x20;           ],

&#x20;           manual: false,

&#x20;           saveCard: false

&#x20;       )

&#x20;   } catch {

&#x20;       fatalError("Invalid API key: \\(error)")

&#x20;   }

}

```



\---



\## Step 2: Add the STC Pay View



```swift



struct STCPayScreen: View {

&#x20;   var body: some View {

&#x20;       STCPayView(

&#x20;           paymentRequest: createSTCPaymentRequest()

&#x20;       ) { result in

&#x20;           handleSTCResult(result)

&#x20;       }

&#x20;   }



&#x20;   func handleSTCResult(\_ result: Result<ApiPayment, MoyasarError>) {

&#x20;       switch result {

&#x20;       case .success(let payment):

&#x20;           handleSTCPayment(payment)

&#x20;       case .failure(let error):

&#x20;           handleSTCError(error)

&#x20;       }

&#x20;   }

}

```



```swift



class STCPayViewController: UIViewController {



&#x20;   override func viewDidLoad() {

&#x20;       super.viewDidLoad()

&#x20;       setupSTCPayView()

&#x20;   }



&#x20;   func setupSTCPayView() {

&#x20;       let stcPayView = STCPayView(

&#x20;           paymentRequest: createSTCPaymentRequest()

&#x20;       ) { result in

&#x20;           self.handleSTCResult(result)

&#x20;       }



&#x20;       let hostingController = UIHostingController(rootView: stcPayView)

&#x20;       hostingController.view.translatesAutoresizingMaskIntoConstraints = false



&#x20;       addChild(hostingController)

&#x20;       view.addSubview(hostingController.view)

&#x20;       hostingController.didMove(toParent: self)



&#x20;       NSLayoutConstraint.activate(\[

&#x20;           hostingController.view.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),

&#x20;           hostingController.view.leadingAnchor.constraint(equalTo: view.leadingAnchor),

&#x20;           hostingController.view.trailingAnchor.constraint(equalTo: view.trailingAnchor),

&#x20;           hostingController.view.bottomAnchor.constraint(equalTo: view.bottomAnchor)

&#x20;       ])

&#x20;   }



&#x20;   func handleSTCResult(\_ result: Result<ApiPayment, MoyasarError>) {

&#x20;       switch result {

&#x20;       case .success(let payment):

&#x20;           handleSTCPayment(payment)

&#x20;       case .failure(let error):

&#x20;           handleSTCError(error)

&#x20;       }

&#x20;   }

}

```





\---



\## Step 3: Handle the Payment Result



```swift

func handleSTCPayment(\_ payment: ApiPayment) {

&#x20;   switch payment.status {

&#x20;   case .paid:

&#x20;       print("STC Pay successful: \\(payment.id)")

&#x20;       // Navigate to success screen

&#x20;   case .failed:

&#x20;       print("STC Pay failed")

&#x20;       // Show error to user

&#x20;   default:

&#x20;       print("STC Pay status: \\(payment.status)")

&#x20;   }

}



func handleSTCError(\_ error: MoyasarError) {

&#x20;   switch error {

&#x20;   case .apiError(let apiError):

&#x20;       print("API error: \\(apiError.message ?? "Unknown")")

&#x20;   case .networkError:

&#x20;       print("Network connection failed")

&#x20;   default:

&#x20;       print("STC Pay error: \\(error)")

&#x20;   }

}

```



\---



\## STC Pay Flow



The STC Pay payment flow consists of two steps:



1\. \*\*Mobile Number Entry\*\* — User enters their STC Pay registered phone number

2\. \*\*OTP Verification\*\* — User enters the OTP received via SMS



The `STCPayView` handles this flow automatically. For custom UI implementation, see \[Customizing STC Pay](./custom-stc-pay.md).



\---



\## Next Steps



\- \[Customizing STC Pay](./custom-stc-pay.md) — Build your own STC Pay UI

\- \[Testing Guide](./testing.md) — Test with sandbox OTP codes

\- \[Payment Status Reference](../../api/payments/payment-status-reference.md) — Understand payment statuses



\---



\## Testing(Ios)



Test your integration using Moyasar's sandbox environment. No real money is charged.



\---



\## Test API Key



Use your test API key (starts with `pk\_test\_`) for sandbox testing:



```swift

apiKey: "pk\_test\_YOUR\_TEST\_KEY"

```



\[Get your API keys](../../guides/dashboard/get-your-api-keys.md)



\---



\## Credit Card Testing



Use the \[Moyasar test cards](../../guides/card-payments/test-cards.md) for sandbox credit card payments.



\### Common Test Cards



| Card Number           | Expected Result             |

| --------------------- | --------------------------- |

| `4111 1111 1111 1111` | Success                     |

| `4000 0000 0000 0002` | Requires 3DS authentication |

| `5555 5555 5555 4444` | Success (Mastercard)        |



\### Test Card Details



When using test cards, you can use any:



\- \*\*Expiry date\*\* in the future

\- \*\*CVV\*\* (3 digits)

\- \*\*Cardholder name\*\*



\---



\## Apple Pay Testing



:::warning

Apple Pay testing \*\*requires a physical device\*\*. The simulator does not support Apple Pay.

:::



\### Setup for Testing



1\. Use a \*\*test API key\*\* (`pk\_test\_`)

2\. Add your \*\*actual card\*\* to the device's Wallet app

3\. No real charges will be processed in the test environment



\### Why Apple Pay Requires a Physical Device



| Limitation                   | Description                                                        |

| ---------------------------- | ------------------------------------------------------------------ |

| \*\*Secure Element\*\*           | Apple Pay uses a hardware component not available in the simulator |

| \*\*Card Provisioning\*\*        | Real cards must be added to Wallet, which the simulator cannot do  |

| \*\*Biometric Authentication\*\* | Face ID / Touch ID require physical hardware                       |

| \*\*NFC\*\*                      | Contactless payment simulation is not supported in the simulator   |



See \[Apple Pay Testing Guide](../../guides/apple-pay/testing.md) for detailed testing steps.



\---



\## STC Pay Testing



Use the sandbox OTP codes to test different STC Pay scenarios:



| OTP       | Result                     |

| --------- | -------------------------- |

| `123456`  | Success                    |

| `000000`  | Success                    |

| `111111`  | Insufficient Funds         |

| `222222`  | Daily Limit Exceeded       |

| `333333`  | Transaction Limit Exceeded |

| `444444`  | Timeout                    |

| Any other | Invalid OTP                |



\---



\## Next Steps



\- \[Basic Integration](./basic-integration.mdx) — Accept your first payment

\- \[Apple Pay Integration](./apple-pay-payments-integration.mdx) — Add wallet payments

\- \[STC Pay Integration](./stc-pay-integration.md) — Add STC Pay support



\---



\## Basic Integration(React-native)



We will walk you through the basic integration of Moyasar's React Native SDK to accept payments through \*\*Apple Pay\*\*, \*\*Credit Card\*\*, \*\*Stc Pay\*\* or \*\*Samsung Pay\*\* in your React Native app.



\## Configuring a Payment



We need to prepare a `PaymentConfig` object:



```typescript



&#x20; ApplePay,

&#x20; ApplePayConfig,

&#x20; CreditCard,

&#x20; CreditCardConfig,

&#x20; GeneralError,

&#x20; NetworkEndpointError,

&#x20; NetworkError,

&#x20; PaymentConfig,

&#x20; PaymentResponse,

&#x20; PaymentStatus,

&#x20; StcPay,

&#x20; SamsungPay,

&#x20; SamsungPayConfig,

&#x20; TokenResponse,

&#x20; PaymentResult,

&#x20; UnexpectedError,

&#x20; PaymentSplit,

} from 'react-native-moyasar-sdk';



const paymentConfig = new PaymentConfig({

&#x20; givenId: 'PAYMENT\_UNIQUE\_ID', // Optional. A UUID for the payment provided by you to support Idempotency, UUID v4 is recommended

&#x20; publishableApiKey: 'YOUR\_PUBLISHABLE\_API\_KEY', // Your Moyasar public API key

&#x20; // Amount in the smallest currency unit.

&#x20; // For example:

&#x20; // 10 SAR = 10 \* 100 Halalas which will be 1000 in the amount field

&#x20; // 10 KWD = 10 \* 1000 Fils which will be 10000 in the amount field

&#x20; // 10 JPY = 10 JPY (Japanese Yen does not have fractions) which will be 10 in the amount field

&#x20; baseUrl: 'MOYASAR\_BASE\_URL', // Optional. When you need to use a different Moyasar environment (e.g. Staging)

&#x20; amount: 20000, // 20000 Halalas = 200.00 SAR

&#x20; currency: 'SAR', // Optional (default: SAR)

&#x20; merchantCountryCode: 'SA', // Optional. Specify your merchant's principle place of business for Apple Pay and Samsung Pay (default: SA)

&#x20; description: 'order #1324',

&#x20; metadata: { size: '250 g' }, // Optional

&#x20; supportedNetworks: \['mada', 'visa', 'mastercard', 'amex', 'unionpay'], // Optional

&#x20; creditCard: new CreditCardConfig({ saveCard: false, manual: false }), // Optional

&#x20; applePay: new ApplePayConfig({

&#x20;   // Required for Apple Pay payments

&#x20;   merchantId: 'YOUR\_MERCHANT\_ID',

&#x20;   label: 'YOUR\_STORE\_NAME',

&#x20;   manual: false, // Optional (default: false)

&#x20;   saveCard: false, // Optional. For card tokenization (default: false)

&#x20; }),

&#x20; createSaveOnlyToken: false, // Optional. For save only token flow

&#x20; samsungPay: new SamsungPayConfig({

&#x20;   // Required for Samsung Pay payments

&#x20;   serviceId: 'YOUR\_SERVICE\_ID', // Your Samsung Pay service ID in the Samsung Pay Merchant dashboard

&#x20;   merchantName: 'YOUR\_STORE\_NAME',

&#x20;   orderNumber: 'TRANSACTION\_ORDER\_NUMBER', // Optional (default: random UUID)

&#x20;   manual: false, // Optional (default: false)

&#x20;   saveCard: false, // Optional. For card tokenization (default: false)

&#x20; }),

&#x20; applyCoupon: true, // Control the coupon application (based on the BIN). This key is required only if you don't want to apply the coupon. Defaults to true

&#x20; splits: \[

&#x20;   // Optional array of `PaymentSplit` object used to distribute the charged amount (in the smallest currency unit) among multiple recipients or to collect a platform fee

&#x20;   new PaymentSplit({

&#x20;     recipientId: 'RECIPIENT\_ID', // Required

&#x20;     amount: 10000, // Required

&#x20;     reference: 'REFERENCE\_STRING', // Optional

&#x20;     description: 'Platform processing fee', // Optional

&#x20;     feeSource: true, // Optional. To mark the split as a fee/commission taken by the platform

&#x20;     refundable: true, // Optional. To control whether a split amount is refundable (`true`/`false`). Leave it to use the backend's default

&#x20;   }),

&#x20;   new PaymentSplit({

&#x20;     recipientId: 'RECIPIENT\_ID',

&#x20;     amount: 10000,

&#x20;   }),

&#x20; ],

});

```



:::info



\- The `orderNumber` for Samsung Pay is needed for refunds, chargebacks, and Visa card payments. If you do not provide it, a random UUID will be generated. It will appear in the response's `metadata` in a `samsungpay\_order\_id` field upon a successful payment (e.g. paymentResult.metadata.samsungpay\_order\_id).

\- When `saveCard` (tokenization) is enabled, the response includes a `token` field in the `source` object (e.g., paymentResult.source.token).

\- Use the optional parameter `givenId` when you need to apply Idempotency \*\*Retry Payment Creation\*\* if you encounter any of the following:

&#x20; - A 5xx server error response.

&#x20; - A network error.

&#x20; - A timeout error (open, read, or write).



\---



\- ⚠️ Note: If you ever send the same `givenId` value for different payments, you will receive a 400 response with the error message `Payment is already created`.

\- Read more about \[Idempotency](../../api/idempotency.md) to understand the `givenId` parameter and avoid duplicate payments.



:::



\## Configuring Components



You can now configure the Credit Card, Apple Pay, Samsung Pay and Stc Pay components in your view as shown in the following example:



```typescript

function onPaymentResult(paymentResult: PaymentResult) {

&#x20; // ...

}



function PaymentView() {

&#x20; return (

&#x20;   <ScrollView>

&#x20;     <CreditCard

&#x20;       paymentConfig={paymentConfig}

&#x20;       onPaymentResult={onPaymentResult}

&#x20;       style={{ textInputs: { borderWidth: 1.25 } }}

&#x20;     />

&#x20;     <SamsungPay

&#x20;       paymentConfig={paymentConfig}

&#x20;       onPaymentResult={onPaymentResult}

&#x20;       style={{ buttonType: SamsungPayButtonType.payWithSamsungPay }}

&#x20;     />

&#x20;     <ApplePay

&#x20;       paymentConfig={paymentConfig}

&#x20;       onPaymentResult={onPaymentResult}

&#x20;       style={{ buttonType: 'buy' }}

&#x20;     />

&#x20;     <StcPay

&#x20;         paymentConfig={paymentConfig}

&#x20;         onPaymentResult={onPaymentResult}

&#x20;         style={{ textInputs: { borderWidth: 1.25 } }}

&#x20;     />

&#x20;   </ScrollView>

&#x20; );

}

```



:::info



\- You can customize the Credit Card, Apple Pay and Stc Pay components by utlizing the `style` parameter. \[Learn more](customize-ui)

\- If you want to support Samsung Pay, make sure you have \[configured it](installation#samsung-pay-configuration).

&#x20; :::



\## Handling Payment Result



Now, we can handle Credit Card, Apple Pay, Samsung Pay and Stc Pay payments result as follows:



```typescript

function onPaymentResult(paymentResult: PaymentResult) {

&#x20; if (paymentResult instanceof PaymentResponse) {

&#x20;   switch (paymentResult.status) {

&#x20;     case PaymentStatus.paid:

&#x20;       // Handle success

&#x20;       break;

&#x20;     case PaymentStatus.failed:

&#x20;       // Handle failure

&#x20;       break;

&#x20;     // Handle other statuses if needed

&#x20;   }

&#x20; } else if (paymentResult instanceof TokenResponse) {

&#x20;   // Not needed if not utilizing 'createSaveOnlyToken' flow

&#x20;   // Handle token response

&#x20; } else {

&#x20;   // Handle error



&#x20;   if (paymentResult instanceof NetworkEndpointError) {

&#x20;   } else if (paymentResult instanceof NetworkError) {

&#x20;   } else if (paymentResult instanceof GeneralError) {

&#x20;   } else if (paymentResult instanceof UnexpectedError) {

&#x20;   }

&#x20; }

}

```



:::info



\- Make sure to dismiss Moyasar’s components after getting the result.

\- You can find payment statuses here: \[Payment Status Reference](../../api/payments/payment-status-reference.md)

&#x20; :::



\### Migration guide



Visit \[changelog](changelog) page for migration guide from previous versions.



\---



\## Build Your Own UI



We provide the flexibility to build your own UI for accepting payments in your React Native app.



:::important

Make sure you have visited both \[Installation \& Configuration](installation) and \[Basic Integration](basic-integration) documents before proceeding with building your own UI.

:::



:::info



\- You can checkout payment and errors handling here: \[Payment Handling](./basic-integration.md#handling-payment-result)

\- You can checkout Moyasar's APIs for all kinds of below payments \[here](/category/payments-api) and \[here](/category/other-apis).

\- Learn more about \[Idempotency](../../api/idempotency.md) to avoid duplicate payments.

&#x20; :::



\## Build Your Own Credit Card UI



We need to prepare the `CreditCardRequestSource` and `PaymentRequest` objects as follows:



```typescript



&#x20; createPayment,

&#x20; CreditCardRequestSource,

&#x20; PaymentRequest,

&#x20; PaymentResponse,

&#x20; CreditCardResponseSource,

&#x20; PaymentStatus,

} from 'react-native-moyasar-sdk';



const ccSource = new CreditCardRequestSource({

&#x20; name: 'John Doe',

&#x20; number: '4111111111111111',

&#x20; cvc: '123',

&#x20; month: '12',

&#x20; year: '28',

&#x20; tokenizeCard: false, // Set to true if you want to save (tokenize) the card after a successful payment.

&#x20; manualPayment: false,

});



const ccPaymentRequest = new PaymentRequest({

&#x20; givenId: 'UUID\_V4', // Optional. A UUID for the payment provided by you to support Idempotency, UUID v4 is recommended. It is going be the ID of the created payment.

&#x20; baseUrl: 'MOYASAR\_BASE\_URL', // Optional. When you need to use a different Moyasar environment (e.g. Staging).

&#x20; amount: 1000,

&#x20; currency: 'SAR',

&#x20; description: 'Test payment',

&#x20; metadata: { size: '250 g' },

&#x20; source: ccSource,

&#x20; callbackUrl: 'https://example.com/callback', // Replace with the URL to be redirected to after a 3D secure transaction.

&#x20; applyCoupon: true, // Control the coupon application (based on the BIN). This key is required only if you don't want to apply the coupon. Defaults to true.

&#x20; splits: \[], // Optional array of `PaymentSplit` object used to distribute the charged amount (in the smallest currency unit) among multiple recipients or to collect a platform fee.

});

```



Next, call the `createPayment` function with the `ccPaymentRequest` object and your public API key, then handle the response:



```typescript

const paymentResponse = await createPayment(ccPaymentRequest, 'YOUR\_PUBLISHABLE\_API\_KEY');



if (paymentResponse instanceof PaymentResponse) {

&#x20; if (paymentResponse.status != PaymentStatus.initiated) {

&#x20;   // Handle cases where payment status could be paid, failed, authorized, etc...

&#x20;   return;

&#x20; }



&#x20; // Start the 3D secure webview process

&#x20; startCcPaymentAuthProcess(paymentResponse);

} else {

&#x20; // Handle MoyasarError cases

}



async function startCcPaymentAuthProcess(paymentResponse: PaymentResponse) {

&#x20; if (paymentResponse.source instanceof CreditCardResponseSource) {

&#x20;   // Show the 3D secure webview using the URL in `paymentResponse.source.transactionUrl`

&#x20; } else {

&#x20;   // Handle unexpected Credit Card payment error

&#x20; }

}

```



After showing the 3D secure webview, listen for a redirection to your provided callback URL above and extract the following values:



```typescript

if (url.host === callbackUrlHost) {

&#x20; const id = url.searchParams.get('id') ?? '';

&#x20; const status = url.searchParams.get('status') ?? '';

&#x20; const message = url.searchParams.get('message') ?? '';



&#x20; // Handle the new payment status where it could be paid, failed, authorized, etc...

}

```



:::info



\- You can utilize our `WebviewPaymentAuth` component for handling the 3D Secure webview.

\- Refer to \[this document](../../guides/card-payments/basic-integration.mdx#step-4-verify-payment) to verify the payment after the 3D secure flow.

&#x20; :::



\## Build Your Own Apple Pay Button



We need to prepare the `ApplePayRequestSource` and `PaymentRequest` objects as follows:



```typescript



&#x20; ApplePayRequestSource,

&#x20; createPayment,

&#x20; PaymentRequest,

&#x20; PaymentResponse,

} from 'react-native-moyasar-sdk';



const applePaySource = new ApplePayRequestSource({

&#x20; applePayToken: 'APPLE\_PAY\_PAYMENT\_TOKEN', // Replace with actual Apple Pay payment token from Apple Pay APIs.

&#x20; manualPayment: false,

&#x20; saveCard: false, // Set to true if you want to save (tokenize) the card after a successful payment.

});



const applePayPaymentRequest = new PaymentRequest({

&#x20; givenId: 'UUID\_V4', // Optional. A UUID for the payment provided by you to support Idempotency, UUID v4 is recommended. It is going be the ID of the created payment.

&#x20; baseUrl: 'MOYASAR\_BASE\_URL', // Optional. When you need to use a different Moyasar environment (e.g. Staging).

&#x20; amount: 20000,

&#x20; currency: 'SAR',

&#x20; description: 'Test payment',

&#x20; metadata: { size: '250 g' },

&#x20; source: applePaySource,

&#x20; applyCoupon: true, // Control the coupon application (based on the BIN). This key is required only if you don't want to apply the coupon. Defaults to true.

&#x20; splits: \[], // Optional array of `PaymentSplit` object used to distribute the charged amount (in the smallest currency unit) among multiple recipients or to collect a platform fee.

});

```



Next, call the `createPayment` function with the `applePayPaymentRequest` object and your public API key, then handle the response:



```typescript

const paymentResponse = await createPayment(applePayPaymentRequest, 'YOUR\_PUBLISHABLE\_API\_KEY');

```



:::info



\- Checkout how to extract the Apple Pay payment token from the Apple Pay APIs \[here](../../guides/apple-pay/apple-pay-ios.md#payment-authorization).

&#x20; :::



\## Build Your Own Samsung Pay Button



We need to prepare the `SamsungPayRequestSource` and `PaymentRequest` objects as follows:



```typescript



&#x20; createPayment,

&#x20; SamsungPayRequestSource,

&#x20; PaymentRequest,

&#x20; PaymentResponse,

} from 'react-native-moyasar-sdk';



const samsungPaySource = new SamsungPayRequestSource({

&#x20; samsungPayToken: 'SAMSUNG\_PAY\_PAYMENT\_TOKEN', // Replace with actual Samsung Pay payment token from Samsung Pay APIs.

&#x20; manualPayment: false,

&#x20; saveCard: false, // Set to true if you want to save (tokenize) the card after a successful payment.

});



const samsungPayPaymentRequest = new PaymentRequest({

&#x20; givenId: 'UUID\_V4', // Optional. A UUID for the payment provided by you to support Idempotency, UUID v4 is recommended. It is going be the ID of the created payment.

&#x20; baseUrl: 'MOYASAR\_BASE\_URL', // Optional. When you need to use a different Moyasar environment (e.g. Staging).

&#x20; amount: 20000,

&#x20; currency: 'SAR',

&#x20; description: 'Test payment',

&#x20; metadata: { size: '250 g' },

&#x20; source: samsungPaySource,

&#x20; applyCoupon: true, // Control the coupon application (based on the BIN). This key is required only if you don't want to apply the coupon. Defaults to true.

&#x20; splits: \[], // Optional array of `PaymentSplit` object used to distribute the charged amount (in the smallest currency unit) among multiple recipients or to collect a platform fee.

});

```



Next, call the `createPayment` function with the `samsungPayPaymentRequest` object and your public API key, then handle the response:



```typescript

const paymentResponse = await createPayment(samsungPayPaymentRequest, 'YOUR\_PUBLISHABLE\_API\_KEY');

```



\## Build Your Own Stc Pay UI



We need to prepare the `StcPayRequestSource` and `PaymentRequest` objects as follows:



```typescript



&#x20; createPayment,

&#x20; StcPayRequestSource,

&#x20; PaymentRequest,

&#x20; PaymentResponse,

&#x20; StcPayResponseSource,

&#x20; PaymentStatus,

&#x20; sendOtp,

} from 'react-native-moyasar-sdk';



const stcPaySource = new StcPayRequestSource({

&#x20; mobile: '0512345678',

});



const stcPayPaymentRequest = new PaymentRequest({

&#x20; givenId: 'UUID\_V4', // Optional. A UUID for the payment provided by you to support Idempotency, UUID v4 is recommended. It is going be the ID of the created payment.

&#x20; baseUrl: 'MOYASAR\_BASE\_URL', // Optional. When you need to use a different Moyasar environment (e.g. Staging).

&#x20; amount: 1000,

&#x20; currency: 'SAR',

&#x20; description: 'Test payment',

&#x20; metadata: { size: '250 g' },

&#x20; source: stcPaySource,

&#x20; applyCoupon: true, // Control the coupon application (based on the BIN). This key is required only if you don't want to apply the coupon. Defaults to true.

&#x20; splits: \[], // Optional array of `PaymentSplit` object used to distribute the charged amount (in the smallest currency unit) among multiple recipients or to collect a platform fee.

});

```



Next, call the `createPayment` function with the `stcPayPaymentRequest` object and your public API key, then handle the response:



```typescript

const paymentResponse = await createPayment(stcPayPaymentRequest, 'YOUR\_PUBLISHABLE\_API\_KEY');



if (paymentResponse instanceof PaymentResponse) {

&#x20; if (paymentResponse.status != PaymentStatus.initiated) {

&#x20;   // Handle cases where payment status could be paid, failed, authorized, etc...

&#x20;   return;

&#x20; }



&#x20; if (!(paymentResponse.source instanceof StcPayResponseSource)) {

&#x20;   // Handle unexpected Stc Pay payment error

&#x20;   return;

&#x20; }



&#x20; // After the user enters the OTP, send it to Moyasar using the `sendOtp` function

&#x20; const paymentResponse = await sendOtp('123456', paymentResponse.source.transactionUrl);



&#x20; // Handle the result

&#x20; if (paymentResponse instanceof PaymentResponse) {

&#x20;   // Handle cases where payment status could be paid, failed, etc...

&#x20; } else {

&#x20;   // Handle MoyasarError cases

&#x20; }

} else {

&#x20; // Handle MoyasarError cases

}

```



\## Build Your Own Credit Card Token UI



We need to prepare the `TokenRequest` object as follows:



```typescript



const tokenRequest = new TokenRequest({

&#x20; name: 'John Doe',

&#x20; number: '4111111111111111',

&#x20; cvc: '123',

&#x20; month: '12',

&#x20; year: '28',

&#x20; baseUrl: 'MOYASAR\_BASE\_URL', // Optional. When you need to use a different Moyasar environment (e.g. Staging).

&#x20; callbackUrl: 'https://example.com/callback', // Replace with the URL to be redirected to after a 3D secure transaction.

&#x20; metadata: { size: '250 g' }, // Optional. Adds searchable key/value pairs.

});

```



Next, call the `createToken` function with the `tokenRequest` object and your public API key, then handle the response:



```typescript

const tokenResponse = await createToken(tokenRequest, 'YOUR\_PUBLISHABLE\_API\_KEY');

```



\---



\## Changelog(React-native)



A log or record of all notable changes made.



\- \[Samsung Pay] Support an availability check API for Samsung Pay (Check whether Samsung Pay is available/ready on a device). Simply import and use `isSamsungPayAvailable` function.



\- \[General] Support UnionPay network.



\### Required:



\- Update native code for iOS by running the following command in the `ios/` directory:



```sh

pod install

```



\- \[Samsung Pay] Support Samsung Pay button style customization (`buttonType` field).



\- \[Samsung Pay] Support Samsung Pay tokenization (`saveCard` field).

\- \[General] Enhancements and fixes.



\- \[General] Support payment splitting between recipients.

\- \[General] Support configuring Moyasar's base url (`baseUrl` parameter). When you need to use a different Moyasar environment (e.g. Staging).



\- \[General] Update dependencies to patch security vulnerabilities.



\### Required:



\- Update native code for iOS by running the following command in the `ios/` directory:



```sh

pod install

```



\- \[General] Moyasar new design.

\- \[General Feature] Support controlling coupons applicability.

\- \[Fix Android UI] Fix Android text input formatting in Arabic language.



If you encounter any issues, make sure to fully clean your project and rebuild it.



\### Required:



\- Update native code for iOS by running the following command in the `ios/` directory:



```sh

pod install

```



\- \[Samsung Pay Style] Support custom styling of the \[Samsung Pay button component](customize-ui#customize-the-samsung-pay-button).

\- \[Apple Pay Style Fix] Fix height and width styles to receive `DimensionValue` type.

\- \[General] Enhancements.



If you encounter any issues, make sure to fully clean your project and rebuild it.



\### Needs attention:



If you have used the `style` property for the Apple Pay component and supplied either the `height` or `width` properties, you may need to update them to the new `DimensionValue` type instead of the old type.



\- \[General] Support older React Native versions.

\- \[General] Enhancements.



If you encounter any issues, make sure to fully clean your project and rebuild it.



\### Needs attention:



\- Make sure you have one of the following Node.js versions installed:



&#x20; - v20.19 or higher

&#x20; - v22.12 or higher

&#x20; - v23.4 or higher



\- If you are using \[Jest](https://jestjs.io) and encountering issues, update your Jest configuration (likely found in your package.json or any jest.config.\\\* file) with the following:



```js

module.exports = {

&#x20; // ... The rest of your configuration

&#x20; transformIgnorePatterns: \['node\_modules/(?!((@)?react-native|react-native-moyasar-sdk)/)'],

};

```



:::info



\- If you previously had the `transformIgnorePatterns` field make sure to not override it with the above, instead add the `react-native-moyasar-sdk` part to it.

&#x20; :::



\- \[Apple Pay] Support Apple Pay tokenization (`saveCard` field).



\- \[Samsung Pay] Support Samsung Pay feature.

\- \[General] Support customizing merchant's country code.

\- \[General] Support `givenId` feature.

\- \[Credit Card Token Fix] Always enforce the `saveOnly` field as `true` in the `TokenRequest` class, and remove it from the public SDK API.

\- \[General] Enhancements.



If you encounter any issues, make sure to clean your project and rebuild it.



\### Required changes (only if consuming the `TokenRequest` class directly):



If you are utilizing the `TokenRequest` class directly, change the following:



\- If you supplied `saveOnly` parameter as `true`. Remove it since now it will be always true in this context.

\- If you didn't supply the `saveOnly` parameter (or made it `false`). Switch to using the `PaymentRequest` class with the `CreditCardRequestSource` class and set the `tokenizeCard` option to `true`. It will achieve the same result.



\### Needs attention:



\- Supply the `merchantCountryCode` field in the `PaymentConfig` to indicate your merchant’s principle place of business. Previously, this was based on the currency, which was less precise. Now, you should explicitly set this code for accurate payment processing (defaults to SA).

\- Supply the `givenId` field in the `PaymentConfig` object to support \[Idempotency](../../api/idempotency.md).

\- Check \[Installation \& Configuration](installation) and \[Basic Integration](basic-integration) documents to support and configure Samsung Pay.



\- \[General] Update dependencies and tooling.



\### Required changes:



\- Update native code for iOS by running the following command in the `ios/` directory:



```sh

pod install

```



\- Set react-native-svg version package to '^15.11.2'.

\- Set react-native-webview version package to '^13.13.4'.



\- \[Fix] Fix the Saudi Riyal symbol color



\- \[General] Add the Saudi Riyal symbol



\- \[Credit Card \& Stc Pay] Support customizing placeholder text color and more styles.



\- \[Stc Pay] Support Stc Pay feature.



\- \[General Fix] Fix issue with New Architecture.



\### Required changes:



Update native code for iOS by running the following command in the `ios/` directory:



```sh

pod install

```



\- \[Fix] Isolate SDK's localization.



\- \[API] `metadata` parameter type fix.

\- \[General] Support customizing the components' style to align with your app's design.

\- \[General] Support building your own UI.

\- \[General] Enhancements.



\- \[Credit Card] Support create save only token.

\- \[Apple Pay] Fix Apple Pay.



\### Required changes:



Change the `paymentResponse` parameter type from `PaymentResponse | MoyasarError` to `PaymentResult` in the `onPaymentResult` callback of the CreditCard and ApplePay components.



\- \[Credit Card] Add arabic number mapper.

\- \[General] Support dark mode.

\- \[General] Enhance UI.

\- \[General] Enhance error handling.



\### Optional changes:



Change the `paymentResponse` parameter type from `any` to `PaymentResponse | MoyasarError` in the `onPaymentResult` callback.



\- \[Credit Card] Add input formatting.

\- \[Credit Card] Add card network detection.

\- \[Credit Card] Fix Amex card validation.

\- \[General] Enhancements.



\### Required changes:



Add 'react-native-svg' library to your project.



&#x20;       ```sh

&#x20;       npm install react-native-svg

&#x20;       ```



&#x20;       ```sh

&#x20;       yarn add react-native-svg

&#x20;       ```



Link native code for iOS by running the following command in the `ios/` directory:



```sh

pod install

```



\- \[API] Modify callback type.



\- Initial release.

\- Add Apple Pay with button view.

\- Add Credit Card view with managed 3DS step.



\---



\## Customize the UI



You can tailor the appearance of the Credit Card, Apple Pay and Stc Pay components to align with your app's design by using the `style` parameter.



:::important

Make sure you have visited both \[Installation \& Configuration](installation) and \[Basic Integration](basic-integration) documents before proceeding with customizing your UI.

:::



\## Customize the Credit Card Component



Pass the `style` parameter to the `CreditCard` component like the following example:



```typescript

<CreditCard

&#x20;   paymentConfig= // PaymentConfig object

&#x20;   onPaymentResult= // Callback function

&#x20;   style={{ textInputs: { borderWidth: 1.25 } }}

/>

```



You can use the following style properties:



```typescript

style={{

&#x20;   container: { backgroundColor: 'white' }, // Customize the component's container

&#x20;   textInputs: { borderWidth: 1.25 }, // Customize the Credit Card text fields

&#x20;   textInputsPlaceholderColor: "red", // Customize the Credit Card placeholders text color

&#x20;   paymentButton: { borderRadius: 10 }, // Customize the payment button component

&#x20;   paymentButtonText: { fontSize: 20 }, // Customize the payment button text style

&#x20;   errorText: { fontSize: 12 }, // Customize the error message style

&#x20;   activityIndicatorColor: "green", // Customize the loading activity indicator color

&#x20;   webviewActivityIndicatorColor: "blue", // Customize the loading activity indicator color for 3DS webview

}}

```



\## Customize the Apple Pay Button



Pass the `style` parameter to the `ApplePay` component like the following example:



```typescript

<ApplePay

&#x20;   paymentConfig= // PaymentConfig object

&#x20;   onPaymentResult= // Callback function

&#x20;   style={{ buttonType: 'buy' }}

/>

```



You can use the following style properties:



```typescript

// Height and width can accept relative values (e.g. '100%') or absolute values (e.g. 50).

style={{

&#x20;   buttonType: 'buy', // 'plain', 'buy', 'inStore', 'donate' or 'setUp'

&#x20;   buttonStyle: 'black', // 'black' | 'white' | 'whiteOutline'

&#x20;   height: 50,

&#x20;   width: '90%',

&#x20;   cornerRadius: 11,

}}

```



\## Customize the Samsung Pay Button



Pass the `style` parameter to the `SamsungPay` component like the following example:



```typescript

<SamsungPay

&#x20;   paymentConfig= // PaymentConfig object

&#x20;   onPaymentResult= // Callback function

&#x20;   style={{ buttonType: SamsungPayButtonType.samsungPayLogoOnly }}

/>

```



You can use the following style properties:



```typescript

// Height and width can accept relative values (e.g. '100%') or absolute values (e.g. 50).

style={{

&#x20;   buttonType: SamsungPayButtonType.samsungPayLogoOnly, // payWithSamsungPay | samsungPayLogoOnly

&#x20;   height: 50,

&#x20;   width: '90%',

&#x20;   cornerRadius: 11,

}}

```



\## Customize the Stc Pay Component



Pass the `style` parameter to the `StcPay` component like the following example:



```typescript

<StcPay

&#x20;   paymentConfig= // PaymentConfig object

&#x20;   onPaymentResult= // Callback function

&#x20;   style={{ textInput: { borderWidth: 1.25 } }}

/>

```



You can use the following style properties:



```typescript

style={{

&#x20;   container: { backgroundColor: 'white' }, // Customize the component's container

&#x20;   title: { fontSize: 20 }, // Customize the title's style

&#x20;   textInputs: { borderWidth: 1.25 }, // Customize the Stc Pay text fields

&#x20;   textInputsPlaceholderColor: "red", // Customize the Credit Card placeholders text color

&#x20;   paymentButton: { borderRadius: 10 }, // Customize the payment button component

&#x20;   paymentButtonText: { fontSize: 20 }, // Customize the payment button text style

&#x20;   errorText: { fontSize: 12 }, // Customize the error message style

&#x20;   activityIndicatorColor: "green", // Customize the loading activity indicator color

}}

```



:::info



\- If you need further customization, checkout \[Build Your Own UI](build-your-own-ui)

&#x20; :::



\---



\## Installation \& Configuration



Easily accept payments through \*\*Apple Pay\*\*, \*\*Samsung Pay\*\*, \*\*Stc Pay\*\* or \*\*Credit Card\*\* (with managed \*\*3DS\*\* step) in your React Native app with Moyasar in iOS and Android.



\## Prerequisites



\### \*\*NodeJS Compatible Versions\*\*



Make sure you have one of the following Node.js versions installed:



\- v20.19 or higher

\- v22.12 or higher

\- v23.4 or higher



\### \*\*Accepting Apple Pay Payments in iOS\*\*



Complete the following steps to easily accept Apple Pay payments:



\- Follow \[this guide](../../guides/apple-pay/apple-developer-account.mdx) to setup your Apple developer account and integrate it with Moyasar.

\- Follow \[this guide](https://help.apple.com/xcode/mac/9.3/#/deva43983eb7?sub=dev44ce8ef13) to enable accepting Apple Pay in your application using Xcode.



\### \*\*Accepting Samsung Pay Payments\*\*



\- Follow \[this guide](../../guides/samsung-pay/samsung-pay-account.md) to setup your Samsung developer account and integrate it with Moyasar.

\- Set your app’s `applicationId` to match with your registered service in the Samsung Pay Merchant dashboard.



\### \*\*Accepting Stc Pay Payments\*\*



Follow \[this guide](../../guides/stc-pay/basic-integration.mdx#before-starting) to setup Stc Pay integration.



\## Installation Commands



&#x20;       ```sh

&#x20;       npm install react-native-moyasar-sdk react-native-webview react-native-svg

&#x20;       ```



&#x20;       ```sh

&#x20;       yarn add react-native-moyasar-sdk react-native-webview react-native-svg

&#x20;       ```



> \*\*'react-native-webview'\*\* and \*\*'react-native-svg'\*\* packages are required peer dependencies for Moyasar's SDK functionality.



\### iOS Setup



Link native dependencies for iOS by running the following command in the `ios/` directory:



```sh

pod install

```



\## Samsung Pay Configuration



Enable `dataBinding` in your app's `build.gradle` like the following:



```groovy

android {

&#x20;   // ... The rest of your code



&#x20;   buildFeatures {

&#x20;       dataBinding true

&#x20;       // ...

&#x20;   }



&#x20;   // ...

}

```



:::info



\- Most likely you will find the right `build.gradle` file in (android/app/build.gradle).

&#x20; :::



\## Troubleshooting



If you are using \[Jest](https://jestjs.io) and encountering issues, update your Jest configuration (likely found in your package.json or any jest.config.\\\* file) with the following:



```js

module.exports = {

&#x20; // ... The rest of your configuration

&#x20; transformIgnorePatterns: \['node\_modules/(?!((@)?react-native|react-native-moyasar-sdk)/)'],

};

```



:::info



\- If you previously had the `transformIgnorePatterns` field make sure to not override it with the above, instead add the `react-native-moyasar-sdk` part to it.

&#x20; :::



\### Migration guide



Visit \[changelog](changelog) page for migration guide from previous versions.



\---



\## Testing(React-native)



\### Credit Cards



Moyasar provides a sandbox environment for testing credit card payments without charging any real money. This allows you to test your integration and ensure that everything is working correctly before going live with actual payments. Learn more about our testing cards \[here](../../guides/card-payments/test-cards.md).



\### Apple Pay



Testing using a simulator will not work! Learn more about Apple Pay testing \[here](../../guides/apple-pay/testing.md).



\### Samsung Pay



Testing using an emulator/simulator will not work! Check supported Samsung devices \[here](https://www.samsung.com/my/samsung-pay/supported-devices) and learn more about Samsung Pay testing \[here](../../guides/samsung-pay/testing.md).



\### Stc Pay



Learn more about Stc Pay testing \[here](../../guides/stc-pay/testing.md).



\---



\## Introduction(Ecommerce)



Moyasar E-Commerce Plugins simplify payment integrations for your online store. They handle secure transaction flows, reduce setup time. Once installed, you can configure payment methods and start accepting payments with ease.



Proceed to the supported platform to learn more.



\---



\## Installation(Magento2)



\# Magento2



Use Moyasar's plugin for the \*\*Magento2\*\* platform to accept e-Payments.



\---



\## Requirements



Moyasar plugin needs the following requirements to run:



\- \*\*Magento 2. x.\*\*

\- \*\*PHP >= 7.1.\*\*

\- \*\*Composer >= 2.x.\*\*



\---



\## Installation



Install the plugin using Composer (version 5).



```shell

composer require moyasar-fintech/magento2

```



\&#x20;Enable the \*\*Moyasar\*\* module.



```shell

php bin/magento module:enable Moyasar\_Magento2

```



\&#x20; Register the extension:



```shell

php bin/magento setup:upgrade

```



\&#x20; Deploy Magento Static Content:



```shell

php bin/magento setup:static-content:deploy

```



\---



\## Configuration



\- Login inside the \_Admin Panel\_ and go to \*\*Stores\*\* ➡️ \*\*Configuration\*\* ➡️ \*\*Sales\*\* ➡️ \*\*Payment Methods\*\*.

\- Find `Moyasar Gateway` payment in the list of payment methods.



!\[Moyasar Gateway listed under Magento 2 Payment Methods configuration](/assets/SBV8pwe2DYSW7HVUg-dIm\_image.png)



\- Put your \*\*Secret API Key\*\* (which you have stored it in a safe place) \& \*\*Publishable API Key\*\* found in \[Moyasar Dashboard](https://dashboard.moyasar.com)\&#x20;



\---



\### Invoice Generation



Generating invoices of completed orders automatically.



\---



\### Auto Void



If an error occurs after payment, we will refund the amount and cancel the order.\&#x20;



\---



\### Webhooks



Moyasar uses webhooks to notify your store whenever a payment changes its state. The notification is an asynchronous request.



To configure the webhook option, follow these steps:



1\. Login to the \[Moyasar Dashboard](https://dashboard.moyasar.com/)

2\. Go to \*\*Settings ➡️ Webhooks\*\*

3\. Click on \*\*Add Webhook\*\*

4\. Put the \*\*Webhook URL\*\* \& \*\*Webhook Secret\*\* and keep the other settings as is



\---



\### Cron Job



This is another option to retrieve the payment state of the pending orders.



:::warning\[Important]

\*\*Webhooks\*\* \& \*\*Cron Job\*\* ensure order continuity in case of payment disruption.

:::



\---



\## Methods



\# Magento2



\*\*Moyasar\*\* plugin supports three payment methods: \*\*Credit Card\*\*, \*\*Apple Pay\*\*, and \*\*STC Pay\*\*.



Each payment can be enabled individually, and the title can be customized.



\### Credit card



Enable the \*\*Credit Card\*\* method by setting `Enabled` to Yes and selecting the required schemas.



!\[Magento 2 Credit Card method settings with card schemas selected](/assets/\_WDT162Gz9Nvy9MwqAELq\_image.png)



\### Apple pay



Enable the \*\*Apple Pay\*\* method by setting `Enabled` to Yes, and ensure that your store's domain is activated.



:::tip

\*\*Apple Pay\*\* method will use the same schemas as the credit card method.

:::



To activate Apple Pay, register your domain in \[Moyasar's dashboard](https://dashboard.moyasar.com/).



For more details follow \[this guide](../../guides/apple-pay/web-registration.mdx).



\### STC Pay



Enable the STC Pay method by setting `Enabled` to Yes,



:::warning\[Important]

\*\*Apple Pay\*\* or \*\*STC Pay\*\* methods won't work if you are using \*\*Testing Environment Keys.\*\*

:::



\### Samsung pay



Enable the \*\*Samsung Pay\*\* method by setting `Enabled` to Yes, and ensure that your service account is configured in the Samsung developer account.



:::info

To activate \*\*Samsung Pay\*\*, Please follow the instructions in \[Samsung Developer Account](../../guides/samsung-pay/samsung-pay-account.md).

:::



\---



\## Migration



\# Magento2



\## From 3 Or 4 → 5



To migrate from 3 or 4 to 5, delete the old plugin and follow the installation section.



\---



\## From 3 → 4



To get to migrate the plugin from 3 to 4, you need to follow these steps:



1\. Delete the old plugin

2\. Download the plugin \[Moyasar Magento Plugin 4.3.0](https://moyasarfin-my.sharepoint.com/:u:/g/personal/a\_hoshaiyan\_moyasar\_com/ER\_E-N4E5IBFuCXybrZcNCUBw82MIhLYcpLiHun9Nn7X3A?e=f4bMCN).

3\. Unpack it and upload Moyasar contents to `<root>/app/code/Moyasar/Mysr`\&#x20;

4\. Clear Magento cache



```shell

php bin/magento cache:clean

```



5\. Compile DI (Dependency Injection) again



```shell

php bin/magento setup:di:compile

```



\---



\## Installation(Nop-commerce)



\# NopCommerce



Use Moyasar's plugin to accept e-Payments in your NopCommerce store.



\---



\## Requirements



Plugin needs the following requirements to run:



\- \*\*NopCommerce 4.40 or 4.50.\*\*

\- \*\*.NET 5 runtime or .NET 6 runtime.\*\*



\---



\## Plugin Download



To get the plugin, download the last version from below the links:



\- \[Moyasar NopCommerce Plugin 4.40](https://moyasarfin-my.sharepoint.com/:u:/g/personal/s\_qirnas\_moyasar\_com/EVtUVALhX\_FJvc1KeoLHnA8BPCNgdmT1AqDYB5gYiY2zrA?e=uw2O2a).

\- \[Moyasar NopCommerce Plugin 4.50](https://moyasarfin-my.sharepoint.com/:u:/g/personal/s\_qirnas\_moyasar\_com/EWVZ9cUa5HtOuydhAksZKdsB\_5iY25q31DeVBSsV-mNpMw?e=1Dsc1t).



\---



\# Installation



\### There are two options for uploading the plugin:



1\. Upload the plugin to the \*\*/plugins\*\* folder in your nopCommerce directory. And restart your application (or click Reload list of plugins button).



Click on \*\*Install\*\* the plugin then click on the \*\*Restart application to apply changes\*\* button on the top panel to finish the installation process.



\---



\## Configuration



1\. Go to \*\*Configuration → Local Plugins → Payment Methods\*\* will find the \*\*Moyasar Payment\*\* plugin.



!\[Moyasar Payment plugin in the nopCommerce Payment Methods list](/assets/EIj2zeeOAb\_BqzUz\_1l7-\_moy-plugin.png)



2\. Click on \*\*Configure\*\* to complete settings.



3\. Put your `API keys` found in \[\*\*Moyasar Dashboard\*\*](https://dashboard.moyasar.com) and enable the methods you want then \*\*Save\*\*.



:::warning\[Important]

You cannot use \*\*Apple Pay\*\* or \*\*STC Pay\*\* while using the test environment keys

:::



\---



\### Apple Pay Configuration



To configure Apple Pay, you will need to register your domain in \[Moyasar's dashboard](https://dashboard.moyasar.com/). For more details follow \[this guide](../../guides/apple-pay/web-registration.mdx).



\---



\---



\## Installation(Opencart)



OP 2.3 - Version 2.3.4

OP 3.0 - Version 3.4.2

OP 4.0 - Version 4.0.0



\# OpenCart



Use Moyasar's plugin for the Opencart platform to offer payments online.



\---



\## Plugin Page



Visit the official \[Moyasar Plugin Page](https://www.opencart.com/index.php?route=marketplace/extension/info\&extension\_id=46482\&filter\_member=Moyasar) for more details, updates, and support resources related to the plugin.



\---



\#$ Installation



There are two options for uploading a plugin:



\### Installation by copying the files



\- Copy the content of each folder, to your OpenCart installation keeping the folder structure.

\- Login to the Open Cart admin section and go to \*\*Extensions -> Extensions -> Payments\*\*.

\- Find the \*\*Moyasar Payment Method\*\* in the list of extensions.

\- Click \*\*Install\*\*.



<figure>

!\[img.png](/assets/ecommerce/opencart/oc\_installation.png)

<figcaption>Install Moyasar's oc plugin</figcaption>

</figure>



\---



\### Directly from the admin section



\- Log in to \*\*Admin -> Extensions -> Installer\*\*

\- Click the \*\*Upload\*\* button, then select `moyasar.ocmod.zip`

\- Go to \*\*Extensions -> Extensions -> Payments\*\*

\- Find the \*\*Moyasar Payment Method\*\* in the list of extensions

\- Click \*\*Install\*\*



\---



\## Configuration



1\. Click \*\*Edit\*\* the payment module settings.



<figure>

!\[img.png](/assets/ecommerce/opencart/oc\_edit\_config.png)

<figcaption>Plugins Page</figcaption>

</figure>



<figure>

!\[img.png](/assets/ecommerce/opencart/oc\_config\_page.png)

<figcaption>Configuration Page</figcaption>

</figure>



2\. Set \*\*Extension Status\*\* to \*\*Enable\*\* and put your API keys found in Moyasar's dashboard then click on \*\*Save\*\*.



<figure>

!\[img.png](/assets/ecommerce/opencart/oc\_status\_enabled.png)

<figcaption>Status Option</figcaption>

</figure>



:::warning

You cannot use \*\*Apple Pay\*\* or \*\*STC Pay\*\* while using the test environment keys

:::



3\. Go to \*\*Extensions -> Modifications\*\*, and click the \*\*Refresh Button\*\*.



<figure>

!\[img.png](/assets/ecommerce/opencart/oc\_modification.png)

<figcaption>Refersh modifications</figcaption>

</figure>



4\. Go to \*\*Dashboard -> Developer Settings\*\* then clear cache.



<figure>

!\[img.png](/assets/ecommerce/opencart/oc\_clear\_cache.png)

<figcaption>Clear Cache</figcaption>

</figure>



\---



\### Webhooks



Moyasar uses webhooks to notify your store whenever a payment changes its state. The notification is an asynchronous request.



To configure the webhook option, follow these steps:



1\. Login to the \*\*Moyasar Dashboard\*\*

2\. Go to \*\*Settings -> Webhooks\*\*

3\. Click on \*\*Add Webhook\*\*

4\. Put the \*\*Webhook URL \& Webhook Secret\*\* and keep the other settings as is



:::success

You take the Webhook URL \& Webhook Secret from any method.

:::



:::info

Webhooks ensure order continuity in case of payment disruption.

:::



\---



\## Apple Pay Configuration



To configure Apple Pay, you will need to register your domain in \[Moyasar's dashboard](https://dashboard.moyasar.com/). For more details follow \[this guide](https://docs.moyasar.com/apple-pay-using-web-registration).



\---



\---



\## Installation(Presta-shop)



\# PrestaShop



Use Moyasar's plugin to accept in your PrestaShop store.



\### Requirements



Plugin needs the following requirements to run:



\- \*\*PrestaShop >= 1.7.x.\*\*

\- \*\*PHP >= 5.4.\*\*



\---



\### Plugin Download



To get the plugin, Download the latest version from \[Moyasar PrestaShop Plugin 2.0.1](https://moyasarfin-my.sharepoint.com/:u:/g/personal/a\_dakheel\_moyasar\_com/IQAgILq8fFf9SrbKGpt9rnPGAarRrmI1n4nKNywpqp5CVeM?e=4MlI0S)



\---



\### Installation



1\. Download the plugin from \*\*previous step .\*\*

2\. Login to your PrestaShop administration then go to

3\. Click on \*\*Upload a module\*\*.



!\[Uploading the Moyasar module in the PrestaShop admin](/assets/Zrw8XsaUSw0bE6EwIOCC0\_upload-ps-min.png 'Step 1')



\&#x20; 4\\. Drop the module `.zip` file.



\---



\### Configuration



1\. From the \*\*Module Manager\*\* go to \*\*the Payment\*\* section.

2\. Find `Moyasar` then click \*\*Configure\*\*.



!\[Moyasar gateway configuration](/assets/lIYk9D3jIXDykrLIsPh-A\_config-ps-min.png 'Moyasar gateway configuration')



3\\. Put your `API keys` found in Settings > \[API Keys](../../guides/dashboard/get-your-api-keys.md) and enable the methods you want then\&#x20;



:::warning\[Important]

You cannot use \*\*Apple Pay\*\* or \*\*STC Pay\*\* while using the test environment keys

:::



\---



\### Apple Pay Configuration



To configure Apple Pay, register your domain in \[Moyasar's dashboard](https://dashboard.moyasar.com/). For more details, please follow follow \[this guide](../../guides/apple-pay/web-registration.mdx).



\---



\### Webhooks



To set a webhook endpoint follow these steps:



1\. Go to the admin panel

2\. Go to Moyasar settings.

3\. Find a field called Webhook URL and secret token, and \*\*take note of these.\*\*

4\. Login to the Moyasar dashboard

5\. Go to \*\*settings → Webhooks\*\*

6\. Click on \*\*Add Webhook\*\*

7\. Paste the URL and secret token that you got from \*\*Step 3, and keep the other settings as is\*\*



\---



\---



\## Support



If you need any assistance, please contact us via \[support@moyasar.com](mailto:support@moyasar.com) or through live chat at \[Moyasar Helpdesk](https://help.moyasar.com) and provide us with the following information:



\- \*\*Platform:\*\* (Magento2, WooCommerce, etc.)

\- \*\*Platform Version\*\*

\- \*\*Plugin Version\*\*



\---



\## Configuration



Before accepting payments, you must configure your API keys and webhook settings in WooCommerce.



\## Access Settings



1\. Go to \*\*WooCommerce\*\* -> \*\*Settings\*\*.

2\. Click on the \*\*Payments\*\* tab.

3\. Locate \*\*Moyasar\*\* and click \*\*Manage\*\*.



> <!-- \[Image: Moyasar General Settings in WooCommerce] -->

>

> !\[Moyasar\_General\_Settings\_in\_WooCommerce](/assets/ecommerce/woocommerce/Moyasar\_General\_Settings\_in\_WooCommerce.png)



\---



\## API Keys



You need to enter your API keys to authenticate with Moyasar.



1\. Log in to your \*\*\[Moyasar Dashboard](https://dashboard.moyasar.com/)\*\*.

2\. Go to \*\*Settings\*\* -> \*\*API Keys\*\*.

3\. Copy your \*\*Publishable Key\*\* and \*\*Secret Key\*\*.



4\. In WooCommerce:



&#x20;  - \*\*Test Mode\*\*: Enable this checkbox to use the Test Environment.

&#x20;  - \*\*Test Secret Key\*\*: Paste your `sk\_test\_...` key.

&#x20;  - \*\*Test Publishable Key\*\*: Paste your `pk\_test\_...` key.

&#x20;  - \*\*Live Secret Key\*\*: Paste your `sk\_live\_...` key.

&#x20;  - \*\*Live Publishable Key\*\*: Paste your `pk\_live\_...` key.



5\. Click \*\*Save changes\*\*.



> <!-- \[Image: Entering API Keys in WooCommerce] -->

>

> !\[Entering\_API\_Keys\_in\_WooCommerce](/assets/ecommerce/woocommerce/Entering\_API\_Keys\_in\_WooCommerce.png)



\---



\## Webhooks



Webhooks are crucial for receiving payment updates (e.g., successful payments, refunds) asynchronously. This ensures order statuses are updated even if the user closes their browser early.



1\. Log in to your \*\*\[Moyasar Dashboard](https://dashboard.moyasar.com/)\*\*.

2\. Go to \*\*Settings\*\* -> \*\*Webhooks\*\*.

3\. Click \*\*Add Webhook\*\*.

4\. \*\*Webhook Endpoint\*\*: Copy the "Webhook URL" and "Secret" displayed in your WooCommerce Moyasar settings.

&#x20;  - It looks like: `https://your-store.com?wc-api=moyasar\_webhook`

5\. \*\*Events\*\*: Select All Events \& Post Request.

6\. Click \*\*Save\*\*.



> <!-- \[Image: Webhook Configuration in Moyasar Dashboard] -->



!\[Webhook\_Configuration](/assets/ecommerce/woocommerce/Webhook\_Configuration.png)



\---



\## Order Status Configuration



You can customize how WooCommerce tracks orders based on payment events. This allows you to match your store's fulfillment workflow.



\*\*Options:\*\*



\- \*\*Success Status\*\*: The status to apply when a payment is successful (Default: \*\*Processing\*\*).

\- \*\*Failed Status\*\*: The status to apply when a payment fails (Default: \*\*Failed\*\*).

\- \*\*Refund Status\*\*: The status to apply when a refund is processed via Moyasar (Default: \*\*Refunded\*\*).

\- \*\*Void Status\*\*: The status to apply when an authorization is voided (Default: \*\*Cancelled\*\*).



\---



\## Features



Moyasar's WooCommerce plugin comes with powerful features to enhance the checkout experience.



\---



\## Instant Checkout (Quick Buy)



Instant Checkout allows customers to purchase a product directly from the product page or cart without navigating through the entire checkout process. It leverages saved payment methods and digital wallets for a faster, frictionless experience.



\### Supported Methods



\- \*\*Credit Card\*\* (using saved cards)

\- \*\*Apple Pay\*\*



\### How it Works



When enabled, buttons like "Buy with Credit Card" or "Buy with Apple Pay" appear on supported product pages. Clicking the button initiates the payment immediately using a saved card or the digital wallet.



> <!-- \[Image: Instant Checkout Buttons (Credit Card \& Apple Pay) on Product Page] -->

>

> !\[Instant\_Checkout\_Buttons](/assets/ecommerce/woocommerce/Instant\_Checkout\_Buttons.png)



\### Configuration



To enable Instant Checkout:



1\. Go to \*\*WooCommerce\*\* -> \*\*Settings\*\* -> \*\*Payments\*\*.

2\. Click \*\*Manage\*\* next to \*\*Moyasar\*\*.

3\. Scroll down to the \*\*Instant Checkout\*\* section.

4\. Enable the \*\*Instant Checkout\*\* option.

5\. \*\*Button Styling\*\*:

&#x20;  - \*\*Theme\*\*: Light, Dark, or Light Outline.

&#x20;  - \*\*Height\*\*: Adjust the button height (Small, Medium, Large).

&#x20;  - \*\*Label\*\*: Choose the call to action (e.g., "Buy with Apple Pay", "Donate", "Book").

6\. \*\*Shipping Options\*\*:

&#x20;  - Enable \*\*Shipping for Quick Buy\*\* to automatically apply a shipping method.

&#x20;  - Select the default \*\*Shipping Method\*\* for instant orders.

7\. Click \*\*Save changes\*\*.



> <!-- \[Image: Instant Checkout Settings in Admin] -->



!\[Instant\_Checkout\_Settings](/assets/ecommerce/woocommerce/Instant\_Checkout\_Settings.png)



\### Supported Pages



\- \*\*Product Page\*\*: Allows customers to buy a single product instantly.



\[//]: # '- \*\*Cart Page\*\*: Allows customers to checkout with their entire cart contents quickly.'



\---



\## Tokenization (Save Cards)



Allow your customers to save their credit card details securely for future purchases. This feature improves conversion rates by reducing checkout friction for returning customers.



\### How it Works



\- On the checkout page, a "Save this card for future use" checkbox appears.

\- Card details are securely tokenized and stored by Moyasar (not on your server).

\- Returning customers can simply select their saved card to pay.



> <!-- \[Image: Save Card Checkbox on Checkout] -->



\---



\## Installation(Woocommerce)



\# WooCommerce



Use Moyasar's plugin for the \*\*WooCommerce\*\* store to accept e-payments.



\---



\## Requirements



Moyasar plugin needs the following requirements to run:



\- \*\*WordPress\*\* v5.6.0 or higher.

\- \*\*PHP\*\* v7.4 or higher

\- \*\*WooCommerce\*\* v5.1.0 or higher



\---



\## Plugin Page



Visit the official \*\*\[Moyasar Plugin Page](https://wordpress.org/plugins/moyasar/)\*\* for more details, updates, and support resources related to the plugin.



\---



\## Installation



You can install the plugin automatically via the WordPress Dashboard or manually by uploading the plugin file.



\### Automatic Installation



1\. \*\*Log in to WordPress Admin Panel\*\*



&#x20;  - Navigate to the WordPress Admin Dashboard.



2\. \*\*Go to the Plugins Section\*\*



&#x20;  - Click on \*\*Plugins\*\* -> \*\*Add New\*\*.



3\. \*\*Search for the Plugin\*\*



&#x20;  - In the search bar, type \*\*Moyasar\*\*.



&#x20;  > <!-- \[Image: Search for Moyasar in Plugin Repository] -->

&#x20;  >

&#x20;  > !\[Search\_for\_Moyasar\_in\_Plugin\_Repository](/assets/ecommerce/woocommerce/Search\_for\_Moyasar\_in\_Plugin\_Repository.png)



4\. \*\*Install the Plugin\*\*



&#x20;  - Locate the plugin \*\*Moyasar Payments\*\* in the search results and click the \*\*Install Now\*\* button.



5\. \*\*Activate the Plugin\*\*

&#x20;  - Once installed, click the \*\*Activate\*\* button to enable the plugin.



\---



\## Next Steps



Once installed, proceed to the \[Configuration](configuration) section to set up your API keys and payment methods.



\---



\## Payment Methods



\# methods



Moyasar's WooCommerce plugin supports multiple payment methods to cater to your customers' preferences. Each method can be enabled and customized individually.



To manage payment methods:



1\. Go to \*\*WooCommerce\*\* -> \*\*Settings\*\* -> \*\*Payments\*\*.

2\. Toggle the \*\*Enabled\*\* switch for the desired method.

3\. Click \*\*Manage\*\* or \*\*Set up\*\* to configure specific settings.



> <!-- \[Image: Payment Methods List in WooCommerce Settings] -->



!\[Payment\_Methods\_List](/assets/ecommerce/woocommerce/Payment\_Methods\_List.png)



\---



\## Credit Card



Accept major credit and debit cards directly on your checkout page.



\### Configuration



1\. \*\*Enable/Disable\*\*: Toggle to show/hide this method.

2\. \*\*Allowed Brands\*\*: Select which card brands to display icons for (Mada, Visa, MasterCard, Amex, UnionPay).

3\. \*\*Instant Checkout\*\*: Enable "Quick Buy" buttons on product pages (see \[Features](features) for details).



> <!-- \[Image: Credit Card Settings] -->



\---



\## Apple Pay



Accept secure payments via Apple Pay on supported devices (iPhone, iPad, Mac).



\### Requirements



\- Your site must be served over \*\*HTTPS\*\*.

\- You must verify your domain with Apple.



\### Configuration



1\. \*\*Enable/Disable\*\*: Toggle to show/hide this method.

2\. \*\*Allowed Countries\*\*: Restrict payment method availability to specific countries (optional).

3\. \*\*Domain Verification\*\*:

&#x20;  - Download the domain association file.

&#x20;  - The plugin attempts to serve this file at `/.well-known/apple-developer-merchantid-domain-association`.

&#x20;  - Verify the status in the Apple Pay settings page. If validation fails, ensure the file is accessible.



> <!-- \[Image: Apple Pay Domain Verification Status] -->

>

> !\[Apple\_Pay\_Config](/assets/ecommerce/woocommerce/Apple\_Pay\_Config.png)



4\. \*\*Button Style\*\*: Customize the Apple Pay button appearance (Black, White, White Outline).



\---



\## STC Pay



Accept payments via the STC Pay digital wallet. Customers verify payment using an OTP sent to their mobile number.



\### Configuration



1\. \*\*Enable/Disable\*\*: Toggle to show/hide this method.



> <!-- \[Image: STC Pay Settings] -->



\---



\## Samsung Pay



Accept secure payments via Samsung Pay on supported Samsung devices.



\### Configuration



1\. \*\*Enable/Disable\*\*: Toggle to show/hide this method.

2\. \*\*Service ID\*\*: innovative service ID provided by Moyasar.



> <!-- \[Image: Samsung Pay Settings] -->



\---



\## Moyasar Invoice (Online Payment)



\*\*The Universal Payment Method\*\*



Moyasar Invoice (labeled as "Online Payment") is a highly compatible, redirect-based payment method. Instead of entering details directly on your checkout page, customers are redirected to a secure, hosted payment page managed by Moyasar.



\### Why use it?



\- \*\*Maximum Compatibility\*\*: Works with \*\*Most\*\* WordPress themes and plugins. If you face styling issues or conflicts with other methods, this is the ultimate solution.

\- \*\*All-in-One\*\*: Supports \*\*all\*\* payment methods enabled in your Moyasar Dashboard (Card Payment, Apple Pay, STC Pay, etc.) in a single unified page.



\### Configuration



1\. \*\*Enable/Disable\*\*: Toggle to show/hide this method.



> <!-- \[Image: Moyasar Invoice Settings] -->



\---



\## Migration(Woocommerce)



\# Migration Guide



Before upgrading to a major version, it is recommended to take a full backup of your website.



\---



\## Migrating from v7.x or older to v8.0.0



Version 8.0.0 introduces significant improvements, including a centralized settings area and general enhacments.



Please be aware that some legacy settings might not carry over automatically.



\### Steps



1\. \*\*Backup Your Site\*\*: Ensure you have a recent backup.

2\. \*\*Deactivate Old Plugin\*\*: Go to \*\*Plugins\*\* and deactivate your current version.

3\. \*\*Delete Old Plugin\*\*: Delete the deactivated plugin.

4\. \*\*Install v8.0.0\*\*: Install the new version as described in the \[Installation](installation) guide.

5\. \*\*Re-Save Settings\*\*:

&#x20;  - Go to \*\*WooCommerce\*\* -> \*\*Settings\*\* -> \*\*Payments\*\*.

&#x20;  - Click \*\*Manage\*\* next to \*\*Moyasar\*\*.

&#x20;  - Verify your API Keys and click \*\*Save changes\*\*.



:::warning\[Important]



> If you encounter issues with payments not marked as "Paid", please verify your \*\*Webhook\*\* settings in the \[Moyasar Dashboard](https://dashboard.moyasar.com/).



:::



>



\---



\## Need Help?



If specifically upgrading causes issues, you can temporarily downgrade to \[v6.1.6](troubleshooting) while contacting support.



\---



\## Subscriptions



Moyasar’s WooCommerce plugin supports integration with \*\*WooCommerce Subscriptions\*\*, enabling recurring billing capabilities for your store.



> Currently, \*\*Credit Card\*\* and \*\*Apple Pay\*\* payments are supported for subscriptions.



\## Requirements



To use subscriptions with Moyasar, ensure the following:



\- \*\*WooCommerce Subscriptions\*\* plugin is installed and active.

\- \*\*Moyasar WooCommerce\*\* plugin \*\*v8.0.0\*\* or higher.

\- Your store is configured to use Moyasar as the payment gateway.



\## Supported Features



\- Recurring payments using saved credit card tokens.

\- Automatic renewal handling.

\- Subscription status updates (e.g., cancellation, expiration).

\- Manual renewals and payment retries.



\## Installation \& Setup



1\. \*\*Install WooCommerce Subscriptions Plugin\*\*  

&#x20;  Make sure the official \[WooCommerce Subscriptions](https://woocommerce.com/products/woocommerce-subscriptions/) plugin is installed and activated.



&#x20;  > 💡 Note: Only the official WooCommerce Subscriptions plugin is officially tested and supported.



2\. \*\*Enable Moyasar Gateway for Subscriptions\*\*



&#x20;  - Navigate to \*\*WooCommerce\*\* -> \*\*Settings\*\* -> \*\*Payments\*\* -> \*\*Moyasar\*\*.

&#x20;  - Enable \*\*Moyasar Credit Card\*\* and/or \*\*Moyasar Apple Pay\*\*.

&#x20;  - Ensure you have configured the API keys in the settings.

&#x20;  - Save changes.



3\. \*\*Create a Subscription Product\*\*

&#x20;  - Go to \*\*Products\*\* -> \*\*Add New\*\*.

&#x20;  - Set the product type to \*\*Simple Subscription\*\* or \*\*Variable Subscription\*\*.

&#x20;  - Enter the subscription details (billing interval, trial period, etc.).

&#x20;  - Publish the product.



\## Troubleshooting



If subscriptions are not working as expected:



\- Ensure the customer used a supported payment method (Credit Card or Apple Pay).

\- Check Moyasar logs in \*\*WooCommerce\*\* -> \*\*Status\*\* -> \*\*Logs\*\*.

\- Confirm that the \*\*Webhooks\*\* are configured properly in the Moyasar Dashboard.



\---



\## Troubleshooting



If you encounter issues while using the Moyasar plugin, please review the common solutions below.



\---



\## Fallback Version (v6.1.6)



If you experience critical issues with \*\*version 8.0.0\*\*, you can download the last stable version (\*\*6.1.6\*\*).



:::warning\[Important]



> Please contact our support team before downgrading so we can assist you in resolving the issue.



:::



> \[Download Moyasar Payment v6.1.6](https://moyasarfin-my.sharepoint.com/:u:/g/personal/a\_dakheel\_moyasar\_com/IQDk-C6njSg3R7H0gfjUVUTfAeu4b98-qybHETZTMA9pNBI?e=nE9MBZ)



\---



\## Common Issues



\### Payment Failing with "Invalid API Key"



\- Ensure you have copied the correct keys from the \[Moyasar Dashboard](https://dashboard.moyasar.com/).

\- Verify that \*\*Test Mode\*\* is enabled if using Test Keys (`pk\_test\_...`), and disabled if using Live Keys (`pk\_live\_...`).



\### Order Status Not Updating



\- This usually indicates a Webhook issue.

\- Verify that your \*\*Webhook URL\*\* in the Moyasar Dashboard matches the one in your WooCommerce settings.

\- Ensure the \*\*Webhook Secret\*\* is copied correctly.

\- Check if your server firewall is blocking requests from Moyasar.



\### cURL Error 28 / Connection Timed Out



\- This indicates your server cannot connect to Moyasar's API.

\- Contact your hosting provider to ensure outgoing connections to `api.moyasar.com` are allowed.



\### 404 Error on Apple Pay Verification File



\- Ensure your site is using HTTPS.

\- Go to \*\*Settings\*\* -> \*\*Permalinks\*\* and click "Save Changes" to flush rewrite rules.

\- Verify the file exists at `https://your-domain.com/.well-known/apple-developer-merchantid-domain-association`.



\---



\## Debug Logging



To help us assist you better, please enable debug logging:



1\. Go to \*\*WooCommerce\*\* -> \*\*Settings\*\* -> \*\*Payments\*\*.

2\. Click \*\*Manage\*\* next to \*\*Moyasar Credit Card\*\*.

3\. Check the \*\*Debug Log\*\* box.

4\. Save changes.

5\. Attempt a payment again.

6\. Check the logs at \*\*WooCommerce\*\* -> \*\*Status\*\* -> \*\*Logs\*\*.



\---



\## Support



If the issue persists, please reach out to our support team:



\- \*\*Email\*\*: support@moyasar.com

\- \*\*Website\*\*: \[moyasar.com](https://moyasar.com)



\---



\## API Introduction



Moyasar provides a \*\*REST API\*\* that uses \*\*HTTP methods\*\* for the requests, authenticates via \*\*HTTP Basic Auth\*\*, and returns responses in \*\*JSON format\*\*.



Moyasar API is available in two modes: live mode and test mode. Using test mode does not impact your \*\*live data\*\* or \*\*interact with banking networks\*\*. The mode for the request is determined by the API Key used for authentication.



\## Base URL

All API requests must be made to the following base URL:

`https://api.moyasar.com/v1`



\## Postman Collection



You can download a Postman collection for the API from here:



\- API Collection

\- Test Environment

\- Live Environment



\### Setting Up Postman



1\. Import the Collection and Environments into Postman.

2\. Configure Variables: `merchant\_base\_url`, `publishable\_api\_key`, and `secret\_key`.

3\. Choose the appropriate environment (Test or Live) from the environment dropdown



:::info

\*\*Important\*\*: Always use an environment in Postman to manage your API keys securely. Never hardcode credentials directly in requests.

:::



:::tip

\*\*Testing Best Practices\*\*:

\- Start with the Test environment to verify your integration

\- Use test card numbers provided in the documentation

\- Switch to Live environment only after thorough testing

&#x20; :::



\---



\## Authentication(Api)



\## Introduction



Moyasar's API uses \[API Keys](../guides/dashboard/get-your-api-keys.md) to authenticate requests.



You can view and manage your API keys in the \[Moyasar Dashboard.](https://dashboard.moyasar.com)



\## Publishable Key\&#x20;



Sending cardholder data to the merchant backend is prohibited and will result in canceling the agreement between Moyasar and the merchant in addition to the immediate termination of the service.



To address this issue, Moyasar has implemented a publishable API key, enabling merchants to initiate payments directly from the frontend or to tokenize card payments for later use in the merchant's backend.



The publishable API key is restricted to a single operation only:



\- Create Payment



With this restriction, this API key is safe to be shipped into client code like browsers and mobile apps.



\## Secret Key



The secret API key allows you to perform all operations related to your account.



Unlike the publishable API key, the secret API key must be secret and only used from the merchant backend code.



Rotate your secret key regularly. When you do, you can keep the old key working for a short overlap so your servers switch to the new key without downtime. See \[Rotate your secret key](../guides/dashboard/rotating-your-secret-key.md).



If for any reason this key is leaked, regenerate it right away from \*\*Settings > API Keys\*\* in the Moyasar Dashboard and choose \*\*Stop it immediately\*\*, so the leaked key stops working at once.



:::info

For improved security, secret keys are now only partially visible in the dashboard. If you lose a key, you’ll need to regenerate it and store it securely. New keys are shown only once. Only secret key ID (which starts with `sk\_test\_` or `sk\_live\_`) will remain visible and copyable.

:::



\# Sandbox Environment



Moyasar provides a sandbox environment for testing purposes. Using the test mode doesn't affect your \*\*live data\*\* or \*\*interact with the banking networks.\*\* This allows you to test your integration and ensure everything is working correctly before going live with actual payments.



Test API keys are prefixed with the following keywords:



\- pk\_test\\\_

\- sk\_test\\\_



Live API keys on the other hand are prefixed with the following keywords:



\- pk\_live\\\_

\- sk\_live\\\_



\# Basic Auth



Authentication to the API is performed via \[HTTP Basic Auth](http://en.wikipedia.org/wiki/Basic\_access\_authentication).



You should send the Basic authentication scheme with the following fields:



\- Username: \\<your\_api\_key>

\- Password: \\<EMPTY>



:::warning\[Important]

The password must be kept empty

:::



\## HTTPS



All API calls must be made over HTTPS; any API call made over HTTP will be rejected.



\## Example



Here is an example of the \[List Payments](payments/01-create-payment.api.mdx) endpoint in different programming languages



<!-- //TODO:Change tabs with the openAPI -->



&#x20;       ```php

&#x20;       require 'vendor/autoload.php'; // Make sure Guzzle is installed via Composer



&#x20;       use GuzzleHttp\\Client;



&#x20;       $client = new Client();



&#x20;       $response = $client->get('https://api.moyasar.com/v1/payments', \[

&#x20;       'auth' => \['sk\_test\_123', ''],

&#x20;       ]);



&#x20;       echo $response->getBody()->getContents();

&#x20;       ```



&#x20;       ```ruby

&#x20;       # frozen\_string\_literal: true



&#x20;       require 'http'



&#x20;       HTTP.basic\_auth(user: 'sk\_test\_123', pass: '')

&#x20;       .get('https://api.moyasar.com/v1/payments')

&#x20;       ```



&#x20;       ```java

&#x20;       String url = "https://api.moyasar.com/v1/payments";

&#x20;       String username = "sk\_test\_123";

&#x20;       String password = "";



&#x20;       String credentials = username + ":" + password;

&#x20;       String encodedCredentials = java.util.Base64.getEncoder().encodeToString(credentials.getBytes());



&#x20;       HttpClient client = HttpClient.newHttpClient();

&#x20;       HttpRequest request = HttpRequest.newBuilder()

&#x20;               .uri(URI.create(url))

&#x20;               .header("Authorization", "Basic " + encodedCredentials)

&#x20;               .build();



&#x20;       HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());



&#x20;       System.out.println(response.body());

&#x20;       ```



&#x20;       ```python



&#x20;       url = 'https://api.moyasar.com/v1/payments'

&#x20;       response = requests.get(url, auth=('sk\_test\_123', ''))



&#x20;       print(response.text)

&#x20;       ```



&#x20;       ```js

&#x20;       const axios = require('axios');



&#x20;       let config = {

&#x20;       method: 'get',

&#x20;       url: 'https://api.moyasar.com/v1/payments',

&#x20;       auth: {

&#x20;        username: "sk\_test\_123",

&#x20;        password: ""

&#x20;      }

&#x20;    };

&#x20;       axios.request(config)

&#x20;           .then((response) => {

&#x20;             console.log(response.data);

&#x20;           })

&#x20;           .catch((error) => {

&#x20;             console.log(error);

&#x20;          });

&#x20;       ```



&#x20;       ```shell

&#x20;       curl https://api.moyasar.com/v1/payments -u sk\_test\_123:

&#x20;       ```



&#x20;       ```csharp

&#x20;       using (var client = new HttpClient())

&#x20;       {

&#x20;           string url = "https://api.moyasar.com/v1/payments";

&#x20;           string username = "sk\_test\_123";

&#x20;           string password = "";



&#x20;           var byteArray = Encoding.ASCII.GetBytes($"{username}:{password}");

&#x20;           client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Basic", Convert.ToBase64String(byteArray));



&#x20;           var response = await client.GetStringAsync(url);



&#x20;           Console.WriteLine(response);

&#x20;       }

&#x20;       ```



:::tip

You must replace `sk\_test\_123` with your API key.

:::



\---



\## Errors



Moyasar uses conventional HTTP response codes to indicate the success or failure of an API request.



:::tip

&#x20;In general, codes in the 2xx range indicate success, codes in the 4xx range indicate an error that failed because of the information provided (e.g., a required parameter was omitted, a charge failed, etc.), and codes in the 5xx range indicate an error with Moyasar’s servers (these should be rare).

:::



Not all errors map cleanly onto HTTP response codes, however. When a request is valid but does not complete successfully (e.g., a credit card is declined by the bank), we return the normal 201 success code with the payment `status` set to `failed` and the reason in `source.message` and `source.response\_code`. See \[Payment Errors](../guides/references/payment-errors.md) and \[Response Codes](../guides/references/gateway-response-codes.md).



\# HTTP status code



The Moyasar API uses the following error codes:



| Error Code | Meaning                                                                                   |

| ---------- | ----------------------------------------------------------------------------------------- |

| 200        | OK – Everything worked as expected                                                        |

| 400        | Bad Request – The request was unacceptable, often due to missing a required parameter     |

| 401        | Unauthorized – No valid API key was provided                                              |

| 403        | Forbidden – credentials not enough to access resources                                    |

| 404        | Not Found – The requested resource doesn’t exist                                          |

| 405        | Method Not Allowed – Entity not activated to use live account                             |

| 429        | Too Many Requests – Too many requests hit the API too quickly.                            |

| 500        | Internal Server Error – We had a problem with our server. Try again later.                |

| 503        | Service Unavailable – We are temporarily offline for maintenance. Please try again later. |



\# Moyasar Errors



\## Invalid API Key Authentication Error



```json

HTTP/1.1 401

Unauthorized



{  "type": "authentication\_error",

&#x20;  "message": "Invalid authorization credentials",

&#x20;  "errors": null

}

```



\## Validation Error



Most endpoints, including `POST /v1/payments`, validate request parameters before doing anything else and return a `validation\_error` when they fail:



```json

HTTP/1.1 400

Bad Request



{

&#x20; "type": "validation\_error",

&#x20; "message": "Data validation failed",

&#x20; "errors": { "amount": \["The value must be an integer."] }

}

```



Some validations are reported as `invalid\_request\_error` instead:



```json

HTTP/1.1 400

Bad Request



{

&#x20; "type": "invalid\_request\_error",

&#x20; "message": "Validation Failed",

&#x20; "errors": { "amount": \["must be an integer"] }

}

```



\## Record Not Found Error



```json

HTTP/1.1 404

Not Found



{

&#x20; "type": "record\_not\_found",

&#x20; "message": "The Payment record you were looking for was not found",

&#x20; "errors": null

}

```



Each error response will contain a message attribute describing the reason shortly. For some error types, there might be a detailed errors attribute that lists and details more information.



The following table summarizes the main error types returned from API. Some endpoints also return a more specific `type` for a business rule that failed (for example `invalid\_request` or `used\_given\_id`), with a `message` explaining it. Handle any type not listed here using the HTTP status code:



| Type                     | Meaning                                                                                                  |

| ------------------------ | -------------------------------------------------------------------------------------------------------- |

| `validation\_error`       | The request included invalid or missing parameters. See `errors` for each field.                         |

| `invalid\_request\_error`  | The request included invalid parameters.                                                                 |

| `authentication\_error`   | You didn't authenticate yourself correctly, check our guide on \[Authentication](./authentication.mdx)     |

| `record\_not\_found`       | The requested resource doesn't exist.                                                                    |

| `rate\_limit\_error`       | Too many requests hit the API too quickly.                                                               |

| `account\_inactive\_error` | Your Account hasn't been activated to accept real payments, contact our sales team for more information. |

| `api\_error`              | API errors cover any other type of problem. API errors should be rare.                                   |



A declined or failed payment is not an API error: the request returns `201` with the payment `status` set to `failed`. See \[Payment Errors](../guides/references/payment-errors.md).



\---



\## Idempotency



\## Introduction



Idempotency is a concept that means performing an action multiple times has the same effect as performing it once. In other words, no matter how many times the operation is repeated, the outcome remains unchanged after the first execution.



It is crucial for building reliable and robust systems, especially in distributed environments where requests might be retried automatically due to timeouts or failures.



Moyasar provides a simple solution that you can adapt to ensure your payment creation requests are idempotent. Therefore, in the case of network issues, you can safely retry creating payments without the risk of duplicate charges to your customers.



\## Common Scenario - No Idempotency



In the case where idempotency is not supported, suppose you are sending the following payment creation request:



```json

{

&#x20; "amount": 100,

&#x20; "callback\_url": "http://payments.local",

&#x20; "description": "card",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "number": "4111111111111111",

&#x20;   "name": "John Doe",

&#x20;   "cvc": "113",

&#x20;   "month": "3",

&#x20;   "year": "2035"

&#x20; }

}

```



You should receive either:



\- a `201` response to indicate that the payment has been processed (either `initiated`, `failed`, or `paid`)

\- a `4xx` response to indicate a client-side error.

\- a `5xx` response to indicate that something somewhere went wrong.



The first two responses convey what happened to the payment request. You can decide what to do next.



However, the third one doesn't exactly tell what happened. There are multiple scenarios associated with the payment:



\- \*\*Processed\*\*: The amount has been deducted from the customer. If you retry again, the customer will be double charged.

\- \*\*Not Processed\*\*: The amount has not been deducted from the customer. If you retry again, the customer will not "feel" the service disturbance.



Overall, you will never know the conclusion in a timely manner to decide what to do next.



\## Common Scenario - With Idempotency



Moyasar supports payment creation idempotency by allowing you to provide a `given\_id` key with a value of a `uuid` (v4 is recommended) in the payment creation request. You will need to generate it from your side.



\*\*Request\*\*



```json

{

&#x20; "given\_id": "a1168bd1-47a4-4b97-8a50-dd5caaccacf2",

&#x20; "amount": 100,

&#x20; "callback\_url": "http://payments.local",

&#x20; "description": "card",

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "number": "4111111111111111",

&#x20;   "name": "John Doe",

&#x20;   "cvc": "113",

&#x20;   "month": "3",

&#x20;   "year": "2035"

&#x20; }

}

```



\*\*Response\*\*



```json

{

&#x20;   "id": "a1168bd1-47a4-4b97-8a50-dd5caaccacf2",

&#x20;   "status": "initiated",

&#x20;   "amount": 100,

&#x20;   ...

&#x20;   "source": {

&#x20;       ...

&#x20;   }

}

```



The ID of the created payment will be the same one you have provided in the `given\_id`.



This simple yet powerful feature enables you to safely retry creating the payment for multiple times if you get a `5xx` response.



\- If the payment is already processed by the first request, you will get the same successful response you should have gotten before.

\- If the payment wasn't processed yet, it will be processed as if it has been received for the first time.



Therefore, your customers are shielded from any potential networks issues - No duplicate charges with multiple retries.



:::info

If you ever send the same `given\_id` value for different payments, you will receive a `400` response with the error type `used\_given\_id`.

:::



\## When To Retry Payment Creation



You should retry creating the payment in the following cases:



\- When you receive a `5xx` response when creating a new payment.

\- When you have a network error.

\- When you get a timeout error (open, read, or write).



\## Payout Idempotency



Payout creation supports the same `given\_id` key. Use it to safely retry sending money without paying the same beneficiary twice.



\*\*Endpoint:\*\* `POST /v1/payouts`



\*\*Authentication:\*\* Secret key



```json title="POST /v1/payouts"

{

&#x20; "given\_id": "b5a1c3e2-7f4d-4c1a-9e8b-2d6f0a9c4e11",

&#x20; "source\_id": "ceb461ea-3f35-4027-b20a-beb89f5ee574",

&#x20; "amount": 100,

&#x20; "purpose": "personal",

&#x20; "destination": {

&#x20;   "type": "wallet",

&#x20;   "mobile": "0555555555"

&#x20; }

}

```



```bash title="POST /v1/payouts"

curl -X POST https://api.moyasar.com/v1/payouts \\

&#x20; -u sk\_test\_YOUR\_SECRET\_KEY: \\

&#x20; -H "Content-Type: application/json" \\

&#x20; -d '{

&#x20;   "given\_id": "b5a1c3e2-7f4d-4c1a-9e8b-2d6f0a9c4e11",

&#x20;   "source\_id": "ceb461ea-3f35-4027-b20a-beb89f5ee574",

&#x20;   "amount": 100,

&#x20;   "purpose": "personal",

&#x20;   "destination": {

&#x20;     "type": "wallet",

&#x20;     "mobile": "0555555555"

&#x20;   }

&#x20; }'

```



The ID of the created payout will be the `given\_id` you provided.



\- If you retry with the same `given\_id`, the same payout account, and the same `amount`, `currency`, and destination (`type`, `mobile`, and `iban`), you get the existing payout back. No new payout is created or sent.

\- If you send a `given\_id` that was already used for a payout with different details, you receive a `400` response with the error type `used\_given\_id`.



:::tip

Generate one `given\_id` for each payout you intend to send, for example one per order, and store it before sending the request. Reuse it for every retry of that payout. A new `given\_id` means a new payout.

:::



\### Bulk Payouts



`POST /v1/payouts/bulk` accepts a `given\_id` on each payout in the `payouts` array. Each `given\_id` must be unique within the request.



\- If every payout in a retried request has a `given\_id` that matches an existing payout, you get the existing payouts back. Nothing new is created.

\- If only some of the `given\_id` values were used before, or one of them was used with different details, the whole request is rejected with a `400` response and the error type `used\_given\_id`. No payouts are created.



\## When To Retry Payout Creation



You should retry creating the payout, with the same `given\_id`, in the following cases:



\- When you receive a `5xx` response when creating a new payout.

\- When you have a network error.

\- When you get a timeout error (open, read, or write).



A payout that was created successfully but is still `initiated` is being processed. Don't create a new payout for it; wait for it to reach a final status.



\---



\## Metadata



\## Introduction



Metadata is a key/value object that can be attached to \*\*Payments\*\*, \*\*Invoices\*\*, \*\*Payouts\*\*, and \*\*Tokens\*\*.



You can specify up to \*\*30 keys\*\*, with key names up to \*\*40 characters long\*\* and values up to \*\*500 characters long.\*\*



\## Use cases



Metadata is useful for storing additional, structured information on an object. For example, you could store your user’s \*\*full name\*\*, \*\*email\*\*, and \*\*internal order id\*\*.



:::warning\[Important]

Do not store any sensitive information (bank account numbers, card details, etc.) as metadata.

:::



Moyasar doesn't use metadata to authorize or decline a charge—but you can use our \[list payment](payments/03-list-payments.api.mdx) and \[list invoices](invoices/03-list-invoice.api.mdx). endpoints to filter by metadata.



```shell title='Curl Request'

curl https://api.moyasar.com/v1/payments \\

&#x20; -u sk\_test\_5cD409HqwpoOIDjqOPJPd: \\

&#x20; -d "metadata\[order\_id]"=1000

```



```json title='Success Response'

{

&#x20; "id": "760878ec-d1d3-5f72-9056-191683f55872",

&#x20; "status": "paid",

&#x20; "amount": 60000,

&#x20; "fee": 1580,

&#x20; "currency": "SAR",

&#x20; "refunded": 0,

&#x20; "refunded\_at": null,

&#x20; "captured": 0,

&#x20; "captured\_at": null,

&#x20; "voided\_at": null,

&#x20; "description": null,

&#x20; "amount\_format": "600 SAR",

&#x20; "fee\_format": "15.80 SAR",

&#x20; "refunded\_format": "0.00 SAR",

&#x20; "captured\_format": "0.00 SAR",

&#x20; "invoice\_id": "9785ba96-a1be-5b13-a281-b27a4a6dad39",

&#x20; "ip": null,

&#x20; "callback\_url": null,

&#x20; "created\_at": "2016-05-11T17:04:17.000Z",

&#x20; "updated\_at": "2016-05-12T17:04:19.633Z",

&#x20; "metadata": {

&#x20;   "order\_id": 1000,

&#x20;   "full\_name": "Saleh Mohammed Ali"

&#x20; },

&#x20; "source": {

&#x20;   "type": "creditcard",

&#x20;   "company": "visa",

&#x20;   "name": "Saleh Ali",

&#x20;   "number": "XXXX-XXXX-XXXX-1111",

&#x20;   "message": null,

&#x20;   "transaction\_url": null,

&#x20;   "gateway\_id": "moyasar\_cc\_ce1iUidxhxhdbz74257S891wvW",

&#x20;   "reference\_number": "125478454231"

&#x20; }

}

```



\## Unsetting Keys



Individual keys can be unset by sending them an empty value. All keys can be unset by sending an empty value to metadata.



\---



\## Request Apple Pay Session



This section describes API endpoints related to the Apple Pay Web Merchant Registration feature which allows you to use Apple Pay without an Apple Developer account, to learn more please visit \[Apple Pay Web Merchant Registration.](../../../guides/apple-pay/web-registration.mdx)



To learn more about the field `validation\_url` you can check this link \[here.](../../../guides/apple-pay/apple-pay-web.md)



&#x20;           ```shell

&#x20;           curl --location --request GET 'https://api.moyasar.com/v1/applepay/initiate' \\

&#x20;           --header 'Accept: application/json' \\

&#x20;           --data-raw

&#x20;           '{"validation\_url":"string","display\_name":"string","domain\_name":"string","publishable\_api\_key":"string"}'

&#x20;           ```



&#x20;           ```js

&#x20;           var request = require('request');

&#x20;           var options = {

&#x20;           method: 'GET',

&#x20;           url: 'https://api.moyasar.com/v1/applepay/initiate',

&#x20;           headers: {

&#x20;           Accept: 'application/json',

&#x20;       },

&#x20;           body: '{"validation\_url":"string","display\_name":"string","domain\_name":"string","publishable\_api\_key":"string"}',

&#x20;       };



&#x20;           request(options, function (error, response) {

&#x20;           if (error) throw new Error(error);

&#x20;           console.log(response.body);

&#x20;       });

&#x20;           ```



&#x20;           ```javascript

&#x20;           var myHeaders = new Headers();

&#x20;           myHeaders.append('Accept', 'application/json');



&#x20;           var raw =

&#x20;           '{"validation\_url":"string","display\_name":"string","domain\_name":"string","publishable\_api\_key":"string"}';



&#x20;           var requestOptions = {

&#x20;           method: 'GET',

&#x20;           headers: myHeaders,

&#x20;           body: raw,

&#x20;           redirect: 'follow',

&#x20;       };



&#x20;           fetch('https://api.moyasar.com/v1/applepay/initiate', requestOptions)

&#x20;           .then((response) => response.text())

&#x20;           .then((result) => console.log(result))

&#x20;           .catch((error) => console.log('error', error));

&#x20;           ```



&#x20;       ```python



&#x20;       url = "https://api.moyasar.com/v1/applepay/initiate"

&#x20;       payload =

&#x20;       "{\\"validation\_url\\":\\"string\\",\\"display\_name\\":\\"string\\",\\"domain\_name\\":\\"string\\",\\"publishable\_api\_key\\":\\"string\\"}"

&#x20;       headers = {

&#x20;       'Accept': 'application/json'}

&#x20;       response = requests.request("GET", url, headers=headers, data=payload)

&#x20;       print(response.text)

&#x20;       ```



&#x20;        ```ruby

&#x20;        require "uri"

&#x20;        require "net/http"



&#x20;        url = URI("https://api.moyasar.com/v1/applepay/initiate")



&#x20;        https = Net::HTTP.new(url.host, url.port)

&#x20;        https.use\_ssl = true



&#x20;        request = Net::HTTP::Get.new(url)

&#x20;        request\["Accept"] = "application/json"

&#x20;        request.body = "{\\"validation\_url\\":\\"string\\",\\"display\_name\\":\\"string\\",\\"domain\_name\\":\\"string\\",\\"publishable\_api\_key\\":\\"string\\"}"

&#x20;        response = https.request(request)

&#x20;        puts response.read\_body

&#x20;        ```



\### Responses



&#x20;       ```json

&#x20;       {

&#x20;           "epochTimestamp": 1644243430675,

&#x20;           "expiresAt": 1644247030675,

&#x20;           "merchantSessionIdentifier": "EF334EB8210299B3CD81C0AE7D6FEEDE2B0\_3FD2C4951CBFE075F51A23BB5B0CB45AB0A31BC6E594A65D61763016E5C0EE85",

&#x20;           "nonce": "56a10696",

&#x20;           "merchantIdentifier": "7D7A4951B6E30E2FF0629B0ED9A875CE9BC72FD37F960AC231965050F9CB1AB0",

&#x20;           "domainName": "example.com",

&#x20;           "displayName": "example.com",

&#x20;           "signature": "094a9f8aa94e8a9ad788a6fa6c5e96744dc23ebb29b6699c9f2b974d9387989991df73bc8e97c2874450d3daa251b30fec499fcb671d63f6784ee58d2e0038446aedf06ea3cfb62f33b82f69ca21430a951da78f90d5721ee5bc8c8f62ff4c24a8ff72340ce501a24d9b6fd8fb086cb85d9f4137dee93f32fa5c208dceb97cb4af48196245cc39a69c4fefa5c3d83b42be0ef1ce3259813bea17fa643d481dfc28aefe4f698ae74410d7bd941a9239d348e5e486406d0a09c7744e5a51d5114c72b65dde23d6b8a4bebe07c4d5c24590fd8f92e58b27827a4ee148d46ab60fecd14e4e2dd955f79187609779ba65c018683f1fd0ec127062deb76c47306a5f02ed2239f49a56e89552e279399c6705c6b7d3ca5763551475a7814ebda80bc98f344ad71680299d01f6f5d354f92dd526167bedf80d1d823c139b556386d647c4164b697cb9d1d3b3a2b9110e5b3ede120d70d980eadcebd357589deb738c4ab3249ad5a5e3771666236d014ca7d2bc9e0ef28f191e500e44a45eb8b5a3a05636a814a4ffa49b0b2ae593e53226c5fff70c0ba3e7312e561a00907702cc1997ea5e7479c16c46610f1e78ed5047037841198eb94d0cfc82ad3ef04c18467e188251523e45a506e15a7c15ee3ac1862c6beee4020bb418b136df243af69f8bd6e72b9e880a3f0de28a6ddb292abcf941048c82d84807d4ef17ba404424ddaf6e45ba9e293c8e4622f8a160877a9905bcc68c694aa6631e9b4c7f0d769ad836c2134fe43811c149aa397c29ad49b42eb1ba11f388e78706b940c1bed035f3f1f2b2d9fe0519b1a7bb48019d49e42c452eb23727d7a0f085f411589e28f9cd060923d472bff02f251dba44e2d949c2b27541f276fe412809f1a04bd34c9422fa1c7143be9fc1ca6241727e96b8d2e0521c851fa58d97d14db6469411f9006e07a2cc0cd1537cf403ad6f93b782a56f90689759addb48d644d40cb5674e75555b959ee5bae8c97b3b101e85651325bb63ba7ab236ced1571fa659d59f485f6fe2250ee85e4516663f08ee9e6a48dc949f375e82a36eebdb759211dcb6a8c5aa21797afeba230c66d037a381d7918d8cf8a153f19be6317edbafd5eb3d730fdadbe6560e99be3693824f307aef2f2ff4917a71cdbeba6f9ce1e443c216705939f97244108af5c3cd07e528670fde030e8beda7a2f859cd252efac90140f3ac812ac4703cdcbdfd41d150f7fd250f89bd3a9c7bf56e98b03b3b51f3f92284698ad9cc88d4f8d0f81cb2b74e12b1e34716f26cb8ed0009a4d6ac04acebbc8c7b6a89472bc753c66ab8e63d39da63f4b36e77e96fa4049137a3bf904a65177e55564231df514261d56c6fc1aa63a673e7821c49c5675944303f92c982c0dfbc79633eeb84ff48235050f513df1949ddad4a2b4592d5b43ed617e3e59ef408d0b1d7974d6966bc90a2c8810c52cddb7f685a34f2c78e9781270f50684b6f3faeb85deb56878893912579e085d545c602cdc4e77d7b64f652c84520f62028d2e29b4d3d229d22c80609451690ffd4e2e47fe4d894f4ec4bf16ceb41d36cf0a4d205a7a42c11bb7b7488c28f333044c13d5dbd55d1b63fcc01d85f37803a922fe8c7aeae4fdfc61fcb097b18d97c2541eb0ed6ffb1c83a69b152f0f778ab134690382ac152f1c01226dd9f697fa99ce6c06245b1b60c348e619736251aad59b85b13cbef5b8195b3cc7e5d5d7e23ab4dd901c7246946b207ea4423b7c8fe87f99303cbf37873c829d8e0e131bd85ab9bb30763f2ade9b2bc1f20bc2c921885d7d79c7477278bc65c8bbc1738b4fcdd68da28f5f5fefadd5aaf39f493306b3893766331c54cd4509107641ec183f6bc255a0c230106f07e56f1bb5828f941e4491f16379bc12145a5be5349c0fa98dd59e5dde057c5b7c91c3700afa875b23d724c5b7948949c9bc7e577db66ed65e54920d4428e576942c2acf1406f1a3e9c559a61389cefe5cfc3107dc95fd23c5d3d3b6c276f23b2150a3aa16f14e9f1f13a5766d245c7b9e9c5ef5e84d9889a6cfc075ae70bc76f8b15c794ae00125c5f3f00827f8749ec4c4c093595c84ed57a3462aa0c60d9269726fda8d702bb8c2ed7a2c0b231c22bea5cd86370432b5c721474576034d340c01083fc2a0b5e54c3b3ba7b90c799323d604327d86c0863d4fa4a13308fff73cae96705e5724f892c44457861bd39da2b9936ff0765f0d5da63fb2c2dae8752b252f9dc3821bb911caf996082a9a790126025fa520f9aba5cbd4be8043d6771d077fdce566ba4aff34fca240eaf21f8d8bc4e2bb87dfa22af4ef414d4dd09c1617f4e60c928ed795723f413be2ef31f9cd816c3bf34eba87a819b46f2fe4cdcca3fe7b5d3d6fb1138c03e63ffc7b8f9e8492cad3a1302f2ac9d766d75e446f5e6276172aed681603b57fd15963f311a9cf538eb9cff8f93ab026fb15a398e5e0cb06cbcf9c494f5a7c0a0d8bc2b52b74766444eb882980cc6d8b3fd4232aa4fbc4156f86344ff0689a048760e0a52ade31b177f5aeeec825d6a4eaa86bf85a62d4bf0ce56c3b7c890d2d44af386e1539cf7c5c6b960a39246e3e0a025be12ca63c6ea069ae618934c16ebebfe934312a4052742e88152839df715673101df7977c0033d3ce0f71ac8d388f8a26edcfdc9d4c1137f757a7b2031f8c55725c0b442d781a8c0e6f22c4c988d59bcf3bf47dfaa4fb4879bc12c8cbc5696c102aeaf081e9df51e9469d04f5b2f44e8d7b2fbb839753df52264a0a57557a332180079dd6a4b67a397f1842782d89e3309acaacedcd3c9ccf9a888532e461221e1e2b2af370c1f502aed2ffee561beaf36b443bfe00db368b2330bc933f7f435a020fed0172f3fd85780bacb4143157d120c66027e205d7adf81a31c77b7659c1ccfbf302cb6994872544cbebc6ff23524ab0307c8c41fafebb0f54df9c5d9ac3a85bf83420362a0fd8b4d34fc8a7ba2229e7b466f8c4ba2579330d383f54a893b3807b49334862d3ee2629028dc0fa6a6d1577cff85c1e16b7a5824f3b100fdcf461304f142c07a85a9e3ec8bb93a7a3a05a3c11abe9a4fe9989f0cc3325df662816e77dccad76e1f40414952be0dfd9f9c623a90ca596b5329",

&#x20;           "operationalAnalyticsIdentifier": "example.com:A696778BCC669B5DFCFF16ABAC506C8817D3FA841C7CCA6793A69E31C54DEF21",

&#x20;           "retries": 0

&#x20;       }

&#x20;       ```



&#x20;       ```json

&#x20;       // Domain registration file is missing at the path:

&#x20;       // https://yourdomain.com.well-known/apple-developer-merchantid-domain-association



&#x20;       {

&#x20;           "type": "invalid\_request\_error",

&#x20;           "message": "Validation Failed",

&#x20;           "errors": {

&#x20;               "Server responded with status 404"

&#x20;           }

&#x20;       }

&#x20;       ```





\---



\## Create Token(Tokens)



Generate a token for a given Mada or credit card, this request should be done from your frontend directly to Moyasar.\&#x20;



\### Code examples



```shell title='Curl Request'

curl -X POST https://api.moyasar.com/v1/tokens \\

&#x20;    -u pk\_test\_MrtwozLJAuFmLKWWSaRaoaLX: \\

&#x20;    -d name="Mohammed Ali" \\

&#x20;    -d number="4111111111111111" \\

&#x20;    -d month="09" \\

&#x20;    -d year="27" \\

&#x20;    -d cvc="911" \\

&#x20;    -d callback\_url="https://mystore.com/thanks" \\

```



\### Responses



&#x20;       ```json

&#x20;       {

&#x20;           "id": "token\_x6okRgkZJrhgDHyqJ9zztW2X1k",

&#x20;           "status": "initiated",

&#x20;           "brand": "visa",

&#x20;           "funding": "credit",

&#x20;           "country": "US",

&#x20;           "month": "09",

&#x20;           "year": "2027",

&#x20;           "name": "Mohammed Ali",

&#x20;           "last\_four": "1111",

&#x20;           "metadata": null,

&#x20;           "message": null,

&#x20;           "verification\_url": "VERIFICATION\_URL",

&#x20;           "created\_at": "2023-08-23T12:12:55.857Z",

&#x20;           "updated\_at": "2023-08-23T12:12:55.857Z"

&#x20;       }

&#x20;       ```



&#x20;       ```json

&#x20;       {

&#x20;           "message": "Ain't no cake like that."

&#x20;       }

&#x20;       ```





\---



\## Delete Token



To Delete an individual token, you only need to provide the token’s unique ID.



```shell title='Curl Request'

&#x20;curl -X "DELETE" \\

&#x20;-u sk\_test\_MrtwozLJAuFmLKWWSaRaoaLX: \\

&#x20;"https://api.moyasar.com/v1/tokens/token\_x6okRgkZJrhgDHyqJ9zztW2X1k"

```



\### Responses



```json title='Error Response'

{

&#x20; "type": "api\_error",

&#x20; "message": "Object not found",

&#x20; "errors": null

}

```



\---



\## Fetch Token



To fetch an individual token, you only need to provide the token’s unique ID.



```shell title='Curl Request'

curl -X GET \\

&#x20;    -u sk\_test\_MrtwozLJAuFmLKWWSaRaoaLX: \\

&#x20;    "https://api.moyasar.com/v1/tokens/token\_x6okRgkZJrhgDHyqJ9zztW2X1k"

```



\### Responses



&#x20;       ```json

&#x20;       {

&#x20;           "id": "token\_x6okRgkZJrhgDHyqJ9zztW2X1k",

&#x20;           "status": "initiated",

&#x20;           "brand": "visa",

&#x20;           "funding": "credit",

&#x20;           "country": "US",

&#x20;           "month": "09",

&#x20;           "year": "2027",

&#x20;           "name": "Mohammed Ali",

&#x20;           "last\_four": "1111",

&#x20;           "metadata": null,

&#x20;           "message": null,

&#x20;           "verification\_url": null,

&#x20;           "created\_at": "2023-08-23T12:12:55.857Z",

&#x20;           "updated\_at": "2023-08-23T12:12:55.857Z"

&#x20;       }

&#x20;       ```



&#x20;       ```json

&#x20;       {

&#x20;           "type": "api\_error",

&#x20;           "message": "Object not found",

&#x20;           "errors": null

&#x20;       }

&#x20;       ```





\---



\## Token Object



| Attribute        | Type   | Description                                |

| ---------------- | ------ | ------------------------------------------ |

| id               | string | token’s unique ID.                         |

| status           | string | token status. (default: initiated)         |

| brand            | string | card’s brand. \\\[visa, master, mada, amex, unionpay]  |

| funding          | string | card’s funding type. \\\[credit, debit]      |

| country          | string | card’s issuing country                     |

| month            | string | card’s expiration month                    |

| year             | string | card’s expiration year                     |

| name             | string | cardholder name                            |

| last\_four        | string | card’s last 4 digits                       |

| verification\_url | string | 3D secure verification proccess URL.       |

| metadata         | object | metadata object (default: null)            |

| created\_at       | string | creation timestamp in ISO 8601 format.     |

| updated\_at       | string | modification timestamp in ISO 8601 format. |



\---



\## Token Status Reference



| Status    | Description                                                                                                          |

| --------- | -------------------------------------------------------------------------------------------------------------------- |

| initiated | First status of a token. It indicates that the token has been created but the cardholder didn't verify his card yet. |

| active    | The token reaches this status when the cardholder verifies the card by completing the verification process.          |

| inactive  | The token reaches this status when card verification failed or when the card expires.                                |



\---



\## List Transfer Lines



This API enables you to list all lines for a given transfer (settlement) that has been performed for your account.



:::tip

This API is only available for Moyasar \*\*aggregation\*\* merchants.

:::



\## Authentication



This API requires your secret API key in order to be used, learn more here \[Authentication](../../authentication.mdx).



\## Pagination



This API supports pagination. It only returns `40` items at a time.



To list the second page of payouts, please use the `page` query parameters to specify the page number.



\### List all lines for a given transfer



```shell title='Request'

curl https://apimig.moyasar.com/v1/transfers/3a6dcbc4-f93e-5b22-86ff-a40b11a207ea/lines \\

\--header 'Authorization: Basic c2tfdGVzdF8xMjM6'

```



&#x20;       ```php

&#x20;       <?php



&#x20;       require 'vendor/autoload.php'; // Make sure to include the GuzzleHTTP library



&#x20;       use GuzzleHttp\\Client;



&#x20;       $client = new Client();



&#x20;       $response = $client->request('GET', 'https://apimig.moyasar.com/v1/transfers/3a6dcbc4-f93e-5b22-86ff-a40b11a207ea/lines', \[

&#x20;       'auth' => \['sk\_test\_123', ''], // Replace 'sk\_test\_123' with your actual username

&#x20;       ]);



&#x20;       echo $response->getBody();

&#x20;       ```



&#x20;       ```ruby

&#x20;       require 'http'



&#x20;       response = HTTP

&#x20;       .basic\_auth(user: 'sk\_test\_123', pass: '')

&#x20;       .get('https://apimig.moyasar.com/v1/transfers/3a6dcbc4-f93e-5b22-86ff-a40b11a207ea/lines')



&#x20;       puts response.body

&#x20;       ```



&#x20;       ```python



&#x20;       url = 'https://apimig.moyasar.com/v1/transfers/3a6dcbc4-f93e-5b22-86ff-a40b11a207ea/lines'

&#x20;       auth = ('sk\_test\_123', '')  # Replace 'sk\_test\_123' with your actual username and leave the second parameter as an empty string



&#x20;       response = requests.get(url, auth=auth)



&#x20;       print(response.text)

&#x20;       ```



&#x20;       ```csharp

&#x20;       string url = "https://apimig.moyasar.com/v1/transfers/3a6dcbc4-f93e-5b22-86ff-a40b11a207ea/lines";

&#x20;       string username = "sk\_test\_123"; // Replace 'sk\_test\_123' with your actual username

&#x20;       string password = "";



&#x20;       using (HttpClient client = new HttpClient())

&#x20;       {

&#x20;           client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", Convert.ToBase64String(Encoding.ASCII.GetBytes($"{username}:{password}")));



&#x20;           HttpResponseMessage response = client.GetAsync(url).Result;



&#x20;           if (response.IsSuccessStatusCode)

&#x20;       {

&#x20;           string result = response.Content.ReadAsStringAsync().Result;

&#x20;           Console.WriteLine(result);

&#x20;       }

&#x20;           else

&#x20;       {

&#x20;           Console.WriteLine("Error: " + response.StatusCode);

&#x20;       }

&#x20;       }

&#x20;       ```



&#x20;       ```java

&#x20;       String url = "https://apimig.moyasar.com/v1/transfers/3a6dcbc4-f93e-5b22-86ff-a40b11a207ea/lines";

&#x20;       String username = "sk\_test\_123"; // Replace 'sk\_test\_123' with your actual username

&#x20;       String password = "";



&#x20;       String encodedCredentials = Base64.getEncoder().encodeToString((username + ":" + password).getBytes(StandardCharsets.UTF\_8));



&#x20;       HttpClient httpClient = HttpClient.newHttpClient();



&#x20;       HttpRequest request = HttpRequest.newBuilder()

&#x20;       .uri(URI.create(url))

&#x20;       .header("Authorization", "Basic " + encodedCredentials)

&#x20;       .GET()

&#x20;       .build();



&#x20;       HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());



&#x20;       if (response.statusCode() == 200) {

&#x20;           System.out.println(response.body());

&#x20;       } else {

&#x20;           System.out.println("Error: " + response.statusCode());

&#x20;       }

&#x20;       ```



&#x20;       ```javascript

&#x20;       const axios = require('axios');



&#x20;       const url = 'https://apimig.moyasar.com/v1/transfers/3a6dcbc4-f93e-5b22-86ff-a40b11a207ea/lines';

&#x20;       const username = 'sk\_test\_123'; // Replace 'sk\_test\_123' with your actual username

&#x20;       const password = '';



&#x20;       const encodedCredentials = Buffer.from(`${username}:${password}`, 'utf-8').toString('base64');



&#x20;       axios

&#x20;       .get(url, {

&#x20;       headers: {

&#x20;       Authorization: `Basic ${encodedCredentials}`,

&#x20;   },

&#x20;   })

&#x20;       .then((response) => {

&#x20;       console.log(response.data);

&#x20;   })

&#x20;       .catch((error) => {

&#x20;       console.error('Error:', error.response.status);

&#x20;   });

&#x20;       ```



&#x20;       ```javascript

&#x20;       const url = 'https://apimig.moyasar.com/v1/transfers/3a6dcbc4-f93e-5b22-86ff-a40b11a207ea/lines';

&#x20;       const username = 'sk\_test\_123'; // Replace 'sk\_test\_123' with your actual username

&#x20;       const password = '';



&#x20;       const encodedCredentials = btoa(`${username}:${password}`);



&#x20;       fetch(url, {

&#x20;       method: 'GET',

&#x20;       headers: {

&#x20;       Authorization: `Basic ${encodedCredentials}`,

&#x20;   },

&#x20;   })

&#x20;       .then((response) => {

&#x20;       if (!response.ok) {

&#x20;       throw new Error(`Error: ${response.status}`);

&#x20;   }

&#x20;       return response.json();

&#x20;   })

&#x20;       .then((data) => {

&#x20;       console.log(data);

&#x20;   })

&#x20;       .catch((error) => {

&#x20;       console.error(error.message);

&#x20;   });

&#x20;       ```



\### Responses



&#x20;       ```json

&#x20;       {

&#x20;           "lines": \[

&#x20;       {

&#x20;           "payment\_id": "53e1ddbc-8280-51aa-9077-918dd3dff0bc",

&#x20;           "type": "payment",

&#x20;           "amount": 10000,

&#x20;           "fee": 0,

&#x20;           "tax": 0

&#x20;       },

&#x20;       {

&#x20;           "payment\_id": "3d4ac4ca-b601-5e38-a625-eb921cc8f5a3",

&#x20;           "type": "payment",

&#x20;           "amount": 10000,

&#x20;           "fee": 0,

&#x20;           "tax": 0

&#x20;       },

&#x20;       {

&#x20;           "payment\_id": "b7220786-23e1-5f9e-a763-219fbed8bda4",

&#x20;           "type": "payment",

&#x20;           "amount": 10000,

&#x20;           "fee": 0,

&#x20;           "tax": 0

&#x20;       },

&#x20;       {

&#x20;           "payment\_id": "1cc483de-7a05-55fa-8772-b8b864a031bf",

&#x20;           "type": "payment",

&#x20;           "amount": 10000,

&#x20;           "fee": 0,

&#x20;           "tax": 0

&#x20;       }

&#x20;           ],

&#x20;           "meta": {

&#x20;           "current\_page": 1,

&#x20;           "next\_page": 2,

&#x20;           "prev\_page": null,

&#x20;           "total\_pages": 3,

&#x20;           "total\_count": 100

&#x20;       }

&#x20;       }

&#x20;       ```



&#x20;       ```json

&#x20;       {

&#x20;           "type": "authentication\_error",

&#x20;           "message": "Invalid authorization credentials",

&#x20;           "errors": null

&#x20;       }

&#x20;       ```





\---



\## List Transfers



This API gives you the ability to list all transfers (settlements) that have been performed for your account.



:::tip

This API is only available for Moyasar aggregation merchants.

:::



\## Authentication



This API requires your secret API key in order to be used, learn more here \[Authentication](../../authentication.mdx).



\## Pagination



This API supports pagination. It only returns `40` items at a time.



To list the second page of payouts, please use the `page` query parameters to specify the page number.



\## List Transfers



&#x20;       ```shell

&#x20;       curl https://apimig.moyasar.com/v1/transfers \\

&#x20;       --header 'Authorization: Basic c2tfdGVzdF8xMjM6'

&#x20;       ```

&#x20;       ```php

&#x20;       <?php



&#x20;       require 'vendor/autoload.php'; // Make sure to include the GuzzleHTTP library



&#x20;       use GuzzleHttp\\Client;



&#x20;       $client = new Client();



&#x20;       $response = $client->request('GET', 'https://apimig.moyasar.com/v1/transfers', \[

&#x20;       'auth' => \['sk\_test\_123', ''], // Replace 'sk\_test\_123' with your actual username

&#x20;       ]);



&#x20;       echo $response->getBody();

&#x20;       ```



&#x20;       ```ruby

&#x20;       require 'http'



&#x20;       response = HTTP

&#x20;       .basic\_auth(user: 'sk\_test\_123', pass: '')

&#x20;       .get('https://apimig.moyasar.com/v1/transfers')



&#x20;       puts response.body

&#x20;       ```



&#x20;       ```Python



&#x20;       url = 'https://apimig.moyasar.com/v1/transfers'

&#x20;       auth = ('sk\_test\_123', '')  # Replace 'sk\_test\_123' with your actual username and leave the second parameter as an empty string



&#x20;       response = requests.get(url, auth=auth)



&#x20;       print(response.text)

&#x20;       ```



&#x20;       ```csharp

&#x20;       string url = "https://apimig.moyasar.com/v1/transfers";

&#x20;       string username = "sk\_test\_123"; // Replace 'sk\_test\_123' with your actual username

&#x20;       string password = "";



&#x20;       using (HttpClient client = new HttpClient())

&#x20;       {

&#x20;           client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", Convert.ToBase64String(Encoding.ASCII.GetBytes($"{username}:{password}")));



&#x20;           HttpResponseMessage response = client.GetAsync(url).Result;



&#x20;           if (response.IsSuccessStatusCode)

&#x20;       {

&#x20;           string result = response.Content.ReadAsStringAsync().Result;

&#x20;           Console.WriteLine(result);

&#x20;       }

&#x20;           else

&#x20;       {

&#x20;           Console.WriteLine("Error: " + response.StatusCode);

&#x20;       }

&#x20;       }

&#x20;       ```



&#x20;       ```java

&#x20;       String url = "https://apimig.moyasar.com/v1/transfers";

&#x20;       String username = "sk\_test\_123"; // Replace 'sk\_test\_123' with your actual username

&#x20;       String password = "";



&#x20;       String encodedCredentials = Base64.getEncoder().encodeToString((username + ":" + password).getBytes(StandardCharsets.UTF\_8));



&#x20;       HttpClient httpClient = HttpClient.newHttpClient();



&#x20;       HttpRequest request = HttpRequest.newBuilder()

&#x20;       .uri(URI.create(url))

&#x20;       .header("Authorization", "Basic " + encodedCredentials)

&#x20;       .GET()

&#x20;       .build();



&#x20;       HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());



&#x20;       if (response.statusCode() == 200) {

&#x20;           System.out.println(response.body());

&#x20;       } else {

&#x20;           System.out.println("Error: " + response.statusCode());

&#x20;       }

&#x20;       ```



&#x20;       ```js

&#x20;       const axios = require('axios');



&#x20;       const url = 'https://apimig.moyasar.com/v1/transfers';

&#x20;       const username = 'sk\_test\_123'; // Replace 'sk\_test\_123' with your actual username

&#x20;       const password = '';



&#x20;       const encodedCredentials = Buffer.from(`${username}:${password}`, 'utf-8').toString('base64');



&#x20;       axios

&#x20;       .get(url, {

&#x20;       headers: {

&#x20;       Authorization: `Basic ${encodedCredentials}`,

&#x20;   },

&#x20;   })

&#x20;       .then((response) => {

&#x20;       console.log(response.data);

&#x20;   })

&#x20;       .catch((error) => {

&#x20;       console.error('Error:', error.response.status);

&#x20;   });

&#x20;       ```



&#x20;       ```js

&#x20;       const url = 'https://apimig.moyasar.com/v1/transfers';

&#x20;       const username = 'sk\_test\_123'; // Replace 'sk\_test\_123' with your actual username

&#x20;       const password = '';



&#x20;       const encodedCredentials = btoa(`${username}:${password}`);



&#x20;       fetch(url, {

&#x20;       method: 'GET',

&#x20;       headers: {

&#x20;       Authorization: `Basic ${encodedCredentials}`,

&#x20;   },

&#x20;   })

&#x20;       .then((response) => {

&#x20;       if (!response.ok) {

&#x20;       throw new Error(`Error: ${response.status}`);

&#x20;   }

&#x20;       return response.json();

&#x20;   })

&#x20;       .then((data) => {

&#x20;       console.log(data);

&#x20;   })

&#x20;       .catch((error) => {

&#x20;       console.error(error.message);

&#x20;   });

&#x20;       ```



\### Responses



&#x20;       ```json

&#x20;       {

&#x20;           "transfers": \[

&#x20;       {

&#x20;           "id": "22745f84-c648-5d39-b81a-66066c293d54",

&#x20;           "recipient\_type": "Entity",

&#x20;           "recipient\_id": "3a83ae78-bcd9-51fe-bd23-69cdbc8b212f",

&#x20;           "currency": "SAR",

&#x20;           "amount": 120000,

&#x20;           "fee": 0,

&#x20;           "tax": 0,

&#x20;           "reference": "bank\_ref\_789",

&#x20;           "transaction\_count": 0,

&#x20;           "created\_at": "2023-02-11T08:06:54.000Z"

&#x20;       },

&#x20;       {

&#x20;           "id": "3a6dcbc4-f93e-5b22-86ff-a40b11a207ea",

&#x20;           "recipient\_type": "Entity",

&#x20;           "recipient\_id": "3a83ae78-bcd9-51fe-bd23-69cdbc8b212f",

&#x20;           "currency": "SAR",

&#x20;           "amount": 100000,

&#x20;           "fee": 0,

&#x20;           "tax": 0,

&#x20;           "reference": "bank\_ref\_123",

&#x20;           "transaction\_count": 4,

&#x20;           "created\_at": "2023-02-11T07:56:54.000Z"

&#x20;       }

&#x20;           ],

&#x20;           "meta": {

&#x20;           "current\_page": 1,

&#x20;           "next\_page": null,

&#x20;           "prev\_page": null,

&#x20;           "total\_pages": 1,

&#x20;           "total\_count": 2

&#x20;       }

&#x20;       }

&#x20;       ```



&#x20;       ```json

&#x20;       {

&#x20;           "type": "authentication\_error",

&#x20;           "message": "Invalid authorization credentials",

&#x20;           "errors": null

&#x20;       }

&#x20;       ```





\---



\## Show Transfer



Show Transfer API give you the ability fetch a single transfer (settlement) that has been made for your account.



:::tip

This API is only available for Moyasar aggregation merchants.

:::



\## Authentication



This API requries your secret API key in order to be used, learn more here \[Authentication](../../authentication.mdx).



\## Fetch a Transfer



&#x20;       ```shell

&#x20;       curl https://apimig.moyasar.com/v1/transfers/22745f84-c648-5d39-b81a-66066c293d54 \\

&#x20;       --header 'Authorization: Basic c2tfdGVzdF8xMjM6'

&#x20;       ```

&#x20;       ```php

&#x20;       <?php



&#x20;       require 'vendor/autoload.php'; // Make sure to include the GuzzleHTTP library



&#x20;       use GuzzleHttp\\Client;



&#x20;       $client = new Client();



&#x20;       $response = $client->request('GET', 'https://apimig.moyasar.com/v1/transfers/22745f84-c648-5d39-b81a-66066c293d54', \[

&#x20;       'auth' => \['sk\_test\_123', ''], // Replace 'sk\_test\_123' with your actual username

&#x20;       ]);



&#x20;       echo $response->getBody();

&#x20;       ```



&#x20;       ```ruby

&#x20;       require 'http'



&#x20;       response = HTTP

&#x20;       .basic\_auth(user: 'sk\_test\_123', pass: '')

&#x20;       .get('https://apimig.moyasar.com/v1/transfers/22745f84-c648-5d39-b81a-66066c293d54')



&#x20;       puts response.body

&#x20;       ```



&#x20;       ```python



&#x20;       url = 'https://apimig.moyasar.com/v1/transfers/22745f84-c648-5d39-b81a-66066c293d54'

&#x20;       auth = ('sk\_test\_123', '')  # Replace 'sk\_test\_123' with your actual username and leave the second parameter as an empty string



&#x20;       response = requests.get(url, auth=auth)



&#x20;       print(response.text)

&#x20;       ```



&#x20;       ```csharp

&#x20;       string url = "https://apimig.moyasar.com/v1/transfers/22745f84-c648-5d39-b81a-66066c293d54";

&#x20;       string username = "sk\_test\_123"; // Replace 'sk\_test\_123' with your actual username

&#x20;       string password = "";



&#x20;       using (HttpClient client = new HttpClient())

&#x20;       {

&#x20;           client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Basic", Convert.ToBase64String(Encoding.ASCII.GetBytes($"{username}:{password}")));



&#x20;           HttpResponseMessage response = client.GetAsync(url).Result;



&#x20;           if (response.IsSuccessStatusCode)

&#x20;       {

&#x20;           string result = response.Content.ReadAsStringAsync().Result;

&#x20;           Console.WriteLine(result);

&#x20;       }

&#x20;           else

&#x20;       {

&#x20;           Console.WriteLine("Error: " + response.StatusCode);

&#x20;       }

&#x20;       }

&#x20;       ```



&#x20;       ```java

&#x20;       String url = "https://apimig.moyasar.com/v1/transfers/22745f84-c648-5d39-b81a-66066c293d54";

&#x20;       String username = "sk\_test\_123"; // Replace 'sk\_test\_123' with your actual username

&#x20;       String password = "";



&#x20;       String encodedCredentials = Base64.getEncoder().encodeToString((username + ":" + password).getBytes(StandardCharsets.UTF\_8));



&#x20;       HttpClient httpClient = HttpClient.newHttpClient();



&#x20;       HttpRequest request = HttpRequest.newBuilder()

&#x20;       .uri(URI.create(url))

&#x20;       .header("Authorization", "Basic " + encodedCredentials)

&#x20;       .GET()

&#x20;       .build();



&#x20;       HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());



&#x20;       if (response.statusCode() == 200) {

&#x20;           System.out.println(response.body());

&#x20;       } else {

&#x20;           System.out.println("Error: " + response.statusCode());

&#x20;       }

&#x20;       ```



&#x20;       ```js

&#x20;       const url = 'https://apimig.moyasar.com/v1/transfers/22745f84-c648-5d39-b81a-66066c293d54';

&#x20;       const username = 'sk\_test\_123'; // Replace 'sk\_test\_123' with your actual username

&#x20;       const password = '';



&#x20;       fetch(url, {

&#x20;       method: 'GET',

&#x20;       headers: {

&#x20;       'Authorization': 'Basic ' + btoa(`${username}:${password}`)

&#x20;   },

&#x20;   })

&#x20;       .then(response => {

&#x20;       if (!response.ok) {

&#x20;       throw new Error(`Error: ${response.status}`);

&#x20;   }

&#x20;       return response.json();

&#x20;   })

&#x20;       .then(data => {

&#x20;       console.log(data);

&#x20;   })

&#x20;       .catch(error => {

&#x20;       console.error(error.message);

&#x20;   });

&#x20;       ```



\### Responses



&#x20;       ```json

&#x20;       {

&#x20;           "id": "22745f84-c648-5d39-b81a-66066c293d54",

&#x20;           "recipient\_type": "Entity",

&#x20;           "recipient\_id": "3a83ae78-bcd9-51fe-bd23-69cdbc8b212f",

&#x20;           "currency": "SAR",

&#x20;           "amount": 120000,

&#x20;           "fee": 0,

&#x20;           "tax": 0,

&#x20;           "reference": "bank\_ref\_789",

&#x20;           "transaction\_count": 0,

&#x20;           "created\_at": "2023-02-11T08:06:54.000Z"

&#x20;       }

&#x20;       ```



&#x20;       ```json

&#x20;       {

&#x20;           "type": "authentication\_error",

&#x20;           "message": "Invalid authorization credentials",

&#x20;           "errors": null

&#x20;       }

&#x20;       ```





\---



\## Fetch a Webhook Attempt



\# Fetch a webhook attempt



```shell title='Curl Request'

curl "https://api.moyasar.com/v1/webhooks/attempts/:id" -u "sk\_123:"

```



\### Responses



```json title='Success Response'

{

&#x20; "id": "29b479db-e72f-585c-b372-71879fcd413c",

&#x20; "webhook\_id": "0f952ef4-f796-5bf3-be44-1c617b40c793",

&#x20; "event\_id": "65a2b41b-b644-4792-a45d-f1c6f67846fe",

&#x20; "event\_type": "payment\_paid",

&#x20; "retry\_number": 1,

&#x20; "result": "success",

&#x20; "message": "Webhook message was delivered successfully",

&#x20; "response\_code": 200,

&#x20; "response\_headers": "{h\_foo:\\"h\_bar\\"}",

&#x20; "response\_body": "{foo:\\"bar\\"}",

&#x20; "created\_at": "2022-12-24T10:34:00.005Z"

}

```



\---



\## List all Webhook Attempts



\# List all Webhook attempts



```shell title='Curl Request'

curl "https://api.moyasar.com/v1/webhooks/attempts" -u "sk\_123:"

```



\### Responses



```json title='Success Response'

{

&#x20; "webhook\_attempts": \[

&#x20;   {

&#x20;     "id": "29b479db-e72f-585c-b372-71879fcd413c",

&#x20;     "webhook\_id": "0f952ef4-f796-5bf3-be44-1c617b40c793",

&#x20;     "event\_id": "65a2b41b-b644-4792-a45d-f1c6f67846fe",

&#x20;     "event\_type": "payment\_paid",

&#x20;     "retry\_number": 1,

&#x20;     "result": "success",

&#x20;     "message": "Webhook message was delivered successfully",

&#x20;     "response\_code": 200,

&#x20;     "response\_headers": "{h\_foo:\\"h\_bar\\"}",

&#x20;     "response\_body": "{foo:\\"bar\\"}",

&#x20;     "created\_at": "2022-12-24T10:34:00.005Z"

&#x20;   }

&#x20; ],

&#x20; "meta": {

&#x20;   "current\_page": 1,

&#x20;   "next\_page": null,

&#x20;   "prev\_page": null,

&#x20;   "total\_pages": 1,

&#x20;   "total\_count": 1

&#x20; }

}

```



\---



\## Available Webhooks



\### List Available Webhooks



List all of the available webhook events.



```shell title='Curl Request'

curl "https://api.moyasar.com/v1/webhooks/available\_events" -u "sk\_123:"

```



\### Responses



```json title='Success Response'

{

&#x20; "events": \[

&#x20;   "payment\_paid",

&#x20;   "payment\_failed",

&#x20;   "payment\_voided",

&#x20;   "payment\_authorized",

&#x20;   "payment\_captured",

&#x20;   "payment\_refunded",

&#x20;   "payment\_abandoned",

&#x20;   "payment\_verified",

&#x20;   "card\_auth\_authenticated",

&#x20;   "card\_auth\_failed"

&#x20; ]

}

```



:::note

Standalone 3D Secure is enabled only for selected merchants.

:::



\---



\## Create Webhook



This API endpoint enables you register webhooks and the events you would like to listen to. You can create a global event listener by omitting the event key, this will enable you listen to all of the currently available events and all the events to be added in the future.\&#x20;



```shell title='Curl Request'

curl -X POST https://api.moyasar.com/v1/webhooks \\

&#x20;    -u sk\_yourkey: \\

&#x20;    -H 'Content-Type: application/json'

&#x20;    -d '{

&#x20;          "http\_method": "post",

&#x20;           "url": "https://example.com/updatepayments",

&#x20;           "shared\_secret": "123"

&#x20;           "events": \[

&#x20;             "payment\_paid",

&#x20;             "payment\_failed"

&#x20;           ]

&#x20;        }'

```



If the response has `"verified": false`, the webhook doesn't receive events until you \[verify it](./verify-webhook.md).



\### Responses



```json title='Success Response'

{

&#x20; "id": "c4bc247d-5288-4673-9b40-39c082ac7fbb",

&#x20; "http\_method": "post",

&#x20; "url": "https://example.com/updatepayments",

&#x20; "created\_at": "2022-12-07T08:24:23.097Z",

&#x20; "events": \["payment\_paid", "payment\_failed"],

&#x20; "verified": true,

&#x20; "verified\_at": "2022-12-07T08:24:23.097Z"

}

```



\---



\## Delete Webhook



Get a webhook by its ID



```shell title='Curl Request'

curl -X DELETE https://api.moyasar.com/v1/webhooks/:id -u "sk\_123:"

```



\### Responses



```json title='Success Response'

{

&#x20; "message": "Webhook was deleted successfully"

}

```



\---



\## Fetch Webhook



Get a webhook by its ID



```shell title='Curl Request'

curl "https://api.moyasar.com/v1/webhooks/:id" -u "sk\_123:"

```



\### Responses



```json title='Success Response'

{

&#x20; "id": "c1307778-f112-4720-96c6-9e38fda601a2",

&#x20; "http\_method": "post",

&#x20; "url": "https://example.com",

&#x20; "created\_at": "2022-12-07T08:22:25.487Z",

&#x20; "events": \[

&#x20;   "payment\_paid",

&#x20;   "payment\_failed",

&#x20;   "payment\_voided",

&#x20;   "payment\_authorized",

&#x20;   "payment\_captured",

&#x20;   "payment\_refunded",

&#x20;   "payment\_abandoned",

&#x20;   "payment\_verified"

&#x20; ]

}

```



\---



\## List Webhooks



\# List webhooks



List all registered webhooks



```shell title='Curl Request'

curl "https://api.moyasar.com/v1/webhooks" -u "sk\_123:"

```



\### Responses



```json title='Success Response'

{

&#x20; "webhooks": \[

&#x20;   {

&#x20;     "id": "4f4ad1f3-720a-4fb5-9f2d-5eb0ea670450",

&#x20;     "http\_method": "post",

&#x20;     "url": "https://example.com/alpha",

&#x20;     "created\_at": "2022-12-07T08:23:18.087Z",

&#x20;     "events": \[

&#x20;       "payment\_paid",

&#x20;       "payment\_failed",

&#x20;       "payment\_voided",

&#x20;       "payment\_authorized",

&#x20;       "payment\_captured",

&#x20;       "payment\_refunded",

&#x20;       "payment\_abandoned",

&#x20;       "payment\_verified"

&#x20;     ]

&#x20;   },

&#x20;   {

&#x20;     "id": "c4bc247d-5288-4673-9b40-39c082ac7fbb",

&#x20;     "http\_method": "post",

&#x20;     "url": "https://example.com/alpha",

&#x20;     "created\_at": "2022-12-07T08:24:23.097Z",

&#x20;     "events": \["payment\_paid", "payment\_failed"]

&#x20;   }

&#x20; ]

}

```



\---



\## Verify Webhook



A webhook may need to be verified before it receives events. If it does, the \[Create Webhook](./create-webhook.md) response has `"verified": false`, and Moyasar sends a `webhook\_verification` event to the webhook's URL with a 6-digit code in `data.verification\_code`:



```json title='Verification event'

{

&#x20; "id": "7a1f0e3c-5d2b-4c8e-9f61-2b8d4f0a9c13",

&#x20; "type": "webhook\_verification",

&#x20; "created\_at": "2024-01-15T10:05:12Z",

&#x20; "secret\_token": "123",

&#x20; "account\_name": "My Store",

&#x20; "data": {

&#x20;   "webhook\_id": "c4bc247d-5288-4673-9b40-39c082ac7fbb",

&#x20;   "verification\_code": "482913"

&#x20; }

}

```



This event is sent once and isn't retried. If your server didn't receive it, request a new code with \[Resend Verification Code](#resend-verification-code).



Send the code back to verify the webhook. Until it's verified, the webhook receives no events, and they aren't delivered later either.



```shell title='Curl Request'

curl -X POST https://api.moyasar.com/v1/webhooks/:id/verify \\

&#x20;    -u sk\_yourkey: \\

&#x20;    -H 'Content-Type: application/json' \\

&#x20;    -d '{ "code": "482913" }'

```



The code is valid for 30 minutes. After 5 wrong codes, request a new one with \[Resend Verification Code](#resend-verification-code).



\### Responses



```json title='Success Response'

{

&#x20; "id": "c4bc247d-5288-4673-9b40-39c082ac7fbb",

&#x20; "http\_method": "post",

&#x20; "url": "https://example.com/updatepayments",

&#x20; "created\_at": "2024-01-15T10:05:11.097Z",

&#x20; "events": \["payment\_paid", "payment\_failed"],

&#x20; "verified": true,

&#x20; "verified\_at": "2024-01-15T10:06:40.512Z"

}

```



```json title='Error Response'

{

&#x20; "type": "webhook\_verification\_invalid",

&#x20; "message": "Verification code is incorrect",

&#x20; "errors": null

}

```



| Error type                      | Meaning                                                     |

| ------------------------------- | ----------------------------------------------------------- |

| `webhook\_verification\_invalid`  | The code is wrong.                                          |

| `webhook\_verification\_expired`  | The code is older than 30 minutes. Request a new one.       |

| `webhook\_verification\_locked`   | 5 wrong codes were sent. Request a new one.                 |



\## Resend Verification Code



Sends a new code to the webhook's URL. The previous code stops working. You can request a new code once a minute.



```shell title='Curl Request'

curl -X POST https://api.moyasar.com/v1/webhooks/:id/resend\_verification -u sk\_yourkey:

```



```json title='Success Response'

{

&#x20; "message": "Verification code was sent"

}

```



| Error type                        | Meaning                                         |

| --------------------------------- | ----------------------------------------------- |

| `webhook\_verification\_throttled`  | A code was sent less than a minute ago.         |

| `webhook\_already\_verified`        | The webhook is already verified.                |



\---



\## Webhook Reference



\## Introduction



With Moyasar's webhooks, you can stay in the know about payment events in real time. Set up webhooks by specifying a notification URL. Choose the specific events you want to be alerted about, such as successful payments or refunds. Then, handle these events in your application to stay updated on payment activity. It's that easy!



\## Payment Events



Payment events provide valuable information about the status and progress of your payments. By utilizing webhooks for these events, you can ensure \*\*real-time\*\* updates and effective management of your payment processes.



| Payment Event        | Description                                                                                                       |

| -------------------- | ----------------------------------------------------------------------------------------------------------------- |

| `payment\_paid`       | Get notified when a payment is successfully processed, indicating that the transaction is complete.               |

| `payment\_failed`     | Receive alerts when a payment attempt fails, indicating the transaction was unsuccessful.                         |

| `payment\_refunded`   | Stay updated when a payment is refunded, indicating that the funds have been returned to the customer.            |

| `payment\_voided`     | Be notified when a payment is voided, indicating that the transaction has been canceled or invalidated.           |

| `payment\_authorized` | Get notified when a payment is authorized, indicating that the funds have been reserved for the transaction.      |

| `payment\_captured`   | Receive alerts when a payment is captured, indicating that the authorized funds have been successfully collected. |

| `payment\_verified`   | Stay updated when payment is verified, indicating that the payment details have been successfully validated.      |



\## Card Authentication Events



Card authentication events report the outcome of a standalone 3D Secure

authentication (`card\_auth`). See the \[3D Secure guide](../../../guides/3d-secure/standalone-authentication.mdx)

and the \[Card Authentication API](../../card\_auths/01-create-card-auth.api.mdx).



:::note

Standalone 3D Secure is enabled only for selected merchants.

:::



| Card Authentication Event | Description                                                                                                  |

| ------------------------- | ------------------------------------------------------------------------------------------------------------ |

| `card\_auth\_authenticated` | Fired when a standalone authentication completes successfully. The `data` payload is the card authentication object. |

| `card\_auth\_failed`        | Fired when a standalone authentication fails or expires. The `data` payload is the card authentication object.       |



\## Configure webhooks on your account



To register a webhook on your account follow this \[guide](../../../guides/dashboard/setting-up-webhooks.md)



\## Webhook verification



A webhook may need to be verified before it receives events. If so, Moyasar sends it a `webhook\_verification` event with a 6-digit code in `data.verification\_code`. See \[Verify Webhook](./verify-webhook.md).



\## Handling webhook request



\### Return a 2xx response



Your endpoint must quickly return a successful status code (2xx) before any complex logic that could cause a timeout. For example, you must return a `2xx` response before updating a customer's invoice as paid in your accounting system.



\### Retry Strategy



If the webhook recipient does not return a `2xx` HTTP code we will retry to send the webhook 5 more times and then drop the message.



| Attempt Number | Send Time  | Time to wait when delivery fails |

| -------------- | ---------- | -------------------------------- |

| 1              | Immediate  | 1 minute                         |

| 2              | 1 minute   | 10 minutes                       |

| 3              | 10 minutes | 30 minutes                       |

| 4              | 30 minutes | 1 hour                           |

| 5              | 1 hour     | 2 hours                          |

| 6              | 2 hours    | Message is dropped               |



\## The Webhook Object



| Attribute      | Type    | Description                                                              |

| -------------- | ------- | ------------------------------------------------------------------------ |

| `id`           | string  | The event's unique ID.                                                   |

| `type`         | string  | The type of the event (payment\_paid,...).                                |

| `created\_at`   | string  | The time the webhook object was created.                                 |

| `secret\_token` | string  | The endpoint's secret is assigned by the consumer to secure the webhook. |

| `account\_name` | string  | The name of the account in which the event occurred.                     |

| `live`         | boolean | True if the payment is in live mode or false if it is in test mode.      |

| `data`         | object  | The payload associated with the event — a payment for `payment\_\*` events, a card authentication for `card\_auth\_\*` events, or the webhook ID and code for `webhook\_verification`. |



\## Example: `card\_auth\_authenticated`



The `data` payload matches the \[Fetch Card Authentication](../../card\_auths/02-fetch-card-auth.api.mdx) response. A `card\_auth\_failed` event carries the same shape, with `status` set to `failed`.



```json title="card\_auth\_authenticated webhook"

{

&#x20; "id": "8f2c1d4e-7a3b-4c9d-8e1f-2a3b4c5d6e7f",

&#x20; "type": "card\_auth\_authenticated",

&#x20; "created\_at": "2026-05-20T10:00:00Z",

&#x20; "secret\_token": "your-webhook-secret",

&#x20; "account\_name": "My Store",

&#x20; "live": true,

&#x20; "data": {

&#x20;   "id": "ca\_2a1b...",

&#x20;   "status": "authenticated",

&#x20;   "amount": 10000,

&#x20;   "currency": "SAR",

&#x20;   "callback\_url": "https://merchant.example/3ds/return",

&#x20;   "transaction\_url": null,

&#x20;   "card": { "company": "visa", "last\_digits": "1111" },

&#x20;   "result": {

&#x20;     "eci": "05",

&#x20;     "authentication\_value": "AAICCGhVkQAAACcQaCFSdYh0YUg=",

&#x20;     "ds\_transaction\_id": "f8c3a0d2-7e76-4df1-8ba4-f457386d14bf",

&#x20;     "version": "2.2.0",

&#x20;     "transaction\_status": "Y",

&#x20;     "auth\_scheme": "visa",

&#x20;     "is\_frictionless": false

&#x20;   },

&#x20;   "created\_at": "2026-05-20T10:00:00Z"

&#x20; }

}

```



\---



\## Pagination



All top-level API resources have support for bulk fetches via "\*\*list\*\*" API methods. For instance, you can \[list payment](payments/03-list-payments.api.mdx) and \[list invoices](invoices/03-list-invoice.api.mdx).



The response of a list API method represents a single page in a reverse chronological stream of objects. If you do not specify the `page`, you will receive the first page of this stream, containing the newest objects.\&#x20;



The stream of objects will return \*\*40 objects\*\* for the requested resource by default and an object containing meta-information about the list. here is an example of the `meta` object:



```json

{

&#x20; "invoices":\[...],

&#x20; "meta": {

&#x20;     "current\_page": 1,

&#x20;     "next\_page": null,

&#x20;     "prev\_page": null,

&#x20;     "total\_pages": 1,

&#x20;     "total\_count": 5

&#x20; }

}

```



| Key            | Description                                         |

| -------------- | --------------------------------------------------- |

| `current\_page` | The current page of the resource list.              |

| `next\_page`    | The next page number if any, otherwise `null`       |

| `prev\_page`    | The previous page number if any, otherwise `null`   |

| `total\_pages`  | The total number of pages for the list of resources |

| `total\_count`  | The total number of invoices in the list            |



\---



\## Payment Status Reference



| Status     | Description                                                                                                                                                                               |

| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |

| initiated  | First status of a payment. It indicates that the payment has been created but the cardholder \*\*did not\*\* pay yet.                                                                         |

| paid       | Payment reaches this status when the cardholder pays successfully.                                                                                                                        |

| failed     | Payment reaches this status when the cardholder or merchant has a certain error that caused the payment to fail (errors are attached to the \*\*message\*\* attribute).                       |

| authorized | Payment reaches this status when the merchant authorizes it to be manually \*\*captured\*\* anytime later— the cardholder is not charged yet.                                                 |

| captured   | Payment reaches this status when the cardholder of an \*\*authorized\*\* payment is charged successfully.                                                                                     |

| refunded   | Payment reaches this status when the merchant refunds a \*\*paid\*\* or \*\*captured\*\* payment successfully.                                                                                    |

| voided     | Payment reaches this status when the merchant cancels a \*\*paid\*\*, \*\*authorized\*\*, or \*\*captured\*\* payment. It works only if the amount is not settled yet in the merchant’s bank account. |

| verified   | Payment reaches this status when the cardholder verifies his card in the tokenization process                                                                                             |



\---



\## Docs Hierarchy



This page illustrates the \*\*Developer Documentation\*\* sections and their pages/sub-pages.



\## Guides



```bash

.

└── ● Guides

&#x20;   ├── ◆ Payment Intents

&#x20;   │   ├── overview

&#x20;   │   ├── create\_an\_intent

&#x20;   │   ├── fulfill\_an\_intent

&#x20;   │   └── intent\_lifecycle

&#x20;   ├── ◆ Payments

&#x20;   │   ├── credit\_card

&#x20;   │   ├── apple\_pay

&#x20;   │   ├── stc\_pay

&#x20;   │   ├── tokenization

&#x20;   │   ├── payment\_errors

&#x20;   │   ├── ➤ Form Configuration

&#x20;   │   │   └── translations

&#x20;   │   └── gateway\_response\_codes

&#x20;   ├── ◆ Custom Payments

&#x20;   │   ├── credit\_cards

&#x20;   │   ├── stc\_pay

&#x20;   │   ├── apple\_pay\_on\_websites

&#x20;   │   ├── apple\_pay\_on\_apps

&#x20;   │   └── tokenized\_cards

&#x20;   ├── ◆ Invoices

&#x20;   │   └── creating\_invoices

&#x20;   ├── ◆ Payouts

&#x20;   │   ├── payout\_introduction

&#x20;   │   ├── single\_payout

&#x20;   │   ├── bulk\_payouts

&#x20;   │   └── testing\_payouts

&#x20;   ├── ◆ E-Commerce Plugins

&#x20;   │   ├── woo\_commerce

&#x20;   │   ├── presta\_shop

&#x20;   │   ├── nop\_commerce

&#x20;   │   ├── open\_cart

&#x20;   │   └── magento\_2

&#x20;   ├── ◆ Coupons

&#x20;   │   └── coupons

&#x20;   ├── ◆ Testing

&#x20;   │   ├── testing\_cards

&#x20;   │   └── apple\_pay\_testing

&#x20;   ├── ◆ Settlements

&#x20;   │   ├── settlement\_introduction

&#x20;   │   ├── file\_format

&#x20;   │   ├── using\_api

&#x20;   │   ├── settlement\_notification

&#x20;   │   └── facilitation\_merchants

&#x20;   └── ◆ Dashboard

&#x20;       ├── apple\_pay\_using\_developer\_account

&#x20;       ├── apple\_pay\_using\_web\_registration

&#x20;       ├── get\_your\_api\_keys

&#x20;       ├── rotating\_your\_secret\_key

&#x20;       ├── setting\_up\_your\_ip\_whitelist

&#x20;       └── setting\_up\_webhooks

```



\## APIs



```bash

.

└── ● APIs

&#x20;   ├── api\_intoduction

&#x20;   ├── authentication

&#x20;   ├── pagination

&#x20;   ├── metadata

&#x20;   ├── ◆ Payments

&#x20;   │   ├── ➤ Create Payment

&#x20;   │   │   ├── card\_payment

&#x20;   │   │   ├── apple\_pay\_payment

&#x20;   │   │   ├── stc\_pay\_payment

&#x20;   │   │   ├── token\_payment

&#x20;   │   │   └── payment\_validations

&#x20;   │   ├── payment\_object

&#x20;   │   ├── payment\_status\_reference

&#x20;   │   ├── credit\_card\_source

&#x20;   │   ├── apple\_pay\_source

&#x20;   │   ├── stc\_pay\_source

&#x20;   │   ├── update\_payment

&#x20;   │   ├── fetch\_payment

&#x20;   │   ├── list\_payments

&#x20;   │   ├── void\_payment

&#x20;   │   ├── refund\_payment

&#x20;   │   ├── capture\_payment

&#x20;   │   ├── manual\_payments

&#x20;   │   └── 3d\_secure

&#x20;   ├── ◆ Payment Intents

&#x20;   │   ├── create\_payment\_intent

&#x20;   │   ├── fulfill\_payment\_intent

&#x20;   │   ├── fetch\_payment\_intent

&#x20;   │   └── cancel\_payment\_intent

&#x20;   ├── ◆ Payouts

&#x20;   │   ├── ➤ Payouts Accounts

&#x20;   │   │   ├── create\_account

&#x20;   │   │   ├── fetch\_account

&#x20;   │   │   └── list\_accounts

&#x20;   │   ├── create\_payout

&#x20;   │   ├── create\_bulk\_payout

&#x20;   │   ├── fetch\_payout

&#x20;   │   ├── list\_payout

&#x20;   │   └── payout\_reference

&#x20;   ├── ◆ Invoices

&#x20;   │   ├── invoice\_status\_reference

&#x20;   │   ├── create\_invoice

&#x20;   │   ├── list\_invoices

&#x20;   │   ├── fetch\_invoice

&#x20;   │   ├── update\_invoice

&#x20;   │   ├── cancel\_invoice

&#x20;   │   ├── create\_bulk\_invoices

&#x20;   │   └── invoice\_notifications

&#x20;   ├── ◆ Tokens

&#x20;   │   ├── token\_object

&#x20;   │   ├── token\_status\_reference

&#x20;   │   ├── create\_token

&#x20;   │   ├── fetch\_token

&#x20;   │   └── delete\_token

&#x20;   ├── ◆ Apple\_pay

&#x20;   │   └── request\_apple\_pay\_session

&#x20;   ├── ◆ Webhooks

&#x20;   │   ├── ➤ Attempts

&#x20;   │   │   ├── fetch\_webhook\_attempt

&#x20;   │   │   └── list\_attempts

&#x20;   │   ├── create\_webhook

&#x20;   │   ├── fetch\_webhook

&#x20;   │   ├── list\_webhooks

&#x20;   │   ├── available\_webhooks

&#x20;   │   ├── delete\_webhook

&#x20;   │   └── webhook\_reference

&#x20;   ├── ◆ Transfers

&#x20;   │   ├── list\_transfers

&#x20;   │   ├── show\_transfer

&#x20;   │   └── list\_transfer\_lines

&#x20;   └── ◆ Errors

```



\## SDKs



```bash

.

└── ● SDKs

&#x20;   ├── ◆ iOS

&#x20;   │   ├── installation

&#x20;   │   ├── basic\_integration

&#x20;   │   ├── apple\_pay\_payments\_integration

&#x20;   │   ├── customizing\_credit\_card\_view

&#x20;   │   └── testing

&#x20;   ├── ◆ Android

&#x20;   │   ├── installation

&#x20;   │   ├── basic\_integration

&#x20;   │   ├── android\_compose

&#x20;   │   └── testing

&#x20;   ├── ◆ Flutter

&#x20;   │   ├── installation

&#x20;   │   ├── basic\_integration

&#x20;   │   └── ➤ Upgrading

&#x20;   │       └── 1.0 => 2.0

&#x20;   └── ◆ React Native

&#x20;       ├── installation

&#x20;       ├── basic\_integration

&#x20;       ├── testing

&#x20;       └── changelog

```



\## eCommerce Plugins



```bash

.

└── ● eCommerce Plugins

&#x20;   ├── Introduction

&#x20;   ├── ◆ Magento2

&#x20;   │   ├── installation

&#x20;   │   ├── methods

&#x20;   │   └─ migration

&#x20;   ├── ◆ WooCommerce

&#x20;   │   ├── installation

&#x20;   │   ├── methods

&#x20;   │   └─  migration

&#x20;   ├── ◆ OpenCart

&#x20;   │   └─  installation

&#x20;   ├── ◆ NopCommerce

&#x20;   │   └─  installation

&#x20;   ├── ◆ PrestaShop

&#x20;   │   └─  installation

&#x20;   └── Support



```



\---



\## Developer Documentation Overview



\# Moyasar Docs



Welcome to Moyasar Developer Documentation!



We will guide you through the process of integration and providing payments within your web or mobile application. Follow

these steps to get started.



:::info

Click \[here](docs-hierarchy) if you would like an overview of the Developer Docs tree structure.

:::



\## Create An Account



If you haven't created an account yet, please do so by visiting the sign up page then continue with the next step \[Sign Up Here](https://dashboard.moyasar.com/register/new).



:::tip

Moyasar offers a \*\*free\*\* account for you to try the service in a sandbox environment. The sandbox environment will simulate

responses from the payment network to help you complete the full payment cycle before going live.

:::



\## Prepare Your API Keys



After signing into your new account, you should be able to get your \[API Keys](./guides/dashboard/get-your-api-keys.md)

from the settings page. API keys are used to authenticate all requests made to Moyasar API.



Learn more about authentication here: \[Authentication](./api/authentication.mdx).



\## Start Integration



It is time for you now to integrate the different payment methods within your application, Moyasar offers a set of tools

and libraries that will help you do this.



&#x20;   Web Payments

&#x20;   Accept mada, Visa, Mastercard, UnionPay, and Apple Pay on your web application.

&#x20;   Learn more: Basic Integration Guide

&#x20;   Mobile SDKs

&#x20;   Integrate payments within your iOS and Android applications.

&#x20;   Learn more: SDK Documentation

&#x20;   E-Commerce Plugins

&#x20;   Accept payments on major open-source e-commerce platforms.

&#x20;   Learn more: E-Commerce Integration



\## Supported Platforms



Moyasar supports the following platforms:



\- \*\*Web (JavaScript Form):\*\* \[Card payments](./guides/card-payments/basic-integration.mdx), \[Apple Pay](./guides/apple-pay/basic-integration.mdx), \[STC Pay](./guides/stc-pay/basic-integration.mdx), \[Google Pay](./guides/google-pay/google-pay-web.mdx)

\- \*\*Mobile SDKs:\*\* \[iOS](./sdk/ios/installation.mdx), \[Android](./sdk/android/installation.mdx), \[Flutter](./sdk/flutter/installation.mdx), \[React Native](./sdk/react-native/installation.mdx)

\- \*\*E-Commerce Plugins:\*\* \[Supported plugins](./ecommerce/support.mdx)

\- \*\*API-first integration:\*\* \[Payments API](./api/payments/01-create-payment.api.mdx), \[Invoices API](./api/invoices/01-create-invoice.api.mdx), \[Payouts API](./api/payouts/01-create-payout-account.api.mdx)



\## Verify Your Integration



Now, you need to verify your integration by making a test API request to ensure it is functioning correctly using the \[testing cards](./guides/card-payments/test-cards.md).



\## Contact Support



Feel free to contact us at our support email support@moyasar.com



\## Helpdesk



Checkout our \[helpdesk](https://help.moyasar.com/en/) for FAQs or Live Chat.

