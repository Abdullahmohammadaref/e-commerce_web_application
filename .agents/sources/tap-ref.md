# Source: https://developers.tap.company/reference/llms.txt


---
<!-- https://developers.tap.company/reference/authorize.md -->

---
updatedAt: 2025-06-12T00:05:33.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Authorize

This section will describe the Authorize API overview, the request and response example.

## Overview

To Authorize a credit card, an authorization request has to be created using the "Create an Authorize" endpoint. You can retrieve information on individual authorizations or a list of all authorizations using the appropriate endpoints. An authorization is identified by a unique, randomly generated ID that starts with "auth\_".

> 📘
>
> Authorize works only with Credit Cards.

To authorize a credit card, you need to create an authorization request with a Source ID.

| Source ID      | Description                                                                                                                                                                                                            |
| :------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `token_id`     | To capture the amount using the `token.id` generated from [Create a Token](https://developers.tap.company/reference/create-a-token) or [Card SDK](https://developers.tap.company/docs/card-js-library) or [Checkout SDK](https://developers.tap.company/docs/checkout-js-library).                                          |
| `authorize_id` | To capture the amount using the `authorize.id` generated from [Create an Authorize](https://developers.tap.company/reference/create-an-authorize).                                                                                                          |
| `src_card`     | To display ONLY the Card payment methods on a Tap hosted page. The [Create an Authorize](https://developers.tap.company/reference/create-an-authorize) will return the `transaction.url` for redirecting the user to the Tap hosted page.                   |
| `src_all`      | To display all the payment methods enabled for the Merchant ID on a Tap hosted Page. The [Create an Authorize](https://developers.tap.company/reference/create-an-authorize) will return the `transaction.url` to redirect the user to the Tap hosted page. |

If the source is saved under a Card Token ID, you must provide the linked Customer ID in the authorization request, otherwise the API will return an error.

**Auto Capture or Void with Updated Authorization Periods**\
You can use the auto-object in the authorization request to automatically capture or void authorized transactions after a specified time period. Time should be defined in hours, with a minimum of 1 hour and a maximum of 168 hours. For Visa/MasterCard (V/MC), the authorization period is up to 30 days, for MADA and AMEX it is 14 days, and for others (e.g., PayPal), it is 7 days. Ensure that source.id is always provided as a token, as this extension is not applicable for src\_all and src\_cards.

For 3D secure transactions, you must pass the redirect.URL in the authorization API request. After the payment is completed, we will redirect the user to this URL.

## Authorize Request Example

```json JSON
{
  "amount": 1,
  "currency": "KWD",
  "threeDSecure": true,
  "save_card": false,
  "description": "test description",
  "statement_descriptor": "sample",
  "metadata": {
    "udf1": "test"
  },
  "reference": {
    "transaction": "txn_0001",
    "order": "ord_0001"
  },
  "receipt": {
    "email": false,
    "sms": true
  },
  "customer": {
    "first_name": "test",
    "middle_name": "test",
    "last_name": "test",
    "email": "test@test.com",
    "phone": {
      "country_code": "965",
      "number": "50000000"
    }
  },
  "source": {
    "id": "tok_34nmhg7nbvh45d7g"
  },
  "auto": {
    "type": "VOID",
    "time": 100
  },
  "post": {
    "url": "http://your_website.com/posturl"
  },
  "redirect": {
    "url": "http://your_website.com/returnurl"
  }
}
```

## Authorize Response Example

If the authorization request is valid, Tap will return an authorization response containing a "status" field which defines the status of the authorization. The possible values for this field are:

**INITIATED, ABANDONED, CANCELLED, FAILED, DECLINED, RESTRICTED, AUTHORIZED, CAPTURED, VOID, TIMEDOUT, UNKNOWN**

**"INITIATED"** - Tap will provide the payment URL(transaction.url) to process the payment. The customer should be redirected to this URL to complete the payment.

**"AUTHORIZED"** - The amount is successfully authorized.

**"CAPTURED"** - The authorized amount is successfully captured.

**"VOID"** - The authorized amount is successfully voided.

**ABANDONED, CANCELLED, FAILED, DECLINED, RESTRICTED, TIMEDOUT, UNKNOWN** -If the payment fails, you can use the authorization response code and message to get more information about the reasons for the failure.

**Customer ID** If you did not pass the customer ID in the authorization request, Tap will create a customer ID for each successful transaction and share it in the authorization response. You can store the customer ID for this customer and use it in the future for charges or authorizations, or to get the list of charges or authorizations.

**Card ID** If you have requested to save the card in the authorization request, the card will be saved and the Card ID will be provided in the authorization response if the transaction is successful. You can save this Card ID and use it for future charges or authorizations. However, the Card ID cannot be directly used in the charge or authorization request. You must first create a Token ID using this saved Card ID and pass the Token ID along with the Customer ID in the charge or authorization request.

> 📘
>
> To capture authorized funds, use the Charges API and include Authorize ID in the source object and Customer ID in the customer object.

```json
"id": "auth_TS015320221616g5FJ0906442",
  "object": "authorize",
  "live_mode": false,
  "api_version": "V2",
  "method": "CREATE",
  "status": "INITIATED",
  "amount": 1,
  "currency": "KWD",
  "threeDSecure": true,
  "save_card": false,
  "merchant_id": "",
  "product": "",
  "statement_descriptor": "sample",
  "transaction": {
    "timezone": "UTC+03:00",
    "created": "1654791413442",
    "url": "https://sandbox.payments.tap.company/test_gosell/v2/payment/response.aspx?tap_auth=qU%2fYHoOr4bnJIZ4JWH429ltx3zTaguu3niIplmXFZ2A%3d&sess=a692rUwq%2bPk%3d&token=qU%2fYHoOr4bnJIZ4JWH429ltx3zTaguu3v8z9CyXELe3K%2b85WW7N5BA%3d%3d",
    "expiry": {
      "period": 30,
      "type": "MINUTE"
    },
    "asynchronous": false,
    "amount": 1,
    "currency": "KWD"
  },
  "reference": {
    "transaction": "txn_0001",
    "order": "ord_0001"
  },
  "response": {
    "code": "100",
    "message": "Initiated"
  },
  "receipt": {
    "email": true,
    "sms": true
  },
  "customer": {
    "first_name": "Test",
    "last_name": "Test",
    "email": "test@test.com",
    "phone": {
      "country_code": "965",
      "number": "50000000"
    }
  },
  "source": {
    "object": "source",
    "id": "src_card"
  },
  "redirect": {
    "status": "PENDING",
    "url": "http://your_website.com/redirecturl"
  },
  "post": {
    "status": "PENDING",
    "url": "http://your_website.com/posturl"
  },
  "auto": {
    "status": "PENDING",
    "type": "VOID",
    "time": 100
  },
```


---
<!-- https://developers.tap.company/reference/create-an-authorize.md -->

---
updatedAt: 2025-06-12T00:05:33.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create an Authorize

This endpoint authorizes a transaction.

To place a hold on a card, use the Authorize API. You can later capture the payment or release the hold. To authorize a card, create an authorization request. If in test mode, the card won't be authorized, but everything else will occur as if in live mode.

To automatically capture the authorized payment after a defined number of hours, you can use the `auto` object and set the `type` to `AUTO`. Alternatively if the `type` is `VOID`, the authorization hold will be released after the predefined `time`.

To capture an authorized payment, you can use [Charges API](http://google.com). You can pass the `authorize_id` within the `source_id` of the charges request.

Please review the Authorization Request and Authorization Response Model to get more information.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "authorize",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/authorize"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create an Authorize",
        "description": "This endpoint authorizes a transaction.",
        "operationId": "create-an-authorize",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "amount": {
                    "type": "integer",
                    "description": "The amount to be authorized in decimal format. (Eg: 3.990)",
                    "default": 1,
                    "format": "int32"
                  },
                  "currency": {
                    "type": "string",
                    "description": "The currency in which the amount should be authorized in standard 3 digit ISO currency code. (Eg: USD)",
                    "default": "KWD"
                  },
                  "customer_initiated": {
                    "type": "boolean",
                    "description": "This parameter determines whether the charge was initiated by customer or not",
                    "default": true
                  },
                  "threeDSecure": {
                    "type": "boolean",
                    "description": "The 3D Secure request status for a particular authorized payment. Values can either be true or false.",
                    "default": true
                  },
                  "save_card": {
                    "type": "boolean",
                    "description": "The credit card of the payer can be saved for future transactions. Values can be either true or false.",
                    "default": false
                  },
                  "payment_agreement": {
                    "type": "object",
                    "description": "Serves as a unique identifier for referencing and managing the payment agreement",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Serves as a unique identifier for referencing and managing the payment agreement."
                      },
                      "contract": {
                        "type": "object",
                        "description": "Represents the unique identifier for the associated contract, helping in identification and referencing.",
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Uniquely identifies the agreement between the merchant and the customer, using an invoice ID, subscription ID, card ID, or order ID."
                          }
                        }
                      }
                    }
                  },
                  "statement_descriptor": {
                    "type": "string",
                    "description": "The text that appears on the customer's bank/card statement for this charge, e.g., \"TAP*SUBSCRIPTION\".",
                    "default": ""
                  },
                  "receipt": {
                    "type": "object",
                    "description": "Note: This feature is longer supported.",
                    "properties": {
                      "email": {
                        "type": "boolean",
                        "description": "Set it as ``true` if this charge’s receipt needs to be sent to the customer's email address.",
                        "default": true
                      },
                      "sms": {
                        "type": "boolean",
                        "description": "Set it as ``true` if this charge’s receipt needs to be sent to the customer's phone number.",
                        "default": true
                      }
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Any additional set of information as key/value pairs to be added to the authorization request. Individual keys can be unset by posting an empty value to them. All keys can be unset by posting an empty value to metadata.",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "default": "test_data_1"
                      },
                      "udf2": {
                        "type": "string",
                        "default": "test_data_2"
                      },
                      "udf3": {
                        "type": "string",
                        "default": "test_data_3"
                      }
                    }
                  },
                  "reference": {
                    "type": "object",
                    "description": "The reference numbers associated with this authorize request.",
                    "properties": {
                      "transaction": {
                        "type": "string",
                        "description": "Merchant Transaction Reference Number",
                        "default": "txn_0001"
                      },
                      "order": {
                        "type": "string",
                        "description": "Merchant Order Reference Number",
                        "default": "ord_0001"
                      }
                    }
                  },
                  "customer": {
                    "type": "object",
                    "description": "The customer information.",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Customer Id created using Customer API or the Customer ID returned from any previous transaction (Charges, Authorize, Card)"
                      },
                      "first_name": {
                        "type": "string",
                        "description": "The First Name of the Customer",
                        "default": "Test"
                      },
                      "middle_name": {
                        "type": "string",
                        "description": "The Middle Name of Customer",
                        "default": "Test"
                      },
                      "last_name": {
                        "type": "string",
                        "description": "The Last Name of Customer",
                        "default": "Test"
                      },
                      "email": {
                        "type": "string",
                        "description": "The Email ID of the Customer",
                        "default": "test@test.com"
                      },
                      "phone": {
                        "type": "object",
                        "description": "The Phone Number of the Customer",
                        "properties": {
                          "country_code": {
                            "type": "string",
                            "description": "The Country Code (Do not add + or 0)",
                            "default": "965"
                          },
                          "number": {
                            "type": "string",
                            "description": "The Phone Number",
                            "default": "50000000"
                          }
                        }
                      }
                    }
                  },
                  "merchant": {
                    "type": "object",
                    "description": "The ID of the Merchant Account. Available on the Tap Dashboard (goSell > API Credentials > Merchant ID)",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "The ID of the Merchant Account to which the funds need to be routed.",
                        "default": "1234"
                      }
                    }
                  },
                  "source": {
                    "type": "object",
                    "description": "The source of the payment method that needs to be authorized.",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Source id (``token_id`` or ``src_all`` or ``src_card``), to use a saved card for customer, create a token by using [Create a Token API](https://developers.tap.company/reference/create-a-token-from-saved-card) (make sure to pass ``id`` in the customer object)",
                        "default": "src_card"
                      }
                    }
                  },
                  "authorize_debit": {
                    "type": "boolean",
                    "description": "A boolean parameter that accepts values true or false. If set to true, the API will process the transaction even if it is not supported by the payment network. It is important to note that currently, this feature is only supported for mada transactions.",
                    "default": false
                  },
                  "auto": {
                    "type": "object",
                    "description": "The type and duration of the authorization.",
                    "properties": {
                      "type": {
                        "type": "string",
                        "description": "VOID or CAPTURE  Allowed Values: CAPTURE, VOID",
                        "default": "VOID"
                      },
                      "time": {
                        "type": "integer",
                        "description": "In hours. Minimum: 1 Maximum: 168 (Visa and MasterCard tokens is up to 720 hours)",
                        "default": 100,
                        "format": "int32"
                      }
                    }
                  },
                  "post": {
                    "type": "object",
                    "description": "The URL to which tap needs to send the response once the authorize is completed.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "This URL should be a live URL which should listen to the POST responses sent from tap.",
                        "default": "http://your_website.com/posturl"
                      }
                    }
                  },
                  "redirect": {
                    "type": "object",
                    "description": "The URL to which the customer needs to be redirected once the authorize is completed.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "The Confirmation Page of the Merchant. The Authorize ID will be available as a Query Parameter in this URL",
                        "default": "http://your_website.com/redirecturl"
                      }
                    }
                  },
                  "payment_provider": {
                    "type": "object",
                    "description": "Information about the payment provider associated with this authorize",
                    "properties": {
                      "technology": {
                        "type": "object",
                        "description": "Information about the technology associated with this authorize",
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "The technology ID provided by Tap"
                          }
                        }
                      }
                    }
                  }
                }
              },
              "examples": {
                "authorize with payment agreement": {
                  "value": {
                    "amount": 100,
                    "currency": "KWD",
                    "payment_agreement": {
                      "id": "payment_agreement_TS05A1920230911b2K12105431"
                    },
                    "customer_initiated": "true",
                    "threeDSecure": true,
                    "save_card": true,
                    "statement_descriptor": "sample",
                    "metadata": {
                      "udf1": "test_data_1",
                      "udf2": "test_data_2",
                      "udf3": "test_data_3"
                    },
                    "reference": {
                      "transaction": "txn_0001",
                      "order": "ord_0001"
                    },
                    "receipt": {
                      "email": true,
                      "sms": true
                    },
                    "customer": {
                      "id": "cus_TS01A4620230032p4KP1406279"
                    },
                    "source": {
                      "id": "tok_Om5q623220khi113ke54568"
                    },
                    "auto": {
                      "type": "VOID",
                      "time": 168
                    },
                    "post": {
                      "url": "http://your_website.com/posturl"
                    },
                    "redirect": {
                      "url": "http://your_website.com/redirecturl"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n\t\"id\": \"auth_TS065220221533k5FK1505634\",\n\t\"object\": \"authorize\",\n\t\"live_mode\": false,\n\t\"api_version\": \"V2\",\n\t\"method\": \"CREATE\",\n\t\"status\": \"INITIATED\",\n\t\"amount\": 1,\n\t\"currency\": \"KWD\",\n\t\"threeDSecure\": true,\n\t\"save_card\": false,\n\t\"merchant_id\": \"\",\n\t\"product\": \"\",\n\t\"statement_descriptor\": \"sample\",\n\t\"transaction\": {\n\t\t\"timezone\": \"UTC+03:00\",\n\t\t\"created\": \"1652628832666\",\n\t\t\"url\": \"https://sandbox.payments.tap.company/test_gosell/v2/payment/response.aspx?tap_auth=qU%2fYHoOr4blXyIfDLNpJrPnvbvtHyf4yqjGjChH5aTk%3d&sess=6mXrG%2fSKpa0%3d&token=qU%2fYHoOr4blXyIfDLNpJrPnvbvtHyf4yee5pNiSxqVQ28X2kDyKgPg%3d%3d\",\n\t\t\"expiry\": {\n\t\t\t\"period\": 30,\n\t\t\t\"type\": \"MINUTE\"\n\t\t},\n\t\t\"asynchronous\": false,\n\t\t\"amount\": 1,\n\t\t\"currency\": \"KWD\"\n\t},\n\t\"reference\": {\n\t\t\"transaction\": \"txn_0001\",\n\t\t\"order\": \"ord_0001\"\n\t},\n\t\"response\": {\n\t\t\"code\": \"100\",\n\t\t\"message\": \"Initiated\"\n\t},\n\t\"receipt\": {\n\t\t\"email\": true,\n\t\t\"sms\": true\n\t},\n\t\"customer\": {\n\t\t\"first_name\": \"Test\",\n\t\t\"last_name\": \"Test\",\n\t\t\"email\": \"test@test.com\",\n\t\t\"phone\": {\n\t\t\t\"country_code\": \"965\",\n\t\t\t\"number\": \"50000000\"\n\t\t}\n\t},\n\t\"source\": {\n\t\t\"object\": \"source\",\n\t\t\"id\": \"src_card\"\n\t},\n\t\"redirect\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"url\": \"http://your_website.com/redirecturl\"\n\t},\n\t\"post\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"url\": \"http://your_website.com/posturl\"\n\t},\n\t\"auto\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"type\": \"VOID\",\n\t\t\"time\": 100\n\t},\n\t\"metadata\": {\n\t\t\"udf1\": \"test_data_1\",\n\t\t\"udf2\": \"test_data_2\",\n\t\t\"udf3\": \"test_data_3\"\n\t}\n}"
                  },
                  "initiated with payment agreement": {
                    "value": "{\n\t\"id\": \"auth_TS02A3120230103t5BD1406164\",\n\t\"object\": \"authorize\",\n\t\"customer_initiated\": true,\n\t\"live_mode\": false,\n\t\"api_version\": \"V2\",\n\t\"method\": \"CREATE\",\n\t\"status\": \"INITIATED\",\n\t\"amount\": 100,\n\t\"currency\": \"KWD\",\n\t\"threeDSecure\": true,\n\t\"save_card\": true,\n\t\"merchant_id\": \"\",\n\t\"product\": \"GOSELL\",\n\t\"statement_descriptor\": \"sample\",\n\t\"transaction\": {\n\t\t\"timezone\": \"UTC+03:00\",\n\t\t\"created\": \"1686704611242\",\n\t\t\"url\": \"https://sandbox.payments.tap.company/test_gosell/v2/payment/tap_process.aspx?auth=qU%2fYHoOr4bn05rJaqU%2b%2fQCLvSZTftYoZXK0LVCOi3yI%3d\",\n\t\t\"expiry\": {\n\t\t\t\"period\": 30,\n\t\t\t\"type\": \"MINUTE\"\n\t\t},\n\t\t\"asynchronous\": false,\n\t\t\"amount\": 100,\n\t\t\"currency\": \"KWD\"\n\t},\n\t\"reference\": {\n\t\t\"transaction\": \"txn_0001\",\n\t\t\"order\": \"ord_0001\"\n\t},\n\t\"response\": {\n\t\t\"code\": \"100\",\n\t\t\"message\": \"Initiated\"\n\t},\n\t\"card\": {\n\t\t\"object\": \"card\",\n\t\t\"first_six\": \"424242\",\n\t\t\"last_four\": \"4242\"\n\t},\n\t\"receipt\": {\n\t\t\"email\": true,\n\t\t\"sms\": true\n\t},\n\t\"customer\": {\n\t\t\"id\": \"cus_TS01A4620230032p4KP1406279\",\n\t\t\"first_name\": \"Test\",\n\t\t\"last_name\": \"Test\",\n\t\t\"email\": \"test@test.com\",\n\t\t\"phone\": {\n\t\t\t\"country_code\": \"965\",\n\t\t\t\"number\": \"50000000\"\n\t\t}\n\t},\n\t\"source\": {\n\t\t\"object\": \"token\",\n\t\t\"id\": \"tok_Om5q623220khi113ke54568\"\n\t},\n\t\"redirect\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"url\": \"http://your_website.com/redirecturl\"\n\t},\n\t\"post\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"url\": \"http://your_website.com/posturl\"\n\t},\n\t\"auto\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"type\": \"VOID\",\n\t\t\"time\": 168\n\t},\n\t\"metadata\": {\n\t\t\"udf1\": \"test_data_1\",\n\t\t\"udf2\": \"test_data_2\",\n\t\t\"udf3\": \"test_data_3\"\n\t}\n}"
                  },
                  "authorized response with payment agreement": {
                    "value": "{\n\t\"id\": \"auth_TS02A3120230103t5BD1406164\",\n\t\"object\": \"authorize\",\n\t\"customer_initiated\": true,\n\t\"live_mode\": false,\n\t\"api_version\": \"V2\",\n\t\"method\": \"GET\",\n\t\"status\": \"AUTHORIZED\",\n\t\"amount\": 100,\n\t\"currency\": \"KWD\",\n\t\"threeDSecure\": true,\n\t\"save_card\": true,\n\t\"merchant_id\": \"\",\n\t\"product\": \"GOSELL\",\n\t\"statement_descriptor\": \"sample\",\n\t\"transaction\": {\n\t\t\"authorization_id\": \"101224\",\n\t\t\"timezone\": \"UTC+03:00\",\n\t\t\"created\": \"1686704611242\",\n\t\t\"expiry\": {\n\t\t\t\"period\": 30,\n\t\t\t\"type\": \"MINUTE\"\n\t\t},\n\t\t\"asynchronous\": false,\n\t\t\"amount\": 100,\n\t\t\"currency\": \"KWD\"\n\t},\n\t\"reference\": {\n\t\t\"track\": \"tck_TS03A3220230103Zi291406883\",\n\t\t\"payment\": \"3214230103068836721\",\n\t\t\"gateway\": \"123456789012345\",\n\t\t\"acquirer\": \"316422101224\",\n\t\t\"transaction\": \"txn_0001\",\n\t\t\"order\": \"ord_0001\"\n\t},\n\t\"response\": {\n\t\t\"code\": \"001\",\n\t\t\"message\": \"Authorized\"\n\t},\n\t\"security\": {\n\t\t\"threeDSecure\": {\n\t\t\t\"id\": \"3ds_TS05A3120230103Ym2q1406242\",\n\t\t\t\"status\": \"Y\"\n\t\t}\n\t},\n\t\"acquirer\": {\n\t\t\"response\": {\n\t\t\t\"code\": \"00\",\n\t\t\t\"message\": \"Approved\"\n\t\t}\n\t},\n\t\"card\": {\n\t\t\"object\": \"card\",\n\t\t\"first_six\": \"424242\",\n\t\t\"brand\": \"VISA\",\n\t\t\"last_four\": \"4242\"\n\t},\n\t\"receipt\": {\n\t\t\"id\": \"203214230103061154\",\n\t\t\"email\": true,\n\t\t\"sms\": true\n\t},\n\t\"customer\": {\n\t\t\"id\": \"cus_TS01A4620230032p4KP1406279\",\n\t\t\"first_name\": \"Test\",\n\t\t\"last_name\": \"Test\",\n\t\t\"email\": \"test@test.com\",\n\t\t\"phone\": {\n\t\t\t\"country_code\": \"965\",\n\t\t\t\"number\": \"50000000\"\n\t\t}\n\t},\n\t\"source\": {\n\t\t\"object\": \"token\",\n\t\t\"type\": \"CARD_NOT_PRESENT\",\n\t\t\"payment_type\": \"CREDIT\",\n\t\t\"payment_method\": \"VISA\",\n\t\t\"channel\": \"INTERNET\",\n\t\t\"id\": \"tok_Om5q623220khi113ke54568\"\n\t},\n\t\"redirect\": {\n\t\t\"status\": \"SUCCESS\",\n\t\t\"url\": \"http://your_website.com/redirecturl\"\n\t},\n\t\"post\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"url\": \"http://your_website.com/posturl\"\n\t},\n\t\"auto\": {\n\t\t\"status\": \"SCHEDULED\",\n\t\t\"type\": \"VOID\",\n\t\t\"time\": 168\n\t},\n\t\"description\": \"\",\n\t\"metadata\": {\n\t\t\"udf1\": \"test_data_1\",\n\t\t\"udf2\": \"test_data_2\",\n\t\t\"udf3\": \"test_data_3\"\n\t},\n\t\"payment_agreement\": {\n\t\t\"id\": \"payment_agreement_TS05A1920230911b2K12105431\",\n\t\t\"total_payments_count\": 0\n\t}\n}"
                  }
                },
                "schema": {
                  "oneOf": [
                    {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "auth_TS065220221533k5FK1505634"
                        },
                        "object": {
                          "type": "string",
                          "example": "authorize"
                        },
                        "live_mode": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "api_version": {
                          "type": "string",
                          "example": "V2"
                        },
                        "method": {
                          "type": "string",
                          "example": "CREATE"
                        },
                        "status": {
                          "type": "string",
                          "example": "INITIATED"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 1,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        },
                        "threeDSecure": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "save_card": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "merchant_id": {
                          "type": "string",
                          "example": ""
                        },
                        "product": {
                          "type": "string",
                          "example": ""
                        },
                        "statement_descriptor": {
                          "type": "string",
                          "example": "sample"
                        },
                        "transaction": {
                          "type": "object",
                          "properties": {
                            "timezone": {
                              "type": "string",
                              "example": "UTC+03:00"
                            },
                            "created": {
                              "type": "string",
                              "example": "1652628832666"
                            },
                            "url": {
                              "type": "string",
                              "example": "https://sandbox.payments.tap.company/test_gosell/v2/payment/response.aspx?tap_auth=qU%2fYHoOr4blXyIfDLNpJrPnvbvtHyf4yqjGjChH5aTk%3d&sess=6mXrG%2fSKpa0%3d&token=qU%2fYHoOr4blXyIfDLNpJrPnvbvtHyf4yee5pNiSxqVQ28X2kDyKgPg%3d%3d"
                            },
                            "expiry": {
                              "type": "object",
                              "properties": {
                                "period": {
                                  "type": "integer",
                                  "example": 30,
                                  "default": 0
                                },
                                "type": {
                                  "type": "string",
                                  "example": "MINUTE"
                                }
                              }
                            },
                            "asynchronous": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "amount": {
                              "type": "integer",
                              "example": 1,
                              "default": 0
                            },
                            "currency": {
                              "type": "string",
                              "example": "KWD"
                            }
                          }
                        },
                        "reference": {
                          "type": "object",
                          "properties": {
                            "transaction": {
                              "type": "string",
                              "example": "txn_0001"
                            },
                            "order": {
                              "type": "string",
                              "example": "ord_0001"
                            }
                          }
                        },
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "100"
                            },
                            "message": {
                              "type": "string",
                              "example": "Initiated"
                            }
                          }
                        },
                        "receipt": {
                          "type": "object",
                          "properties": {
                            "email": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "sms": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            }
                          }
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "first_name": {
                              "type": "string",
                              "example": "Test"
                            },
                            "last_name": {
                              "type": "string",
                              "example": "Test"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@test.com"
                            },
                            "phone": {
                              "type": "object",
                              "properties": {
                                "country_code": {
                                  "type": "string",
                                  "example": "965"
                                },
                                "number": {
                                  "type": "string",
                                  "example": "50000000"
                                }
                              }
                            }
                          }
                        },
                        "source": {
                          "type": "object",
                          "properties": {
                            "object": {
                              "type": "string",
                              "example": "source"
                            },
                            "id": {
                              "type": "string",
                              "example": "src_card"
                            }
                          }
                        },
                        "redirect": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/redirecturl"
                            }
                          }
                        },
                        "post": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/posturl"
                            }
                          }
                        },
                        "auto": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "type": {
                              "type": "string",
                              "example": "VOID"
                            },
                            "time": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            }
                          }
                        },
                        "metadata": {
                          "type": "object",
                          "properties": {
                            "udf1": {
                              "type": "string",
                              "example": "test_data_1"
                            },
                            "udf2": {
                              "type": "string",
                              "example": "test_data_2"
                            },
                            "udf3": {
                              "type": "string",
                              "example": "test_data_3"
                            }
                          }
                        }
                      }
                    },
                    {
                      "title": "initiated with payment agreement",
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "auth_TS02A3120230103t5BD1406164"
                        },
                        "object": {
                          "type": "string",
                          "example": "authorize"
                        },
                        "customer_initiated": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "live_mode": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "api_version": {
                          "type": "string",
                          "example": "V2"
                        },
                        "method": {
                          "type": "string",
                          "example": "CREATE"
                        },
                        "status": {
                          "type": "string",
                          "example": "INITIATED"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        },
                        "threeDSecure": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "save_card": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "merchant_id": {
                          "type": "string",
                          "example": ""
                        },
                        "product": {
                          "type": "string",
                          "example": "GOSELL"
                        },
                        "statement_descriptor": {
                          "type": "string",
                          "example": "sample"
                        },
                        "transaction": {
                          "type": "object",
                          "properties": {
                            "timezone": {
                              "type": "string",
                              "example": "UTC+03:00"
                            },
                            "created": {
                              "type": "string",
                              "example": "1686704611242"
                            },
                            "url": {
                              "type": "string",
                              "example": "https://sandbox.payments.tap.company/test_gosell/v2/payment/tap_process.aspx?auth=qU%2fYHoOr4bn05rJaqU%2b%2fQCLvSZTftYoZXK0LVCOi3yI%3d"
                            },
                            "expiry": {
                              "type": "object",
                              "properties": {
                                "period": {
                                  "type": "integer",
                                  "example": 30,
                                  "default": 0
                                },
                                "type": {
                                  "type": "string",
                                  "example": "MINUTE"
                                }
                              }
                            },
                            "asynchronous": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "amount": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "currency": {
                              "type": "string",
                              "example": "KWD"
                            }
                          }
                        },
                        "reference": {
                          "type": "object",
                          "properties": {
                            "transaction": {
                              "type": "string",
                              "example": "txn_0001"
                            },
                            "order": {
                              "type": "string",
                              "example": "ord_0001"
                            }
                          }
                        },
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "100"
                            },
                            "message": {
                              "type": "string",
                              "example": "Initiated"
                            }
                          }
                        },
                        "card": {
                          "type": "object",
                          "properties": {
                            "object": {
                              "type": "string",
                              "example": "card"
                            },
                            "first_six": {
                              "type": "string",
                              "example": "424242"
                            },
                            "last_four": {
                              "type": "string",
                              "example": "4242"
                            }
                          }
                        },
                        "receipt": {
                          "type": "object",
                          "properties": {
                            "email": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "sms": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            }
                          }
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "cus_TS01A4620230032p4KP1406279"
                            },
                            "first_name": {
                              "type": "string",
                              "example": "Test"
                            },
                            "last_name": {
                              "type": "string",
                              "example": "Test"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@test.com"
                            },
                            "phone": {
                              "type": "object",
                              "properties": {
                                "country_code": {
                                  "type": "string",
                                  "example": "965"
                                },
                                "number": {
                                  "type": "string",
                                  "example": "50000000"
                                }
                              }
                            }
                          }
                        },
                        "source": {
                          "type": "object",
                          "properties": {
                            "object": {
                              "type": "string",
                              "example": "token"
                            },
                            "id": {
                              "type": "string",
                              "example": "tok_Om5q623220khi113ke54568"
                            }
                          }
                        },
                        "redirect": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/redirecturl"
                            }
                          }
                        },
                        "post": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/posturl"
                            }
                          }
                        },
                        "auto": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "type": {
                              "type": "string",
                              "example": "VOID"
                            },
                            "time": {
                              "type": "integer",
                              "example": 168,
                              "default": 0
                            }
                          }
                        },
                        "metadata": {
                          "type": "object",
                          "properties": {
                            "udf1": {
                              "type": "string",
                              "example": "test_data_1"
                            },
                            "udf2": {
                              "type": "string",
                              "example": "test_data_2"
                            },
                            "udf3": {
                              "type": "string",
                              "example": "test_data_3"
                            }
                          }
                        }
                      }
                    },
                    {
                      "title": "authorized response with payment agreement",
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "auth_TS02A3120230103t5BD1406164"
                        },
                        "object": {
                          "type": "string",
                          "example": "authorize"
                        },
                        "customer_initiated": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "live_mode": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "api_version": {
                          "type": "string",
                          "example": "V2"
                        },
                        "method": {
                          "type": "string",
                          "example": "GET"
                        },
                        "status": {
                          "type": "string",
                          "example": "AUTHORIZED"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        },
                        "threeDSecure": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "save_card": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "merchant_id": {
                          "type": "string",
                          "example": ""
                        },
                        "product": {
                          "type": "string",
                          "example": "GOSELL"
                        },
                        "statement_descriptor": {
                          "type": "string",
                          "example": "sample"
                        },
                        "transaction": {
                          "type": "object",
                          "properties": {
                            "authorization_id": {
                              "type": "string",
                              "example": "101224"
                            },
                            "timezone": {
                              "type": "string",
                              "example": "UTC+03:00"
                            },
                            "created": {
                              "type": "string",
                              "example": "1686704611242"
                            },
                            "expiry": {
                              "type": "object",
                              "properties": {
                                "period": {
                                  "type": "integer",
                                  "example": 30,
                                  "default": 0
                                },
                                "type": {
                                  "type": "string",
                                  "example": "MINUTE"
                                }
                              }
                            },
                            "asynchronous": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "amount": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "currency": {
                              "type": "string",
                              "example": "KWD"
                            }
                          }
                        },
                        "reference": {
                          "type": "object",
                          "properties": {
                            "track": {
                              "type": "string",
                              "example": "tck_TS03A3220230103Zi291406883"
                            },
                            "payment": {
                              "type": "string",
                              "example": "3214230103068836721"
                            },
                            "gateway": {
                              "type": "string",
                              "example": "123456789012345"
                            },
                            "acquirer": {
                              "type": "string",
                              "example": "316422101224"
                            },
                            "transaction": {
                              "type": "string",
                              "example": "txn_0001"
                            },
                            "order": {
                              "type": "string",
                              "example": "ord_0001"
                            }
                          }
                        },
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "001"
                            },
                            "message": {
                              "type": "string",
                              "example": "Authorized"
                            }
                          }
                        },
                        "security": {
                          "type": "object",
                          "properties": {
                            "threeDSecure": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "example": "3ds_TS05A3120230103Ym2q1406242"
                                },
                                "status": {
                                  "type": "string",
                                  "example": "Y"
                                }
                              }
                            }
                          }
                        },
                        "acquirer": {
                          "type": "object",
                          "properties": {
                            "response": {
                              "type": "object",
                              "properties": {
                                "code": {
                                  "type": "string",
                                  "example": "00"
                                },
                                "message": {
                                  "type": "string",
                                  "example": "Approved"
                                }
                              }
                            }
                          }
                        },
                        "card": {
                          "type": "object",
                          "properties": {
                            "object": {
                              "type": "string",
                              "example": "card"
                            },
                            "first_six": {
                              "type": "string",
                              "example": "424242"
                            },
                            "brand": {
                              "type": "string",
                              "example": "VISA"
                            },
                            "last_four": {
                              "type": "string",
                              "example": "4242"
                            }
                          }
                        },
                        "receipt": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "203214230103061154"
                            },
                            "email": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "sms": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            }
                          }
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "cus_TS01A4620230032p4KP1406279"
                            },
                            "first_name": {
                              "type": "string",
                              "example": "Test"
                            },
                            "last_name": {
                              "type": "string",
                              "example": "Test"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@test.com"
                            },
                            "phone": {
                              "type": "object",
                              "properties": {
                                "country_code": {
                                  "type": "string",
                                  "example": "965"
                                },
                                "number": {
                                  "type": "string",
                                  "example": "50000000"
                                }
                              }
                            }
                          }
                        },
                        "source": {
                          "type": "object",
                          "properties": {
                            "object": {
                              "type": "string",
                              "example": "token"
                            },
                            "type": {
                              "type": "string",
                              "example": "CARD_NOT_PRESENT"
                            },
                            "payment_type": {
                              "type": "string",
                              "example": "CREDIT"
                            },
                            "payment_method": {
                              "type": "string",
                              "example": "VISA"
                            },
                            "channel": {
                              "type": "string",
                              "example": "INTERNET"
                            },
                            "id": {
                              "type": "string",
                              "example": "tok_Om5q623220khi113ke54568"
                            }
                          }
                        },
                        "redirect": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "SUCCESS"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/redirecturl"
                            }
                          }
                        },
                        "post": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/posturl"
                            }
                          }
                        },
                        "auto": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "SCHEDULED"
                            },
                            "type": {
                              "type": "string",
                              "example": "VOID"
                            },
                            "time": {
                              "type": "integer",
                              "example": 168,
                              "default": 0
                            }
                          }
                        },
                        "description": {
                          "type": "string",
                          "example": ""
                        },
                        "metadata": {
                          "type": "object",
                          "properties": {
                            "udf1": {
                              "type": "string",
                              "example": "test_data_1"
                            },
                            "udf2": {
                              "type": "string",
                              "example": "test_data_2"
                            },
                            "udf3": {
                              "type": "string",
                              "example": "test_data_3"
                            }
                          }
                        },
                        "payment_agreement": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "payment_agreement_TS05A1920230911b2K12105431"
                            },
                            "total_payments_count": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n\t\"errors\": [\n\t\t{\n\t\t\t\"code\": \"1125\",\n\t\t\t\"description\": \"We were unable to process your payment. Please verify your payment method or card details and try again.\"\n\t\t}\n\t]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "1125"
                          },
                          "description": {
                            "type": "string",
                            "example": "We were unable to process your payment. Please verify your payment method or card details and try again."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false,
        "parameters": [
          {
            "in": "header",
            "name": "lang_code",
            "schema": {
              "type": "string",
              "default": "en"
            },
            "description": "change the language in the redirection page to \"en\" or \"ar\""
          }
        ]
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/update-an-authorize.md -->

---
updatedAt: 2025-06-12T00:05:36.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Update an Authorize

This endpoint updates the required details for any specified authorized transactions.

To update an authorized transaction, set the desired values for the parameters. Any parameters that are not provided will be left unchanged. This request only accepts the description, metadata, and receipt arguments.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "authorize",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/authorize"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{authorize_id}": {
      "put": {
        "summary": "Update an Authorize",
        "description": "This endpoint updates the required details for any specified authorized transactions.",
        "operationId": "update-an-authorize",
        "parameters": [
          {
            "name": "authorize_id",
            "in": "path",
            "schema": {
              "type": "string",
              "default": "auth_TS010720221114Hn5q2609463"
            },
            "required": true
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "description": {
                    "type": "string",
                    "description": "The description of the authorize.",
                    "default": "Test Updated"
                  },
                  "metadata": {
                    "type": "object",
                    "description": "The details of the metadata key/value pairs that need to be updated. Individual keys can be unset by posting an empty value to them. All keys can be reset by posting an empty value to metadata.",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "default": "test_data_1"
                      },
                      "udf2": {
                        "type": "string",
                        "default": "test_data_2"
                      },
                      "udf3": {
                        "type": "string",
                        "default": "test_data_3"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n\t\"id\": \"auth_TS065220221533k5FK1505634\",\n\t\"object\": \"authorize\",\n\t\"live_mode\": false,\n\t\"api_version\": \"V2\",\n\t\"method\": \"UPDATE\",\n\t\"status\": \"AUTHORIZED\",\n\t\"amount\": 1,\n\t\"currency\": \"KWD\",\n\t\"threeDSecure\": true,\n\t\"save_card\": false,\n\t\"merchant_id\": \"\",\n\t\"product\": \"\",\n\t\"statement_descriptor\": \"sample\",\n\t\"transaction\": {\n\t\t\"authorization_id\": \"067245\",\n\t\t\"timezone\": \"UTC+03:00\",\n\t\t\"created\": \"1652628981168\",\n\t\t\"expiry\": {\n\t\t\t\"period\": 30,\n\t\t\t\"type\": \"MINUTE\"\n\t\t},\n\t\t\"asynchronous\": false,\n\t\t\"amount\": 1,\n\t\t\"currency\": \"KWD\"\n\t},\n\t\"reference\": {\n\t\t\"track\": \"tck_TS055220221533Kb9e1505666\",\n\t\t\"payment\": \"5215221533056668493\",\n\t\t\"gateway\": \"123456789\",\n\t\t\"acquirer\": \"213509067245\",\n\t\t\"transaction\": \"txn_0001\",\n\t\t\"order\": \"ord_0001\"\n\t},\n\t\"response\": {\n\t\t\"code\": \"001\",\n\t\t\"message\": \"Authorized\"\n\t},\n\t\"acquirer\": {\n\t\t\"response\": {\n\t\t\t\"code\": \"00\",\n\t\t\t\"message\": \"Approved\"\n\t\t}\n\t},\n\t\"card\": {\n\t\t\"object\": \"card\",\n\t\t\"first_six\": \"512345\",\n\t\t\"last_four\": \"0008\"\n\t},\n\t\"receipt\": {\n\t\t\"id\": \"205215221533050296\",\n\t\t\"email\": true,\n\t\t\"sms\": true\n\t},\n\t\"customer\": {\n\t\t\"id\": \"cus_TS072120221536Ol2j1505528\",\n\t\t\"first_name\": \"Test\",\n\t\t\"last_name\": \"Test\",\n\t\t\"email\": \"test@test.com\",\n\t\t\"phone\": {\n\t\t\t\"country_code\": \"965\",\n\t\t\t\"number\": \"50000000\"\n\t\t}\n\t},\n\t\"source\": {\n\t\t\"object\": \"token\",\n\t\t\"type\": \"CARD_NOT_PRESENT\",\n\t\t\"payment_type\": \"CREDIT\",\n\t\t\"payment_method\": \"MASTERCARD\",\n\t\t\"channel\": \"INTERNET\",\n\t\t\"id\": \"tok_6Y1J1922931uU8T15B148555\"\n\t},\n\t\"redirect\": {\n\t\t\"status\": \"SUCCESS\",\n\t\t\"url\": \"http://your_website.com/redirecturl\"\n\t},\n\t\"post\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"url\": \"http://your_website.com/posturl\"\n\t},\n\t\"auto\": {\n\t\t\"status\": \"SCHEDULED\",\n\t\t\"type\": \"VOID\",\n\t\t\"time\": 100\n\t},\n\t\"description\": \"Test Updated\",\n\t\"metadata\": {\n\t\t\"udf1\": \"test_data_1\",\n\t\t\"udf2\": \"test_data_2\",\n\t\t\"udf3\": \"test_data_3\"\n\t}\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "auth_TS065220221533k5FK1505634"
                    },
                    "object": {
                      "type": "string",
                      "example": "authorize"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "api_version": {
                      "type": "string",
                      "example": "V2"
                    },
                    "method": {
                      "type": "string",
                      "example": "UPDATE"
                    },
                    "status": {
                      "type": "string",
                      "example": "AUTHORIZED"
                    },
                    "amount": {
                      "type": "integer",
                      "example": 1,
                      "default": 0
                    },
                    "currency": {
                      "type": "string",
                      "example": "KWD"
                    },
                    "threeDSecure": {
                      "type": "boolean",
                      "example": true,
                      "default": true
                    },
                    "save_card": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "merchant_id": {
                      "type": "string",
                      "example": ""
                    },
                    "product": {
                      "type": "string",
                      "example": ""
                    },
                    "statement_descriptor": {
                      "type": "string",
                      "example": "sample"
                    },
                    "transaction": {
                      "type": "object",
                      "properties": {
                        "authorization_id": {
                          "type": "string",
                          "example": "067245"
                        },
                        "timezone": {
                          "type": "string",
                          "example": "UTC+03:00"
                        },
                        "created": {
                          "type": "string",
                          "example": "1652628981168"
                        },
                        "expiry": {
                          "type": "object",
                          "properties": {
                            "period": {
                              "type": "integer",
                              "example": 30,
                              "default": 0
                            },
                            "type": {
                              "type": "string",
                              "example": "MINUTE"
                            }
                          }
                        },
                        "asynchronous": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amount": {
                          "type": "integer",
                          "example": 1,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        }
                      }
                    },
                    "reference": {
                      "type": "object",
                      "properties": {
                        "track": {
                          "type": "string",
                          "example": "tck_TS055220221533Kb9e1505666"
                        },
                        "payment": {
                          "type": "string",
                          "example": "5215221533056668493"
                        },
                        "gateway": {
                          "type": "string",
                          "example": "123456789"
                        },
                        "acquirer": {
                          "type": "string",
                          "example": "213509067245"
                        },
                        "transaction": {
                          "type": "string",
                          "example": "txn_0001"
                        },
                        "order": {
                          "type": "string",
                          "example": "ord_0001"
                        }
                      }
                    },
                    "response": {
                      "type": "object",
                      "properties": {
                        "code": {
                          "type": "string",
                          "example": "001"
                        },
                        "message": {
                          "type": "string",
                          "example": "Authorized"
                        }
                      }
                    },
                    "acquirer": {
                      "type": "object",
                      "properties": {
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "00"
                            },
                            "message": {
                              "type": "string",
                              "example": "Approved"
                            }
                          }
                        }
                      }
                    },
                    "card": {
                      "type": "object",
                      "properties": {
                        "object": {
                          "type": "string",
                          "example": "card"
                        },
                        "first_six": {
                          "type": "string",
                          "example": "512345"
                        },
                        "last_four": {
                          "type": "string",
                          "example": "0008"
                        }
                      }
                    },
                    "receipt": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "205215221533050296"
                        },
                        "email": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "sms": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        }
                      }
                    },
                    "customer": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "cus_TS072120221536Ol2j1505528"
                        },
                        "first_name": {
                          "type": "string",
                          "example": "Test"
                        },
                        "last_name": {
                          "type": "string",
                          "example": "Test"
                        },
                        "email": {
                          "type": "string",
                          "example": "test@test.com"
                        },
                        "phone": {
                          "type": "object",
                          "properties": {
                            "country_code": {
                              "type": "string",
                              "example": "965"
                            },
                            "number": {
                              "type": "string",
                              "example": "50000000"
                            }
                          }
                        }
                      }
                    },
                    "source": {
                      "type": "object",
                      "properties": {
                        "object": {
                          "type": "string",
                          "example": "token"
                        },
                        "type": {
                          "type": "string",
                          "example": "CARD_NOT_PRESENT"
                        },
                        "payment_type": {
                          "type": "string",
                          "example": "CREDIT"
                        },
                        "payment_method": {
                          "type": "string",
                          "example": "MASTERCARD"
                        },
                        "channel": {
                          "type": "string",
                          "example": "INTERNET"
                        },
                        "id": {
                          "type": "string",
                          "example": "tok_6Y1J1922931uU8T15B148555"
                        }
                      }
                    },
                    "redirect": {
                      "type": "object",
                      "properties": {
                        "status": {
                          "type": "string",
                          "example": "SUCCESS"
                        },
                        "url": {
                          "type": "string",
                          "example": "http://your_website.com/redirecturl"
                        }
                      }
                    },
                    "post": {
                      "type": "object",
                      "properties": {
                        "status": {
                          "type": "string",
                          "example": "PENDING"
                        },
                        "url": {
                          "type": "string",
                          "example": "http://your_website.com/posturl"
                        }
                      }
                    },
                    "auto": {
                      "type": "object",
                      "properties": {
                        "status": {
                          "type": "string",
                          "example": "SCHEDULED"
                        },
                        "type": {
                          "type": "string",
                          "example": "VOID"
                        },
                        "time": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        }
                      }
                    },
                    "description": {
                      "type": "string",
                      "example": "Test Updated"
                    },
                    "metadata": {
                      "type": "object",
                      "properties": {
                        "udf1": {
                          "type": "string",
                          "example": "test_data_1"
                        },
                        "udf2": {
                          "type": "string",
                          "example": "test_data_2"
                        },
                        "udf3": {
                          "type": "string",
                          "example": "test_data_3"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n\t\"errors\": [\n\t\t{\n\t\t\t\"code\": \"2102\",\n\t\t\t\"description\": \"Request not found\"\n\t\t}\n\t]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "2102"
                          },
                          "description": {
                            "type": "string",
                            "example": "Request not found"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/download-authorize.md -->

---
updatedAt: 2025-06-12T00:05:38.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Download Authorize

This endpoint allows you to retrieve a list of authorizes with detailed information. The response returned can be saved in a CSV file. Each row represents an authorization with its respective details, and the first row contains the headers describing each field.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "authorize",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/authorize"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/download": {
      "post": {
        "summary": "Download Authorize",
        "description": "This endpoint allows you to retrieve a list of authorizes with detailed information. The response returned can be saved in a CSV file. Each row represents an authorization with its respective details, and the first row contains the headers describing each field.",
        "operationId": "download-authorize",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "period": {
                    "type": "object",
                    "description": "Retrieve charges for a selected period",
                    "properties": {
                      "date": {
                        "type": "object",
                        "description": "The from and to dates of the required authorizes.",
                        "properties": {
                          "from": {
                            "type": "integer",
                            "description": "The \"from\" date (created date of the authorize) in milliseconds (Unix epoch time).",
                            "default": 1662035009000,
                            "format": "int32"
                          },
                          "to": {
                            "type": "integer",
                            "description": "The \"to\" date (created date of the authorize) in milliseconds (Unix epoch time).",
                            "default": 1664367809000,
                            "format": "int32"
                          }
                        }
                      }
                    }
                  },
                  "merchants": {
                    "type": "array",
                    "description": "List of merchant IDs for which the charges are being queried",
                    "default": [
                      "599242"
                    ],
                    "items": {
                      "type": "string"
                    }
                  },
                  "payouts": {
                    "type": "object",
                    "description": "Retrieve charges based on payouts",
                    "properties": {}
                  },
                  "status": {
                    "type": "string",
                    "description": "Retrieve the selected list of charges info by charge status. Values can be: INITIATED, IN_PROGRESS, ABANDONED, CANCELLED, FAILED, DECLINED, RESTRICTED, CAPTURED, VOID, TIMEDOUT or UNKNOWN"
                  },
                  "sources": {
                    "type": "array",
                    "description": "Array of sources (you can specify the list of Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "payment_methods": {
                    "type": "array",
                    "description": "Array of payment methods (you can specify the list of payment method Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "customers": {
                    "type": "array",
                    "description": "Array of customers (you can specify the list of Customer ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "starting_after": {
                    "type": "string",
                    "description": "A cursor for use in pagination. The starting_after parameter takes a charge ID that determines your position in the list. For example, if your list request returns 50 charges that end with cus_foo, you can use starting_after=cus_foo in your next call to retrieve the next page of the list."
                  },
                  "charge_created": {
                    "type": "string",
                    "description": "Created date (charge created date), Measured in Unix Epoch Timestamp (milliseconds)."
                  },
                  "mobile": {
                    "type": "string",
                    "description": "Filter the results based on customer mobile number"
                  },
                  "email": {
                    "type": "string",
                    "description": "filter the results based on customer email"
                  },
                  "limit": {
                    "type": "string",
                    "description": "The maximum number of charges to return in a single call. Default: 25; Maximum: 50."
                  },
                  "order": {
                    "type": "string",
                    "description": "Sort the results Ascending or Descending by date"
                  },
                  "order_by": {
                    "type": "string",
                    "description": "Defaults to date"
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Filter the results based on meta data values",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "default": "test_data_1"
                      },
                      "udf2": {
                        "type": "string",
                        "default": "test_data_2"
                      },
                      "udf3": {
                        "type": "string",
                        "default": "test_data_3"
                      }
                    }
                  },
                  "currency": {
                    "type": "string",
                    "description": "Filter the charges based on charge currency"
                  },
                  "reference": {
                    "type": "object",
                    "properties": {
                      "transaction": {
                        "type": "string",
                        "description": "Merchant Transaction Reference Number",
                        "default": "txn_0001"
                      },
                      "order": {
                        "type": "string",
                        "description": "Merchant Order Reference Number",
                        "default": "ord_0001"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "text/plain": {
                "examples": {
                  "Result": {
                    "value": "payout_id,settlement_id,charge_id,currency,amount,status,authorization_id,status_code,status_message,gateway_code,gateway_message,issuer_code,issuer_message,charge_date,capture_date,post_date,settlement_date,payout_date,track_id,reference_gateway,reference_acquirer,reference_transaction,reference_order,receipt,customer_id,customer_name,customer_phone_code,customer_phone,customer_email,first_eight,last_four,issuer_country,payment_method,payment_scheme,payment_type,merchant_id,product,post_currency,post_amount,fee,fee_vat,net_amount,metadata_1,metadata_2,metadata_3,metadata_4,metadata_5\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:43 AM,28/07/2024 12:44 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 10:33 AM,28/07/2024 10:35 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,MASTERCARD,MASTERCARD,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:50 AM,28/07/2024 11:52 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:58 AM,28/07/2024 11:59 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,VISA,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:02 PM,28/07/2024 12:03 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:12 PM,28/07/2024 12:13 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:16 PM,28/07/2024 12:16 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 01:38 PM,28/07/2024 01:38 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:50 PM,28/07/2024 02:50 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:57 PM,28/07/2024 02:57 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 03:00 PM,28/07/2024 03:00 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:25 PM,28/07/2024 06:26 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,950.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:28 PM,28/07/2024 06:28 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,950.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:39 PM,28/07/2024 07:39 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:41 PM,28/07/2024 07:42 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,"
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/charges.md -->

---
updatedAt: 2026-06-15T11:47:20.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Charges

This section will describe the Charges API overview, the request and response example.

## Overview

To directly charge a credit or debit card, submit a request to create a charge using the [Create a Charge](https://developers.tap.company/reference/create-a-charge) endpoint. All charges are identified by unique charge\_ids. You can also retrieve a charge, refund a charge or retrieve a list of charges.

You can also use this charges endpoint to Capture an authorized transaction.

## The Payment Source Object

In the charge request, include `source.id` to indicate the payment source at the time of the transaction.\
The possible values are below based on your choice.

| Source ID                | Description                                                                                                                                                                                                                                                                                   |
| :----------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src_sa.mada`            | **mada** (local payment switch in **KSA**). For this payment method, a `transaction.url` is always returned. Hence the user has to be redirected to this page after the Charge is `INITIATED`.                                                                                                |
| `src_kw.knet`            | **KNET** (local payment switch in **Kuwait**). For this payment method, a `transaction.url` is always returned. Hence the user has to be redirected to this page after the Charge is `INITIATED`.                                                                                             |
| `src_eg.fawry`           | **FAWRY** (local payment switch in **Egypt**). For this payment method, a `transaction.url` is always returned with the Fawry order details. Hence the user has to be redirected to this page after the Charge is `IN PROGRESS` so that the user can complete the payment at the Fawry Store. |
| `src_bh.benefit`         | **Benefit** (local payment switch in **Bahrain**). For this payment method, a `transaction.url` is always returned. Hence the user has to be redirected to this page after the Charge is `INITIATED`.                                                                                         |
| src\_benefitpay          | **Benefit** (local payment switch in **Bahrain**). For this payment method, a `transaction.url` is always returned. Hence the user has to be redirected to this page after the Charge is `INITIATED`with two option to pay with QR code or pay by benefit pay app directly.                   |
| src\_qa.qpay             | **NAPS/QPAY** (local payment switch in **Qatar**) . For this payment method, a `transaction.url` is always returned in the response, hence the user has to be redirected to this page after the Charge is `INITIATED`.                                                                        |
| `src_tabby.installement` | With **Tabby**, you can split your purchases into 4 interest-free payments, online or in-store. Here is the integration [guide](tabby).                                                                                                                                                       |
| src\_apple\_pay          | With **Apple pay**, you can pay with your apple device and by using safari browser easily.                                                                                                                                                                                                    |
| src\_google\_pay         | With **Google pay**, allow you to pay with your google account wallet.                                                                                                                                                                                                                        |
| src\_samsung\_pay        | With **Samsung Pay**, allow you to pay using Samsung Pay wallet.                                                                                                                                                                                                                              |
| src\_sa.stcpay           | **STC Pay** allows the customers in KSA to pay with their phone numbers registred in STC Pay                                                                                                                                                                                                  |
| src\_omannet             | **Omannet** (local payment switch in **Oman**) . For this payment method, a `transaction.url` is always returned in the response, hence the user has to be redirected to this page after the Charge is `INITIATED`.                                                                           |
| `token_id`               | To capture the amount using the `token.id` generated from [Create a Token](https://developers.tap.company/reference/create-a-token) or [Card SDK](https://developers.tap.company/docs/card-js-library) or [Checkout SDK](https://developers.tap.company/docs/checkout-js-library).                                                                                                                 |
| `authorize_id`           | To capture the amount using the `authorize.id` generated from [Create an Authorize](https://developers.tap.company/reference/create-an-authorize).                                                                                                                                                                                 |
| `src_card`               | To display ONLY the Card payment methods on a Tap hosted page. The [Create a Charge](https://developers.tap.company/reference/create-a-charge) will return the `transaction.url` for redirecting the user to the Tap hosted page.                                                                                                  |
| `src_all`                | To display all the payment methods enabled for the Merchant ID on a Tap hosted Page. The [Create a Charge](https://developers.tap.company/reference/create-a-charge) will return the `transaction.url` to redirect the user to the Tap hosted page.                                                                                |

> 📘 Redirect Payment Flow
>
> For **KNET, mada, Benefit** and 3D Secure transactions, `redirect.url` should be passed in the Charges Request.

<hr />

## Charge Payment Request

Sample

```json
{
  "amount": 10,
  "currency": "AED",
  "threeDSecure": true,
  "save_card": false/true,    //based on your choice
  "customer_initiated":true,
  "description": "Test Description",
  "statement_descriptor": "Sample",
  "metadata": {
    "udf1": "test 1",
    "udf2": "test 2"
  },
  "reference": {
    "transaction": "txn_0001",
    "order": "ord_0001"
  },
  "receipt": {
    "email": true,
    "sms": false
  },
"customer":{
      "first_name":"Waleed",
      "last_name":"Asghar",
      "email":"w.asghar@tap.company",
      "phone":{
         "country_code":"971",
         "number":"586275033"
      }
   },
   "merchant":{
       "id": ""
   },
   "source": {
    "id": "src_all"
  },
  "post": {
    "url": "http://your_website.com/post_url"
  },
  "redirect": {
    "url": "http://your_website.com/redirect_url"
  }
}
```

## To Split The Payments (for Marketplace)

To split the amount, you can pass this optional Destinations Object in the charge request. And define the destination ID/s, desired amount, and currency. It will allow splitting the amount with sub-merchants(destinations), and the remaining amount will stay in the master account/wallet.

```json
"destinations": {
    "destination": [
      {
        "id": "480593",
        "amount": 2,
        "currency": "AED"
      },
      {
        "id": "486374",
        "amount": 3,
        "currency": "AED"
      }
    ]
  },
```

<hr />

## To Set an Expiry period

The default transaction expiry period is 30 minutes, but it can be adjusted. You can set it to a minimum of 5 minutes and a maximum of 60 minutes by including the optional `transaction` object and specifying the desired period as shown below.

```json
  "transaction": {
        "expiry": {
            "period": 60,
            "type": "MINUTE"
        }
    },
```

## Post Payment Response Details

If the charge request is valid, then Tap will return the charge response which includes the "status" field defining the status of the charge. The possible values are below

`INITIATED, ABANDONED, CANCELLED, FAILED, DECLINED, RESTRICTED, CAPTURED, VOID, TIMEDOUT, UNKNOWN`

`INITIATED` - Tap will provide the payment URL (`transaction.url`) to process the payment.\
The customer should be redirected to this URL in order to complete the payment.

`CAPTURED` - Amount was successfully charged.

`ABANDONED, CANCELLED, FAILED, DECLINED, RESTRICTED, VOID, TIMEDOUT, UNKNOWN` - Payment failed. Use the charge response code and message to identify the reason for failure.

`customer.id`\
If you did not provide a customer ID in the charge request, Tap will create a customer ID for each successful transaction and share it within the charge response. You can store this customer ID for future charges, and authorizations, or for getting the list of charges or authorized transactions. You can also create a customer using [Create a Customer](https://developers.tap.company/reference/create-a-customer)

`card.id`\
If you requested to save the card in the charge request, Tap will save the card and provide a card ID in the charge response if the transaction is successful. You can save this card ID and use it for future charges or authorizations. However, the card ID cannot be used directly in the charge or authorization request. You must first create a token ID using the saved card's ID and then pass the token ID along with the customer ID in the charge or authorization request.

### Expected Response

Sample

```json
{
    "id": "chg_TS03A2220231551Ha3j1408926",
    "object": "charge",
    "live_mode": false,
    "customer_initiated": true,
    "api_version": "V2",
    "method": "GET",
    "status": "CAPTURED",
    "amount": 10.00,
    "currency": "AED",
    "threeDSecure": true,
    "card_threeDSecure": false,
    "save_card": true,
    "merchant_id": "",
    "product": "GOSELL",
    "statement_descriptor": "Sample",
    "description": "Test Description",
    "metadata": {
        "udf1": "test 1",
        "udf2": "test 2"
    },
    "order": {
        "id": "ord_lWdQ29231251p2pQ14NO7c311"
    },
    "transaction": {
        "authorization_id": "030982",
        "timezone": "UTC+03:00",
        "created": "1692028310505",
        "expiry": {
            "period": 30,
            "type": "MINUTE"
        },
        "asynchronous": false,
        "amount": 10.00,
        "currency": "AED"
    },
    "reference": {
        "track": "tck_TS01A2220231551t1K31408958",
        "payment": "2214231551089588145",
        "gateway": "123456789012345",
        "acquirer": "322612030982",
        "transaction": "txn_0001",
        "order": "ord_0001"
    },
    "response": {
        "code": "000",
        "message": "Captured"
    },
    "security": {
        "threeDSecure": {
            "id": "3ds_TS06A5020231551j5JH1408505",
            "status": "Y"
        }
    },
    "acquirer": {
        "response": {
            "code": "00",
            "message": "Approved"
        }
    },
    "gateway": {
        "response": {
            "code": "0",
            "message": "Transaction Approved"
        }
    },
    "card": {
        "id": "card_NOSc48231251fiLc14rl7u285",
        "object": "card",
        "first_six": "411111",
        "scheme": "VISA",
        "brand": "VISA",
        "last_four": "1111"
    },
    "receipt": {
        "id": "202314231551081692",
        "email": true,
        "sms": false
    },
    "customer": {
        "id": "cus_TS06A5220231551Rl7y1408020",
        "first_name": "Waleed",
        "last_name": "Asghar",
        "email": "w.asghar@tap.company",
        "phone": {
            "country_code": "971",
            "number": "586275033"
        }
    },
    "merchant": {
        "country": "AE",
        "currency": "AED",
        "id": "14583257"
    },
    "source": {
        "object": "token",
        "type": "CARD_NOT_PRESENT",
        "payment_type": "CREDIT",
        "payment_method": "VISA",
        "channel": "INTERNET",
        "id": "tok_mgtn48231251SX3414YZ7l282"
    },
    "redirect": {
        "status": "SUCCESS",
        "url": "http://your_website.com/redirect_url"
    },
    "post": {
        "status": "ERROR",
        "url": "http://your_website.com/post_url"
    },
    "activities": [
        {
            "id": "activity_TS07A5220231551Mj841408864",
            "object": "activity",
            "created": 1692028310505,
            "status": "INITIATED",
            "currency": "AED",
            "amount": 10.00,
            "remarks": "charge - created"
        },
        {
            "id": "activity_TS05A1020231552Oe1m1408270",
            "object": "activity",
            "created": 1692028330270,
            "status": "CAPTURED",
            "currency": "AED",
            "amount": 10.00,
            "remarks": "charge - captured"
        }
    ],
    "auto_reversed": false,
    "payment_agreement": {
        "id": "payment_agreement_h5Rp522312517fHg14Vg7a661",
        "type": "UNSCHEDULED",
        "total_payments_count": 1,
        "contract": {
            "id": "card_NOSc48231251fiLc14rl7u285",
            "customer_id": "cus_TS06A5220231551Rl7y1408020",
            "type": "SAVED_CARD"
        },
        "metadata": {
            "txn_type": "CHARGE",
            "txn_id": "chg_TS03A2220231551Ha3j1408926",
            "terminal_id": "ter_p3F64020211320j6XQ1002702"
        }
    }
}
```


---
<!-- https://developers.tap.company/reference/create-a-charge.md -->

---
updatedAt: 2025-06-12T00:06:11.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Charge

This endpoint initiates a charge request to charge a credit card or any other payment source.

If your API key is in test mode, the provided payment source (e.g., [test card](https://developers.tap.company/reference/testing-cards)) will not be charged, although all other operations will be treated as if in live mode (Tap assumes that the charge would have been completed successfully.)

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "charges.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/charges"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Charge",
        "description": "This endpoint initiates a charge request to charge a credit card or any other payment source.",
        "operationId": "create-a-charge",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount",
                  "currency",
                  "customer",
                  "source",
                  "redirect"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "description": "The amount to be collected by this payment, in ISO standard decimal places. A positive decimal representing how much to charge in the currency unit (e.g: 100 to charge $100 and 100.5 to charge $100.50). The minimum amount is $0.100 for any charge currency.",
                    "default": 1,
                    "format": "float"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Three-letter ISO currency code, in uppercase. Must be a supported currency.",
                    "default": "KWD"
                  },
                  "customer_initiated": {
                    "type": "boolean",
                    "description": "This parameter determines whether the charge was initiated by customer or not",
                    "default": true
                  },
                  "threeDSecure": {
                    "type": "boolean",
                    "description": "The 3D Secure request status for a particular charge. Values can be either ``true`` or ``false``.",
                    "default": true
                  },
                  "save_card": {
                    "type": "boolean",
                    "description": "Payer can save credit cards for future purpose but a customer phone number is required to save the card. Values can be either be True or False. In order to use this feature, save card feature needs to be activated on the Merchant Account.",
                    "default": false
                  },
                  "payment_agreement": {
                    "type": "object",
                    "description": "Serves as a unique identifier for referencing and managing the payment agreement",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Serves as a unique identifier for referencing and managing the payment agreement."
                      },
                      "contract": {
                        "type": "object",
                        "description": "Represents the unique identifier for the associated contract, helping in identification and referencing.",
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "Uniquely identifies the agreement between the merchant and the customer, using an invoice ID, subscription ID, card ID, or order ID."
                          }
                        }
                      }
                    }
                  },
                  "description": {
                    "type": "string",
                    "description": "An arbitrary string which you can attach to a ``Charge`` request with more details, if needed.",
                    "default": "Test Description"
                  },
                  "order": {
                    "type": "object",
                    "description": "The object represents a specific order information such as order ID of the related transaction.",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "The ID of the Order"
                      }
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "The set of key-value pairs that you can attach to an object. This can be useful for storing additional information about the object in a structured format.",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "description": "Merchant can define new parameters (key/value pairs) within this metadata object.",
                        "default": "Metadata 1"
                      }
                    }
                  },
                  "receipt": {
                    "type": "object",
                    "description": "Note: this feature is no longer supported",
                    "properties": {
                      "email": {
                        "type": "boolean",
                        "description": "Set it as ``true` if this charge’s receipt needs to be sent to the customer's email address.",
                        "default": false
                      },
                      "sms": {
                        "type": "boolean",
                        "description": "Set it as ``true` if this charge’s receipt needs to be sent to the customer's phone number.",
                        "default": false
                      }
                    }
                  },
                  "reference": {
                    "type": "object",
                    "description": "The reference numbers related to the charge.",
                    "properties": {
                      "transaction": {
                        "type": "string",
                        "description": "The transaction reference number provided by the Merchant.",
                        "default": "txn_01"
                      },
                      "order": {
                        "type": "string",
                        "description": "The order reference number provided by the Merchant.",
                        "default": "ord_01"
                      },
                      "idempotent": {
                        "type": "string",
                        "description": "The idempotent string to restrict duplicate payments. If the same idempotent string is passed, a new charge will not be initiated, whereas the response of the first charge will be returned. Read more: https://developers.tap.company/docs/idempotency"
                      }
                    }
                  },
                  "customer": {
                    "type": "object",
                    "description": "The details about the customer who will be performing the transaction.",
                    "required": [
                      "first_name",
                      "email"
                    ],
                    "properties": {
                      "first_name": {
                        "type": "string",
                        "description": "The First Name of the Customer.",
                        "default": "test"
                      },
                      "middle_name": {
                        "type": "string",
                        "description": "The Middle Name of the Customer.",
                        "default": "test"
                      },
                      "last_name": {
                        "type": "string",
                        "description": "The Last Name of the Customer.",
                        "default": "test"
                      },
                      "email": {
                        "type": "string",
                        "description": "The Email ID of the Customer.",
                        "default": "test@test.com"
                      },
                      "phone": {
                        "type": "object",
                        "description": "The Phone Number of the Customer.",
                        "properties": {
                          "country_code": {
                            "type": "integer",
                            "description": "The Country Code of the Phone Number. Do not add +.",
                            "default": 965,
                            "format": "int32"
                          },
                          "number": {
                            "type": "integer",
                            "description": "The Number without Country Code.",
                            "default": 51234567,
                            "format": "int32"
                          }
                        }
                      },
                      "id": {
                        "type": "string",
                        "description": "The ID of an existing Customer that will be charged in this request. If ID is passed, no need to pass the other parameters of this object."
                      }
                    }
                  },
                  "merchant": {
                    "type": "object",
                    "description": "The ID of the Merchant Account. Available on the Tap Dashboard (goSell > API Credentials > Merchant ID)",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "The ID of the Merchant Account to which the funds need to be routed.",
                        "default": "1234"
                      }
                    }
                  },
                  "source": {
                    "type": "object",
                    "description": "The details about the payment method at the time of the transaction. Possible values: for local payment methods, use the respective source_id. Example:  For KNET, use ``src_kw.knet``; for capturing a token, use the ``token_id``; to authorize an existing authorized transaction use the ``authorize_id``; to display all payment methods in a Tap hosted page, use ``src_all``; to display only the card payment methods in a Tap hosted page, use ``src_card``; for capturing from saved card for customer, create a token by using [Create a Token API](https://developers.tap.company/reference/create-a-token-from-saved-card) (make sure to pass ``customer_id`` in the customer object); . Refer to Payment Methods guide for more information.",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Pass the token generated using Token API or Card SDK or pass the respective source value. Refer Charges Doc https://developers.tap.company/reference/charges#the-payment-source-object",
                        "default": "token_id"
                      },
                      "card": {
                        "type": "string",
                        "description": "To pass the encrypted card (only for PCI flow)"
                      },
                      "on_file": {
                        "type": "boolean",
                        "description": "Set as true, if the card is a saved card either at Tap or at merchant side (mandatory for PCI flow)"
                      }
                    }
                  },
                  "post": {
                    "type": "object",
                    "description": "The Webhook URL. After payment is completed, Tap will POST the response payload as a raw data to this URL.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "default": "http://your_website.com/post_url"
                      }
                    }
                  },
                  "redirect": {
                    "type": "object",
                    "description": "After payment is completed, payer will be redirected to this URL (KNET, mada and 3D secure charge requests requires Redirect URL)",
                    "properties": {
                      "url": {
                        "type": "string",
                        "default": "http://your_website.com/redirect_url"
                      }
                    }
                  },
                  "payment_provider": {
                    "type": "object",
                    "description": "Information about the payment provider associated with this charge",
                    "properties": {
                      "technology": {
                        "type": "object",
                        "description": "Information about the payment provider technology associated with this charge",
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "The technology ID provided by Tap"
                          }
                        }
                      }
                    }
                  },
                  "platform": {
                    "type": "object",
                    "description": "The Platform parameter identifies the platform under which the merchant is operating, linking the transaction to the appropriate platform.",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "The Platform ID parameter identifies the platform under which the merchant is operating, linking the transaction to the appropriate platform."
                      }
                    }
                  }
                }
              },
              "examples": {
                "post response": {
                  "value": {
                    "method": "POST",
                    "path": "/",
                    "query": {},
                    "client_ip": "168.187.154.71",
                    "url": "https://1f3b186efe31e8696c144578816c5443.m.pipedream.net/",
                    "headers": {
                      "host": "1f3b186efe31e8696c144578816c5443.m.pipedream.net",
                      "content-length": "2915",
                      "content-type": "application/json",
                      "hashstring": "16250de7d6c99b7cbb9866f91c348791a5a1dca3649d6ce64f0699c97da49a90",
                      "hash": "67f62adfb3153f470f90738c4546d10795cbfc070e7f929113fbd19488535e71"
                    },
                    "bodyRaw": "{\r\n  \"id\": \"chg_TS032420221429Km940109459\",\r\n  \"object\": \"charge\",\r\n  \"live_mode\": false,\r\n  \"api_version\": \"V2\",\r\n  \"method\": \"POST\",\r\n  \"status\": \"CAPTURED\",\r\n  \"amount\": 1.00,\r\n  \"currency\": \"USD\",\r\n  \"threeDSecure\": true,\r\n  \"card_threeDSecure\": false,\r\n  \"save_card\": false,\r\n  \"merchant_id\": \"\",\r\n  \"product\": \"\",\r\n  \"statement_descriptor\": \"Sample\",\r\n  \"description\": \"Test Description\",\r\n  \"metadata\": {\r\n    \"udf1\": \"test 1\",\r\n    \"udf2\": \"test 2\"\r\n  },\r\n  \"transaction\": {\r\n    \"authorization_id\": \"294986\",\r\n    \"timezone\": \"UTC+03:00\",\r\n    \"created\": \"1662042581741\",\r\n    \"expiry\": {\r\n      \"period\": 30,\r\n      \"type\": \"MINUTE\"\r\n    },\r\n    \"asynchronous\": false,\r\n    \"amount\": 0.318,\r\n    \"currency\": \"KWD\"\r\n  },\r\n  \"reference\": {\r\n    \"track\": \"tck_TS032420221429Dj490109459\",\r\n    \"payment\": \"2401221429094596907\",\r\n    \"gateway\": \"123456789\",\r\n    \"acquirer\": \"224411294986\",\r\n    \"transaction\": \"txn_0001\",\r\n    \"order\": \"ord_0001\"\r\n  },\r\n  \"response\": {\r\n    \"code\": \"000\",\r\n    \"message\": \"Captured\"\r\n  },\r\n  \"security\": {\r\n    \"threeDSecure\": {\r\n      \"id\": \"3ds_TS034120221429o2Q50109741\",\r\n      \"status\": \"Y\"\r\n    }\r\n  },\r\n  \"acquirer\": {\r\n    \"response\": {\r\n      \"code\": \"00\",\r\n      \"message\": \"Approved\"\r\n    }\r\n  },\r\n  \"gateway\": {\r\n    \"response\": {\r\n      \"code\": \"0\",\r\n      \"message\": \"Transaction Approved\"\r\n    }\r\n  },\r\n  \"card\": {\r\n    \"object\": \"card\",\r\n    \"first_six\": \"512345\",\r\n    \"scheme\": \"MASTERCARD\",\r\n    \"brand\": \"MASTERCARD\",\r\n    \"last_four\": \"0008\"\r\n  },\r\n  \"receipt\": {\r\n    \"id\": \"202501221429096826\",\r\n    \"email\": false,\r\n    \"sms\": true\r\n  },\r\n  \"customer\": {\r\n    \"id\": \"cus_TS064220221429Zl940109178\",\r\n    \"first_name\": \"test\",\r\n    \"last_name\": \"test\",\r\n    \"email\": \"test@test.com\",\r\n    \"phone\": {\r\n      \"country_code\": \"965\",\r\n      \"number\": \"50000000\"\r\n    }\r\n  },\r\n  \"merchant\": {\r\n    \"country\": \"KW\",\r\n    \"currency\": \"KWD\",\r\n    \"id\": \"599424\"\r\n  },\r\n  \"source\": {\r\n    \"object\": \"token\",\r\n    \"type\": \"CARD_NOT_PRESENT\",\r\n    \"payment_type\": \"CREDIT\",\r\n    \"payment_method\": \"MASTERCARD\",\r\n    \"channel\": \"INTERNET\",\r\n    \"id\": \"tok_ZqrX39221129u4bb1fA8U654\"\r\n  },\r\n  \"redirect\": {\r\n    \"status\": \"PENDING\",\r\n    \"url\": \"http://your_website.com/redirect_url\"\r\n  },\r\n  \"post\": {\r\n    \"attempt\": 1,\r\n    \"status\": \"PENDING\",\r\n    \"url\": \"https://1f3b186efe31e8696c144578816c5443.m.pipedream.net\"\r\n  },\r\n  \"activities\": [\r\n    {\r\n      \"id\": \"activity_TS034220221429l2N50109209\",\r\n      \"object\": \"activity\",\r\n      \"created\": 1662042581741,\r\n      \"status\": \"INITIATED\",\r\n      \"currency\": \"USD\",\r\n      \"amount\": 1.00,\r\n      \"remarks\": \"charge - created\"\r\n    },\r\n    {\r\n      \"id\": \"activity_TS040620221430Re2o0109626\",\r\n      \"object\": \"activity\",\r\n      \"created\": 1662042606626,\r\n      \"status\": \"CAPTURED\",\r\n      \"currency\": \"KWD\",\r\n      \"amount\": 0.318,\r\n      \"remarks\": \"charge - captured\"\r\n    }\r\n  ],\r\n  \"auto_reversed\": false\r\n}",
                    "body": {
                      "id": "chg_TS032420221429Km940109459",
                      "object": "charge",
                      "live_mode": false,
                      "api_version": "V2",
                      "method": "POST",
                      "status": "CAPTURED",
                      "amount": 1,
                      "currency": "USD",
                      "threeDSecure": true,
                      "card_threeDSecure": false,
                      "save_card": false,
                      "merchant_id": "",
                      "product": "",
                      "statement_descriptor": "Sample",
                      "description": "Test Description",
                      "metadata": {
                        "udf1": "test 1",
                        "udf2": "test 2"
                      },
                      "transaction": {
                        "authorization_id": "294986",
                        "timezone": "UTC+03:00",
                        "created": "1662042581741",
                        "expiry": {
                          "period": 30,
                          "type": "MINUTE"
                        },
                        "asynchronous": false,
                        "amount": 0.318,
                        "currency": "KWD"
                      },
                      "reference": {
                        "track": "tck_TS032420221429Dj490109459",
                        "payment": "2401221429094596907",
                        "gateway": "123456789",
                        "acquirer": "224411294986",
                        "transaction": "txn_0001",
                        "order": "ord_0001"
                      },
                      "response": {
                        "code": "000",
                        "message": "Captured"
                      },
                      "security": {
                        "threeDSecure": {
                          "id": "3ds_TS034120221429o2Q50109741",
                          "status": "Y"
                        }
                      },
                      "acquirer": {
                        "response": {
                          "code": "00",
                          "message": "Approved"
                        }
                      },
                      "gateway": {
                        "response": {
                          "code": "0",
                          "message": "Transaction Approved"
                        }
                      },
                      "card": {
                        "object": "card",
                        "first_six": "512345",
                        "scheme": "MASTERCARD",
                        "brand": "MASTERCARD",
                        "last_four": "0008"
                      },
                      "receipt": {
                        "id": "202501221429096826",
                        "email": false,
                        "sms": true
                      },
                      "customer": {
                        "id": "cus_TS064220221429Zl940109178",
                        "first_name": "test",
                        "last_name": "test",
                        "email": "test@test.com",
                        "phone": {
                          "country_code": "965",
                          "number": "50000000"
                        }
                      },
                      "merchant": {
                        "country": "KW",
                        "currency": "KWD",
                        "id": "599424"
                      },
                      "source": {
                        "object": "token",
                        "type": "CARD_NOT_PRESENT",
                        "payment_type": "CREDIT",
                        "payment_method": "MASTERCARD",
                        "channel": "INTERNET",
                        "id": "tok_ZqrX39221129u4bb1fA8U654"
                      },
                      "redirect": {
                        "status": "PENDING",
                        "url": "http://your_website.com/redirect_url"
                      },
                      "post": {
                        "attempt": 1,
                        "status": "PENDING",
                        "url": "https://1f3b186efe31e8696c144578816c5443.m.pipedream.net"
                      },
                      "activities": [
                        {
                          "id": "activity_TS034220221429l2N50109209",
                          "object": "activity",
                          "created": 1662042581741,
                          "status": "INITIATED",
                          "currency": "USD",
                          "amount": 1,
                          "remarks": "charge - created"
                        },
                        {
                          "id": "activity_TS040620221430Re2o0109626",
                          "object": "activity",
                          "created": 1662042606626,
                          "status": "CAPTURED",
                          "currency": "KWD",
                          "amount": 0.318,
                          "remarks": "charge - captured"
                        }
                      ],
                      "auto_reversed": false
                    }
                  }
                },
                "charge request with payment agreement": {
                  "value": {
                    "amount": 1,
                    "currency": "KWD",
                    "customer_initiated": true,
                    "threeDSecure": true,
                    "save_card": false,
                    "payment_agreement": {
                      "id": "payment_agreement_TS07A4620230032t4K21406294"
                    },
                    "description": "Test Description",
                    "metadata": {
                      "udf1": "Metadata 1"
                    },
                    "reference": {
                      "transaction": "txn_01",
                      "order": "ord_01"
                    },
                    "receipt": {
                      "email": true,
                      "sms": true
                    },
                    "customer": {
                      "id": "cus_TS01A4620230032p4KP1406279"
                    },
                    "source": {
                      "id": "tok_2uKe58232153ZmxV138r5c637"
                    },
                    "post": {
                      "url": "http://your_website.com/post_url"
                    },
                    "redirect": {
                      "url": "http://your_website.com/redirect_url"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n\t\"id\": \"chg_TS012520220955Rr950709475\",\n\t\"object\": \"charge\",\n\t\"live_mode\": false,\n\t\"api_version\": \"V2\",\n\t\"method\": \"CREATE\",\n\t\"status\": \"INITIATED\",\n\t\"amount\": 1.000,\n\t\"currency\": \"KWD\",\n\t\"threeDSecure\": true,\n\t\"card_threeDSecure\": false,\n\t\"save_card\": false,\n\t\"merchant_id\": \"\",\n\t\"product\": \"GOSELL\",\n\t\"description\": \"Test Description\",\n\t\"metadata\": {\n\t\t\"udf1\": \"Metadata 1\"\n\t},\n\t\"transaction\": {\n\t\t\"timezone\": \"UTC+03:00\",\n\t\t\"created\": \"1662544525491\",\n\t\t\"url\": \"https://checkout.payments.tap.company?mode=page&token=6318405da53ea40ebd4da0c0\",\n\t\t\"expiry\": {\n\t\t\t\"period\": 30,\n\t\t\t\"type\": \"MINUTE\"\n\t\t},\n\t\t\"asynchronous\": false,\n\t\t\"amount\": 1.000,\n\t\t\"currency\": \"KWD\"\n\t},\n\t\"reference\": {\n\t\t\"transaction\": \"txn_01\",\n\t\t\"order\": \"ord_01\"\n\t},\n\t\"response\": {\n\t\t\"code\": \"100\",\n\t\t\"message\": \"Initiated\"\n\t},\n\t\"receipt\": {\n\t\t\"email\": true,\n\t\t\"sms\": true\n\t},\n\t\"customer\": {\n\t\t\"first_name\": \"test\",\n\t\t\"last_name\": \"test\",\n\t\t\"email\": \"test@test.com\",\n\t\t\"phone\": {\n\t\t\t\"country_code\": \"965\",\n\t\t\t\"number\": \"51234567\"\n\t\t}\n\t},\n\t\"merchant\": {\n\t\t\"id\": \"599424\"\n\t},\n\t\"source\": {\n\t\t\"object\": \"source\",\n\t\t\"id\": \"src_all\"\n\t},\n\t\"redirect\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"url\": \"http://your_website.com/redirect_url\"\n\t},\n\t\"post\": {\n\t\t\"status\": \"PENDING\",\n\t\t\"url\": \"http://your_website.com/post_url\"\n\t},\n\t\"activities\": [\n\t\t{\n\t\t\t\"id\": \"activity_TS062620220955Nk440709312\",\n\t\t\t\"object\": \"activity\",\n\t\t\t\"created\": 1662544525491,\n\t\t\t\"status\": \"INITIATED\",\n\t\t\t\"currency\": \"KWD\",\n\t\t\t\"amount\": 1.000,\n\t\t\t\"remarks\": \"charge - created\"\n\t\t}\n\t],\n\t\"auto_reversed\": false\n}"
                  },
                  "charge response with payment agreement": {
                    "value": "{\n\t\"id\": \"chg_TS02A2720230055g4JO1406864\",\n\t\"object\": \"charge\",\n\t\"live_mode\": false,\n\t\"customer_initiated\": true,\n\t\"api_version\": \"V2\",\n\t\"method\": \"GET\",\n\t\"status\": \"CAPTURED\",\n\t\"amount\": 1.000,\n\t\"currency\": \"KWD\",\n\t\"threeDSecure\": true,\n\t\"card_threeDSecure\": false,\n\t\"save_card\": false,\n\t\"merchant_id\": \"\",\n\t\"product\": \"GOSELL\",\n\t\"description\": \"Test Description\",\n\t\"metadata\": {\n\t\t\"udf1\": \"Metadata 1\"\n\t},\n\t\"transaction\": {\n\t\t\"authorization_id\": \"100204\",\n\t\t\"timezone\": \"UTC+03:00\",\n\t\t\"created\": \"1686704127943\",\n\t\t\"expiry\": {\n\t\t\t\"period\": 30,\n\t\t\t\"type\": \"MINUTE\"\n\t\t},\n\t\t\"asynchronous\": false,\n\t\t\"amount\": 1.000,\n\t\t\"currency\": \"KWD\"\n\t},\n\t\"reference\": {\n\t\t\"track\": \"tck_TS02A2920230055e5R41406896\",\n\t\t\"payment\": \"2914230055068969225\",\n\t\t\"gateway\": \"123456789012345\",\n\t\t\"acquirer\": \"316421100204\",\n\t\t\"transaction\": \"txn_01\",\n\t\t\"order\": \"ord_01\"\n\t},\n\t\"response\": {\n\t\t\"code\": \"000\",\n\t\t\"message\": \"Captured\"\n\t},\n\t\"security\": {\n\t\t\"threeDSecure\": {\n\t\t\t\"id\": \"3ds_TS07A2720230055l5Q21406943\",\n\t\t\t\"status\": \"Y\"\n\t\t}\n\t},\n\t\"acquirer\": {\n\t\t\"response\": {\n\t\t\t\"code\": \"00\",\n\t\t\t\"message\": \"Approved\"\n\t\t}\n\t},\n\t\"gateway\": {\n\t\t\"response\": {\n\t\t\t\"code\": \"0\",\n\t\t\t\"message\": \"Transaction Approved\"\n\t\t}\n\t},\n\t\"card\": {\n\t\t\"object\": \"card\",\n\t\t\"first_six\": \"424242\",\n\t\t\"scheme\": \"VISA\",\n\t\t\"brand\": \"VISA\",\n\t\t\"last_four\": \"4242\"\n\t},\n\t\"receipt\": {\n\t\t\"id\": \"203014230055062725\",\n\t\t\"email\": true,\n\t\t\"sms\": true\n\t},\n\t\"customer\": {\n\t\t\"id\": \"cus_TS01A4620230032p4KP1406279\",\n\t\t\"first_name\": \"test\",\n\t\t\"middle_name\": \"test\",\n\t\t\"last_name\": \"test\",\n\t\t\"email\": \"test@test.com\",\n\t\t\"phone\": {\n\t\t\t\"country_code\": \"965\",\n\t\t\t\"number\": \"51234567\"\n\t\t}\n\t},\n\t\"merchant\": {\n\t\t\"country\": \"KW\",\n\t\t\"currency\": \"KWD\",\n\t\t\"id\": \"599424\"\n\t},\n\t\"source\": {\n\t\t\"object\": \"token\",\n\t\t\"type\": \"CARD_NOT_PRESENT\",\n\t\t\"payment_type\": \"CREDIT\",\n\t\t\"payment_method\": \"VISA\",\n\t\t\"channel\": \"INTERNET\",\n\t\t\"id\": \"tok_2uKe58232153ZmxV138r5c637\"\n\t},\n\t\"redirect\": {\n\t\t\"status\": \"SUCCESS\",\n\t\t\"url\": \"http://your_website.com/redirect_url\"\n\t},\n\t\"post\": {\n\t\t\"status\": \"ERROR\",\n\t\t\"url\": \"http://your_website.com/post_url\"\n\t},\n\t\"activities\": [\n\t\t{\n\t\t\t\"id\": \"activity_TS07A3020230055j5O91406255\",\n\t\t\t\"object\": \"activity\",\n\t\t\t\"created\": 1686704127943,\n\t\t\t\"status\": \"INITIATED\",\n\t\t\t\"currency\": \"KWD\",\n\t\t\t\"amount\": 1.000,\n\t\t\t\"remarks\": \"charge - created\"\n\t\t},\n\t\t{\n\t\t\t\"id\": \"activity_TS05A4220230057o2L51406773\",\n\t\t\t\"object\": \"activity\",\n\t\t\t\"created\": 1686704262773,\n\t\t\t\"status\": \"CAPTURED\",\n\t\t\t\"currency\": \"KWD\",\n\t\t\t\"amount\": 1.000,\n\t\t\t\"remarks\": \"charge - captured\"\n\t\t}\n\t],\n\t\"auto_reversed\": false,\n\t\"payment_agreement\": {\n\t\t\"id\": \"payment_agreement_TS07A4620230032t4K21406294\",\n\t\t\"total_payments_count\": 1,\n\t\t\"contract\": {\n\t\t\t\"id\": \"card_YOh6102321312TNL13qE5C584\",\n\t\t\t\"type\": \"UNSCHEDULED\"\n\t\t},\n\t\t\"variable_amount\": {\n\t\t\t\"id\": \"variable_amount_TS07A4620230032Ra9k1406294\"\n\t\t}\n\t}\n}"
                  }
                },
                "schema": {
                  "oneOf": [
                    {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "chg_TS012520220955Rr950709475"
                        },
                        "object": {
                          "type": "string",
                          "example": "charge"
                        },
                        "live_mode": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "api_version": {
                          "type": "string",
                          "example": "V2"
                        },
                        "method": {
                          "type": "string",
                          "example": "CREATE"
                        },
                        "status": {
                          "type": "string",
                          "example": "INITIATED"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 1,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        },
                        "threeDSecure": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "card_threeDSecure": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "save_card": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "merchant_id": {
                          "type": "string",
                          "example": ""
                        },
                        "product": {
                          "type": "string",
                          "example": "GOSELL"
                        },
                        "description": {
                          "type": "string",
                          "example": "Test Description"
                        },
                        "metadata": {
                          "type": "object",
                          "properties": {
                            "udf1": {
                              "type": "string",
                              "example": "Metadata 1"
                            }
                          }
                        },
                        "transaction": {
                          "type": "object",
                          "properties": {
                            "timezone": {
                              "type": "string",
                              "example": "UTC+03:00"
                            },
                            "created": {
                              "type": "string",
                              "example": "1662544525491"
                            },
                            "url": {
                              "type": "string",
                              "example": "https://checkout.payments.tap.company?mode=page&token=6318405da53ea40ebd4da0c0"
                            },
                            "expiry": {
                              "type": "object",
                              "properties": {
                                "period": {
                                  "type": "integer",
                                  "example": 30,
                                  "default": 0
                                },
                                "type": {
                                  "type": "string",
                                  "example": "MINUTE"
                                }
                              }
                            },
                            "asynchronous": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "amount": {
                              "type": "integer",
                              "example": 1,
                              "default": 0
                            },
                            "currency": {
                              "type": "string",
                              "example": "KWD"
                            }
                          }
                        },
                        "reference": {
                          "type": "object",
                          "properties": {
                            "transaction": {
                              "type": "string",
                              "example": "txn_01"
                            },
                            "order": {
                              "type": "string",
                              "example": "ord_01"
                            }
                          }
                        },
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "100"
                            },
                            "message": {
                              "type": "string",
                              "example": "Initiated"
                            }
                          }
                        },
                        "receipt": {
                          "type": "object",
                          "properties": {
                            "email": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "sms": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            }
                          }
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "first_name": {
                              "type": "string",
                              "example": "test"
                            },
                            "last_name": {
                              "type": "string",
                              "example": "test"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@test.com"
                            },
                            "phone": {
                              "type": "object",
                              "properties": {
                                "country_code": {
                                  "type": "string",
                                  "example": "965"
                                },
                                "number": {
                                  "type": "string",
                                  "example": "51234567"
                                }
                              }
                            }
                          }
                        },
                        "merchant": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "599424"
                            }
                          }
                        },
                        "source": {
                          "type": "object",
                          "properties": {
                            "object": {
                              "type": "string",
                              "example": "source"
                            },
                            "id": {
                              "type": "string",
                              "example": "src_all"
                            }
                          }
                        },
                        "redirect": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/redirect_url"
                            }
                          }
                        },
                        "post": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "PENDING"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/post_url"
                            }
                          }
                        },
                        "activities": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "activity_TS062620220955Nk440709312"
                              },
                              "object": {
                                "type": "string",
                                "example": "activity"
                              },
                              "created": {
                                "type": "integer",
                                "example": 1662544525491,
                                "default": 0
                              },
                              "status": {
                                "type": "string",
                                "example": "INITIATED"
                              },
                              "currency": {
                                "type": "string",
                                "example": "KWD"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 1,
                                "default": 0
                              },
                              "remarks": {
                                "type": "string",
                                "example": "charge - created"
                              }
                            }
                          }
                        },
                        "auto_reversed": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        }
                      }
                    },
                    {
                      "title": "charge response with payment agreement",
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "chg_TS02A2720230055g4JO1406864"
                        },
                        "object": {
                          "type": "string",
                          "example": "charge"
                        },
                        "live_mode": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "customer_initiated": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "api_version": {
                          "type": "string",
                          "example": "V2"
                        },
                        "method": {
                          "type": "string",
                          "example": "GET"
                        },
                        "status": {
                          "type": "string",
                          "example": "CAPTURED"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 1,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        },
                        "threeDSecure": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "card_threeDSecure": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "save_card": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "merchant_id": {
                          "type": "string",
                          "example": ""
                        },
                        "product": {
                          "type": "string",
                          "example": "GOSELL"
                        },
                        "description": {
                          "type": "string",
                          "example": "Test Description"
                        },
                        "metadata": {
                          "type": "object",
                          "properties": {
                            "udf1": {
                              "type": "string",
                              "example": "Metadata 1"
                            }
                          }
                        },
                        "transaction": {
                          "type": "object",
                          "properties": {
                            "authorization_id": {
                              "type": "string",
                              "example": "100204"
                            },
                            "timezone": {
                              "type": "string",
                              "example": "UTC+03:00"
                            },
                            "created": {
                              "type": "string",
                              "example": "1686704127943"
                            },
                            "expiry": {
                              "type": "object",
                              "properties": {
                                "period": {
                                  "type": "integer",
                                  "example": 30,
                                  "default": 0
                                },
                                "type": {
                                  "type": "string",
                                  "example": "MINUTE"
                                }
                              }
                            },
                            "asynchronous": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "amount": {
                              "type": "integer",
                              "example": 1,
                              "default": 0
                            },
                            "currency": {
                              "type": "string",
                              "example": "KWD"
                            }
                          }
                        },
                        "reference": {
                          "type": "object",
                          "properties": {
                            "track": {
                              "type": "string",
                              "example": "tck_TS02A2920230055e5R41406896"
                            },
                            "payment": {
                              "type": "string",
                              "example": "2914230055068969225"
                            },
                            "gateway": {
                              "type": "string",
                              "example": "123456789012345"
                            },
                            "acquirer": {
                              "type": "string",
                              "example": "316421100204"
                            },
                            "transaction": {
                              "type": "string",
                              "example": "txn_01"
                            },
                            "order": {
                              "type": "string",
                              "example": "ord_01"
                            }
                          }
                        },
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "000"
                            },
                            "message": {
                              "type": "string",
                              "example": "Captured"
                            }
                          }
                        },
                        "security": {
                          "type": "object",
                          "properties": {
                            "threeDSecure": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "example": "3ds_TS07A2720230055l5Q21406943"
                                },
                                "status": {
                                  "type": "string",
                                  "example": "Y"
                                }
                              }
                            }
                          }
                        },
                        "acquirer": {
                          "type": "object",
                          "properties": {
                            "response": {
                              "type": "object",
                              "properties": {
                                "code": {
                                  "type": "string",
                                  "example": "00"
                                },
                                "message": {
                                  "type": "string",
                                  "example": "Approved"
                                }
                              }
                            }
                          }
                        },
                        "gateway": {
                          "type": "object",
                          "properties": {
                            "response": {
                              "type": "object",
                              "properties": {
                                "code": {
                                  "type": "string",
                                  "example": "0"
                                },
                                "message": {
                                  "type": "string",
                                  "example": "Transaction Approved"
                                }
                              }
                            }
                          }
                        },
                        "card": {
                          "type": "object",
                          "properties": {
                            "object": {
                              "type": "string",
                              "example": "card"
                            },
                            "first_six": {
                              "type": "string",
                              "example": "424242"
                            },
                            "scheme": {
                              "type": "string",
                              "example": "VISA"
                            },
                            "brand": {
                              "type": "string",
                              "example": "VISA"
                            },
                            "last_four": {
                              "type": "string",
                              "example": "4242"
                            }
                          }
                        },
                        "receipt": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "203014230055062725"
                            },
                            "email": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "sms": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            }
                          }
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "cus_TS01A4620230032p4KP1406279"
                            },
                            "first_name": {
                              "type": "string",
                              "example": "test"
                            },
                            "middle_name": {
                              "type": "string",
                              "example": "test"
                            },
                            "last_name": {
                              "type": "string",
                              "example": "test"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@test.com"
                            },
                            "phone": {
                              "type": "object",
                              "properties": {
                                "country_code": {
                                  "type": "string",
                                  "example": "965"
                                },
                                "number": {
                                  "type": "string",
                                  "example": "51234567"
                                }
                              }
                            }
                          }
                        },
                        "merchant": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string",
                              "example": "KW"
                            },
                            "currency": {
                              "type": "string",
                              "example": "KWD"
                            },
                            "id": {
                              "type": "string",
                              "example": "599424"
                            }
                          }
                        },
                        "source": {
                          "type": "object",
                          "properties": {
                            "object": {
                              "type": "string",
                              "example": "token"
                            },
                            "type": {
                              "type": "string",
                              "example": "CARD_NOT_PRESENT"
                            },
                            "payment_type": {
                              "type": "string",
                              "example": "CREDIT"
                            },
                            "payment_method": {
                              "type": "string",
                              "example": "VISA"
                            },
                            "channel": {
                              "type": "string",
                              "example": "INTERNET"
                            },
                            "id": {
                              "type": "string",
                              "example": "tok_2uKe58232153ZmxV138r5c637"
                            }
                          }
                        },
                        "redirect": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "SUCCESS"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/redirect_url"
                            }
                          }
                        },
                        "post": {
                          "type": "object",
                          "properties": {
                            "status": {
                              "type": "string",
                              "example": "ERROR"
                            },
                            "url": {
                              "type": "string",
                              "example": "http://your_website.com/post_url"
                            }
                          }
                        },
                        "activities": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "activity_TS07A3020230055j5O91406255"
                              },
                              "object": {
                                "type": "string",
                                "example": "activity"
                              },
                              "created": {
                                "type": "integer",
                                "example": 1686704127943,
                                "default": 0
                              },
                              "status": {
                                "type": "string",
                                "example": "INITIATED"
                              },
                              "currency": {
                                "type": "string",
                                "example": "KWD"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 1,
                                "default": 0
                              },
                              "remarks": {
                                "type": "string",
                                "example": "charge - created"
                              }
                            }
                          }
                        },
                        "auto_reversed": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "payment_agreement": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "payment_agreement_TS07A4620230032t4K21406294"
                            },
                            "total_payments_count": {
                              "type": "integer",
                              "example": 1,
                              "default": 0
                            },
                            "contract": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "example": "card_YOh6102321312TNL13qE5C584"
                                },
                                "type": {
                                  "type": "string",
                                  "example": "UNSCHEDULED"
                                }
                              }
                            },
                            "variable_amount": {
                              "type": "object",
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "example": "variable_amount_TS07A4620230032Ra9k1406294"
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n\t\"errors\": [\n\t\t{\n\t\t\t\"code\": \"1125\",\n\t\t\t\"description\": \"We were unable to process your payment. Please verify your payment method or card details and try again.\"\n\t\t}\n\t]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "1125"
                          },
                          "description": {
                            "type": "string",
                            "example": "We were unable to process your payment. Please verify your payment method or card details and try again."
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false,
        "parameters": [
          {
            "in": "header",
            "name": "lang_code",
            "schema": {
              "type": "string",
              "default": "en"
            },
            "description": "change the language in the redirection page to \"en\" or \"ar\""
          }
        ]
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/update-a-charge.md -->

---
updatedAt: 2025-06-12T00:06:13.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Update a Charge

This endpoint updates the required details for a specified charge.

To update a charge, set the values of the parameters passed. Any parameters not provided will be left unchanged. This request only accepts the description, metadata, and receipt arguments.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "charges.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/charges"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{charge_id}": {
      "put": {
        "summary": "Update a Charge",
        "description": "This endpoint updates the required details for a specified charge.",
        "operationId": "update-a-charge",
        "parameters": [
          {
            "name": "charge_id",
            "in": "path",
            "description": "The unique ``charge.id`` that was returned from your previous charge request.",
            "schema": {
              "type": "string"
            },
            "required": true
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "description": {
                    "type": "string",
                    "description": "An arbitrary string which you can attach to a charge object. It is displayed in the web interface alongside the charge.",
                    "default": "Test Description"
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Any additional information that the merchant wants to attach to the charge object.",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "description": "Merchant can define new parameters (key/value pairs) within this metadata object.",
                        "default": "Metadata 1"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"id\": \"chg_TS050120220958Bk240709704\",\n  \"object\": \"charge\",\n  \"live_mode\": false,\n  \"api_version\": \"V2\",\n  \"method\": \"UPDATE\",\n  \"status\": \"CAPTURED\",\n  \"amount\": 1,\n  \"currency\": \"KWD\",\n  \"threeDSecure\": false,\n  \"card_threeDSecure\": false,\n  \"save_card\": false,\n  \"merchant_id\": \"\",\n  \"product\": \"GOSELL\",\n  \"description\": \"Test Description\",\n  \"metadata\": {\n    \"udf1\": \"Metadata 1\"\n  },\n  \"transaction\": {\n    \"authorization_id\": \"321387\",\n    \"timezone\": \"UTC+03:00\",\n    \"created\": \"1662544753039\",\n    \"expiry\": {\n      \"period\": 30,\n      \"type\": \"MINUTE\"\n    },\n    \"asynchronous\": false,\n    \"amount\": 1.03,\n    \"currency\": \"KWD\"\n  },\n  \"reference\": {\n    \"track\": \"tck_TS050120220958Xx440709704\",\n    \"payment\": \"1707220958097045920\",\n    \"gateway\": \"123456789\",\n    \"acquirer\": \"225006321387\",\n    \"transaction\": \"txn_01\",\n    \"order\": \"ord_01\"\n  },\n  \"response\": {\n    \"code\": \"000\",\n    \"message\": \"Captured\"\n  },\n  \"acquirer\": {\n    \"response\": {\n      \"code\": \"00\",\n      \"message\": \"Approved\"\n    }\n  },\n  \"gateway\": {\n    \"response\": {\n      \"code\": \"0\",\n      \"message\": \"Transaction Approved\"\n    }\n  },\n  \"card\": {\n    \"object\": \"card\",\n    \"first_six\": \"511111\",\n    \"scheme\": \"MASTERCARD\",\n    \"brand\": \"MASTERCARD\",\n    \"last_four\": \"1118\"\n  },\n  \"receipt\": {\n    \"id\": \"202007220958092921\",\n    \"email\": true,\n    \"sms\": true\n  },\n  \"customer\": {\n    \"id\": \"cus_TS051320220959Di9e0709722\",\n    \"first_name\": \"test\",\n    \"last_name\": \"test\",\n    \"email\": \"test@test.com\",\n    \"phone\": {\n      \"country_code\": \"965\",\n      \"number\": \"51234567\"\n    }\n  },\n  \"merchant\": {\n    \"country\": \"KW\",\n    \"currency\": \"KWD\",\n    \"id\": \"599424\"\n  },\n  \"source\": {\n    \"object\": \"token\",\n    \"type\": \"CARD_NOT_PRESENT\",\n    \"payment_type\": \"DEBIT\",\n    \"payment_method\": \"MASTERCARD\",\n    \"channel\": \"INTERNET\",\n    \"id\": \"tok_Xx1e922659l00Z7gI8b577\"\n  },\n  \"redirect\": {\n    \"status\": \"SUCCESS\",\n    \"url\": \"http://your_website.com/redirect_url\"\n  },\n  \"post\": {\n    \"status\": \"SUCCESS\",\n    \"url\": \"https://eo9y4shdh3frsms.m.pipedream.net\"\n  },\n  \"activities\": [\n    {\n      \"id\": \"activity_TS061320220959h2J50709738\",\n      \"object\": \"activity\",\n      \"created\": 1662544753039,\n      \"status\": \"INITIATED\",\n      \"currency\": \"KWD\",\n      \"amount\": 1,\n      \"remarks\": \"charge - created\"\n    },\n    {\n      \"id\": \"activity_TS071520220959Rg120709744\",\n      \"object\": \"activity\",\n      \"created\": 1662544755744,\n      \"status\": \"CAPTURED\",\n      \"currency\": \"KWD\",\n      \"amount\": 1.03,\n      \"remarks\": \"charge - captured\"\n    }\n  ],\n  \"auto_reversed\": false\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "chg_TS050120220958Bk240709704"
                    },
                    "object": {
                      "type": "string",
                      "example": "charge"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "api_version": {
                      "type": "string",
                      "example": "V2"
                    },
                    "method": {
                      "type": "string",
                      "example": "UPDATE"
                    },
                    "status": {
                      "type": "string",
                      "example": "CAPTURED"
                    },
                    "amount": {
                      "type": "integer",
                      "example": 1,
                      "default": 0
                    },
                    "currency": {
                      "type": "string",
                      "example": "KWD"
                    },
                    "threeDSecure": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "card_threeDSecure": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "save_card": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "merchant_id": {
                      "type": "string",
                      "example": ""
                    },
                    "product": {
                      "type": "string",
                      "example": "GOSELL"
                    },
                    "description": {
                      "type": "string",
                      "example": "Test Description"
                    },
                    "metadata": {
                      "type": "object",
                      "properties": {
                        "udf1": {
                          "type": "string",
                          "example": "Metadata 1"
                        }
                      }
                    },
                    "transaction": {
                      "type": "object",
                      "properties": {
                        "authorization_id": {
                          "type": "string",
                          "example": "321387"
                        },
                        "timezone": {
                          "type": "string",
                          "example": "UTC+03:00"
                        },
                        "created": {
                          "type": "string",
                          "example": "1662544753039"
                        },
                        "expiry": {
                          "type": "object",
                          "properties": {
                            "period": {
                              "type": "integer",
                              "example": 30,
                              "default": 0
                            },
                            "type": {
                              "type": "string",
                              "example": "MINUTE"
                            }
                          }
                        },
                        "asynchronous": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amount": {
                          "type": "number",
                          "example": 1.03,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        }
                      }
                    },
                    "reference": {
                      "type": "object",
                      "properties": {
                        "track": {
                          "type": "string",
                          "example": "tck_TS050120220958Xx440709704"
                        },
                        "payment": {
                          "type": "string",
                          "example": "1707220958097045920"
                        },
                        "gateway": {
                          "type": "string",
                          "example": "123456789"
                        },
                        "acquirer": {
                          "type": "string",
                          "example": "225006321387"
                        },
                        "transaction": {
                          "type": "string",
                          "example": "txn_01"
                        },
                        "order": {
                          "type": "string",
                          "example": "ord_01"
                        }
                      }
                    },
                    "response": {
                      "type": "object",
                      "properties": {
                        "code": {
                          "type": "string",
                          "example": "000"
                        },
                        "message": {
                          "type": "string",
                          "example": "Captured"
                        }
                      }
                    },
                    "acquirer": {
                      "type": "object",
                      "properties": {
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "00"
                            },
                            "message": {
                              "type": "string",
                              "example": "Approved"
                            }
                          }
                        }
                      }
                    },
                    "gateway": {
                      "type": "object",
                      "properties": {
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "0"
                            },
                            "message": {
                              "type": "string",
                              "example": "Transaction Approved"
                            }
                          }
                        }
                      }
                    },
                    "card": {
                      "type": "object",
                      "properties": {
                        "object": {
                          "type": "string",
                          "example": "card"
                        },
                        "first_six": {
                          "type": "string",
                          "example": "511111"
                        },
                        "scheme": {
                          "type": "string",
                          "example": "MASTERCARD"
                        },
                        "brand": {
                          "type": "string",
                          "example": "MASTERCARD"
                        },
                        "last_four": {
                          "type": "string",
                          "example": "1118"
                        }
                      }
                    },
                    "receipt": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "202007220958092921"
                        },
                        "email": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "sms": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        }
                      }
                    },
                    "customer": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "cus_TS051320220959Di9e0709722"
                        },
                        "first_name": {
                          "type": "string",
                          "example": "test"
                        },
                        "last_name": {
                          "type": "string",
                          "example": "test"
                        },
                        "email": {
                          "type": "string",
                          "example": "test@test.com"
                        },
                        "phone": {
                          "type": "object",
                          "properties": {
                            "country_code": {
                              "type": "string",
                              "example": "965"
                            },
                            "number": {
                              "type": "string",
                              "example": "51234567"
                            }
                          }
                        }
                      }
                    },
                    "merchant": {
                      "type": "object",
                      "properties": {
                        "country": {
                          "type": "string",
                          "example": "KW"
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        },
                        "id": {
                          "type": "string",
                          "example": "599424"
                        }
                      }
                    },
                    "source": {
                      "type": "object",
                      "properties": {
                        "object": {
                          "type": "string",
                          "example": "token"
                        },
                        "type": {
                          "type": "string",
                          "example": "CARD_NOT_PRESENT"
                        },
                        "payment_type": {
                          "type": "string",
                          "example": "DEBIT"
                        },
                        "payment_method": {
                          "type": "string",
                          "example": "MASTERCARD"
                        },
                        "channel": {
                          "type": "string",
                          "example": "INTERNET"
                        },
                        "id": {
                          "type": "string",
                          "example": "tok_Xx1e922659l00Z7gI8b577"
                        }
                      }
                    },
                    "redirect": {
                      "type": "object",
                      "properties": {
                        "status": {
                          "type": "string",
                          "example": "SUCCESS"
                        },
                        "url": {
                          "type": "string",
                          "example": "http://your_website.com/redirect_url"
                        }
                      }
                    },
                    "post": {
                      "type": "object",
                      "properties": {
                        "status": {
                          "type": "string",
                          "example": "SUCCESS"
                        },
                        "url": {
                          "type": "string",
                          "example": "https://eo9y4shdh3frsms.m.pipedream.net"
                        }
                      }
                    },
                    "activities": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "example": "activity_TS061320220959h2J50709738"
                          },
                          "object": {
                            "type": "string",
                            "example": "activity"
                          },
                          "created": {
                            "type": "integer",
                            "example": 1662544753039,
                            "default": 0
                          },
                          "status": {
                            "type": "string",
                            "example": "INITIATED"
                          },
                          "currency": {
                            "type": "string",
                            "example": "KWD"
                          },
                          "amount": {
                            "type": "integer",
                            "example": 1,
                            "default": 0
                          },
                          "remarks": {
                            "type": "string",
                            "example": "charge - created"
                          }
                        }
                      }
                    },
                    "auto_reversed": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"errors\": [\n    {\n      \"code\": \"1144\",\n      \"description\": \"Charge not found\"\n    }\n  ]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "1144"
                          },
                          "description": {
                            "type": "string",
                            "example": "Charge not found"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/list-all-charges.md -->

---
updatedAt: 2026-08-03T10:32:24.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List all Charges

This endpoint returns a list of all previously created charges, with the most recent charges appearing first.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "charges.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/charges"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "summary": "List all Charges",
        "description": "This endpoint returns a list of all previously created charges, with the most recent charges appearing first.",
        "operationId": "list-all-charges",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "period": {
                    "type": "object",
                    "description": "Retrieve charges for a selected period",
                    "properties": {
                      "date": {
                        "type": "object",
                        "description": "From and to date range (charge created date), Measured in Unix epoch time (milliseconds).",
                        "properties": {
                          "from": {
                            "type": "string",
                            "description": "From date (charge created date), Measured in Unix Epoch Timestamp (milliseconds).",
                            "default": "1662190768000"
                          },
                          "to": {
                            "type": "string",
                            "description": "To date (charge created date), Measured in Unix Epoch Timestamp (milliseconds).",
                            "default": "1662536368000"
                          }
                        }
                      },
                      "type": {
                        "type": "string",
                        "description": "This parameter defines the different transaction states or statuses that can be queried or filtered within the system. The following are the accepted values and their corresponding meanings:  CHARGE: When this value is used, the API will retrieve all charges that have been initiated or requested by the user.  POST: Selecting this value will fetch charges that have been successfully posted or processed to the Settlement system for further processing.  SETTLED: This value will retrieve matured transactions, where the transaction amount has been settled and credited to the Tap wallet.  PAID_OUT: When using this value, the API will return charges that have been successfully paid out to the respective bank or financial institution.  By specifying one of these accepted values as a parameter, the API can be used to fetch specific sets of transactions based on their current state or status in the system.",
                        "default": "1"
                      }
                    }
                  },
                  "status": {
                    "type": "string",
                    "description": "Retrieve the selected list of charges info by charge status. Values can be: INITIATED, IN_PROGRESS, ABANDONED, CANCELLED, FAILED, DECLINED, RESTRICTED, CAPTURED, VOID, TIMEDOUT or UNKNOWN"
                  },
                  "sources": {
                    "type": "array",
                    "description": "Array of sources (you can specify the list of Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "payment_methods": {
                    "type": "array",
                    "description": "Array of payment methods (you can specify the list of payment method Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "customers": {
                    "type": "array",
                    "description": "Array of customers (you can specify the list of Customer ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "charges": {
                    "type": "array",
                    "description": "Array of charges (you can specify the list of Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "starting_after": {
                    "type": "string",
                    "description": "A cursor for use in pagination. The starting_after parameter takes a charge ID that determines your position in the list. For example, if your list request returns 50 charges that end with chg_foo, you can use starting_after=chg_foo in your next call to retrieve the next page of the list."
                  },
                  "charge_created": {
                    "type": "string",
                    "description": "Created date (charge created date), Measured in Unix Epoch Timestamp (milliseconds)."
                  },
                  "mobile": {
                    "type": "string",
                    "description": "Filter the results based on customer mobile number"
                  },
                  "email": {
                    "type": "string",
                    "description": "filter the results based on customer email"
                  },
                  "limit": {
                    "type": "string",
                    "description": "The maximum number of charges to return in a single call. Default: 25; Maximum: 50.",
                    "default": "25"
                  },
                  "order": {
                    "type": "string",
                    "description": "Sort the results Ascending or Descending by date",
                    "enum": [
                      "chronological",
                      "reverse_chronological"
                    ]
                  },
                  "order_by": {
                    "type": "string",
                    "description": "Applying the sorting based on",
                    "default": "date"
                  },
                  "metadata": {
                    "type": "string",
                    "description": "Filter the results based on meta data values"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Filter the charges based on charge currency"
                  },
                  "payouts": {
                    "type": "object",
                    "description": "Retrieve charges based on payouts",
                    "properties": {
                      "payout_id": {
                        "type": "array",
                        "description": "Array of payouts (you can specify the list of Payouts ID's to retrieve).",
                        "items": {
                          "type": "string"
                        }
                      },
                      "payout_reference": {
                        "type": "array",
                        "description": "Array of payouts references(you can specify the list of Payouts references's to retrieve).",
                        "items": {
                          "type": "string"
                        }
                      }
                    }
                  },
                  "reference": {
                    "type": "object",
                    "properties": {
                      "order": {
                        "type": "array",
                        "description": "Array of orders references (you can specify the list of orders reference's to retrieve).",
                        "items": {
                          "type": "string"
                        }
                      },
                      "transaction": {
                        "type": "array",
                        "description": "Array of transactions references (you can specify the list of transactions reference's to retrieve).",
                        "items": {
                          "type": "string"
                        }
                      }
                    }
                  },
                  "merchants": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"object_type\": \"list\",\n  \"live_mode\": false,\n  \"count\": 1,\n  \"has_more\": false,\n  \"api_version\": \"V1.2\",\n  \"charges\": [\n    {\n      \"id\": \"chg_Ri4520181519Pm4k1890208\",\n      \"object\": \"charge\",\n      \"live_mode\": false,\n      \"api_version\": \"V1.2\",\n      \"status\": \"CAPTURED\",\n      \"amount\": 1,\n      \"currency\": \"KWD\",\n      \"threeDSecure\": true,\n      \"save_card\": false,\n      \"statement_descriptor\": \"Sample\",\n      \"transaction\": {\n        \"authorization_id\": \"238792\",\n        \"timezone\": \"UTC+03:00\",\n        \"created\": \"1534594768043\"\n      },\n      \"reference\": {\n        \"track\": \"tck_t4T420181519q9RX1827708\",\n        \"payment\": \"pay_k4K220181519Ml921827708\",\n        \"gateway\": \"123456789\",\n        \"acquirer\": \"823012238792\",\n        \"transaction\": \"txn_0001\",\n        \"order\": \"ord_0001\"\n      },\n      \"response\": {\n        \"code\": \"000\",\n        \"message\": \"Captured\"\n      },\n      \"security\": {\n        \"threeDSecure\": {\n          \"id\": \"3ds_Ka4220181519Bi4r184308\",\n          \"status\": \"Y\"\n        }\n      },\n      \"acquirer\": {\n        \"response\": {\n          \"code\": \"00\",\n          \"message\": \"Approved\"\n        }\n      },\n      \"card\": {\n        \"first_six\": \"512345\",\n        \"last_four\": \"0008\"\n      },\n      \"receipt\": {\n        \"id\": \"20180818151931965\",\n        \"email\": false,\n        \"sms\": false\n      },\n      \"customer\": {\n        \"id\": \"cus_y4P520181519Be9i1821508\",\n        \"first_name\": \"test\",\n        \"middle_name\": \"test\",\n        \"last_name\": \"test\",\n        \"email\": \"test@test.com\",\n        \"phone\": {\n          \"country_code\": \"965\",\n          \"number\": \"50000000\"\n        }\n      },\n      \"source\": {\n        \"object\": \"TOKEN\",\n        \"payment_method\": \"MASTERCARD\",\n        \"id\": \"tok_2zPT5SAHOR6nEG3c0xJvdUCk\"\n      },\n      \"redirect\": {\n        \"url\": \"http://your_website.com/redirect_url\"\n      },\n      \"post\": {\n        \"url\": \"http://your_website.com/redirect_url\"\n      },\n      \"description\": \"Test Description\",\n      \"metadata\": {\n        \"udf1\": \"test 1\",\n        \"udf2\": \"test 2\"\n      },\n      \"payout\": {\n        \"amount\": 9.75,\n        \"currency\": \"KWD\",\n        \"count\": 1\n      }\n    }\n  ]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "object_type": {
                      "type": "string",
                      "example": "list"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "count": {
                      "type": "integer",
                      "example": 1,
                      "default": 0
                    },
                    "has_more": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "api_version": {
                      "type": "string",
                      "example": "V1.2"
                    },
                    "charges": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "example": "chg_Ri4520181519Pm4k1890208"
                          },
                          "object": {
                            "type": "string",
                            "example": "charge"
                          },
                          "live_mode": {
                            "type": "boolean",
                            "example": false,
                            "default": true
                          },
                          "api_version": {
                            "type": "string",
                            "example": "V1.2"
                          },
                          "status": {
                            "type": "string",
                            "example": "CAPTURED"
                          },
                          "amount": {
                            "type": "integer",
                            "example": 1,
                            "default": 0
                          },
                          "currency": {
                            "type": "string",
                            "example": "KWD"
                          },
                          "threeDSecure": {
                            "type": "boolean",
                            "example": true,
                            "default": true
                          },
                          "save_card": {
                            "type": "boolean",
                            "example": false,
                            "default": true
                          },
                          "statement_descriptor": {
                            "type": "string",
                            "example": "Sample"
                          },
                          "transaction": {
                            "type": "object",
                            "properties": {
                              "authorization_id": {
                                "type": "string",
                                "example": "238792"
                              },
                              "timezone": {
                                "type": "string",
                                "example": "UTC+03:00"
                              },
                              "created": {
                                "type": "string",
                                "example": "1534594768043"
                              }
                            }
                          },
                          "reference": {
                            "type": "object",
                            "properties": {
                              "track": {
                                "type": "string",
                                "example": "tck_t4T420181519q9RX1827708"
                              },
                              "payment": {
                                "type": "string",
                                "example": "pay_k4K220181519Ml921827708"
                              },
                              "gateway": {
                                "type": "string",
                                "example": "123456789"
                              },
                              "acquirer": {
                                "type": "string",
                                "example": "823012238792"
                              },
                              "transaction": {
                                "type": "string",
                                "example": "txn_0001"
                              },
                              "order": {
                                "type": "string",
                                "example": "ord_0001"
                              }
                            }
                          },
                          "response": {
                            "type": "object",
                            "properties": {
                              "code": {
                                "type": "string",
                                "example": "000"
                              },
                              "message": {
                                "type": "string",
                                "example": "Captured"
                              }
                            }
                          },
                          "security": {
                            "type": "object",
                            "properties": {
                              "threeDSecure": {
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "example": "3ds_Ka4220181519Bi4r184308"
                                  },
                                  "status": {
                                    "type": "string",
                                    "example": "Y"
                                  }
                                }
                              }
                            }
                          },
                          "acquirer": {
                            "type": "object",
                            "properties": {
                              "response": {
                                "type": "object",
                                "properties": {
                                  "code": {
                                    "type": "string",
                                    "example": "00"
                                  },
                                  "message": {
                                    "type": "string",
                                    "example": "Approved"
                                  }
                                }
                              }
                            }
                          },
                          "card": {
                            "type": "object",
                            "properties": {
                              "first_six": {
                                "type": "string",
                                "example": "512345"
                              },
                              "last_four": {
                                "type": "string",
                                "example": "0008"
                              }
                            }
                          },
                          "receipt": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "20180818151931965"
                              },
                              "email": {
                                "type": "boolean",
                                "example": false,
                                "default": true
                              },
                              "sms": {
                                "type": "boolean",
                                "example": false,
                                "default": true
                              }
                            }
                          },
                          "customer": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "cus_y4P520181519Be9i1821508"
                              },
                              "first_name": {
                                "type": "string",
                                "example": "test"
                              },
                              "middle_name": {
                                "type": "string",
                                "example": "test"
                              },
                              "last_name": {
                                "type": "string",
                                "example": "test"
                              },
                              "email": {
                                "type": "string",
                                "example": "test@test.com"
                              },
                              "phone": {
                                "type": "object",
                                "properties": {
                                  "country_code": {
                                    "type": "string",
                                    "example": "965"
                                  },
                                  "number": {
                                    "type": "string",
                                    "example": "50000000"
                                  }
                                }
                              }
                            }
                          },
                          "source": {
                            "type": "object",
                            "properties": {
                              "object": {
                                "type": "string",
                                "example": "TOKEN"
                              },
                              "payment_method": {
                                "type": "string",
                                "example": "MASTERCARD"
                              },
                              "id": {
                                "type": "string",
                                "example": "tok_2zPT5SAHOR6nEG3c0xJvdUCk"
                              }
                            }
                          },
                          "redirect": {
                            "type": "object",
                            "properties": {
                              "url": {
                                "type": "string",
                                "example": "http://your_website.com/redirect_url"
                              }
                            }
                          },
                          "post": {
                            "type": "object",
                            "properties": {
                              "url": {
                                "type": "string",
                                "example": "http://your_website.com/redirect_url"
                              }
                            }
                          },
                          "description": {
                            "type": "string",
                            "example": "Test Description"
                          },
                          "metadata": {
                            "type": "object",
                            "properties": {
                              "udf1": {
                                "type": "string",
                                "example": "test 1"
                              },
                              "udf2": {
                                "type": "string",
                                "example": "test 2"
                              }
                            }
                          },
                          "payout": {
                            "type": "object",
                            "properties": {
                              "amount": {
                                "type": "number",
                                "example": 9.75,
                                "default": 0
                              },
                              "currency": {
                                "type": "string",
                                "example": "KWD"
                              },
                              "count": {
                                "type": "integer",
                                "example": 1,
                                "default": 0
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/download-charges.md -->

---
updatedAt: 2025-10-05T10:01:24.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Download Charges

This endpoint allows you to retrieve a list of charges with detailed information for each charge. The response returned can be saved in a CSV file. Each row represents a charge with its respective details, and the first row contains the headers describing each field.

# Handling Large Datasets (with Pagination)

The download API has been enhanced to support pagination for merchants needing to retrieve more than 100,000 records. This section outlines the process to fetch large datasets efficiently using the limit and last\_charge\_id parameters.

## Process

### Initial Request:

Set limit to 100,000 (the maximum allowed value).
Set last\_charge\_id to an empty string ("") for the first request.
Send the request to the API endpoint (<https://api.tap.company/v2/charges/download>) with the required authorization token and payload (e.g., period, merchants, metadata, reference).

### Response Headers:

has\_more: Indicates if additional records are available (true or false).
page\_size: The number of records per page (matches the limit, e.g., 100,000).
number\_of\_pages: The total number of pages to iterate through to retrieve all records.
total\_count: The total number of available records (calculated as page\_size \* number\_of\_pages if has\_more is false).
last\_charge\_id: The ID of the last retrieved charge, used to fetch the next page.

### Iteration Logic:

Loop through the API number\_of\_pages times.

For each iteration:

Call the API with limit set to 100,000 and starting\_after set to the value from the previous response's last\_charge\_id.
Update last\_charge\_id with the new value from the response headers.
Continue until has\_more is false or all number\_of\_pages are processed.

### Example Based on Response

#### From the provided API response:

has\_more: true (indicating more records exist beyond the first page).
page\_size: 100,000 (matches the limit set in the request).
number\_of\_pages: 4 (total pages to fetch all records).
total\_count: Not explicitly provided but can be inferred as page\_size *number\_of\_pages (e.g., 100,000* 4 = 400,000 records, though has\_more suggests additional pages may exist).
last\_charge\_id: Not shown but will be included in the response headers for the next request.

## Step-by-Step Implementation

## First Request:

limit: 100,000
starting\_after: ""

Use the following curl command, updating the payload as needed:

```json
curl --request POST \
     --url https://api.tap.company/v2/charges/download \
     --header 'Authorization: Bearer sk_test_XKokBfNWv6FIYuTMg5sLPjhJ' \
     --header 'accept: text/plain' \
     --header 'content-type: application/json' \
     --data '
{
  "period": {
    "date": {
      "from": "1751457690000",
      "to": "1751901168712"
    },
    "type": "1"
  },
  "merchants": [
    "560208"
  ],
  "limit": 100000,
  "starting_after": ""
}
'
```

### Process Response:

Extract last\_charge\_id from the headers.
Note number\_of\_pages (e.g., 4) and has\_more (e.g., true).

**Loop Through Pages:**

* For each page up to number\_of\_pages:
* Call the API with limit: 100000 and starting\_after with the last\_charge\_id value from the previous response.
* Update starting\_after with the new value from the response headers.
* Collect the records.

**Completion:**

* Stop when has\_more is false or all number\_of\_pages are processed.
* Ensure all records are retrieved based on total\_count (if provided) or page\_size \* number\_of\_pages.

## Subsequent Request Example

For the next page:

```json
curl --request POST \
     --url https://api.tap.company/v2/charges/download \
     --header 'Authorization: Bearer sk_test_XKokBfNWv6FIYuTMg5sLPjhJ' \
     --header 'accept: text/plain' \
     --header 'content-type: application/json' \
     --data '
{
  "period": {
    "date": {
      "from": "1751457690000",
      "to": "1751901168712"
    },
    "type": "1"
  },
  "merchants": [
    "560208"
  ],
  "limit": 100000,
  "starting_after": "<value_from_previous_response>"
}
'
```

(Replace \<value\_from\_previous\_response> with the actual last\_charge\_id from the response headers.)

Notes

<Callout icon="📘" theme="info">
  * Ensure limit and starting_after are included in the payload for all requests after the first.
  * The total_count may need to be tracked across pages if not provided in the initial response, especially if has_more remains true beyond number_of_pages.
  * Verify the payload structure with the API provider, as the example omits some fields (e.g., metadata, reference) that may be required.
  * Test with a smaller dataset to validate the logic before handling large volumes.
</Callout>

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "charges.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/charges"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/download": {
      "post": {
        "summary": "Download Charges",
        "description": "This endpoint allows you to retrieve a list of charges with detailed information for each charge. The response returned can be saved in a CSV file. Each row represents a charge with its respective details, and the first row contains the headers describing each field.",
        "operationId": "download-charges",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "period": {
                    "type": "object",
                    "description": "Retrieve charges for a selected period",
                    "properties": {
                      "date": {
                        "type": "object",
                        "description": "From and to date range (charge created date), Measured in Unix epoch time (milliseconds).",
                        "properties": {
                          "from": {
                            "type": "string",
                            "description": "From date (charge created date), Measured in Unix Epoch Timestamp (milliseconds).",
                            "default": "1662190768000"
                          },
                          "to": {
                            "type": "string",
                            "description": "To date (charge created date), Measured in Unix Epoch Timestamp (milliseconds).",
                            "default": "1662536368000"
                          }
                        }
                      },
                      "type": {
                        "type": "string",
                        "description": "This parameter defines the different transaction states or statuses that can be queried or filtered within the system. The following are the accepted values and their corresponding meanings:  CHARGE: When this value is used, the API will retrieve all charges that have been initiated or requested by the user.  POST: Selecting this value will fetch charges that have been successfully posted or processed to the Settlement system for further processing.  SETTLED: This value will retrieve matured transactions, where the transaction amount has been settled and credited to the Tap wallet.  PAID_OUT: When using this value, the API will return charges that have been successfully paid out to the respective bank or financial institution.  By specifying one of these accepted values as a parameter, the API can be used to fetch specific sets of transactions based on their current state or status in the system.",
                        "default": "1"
                      }
                    }
                  },
                  "merchants": {
                    "type": "array",
                    "description": "List of merchant IDs for which the charges are being queried",
                    "default": [
                      "599242"
                    ],
                    "items": {
                      "type": "string"
                    }
                  },
                  "payouts": {
                    "type": "object",
                    "description": "Retrieve charges based on payouts",
                    "properties": {
                      "payout_id": {
                        "type": "array",
                        "description": "Array of payouts (you can specify the list of Payouts ID's to retrieve).",
                        "items": {
                          "type": "string"
                        }
                      },
                      "payout_reference": {
                        "type": "array",
                        "description": "Array of payouts references(you can specify the list of Payouts references's to retrieve).",
                        "items": {
                          "type": "string"
                        }
                      }
                    }
                  },
                  "status": {
                    "type": "string",
                    "description": "Retrieve the selected list of charges info by charge status. Values can be: INITIATED, IN_PROGRESS, ABANDONED, CANCELLED, FAILED, DECLINED, RESTRICTED, CAPTURED, VOID, TIMEDOUT or UNKNOWN"
                  },
                  "sources": {
                    "type": "array",
                    "description": "Array of sources (you can specify the list of Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "payment_methods": {
                    "type": "array",
                    "description": "Array of payment methods (you can specify the list of payment method Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "customers": {
                    "type": "array",
                    "description": "Array of customers (you can specify the list of Customer ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "charges": {
                    "type": "array",
                    "description": "Array of charges (you can specify the list of Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "starting_after": {
                    "type": "string",
                    "description": "A cursor for use in pagination. The starting_after parameter takes a charge ID that determines your position in the list. For example, if your list request returns 50 charges that end with cus_foo, you can use starting_after=cus_foo in your next call to retrieve the next page of the list."
                  },
                  "charge_created": {
                    "type": "string",
                    "description": "Created date (charge created date), Measured in Unix Epoch Timestamp (milliseconds)."
                  },
                  "mobile": {
                    "type": "string",
                    "description": "Filter the results based on customer mobile number"
                  },
                  "email": {
                    "type": "string",
                    "description": "filter the results based on customer email"
                  },
                  "limit": {
                    "type": "string",
                    "description": "The maximum number of charges to return in a single call. Default: 25; Maximum: 50."
                  },
                  "order": {
                    "type": "string",
                    "description": "Sort the results Ascending or Descending by date"
                  },
                  "order_by": {
                    "type": "string",
                    "description": "Defaults to date"
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Filter the results based on meta data values",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "description": "Merchant can define new parameters (key/value pairs) within this metadata object.",
                        "default": "Metadata 1"
                      }
                    }
                  },
                  "currency": {
                    "type": "string",
                    "description": "Filter the charges based on charge currency"
                  },
                  "reference": {
                    "type": "object",
                    "properties": {
                      "transaction": {
                        "type": "string",
                        "description": "The transaction reference number provided by the Merchant.",
                        "default": "txn_01"
                      },
                      "order": {
                        "type": "string",
                        "description": "The order reference number provided by the Merchant.",
                        "default": "ord_01"
                      },
                      "idempotent": {
                        "type": "string",
                        "description": "The idempotent string to restrict duplicate payments. If the same idempotent string is passed, a new charge will not be initiated, whereas the response of the first charge will be returned. Read more: https://developers.tap.company/docs/idempotency"
                      }
                    }
                  },
                  "additional_fields": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "default": "",
                    "description": "additional fields can be returned in the report, for the marketplace you can get the `destination_id` and the `destination_amount`"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "text/plain": {
                "examples": {
                  "Result": {
                    "value": "payout_id,settlement_id,charge_id,currency,amount,status,authorization_id,status_code,status_message,gateway_code,gateway_message,issuer_code,issuer_message,charge_date,capture_date,post_date,settlement_date,payout_date,track_id,reference_gateway,reference_acquirer,reference_transaction,reference_order,receipt,customer_id,customer_name,customer_phone_code,customer_phone,customer_email,first_eight,last_four,issuer_country,payment_method,payment_scheme,payment_type,merchant_id,product,post_currency,post_amount,fee,fee_vat,net_amount,metadata_1,metadata_2,metadata_3,metadata_4,metadata_5\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:43 AM,28/07/2024 12:44 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 10:33 AM,28/07/2024 10:35 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,MASTERCARD,MASTERCARD,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:50 AM,28/07/2024 11:52 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:58 AM,28/07/2024 11:59 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,VISA,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:02 PM,28/07/2024 12:03 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:12 PM,28/07/2024 12:13 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:16 PM,28/07/2024 12:16 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 01:38 PM,28/07/2024 01:38 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:50 PM,28/07/2024 02:50 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:57 PM,28/07/2024 02:57 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 03:00 PM,28/07/2024 03:00 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:25 PM,28/07/2024 06:26 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,950.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:28 PM,28/07/2024 06:28 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,950.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:39 PM,28/07/2024 07:39 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:41 PM,28/07/2024 07:42 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,"
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/intents.md -->

---
updatedAt: 2026-08-06T13:43:47.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Intents

This section will describe the Intents API overview, the request and response example.

## Overview

To directly initiate an intent, submit a request to create an intent using the [Create an Intent](https://developers.tap.company/reference/create-an-intent) endpoint. All intents are identified by unique intent\_ids. You can also retrieve an intent, cancel an intent, or retrieve a list of intents.

### Intent Payment Request

Sample

```json
curl --request POST \
     --url https://api.tap.company/v2/intent/ \
     --header 'accept: application/json' \
     --header 'authorization: Bearer sk_test_XKokxxxg5sLPjhJ' \
     --header 'content-type: application/json' \
     --data '
{
  "scope": "CHARGE",
  "present_payments": "true",
  "idempotent": "xxx",
  "merchant": {
    "id": "merchant_gfxxx6EP4b733",
    "terminal": {
      "id": "terminal_Zxxx62Q11H982",
      "terminal_device": {
        "id": "terminal_device_scTwK252xxx6rt11t883",
        "serial_number": "564xxx888"
      }
    }
  },
  "order": {
    "amount": "1",
    "currency": "KWD",
    "reference": "xxx",
    "items": {
      "count": "1",
      "list": [
        {
          "id": "xxx",
          "quantity": "1",
          "pickup": "false",
          "product": {
            "id": "xxx",
            "amount": "2",
            "category": "PHYSICAL_GOODS",
            "metadata": {
              "cycle": "1"
            },
            "reference": {
              "sku": "stock keeping unit",
              "gtin": "global trade item number",
              "code": "00dfd",
              "financial_code": "0022343"
            },
            "name": [
              {
                "text": "Laptop",
                "lang": "en"
              }
            ]
          }
        }
      ]
    },
    "discount": {
      "type": "F",
      "value": "1"
    },
    "shipping": {
      "amount": "1",
      "address": {
        "type": "home",
        "line1": "line1",
        "line2": "line2",
        "line3": "line3",
        "line4": "line4",
        "city": "salmyia",
        "state": "kuwait",
        "country": "kw",
        "zip_code": "30003",
        "postal_code": "30003"
      },
      "provider": {
        "id": "prov_FFSFAGGAHAAJAJ"
      },
      "description": [
        {
          "text": "description",
          "lang": "en"
        }
      ],
      "recipient_name": [
        {
          "text": "Name",
          "lang": "en"
        }
      ]
    },
    "metadata": {
      "cycle": "1"
    },
    "description": [
      {
        "text": "name",
        "lang": "en"
      }
    ],
    "tax": [
      {
        "name": "VAT",
        "description": "test",
        "type": "F",
        "value": "1"
      }
    ]
  },
  "customer": {
    "name_on_card": {
      "content": "test card",
      "editable": "true"
    },
    "contact": {
      "email": "test@tap.company",
      "phone": {
        "country_code": "965",
        "number": "650000000"
      }
    },
    "address": {
      "type": "home",
      "line1": "line1",
      "line2": "line2",
      "line3": "line3",
      "line4": "line4",
      "city": "salmyia",
      "state": "kuwait",
      "country": "kw",
      "zip_code": "30003"
    },
    "name": [
      {
        "first": "test",
        "last": "test",
        "middle": "test",
        "title": "MR"
      }
    ]
  },
  "post": {
    "url": "https://post-url"
  }
}
'
```

### Expected Response

Sample

```json
{
  "id": "intent_9jLs49261338SeXM160s199",
  "created": 1771249129009,
  "updated": 1771249133609,
  "object": "intent",
  "live_mode": "true",
  "api_version": "v2",
  "feature_version": "v1",
  "status": "INITIATED",
  "scope": "CHARGE",
  "initiator": "POS",
  "present_payments": true,
  "customer_initiated": true,
  "response": {
    "code": "100",
    "message": "Initiated"
  },
  "merchant": {
    "id": "merchant_RTTwK1726831gdOO11rM1B552",
    "name": "terminal testing account terminal testing account KW",
    "legacy_id": "68020459",
    "terminal": {
      "id": "terminal_V6TwK29267453QZY16WW1j510",
      "terminal_device": {
        "id": "terminal_device_1qTwK2726745xZ6L16PY15383",
        "serial_number": "1853590675"
      }
    },
    "payment_provider": {
      "technology": {
        "id": "technology_EqJf46231515pLzg7GN84113"
      },
      "institution": {
        "id": "payment_facilitator_tlG13723844En8426VA9143"
      }
    }
  },
  "authenticate": {
    "id": "",
    "required": true
  },
  "charge": {
    "save_card": false,
    "threeDSecure": true
  },
  "destinations": {},
  "topup": {},
  "transaction": {
    "card_holder_login": {
      "type": "",
      "timestamp": ""
    },
    "reference": "",
    "payment_agreement": {
      "id": "",
      "contract": {
        "id": ""
      }
    }
  },
  "order": {
    "id": "ord_zxQu48261338mtGy16CC14887",
    "amount": 10,
    "currency": "KWD",
    "items": {
      "count": 1,
      "list": [
        {
          "id": "itm_8kSQ48261338LJ1x163K1Z888",
          "quantity": 1,
          "pickup": false,
          "product": {
            "id": "prd_lJE5482613388P9f16Zg1p888",
            "name": [],
            "description": [],
            "category": "PHYSICAL_GOODS"
          }
        }
      ]
    },
    "metadata": {
      "cycle": "1"
    }
  },
  "customer": {
    "id": "cus_LV07H4920261638Ru2h1602652",
    "name": [
      {
        "title": "MS",
        "first": "Test",
        "middle": "",
        "last": "Test",
        "lang": "EN"
      }
    ],
    "name_on_card": {
      "content": "Test Test",
      "editable": true
    },
    "contact": {
      "email": "test@tap.company",
      "phone": {
        "country_code": "965",
        "number": "00000000"
      }
    },
    "address": {
      "type": "home",
      "line1": "sdfghjk",
      "line2": "oiuytr",
      "line3": "line3",
      "line4": "line4",
      "city": "salmyia",
      "state": "kuwait",
      "country": "kw",
      "zip_code": "30003"
    }
  },
  "post": {
    "url": "https://webhook.site/2b4d63d3-5da1-45c7-b038-1c065130e4a1"
  },
  "metadata": {
    "terminal_transaction_id": "terminal_transaction_LV4i1c492613387PFd16Eu1t59"
  },
  "track": {
    "id": "trk_2tFp49261338ePX7169Y1c9",
    "status": "INTENT_INITIATED",
    "activities": [
      {
        "id": "act_NIfi49261338bIVR16VT1U9",
        "action": "INTENT_INITIATED",
        "comment": "Intent created",
        "created": "2026-02-16T13:38:49.009947344"
      }
    ]
  }
}
```

### Webhook Response

Sample

```json
{
  "id": "intent_8j8750251315D0oR16Mg11U284",
  "created": 1765890950285,
  "updated": 1765891022759,
  "object": "intent",
  "live_mode": "false",
  "api_version": "v2",
  "feature_version": "v1",
  "status": "PROCESSED",
  "scope": "CHARGE",
  "initiator": "POS",
  "present_payments": true,
  "customer_initiated": true,
  "merchant": {
    "id": "merchant_gfTwK172593lak526EP4b733",
    "name": "Terminal Testing Account for Ahmad Kandel QA",
    "legacy_id": "66485316",
    "terminal": {
      "id": "terminal_ZSTwK2725139feuE162Q11H982",
      "terminal_device": {
        "id": "terminal_device_scTwK2525139GVVP16rt11t883",
        "serial_number": "SM_5641895888"
      }
    },
    "payment_provider": {
      "technology": {
        "id": "technology_EqJf46231515pLzg7GN84113"
      }
    }
  },
  "authenticate": {
    "id": "",
    "required": true
  },
  "charge": {
    "save_card": false,
    "threeDSecure": false,
    "charges": [
      {
        "id": "chg_TS04A5xxxxxx612422",
        "live_mode": false,
        "customer_initiated": true,
        "api_version": "V2",
        "method": "POST",
        "status": "CAPTURED",
        "amount": 1.65,
        "currency": "KWD",
        "threeDSecure": false,
        "card_threeDSecure": false,
        "save_card": false,
        "product": "",
        "metadata": {
          "aid": "A0000000031010",
          "creation_time": "2025-12-16T16:16:36",
          "provider_terminal_id": "02011685",
          "provider_merchant_id": "050001013"
        },
        "transaction": {
          "timezone": "UTC+03:00",
          "created": "1765890996000",
          "expiry": {
            "period": 30,
            "type": "MINUTE"
          },
          "asynchronous": false,
          "amount": 1.65,
          "currency": "KWD"
        },
        "card": {
          "object": "card",
          "first_six": "409054",
          "first_eight": "409054xx",
          "last_four": "3240",
          "brand": "Visa",
          "scheme": "KNET"
        },
        "reference": {
          "transaction": "terminal_transaction_mwrl5xxxxt811C478",
          "order": "40",
          "track": "tck_TS05A5720251316Hk141612770",
          "payment": "57162513161277088294"
        },
        "response": {
          "code": "000",
          "message": "Captured"
        },
        "receipt": {
          "id": "205716251316121575",
          "email": false,
          "sms": false
        },
        "merchant": {
          "country": "KW",
          "currency": "KWD",
          "id": "66485316"
        },
        "source": {
          "id": "src_knet_terminal",
          "object": "source",
          "on_file": false,
          "payment_method": "KNET"
        },
        "post": {},
        "activities": [
          {
            "id": "activity_TS04A5920251316Rq7x1612512",
            "object": "activity",
            "created": "1765890996000",
            "status": "INITIATED",
            "currency": "KWD",
            "remarks": "charge - created",
            "txn_id": "chg_TS04A5720251316Bo271612422"
          },
          {
            "id": "activity_TS04A5920251316g2R51612522",
            "object": "activity",
            "created": "1765890996000",
            "status": "CAPTURED",
            "currency": "KWD",
            "remarks": "charge - captured",
            "txn_id": "chg_TS04A5720251316Bo271612422"
          }
        ],
        "auto_reversed": false,
        "intent": {
          "id": "intent_8j8750251315D0oR16Mg11U284"
        },
        "object": "charge"
      }
    ]
  },
  "destinations": {},
  "topup": {},
  "transaction": {
    "card_holder_login": {
      "type": "",
      "timestamp": ""
    },
    "reference": "",
    "payment_agreement": {
      "id": "",
      "contract": {
        "id": ""
      }
    }
  },
  "order": {
    "id": "ord_DAx650251315v18H16Ci11x10",
    "amount": 1.65,
    "currency": "KWD",
    "items": {
      "count": 1,
      "list": [
        {
          "id": "itm_VvSU502513156nFG16s711111",
          "quantity": 1,
          "pickup": false,
          "product": {
            "id": "prd_e6N6502513155ZbQ16pU11311",
            "name": [],
            "description": [],
            "category": "PHYSICAL_GOODS"
          }
        }
      ]
    },
    "metadata": {
      "cycle": "1"
    }
  },
  "customer": {
    "id": "cus_TS04A4920251315Fx641612200",
    "name": [
      {
        "title": "MS",
        "first": "Test",
        "middle": "",
        "last": "Test",
        "lang": "EN"
      }
    ],
    "name_on_card": {
      "content": "Test Test",
      "editable": true
    },
    "contact": {
      "email": "test@tap.company",
      "phone": {
        "country_code": "965",
        "number": "62200000"
      }
    },
    "address": {
      "type": "home",
      "line1": "sdfghjk",
      "line2": "oiuytr",
      "line3": "line3",
      "line4": "line4",
      "city": "salmyia",
      "state": "kuwait",
      "country": "kw",
      "zip_code": "30003"
    }
  },
  "post": {
    "url": "https://webhook.site/8cbdac91-08fa-40a8-8016-cd4cfabce2af"
  },
  "metadata": {
    "terminal_transaction_id": "terminal_transaction_mwrl5xxxxx811C478"
  },
  "track": {
    "id": "trk_I9vh502513159cSo164211a285",
    "status": "PROCESSED",
    "activities": [
      {
        "id": "act_H0As50251315jhIF16i611B285",
        "action": "INTENT_INITIATED",
        "comment": "Intent created",
        "created": "2025-12-16T13:15:50.285020297"
      },
      {
        "id": "act_4Vkn2251317d8WE167N11B759",
        "action": "INTENT_PROCESSED",
        "comment": "Intent processed successfully.",
        "created": "2025-12-16T13:17:02.759249898"
      }
    ]
  }
}
```

## Response Codes

| Code | Message    |
| ---- | ---------- |
| 100  | Initiated  |
| 101  | Processing |
| 000  | Processed  |
| 302  | Cancelled  |


---
<!-- https://developers.tap.company/reference/create-an-intent.md -->

---
updatedAt: 2026-08-03T09:45:43.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create an Intent

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "intent"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/intent"
    }
  ],
  "paths": {
    "/": {
      "post": {
        "description": "",
        "operationId": "post_",
        "responses": {
          "200": {
            "description": "",
            "content": {
              "application/json": {
                "examples": {
                  "OK": {
                    "summary": "OK",
                    "value": {
                      "id": "intent_9jLs49261338SeXM160s199",
                      "created": 1771249129009,
                      "updated": 1771249133609,
                      "object": "intent",
                      "live_mode": "true",
                      "api_version": "v2",
                      "feature_version": "v1",
                      "status": "INITIATED",
                      "scope": "CHARGE",
                      "initiator": "POS",
                      "present_payments": true,
                      "customer_initiated": true,
                      "response": {
                        "code": "100",
                        "message": "Initiated"
                      },
                      "merchant": {
                        "id": "merchant_RTTwK1726831gdOO11rM1B552",
                        "name": "terminal testing account terminal testing account KW",
                        "legacy_id": "68020459",
                        "terminal": {
                          "id": "terminal_V6TwK29267453QZY16WW1j510",
                          "terminal_device": {
                            "id": "terminal_device_1qTwK2726745xZ6L16PY15383",
                            "serial_number": "1853590675"
                          }
                        },
                        "payment_provider": {
                          "technology": {
                            "id": "technology_EqJf46231515pLzg7GN84113"
                          },
                          "institution": {
                            "id": "payment_facilitator_tlG13723844En8426VA9143"
                          }
                        }
                      },
                      "authenticate": {
                        "id": "",
                        "required": true
                      },
                      "charge": {
                        "save_card": false,
                        "threeDSecure": true
                      },
                      "destinations": {},
                      "topup": {},
                      "transaction": {
                        "card_holder_login": {
                          "type": "",
                          "timestamp": ""
                        },
                        "reference": "",
                        "payment_agreement": {
                          "id": "",
                          "contract": {
                            "id": ""
                          }
                        }
                      },
                      "order": {
                        "id": "ord_zxQu48261338mtGy16CC14887",
                        "amount": 10,
                        "currency": "KWD",
                        "items": {
                          "count": 1,
                          "list": [
                            {
                              "id": "itm_8kSQ48261338LJ1x163K1Z888",
                              "quantity": 1,
                              "pickup": false,
                              "product": {
                                "id": "prd_lJE5482613388P9f16Zg1p888",
                                "name": [],
                                "description": [],
                                "category": "PHYSICAL_GOODS"
                              }
                            }
                          ]
                        },
                        "metadata": {
                          "cycle": "1"
                        }
                      },
                      "customer": {
                        "id": "cus_LV07H4920261638Ru2h1602652",
                        "name": [
                          {
                            "title": "MS",
                            "first": "Hala",
                            "middle": "",
                            "last": "Ahmad",
                            "lang": "EN"
                          }
                        ],
                        "name_on_card": {
                          "content": "Hala Ahmad",
                          "editable": true
                        },
                        "contact": {
                          "email": "h.test@tap.company",
                          "phone": {
                            "country_code": "965",
                            "number": "00000000"
                          }
                        },
                        "address": {
                          "type": "home",
                          "line1": "sdfghjk",
                          "line2": "oiuytr",
                          "line3": "line3",
                          "line4": "line4",
                          "city": "salmyia",
                          "state": "kuwait",
                          "country": "kw",
                          "zip_code": "30003"
                        }
                      },
                      "post": {
                        "url": "https://webhook.site/2b4d63d3-5da1-45c7-b038-1c065130e4a1"
                      },
                      "metadata": {
                        "terminal_transaction_id": "terminal_transaction_LV4i1c492613387PFd16Eu1t59"
                      },
                      "track": {
                        "id": "trk_2tFp49261338ePX7169Y1c9",
                        "status": "INTENT_INITIATED",
                        "activities": [
                          {
                            "id": "act_NIfi49261338bIVR16VT1U9",
                            "action": "INTENT_INITIATED",
                            "comment": "Intent created",
                            "created": "2026-02-16T13:38:49.009947344"
                          }
                        ]
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Bad Request": {
                    "summary": "Bad Request",
                    "value": {
                      "errors": [
                        {
                          "code": "3005",
                          "name": "TRANSACTION_ERROR",
                          "description": "Terminal is not linked to a POS device",
                          "correlation-id": "3791701226"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          }
        },
        "parameters": [],
        "security": [
          {
            "sec0": []
          },
          {
            "sec0": []
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "scope": {
                    "type": "string",
                    "default": "CHARGE",
                    "description": "Defines the operation type (e.g., CHARGE for payment processing)."
                  },
                  "present_payments": {
                    "type": "string",
                    "default": "true",
                    "description": "Should always be true for smartPos integration."
                  },
                  "idempotent": {
                    "type": "string",
                    "default": "xxx",
                    "description": "Unique key to prevent duplicate requests."
                  },
                  "merchant": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "default": "merchant_gfxxx6EP4b733",
                        "description": "Unique identifier of the merchant."
                      },
                      "terminal": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "default": "terminal_Zxxx62Q11H982",
                            "description": "Unique identifier of the terminal used for the transaction."
                          },
                          "terminal_device": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "default": "terminal_device_scTwK252xxx6rt11t883",
                                "description": "Identifier of the terminal device."
                              },
                              "serial_number": {
                                "type": "string",
                                "default": "564xxx888",
                                "description": "Serial number of the terminal device."
                              }
                            },
                            "required": [
                              "id",
                              "serial_number"
                            ],
                            "description": "Identifier terminal device details."
                          }
                        },
                        "required": [
                          "id",
                          "terminal_device"
                        ],
                        "description": "Identifier of the terminal used for the transaction."
                      }
                    },
                    "required": [
                      "id",
                      "terminal"
                    ],
                    "description": "Identifier of the merchant."
                  },
                  "order": {
                    "type": "object",
                    "properties": {
                      "amount": {
                        "type": "integer",
                        "default": "1",
                        "description": "Total order amount."
                      },
                      "currency": {
                        "type": "string",
                        "default": "KWD",
                        "description": "Currency of the transaction."
                      },
                      "description": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "default": "name",
                              "description": "Description text."
                            },
                            "lang": {
                              "type": "string",
                              "default": "en",
                              "description": "Language code."
                            }
                          },
                          "type": "object"
                        },
                        "description": "Description of the order with language support."
                      },
                      "reference": {
                        "type": "string",
                        "default": "xxx",
                        "description": "Merchant reference for the order."
                      },
                      "items": {
                        "type": "object",
                        "properties": {
                          "count": {
                            "type": "integer",
                            "default": "1",
                            "description": "Total number of items."
                          },
                          "list": {
                            "type": "array",
                            "items": {
                              "properties": {
                                "id": {
                                  "type": "string",
                                  "default": "xxx",
                                  "description": "Item identifier."
                                },
                                "quantity": {
                                  "type": "integer",
                                  "default": "1",
                                  "description": "Quantity of the item."
                                },
                                "pickup": {
                                  "type": "string",
                                  "default": "false",
                                  "description": "Indicates if the item is for pickup."
                                },
                                "product": {
                                  "type": "object",
                                  "properties": {
                                    "id": {
                                      "type": "string",
                                      "default": "xxx",
                                      "description": "Product identifier."
                                    },
                                    "amount": {
                                      "type": "integer",
                                      "default": "2",
                                      "description": "Amount of the product."
                                    },
                                    "name": {
                                      "type": "array",
                                      "items": {
                                        "properties": {
                                          "text": {
                                            "type": "string",
                                            "default": "Laptop",
                                            "description": "Description text."
                                          },
                                          "lang": {
                                            "type": "string",
                                            "default": "en",
                                            "description": "Language code."
                                          }
                                        },
                                        "type": "object"
                                      },
                                      "description": "Product name with language support."
                                    },
                                    "category": {
                                      "type": "string",
                                      "default": "PHYSICAL_GOODS",
                                      "description": "Product category."
                                    },
                                    "metadata": {
                                      "type": "object",
                                      "properties": {
                                        "cycle": {
                                          "type": "string",
                                          "default": "1"
                                        }
                                      },
                                      "description": "Additional product-related information."
                                    },
                                    "reference": {
                                      "type": "object",
                                      "properties": {
                                        "sku": {
                                          "type": "string",
                                          "default": "stock keeping unit",
                                          "description": "Stock Keeping Unit."
                                        },
                                        "gtin": {
                                          "type": "string",
                                          "default": "global trade item number",
                                          "description": "Global Trade Item Number."
                                        },
                                        "code": {
                                          "type": "string",
                                          "default": "00dfd",
                                          "description": "Internal product code."
                                        },
                                        "financial_code": {
                                          "type": "string",
                                          "default": "0022343",
                                          "description": "Financial classification code."
                                        }
                                      },
                                      "description": "Product reference details."
                                    }
                                  },
                                  "description": "Product details."
                                }
                              },
                              "type": "object"
                            },
                            "description": "List of items in the order."
                          }
                        },
                        "required": [
                          "list"
                        ],
                        "description": "Order Items details."
                      },
                      "tax": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "name": {
                              "type": "string",
                              "default": "VAT",
                              "description": "Tax name."
                            },
                            "description": {
                              "type": "string",
                              "default": "test",
                              "description": "Description of the tax."
                            },
                            "type": {
                              "type": "string",
                              "default": "F",
                              "description": "Tax type."
                            },
                            "value": {
                              "type": "number",
                              "default": "1",
                              "description": "Tax amount."
                            }
                          },
                          "type": "object"
                        },
                        "description": "Tax details."
                      },
                      "discount": {
                        "type": "object",
                        "properties": {
                          "type": {
                            "type": "string",
                            "default": "F",
                            "description": "Discount type."
                          },
                          "value": {
                            "type": "number",
                            "default": "1",
                            "description": "Discount amount."
                          }
                        },
                        "description": "Discount details."
                      },
                      "shipping": {
                        "type": "object",
                        "properties": {
                          "amount": {
                            "type": "integer",
                            "default": "1",
                            "description": "Shipping cost."
                          },
                          "description": {
                            "type": "array",
                            "items": {
                              "properties": {
                                "text": {
                                  "type": "string",
                                  "default": "description",
                                  "description": "Description text."
                                },
                                "lang": {
                                  "type": "string",
                                  "default": "en",
                                  "description": "Language code."
                                }
                              },
                              "type": "object"
                            },
                            "description": "Shipping description"
                          },
                          "recipient_name": {
                            "type": "array",
                            "items": {
                              "properties": {
                                "text": {
                                  "type": "string",
                                  "default": "Name",
                                  "description": "Description text."
                                },
                                "lang": {
                                  "type": "string",
                                  "default": "en",
                                  "description": "Language code."
                                }
                              },
                              "type": "object"
                            },
                            "description": "Recipient name details"
                          },
                          "address": {
                            "type": "object",
                            "properties": {
                              "type": {
                                "type": "string",
                                "default": "home",
                                "description": "Address type"
                              },
                              "line1": {
                                "type": "string",
                                "default": "line1",
                                "description": "Address line."
                              },
                              "line2": {
                                "type": "string",
                                "default": "line2",
                                "description": "Address line."
                              },
                              "line3": {
                                "type": "string",
                                "default": "line3",
                                "description": "Address line."
                              },
                              "line4": {
                                "type": "string",
                                "default": "line4",
                                "description": "Address line."
                              },
                              "apartment": {
                                "type": "string",
                                "description": "Apartment details"
                              },
                              "building": {
                                "type": "string",
                                "description": "Building details"
                              },
                              "street": {
                                "type": "string",
                                "description": "Street details"
                              },
                              "avenue": {
                                "type": "string",
                                "description": "Avenue details"
                              },
                              "block": {
                                "type": "string",
                                "description": "Block details"
                              },
                              "area": {
                                "type": "string",
                                "description": "Area details"
                              },
                              "city": {
                                "type": "string",
                                "default": "salmyia",
                                "description": "City name."
                              },
                              "state": {
                                "type": "string",
                                "default": "kuwait",
                                "description": "State or region."
                              },
                              "country": {
                                "type": "string",
                                "default": "kw",
                                "description": "Country code."
                              },
                              "zip_code": {
                                "type": "string",
                                "default": "30003",
                                "description": "ZIP code."
                              },
                              "postal_code": {
                                "type": "string",
                                "default": "30003",
                                "description": "Postal code."
                              }
                            },
                            "description": "Shipping address details."
                          },
                          "provider": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "default": "prov_FFSFAGGAHAAJAJ",
                                "description": "Unique identifier of the Provider "
                              }
                            },
                            "description": "Provider details"
                          }
                        },
                        "description": "Shipping details"
                      },
                      "metadata": {
                        "type": "object",
                        "properties": {
                          "cycle": {
                            "type": "string",
                            "default": "1",
                            "description": "Billing or process cycle number"
                          }
                        },
                        "description": "Custom data related to the order."
                      }
                    },
                    "required": [
                      "amount",
                      "currency",
                      "items"
                    ],
                    "description": "Order details object."
                  },
                  "customer": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "first": {
                              "type": "string",
                              "default": "test",
                              "description": "First name."
                            },
                            "last": {
                              "type": "string",
                              "default": "test",
                              "description": "Last name."
                            },
                            "middle": {
                              "type": "string",
                              "default": "test",
                              "description": "Middle name."
                            },
                            "title": {
                              "type": "string",
                              "default": "MR",
                              "description": "Title (e.g., MR)."
                            }
                          },
                          "type": "object",
                          "required": [
                            "first",
                            "last"
                          ]
                        },
                        "description": "Customer name details."
                      },
                      "name_on_card": {
                        "type": "object",
                        "properties": {
                          "content": {
                            "type": "string",
                            "default": "test card",
                            "description": "Content text"
                          },
                          "editable": {
                            "type": "boolean",
                            "default": "true",
                            "description": "Is editable or not"
                          }
                        },
                        "description": "Name displayed on the card."
                      },
                      "contact": {
                        "type": "object",
                        "properties": {
                          "email": {
                            "type": "string",
                            "default": "test@tap.company",
                            "description": "Customer email address."
                          },
                          "phone": {
                            "type": "object",
                            "properties": {
                              "country_code": {
                                "type": "string",
                                "default": "965",
                                "description": "Country code"
                              },
                              "number": {
                                "type": "string",
                                "default": "650000000",
                                "description": "Contact phone number."
                              }
                            },
                            "required": [
                              "country_code",
                              "number"
                            ],
                            "description": "Phone country code."
                          }
                        },
                        "required": [
                          "email",
                          "phone"
                        ],
                        "description": "Contact details"
                      },
                      "address": {
                        "type": "object",
                        "properties": {
                          "type": {
                            "type": "string",
                            "default": "home",
                            "description": "Address type"
                          },
                          "line1": {
                            "type": "string",
                            "default": "line1",
                            "description": "Address line"
                          },
                          "line2": {
                            "type": "string",
                            "default": "line2",
                            "description": "Address line"
                          },
                          "line3": {
                            "type": "string",
                            "default": "line3",
                            "description": "Address line"
                          },
                          "line4": {
                            "type": "string",
                            "default": "line4",
                            "description": "Address line"
                          },
                          "apartment": {
                            "type": "string",
                            "description": "Apartment details"
                          },
                          "building": {
                            "type": "string",
                            "description": "Building details"
                          },
                          "street": {
                            "type": "string",
                            "description": "Street details"
                          },
                          "avenue": {
                            "type": "string",
                            "description": "Avenue details"
                          },
                          "block": {
                            "type": "string",
                            "description": "Block details"
                          },
                          "area": {
                            "type": "string",
                            "description": "Area details"
                          },
                          "city": {
                            "type": "string",
                            "default": "salmyia",
                            "description": "City name."
                          },
                          "state": {
                            "type": "string",
                            "default": "kuwait",
                            "description": "State or region."
                          },
                          "country": {
                            "type": "string",
                            "default": "kw",
                            "description": "Country code."
                          },
                          "zip_code": {
                            "type": "string",
                            "default": "30003",
                            "description": "ZIP code."
                          },
                          "postal_code": {
                            "type": "string",
                            "description": "Postal code."
                          }
                        },
                        "description": "Customer address details."
                      }
                    },
                    "required": [
                      "name",
                      "contact"
                    ],
                    "description": "Customer details object"
                  },
                  "post": {
                    "type": "object",
                    "properties": {
                      "url": {
                        "type": "string",
                        "default": "https://post-url",
                        "description": "Callback URL where the payment response will be sent."
                      }
                    },
                    "required": [
                      "url"
                    ],
                    "description": "Callback URL where the payment response will be sent."
                  }
                },
                "required": [
                  "idempotent",
                  "merchant",
                  "post",
                  "scope",
                  "order",
                  "customer"
                ]
              }
            }
          }
        },
        "summary": "Create an Intent"
      }
    }
  },
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "bearer"
      }
    }
  },
  "x-readme": {
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "security": [
    {
      "sec0": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/retrieve-an-intent.md -->

---
updatedAt: 2026-07-12T15:04:08.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Retrieve an Intent

This endpoint retrieves the details of an intent that was previously created.

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "intent"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/intent"
    }
  ],
  "paths": {
    "/{intent_id}": {
      "get": {
        "description": "",
        "operationId": "get_{INTENT_ID}",
        "responses": {
          "200": {
            "description": "",
            "content": {
              "application/json": {
                "examples": {
                  "OK": {
                    "summary": "OK",
                    "value": {
                      "id": "intent_YYs93326846YKmB21io0s929",
                      "created": 1768985194698,
                      "updated": 1769000311824,
                      "object": "intent",
                      "live_mode": "false",
                      "api_version": "v2",
                      "feature_version": "v1",
                      "status": "PROCESSING",
                      "idempotent": "ert",
                      "scope": "CHARGE",
                      "initiator": "POS",
                      "present_payments": true,
                      "customer_initiated": true,
                      "merchant": {
                        "id": "merchant_gfTwK172593lak526EP4b733",
                        "name": "Terminal Test Ahmad Kandel QA",
                        "legacy_id": "66485316",
                        "terminal": {
                          "id": "terminal_0pTwK35251010m8yW25WJ11741",
                          "terminal_device": {
                            "id": "terminal_device_aXTwK32251010XhTM25Je118197",
                            "serial_number": "SM_9545590584"
                          }
                        },
                        "payment_provider": {
                          "technology": {
                            "id": "technology_EqJf46231515pLzg7GN84113"
                          }
                        }
                      },
                      "authenticate": {
                        "id": "",
                        "required": true
                      },
                      "charge": {
                        "save_card": false,
                        "threeDSecure": true,
                        "charges": [
                          {
                            "id": "chg_TS05A4220250745Lu351702187",
                            "live_mode": false,
                            "customer_initiated": true,
                            "api_version": "V2",
                            "method": "CREATE",
                            "status": "INITIATED",
                            "amount": 3,
                            "currency": "KWD",
                            "threeDSecure": true,
                            "card_threeDSecure": false,
                            "save_card": false,
                            "product": "GOSELL",
                            "metadata": {
                              "cycle": "1"
                            },
                            "transaction": {
                              "timezone": "UTC+03:00",
                              "created": "1739778342187",
                              "url": "https://checkout.tap.company/?mode=page&themeMode=&language=en&token=eyJhbGciOiJIUzI1NiJ9.eyJpZCI6IjY3YjJlOTJmZGVlZjQyNjg1YTZkNTllZSJ9.WmbQxdvh2IMPw9nI5tLf5qtYfkIJawxywULFmAxF9L4",
                              "expiry": {
                                "period": 30,
                                "type": "MINUTE"
                              },
                              "asynchronous": false,
                              "amount": 3,
                              "currency": "KWD"
                            },
                            "response": {
                              "code": "100",
                              "message": "Initiated"
                            },
                            "receipt": {
                              "email": false,
                              "sms": false
                            },
                            "customer": {
                              "first_name": "f.mehmood@tap.company",
                              "email": "f.mehmood@tap.company",
                              "phone": {
                                "country_code": "965",
                                "number": "51234567"
                              }
                            },
                            "merchant": {
                              "country": "BH",
                              "currency": "BHD",
                              "id": "merchant_LHRhB3824618TSBh5GL11R39"
                            },
                            "source": {
                              "id": "src_all",
                              "object": "source",
                              "on_file": false
                            },
                            "redirect": {
                              "status": "PENDING"
                            },
                            "post": {
                              "status": "PENDING"
                            },
                            "auto_reversed": false,
                            "intent": {
                              "id": "intent_5c4815257450HPZ17IW1d793"
                            },
                            "object": "charge"
                          }
                        ]
                      },
                      "destinations": {},
                      "topup": {},
                      "transaction": {
                        "card_holder_login": {
                          "type": "",
                          "timestamp": ""
                        },
                        "reference": "",
                        "payment_agreement": {
                          "id": "",
                          "contract": {
                            "id": ""
                          }
                        }
                      },
                      "order": {
                        "id": "ord_l3lW3426846abVy21Qa0m334",
                        "amount": 17,
                        "currency": "KWD",
                        "items": {
                          "count": 1,
                          "list": [
                            {
                              "id": "itm_v9NH3426846SfFV21xU0Z334",
                              "quantity": 1,
                              "pickup": false,
                              "product": {
                                "id": "prd_t6iO34268465MpH21Ff01334",
                                "name": [],
                                "description": [],
                                "category": "PHYSICAL_GOODS"
                              }
                            }
                          ]
                        },
                        "shipping": {
                          "amount": 1,
                          "address": {
                            "line1": "line1",
                            "line2": "line2",
                            "line3": "line3",
                            "city": "salmyia",
                            "state": "kuwait",
                            "country": "kw",
                            "zip_code": "30003"
                          }
                        },
                        "metadata": {
                          "cycle": "1"
                        }
                      },
                      "customer": {
                        "id": "cus_TS02A3320260846Jl4x2101491",
                        "name": [
                          {
                            "title": "MR",
                            "first": "test",
                            "middle": "test",
                            "last": "test",
                            "lang": "EN"
                          }
                        ],
                        "name_on_card": {
                          "content": "test card",
                          "editable": true
                        },
                        "contact": {
                          "email": "test@tap.company",
                          "phone": {
                            "country_code": "965",
                            "number": "650000000"
                          }
                        },
                        "address": {
                          "type": "home",
                          "line1": "line1",
                          "line2": "line2",
                          "line3": "line3",
                          "line4": "line4",
                          "city": "salmyia",
                          "state": "kuwait",
                          "country": "kw",
                          "zip_code": "30003"
                        }
                      },
                      "post": {
                        "url": "https://post-url"
                      },
                      "track": {
                        "id": "trk_lGUm3426846I2xi21ex0R698",
                        "status": "PROCESSING",
                        "activities": [
                          {
                            "id": "act_1scu3426846NGtX21aR0H698",
                            "action": "INTENT_INITIATED",
                            "comment": "Intent created",
                            "created": "2026-01-21T08:46:34.698724054"
                          }
                        ]
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Not Found": {
                    "summary": "Not Found",
                    "value": {
                      "errors": [
                        {
                          "code": "7017",
                          "error": "NOT_FOUND",
                          "description": "No matching intent found"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Not Found"
          }
        },
        "parameters": [
          {
            "in": "path",
            "name": "intent_id",
            "schema": {
              "type": "string",
              "default": "intent_YYs93326846YKmB21io0s929"
            },
            "required": true,
            "description": "The ID of the intent that needs to be retrieved."
          }
        ]
      }
    }
  },
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "bearer"
      }
    }
  },
  "x-readme": {
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "security": [
    {
      "sec0": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/list-all-intents.md -->

---
updatedAt: 2026-07-12T15:04:08.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List all Intents

This endpoint returns a list of all previously created intents, with the most recent intents appearing first.

<br />

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "intent"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/intent"
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "description": "",
        "operationId": "post_list",
        "responses": {
          "200": {
            "description": "",
            "content": {
              "application/json": {
                "examples": {
                  "OK": {
                    "summary": "OK",
                    "value": {
                      "object": "intent",
                      "live_mode": "false",
                      "api_version": "v2",
                      "feature_version": "v1",
                      "count": 5,
                      "total_count": 1899,
                      "has_more": true,
                      "intents": [
                        {
                          "id": "intent_3bqx34261637LvcF53I0s512",
                          "created": 1767631054512,
                          "updated": 1767631054512,
                          "object": "intent",
                          "live_mode": "false",
                          "api_version": "v2",
                          "feature_version": "v1",
                          "status": "INITIATED",
                          "scope": "CHARGE",
                          "initiator": "POS",
                          "present_payments": true,
                          "customer_initiated": true,
                          "merchant": {
                            "id": "merchant_gfTwK172593lak526EP4b733",
                            "name": "Terminal Testing Account for Ahmad Kandel QA",
                            "legacy_id": "66485316",
                            "terminal": {
                              "id": "terminal_0pTwK35251010m8yW25WJ11741",
                              "terminal_device": {
                                "id": "terminal_device_aXTwK32251010XhTM25Je118197",
                                "serial_number": "SM_9545590584"
                              }
                            },
                            "payment_provider": {
                              "technology": {
                                "id": "technology_EqJf46231515pLzg7GN84113"
                              }
                            }
                          },
                          "authenticate": {
                            "id": "",
                            "required": true
                          },
                          "charge": {
                            "save_card": false,
                            "threeDSecure": true
                          },
                          "destinations": {},
                          "topup": {},
                          "transaction": {
                            "card_holder_login": {
                              "type": "",
                              "timestamp": ""
                            },
                            "reference": "",
                            "payment_agreement": {
                              "id": "",
                              "contract": {
                                "id": ""
                              }
                            }
                          },
                          "order": {
                            "id": "ord_DKqo34261637SG2v5lj0Z240",
                            "amount": 16,
                            "currency": "KWD",
                            "items": {
                              "count": 1,
                              "list": [
                                {
                                  "id": "itm_Dj9W34261637tQny5g80d240",
                                  "quantity": 1,
                                  "pickup": false,
                                  "product": {
                                    "id": "prd_VsXI34261637OlD558303240",
                                    "name": [],
                                    "description": [],
                                    "category": "PHYSICAL_GOODS"
                                  }
                                }
                              ]
                            },
                            "metadata": {
                              "cycle": "1"
                            }
                          },
                          "customer": {
                            "id": "cus_TS03A3320261637Xw680501648",
                            "name": [
                              {
                                "title": "MS",
                                "first": "Hala",
                                "middle": "",
                                "last": "Qutmosh",
                                "lang": "EN"
                              }
                            ],
                            "name_on_card": {
                              "content": "Hala Qutmosh",
                              "editable": true
                            },
                            "contact": {
                              "email": "h.qutmosh@tap.company",
                              "phone": {
                                "country_code": "965",
                                "number": "62221019"
                              }
                            },
                            "address": {
                              "type": "home",
                              "line1": "sdfghjk",
                              "line2": "oiuytr",
                              "line3": "line3",
                              "line4": "line4",
                              "city": "salmyia",
                              "state": "kuwait",
                              "country": "kw",
                              "zip_code": "30003"
                            }
                          },
                          "post": {
                            "url": "https://webhook.site/091f3bed-6a47-4213-8ce4-4c21d8bb97ca"
                          },
                          "track": {
                            "id": "trk_HQBX34261637OEbW55x0V512",
                            "status": "INTENT_INITIATED",
                            "activities": [
                              {
                                "id": "act_VlML34261637AVwI5JQ03512",
                                "action": "INTENT_INITIATED",
                                "comment": "Intent created",
                                "created": "2026-01-05T16:37:34.512260472"
                              }
                            ]
                          }
                        },
                        {
                          "id": "intent_cj2s24261627Kc6T5kq0J885",
                          "created": 1767630444885,
                          "updated": 1767630444885,
                          "object": "intent",
                          "live_mode": "false",
                          "api_version": "v2",
                          "feature_version": "v1",
                          "status": "INITIATED",
                          "idempotent": "d",
                          "scope": "CHARGE",
                          "initiator": "POS",
                          "present_payments": true,
                          "customer_initiated": true,
                          "merchant": {
                            "id": "merchant_gfTwK172593lak526EP4b733",
                            "name": "Terminal Testing Account for Ahmad Kandel QA",
                            "legacy_id": "66485316",
                            "terminal": {
                              "id": "terminal_0pTwK35251010m8yW25WJ11741",
                              "terminal_device": {
                                "id": "terminal_device_aXTwK32251010XhTM25Je118197",
                                "serial_number": "SM_9545590584"
                              }
                            },
                            "payment_provider": {
                              "technology": {
                                "id": "technology_EqJf46231515pLzg7GN84113"
                              }
                            }
                          },
                          "authenticate": {
                            "id": "",
                            "required": true
                          },
                          "charge": {
                            "save_card": false,
                            "threeDSecure": true
                          },
                          "destinations": {},
                          "topup": {},
                          "transaction": {
                            "card_holder_login": {
                              "type": "",
                              "timestamp": ""
                            },
                            "reference": "",
                            "payment_agreement": {
                              "id": "",
                              "contract": {
                                "id": ""
                              }
                            }
                          },
                          "order": {
                            "id": "ord_FUaP24261627xBi95SF05616",
                            "amount": 16,
                            "currency": "KWD",
                            "items": {
                              "count": 1,
                              "list": [
                                {
                                  "id": "itm_h0YG24261627Q4I85Qu0z616",
                                  "quantity": 1,
                                  "pickup": false,
                                  "product": {
                                    "id": "prd_VEd824261627D2gP56K0L616",
                                    "name": [],
                                    "description": [],
                                    "category": "PHYSICAL_GOODS"
                                  }
                                }
                              ]
                            },
                            "metadata": {
                              "cycle": "1"
                            }
                          },
                          "customer": {
                            "id": "cus_TS06A2420261627e8RK0501080",
                            "name": [
                              {
                                "title": "MS",
                                "first": "Hala",
                                "middle": "",
                                "last": "Qutmosh",
                                "lang": "EN"
                              }
                            ],
                            "name_on_card": {
                              "content": "Hala Qutmosh",
                              "editable": true
                            },
                            "contact": {
                              "email": "h.qutmosh@tap.company",
                              "phone": {
                                "country_code": "965",
                                "number": "62221019"
                              }
                            },
                            "address": {
                              "type": "home",
                              "line1": "sdfghjk",
                              "line2": "oiuytr",
                              "line3": "line3",
                              "line4": "line4",
                              "city": "salmyia",
                              "state": "kuwait",
                              "country": "kw",
                              "zip_code": "30003"
                            }
                          },
                          "post": {
                            "url": "https://webhook.site/091f3bed-6a47-4213-8ce4-4c21d8bb97ca"
                          },
                          "track": {
                            "id": "trk_lOb0242616278vQ25620V885",
                            "status": "INTENT_INITIATED",
                            "activities": [
                              {
                                "id": "act_ZWxW24261627KPcl5Hi09885",
                                "action": "INTENT_INITIATED",
                                "comment": "Intent created",
                                "created": "2026-01-05T16:27:24.885828461"
                              }
                            ]
                          }
                        },
                        {
                          "id": "intent_ejsc12261627kpzY5lg0Q713",
                          "created": 1767630432713,
                          "updated": 1767630432713,
                          "object": "intent",
                          "live_mode": "false",
                          "api_version": "v2",
                          "feature_version": "v1",
                          "status": "INITIATED",
                          "scope": "CHARGE",
                          "initiator": "POS",
                          "present_payments": true,
                          "customer_initiated": true,
                          "merchant": {
                            "id": "merchant_gfTwK172593lak526EP4b733",
                            "name": "Terminal Testing Account for Ahmad Kandel QA",
                            "legacy_id": "66485316",
                            "terminal": {
                              "id": "terminal_0pTwK35251010m8yW25WJ11741",
                              "terminal_device": {
                                "id": "terminal_device_aXTwK32251010XhTM25Je118197",
                                "serial_number": "SM_9545590584"
                              }
                            },
                            "payment_provider": {
                              "technology": {
                                "id": "technology_EqJf46231515pLzg7GN84113"
                              }
                            }
                          },
                          "authenticate": {
                            "id": "",
                            "required": true
                          },
                          "charge": {
                            "save_card": false,
                            "threeDSecure": true
                          },
                          "destinations": {},
                          "topup": {},
                          "transaction": {
                            "card_holder_login": {
                              "type": "",
                              "timestamp": ""
                            },
                            "reference": "",
                            "payment_agreement": {
                              "id": "",
                              "contract": {
                                "id": ""
                              }
                            }
                          },
                          "order": {
                            "id": "ord_R7Iz12261627B8RU5xU0W443",
                            "amount": 16,
                            "currency": "KWD",
                            "items": {
                              "count": 1,
                              "list": [
                                {
                                  "id": "itm_mzye122616277klY5YT0D443",
                                  "quantity": 1,
                                  "pickup": false,
                                  "product": {
                                    "id": "prd_0ppu122616271qj55iN07443",
                                    "name": [],
                                    "description": [],
                                    "category": "PHYSICAL_GOODS"
                                  }
                                }
                              ]
                            },
                            "metadata": {
                              "cycle": "1"
                            }
                          },
                          "customer": {
                            "id": "cus_TS04A1120261627y6L80501781",
                            "name": [
                              {
                                "title": "MS",
                                "first": "Hala",
                                "middle": "",
                                "last": "Qutmosh",
                                "lang": "EN"
                              }
                            ],
                            "name_on_card": {
                              "content": "Hala Qutmosh",
                              "editable": true
                            },
                            "contact": {
                              "email": "h.qutmosh@tap.company",
                              "phone": {
                                "country_code": "965",
                                "number": "62221019"
                              }
                            },
                            "address": {
                              "type": "home",
                              "line1": "sdfghjk",
                              "line2": "oiuytr",
                              "line3": "line3",
                              "line4": "line4",
                              "city": "salmyia",
                              "state": "kuwait",
                              "country": "kw",
                              "zip_code": "30003"
                            }
                          },
                          "post": {
                            "url": "https://webhook.site/091f3bed-6a47-4213-8ce4-4c21d8bb97ca"
                          },
                          "track": {
                            "id": "trk_W0SM12261627Gt6b5rD0g713",
                            "status": "INTENT_INITIATED",
                            "activities": [
                              {
                                "id": "act_8GJG12261627PDvc5140P713",
                                "action": "INTENT_INITIATED",
                                "comment": "Intent created",
                                "created": "2026-01-05T16:27:12.713264506"
                              }
                            ]
                          }
                        },
                        {
                          "id": "intent_Ge1y26251354WTvw30bN11E308",
                          "created": 1767102866308,
                          "updated": 1767102872528,
                          "object": "intent",
                          "live_mode": "false",
                          "api_version": "v2",
                          "feature_version": "v1",
                          "status": "INITIATED",
                          "scope": "CHARGE",
                          "initiator": "POS",
                          "present_payments": true,
                          "customer_initiated": true,
                          "merchant": {
                            "id": "merchant_gfTwK172593lak526EP4b733",
                            "name": "Terminal Testing Account for Ahmad Kandel QA",
                            "legacy_id": "66485316",
                            "terminal": {
                              "id": "terminal_QVTwK37251014GgC730XJ11B244",
                              "terminal_device": {
                                "id": "terminal_device_ORTwK34251014okOD30XW11G97",
                                "serial_number": "SM_1144200181"
                              }
                            },
                            "payment_provider": {
                              "technology": {
                                "id": "technology_EqJf46231515pLzg7GN84113"
                              }
                            }
                          },
                          "authenticate": {
                            "id": "",
                            "required": true
                          },
                          "charge": {
                            "save_card": false,
                            "threeDSecure": true
                          },
                          "destinations": {},
                          "topup": {},
                          "transaction": {
                            "card_holder_login": {
                              "type": "",
                              "timestamp": ""
                            },
                            "reference": "",
                            "payment_agreement": {
                              "id": "",
                              "contract": {
                                "id": ""
                              }
                            }
                          },
                          "order": {
                            "id": "ord_B3LV26251354D7Ic30hu11b36",
                            "amount": 9,
                            "currency": "KWD",
                            "items": {
                              "count": 1,
                              "list": [
                                {
                                  "id": "itm_SLzD2625135452lb30Q511M39",
                                  "quantity": 1,
                                  "pickup": false,
                                  "product": {
                                    "id": "prd_XMOq262513540Utq30Xn11939",
                                    "name": [],
                                    "description": [],
                                    "category": "PHYSICAL_GOODS"
                                  }
                                }
                              ]
                            },
                            "metadata": {
                              "cycle": "1"
                            }
                          },
                          "customer": {
                            "id": "cus_TS05A2520251354y6P13012232",
                            "name": [
                              {
                                "title": "MS",
                                "first": "Hala",
                                "middle": "",
                                "last": "Qutmosh",
                                "lang": "EN"
                              }
                            ],
                            "name_on_card": {
                              "content": "Hala Qutmosh",
                              "editable": true
                            },
                            "contact": {
                              "email": "h.qutmosh@tap.company",
                              "phone": {
                                "country_code": "965",
                                "number": "62221019"
                              }
                            },
                            "address": {
                              "type": "home",
                              "line1": "sdfghjk",
                              "line2": "oiuytr",
                              "line3": "line3",
                              "line4": "line4",
                              "city": "salmyia",
                              "state": "kuwait",
                              "country": "kw",
                              "zip_code": "30003"
                            }
                          },
                          "post": {
                            "url": "https://webhook.site/3fd68ae0-b500-47f5-890e-3c9bc2449edd"
                          },
                          "metadata": {
                            "terminal_transaction_id": "terminal_transaction_sZe526251354rj3N30nd11i499"
                          },
                          "track": {
                            "id": "trk_pbCR26251354pZGy30Tq11I308",
                            "status": "INTENT_INITIATED",
                            "activities": [
                              {
                                "id": "act_MpnF26251354QZbY306G115308",
                                "action": "INTENT_INITIATED",
                                "comment": "Intent created",
                                "created": "2025-12-30T13:54:26.308754017"
                              },
                              {
                                "id": "act_N7BJ26251354HAXy30on11x417",
                                "action": "SMARTPOS_TRANSACTION_INITIATED",
                                "comment": "SmartPos transaction initiated.",
                                "created": "2025-12-30T13:54:26.417456"
                              },
                              {
                                "id": "act_8Aqf32251354aN0130yx11V528",
                                "action": "SMARTPOS_TRANSACTION_SUCCESS",
                                "comment": "SmartPos transaction success with id [terminal_transaction_sZe526251354rj3N30nd11i499] and status [INITIATED]",
                                "created": "2025-12-30T13:54:32.528762586"
                              }
                            ]
                          }
                        },
                        {
                          "id": "intent_e7Bu14257595h9r30HY11I273",
                          "created": 1767081554274,
                          "updated": 1767081554274,
                          "object": "intent",
                          "live_mode": "false",
                          "api_version": "v2",
                          "feature_version": "v1",
                          "status": "INITIATED",
                          "idempotent": "chg_TS07A1020250759b3H13012747",
                          "scope": "CHARGE",
                          "initiator": "POS",
                          "present_payments": false,
                          "reference": "terminal_transaction_mIpl025130T4xd14mH7j551",
                          "customer_initiated": true,
                          "merchant": {
                            "id": "68005274"
                          },
                          "authenticate": {
                            "required": true
                          },
                          "charge": {
                            "required": true,
                            "save_card": false,
                            "threeDSecure": true
                          },
                          "destinations": {},
                          "topup": {},
                          "transaction": {
                            "card_holder_login": {
                              "type": "",
                              "timestamp": ""
                            },
                            "reference": "",
                            "payment_agreement": {
                              "id": "",
                              "contract": {
                                "id": ""
                              }
                            }
                          },
                          "order": {
                            "amount": 10,
                            "currency": "KWD"
                          },
                          "customer": {
                            "name": [
                              {
                                "first": "Hala",
                                "lang": "en"
                              }
                            ],
                            "contact": {
                              "email": "h.qutmosh@tap.company"
                            }
                          },
                          "track": {
                            "id": "trk_Syrv1425759IWxf30Px111273",
                            "status": "INTENT_INITIATED",
                            "activities": [
                              {
                                "id": "act_yEDe1425759ZEUB30W511c273",
                                "action": "INTENT_INITIATED",
                                "comment": "Intent created",
                                "created": "2025-12-30T07:59:14.273936786"
                              }
                            ]
                          }
                        }
                      ]
                    }
                  }
                }
              }
            }
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Bad Request": {
                    "summary": "Bad Request",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "INVALID_DATA",
                          "description": "Missing attribute: page"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          }
        },
        "parameters": [],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "page": {
                    "type": "integer",
                    "default": "1",
                    "description": "The page number of results to retrieve. Used for pagination to fetch a specific set of records."
                  },
                  "limit": {
                    "type": "integer",
                    "default": "5",
                    "description": "The maximum number of intents to return in a single call."
                  },
                  "period": {
                    "type": "object",
                    "properties": {
                      "date": {
                        "type": "object",
                        "properties": {
                          "from": {
                            "type": "string",
                            "default": "1639189233469",
                            "description": "From date (intents created date), Measured in Unix Epoch Timestamp (milliseconds)."
                          },
                          "to": {
                            "type": "string",
                            "default": "1739189233469",
                            "description": "To date (intents created date), Measured in Unix Epoch Timestamp (milliseconds)."
                          }
                        },
                        "description": "From and to date range (intents created date), Measured in Unix epoch time (milliseconds)."
                      }
                    },
                    "description": "Retrieve intents during a selected Period."
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "bearer"
      }
    }
  },
  "x-readme": {
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "security": [
    {
      "sec0": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/cancel-an-intent.md -->

---
updatedAt: 2026-07-12T15:04:08.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Cancel an Intent

This endpoint is for cancelling an intent/POS-initiated transaction from the cash register, computer, or any point of sale device.

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "intent"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/intent"
    }
  ],
  "paths": {
    "/{intent_id}/cancel": {
      "put": {
        "description": "",
        "responses": {
          "200": {
            "description": ""
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Bad Request": {
                    "summary": "Bad Request",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "INVALID_DATA",
                          "description": "Intent cannot be cancelled because it is not in the ‘INITIATED’ status."
                        }
                      ]
                    }
                  },
                  "Bad Request ": {
                    "summary": "Bad Request ",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "INVALID_DATA",
                          "description": "Cannot cancel intent having no terminal_transaction_id linked."
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          }
        },
        "parameters": [
          {
            "in": "path",
            "name": "intent_id",
            "schema": {
              "type": "string",
              "default": "intent_YYs93326846YKmB21io0s929"
            },
            "required": true,
            "description": "The ID of the intent which needs to be deleted."
          }
        ],
        "operationId": "put_intent-id-cancel"
      }
    }
  },
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "bearer"
      }
    }
  },
  "x-readme": {
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "security": [
    {
      "sec0": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/refunds.md -->

---
updatedAt: 2025-06-12T00:06:16.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Refund

Allows to control the refunds through API call

Refunds are available for transactions that have been successfully charged and not yet refunded. The refunded amount will be returned to the same card used for the original transaction and may include or exclude the merchant's processing fee, depending on agreements and account configurations.

## Refund Types

* **Full Refund:** A full refund returns the entire transaction amount to the customer and can only be processed once per transaction.
* **Partial Refund:**  A partial refund returns a portion of the transaction amount. Multiple partial refunds can be issued, but the total refunded amount cannot exceed the original transaction total.

<br />

## Refund Response Statuses

When processing a refund, you may encounter several response statuses, depending on the configuration. The available response statuses are:

* **PENDING:** The refund request is being processed. The system verifies the Tap Merchant Wallet available balance (the available balance consists of matured funds ready for settlement) and checks for any cancellation attempts. If approved, the refund is forwarded to the bank, and the status will change to REFUNDED. The bank will credit the customer's account within a specified timeframe.
* **REFUNDED:** The refund has been successfully processed.
* **DECLINED:** The refund was unsuccessful, generally due to various factors such as bank refusal or policy restrictions.
* **FAILED:** The refund was unsuccessful due to an internal system issue within Tap Payments.
* **RESTRICTED:** The refund was unsuccessful because of a limit or restriction imposed, often due to a card issuer's decline.
* Other status include **UNKNOWN**", "**TIMED\_OUT**", "**ACCEPTED**" (Refer [Refund Logic v2](refunds#refund-logic-v2))

In case of unsuccessful refunds, please reach out to the Tap Support Team for assistance.

## Refund Logic V2

In this updated refund process, the following statuses will be returned to indicate the state of a refund request:

* REFUNDED: The refund has been successfully processed.
* ACCEPTED: The refund request has been accepted and is pending processing by Tap Payments team.
* REJECTED: The refund request has been rejected by Tap.

> 📘 Please note: To enable v2 logic, you’ll need to contact the Tap Support Team, as it is currently in beta.

## Process Flow

1. Handling of Accepted Refunds:
   * If the request is ACCEPTED, the Tap Payments team will begin the refund process. During this period, the status will remain ACCEPTED until the refund is completed.
   * The Tap Payments team will manage all interactions with the issuer, payment schemes, and other relevant parties to ensure the refund is processed successfully. Any potential delays or issues will be handled internally by Tap Payments, but the status will remain as ACCEPTED during this process.
2. Completion of Refund:
   * Once the refund is finalized, the status will be updated to REFUNDED, indicating that the funds have been returned to the customer.
   * The completion of the refund will trigger a webhook notification to your server (post.url), ensuring real-time updates on the refund status.

## Sample Request

```json JSON
{
	"charge_id": "chg_TS07A2120231341g9R42703981",
	"amount": 1,
	"currency": "KWD",
	"description": "Test Description",
	"reason": "requested_by_customer",
	"reference": {
		"merchant": "txn_0001"
	},
	"metadata": {
		"udf1": "test1",
		"udf2": "test2"
	},
	"post": {
		"url": "http://your_url.com/post"
	}
}
```

## Sample Response

```json
{
  "id": "re_xxxx",
  "object": "refund",
  "api_version": "V2",
  "live_mode": false,
  "amount": 3,
  "charge_id": "chg_xxxx",
  "created": "1723481040882",
  "date": "1723481042085",
  "currency": "AED",
  "status": "REFUNDED",
  "reference": {
    "id": "xxxx",
    "gateway": "xxxx",
    "payment": "xxxx",
    "acquirer": "xxxx"
  },
  "response": {
    "code": "000",
    "message": "Refunded"
  },
  "post": {
    "status": "PENDING",
    "url": "http://your_website.com/post_url"
  },
  "acquirer": {
    "response": {
      "code": "000",
      "message": "Refunded"
    }
  },
  "gateway": {
    "response": {
      "code": "00",
      "message": "Approved"
    }
  },
  "method": "CREATE",
  "transaction": {
    "timezone": "UTC+03:00",
    "asynchronous": false,
    "amount": 3,
    "currency": "AED",
    "date": {
      "created": 1723481040882,
      "completed": 1723481042085
    }
  },
  "wallet": {
    "debit": false
  },
  "merchant": {
    "id": "xxxx"
  },
  "reverse_destination": false,
  "reason": "The product is out of stock"
}
```

## Sample Response for V2 Logic

```json JSON
{
    "id": "re_xxxx",
    "object": "refund",
    "api_version": "V2",
    "live_mode": true,
    "amount": 3,
    "charge_id": "chg_xxxx",
    "created": "1731320643023",
    "date": "1731320643947",
    "currency": "AED",
    "status": "ACCEPTED",
    "reference": {
        "id": "xxxx",
        "gateway": "mada_xxxx",
        "payment": "activity_xxxx",
        "acquirer": "xxxxxx",
        "merchant": "xxxxxxxxxxxxxxxxxx",
        "idempotent": "xxxxxxxxxxxxxxxxxx"
    },
    "response": {
        "code": "101",
        "message": "Accepted"
    },
    "post": {
        "status": "PENDING",
        "url": "https://example.com/notifications/tap"
    },
    "gateway": {
        "response": {
            "code": "199",
            "message": "Transaction exceeds the allowed time limit"
        }
    },
    "method": "REFUND",
    "product": "",
    "charge": {
        "id": "chg_xxxxxxxxxxxxxxxxxxxxxx",
        "object": "charge",
        "live_mode": true,
        "customer_initiated": true,
        "api_version": "V2",
        "method": "GET",
        "status": "CAPTURED",
        "amount": 3,
        "currency": "AED",
        "threeDSecure": false,
        "card_threeDSecure": false,
        "save_card": false,
        "product": "",
        "description": "generic description",
        "transaction": {
            "authorization_id": "xxxxx",
            "timezone": "UTC+03:00",
            "created": "1727394279301",
            "expiry": {
                "period": 30,
                "type": "MINUTE"
            },
            "asynchronous": false,
            "amount": 3,
            "currency": "AED",
            "date": {
                "created": 1727394279301,
                "completed": 1727394280470,
                "posted": 1727308800000
            }
        },
        "reference": {
            "track": "tck_xxxxxxxxxxxxxxxxxxxxxx",
            "payment": "xxxxxxxxxxxxxxxx",
            "trace_id": "xxxxxxxxxxxxxxxx",
            "order": "generic order id",
            "idempotent": "xxxxxxxxxxxxxxxx",
            "acquirer": "xxxxxxx",
            "gateway": "mada_xxxxxxxxxxxxxxx"
        },
        "response": {
            "code": "000",
            "message": "Captured"
        },
        "gateway": {
            "response": {
                "code": "000",
                "message": "Approved"
            }
        },
        "card": {
            "object": "card",
            "first_six": "xxxxxx",
            "first_eight": "xxxxxxxx",
            "scheme": "MADA",
            "brand": "VISA",
            "last_four": "xxxx",
            "name": "John Doe",
            "expiry": {
                "month": "MM",
                "year": "YY"
            }
        },
        "receipt": {
            "id": "xxxxxxxxxxxxxxxxxx",
            "email": true,
            "sms": true
        },
        "customer": {
            "id": "cus_xxxxxxxxxxxxxxxxxxxxxx",
            "first_name": "John",
            "last_name": "Doe",
            "email": "generic@example.com",
            "phone": {
                "country_code": "+xxx",
                "number": "xxxxxxxx"
            }
        },
        "merchant": {
            "country": "AE",
            "currency": "AED",
            "id": "xxxxxxxx"
        },
        "source": {
            "object": "source",
            "type": "CARD_NOT_PRESENT",
            "payment_type": "DEBIT",
            "channel": "INTERNET",
            "id": "tok_xxxxxxxxxxxxxxxxxxxxxx",
            "on_file": false,
            "payment_method": "APPLE_PAY"
        },
        "redirect": {
            "status": "SUCCESS",
            "url": "https://example.com/complete"
        },
        "post": {
            "attempt": 1,
            "status": "SUCCESS",
            "url": "https://example.com/notifications/tap"
        },
        "activities": [
            {
                "id": "activity_xxxxxxxxxxxxxxxxxxxxxx",
                "object": "activity",
                "created": 1727394279301,
                "status": "INITIATED",
                "currency": "AED",
                "amount": 3,
                "remarks": "charge - created",
                "txn_id": "chg_xxxxxxxxxxxxxxxxxxxxxx"
            },
            {
                "id": "activity_xxxxxxxxxxxxxxxxxxxxxx",
                "object": "activity",
                "created": 1727394280440,
                "status": "CAPTURED",
                "currency": "AED",
                "amount": 3,
                "remarks": "charge - captured",
                "txn_id": "chg_xxxxxxxxxxxxxxxxxxxxxx"
            }
        ],
        "auto_reversed": false
    },
    "transaction": {
        "authorization_id": "",
        "timezone": "UTC+03:00",
        "asynchronous": false,
        "amount": 3,
        "currency": "AED",
        "date": {
            "created": 1731320643023,
            "completed": 1731320643947
        }
    },
    "wallet": {
        "debit": false,
        "auto_debit": true
    },
    "merchant": {
        "country": "AE",
        "currency": "AED",
        "id": "xxxxxxxx"
    },
    "reverse_destination": false,
    "reason": "generic reason"
}
```


---
<!-- https://developers.tap.company/reference/create-a-refund.md -->

---
updatedAt: 2025-06-12T00:06:16.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Refund

Creating a refund request

Payment reference will be controlled with "charge\_id: "chg\_xxxxxxxxxxxxx".

API allows to control the amount. Either a full or Partial.

A justified reason should be added in the API call to avoid any future confusion about the refund.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "refunds.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/refunds"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Refund",
        "description": "Creating a refund request",
        "operationId": "create-a-refund",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "charge_id",
                  "amount",
                  "currency",
                  "reason"
                ],
                "properties": {
                  "charge_id": {
                    "type": "string",
                    "description": "Original Charge ID, provided in the Charge API request",
                    "default": "chg_TS02A1720241236y4M42101629"
                  },
                  "amount": {
                    "type": "integer",
                    "description": "Refund amount (For currencies BHD, KWD, and OMR, amount should be specified with up to 3 decimal places. For others, amount should be specified with up to 2 decimal places)",
                    "default": 10,
                    "format": "int32"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Currency code, Three digit ISO code (KWD, USD,..)",
                    "default": "KWD"
                  },
                  "reason": {
                    "type": "string",
                    "description": "Reason for refund (possible values are duplicate, fraudulent, and requested_by_customer)",
                    "default": "The product is out of stock"
                  },
                  "destinations": {
                    "type": "object",
                    "description": "If you are marketplace and you want to send refund request by adding the destinations object",
                    "properties": {
                      "destination": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "id": {
                              "type": "string",
                              "default": "480593"
                            },
                            "amount": {
                              "type": "string",
                              "default": "2"
                            },
                            "currency": {
                              "type": "string",
                              "default": "KWD"
                            }
                          },
                          "type": "object"
                        }
                      }
                    }
                  },
                  "post": {
                    "type": "object",
                    "description": "The Webhook URL. After refund is completed, Tap will POST the response payload as a raw data to this URL.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "default": "http://your_website.com/post_url"
                      }
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "The set of key-value pairs that you can attach to an object. This can be useful for storing additional information about the object in a structured format.",
                    "properties": {
                      "key": {
                        "type": "string",
                        "description": "Any key that will help you to identify the value, and the value is the data related to this process and you want to refer to it.",
                        "default": "value"
                      },
                      "": {
                        "type": "string"
                      }
                    }
                  },
                  "reference": {
                    "type": "object",
                    "description": "The reference numbers related to the charge.",
                    "properties": {
                      "merchant": {
                        "type": "string",
                        "description": "The merchant reference associated with this refund.",
                        "default": "1234"
                      },
                      "idempotent": {
                        "type": "string",
                        "description": "The idempotent string to restrict duplicate payments. If the same idempotent string is passed, a new refund will not be initiated, whereas the response of the first refund will be returned."
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"id\": \"re_xxxx\",\n    \"object\": \"refund\",\n    \"api_version\": \"V2\",\n    \"live_mode\": false,\n    \"amount\": 3.0,\n    \"charge_id\": \"chg_xxxx\",\n    \"created\": \"1723481040882\",\n    \"date\": \"1723481042085\",\n    \"currency\": \"AED\",\n    \"status\": \"REFUNDED\",\n    \"reference\": {\n        \"id\": \"xxxx\",\n        \"gateway\": \"xxxx\",\n        \"payment\": \"xxxx\",\n        \"acquirer\": \"xxxx\"\n    },\n    \"response\": {\n        \"code\": \"000\",\n        \"message\": \"Refunded\"\n    },\n    \"post\": {\n        \"status\": \"PENDING\",\n        \"url\": \"http://your_website.com/post_url\"\n    },\n    \"acquirer\": {\n        \"response\": {\n            \"code\": \"000\",\n            \"message\": \"Refunded\"\n        }\n    },\n    \"gateway\": {\n        \"response\": {\n            \"code\": \"00\",\n            \"message\": \"Approved\"\n        }\n    },\n    \"method\": \"CREATE\",\n    \"transaction\": {\n        \"timezone\": \"UTC+03:00\",\n        \"asynchronous\": false,\n        \"amount\": 3.00,\n        \"currency\": \"AED\",\n        \"date\": {\n            \"created\": 1723481040882,\n            \"completed\": 1723481042085\n        }\n    },\n    \"wallet\": {\n        \"debit\": false\n    },\n    \"merchant\": {\n        \"id\": \"xxxx\"\n    },\n    \"reverse_destination\": false,\n    \"reason\": \"The product is out of stock\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "re_xxxx"
                    },
                    "object": {
                      "type": "string",
                      "example": "refund"
                    },
                    "api_version": {
                      "type": "string",
                      "example": "V2"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "amount": {
                      "type": "integer",
                      "example": 3,
                      "default": 0
                    },
                    "charge_id": {
                      "type": "string",
                      "example": "chg_xxxx"
                    },
                    "created": {
                      "type": "string",
                      "example": "1723481040882"
                    },
                    "date": {
                      "type": "string",
                      "example": "1723481042085"
                    },
                    "currency": {
                      "type": "string",
                      "example": "AED"
                    },
                    "status": {
                      "type": "string",
                      "example": "REFUNDED"
                    },
                    "reference": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "xxxx"
                        },
                        "gateway": {
                          "type": "string",
                          "example": "xxxx"
                        },
                        "payment": {
                          "type": "string",
                          "example": "xxxx"
                        },
                        "acquirer": {
                          "type": "string",
                          "example": "xxxx"
                        }
                      }
                    },
                    "response": {
                      "type": "object",
                      "properties": {
                        "code": {
                          "type": "string",
                          "example": "000"
                        },
                        "message": {
                          "type": "string",
                          "example": "Refunded"
                        }
                      }
                    },
                    "post": {
                      "type": "object",
                      "properties": {
                        "status": {
                          "type": "string",
                          "example": "PENDING"
                        },
                        "url": {
                          "type": "string",
                          "example": "http://your_website.com/post_url"
                        }
                      }
                    },
                    "acquirer": {
                      "type": "object",
                      "properties": {
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "000"
                            },
                            "message": {
                              "type": "string",
                              "example": "Refunded"
                            }
                          }
                        }
                      }
                    },
                    "gateway": {
                      "type": "object",
                      "properties": {
                        "response": {
                          "type": "object",
                          "properties": {
                            "code": {
                              "type": "string",
                              "example": "00"
                            },
                            "message": {
                              "type": "string",
                              "example": "Approved"
                            }
                          }
                        }
                      }
                    },
                    "method": {
                      "type": "string",
                      "example": "CREATE"
                    },
                    "transaction": {
                      "type": "object",
                      "properties": {
                        "timezone": {
                          "type": "string",
                          "example": "UTC+03:00"
                        },
                        "asynchronous": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amount": {
                          "type": "integer",
                          "example": 3,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "AED"
                        },
                        "date": {
                          "type": "object",
                          "properties": {
                            "created": {
                              "type": "integer",
                              "example": 1723481040882,
                              "default": 0
                            },
                            "completed": {
                              "type": "integer",
                              "example": 1723481042085,
                              "default": 0
                            }
                          }
                        }
                      }
                    },
                    "wallet": {
                      "type": "object",
                      "properties": {
                        "debit": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        }
                      }
                    },
                    "merchant": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "xxxx"
                        }
                      }
                    },
                    "reverse_destination": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "reason": {
                      "type": "string",
                      "example": "The product is out of stock"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/download-refunds.md -->

---
updatedAt: 2025-06-12T00:06:18.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Download Refunds

This endpoint allows you to retrieve a list of refunds with detailed information for each refund. The response returned can be saved in a CSV file. Each row represents a refund with its respective details, and the first row contains the headers describing each field.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "refunds.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/refunds"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/download": {
      "post": {
        "summary": "Download Refunds",
        "description": "This endpoint allows you to retrieve a list of refunds with detailed information for each refund. The response returned can be saved in a CSV file. Each row represents a refund with its respective details, and the first row contains the headers describing each field.",
        "operationId": "download-refunds",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "period": {
                    "type": "object",
                    "description": "Retrieve charges for a selected period",
                    "properties": {
                      "date": {
                        "type": "object",
                        "description": "Retrieve Refunds during a selected date.",
                        "properties": {
                          "from": {
                            "type": "integer",
                            "description": "From date (Refunds created date), Measured in seconds since the Unix epoch",
                            "format": "int32"
                          },
                          "to": {
                            "type": "integer",
                            "description": "To date (Refunds created date), Measured in seconds since the Unix epoch",
                            "format": "int32"
                          }
                        }
                      }
                    }
                  },
                  "merchants": {
                    "type": "array",
                    "description": "List of merchant IDs for which the charges are being queried",
                    "default": [
                      "599242"
                    ],
                    "items": {
                      "type": "string"
                    }
                  },
                  "payouts": {
                    "type": "object",
                    "description": "Retrieve charges based on payouts",
                    "properties": {}
                  },
                  "status": {
                    "type": "string",
                    "description": "Retrieve the selected list of charges info by charge status. Values can be: INITIATED, IN_PROGRESS, ABANDONED, CANCELLED, FAILED, DECLINED, RESTRICTED, CAPTURED, VOID, TIMEDOUT or UNKNOWN"
                  },
                  "sources": {
                    "type": "array",
                    "description": "Array of sources (you can specify the list of Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "payment_methods": {
                    "type": "array",
                    "description": "Array of payment methods (you can specify the list of payment method Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "customers": {
                    "type": "array",
                    "description": "Array of customers (you can specify the list of Customer ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "charges": {
                    "type": "array",
                    "description": "Array of charges (you can specify the list of Source ID's to retrieve).",
                    "items": {
                      "type": "string"
                    }
                  },
                  "starting_after": {
                    "type": "string",
                    "description": "A cursor for use in pagination. The starting_after parameter takes a charge ID that determines your position in the list. For example, if your list request returns 50 charges that end with cus_foo, you can use starting_after=cus_foo in your next call to retrieve the next page of the list."
                  },
                  "charge_created": {
                    "type": "string",
                    "description": "Created date (charge created date), Measured in Unix Epoch Timestamp (milliseconds)."
                  },
                  "mobile": {
                    "type": "string",
                    "description": "Filter the results based on customer mobile number"
                  },
                  "email": {
                    "type": "string",
                    "description": "filter the results based on customer email"
                  },
                  "limit": {
                    "type": "string",
                    "description": "The maximum number of charges to return in a single call. Default: 25; Maximum: 50."
                  },
                  "order": {
                    "type": "string",
                    "description": "Sort the results Ascending or Descending by date"
                  },
                  "order_by": {
                    "type": "string",
                    "description": "Defaults to date"
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Filter the results based on meta data values",
                    "properties": {
                      "key": {
                        "type": "string",
                        "description": "Any key that will help you to identify the value, and the value is the data related to this process and you want to refer to it.",
                        "default": "value"
                      },
                      "": {
                        "type": "string"
                      }
                    }
                  },
                  "currency": {
                    "type": "string",
                    "description": "Filter the charges based on charge currency"
                  },
                  "reference": {
                    "type": "object",
                    "properties": {
                      "merchant": {
                        "type": "string",
                        "description": "The merchant reference associated with this refund.",
                        "default": "1234"
                      },
                      "idempotent": {
                        "type": "string",
                        "description": "The idempotent string to restrict duplicate payments. If the same idempotent string is passed, a new refund will not be initiated, whereas the response of the first refund will be returned."
                      }
                    }
                  },
                  "dispute": {
                    "type": "boolean",
                    "description": "To filter the disputes in the refunds, `false` will return the refunds without the disputes, and `true` will return the disputes only",
                    "default": false
                  },
                  "additional_fields": {
                    "type": "array",
                    "description": "To return additional columns in the refunds report",
                    "default": [
                      "dispute"
                    ],
                    "items": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "text/plain": {
                "examples": {
                  "Result": {
                    "value": "{}payout_id,settlement_id,charge_id,currency,amount,status,authorization_id,status_code,status_message,gateway_code,gateway_message,issuer_code,issuer_message,charge_date,capture_date,post_date,settlement_date,payout_date,track_id,reference_gateway,reference_acquirer,reference_transaction,reference_order,receipt,customer_id,customer_name,customer_phone_code,customer_phone,customer_email,first_eight,last_four,issuer_country,payment_method,payment_scheme,payment_type,merchant_id,product,post_currency,post_amount,fee,fee_vat,net_amount,metadata_1,metadata_2,metadata_3,metadata_4,metadata_5\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:43 AM,28/07/2024 12:44 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 10:33 AM,28/07/2024 10:35 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,MASTERCARD,MASTERCARD,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:50 AM,28/07/2024 11:52 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:58 AM,28/07/2024 11:59 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,VISA,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:02 PM,28/07/2024 12:03 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:12 PM,28/07/2024 12:13 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:16 PM,28/07/2024 12:16 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 01:38 PM,28/07/2024 01:38 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:50 PM,28/07/2024 02:50 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:57 PM,28/07/2024 02:57 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 03:00 PM,28/07/2024 03:00 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:25 PM,28/07/2024 06:26 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,950.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:28 PM,28/07/2024 06:28 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,950.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:39 PM,28/07/2024 07:39 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:41 PM,28/07/2024 07:42 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,"
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-a-token.md -->

---
updatedAt: 2025-06-12T00:06:21.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Token (Card)

This endpoint creates a single-use token that securely contains the details of a credit card.

This token can serve as a stand-in for a source in the Charges, Authorize, or Card API but it's important to note that these tokens can only be used once within a few minutes of creation.  Please be aware that a PCI compliance certificate is required to use this endpoint. For more information, please contact our team. However, you can also create tokens using our Card Web SDK without needing to meet PCI compliance requirements.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "tokens.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/tokens"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Token (Card)",
        "description": "This endpoint creates a single-use token that securely contains the details of a credit card.",
        "operationId": "create-a-token",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "card": {
                    "type": "object",
                    "description": "Card object. Ensure that your business account has the access to use this API.",
                    "properties": {
                      "number": {
                        "type": "integer",
                        "description": "Credit card number",
                        "default": 4508750015741019,
                        "format": "int32"
                      },
                      "exp_month": {
                        "type": "integer",
                        "description": "Two -digit number, representing month",
                        "default": 1,
                        "format": "int32"
                      },
                      "exp_year": {
                        "type": "integer",
                        "description": "Last two digits of the expiration year",
                        "default": 2039,
                        "format": "int32"
                      },
                      "cvc": {
                        "type": "integer",
                        "description": "Card verification code",
                        "default": 100,
                        "format": "int32"
                      },
                      "name": {
                        "type": "string",
                        "description": "Card holder Name",
                        "default": "test user"
                      },
                      "address": {
                        "type": "object",
                        "description": "Address",
                        "properties": {
                          "country": {
                            "type": "string",
                            "description": "County",
                            "default": "Kuwait"
                          },
                          "line1": {
                            "type": "string",
                            "description": "Address Line 1",
                            "default": "Salmiya, 21"
                          },
                          "city": {
                            "type": "string",
                            "description": "City",
                            "default": "Kuwait city"
                          },
                          "street": {
                            "type": "string",
                            "description": "Street",
                            "default": "Salim"
                          },
                          "avenue": {
                            "type": "string",
                            "description": "Avenue",
                            "default": "Gulf"
                          }
                        }
                      }
                    }
                  },
                  "client_ip": {
                    "type": "string",
                    "description": "The IP Address of the client.",
                    "default": "192.168.1.20"
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "card": {
                      "number": 4508750015741019,
                      "exp_month": 1,
                      "exp_year": 2039,
                      "cvc": 100,
                      "name": "test user",
                      "address": {
                        "country": "Kuwait",
                        "line1": "Salmiya, 21",
                        "city": "Kuwait city",
                        "street": "Salim",
                        "avenue": "Gulf"
                      }
                    },
                    "client_ip": "192.168.1.20"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"id\": \"tok_SpTV5823926VPgE27bU3O801\",\n  \"created\": 1682587618801,\n  \"object\": \"token\",\n  \"live_mode\": false,\n  \"type\": \"CARD\",\n  \"used\": false,\n  \"card\": {\n    \"id\": \"card_u35O5823926okiJ27sk3D805\",\n    \"object\": \"card\",\n    \"address\": {\n      \"country\": \"Kuwait\",\n      \"city\": \"Kuwait city\",\n      \"avenue\": \"Gulf\",\n      \"street\": \"Salim\",\n      \"line1\": \"Salmiya, 21\"\n    },\n    \"funding\": \"DEBIT\",\n    \"fingerprint\": \"E1I78d8PV0UHivCrvV8dTkI%2FQJRHPow4XAU4FfmZxCQ%3D\",\n    \"brand\": \"VISA\",\n    \"scheme\": \"VISA\",\n    \"name\": \"test user\",\n    \"issuer\": {\n      \"bank\": \"THE CO-OPERATIVE BANK PLC\",\n      \"country\": \"GB\",\n      \"id\": \"bnk_TS06A1120231227Kx242704090\"\n    },\n    \"exp_month\": 1,\n    \"exp_year\": 39,\n    \"last_four\": \"1019\",\n    \"first_six\": \"450875\"\n  }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "tok_SpTV5823926VPgE27bU3O801"
                    },
                    "created": {
                      "type": "integer",
                      "example": 1682587618801,
                      "default": 0
                    },
                    "object": {
                      "type": "string",
                      "example": "token"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "type": {
                      "type": "string",
                      "example": "CARD"
                    },
                    "used": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "card": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "card_u35O5823926okiJ27sk3D805"
                        },
                        "object": {
                          "type": "string",
                          "example": "card"
                        },
                        "address": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string",
                              "example": "Kuwait"
                            },
                            "city": {
                              "type": "string",
                              "example": "Kuwait city"
                            },
                            "avenue": {
                              "type": "string",
                              "example": "Gulf"
                            },
                            "street": {
                              "type": "string",
                              "example": "Salim"
                            },
                            "line1": {
                              "type": "string",
                              "example": "Salmiya, 21"
                            }
                          }
                        },
                        "funding": {
                          "type": "string",
                          "example": "DEBIT"
                        },
                        "fingerprint": {
                          "type": "string",
                          "example": "E1I78d8PV0UHivCrvV8dTkI%2FQJRHPow4XAU4FfmZxCQ%3D"
                        },
                        "brand": {
                          "type": "string",
                          "example": "VISA"
                        },
                        "scheme": {
                          "type": "string",
                          "example": "VISA"
                        },
                        "name": {
                          "type": "string",
                          "example": "test user"
                        },
                        "issuer": {
                          "type": "object",
                          "properties": {
                            "bank": {
                              "type": "string",
                              "example": "THE CO-OPERATIVE BANK PLC"
                            },
                            "country": {
                              "type": "string",
                              "example": "GB"
                            },
                            "id": {
                              "type": "string",
                              "example": "bnk_TS06A1120231227Kx242704090"
                            }
                          }
                        },
                        "exp_month": {
                          "type": "integer",
                          "example": 1,
                          "default": 0
                        },
                        "exp_year": {
                          "type": "integer",
                          "example": 39,
                          "default": 0
                        },
                        "last_four": {
                          "type": "string",
                          "example": "1019"
                        },
                        "first_six": {
                          "type": "string",
                          "example": "450875"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "1140"
                          },
                          "error": {
                            "type": "string",
                            "example": "REQUIRED_INPUTS_INVALID"
                          },
                          "description": {
                            "type": "string",
                            "example": "Card validation failed - Invalid credit card number."
                          }
                        }
                      }
                    }
                  }
                },
                "examples": {
                  "Invalid Expiration Date": {
                    "summary": "Invalid Expiration Date",
                    "value": {
                      "errors": [
                        {
                          "code": "4101",
                          "error": "REQUIRED_INPUTS_ARE_INVALID",
                          "description": "Card validation failed - Card has expired, please check"
                        }
                      ]
                    }
                  },
                  "Invalid Card Number": {
                    "summary": "Invalid Card Number",
                    "value": {
                      "errors": [
                        {
                          "code": "1140",
                          "error": "REQUIRED_INPUTS_INVALID",
                          "description": "Card validation failed - Invalid credit card number."
                        }
                      ]
                    }
                  },
                  "Empty Expiry Month": {
                    "summary": "Empty Expiry Month",
                    "value": {
                      "errors": [
                        {
                          "code": "1141",
                          "error": "REQUIRED_INPUTS_ARE_INVALID",
                          "description": "Card validation failed - exp_month can't be blank"
                        }
                      ]
                    }
                  },
                  "Empty Expiry Year": {
                    "summary": "Empty Expiry Year",
                    "value": {
                      "errors": [
                        {
                          "code": "1141",
                          "error": "REQUIRED_INPUTS_ARE_INVALID",
                          "description": "Card validation failed - exp_year can't be blank"
                        }
                      ]
                    }
                  },
                  "Bad Request - General Error": {
                    "summary": "Bad Request - General Error",
                    "value": {
                      "errors": [
                        {
                          "code": "9999",
                          "error": "INTERNAL_SERVER_ERROR",
                          "description": "Internal server error"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          },
          "401": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "2107"
                          },
                          "description": {
                            "type": "string",
                            "example": "Authorization Required"
                          }
                        }
                      }
                    }
                  }
                },
                "examples": {
                  "Unauthorized": {
                    "summary": "Unauthorized",
                    "value": {
                      "errors": [
                        {
                          "code": "2107",
                          "description": "Authorization Required"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Unauthorized"
          },
          "404": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Invalid Key": {
                    "summary": "Invalid Key",
                    "value": {
                      "errors": [
                        {
                          "code": "2104",
                          "description": "Invalid API Key"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Not Found"
          },
          "500": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "9999"
                          },
                          "error": {
                            "type": "string",
                            "example": "INTERNAL_SERVER_ERROR"
                          },
                          "description": {
                            "type": "string",
                            "example": "Internal server error"
                          }
                        }
                      }
                    }
                  }
                }
              }
            },
            "description": "Internal Server Error"
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-a-token-encrypted-card.md -->

---
updatedAt: 2025-06-12T00:06:23.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Token (Encrypted Card)

This endpoint creates a token to securely store sensitive card information.

Tap's Encrypted Card Token endpoint provides a secure and simple way to store sensitive credit card information. The RSA algorithm is utilized for encryption and decryption, which is an asymmetric cryptographic algorithm.

To protect the customer's card information, it's encrypted using a public key and decrypted using a secret key. Please note that these tokens can only be used once, and they can be utilized in place of a source in the Charges, Authorize, or Card API.

Apple Pay can also use this endpoint by encrypting the "decrypted Apple payment data" to generate the token.

A test encryption key is available in the Test API Keys section for experimentation. However, please be aware that a PCI compliance certificate is required to access this endpoint. For more information, please contact our team. Alternatively, you can also create tokens using our JS Elements without the need to meet PCI compliance requirements.

This is the format to encrypt the card data

```text
{"number": “5123450000000008”, "exp_month": “01”, "exp_year": “2039”, "cvc": “100”, "name": "test user"}
```

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "tokens-encrypted-card.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/tokens"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Token (Encrypted Card)",
        "description": "This endpoint creates a token to securely store sensitive card information.",
        "operationId": "create-a-token-encrypted-card",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "card": {
                    "type": "object",
                    "description": "Card object",
                    "properties": {
                      "crypted_data": {
                        "type": "string",
                        "description": "Encrypted card data",
                        "default": "Fl4rLIDSjSgfoePTSIj+gZmCWjnbLZur+5165ukpgGBa+e5XD7QcuLmTWycQI8DebZRsaFOZsXGzWkzoqQrVucJ6UE0ZeP7x6gWnBrUSx5GHdq434jzt+f2kGNmBcvzcUP0TTCWtolV608X2baS/ROQhoqqbbnQZ4q+iLNcuB2QmZmP20HSDUnIivPkkHVoJETCWvCV8D72rUHa6Zfhwzq314hcTcxpJHTqnCgH9JHmQ+CxPIPPE0hpgnQSAb4gc30KGhx4iCzK24gUWZD4hOHHRd4eeHZoAHi/aAw9tQrr+vwQywGFVBPlB17fRTrNeJn2f/956jCD3c3xUOvPWLQ=="
                      },
                      "address_city": {
                        "type": "string",
                        "description": "City",
                        "default": "City"
                      },
                      "address_country": {
                        "type": "string",
                        "description": "Country",
                        "default": "Country"
                      },
                      "address_line1": {
                        "type": "string",
                        "description": "Address line 1",
                        "default": "Address line 1"
                      },
                      "address_line2": {
                        "type": "string",
                        "description": "Address line 2",
                        "default": "Address line 2"
                      },
                      "address_state": {
                        "type": "string",
                        "description": "State",
                        "default": "State"
                      },
                      "address_zip": {
                        "type": "string",
                        "description": "000",
                        "default": "000"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"id\": \"tok_xO6Z1525922tkF118QZ3f401\",\n  \"status\": \"ACTIVE\",\n  \"created\": 1744968135401,\n  \"object\": \"token\",\n  \"live_mode\": false,\n  \"type\": \"CARD\",\n  \"purpose\": \"CHARGE\",\n  \"used\": false,\n  \"card\": {\n    \"id\": \"card_KL8X1525922EOYp18DM3u576\",\n    \"object\": \"card\",\n    \"on_file\": false,\n    \"address\": {\n      \"country\": \"Country\",\n      \"state\": \"State\",\n      \"city\": \"City\",\n      \"zip_code\": \"000\",\n      \"line1\": \"Address line 1\",\n      \"line2\": \"Address line 2\",\n      \"primary\": false\n    },\n    \"funding\": \"DEBIT\",\n    \"fingerprint\": \"8874762d7d36ba89c258ad76316a5e05fc6c1f7be6905f85d2c705376a8c2b94\",\n    \"brand\": \"MASTERCARD\",\n    \"scheme\": \"MASTERCARD\",\n    \"category\": \"Visa Proprietary ATM\",\n    \"exp_month\": 1,\n    \"exp_year\": 39,\n    \"last_four\": \"0008\",\n    \"first_six\": \"512345\",\n    \"first_eight\": \"51234500\",\n    \"name\": \"test user\",\n    \"issuer\": {\n      \"country\": \"US\",\n      \"id\": \"bin_f33f4f7155bc4461b872350e8c797587\"\n    }\n  },\n  \"payment\": {\n    \"id\": \"card_KL8X1525922EOYp18DM3u576\",\n    \"on_file\": false,\n    \"card_data\": {\n      \"exp_month\": 1,\n      \"exp_year\": 39,\n      \"last_four\": \"0008\",\n      \"first_six\": \"512345\",\n      \"first_eight\": \"51234500\",\n      \"address\": {\n        \"country\": \"Country\",\n        \"state\": \"State\",\n        \"city\": \"City\",\n        \"zip_code\": \"000\",\n        \"line1\": \"Address line 1\",\n        \"line2\": \"Address line 2\",\n        \"primary\": false\n      }\n    },\n    \"fingerprint\": \"8874762d7d36ba89c258ad76316a5e05fc6c1f7be6905f85d2c705376a8c2b94\",\n    \"scheme\": \"MASTERCARD\",\n    \"category\": \"Visa Proprietary ATM\",\n    \"issuer\": {\n      \"country\": \"US\",\n      \"id\": \"bin_f33f4f7155bc4461b872350e8c797587\"\n    }\n  },\n  \"merchant\": {\n    \"id\": \"599424\"\n  }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "tok_xO6Z1525922tkF118QZ3f401"
                    },
                    "status": {
                      "type": "string",
                      "example": "ACTIVE"
                    },
                    "created": {
                      "type": "integer",
                      "example": 1744968135401,
                      "default": 0
                    },
                    "object": {
                      "type": "string",
                      "example": "token"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "type": {
                      "type": "string",
                      "example": "CARD"
                    },
                    "purpose": {
                      "type": "string",
                      "example": "CHARGE"
                    },
                    "used": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "card": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "card_KL8X1525922EOYp18DM3u576"
                        },
                        "object": {
                          "type": "string",
                          "example": "card"
                        },
                        "on_file": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "address": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string",
                              "example": "Country"
                            },
                            "state": {
                              "type": "string",
                              "example": "State"
                            },
                            "city": {
                              "type": "string",
                              "example": "City"
                            },
                            "zip_code": {
                              "type": "string",
                              "example": "000"
                            },
                            "line1": {
                              "type": "string",
                              "example": "Address line 1"
                            },
                            "line2": {
                              "type": "string",
                              "example": "Address line 2"
                            },
                            "primary": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            }
                          }
                        },
                        "funding": {
                          "type": "string",
                          "example": "DEBIT"
                        },
                        "fingerprint": {
                          "type": "string",
                          "example": "8874762d7d36ba89c258ad76316a5e05fc6c1f7be6905f85d2c705376a8c2b94"
                        },
                        "brand": {
                          "type": "string",
                          "example": "MASTERCARD"
                        },
                        "scheme": {
                          "type": "string",
                          "example": "MASTERCARD"
                        },
                        "category": {
                          "type": "string",
                          "example": "Visa Proprietary ATM"
                        },
                        "exp_month": {
                          "type": "integer",
                          "example": 1,
                          "default": 0
                        },
                        "exp_year": {
                          "type": "integer",
                          "example": 39,
                          "default": 0
                        },
                        "last_four": {
                          "type": "string",
                          "example": "0008"
                        },
                        "first_six": {
                          "type": "string",
                          "example": "512345"
                        },
                        "first_eight": {
                          "type": "string",
                          "example": "51234500"
                        },
                        "name": {
                          "type": "string",
                          "example": "test user"
                        },
                        "issuer": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string",
                              "example": "US"
                            },
                            "id": {
                              "type": "string",
                              "example": "bin_f33f4f7155bc4461b872350e8c797587"
                            }
                          }
                        }
                      }
                    },
                    "payment": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "card_KL8X1525922EOYp18DM3u576"
                        },
                        "on_file": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "card_data": {
                          "type": "object",
                          "properties": {
                            "exp_month": {
                              "type": "integer",
                              "example": 1,
                              "default": 0
                            },
                            "exp_year": {
                              "type": "integer",
                              "example": 39,
                              "default": 0
                            },
                            "last_four": {
                              "type": "string",
                              "example": "0008"
                            },
                            "first_six": {
                              "type": "string",
                              "example": "512345"
                            },
                            "first_eight": {
                              "type": "string",
                              "example": "51234500"
                            },
                            "address": {
                              "type": "object",
                              "properties": {
                                "country": {
                                  "type": "string",
                                  "example": "Country"
                                },
                                "state": {
                                  "type": "string",
                                  "example": "State"
                                },
                                "city": {
                                  "type": "string",
                                  "example": "City"
                                },
                                "zip_code": {
                                  "type": "string",
                                  "example": "000"
                                },
                                "line1": {
                                  "type": "string",
                                  "example": "Address line 1"
                                },
                                "line2": {
                                  "type": "string",
                                  "example": "Address line 2"
                                },
                                "primary": {
                                  "type": "boolean",
                                  "example": false,
                                  "default": true
                                }
                              }
                            }
                          }
                        },
                        "fingerprint": {
                          "type": "string",
                          "example": "8874762d7d36ba89c258ad76316a5e05fc6c1f7be6905f85d2c705376a8c2b94"
                        },
                        "scheme": {
                          "type": "string",
                          "example": "MASTERCARD"
                        },
                        "category": {
                          "type": "string",
                          "example": "Visa Proprietary ATM"
                        },
                        "issuer": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string",
                              "example": "US"
                            },
                            "id": {
                              "type": "string",
                              "example": "bin_f33f4f7155bc4461b872350e8c797587"
                            }
                          }
                        }
                      }
                    },
                    "merchant": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "599424"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"errors\": [\n    {\n      \"code\": \"1103\",\n      \"error\": \"Required_inputs_invalid\",\n      \"description\": \"Failed to decrypt RSA encryption, please check your encryption\"\n    }\n  ]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "1103"
                          },
                          "error": {
                            "type": "string",
                            "example": "Required_inputs_invalid"
                          },
                          "description": {
                            "type": "string",
                            "example": "Failed to decrypt RSA encryption, please check your encryption"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-a-token-from-saved-card.md -->

---
updatedAt: 2025-06-12T00:06:24.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Token (Saved Card)

This endpoint creates a token using a saved card id, but this requires a Card ID and Customer ID.

It's important to be aware that these tokens can only be used once, and they can be used in place of a source in the Charges or Authorize API.

To use a saved card in a charge or authorize request API, you must first create a token and then pass the Token ID in the source object.

It's crucial to remember that a Saved Card ID will not be accepted as valid input in a charge or authorization request.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "tokens-saved-card.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/tokens"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Token (Saved Card)",
        "description": "This endpoint creates a token using a saved card id, but this requires a Card ID and Customer ID.",
        "operationId": "create-a-token-from-saved-card",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "saved_card": {
                    "type": "object",
                    "description": "Saved Card object",
                    "properties": {
                      "card_id": {
                        "type": "string",
                        "description": "Card ID",
                        "default": "card_RtPG1623834SD1e278H2q99"
                      },
                      "customer_id": {
                        "type": "string",
                        "description": "Customer ID",
                        "default": "cus_TS01A3020231134Ks4x2703949"
                      }
                    }
                  },
                  "client_ip": {
                    "type": "string",
                    "description": "IP address of the client",
                    "default": "127.0.0.1"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": {
                      "id": "tok_TS77A22256459Cjg11eO11o953",
                      "status": "ACTIVE",
                      "created": 1765435522944,
                      "object": "token",
                      "live_mode": false,
                      "type": "CARD",
                      "purpose": "CHARGE",
                      "used": false,
                      "card": {
                        "id": "card_TS76A1825644n8u911yv111459",
                        "object": "card",
                        "on_file": true,
                        "customer": "cus_TS04A3820250644j2P41112349",
                        "funding": "DEBIT",
                        "fingerprint": "FGO1kscijell9pPAgEY5zhFoq%2Fqg%2BUWvlHk%2BKpccRks%3D",
                        "brand": "VISA",
                        "scheme": "VISA",
                        "exp_month": 1,
                        "exp_year": 39,
                        "last_four": "1019",
                        "first_six": "450875",
                        "first_eight": "45087500",
                        "name": "TEST CARD"
                      },
                      "payment": {
                        "id": "card_TS76A1825644n8u911yv111459",
                        "on_file": true,
                        "card_data": {
                          "exp_month": 1,
                          "exp_year": 39,
                          "last_four": "1019",
                          "first_six": "450875",
                          "first_eight": "45087500"
                        },
                        "fingerprint": "FGO1kscijell9pPAgEY5zhFoq%2Fqg%2BUWvlHk%2BKpccRks%3D",
                        "scheme": "VISA"
                      },
                      "merchant": {
                        "id": "1234567"
                      },
                      "client_ip": "127.0.0.1"
                    }
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "default": "tok_TS77A22256459Cjg11eO11o953"
                    },
                    "status": {
                      "type": "string",
                      "default": "ACTIVE"
                    },
                    "created": {
                      "type": "string",
                      "default": "1765435522944"
                    },
                    "object": {
                      "type": "string",
                      "default": "token"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "default": "false"
                    },
                    "type": {
                      "type": "string",
                      "default": "CARD"
                    },
                    "purpose": {
                      "type": "string",
                      "default": "CHARGE"
                    },
                    "used": {
                      "type": "boolean",
                      "default": "false"
                    },
                    "card": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "default": "card_TS76A1825644n8u911yv111459"
                        },
                        "object": {
                          "type": "string",
                          "default": "card"
                        },
                        "on_file": {
                          "type": "boolean",
                          "default": "true"
                        },
                        "customer": {
                          "type": "string",
                          "default": "cus_TS04A3820250644j2P41112349"
                        },
                        "funding": {
                          "type": "string",
                          "default": "DEBIT"
                        },
                        "fingerprint": {
                          "type": "string",
                          "default": "FGO1kscijell9pPAgEY5zhFoq%2Fqg%2BUWvlHk%2BKpccRks%3D"
                        },
                        "brand": {
                          "type": "string",
                          "default": "VISA"
                        },
                        "scheme": {
                          "type": "string",
                          "default": "VISA"
                        },
                        "exp_month": {
                          "type": "number",
                          "default": "1"
                        },
                        "exp_year": {
                          "type": "number",
                          "default": "39"
                        },
                        "last_four": {
                          "type": "string",
                          "default": "1019"
                        },
                        "first_six": {
                          "type": "string",
                          "default": "450875"
                        },
                        "first_eight": {
                          "type": "string",
                          "default": "45087500"
                        },
                        "name": {
                          "type": "string",
                          "default": "TEST CARD"
                        }
                      },
                      "required": [
                        "id",
                        "funding",
                        "customer",
                        "on_file",
                        "object",
                        "fingerprint",
                        "scheme",
                        "exp_month",
                        "brand",
                        "exp_year",
                        "last_four",
                        "first_six",
                        "first_eight",
                        "name"
                      ]
                    },
                    "payment": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "default": "card_TS76A1825644n8u911yv111459"
                        },
                        "on_file": {
                          "type": "boolean",
                          "default": "true"
                        },
                        "card_data": {
                          "type": "object",
                          "properties": {
                            "exp_month": {
                              "type": "number",
                              "default": "1"
                            },
                            "exp_year": {
                              "type": "number",
                              "default": "39"
                            },
                            "last_four": {
                              "type": "string",
                              "default": "1019"
                            },
                            "first_six": {
                              "type": "string",
                              "default": "450875"
                            },
                            "first_eight": {
                              "type": "string",
                              "default": "45087500"
                            }
                          },
                          "required": [
                            "exp_year",
                            "exp_month"
                          ]
                        },
                        "fingerprint": {
                          "type": "string",
                          "default": "FGO1kscijell9pPAgEY5zhFoq%2Fqg%2BUWvlHk%2BKpccRks%3D"
                        },
                        "scheme": {
                          "type": "string",
                          "default": "VISA"
                        }
                      },
                      "required": [
                        "id",
                        "on_file",
                        "card_data",
                        "fingerprint",
                        "scheme"
                      ]
                    },
                    "merchant": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "default": "1234567"
                        }
                      },
                      "required": [
                        "id"
                      ]
                    }
                  },
                  "required": [
                    "id",
                    "status",
                    "card",
                    "used",
                    "purpose",
                    "payment",
                    "merchant",
                    "object",
                    "live_mode",
                    "type",
                    "created"
                  ]
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-applepay-tap-token.md -->

---
updatedAt: 2026-06-23T14:22:39.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Token (Apple Pay token)

Merchants can create the Token ID by passing the Apple Pay encrypted payment token, which is obtained directly from Apple Pay

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "token-apple-pay.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/tokens"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-default": "",
        "x-bearer-format": "bearer"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Token (Apple Pay token)",
        "description": "Merchants can create the Token ID by passing the Apple Pay encrypted payment token, which is obtained directly from Apple Pay",
        "operationId": "create-applepay-tap-token",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "type": {
                    "type": "string",
                    "description": "Token type (applepay)",
                    "default": "applepay"
                  },
                  "token_data": {
                    "type": "object",
                    "properties": {
                      "data": {
                        "type": "string",
                        "description": "Add token data which is obtained directly from Apple Pay.",
                        "default": "CM8i9PNK4yXtKO3xmOn6uyYOWmQ+iX9/Oc0EWHJZnPZ/IAEe2UYNCfely3dgq3veEygmQcl0s8lvMeCIZAbbBvbZWPKng9lfUwP2u3IUOFfFyI4beE9znpQ/e0nyQiVh8NFyZun8o0/YZfdFhaBy8bunveULZkWODZy3vg1LLTk0wSRfzbiFav/krgeMvztl8U85Fefl1VJVoJbW/jtShwDkusHizw/p/hkLiOFcCYSz7h9culZQMTWfqsxIfTuY3mOl+NhjAHPP+UFv4wefXrQL9MKO2cI6ttXOp5k6M6mFV/Qe0fbmJ6GnDWDMSiikW+3eL0yi0IApAKmmVgPS+uk42dyhrnSPhB6A7EJBmhEEb3ErL1I69Jq9REjDHp+VoZR0fAbDtpbjKKMo"
                      },
                      "header": {
                        "type": "object",
                        "required": [
                          "transactionId",
                          "publicKeyHash",
                          "ephemeralPublicKey"
                        ],
                        "properties": {
                          "transactionId": {
                            "type": "string",
                            "default": "0c4352c073ad460044517596dbbf8fe503a837138c8c2de18fddb37ca3ec5295"
                          },
                          "publicKeyHash": {
                            "type": "string",
                            "default": "LjAAyv6vb6jOEkjfG7L1a5OR2uCTHIkB61DaYdEWD+w="
                          },
                          "ephemeralPublicKey": {
                            "type": "string",
                            "default": "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAELAfDie0Ie1TxCcrFt69BzcQ52+F+Fhm5mDw6pMR54AzoFMgdGPRbqoLtFpoSe0FI/m0cqRMOVM2W4Bz9jVZZHA=="
                          }
                        }
                      },
                      "signature": {
                        "type": "string",
                        "default": "bNEa18hOrgG/oFk/o0CtYR01vhm+34RbStas1T+tkFLpP0eG5A+9P7k9eYq8OL5q+V8xyRWrG8YcsV9JaHA32hNjS1UAPalnClSnrn2SXimafLGPv4OaImH/Ta9uuKPVdJAfa26UDtAYhlsXiBY5MAVytRUl+Cec5DkmihNwI7GJaR6mD1Hlz+7AFrHL31R+hPM4lVp3yJKsZYFzadUKpzZpjhub6iQG81WhN2LcBEpbf13ksOYHpUWpKaa9YHxpO2CnIGzEWwdxD8nFkWyEeCt/mFs1Lq504diIBaq57p+nNX+Iydy9LIsM4TvT4dj5Dv5gn5A3gbcEIuR3hcw+HWp"
                      },
                      "version": {
                        "type": "string",
                        "default": "EC_v1"
                      }
                    }
                  },
                  "client_ip": {
                    "type": "string",
                    "description": "Client IP Address",
                    "default": "192.168.1.20"
                  },
                  "merchant": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "The ID of the Merchant Account to which the funds need to be routed."
                      }
                    },
                    "description": "The ID of the Merchant Account."
                  }
                },
                "required": [
                  "type",
                  "token_data",
                  "merchant"
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "OK",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "tok_TS15A12261246GSKv5ui6m224"
                    },
                    "status": {
                      "type": "string",
                      "example": "ACTIVE"
                    },
                    "created": {
                      "type": "integer",
                      "example": 1783255572218,
                      "default": 0
                    },
                    "object": {
                      "type": "string",
                      "example": "token"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "type": {
                      "type": "string",
                      "example": "APPLEPAY"
                    },
                    "purpose": {
                      "type": "string",
                      "example": "CHARGE"
                    },
                    "used": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "card": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "card_TS28A12261246PW4N5WP6F277"
                        },
                        "object": {
                          "type": "string",
                          "example": "card"
                        },
                        "on_file": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "funding": {
                          "type": "string",
                          "example": "DEBIT"
                        },
                        "fingerprint": {
                          "type": "string",
                          "example": "efgf%2F61xjF2rW0XTmxS%2BA1503anAec%2BD2fEKXyJw5OA%3D"
                        },
                        "brand": {
                          "type": "string",
                          "example": "VISA"
                        },
                        "scheme": {
                          "type": "string",
                          "example": "VISA"
                        },
                        "category": {
                          "type": "string",
                          "example": "STANDARD"
                        },
                        "exp_month": {
                          "type": "integer",
                          "example": 9,
                          "default": 0
                        },
                        "exp_year": {
                          "type": "integer",
                          "example": 30,
                          "default": 0
                        },
                        "last_four": {
                          "type": "string",
                          "example": "6180"
                        },
                        "first_six": {
                          "type": "string",
                          "example": "467516"
                        },
                        "first_eight": {
                          "type": "string",
                          "example": "46751634"
                        }
                      }
                    },
                    "payment": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "card_TS28A12261246PW4N5WP6F277"
                        },
                        "on_file": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "card_data": {
                          "type": "object",
                          "properties": {
                            "exp_month": {
                              "type": "integer",
                              "example": 9,
                              "default": 0
                            },
                            "exp_year": {
                              "type": "integer",
                              "example": 30,
                              "default": 0
                            },
                            "last_four": {
                              "type": "string",
                              "example": "6180"
                            },
                            "first_six": {
                              "type": "string",
                              "example": "467516"
                            },
                            "first_eight": {
                              "type": "string",
                              "example": "46751634"
                            }
                          }
                        },
                        "fingerprint": {
                          "type": "string",
                          "example": "efgf%2F61xjF2rW0XTmxS%2BA1503anAec%2BD2fEKXyJw5OA%3D"
                        },
                        "scheme": {
                          "type": "string",
                          "example": "VISA"
                        },
                        "category": {
                          "type": "string",
                          "example": "STANDARD"
                        }
                      }
                    },
                    "merchant": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "68046551"
                        }
                      }
                    },
                    "client_ip": {
                      "type": "string",
                      "example": "94.128.83.223"
                    },
                    "pass_thru_wallet": {
                      "type": "object",
                      "properties": {
                        "saved_card": {
                          "type": "object",
                          "properties": {
                            "enabled": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            }
                          }
                        }
                      }
                    }
                  }
                },
                "examples": {
                  "OK": {
                    "summary": "OK",
                    "value": {
                      "id": "tok_TS15A12261246GSKv5ui6m224",
                      "status": "ACTIVE",
                      "created": 1783255572218,
                      "object": "token",
                      "live_mode": false,
                      "type": "APPLEPAY",
                      "purpose": "CHARGE",
                      "used": false,
                      "card": {
                        "id": "card_TS28A12261246PW4N5WP6F277",
                        "object": "card",
                        "on_file": false,
                        "funding": "DEBIT",
                        "fingerprint": "efgf%2F61xjF2rW0XTmxS%2BA1503anAec%2BD2fEKXyJw5OA%3D",
                        "brand": "VISA",
                        "scheme": "VISA",
                        "category": "STANDARD",
                        "exp_month": 9,
                        "exp_year": 30,
                        "last_four": "6180",
                        "first_six": "467516",
                        "first_eight": "46751634"
                      },
                      "payment": {
                        "id": "card_TS28A12261246PW4N5WP6F277",
                        "on_file": false,
                        "card_data": {
                          "exp_month": 9,
                          "exp_year": 30,
                          "last_four": "6180",
                          "first_six": "467516",
                          "first_eight": "46751634"
                        },
                        "fingerprint": "efgf%2F61xjF2rW0XTmxS%2BA1503anAec%2BD2fEKXyJw5OA%3D",
                        "scheme": "VISA",
                        "category": "STANDARD"
                      },
                      "merchant": {
                        "id": "68046551"
                      },
                      "client_ip": "94.128.83.223",
                      "pass_thru_wallet": {
                        "saved_card": {
                          "enabled": false
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-samsungpay-token.md -->

---
updatedAt: 2025-06-12T00:06:25.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Token (Samsungpay token)

Merchants can create the Token ID by passing the Samsung Pay encrypted payment token, which is obtained directly from Samsung Pay

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "token-samsung-pay.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/tokens"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "x-default": "sk_test_oqAcdQztv84agVkCBZEup0Hh",
        "name": "Authorization",
        "x-bearer-format": "bearer"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Token (Samsungpay token)",
        "description": "Merchants can create the Token ID by passing the Samsung Pay encrypted payment token, which is obtained directly from Samsung Pay",
        "operationId": "create-samsungpay-token",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "type": {
                    "type": "string",
                    "description": "Token type (samsungpay)",
                    "default": "samsungpay"
                  },
                  "token_data": {
                    "type": "object",
                    "description": "The object that contains the encrypted data",
                    "properties": {
                      "data": {
                        "type": "string",
                        "description": "The encrypted data coming from Samsung pay"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-a-token-network-token.md -->

---
updatedAt: 2026-04-13T14:19:41.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Token (Network Token)

This endpoint creates a single-use Network token that securely contains the details of a card.

Network tokenization enhances payment security by replacing sensitive card data with a unique token issued by card schemes (e.g., Visa, Mastercard). This approach minimizes the risk of exposing actual card details, ensuring safer transactions for both merchants and cardholders. This process supports seamless integration with Tap’s API, facilitating efficient handling of Customer Initiated Transactions (CIT) and Merchant Initiated Transactions (MIT)

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "tokens.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/tokens"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/ ": {
      "post": {
        "description": "",
        "operationId": "get_new-endpoint",
        "responses": {
          "200": {
            "description": "",
            "content": {
              "application/json": {
                "examples": {
                  "Success": {
                    "summary": "Success",
                    "value": {
                      "id": "tok_TS11A18251330JkRj18up7M451",
                      "status": "ACTIVE",
                      "created": 1755523818451,
                      "object": "token",
                      "live_mode": false,
                      "type": "SCHEMETOKEN",
                      "purpose": "CHARGE",
                      "used": false,
                      "card": {
                        "id": "card_TS43A182513305aQu18547X558",
                        "object": "card",
                        "on_file": false,
                        "funding": "DEBIT",
                        "fingerprint": "RUEdVGdvrAT4TM7cV%2Bv1ZN8j33OrQLecMjf3RSXHVvI%3D",
                        "brand": "VISA",
                        "scheme": "VISA",
                        "category": "BUSINESS",
                        "exp_month": 12,
                        "exp_year": 26,
                        "last_four": "9444",
                        "first_six": "481852",
                        "first_eight": "48185288",
                        "name": "Tap"
                      },
                      "payment": {
                        "id": "card_TS43A182513305aQu18547X558",
                        "on_file": false,
                        "card_data": {
                          "exp_month": 12,
                          "exp_year": 26,
                          "last_four": "9444",
                          "first_six": "481852",
                          "first_eight": "48185288"
                        },
                        "fingerprint": "RUEdVGdvrAT4TM7cV%2Bv1ZN8j33OrQLecMjf3RSXHVvI%3D",
                        "scheme": "VISA",
                        "category": "BUSINESS"
                      },
                      "merchant": {
                        "id": "65752084"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "examples": {
                  "Error": {
                    "value": {
                      "errors": [
                        {
                          "code": "1140",
                          "error": "REQUIRED_INPUTS_INVALID",
                          "description": "Card validation failed - Invalid credit card number."
                        }
                      ]
                    },
                    "summary": "Error"
                  }
                }
              }
            }
          }
        },
        "parameters": [],
        "x-readme": {
          "samples-languages": [
            "shell"
          ]
        },
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "properties": {
                  "token_data": {
                    "type": "object",
                    "properties": {
                      "scheme_token": {
                        "type": "object",
                        "properties": {
                          "number": {
                            "type": "integer",
                            "description": "Card number",
                            "default": "4818528890029444",
                            "format": "int32"
                          },
                          "exp_month": {
                            "type": "integer",
                            "description": "Card's expiration month",
                            "default": "12",
                            "format": "int32"
                          },
                          "exp_year": {
                            "type": "integer",
                            "description": "Card's expiration year",
                            "default": "26",
                            "format": "int32"
                          },
                          "payment_data": {
                            "type": "object",
                            "properties": {
                              "cryptogram": {
                                "type": "string",
                                "description": "A unique value for verifying the token",
                                "default": "/wAAAAAAcPdr3/sAmgQugqgAAAA="
                              },
                              "eci": {
                                "type": "string",
                                "description": "Indicates the e-commerce security level of the transaction",
                                "default": "07"
                              }
                            },
                            "description": "Contains payment-specific authentication data"
                          },
                          "name": {
                            "type": "string",
                            "description": "Represents the merchant or brand name associated",
                            "default": "Tap"
                          }
                        },
                        "description": "Specifies the scheme-specific token details",
                        "required": [
                          "number",
                          "exp_month",
                          "exp_year"
                        ]
                      }
                    },
                    "description": "Holds the detailed data for the token",
                    "required": [
                      "scheme_token"
                    ]
                  },
                  "type": {
                    "type": "string",
                    "default": "schemetoken",
                    "description": "Indicates the token type"
                  }
                },
                "type": "object",
                "required": [
                  "token_data",
                  "type"
                ]
              }
            }
          }
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/cards-2.md -->

---
updatedAt: 2025-06-12T00:06:28.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Cards

This section will describe the Card API overview, the request and response example.

## Overview

You can save multiple cards under a customer to charge at a later date for quicker checkouts and a seamless payment experience for your customers. Once cards are saved, you can retrieve them for a customer, update or delete them, and use them for future charges. This feature eliminates the need for customers to enter their payment details every time they make a purchase, enhancing their overall shopping experience.

> 📘 Save Card Feature
>
> To save cards for a `customer.id`, the Save Card feature has to be activated for the Merchant Account. Contact your account manager to enable the Save Card feature.

**Usage of Saved Card\&#xA;**\
A saved `card.id`, cannot be directly used in the [Create a Charge](https://developers.tap.company/reference/create-a-charge) or [Create an Authorize](https://developers.tap.company/reference/create-an-authorize) request. First, you need to create the `token.id` for this saved `card.id`, and then use this `token.id` to initiate a transaction.

## Card Request Example

The Token ID and Customer ID are both required to successfully save a card.

You can use our JS library to create the token without being PCI compliant.

```json
{
    "id": "card_C9vyl1311012RofB527622",
    "object": "card",
    "address": {
        "country": "Kuwait",
        "city": "Kuwait city",
        "avenue": "Gulf",
        "street": "Salim",
        "line1": "Salmiya, 21"
    },
    "customer": "cus_w4P24120191640b9N91106702",
    "funding": "CREDIT",
    "fingerprint": "Q%2FcqTEPF%2FZuM7IaWN%2F7QR8kjZsJ1zzAdrmAhTXaBTOk%3D",
    "brand": "VISA",
    "scheme": "VISA",
    "exp_month": 12,
    "exp_year": 25,
    "last_four": "2393",
    "first_six": "479045",
    "name": "test user",
    "issuer": {
        "bank": "KUWAIT FINANCE HOUSE",
        "country": "KW",
        "id": ""
    }
}
```

## Card Response Example

Card response will return the Card ID. you can use this Card ID for future charges or authorizations.

> 📘
>
> If you want to use the saved card in a charge or authorize request API, you need to create the token first and pass the Token ID in the source object. Saved Card ID will not be accepted in a charge or authorize request.

```json
{
  "id": "card_amo4Nm9tMnY1N2hqbjQ4N2ltNWU",
  "object": "card",
  "last4": "4242",
  "exp_month": 12,
  "exp_year": 20,
  "brand": "VISA",
  "name": "TEST",
  "address_line1": "",
  "address_country": "",
  "address_city": "",
  "phone_number": "",
  "address_zip": 0
}
```


---
<!-- https://developers.tap.company/reference/retrieve-a-card.md -->

---
updatedAt: 2025-06-12T00:06:28.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Retrieve a Card

This endpoint can be used to retrieve details of cards saved under a customer. The 10 most recent cards directly linked to a customer or recipient are always visible

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "cards.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/card"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{customer_id}/{card_id}": {
      "get": {
        "summary": "Retrieve a Card",
        "description": "This endpoint can be used to retrieve details of cards saved under a customer. The 10 most recent cards directly linked to a customer or recipient are always visible",
        "operationId": "retrieve-a-card",
        "parameters": [
          {
            "name": "customer_id",
            "in": "path",
            "description": "The ID of the customer who the card is saved under.",
            "schema": {
              "type": "string"
            },
            "required": true
          },
          {
            "name": "card_id",
            "in": "path",
            "description": "The ID of the card to be retrieved.",
            "schema": {
              "type": "string"
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"id\": \"card_C9vyl1311012RofB527622\",\n    \"object\": \"card\",\n    \"address\": {\n        \"country\": \"Kuwait\",\n        \"city\": \"Kuwait city\",\n        \"avenue\": \"Gulf\",\n        \"street\": \"Salim\",\n        \"line1\": \"Salmiya, 21\"\n    },\n    \"customer\": \"cus_w4P24120191640b9N91106702\",\n    \"funding\": \"CREDIT\",\n    \"fingerprint\": \"Q%2FcqTEPF%2FZuM7IaWN%2F7QR8kjZsJ1zzAdrmAhTXaBTOk%3D\",\n    \"brand\": \"VISA\",\n    \"scheme\": \"VISA\",\n    \"exp_month\": 12,\n    \"exp_year\": 25,\n    \"last_four\": \"2393\",\n    \"first_six\": \"479045\",\n    \"name\": \"test user\",\n    \"issuer\": {\n        \"bank\": \"KUWAIT FINANCE HOUSE\",\n        \"country\": \"KW\",\n        \"id\": \"\"\n    }\n}\n"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "card_C9vyl1311012RofB527622"
                    },
                    "object": {
                      "type": "string",
                      "example": "card"
                    },
                    "address": {
                      "type": "object",
                      "properties": {
                        "country": {
                          "type": "string",
                          "example": "Kuwait"
                        },
                        "city": {
                          "type": "string",
                          "example": "Kuwait city"
                        },
                        "avenue": {
                          "type": "string",
                          "example": "Gulf"
                        },
                        "street": {
                          "type": "string",
                          "example": "Salim"
                        },
                        "line1": {
                          "type": "string",
                          "example": "Salmiya, 21"
                        }
                      }
                    },
                    "customer": {
                      "type": "string",
                      "example": "cus_w4P24120191640b9N91106702"
                    },
                    "funding": {
                      "type": "string",
                      "example": "CREDIT"
                    },
                    "fingerprint": {
                      "type": "string",
                      "example": "Q%2FcqTEPF%2FZuM7IaWN%2F7QR8kjZsJ1zzAdrmAhTXaBTOk%3D"
                    },
                    "brand": {
                      "type": "string",
                      "example": "VISA"
                    },
                    "scheme": {
                      "type": "string",
                      "example": "VISA"
                    },
                    "exp_month": {
                      "type": "integer",
                      "example": 12,
                      "default": 0
                    },
                    "exp_year": {
                      "type": "integer",
                      "example": 25,
                      "default": 0
                    },
                    "last_four": {
                      "type": "string",
                      "example": "2393"
                    },
                    "first_six": {
                      "type": "string",
                      "example": "479045"
                    },
                    "name": {
                      "type": "string",
                      "example": "test user"
                    },
                    "issuer": {
                      "type": "object",
                      "properties": {
                        "bank": {
                          "type": "string",
                          "example": "KUWAIT FINANCE HOUSE"
                        },
                        "country": {
                          "type": "string",
                          "example": "KW"
                        },
                        "id": {
                          "type": "string",
                          "example": ""
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/verify-a-card.md -->

---
updatedAt: 2025-06-12T00:06:29.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Verify a Card

This endpoint validates credit cards and returns a response of either 'Valid' or 'Invalid.' It's intended for those who want to save cards for recurring payments. By validating the card, merchants can ensure that they only save valid cards. Additionally, the merchant can save the card in a single step by passing 'save_card = true'.  There are three possible responses:  INITIATED: Tap provides a payment URL (transaction.url) to initiate verification. The customer should be redirected to this URL to complete the verification; VALID: The card is valid; INVALID: The card is invalid.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "cards.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/card"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/verify/": {
      "post": {
        "summary": "Verify a Card",
        "description": "This endpoint validates credit cards and returns a response of either 'Valid' or 'Invalid.' It's intended for those who want to save cards for recurring payments. By validating the card, merchants can ensure that they only save valid cards. Additionally, the merchant can save the card in a single step by passing 'save_card = true'.  There are three possible responses:  INITIATED: Tap provides a payment URL (transaction.url) to initiate verification. The customer should be redirected to this URL to complete the verification; VALID: The card is valid; INVALID: The card is invalid.",
        "operationId": "verify-a-card",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "currency",
                  "customer",
                  "source"
                ],
                "properties": {
                  "currency": {
                    "type": "string",
                    "description": "Validate Currency Code, Three digit ISO curreny code (Sample - KWD, USD..)",
                    "default": "KWD"
                  },
                  "threeDSecure": {
                    "type": "boolean",
                    "description": "The 3D Secure request status for a card verification, values can be one of (true or false)  default",
                    "default": true
                  },
                  "save_card": {
                    "type": "boolean",
                    "description": "Payer can save the credit for future purpose. Customer phone number is required to save the card, values can be one of (true or false)",
                    "default": false
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Set of key/value pairs that you can attach to an object. It can be useful for storing additional information about the object in a structured format. Individual keys can be unset by posting an empty value to them. All keys can be unset by posting an empty value to metadata.",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "default": "test1"
                      },
                      "udf2": {
                        "type": "string",
                        "default": "test2"
                      }
                    }
                  },
                  "customer": {
                    "type": "object",
                    "properties": {
                      "first_name": {
                        "type": "string",
                        "default": "test"
                      },
                      "middle_name": {
                        "type": "string",
                        "default": "test"
                      },
                      "last_name": {
                        "type": "string",
                        "default": "test"
                      },
                      "email": {
                        "type": "string",
                        "default": "test@test.com"
                      },
                      "phone": {
                        "type": "object",
                        "properties": {
                          "country_code": {
                            "type": "string",
                            "description": "Phone Country Code (sample - 965)",
                            "default": "965"
                          },
                          "number": {
                            "type": "string",
                            "description": "Phone number",
                            "default": "50000000"
                          }
                        }
                      }
                    }
                  },
                  "source": {
                    "type": "object",
                    "description": "The Token ID of the card being verified.",
                    "properties": {
                      "id": {
                        "type": "string"
                      }
                    }
                  },
                  "redirect": {
                    "type": "object",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "After verification completed, payer will be redirected to this url. 3D secure card verify request required the Redirect url",
                        "default": "http://your_website.com/redirect_url"
                      }
                    }
                  },
                  "post": {
                    "type": "object",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "The Webhook URL. After verification is completed, Tap will POST the response payload as a raw data to this URL.",
                        "default": "http://your_website.com/post_url"
                      }
                    }
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "currency": "KWD",
                    "threeDSecure": true,
                    "save_card": false,
                    "metadata": {
                      "udf1": "test1",
                      "udf2": "test2"
                    },
                    "customer": {
                      "first_name": "test",
                      "middle_name": "test",
                      "last_name": "test",
                      "email": "test@test.com",
                      "phone": {
                        "country_code": "965",
                        "number": "50000000"
                      }
                    },
                    "source": {
                      "id": "tok_xxxxxxxxx"
                    },
                    "redirect": {
                      "url": "http://your_website.com/redirect_url"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"id\": \"vry_TS07A3420231554m1Y21506344\",\n    \"object\": \"verify_card\",\n    \"live_mode\": false,\n    \"api_version\": \"V2\",\n    \"status\": \"INITIATED\",\n    \"currency\": \"KWD\",\n    \"threeDSecure\": true,\n    \"save_card\": false,\n    \"metadata\": {\n        \"udf1\": \"test1\",\n        \"udf2\": \"test2\"\n    },\n    \"transaction\": {\n        \"timezone\": \"UTC+03:00\",\n        \"created\": \"1686844474360\",\n        \"url\": \"https://sandbox.payments.tap.company/test_gosell/v2/payment/tap_process.aspx?auth=qU%2fYHoOr4bkq2tRwqeLL6fGJFGzQYnycswDRdh3z%2bWE%3d\",\n        \"asynchronous\": false,\n        \"amount\": 0\n    },\n    \"customer\": {\n        \"first_name\": \"test\",\n        \"last_name\": \"test\",\n        \"email\": \"test@test.com\",\n        \"phone\": {\n            \"country_code\": \"965\",\n            \"number\": \"50000000\"\n        }\n    },\n    \"source\": {\n        \"object\": \"token\",\n        \"id\": \"tok_xxxxxxxxx\"\n    },\n    \"redirect\": {\n        \"status\": \"PENDING\",\n        \"url\": \"http://your_website.com/redirect_url\"\n    },\n    \"card\": {\n        \"object\": \"card\",\n        \"first_six\": \"xxxxxx\",\n        \"last_four\": \"xxxx\"\n    },\n    \"response\": {\n        \"code\": \"100\",\n        \"message\": \"Initiated\"\n    },\n    \"risk\": false,\n    \"issuer\": false,\n    \"promo\": false,\n    \"loyalty\": false,\n    \"card_issuer\": {\n        \"id\": \"bnk_TS04A3720231554a5JB1506453\",\n        \"name\": \"\",\n        \"country\": \"GB\"\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "vry_TS07A3420231554m1Y21506344"
                    },
                    "object": {
                      "type": "string",
                      "example": "verify_card"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "api_version": {
                      "type": "string",
                      "example": "V2"
                    },
                    "status": {
                      "type": "string",
                      "example": "INITIATED"
                    },
                    "currency": {
                      "type": "string",
                      "example": "KWD"
                    },
                    "threeDSecure": {
                      "type": "boolean",
                      "example": true,
                      "default": true
                    },
                    "save_card": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "metadata": {
                      "type": "object",
                      "properties": {
                        "udf1": {
                          "type": "string",
                          "example": "test1"
                        },
                        "udf2": {
                          "type": "string",
                          "example": "test2"
                        }
                      }
                    },
                    "transaction": {
                      "type": "object",
                      "properties": {
                        "timezone": {
                          "type": "string",
                          "example": "UTC+03:00"
                        },
                        "created": {
                          "type": "string",
                          "example": "1686844474360"
                        },
                        "url": {
                          "type": "string",
                          "example": "https://sandbox.payments.tap.company/test_gosell/v2/payment/tap_process.aspx?auth=qU%2fYHoOr4bkq2tRwqeLL6fGJFGzQYnycswDRdh3z%2bWE%3d"
                        },
                        "asynchronous": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        }
                      }
                    },
                    "customer": {
                      "type": "object",
                      "properties": {
                        "first_name": {
                          "type": "string",
                          "example": "test"
                        },
                        "last_name": {
                          "type": "string",
                          "example": "test"
                        },
                        "email": {
                          "type": "string",
                          "example": "test@test.com"
                        },
                        "phone": {
                          "type": "object",
                          "properties": {
                            "country_code": {
                              "type": "string",
                              "example": "965"
                            },
                            "number": {
                              "type": "string",
                              "example": "50000000"
                            }
                          }
                        }
                      }
                    },
                    "source": {
                      "type": "object",
                      "properties": {
                        "object": {
                          "type": "string",
                          "example": "token"
                        },
                        "id": {
                          "type": "string",
                          "example": "tok_xxxxxxxxx"
                        }
                      }
                    },
                    "redirect": {
                      "type": "object",
                      "properties": {
                        "status": {
                          "type": "string",
                          "example": "PENDING"
                        },
                        "url": {
                          "type": "string",
                          "example": "http://your_website.com/redirect_url"
                        }
                      }
                    },
                    "card": {
                      "type": "object",
                      "properties": {
                        "object": {
                          "type": "string",
                          "example": "card"
                        },
                        "first_six": {
                          "type": "string",
                          "example": "xxxxxx"
                        },
                        "last_four": {
                          "type": "string",
                          "example": "xxxx"
                        }
                      }
                    },
                    "response": {
                      "type": "object",
                      "properties": {
                        "code": {
                          "type": "string",
                          "example": "100"
                        },
                        "message": {
                          "type": "string",
                          "example": "Initiated"
                        }
                      }
                    },
                    "risk": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "issuer": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "promo": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "loyalty": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "card_issuer": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "bnk_TS04A3720231554a5JB1506453"
                        },
                        "name": {
                          "type": "string",
                          "example": ""
                        },
                        "country": {
                          "type": "string",
                          "example": "GB"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"errors\": [\n        {\n            \"code\": \"1125\",\n            \"description\": \"We were unable to process your payment. Please verify your payment method or card details and try again.\"\n        }\n    ],\n    \"http_code\": \"400\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "1125"
                          },
                          "description": {
                            "type": "string",
                            "example": "We were unable to process your payment. Please verify your payment method or card details and try again."
                          }
                        }
                      }
                    },
                    "http_code": {
                      "type": "string",
                      "example": "400"
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/delete-a-card.md -->

---
updatedAt: 2025-06-12T00:06:30.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Delete a Card

This endpoint can be used to delete any saved cards.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "cards.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/card"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{customer_id}/{card_id}": {
      "delete": {
        "summary": "Delete a Card",
        "description": "This endpoint can be used to delete any saved cards.",
        "operationId": "delete-a-card",
        "parameters": [
          {
            "name": "customer_id",
            "in": "path",
            "description": "The ID of the customer whose card needs to be deleted.",
            "schema": {
              "type": "string",
              "default": "cus_TS030820221913o9P40906154"
            },
            "required": true
          },
          {
            "name": "card_id",
            "in": "path",
            "description": "The ID of the card that needs to be deleted.",
            "schema": {
              "type": "string",
              "default": "card_yQgS4922138M2ru9E05R787"
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"deleted\": true,\n  \"id\": \"card_yQgS4922138M2ru9E05R787\",\n  \"delete\": true\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "deleted": {
                      "type": "boolean",
                      "example": true,
                      "default": true
                    },
                    "id": {
                      "type": "string",
                      "example": "card_yQgS4922138M2ru9E05R787"
                    },
                    "delete": {
                      "type": "boolean",
                      "example": true,
                      "default": true
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "404",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"errors\": [\n    {\n      \"code\": \"7017\",\n      \"error\": \"Not_Found\",\n      \"description\": \"Invalid card Id\"\n    }\n  ]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "errors": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "code": {
                            "type": "string",
                            "example": "7017"
                          },
                          "error": {
                            "type": "string",
                            "example": "Not_Found"
                          },
                          "description": {
                            "type": "string",
                            "example": "Invalid card Id"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/list-all-cards.md -->

---
updatedAt: 2025-06-12T00:06:30.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List All Cards

This endpoint can be used to see a list of all the saved cards. The object always displays the 10 most recent sources. To view additional saved cards beyond the default 10, use the API with the 'limit' and 'starting_after' parameters.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "cards.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/card"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{customer_id}": {
      "get": {
        "summary": "List All Cards",
        "description": "This endpoint can be used to see a list of all the saved cards. The object always displays the 10 most recent sources. To view additional saved cards beyond the default 10, use the API with the 'limit' and 'starting_after' parameters.",
        "operationId": "list-all-cards",
        "parameters": [
          {
            "name": "customer_id",
            "in": "path",
            "description": "The ID of the customer whose saved cards need to be retrieved.",
            "schema": {
              "type": "string",
              "default": "cus_TS030820221913o9P40906154"
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"object\": \"list\",\n  \"has_more\": false,\n  \"data\": [\n    {\n      \"id\": \"card_M4rZNlPKq8Ddk0QCgJoOARu2\",\n      \"object\": \"card\",\n      \"address_city\": null,\n      \"address_country\": null,\n      \"address_line1\": null,\n      \"address_line2\": null,\n      \"address_zip\": null,\n      \"customer\": \"cus_c2HT20182216a9KB2615204\",\n      \"funding\": \"CREDIT\",\n      \"fingerprint\": \"PfkYgD6LcJrvwROek+FB0gVJw\",\n      \"brand\": \"VISA\",\n      \"exp_month\": 10,\n      \"exp_year\": 2020,\n      \"last4\": \"4242\",\n      \"bin\": \"424242\",\n      \"name\": \"John\"\n    }\n  ]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "object": {
                      "type": "string",
                      "example": "list"
                    },
                    "has_more": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "example": "card_M4rZNlPKq8Ddk0QCgJoOARu2"
                          },
                          "object": {
                            "type": "string",
                            "example": "card"
                          },
                          "address_city": {},
                          "address_country": {},
                          "address_line1": {},
                          "address_line2": {},
                          "address_zip": {},
                          "customer": {
                            "type": "string",
                            "example": "cus_c2HT20182216a9KB2615204"
                          },
                          "funding": {
                            "type": "string",
                            "example": "CREDIT"
                          },
                          "fingerprint": {
                            "type": "string",
                            "example": "PfkYgD6LcJrvwROek+FB0gVJw"
                          },
                          "brand": {
                            "type": "string",
                            "example": "VISA"
                          },
                          "exp_month": {
                            "type": "integer",
                            "example": 10,
                            "default": 0
                          },
                          "exp_year": {
                            "type": "integer",
                            "example": 2020,
                            "default": 0
                          },
                          "last4": {
                            "type": "string",
                            "example": "4242"
                          },
                          "bin": {
                            "type": "string",
                            "example": "424242"
                          },
                          "name": {
                            "type": "string",
                            "example": "John"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "404",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"object\": \"list\",\n  \"has_more\": false,\n  \"live_mode\": false,\n  \"data\": []\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "object": {
                      "type": "string",
                      "example": "list"
                    },
                    "has_more": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "data": {
                      "type": "array"
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-an-invoice.md -->

---
updatedAt: 2025-06-12T00:06:32.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create an Invoice

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "invoices.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/invoices"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create an Invoice",
        "description": "",
        "operationId": "create-an-invoice",
        "parameters": [
          {
            "name": "lang_code",
            "in": "header",
            "description": "optional",
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "due",
                  "expiry",
                  "customer",
                  "order"
                ],
                "properties": {
                  "draft": {
                    "type": "boolean",
                    "description": "Merchant can save the invoice without creating the actual invoice. The default value will be false.",
                    "default": false
                  },
                  "due": {
                    "type": "number",
                    "description": "Invoice Due Date; measured in seconds since the Unix epoch.",
                    "default": 1672235072000,
                    "format": "double"
                  },
                  "expiry": {
                    "type": "number",
                    "description": "Invoice Expiry Date; measured in seconds since the Unix epoch.",
                    "default": 1672235072000,
                    "format": "double"
                  },
                  "description": {
                    "type": "string",
                    "description": "Invoice description.",
                    "default": "test invoice"
                  },
                  "mode": {
                    "type": "string",
                    "description": "Invoice mode- how the invoice page is showed to customers (INVOICE - Open invoice page, PAY - Open payment page, INVOICEPAY - Open invoice page and payment page.",
                    "default": "INVOICE"
                  },
                  "note": {
                    "type": "string",
                    "description": "It will be added to the invoice footer.",
                    "default": "test note"
                  },
                  "notifications": {
                    "type": "object",
                    "description": "Notification object. By default, the invoice will be dispatched automatically.",
                    "properties": {
                      "channels": {
                        "type": "array",
                        "description": "Notifications channels (SMS , EMAIL)",
                        "default": [
                          "SMS",
                          "EMAIL"
                        ],
                        "items": {
                          "type": "string"
                        }
                      },
                      "dispatch": {
                        "type": "boolean",
                        "description": "Merchant can specify the field, dispatch the invoice or not.",
                        "default": true
                      }
                    }
                  },
                  "currencies": {
                    "type": "array",
                    "description": "Currencies object. If you pass a null or empty value for the charge currency object, all available currencies will be displayed.",
                    "default": [
                      "KWD"
                    ],
                    "items": {
                      "type": "string"
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Set of key/value pairs that you can attach to an object. It can be useful for storing additional information about the object in a structured format. Individual keys can be unset by posting an empty value to them. All keys can be unset by posting an empty value to metadata.",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "default": "1"
                      },
                      "udf2": {
                        "type": "string",
                        "default": "2"
                      },
                      "udf3": {
                        "type": "string",
                        "default": "3"
                      }
                    }
                  },
                  "charge": {
                    "type": "object",
                    "description": "Charge Object.",
                    "properties": {
                      "receipt": {
                        "type": "object",
                        "description": "Payment Receipt object.",
                        "properties": {
                          "email": {
                            "type": "boolean",
                            "description": "Receipt email to customer.",
                            "default": true
                          },
                          "sms": {
                            "type": "boolean",
                            "description": "Receipt SMS to customer.",
                            "default": true
                          }
                        }
                      },
                      "statement_descriptor": {
                        "type": "string",
                        "description": "Payer Statement Descriptor."
                      }
                    }
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer object; either customer ID or customer information is required.",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Customer Unique Identifier, Provided by Tap."
                      },
                      "first_name": {
                        "type": "string",
                        "description": "Customer first name.",
                        "default": "test"
                      },
                      "last_name": {
                        "type": "string",
                        "description": "Customer last name.",
                        "default": "test"
                      },
                      "email": {
                        "type": "string",
                        "description": "Customer email.",
                        "default": "test@test.com"
                      },
                      "phone": {
                        "type": "object",
                        "description": "Customer phone object.",
                        "properties": {
                          "country_code": {
                            "type": "string",
                            "description": "Phone country code, (sample - 965)",
                            "default": "965"
                          },
                          "number": {
                            "type": "string",
                            "description": "Phone number",
                            "default": "51234567"
                          }
                        }
                      }
                    }
                  },
                  "statement_descriptor": {
                    "type": "string",
                    "default": "test"
                  },
                  "order": {
                    "type": "object",
                    "description": "Order object; either order ID or order information is required",
                    "properties": {
                      "amount": {
                        "type": "number",
                        "description": "Order amount.",
                        "format": "float",
                        "default": "10"
                      },
                      "currency": {
                        "type": "string",
                        "description": "Order currency, it will be the invoice currency.",
                        "default": "KWD"
                      },
                      "items": {
                        "type": "array",
                        "description": "Item Object.",
                        "items": {
                          "properties": {
                            "product_id": {
                              "type": "string",
                              "description": "Product id"
                            },
                            "amount": {
                              "type": "number",
                              "description": "Item amount",
                              "default": 10,
                              "format": "float"
                            },
                            "currency": {
                              "type": "string",
                              "description": "Item currency",
                              "default": "KWD"
                            },
                            "name": {
                              "type": "string",
                              "default": "test"
                            },
                            "description": {
                              "type": "string",
                              "description": "Item description",
                              "default": "test"
                            },
                            "discount": {
                              "type": "object"
                            },
                            "quantity": {
                              "type": "integer",
                              "description": "item quantity",
                              "default": 1,
                              "format": "int32"
                            }
                          },
                          "type": "object",
                          "required": [
                            "amount",
                            "currency",
                            "quantity"
                          ]
                        }
                      },
                      "shipping": {
                        "type": "object",
                        "properties": {}
                      },
                      "tax": {
                        "type": "array",
                        "description": "List of taxes."
                      }
                    },
                    "required": [
                      "currency",
                      "amount",
                      "items"
                    ]
                  },
                  "payment_methods": {
                    "type": "array",
                    "description": "Charge payment method object. If you pass a null or empty value, then all available payment methods will be displayed and If you want to send link with specific payment method you can add    \"BENEFIT\",\"VISA\", \"MASTERCARD\", \"APPLE_PAY\"",
                    "items": {
                      "type": "string"
                    }
                  },
                  "post": {
                    "type": "object",
                    "description": "Post url object.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "Once invoice paid, invoice response will be posted to this url.",
                        "default": "http://your_website.com/post_url"
                      }
                    }
                  },
                  "redirect": {
                    "type": "object",
                    "description": "Redirect url object.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "Once invoice paid, Payer will be redirected to this url.",
                        "default": "http://your_website.com/redirect_url"
                      }
                    }
                  },
                  "reference": {
                    "type": "object",
                    "description": "Merchant reference object.",
                    "properties": {
                      "invoice": {
                        "type": "string",
                        "default": "INV_00001"
                      },
                      "order": {
                        "type": "string",
                        "default": "ORD_00001"
                      }
                    }
                  },
                  "retry_for_captured": {
                    "type": "boolean",
                    "description": "When set to false, the default behavior shifts, redirecting customers to the merchant's designated \"redirect.url\" instead of the invoice page upon an unsuccessful transaction.",
                    "default": true
                  },
                  "payment_provider": {
                    "type": "object",
                    "description": "Information about the payment provider associated with this invoice",
                    "properties": {
                      "technology": {
                        "type": "object",
                        "description": "Information about the payment provider technology associated with this invoice",
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "The technology ID provided by Tap"
                          }
                        }
                      }
                    }
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "draft": false,
                    "due": 1691481560000,
                    "expiry": 1691481560000,
                    "description": "test invoice",
                    "mode": "INVOICE",
                    "note": "test note",
                    "notifications": {
                      "channels": [
                        "SMS",
                        "EMAIL"
                      ],
                      "dispatch": true
                    },
                    "currencies": [
                      "KWD"
                    ],
                    "metadata": {
                      "udf1": "1",
                      "udf2": "2",
                      "udf3": "3"
                    },
                    "charge": {
                      "receipt": {
                        "email": true,
                        "sms": true
                      },
                      "statement_descriptor": "test"
                    },
                    "customer": {
                      "first_name": "test",
                      "last_name": "test",
                      "email": "test",
                      "phone": {
                        "country_code": "965",
                        "number": "51234567"
                      }
                    },
                    "order": {
                      "amount": 22.159,
                      "currency": "KWD",
                      "items": [
                        {
                          "amount": 10.599,
                          "description": "test",
                          "discount": {
                            "type": "P",
                            "value": 0
                          },
                          "image": "",
                          "name": "iPhone",
                          "quantity": 1
                        }
                      ],
                      "shipping": {
                        "amount": 10.56,
                        "currency": "KWD",
                        "description": "test",
                        "provider": "ARAMEX",
                        "service": "test"
                      },
                      "tax": [
                        {
                          "description": "test",
                          "name": "VAT",
                          "rate": {
                            "type": "F",
                            "value": 1
                          }
                        }
                      ]
                    },
                    "payment_methods": [
                      ""
                    ],
                    "post": {
                      "url": "https://webhook.site/73411c68-8f66-40a3-83f0-8af77a67674b"
                    },
                    "redirect": {
                      "url": "http://your_website.com/redirect_url"
                    },
                    "retry_for_captured": true,
                    "reference": {
                      "invoice": "INV_00001",
                      "order": "ORD_00001"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"object\": \"invoice\",\n    \"live_mode\": false,\n    \"api_version\": \"V1.2\",\n    \"id\": \"inv_9eaR1311012NSf3527897\",\n    \"method\": \"CREATE\",\n    \"status\": \"CREATED\",\n    \"amount\": 12,\n    \"currency\": \"KWD\",\n    \"created\": 1690184054897,\n    \"updated\": 1690184064008,\n    \"url\": \"https://invoices.sandbox.tap.company/invoice/inv_9eaR1311012NSf3527897\",\n    \"draft\": false,\n    \"due\": 1690268010000,\n    \"expiry\": 1690268010000,\n    \"mode\": \"INVOICE\",\n    \"description\": \"test invoice\",\n    \"description_id\": \"desc_p5AR1311012lu2P527527\",\n    \"invoice_number\": \"120230724073421624\",\n    \"frequency\": \"SINGLE_INVOICE\",\n    \"lang_code\": \"EN\",\n    \"metadata\": {\n        \"udf1\": \"1\",\n        \"udf2\": \"2\",\n        \"udf3\": \"3\"\n    },\n    \"notifications\": {\n        \"dispatch\": true,\n        \"channels\": [\n            \"SMS\",\n            \"EMAIL\"\n        ]\n    },\n    \"order\": {\n        \"object\": \"order\",\n        \"id\": \"ord_6H3l1311012pQ7p527357\",\n        \"live_mode\": false,\n        \"api_version\": \"V1.2\",\n        \"currency\": \"KWD\",\n        \"amount\": 12,\n        \"status\": \"CREATED\",\n        \"items\": [\n            {\n                \"id\": \"itm_Et0Y1311012mh2a527047\",\n                \"product_id\": \"prd_ylcq1311012p4z3527357\",\n                \"name\": \"test\",\n                \"description\": \"test\",\n                \"image\": \"\",\n                \"currency\": \"KWD\",\n                \"amount\": 10,\n                \"quantity\": 1,\n                \"discount\": {\n                    \"type\": \"P\",\n                    \"value\": 0\n                },\n                \"merchant_id\": \"\"\n            }\n        ],\n        \"tax\": [\n            {\n                \"id\": \"tax_3EXI1311012Q3K4527143\",\n                \"name\": \"VAT\",\n                \"description\": \"test\",\n                \"rate\": {\n                    \"type\": \"F\",\n                    \"value\": 1\n                }\n            }\n        ],\n        \"shipping\": {\n            \"id\": \"shp_uUtp1311012yoZh527240\",\n            \"currency\": \"KWD\",\n            \"amount\": 1,\n            \"provider\": \"ARAMEX\",\n            \"service\": \"test\",\n            \"description\": \"test\"\n        },\n        \"itemAmount\": 10,\n        \"created\": 1690184059357,\n        \"merchant_id\": \"599424\"\n    },\n    \"reference\": {\n        \"invoice\": \"INV_00001\",\n        \"order\": \"ORD_00001\"\n    },\n    \"customer\": {\n        \"id\": \"cus_TS03A1820231035i5FK2407026\",\n        \"first_name\": \"test\",\n        \"middle_name\": \"test\",\n        \"last_name\": \"test\",\n        \"email\": \"test@test.com\",\n        \"phone\": {\n            \"number\": \"51234567\",\n            \"country_code\": \"965\"\n        }\n    },\n    \"post\": {\n        \"url\": \"http://your_website.com/post_url\"\n    },\n    \"redirect\": {\n        \"url\": \"http://your_website.com/redirect_url\"\n    },\n    \"charge\": {\n        \"receipt\": {\n            \"email\": true,\n            \"sms\": true\n        },\n        \"statement_descriptor\": \"test\"\n    },\n    \"track\": {\n        \"id\": \"tck_x0AD1311012HAz0527527\",\n        \"object\": \"track\",\n        \"status\": \"DELIVERED\",\n        \"updated\": 1690184064008,\n        \"activity\": [\n            {\n                \"id\": \"act_ykJJ13110123Xmg527527\",\n                \"object\": \"activity\",\n                \"type\": \"CREATED\",\n                \"created\": 1690184061527\n            },\n            {\n                \"id\": \"act_EMVS1311012oyov527008\",\n                \"object\": \"activity\",\n                \"type\": \"DELIVERED\",\n                \"created\": 1690184064008\n            }\n        ]\n    },\n    \"payment_methods\": [\n        \"\"\n    ],\n    \"currencies\": [\n        \"KWD\"\n    ],\n    \"savecard\": false,\n    \"note\": \"test note\",\n    \"merchant_id\": \"\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "object": {
                      "type": "string",
                      "example": "invoice"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "api_version": {
                      "type": "string",
                      "example": "V1.2"
                    },
                    "id": {
                      "type": "string",
                      "example": "inv_9eaR1311012NSf3527897"
                    },
                    "method": {
                      "type": "string",
                      "example": "CREATE"
                    },
                    "status": {
                      "type": "string",
                      "example": "CREATED"
                    },
                    "amount": {
                      "type": "integer",
                      "example": 12,
                      "default": 0
                    },
                    "currency": {
                      "type": "string",
                      "example": "KWD"
                    },
                    "created": {
                      "type": "integer",
                      "example": 1690184054897,
                      "default": 0
                    },
                    "updated": {
                      "type": "integer",
                      "example": 1690184064008,
                      "default": 0
                    },
                    "url": {
                      "type": "string",
                      "example": "https://invoices.sandbox.tap.company/invoice/inv_9eaR1311012NSf3527897"
                    },
                    "draft": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "due": {
                      "type": "integer",
                      "example": 1690268010000,
                      "default": 0
                    },
                    "expiry": {
                      "type": "integer",
                      "example": 1690268010000,
                      "default": 0
                    },
                    "mode": {
                      "type": "string",
                      "example": "INVOICE"
                    },
                    "description": {
                      "type": "string",
                      "example": "test invoice"
                    },
                    "description_id": {
                      "type": "string",
                      "example": "desc_p5AR1311012lu2P527527"
                    },
                    "invoice_number": {
                      "type": "string",
                      "example": "120230724073421624"
                    },
                    "frequency": {
                      "type": "string",
                      "example": "SINGLE_INVOICE"
                    },
                    "lang_code": {
                      "type": "string",
                      "example": "EN"
                    },
                    "metadata": {
                      "type": "object",
                      "properties": {
                        "udf1": {
                          "type": "string",
                          "example": "1"
                        },
                        "udf2": {
                          "type": "string",
                          "example": "2"
                        },
                        "udf3": {
                          "type": "string",
                          "example": "3"
                        }
                      }
                    },
                    "notifications": {
                      "type": "object",
                      "properties": {
                        "dispatch": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "channels": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "SMS"
                          }
                        }
                      }
                    },
                    "order": {
                      "type": "object",
                      "properties": {
                        "object": {
                          "type": "string",
                          "example": "order"
                        },
                        "id": {
                          "type": "string",
                          "example": "ord_6H3l1311012pQ7p527357"
                        },
                        "live_mode": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "api_version": {
                          "type": "string",
                          "example": "V1.2"
                        },
                        "currency": {
                          "type": "string",
                          "example": "KWD"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 12,
                          "default": 0
                        },
                        "status": {
                          "type": "string",
                          "example": "CREATED"
                        },
                        "items": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "itm_Et0Y1311012mh2a527047"
                              },
                              "product_id": {
                                "type": "string",
                                "example": "prd_ylcq1311012p4z3527357"
                              },
                              "name": {
                                "type": "string",
                                "example": "test"
                              },
                              "description": {
                                "type": "string",
                                "example": "test"
                              },
                              "image": {
                                "type": "string",
                                "example": ""
                              },
                              "currency": {
                                "type": "string",
                                "example": "KWD"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 10,
                                "default": 0
                              },
                              "quantity": {
                                "type": "integer",
                                "example": 1,
                                "default": 0
                              },
                              "discount": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string",
                                    "example": "P"
                                  },
                                  "value": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  }
                                }
                              },
                              "merchant_id": {
                                "type": "string",
                                "example": ""
                              }
                            }
                          }
                        },
                        "tax": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "tax_3EXI1311012Q3K4527143"
                              },
                              "name": {
                                "type": "string",
                                "example": "VAT"
                              },
                              "description": {
                                "type": "string",
                                "example": "test"
                              },
                              "rate": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string",
                                    "example": "F"
                                  },
                                  "value": {
                                    "type": "integer",
                                    "example": 1,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "shipping": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "shp_uUtp1311012yoZh527240"
                            },
                            "currency": {
                              "type": "string",
                              "example": "KWD"
                            },
                            "amount": {
                              "type": "integer",
                              "example": 1,
                              "default": 0
                            },
                            "provider": {
                              "type": "string",
                              "example": "ARAMEX"
                            },
                            "service": {
                              "type": "string",
                              "example": "test"
                            },
                            "description": {
                              "type": "string",
                              "example": "test"
                            }
                          }
                        },
                        "itemAmount": {
                          "type": "integer",
                          "example": 10,
                          "default": 0
                        },
                        "created": {
                          "type": "integer",
                          "example": 1690184059357,
                          "default": 0
                        },
                        "merchant_id": {
                          "type": "string",
                          "example": "599424"
                        }
                      }
                    },
                    "reference": {
                      "type": "object",
                      "properties": {
                        "invoice": {
                          "type": "string",
                          "example": "INV_00001"
                        },
                        "order": {
                          "type": "string",
                          "example": "ORD_00001"
                        }
                      }
                    },
                    "customer": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "cus_TS03A1820231035i5FK2407026"
                        },
                        "first_name": {
                          "type": "string",
                          "example": "test"
                        },
                        "middle_name": {
                          "type": "string",
                          "example": "test"
                        },
                        "last_name": {
                          "type": "string",
                          "example": "test"
                        },
                        "email": {
                          "type": "string",
                          "example": "test@test.com"
                        },
                        "phone": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "example": "51234567"
                            },
                            "country_code": {
                              "type": "string",
                              "example": "965"
                            }
                          }
                        }
                      }
                    },
                    "post": {
                      "type": "object",
                      "properties": {
                        "url": {
                          "type": "string",
                          "example": "http://your_website.com/post_url"
                        }
                      }
                    },
                    "redirect": {
                      "type": "object",
                      "properties": {
                        "url": {
                          "type": "string",
                          "example": "http://your_website.com/redirect_url"
                        }
                      }
                    },
                    "charge": {
                      "type": "object",
                      "properties": {
                        "receipt": {
                          "type": "object",
                          "properties": {
                            "email": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "sms": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            }
                          }
                        },
                        "statement_descriptor": {
                          "type": "string",
                          "example": "test"
                        }
                      }
                    },
                    "track": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "tck_x0AD1311012HAz0527527"
                        },
                        "object": {
                          "type": "string",
                          "example": "track"
                        },
                        "status": {
                          "type": "string",
                          "example": "DELIVERED"
                        },
                        "updated": {
                          "type": "integer",
                          "example": 1690184064008,
                          "default": 0
                        },
                        "activity": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "act_ykJJ13110123Xmg527527"
                              },
                              "object": {
                                "type": "string",
                                "example": "activity"
                              },
                              "type": {
                                "type": "string",
                                "example": "CREATED"
                              },
                              "created": {
                                "type": "integer",
                                "example": 1690184061527,
                                "default": 0
                              }
                            }
                          }
                        }
                      }
                    },
                    "payment_methods": {
                      "type": "array",
                      "items": {
                        "type": "string",
                        "example": ""
                      }
                    },
                    "currencies": {
                      "type": "array",
                      "items": {
                        "type": "string",
                        "example": "KWD"
                      }
                    },
                    "savecard": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "note": {
                      "type": "string",
                      "example": "test note"
                    },
                    "merchant_id": {
                      "type": "string",
                      "example": ""
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"error\": {\n        \"code\": \"2100\",\n        \"description\": \"Invalid json request\"\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "error": {
                      "type": "object",
                      "properties": {
                        "code": {
                          "type": "string",
                          "example": "2100"
                        },
                        "description": {
                          "type": "string",
                          "example": "Invalid json request"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/update-an-invoice.md -->

---
updatedAt: 2025-06-12T00:06:33.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Update an Invoice

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "invoices.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/invoices"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{invoice_id}": {
      "put": {
        "summary": "Update an Invoice",
        "description": "",
        "operationId": "update-an-invoice",
        "parameters": [
          {
            "name": "lang_code",
            "in": "header",
            "description": "optional",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "invoice_id",
            "in": "path",
            "description": "[Required]",
            "schema": {
              "type": "string"
            },
            "required": true
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "due",
                  "expiry",
                  "customer",
                  "order"
                ],
                "properties": {
                  "draft": {
                    "type": "boolean",
                    "description": "Merchant can save the invoice without creating the actual invoice. The default value will be false."
                  },
                  "due": {
                    "type": "integer",
                    "description": "Invoice Due Date; measured in seconds since the Unix epoch.",
                    "format": "int32"
                  },
                  "expiry": {
                    "type": "integer",
                    "description": "Invoice Expiry Date; measured in seconds since the Unix epoch.",
                    "format": "int32"
                  },
                  "description": {
                    "type": "string",
                    "description": "Invoice description"
                  },
                  "mode": {
                    "type": "string",
                    "description": "Invoice mode- how the invoice page is showed to customers (INVOICE - Open invoice page, PAY - Open payment page, INVOICEPAY - Open invoice page and payment page."
                  },
                  "note": {
                    "type": "string",
                    "description": "It will be added in the invoice footer."
                  },
                  "notifications": {
                    "type": "object",
                    "description": "Notification object. By default, the invoice will be dispatched automatically.",
                    "properties": {
                      "channels": {
                        "type": "array",
                        "description": "Notifications channels (SMS , EMAIL)",
                        "default": [
                          "SMS",
                          "EMAIL"
                        ],
                        "items": {
                          "type": "string"
                        }
                      },
                      "dispatch": {
                        "type": "boolean",
                        "description": "Merchant can specify the field, dispatch the invoice or not.",
                        "default": true
                      }
                    }
                  },
                  "channels": {
                    "type": "array",
                    "description": "Notifications channels.",
                    "items": {
                      "type": "string"
                    }
                  },
                  "dispatch": {
                    "type": "boolean",
                    "description": "Merchant can specify the field, dispatch the invoice or not."
                  },
                  "currencies": {
                    "type": "array",
                    "description": "Charge currency object. If you pass null or empty, all currencies will show.",
                    "items": {
                      "type": "string"
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Set of key/value pairs that you can attach to an object. It can be useful for storing additional information about the object in a structured format. Individual keys can be unset by posting an empty value to them. All keys can be unset by posting an empty value to metadata.",
                    "properties": {
                      "udf1": {
                        "type": "string",
                        "default": "1"
                      },
                      "udf2": {
                        "type": "string",
                        "default": "2"
                      },
                      "udf3": {
                        "type": "string",
                        "default": "3"
                      }
                    }
                  },
                  "charge": {
                    "type": "object",
                    "description": "Charge Object",
                    "properties": {
                      "receipt": {
                        "type": "object",
                        "description": "Payment Receipt object.",
                        "properties": {
                          "email": {
                            "type": "boolean",
                            "description": "Receipt email to customer.",
                            "default": true
                          },
                          "sms": {
                            "type": "boolean",
                            "description": "Receipt SMS to customer.",
                            "default": true
                          }
                        }
                      },
                      "statement_descriptor": {
                        "type": "string",
                        "description": "Payer Statement Descriptor."
                      }
                    }
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer object; Either customer ID or customer information is required.",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Customer Unique Identifier, Provided by Tap."
                      },
                      "first_name": {
                        "type": "string",
                        "description": "Customer first name.",
                        "default": "test"
                      },
                      "last_name": {
                        "type": "string",
                        "description": "Customer last name.",
                        "default": "test"
                      },
                      "email": {
                        "type": "string",
                        "description": "Customer email.",
                        "default": "test@test.com"
                      },
                      "phone": {
                        "type": "object",
                        "description": "Customer phone object.",
                        "properties": {
                          "country_code": {
                            "type": "string",
                            "description": "Phone country code, (sample - 965)",
                            "default": "965"
                          },
                          "number": {
                            "type": "string",
                            "description": "Phone number",
                            "default": "51234567"
                          }
                        }
                      }
                    }
                  },
                  "order": {
                    "type": "object",
                    "description": "Order Object; Either order id or order information is required.",
                    "properties": {
                      "amount": {
                        "type": "integer",
                        "description": "Order amount.",
                        "format": "int32"
                      },
                      "currency": {
                        "type": "string",
                        "description": "Order currency, it will be the invoice currency."
                      },
                      "items": {
                        "type": "array",
                        "description": "Item Object.",
                        "items": {
                          "properties": {
                            "product_id": {
                              "type": "string",
                              "description": "Product id"
                            },
                            "amount": {
                              "type": "integer",
                              "description": "Item amount",
                              "default": 10,
                              "format": "int32"
                            },
                            "currency": {
                              "type": "string",
                              "description": "Item currency",
                              "default": "KWD"
                            },
                            "name": {
                              "type": "string",
                              "default": "test"
                            },
                            "description": {
                              "type": "string",
                              "description": "Item description",
                              "default": "test"
                            },
                            "discount": {
                              "type": "object"
                            },
                            "quantity": {
                              "type": "integer",
                              "description": "item quantity",
                              "default": 1,
                              "format": "int32"
                            }
                          },
                          "type": "object"
                        }
                      },
                      "shipping": {
                        "type": "object",
                        "properties": {}
                      },
                      "tax": {
                        "type": "array",
                        "description": "List of taxes."
                      }
                    }
                  },
                  "payment_methods": {
                    "type": "array",
                    "description": "Charge payment method object, if you pass null or empty, then all payment methods will show.",
                    "items": {
                      "type": "string"
                    }
                  },
                  "post": {
                    "type": "object",
                    "description": "Post url object.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "Once invoice paid, invoice response will be posted to this url.",
                        "default": "http://your_website.com/post_url"
                      }
                    }
                  },
                  "redirect": {
                    "type": "object",
                    "description": "Redirect url object.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "Once invoice paid, Payer will be redirected to this url.",
                        "default": "http://your_website.com/redirect_url"
                      }
                    }
                  },
                  "reference": {
                    "type": "object",
                    "description": "Merchant reference object.",
                    "properties": {
                      "invoice": {
                        "type": "string",
                        "default": "INV_00001"
                      },
                      "order": {
                        "type": "string",
                        "default": "ORD_00001"
                      }
                    }
                  },
                  "invoicer": {
                    "type": "object",
                    "description": "Email notification to merchant.",
                    "properties": {
                      "to": {
                        "type": "string",
                        "description": "To email address (if its more than email address, should be separated with semicolon ;)"
                      },
                      "cc": {
                        "type": "string",
                        "description": "Cc email address (if its more than email address, should be separated with semicolon ;)"
                      },
                      "bcc": {
                        "type": "string",
                        "description": "Bcc email address (if its more than email address, should be separated with semicolon ;)"
                      }
                    }
                  },
                  "payment_provider": {
                    "type": "object",
                    "description": "Information about the payment provider associated with this invoice",
                    "properties": {
                      "technology": {
                        "type": "object",
                        "description": "Information about the payment provider technology associated with this invoice",
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "The technology ID provided by Tap"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/list-all-invoices.md -->

---
updatedAt: 2025-06-12T00:06:35.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List all Invoices

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "invoices.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/invoices"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "summary": "List all Invoices",
        "description": "",
        "operationId": "list-all-invoices",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "period": {
                    "type": "object",
                    "description": "Retrieve invoices for a selected period",
                    "properties": {
                      "date": {
                        "type": "object",
                        "description": "Retrieve invoices for a selected period",
                        "properties": {
                          "from": {
                            "type": "string",
                            "description": "From date (invoice created date), Measured in Unix Epoch Timestamp (milliseconds).",
                            "default": "1707041339041"
                          },
                          "to": {
                            "type": "string",
                            "description": "To date (invoice created date), Measured in Unix Epoch Timestamp (milliseconds).",
                            "default": "1707071339041"
                          }
                        }
                      }
                    }
                  },
                  "reference": {
                    "type": "object",
                    "properties": {
                      "invoice": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        },
                        "default": ""
                      },
                      "order": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        },
                        "default": ""
                      }
                    }
                  },
                  "track": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "default": "",
                    "description": "The value by which the list of invoices needs to be retrieved. Accepted values: VIEWED, DELIVERED, NOT_DELIVERED, REMINDED, CREATED, UPDATED, PAYMENT_ATTEMPT, PAYMENT_FAILED, PAID, EXPIRED, REFUNDED, CANCELLED, DRAFT"
                  },
                  "page": {
                    "type": "integer",
                    "format": "int32",
                    "default": "0"
                  },
                  "limit": {
                    "type": "integer",
                    "format": "int32",
                    "default": "25",
                    "description": "The maximum number of invoices to return in a single call. Default: 25; Maximum: 50."
                  },
                  "order_by": {
                    "type": "string",
                    "default": "created"
                  },
                  "order": {
                    "type": "string",
                    "default": "reverse_chronological",
                    "description": "Accepted values: reverse_chronological, chronological"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/payout.md -->

---
updatedAt: 2025-06-12T00:07:08.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Payout

This page will help you get started with payouts.

Tap Payments' Payouts API empowers merchants to efficiently retrieve information about their payouts. By using this API, merchants can access detailed data ensuring ease of tracking.

# Key Features

1. **Efficient Payout Retrieval:** Easily access detailed information about all your payouts.
2. **Real-time Data**: Get up-to-date information on the status of each payout.
3. **Comprehensive Details**: Retrieve comprehensive payout data including recipient information, amounts, statuses, and transaction dates.

You can retrieve a single payout, a list of payouts in a json format, or in a CSV format.


---
<!-- https://developers.tap.company/reference/retrieve-a-payout.md -->

---
updatedAt: 2025-06-12T00:07:08.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Retrieve a Payout

This endpoint allows you to retrieve details about a single payout based on its payout ID.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "payout.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/payouts"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_GM34ihbYXa8wcKjqenoQFHS2"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/list/": {
      "post": {
        "summary": "Retrieve a Payout",
        "description": "This endpoint allows you to retrieve details about a single payout based on its payout ID.",
        "operationId": "retrieve-a-payout",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "payouts": {
                    "type": "object",
                    "description": "Filter criteria for the payout to retrieve",
                    "properties": {
                      "payout_id": {
                        "type": "array",
                        "description": "The specific payout ID you want to retrieve",
                        "default": [
                          "payout_xxxx"
                        ],
                        "items": {
                          "type": "string"
                        }
                      }
                    }
                  },
                  "merchants": {
                    "type": "array",
                    "description": "merchant ID for which the payout is being queried",
                    "default": [
                      "599242"
                    ],
                    "items": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"object\": \"list\",\n    \"live_mode\": false,\n    \"api_version\": \"V2\",\n    \"count\": 1,\n    \"has_more\": false,\n    \"payouts\": [\n        {\n            \"id\": \"payout_xxxx\",\n            \"status\": \"PAID_OUT\",\n            \"date\": 1722781680000,\n            \"amount\": 1000,\n            \"currency\": \"AED\",\n            \"merchant_id\": \"599242\",\n            \"wallet\": {\n                \"id\": \"xxxx\",\n                \"legacy_id\": \"xxxx\",\n                \"country\": \"AE\",\n                \"bank\": {\n                    \"id\": \"xx\",\n                    \"country\": \"AE\",\n                    \"name\": \"xxx\",\n                    \"swift\": \"xxxx\",\n                    \"beneficiary\": {\n                        \"name\": \"John Doe\",\n                        \"iban\": \"xxxxxx\"\n                    }\n                }\n            },\n            \"settlements_available\": true,\n            \"bank_reference\": \"\"\n        }\n    ]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "object": {
                      "type": "string",
                      "example": "list"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "api_version": {
                      "type": "string",
                      "example": "V2"
                    },
                    "count": {
                      "type": "integer",
                      "example": 1,
                      "default": 0
                    },
                    "has_more": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "payouts": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "example": "payout_xxxx"
                          },
                          "status": {
                            "type": "string",
                            "example": "PAID_OUT"
                          },
                          "date": {
                            "type": "integer",
                            "example": 1722781680000,
                            "default": 0
                          },
                          "amount": {
                            "type": "integer",
                            "example": 1000,
                            "default": 0
                          },
                          "currency": {
                            "type": "string",
                            "example": "AED"
                          },
                          "merchant_id": {
                            "type": "string",
                            "example": "599242"
                          },
                          "wallet": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "xxxx"
                              },
                              "legacy_id": {
                                "type": "string",
                                "example": "xxxx"
                              },
                              "country": {
                                "type": "string",
                                "example": "AE"
                              },
                              "bank": {
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "example": "xx"
                                  },
                                  "country": {
                                    "type": "string",
                                    "example": "AE"
                                  },
                                  "name": {
                                    "type": "string",
                                    "example": "xxx"
                                  },
                                  "swift": {
                                    "type": "string",
                                    "example": "xxxx"
                                  },
                                  "beneficiary": {
                                    "type": "object",
                                    "properties": {
                                      "name": {
                                        "type": "string",
                                        "example": "John Doe"
                                      },
                                      "iban": {
                                        "type": "string",
                                        "example": "xxxxxx"
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "settlements_available": {
                            "type": "boolean",
                            "example": true,
                            "default": true
                          },
                          "bank_reference": {
                            "type": "string",
                            "example": ""
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/list-payouts.md -->

---
updatedAt: 2025-06-12T00:07:08.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List All Payouts

This endpoint returns a list of all previous payouts, with the most recent payouts appearing first.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "payout.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/payouts"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_GM34ihbYXa8wcKjqenoQFHS2"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "summary": "List All Payouts",
        "description": "This endpoint returns a list of all previous payouts, with the most recent payouts appearing first.",
        "operationId": "list-payouts",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "period": {
                    "type": "object",
                    "description": "Required date range for the payouts list",
                    "properties": {
                      "date": {
                        "type": "object",
                        "description": "Required date range for the payout list",
                        "properties": {
                          "from": {
                            "type": "string",
                            "description": "From date, Measured in Unix Epoch Timestamp (milliseconds)",
                            "default": "1722160390000"
                          },
                          "to": {
                            "type": "string",
                            "description": "To date (charge created date), Measured in Unix Epoch Timestamp (milliseconds)",
                            "default": "1722505990000"
                          }
                        }
                      }
                    }
                  },
                  "merchants": {
                    "type": "array",
                    "description": "List of merchant IDs for which the payouts are being queried",
                    "default": [
                      "599242"
                    ],
                    "items": {
                      "type": "string"
                    }
                  },
                  "payouts": {
                    "type": "object",
                    "description": "Filter criteria for the payouts",
                    "properties": {
                      "payout_id": {
                        "type": "array",
                        "description": "The specific payout ID you want to retrieve",
                        "default": [
                          "payout_xxxx"
                        ],
                        "items": {
                          "type": "string"
                        }
                      }
                    }
                  },
                  "order_by": {
                    "type": "string",
                    "description": "Applying the sorting based on",
                    "default": "date"
                  },
                  "limit": {
                    "type": "integer",
                    "description": "The maximum number of payouts to return in a single call. Default: 25; Maximum: 50.",
                    "default": 25,
                    "format": "int32"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"object\": \"list\",\n    \"live_mode\": false,\n    \"api_version\": \"V2\",\n    \"count\": 1,\n    \"has_more\": false,\n    \"payouts\": [\n        {\n            \"id\": \"payout_xxxx\",\n            \"status\": \"PAID_OUT\",\n            \"date\": 1722781680000,\n            \"amount\": 300,\n            \"currency\": \"AED\",\n            \"merchant_id\": \"599242\",\n            \"wallet\": {\n                \"id\": \"xxxx\",\n                \"legacy_id\": \"xxxx\",\n                \"country\": \"QA\",\n                \"bank\": {\n                    \"id\": \"xx\",\n                    \"country\": \"xx\",\n                    \"name\": \"xxxx\",\n                    \"swift\": \"xxxx\",\n                    \"beneficiary\": {\n                        \"name\": \"xxxx\",\n                        \"iban\": \"xxxx\"\n                    }\n                }\n            },\n            \"settlements_available\": true,\n            \"bank_reference\": \"\"\n        },\n      {\n            \"id\": \"payout_xxxx\",\n            \"status\": \"PAID_OUT\",\n            \"date\": 1722781680000,\n            \"amount\": 600,\n            \"currency\": \"AED\",\n            \"merchant_id\": \"599242\",\n            \"wallet\": {\n                \"id\": \"xxxx\",\n                \"legacy_id\": \"xxxx\",\n                \"country\": \"QA\",\n                \"bank\": {\n                    \"id\": \"xx\",\n                    \"country\": \"xx\",\n                    \"name\": \"xxxx\",\n                    \"swift\": \"xxxx\",\n                    \"beneficiary\": {\n                        \"name\": \"xxxx\",\n                        \"iban\": \"xxxx\"\n                    }\n                }\n            },\n            \"settlements_available\": true,\n            \"bank_reference\": \"\"\n        }\n    ]\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "object": {
                      "type": "string",
                      "example": "list"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "api_version": {
                      "type": "string",
                      "example": "V2"
                    },
                    "count": {
                      "type": "integer",
                      "example": 1,
                      "default": 0
                    },
                    "has_more": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "payouts": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "example": "payout_xxxx"
                          },
                          "status": {
                            "type": "string",
                            "example": "PAID_OUT"
                          },
                          "date": {
                            "type": "integer",
                            "example": 1722781680000,
                            "default": 0
                          },
                          "amount": {
                            "type": "integer",
                            "example": 300,
                            "default": 0
                          },
                          "currency": {
                            "type": "string",
                            "example": "AED"
                          },
                          "merchant_id": {
                            "type": "string",
                            "example": "599242"
                          },
                          "wallet": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "xxxx"
                              },
                              "legacy_id": {
                                "type": "string",
                                "example": "xxxx"
                              },
                              "country": {
                                "type": "string",
                                "example": "QA"
                              },
                              "bank": {
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string",
                                    "example": "xx"
                                  },
                                  "country": {
                                    "type": "string",
                                    "example": "xx"
                                  },
                                  "name": {
                                    "type": "string",
                                    "example": "xxxx"
                                  },
                                  "swift": {
                                    "type": "string",
                                    "example": "xxxx"
                                  },
                                  "beneficiary": {
                                    "type": "object",
                                    "properties": {
                                      "name": {
                                        "type": "string",
                                        "example": "xxxx"
                                      },
                                      "iban": {
                                        "type": "string",
                                        "example": "xxxx"
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "settlements_available": {
                            "type": "boolean",
                            "example": true,
                            "default": true
                          },
                          "bank_reference": {
                            "type": "string",
                            "example": ""
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/download-payouts.md -->

---
updatedAt: 2025-06-12T00:07:09.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Download Payouts

This endpoint allows you to download the payouts with detailed information for each payout. The response returned is a zip file contains all the details of the payout such as the charges, refunds, payout summary, dispute and released dispute. Here is an example of the [folder](https://drive.google.com/drive/folders/1D5YTG5ZucN8urWquzbh7rtEt3IeoLWgi?usp=sharing).

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "payout.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/payouts"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_GM34ihbYXa8wcKjqenoQFHS2"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/download": {
      "post": {
        "summary": "Download Payouts",
        "description": "This endpoint allows you to download the payouts with detailed information for each payout. The response returned is a zip file contains all the details of the payout such as the charges, refunds, payout summary, dispute and released dispute. Here is an example of the [folder](https://drive.google.com/drive/folders/1D5YTG5ZucN8urWquzbh7rtEt3IeoLWgi?usp=sharing).",
        "operationId": "download-payouts",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "merchants": {
                    "type": "array",
                    "description": "List of merchant IDs for which the charges are being queried",
                    "default": [
                      "599424"
                    ],
                    "items": {
                      "type": "string"
                    }
                  },
                  "payouts": {
                    "type": "object",
                    "description": "Retrieve charges based on payouts",
                    "properties": {
                      "payout_id": {
                        "type": "array",
                        "description": "The specific payout ID you want to retrieve",
                        "default": [
                          "payout_xxxx"
                        ],
                        "items": {
                          "type": "string"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "text/plain": {
                "examples": {
                  "Result": {
                    "value": "{}payout_id,settlement_id,charge_id,currency,amount,status,authorization_id,status_code,status_message,gateway_code,gateway_message,issuer_code,issuer_message,charge_date,capture_date,post_date,settlement_date,payout_date,track_id,reference_gateway,reference_acquirer,reference_transaction,reference_order,receipt,customer_id,customer_name,customer_phone_code,customer_phone,customer_email,first_eight,last_four,issuer_country,payment_method,payment_scheme,payment_type,merchant_id,product,post_currency,post_amount,fee,fee_vat,net_amount,metadata_1,metadata_2,metadata_3,metadata_4,metadata_5\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:43 AM,28/07/2024 12:44 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 10:33 AM,28/07/2024 10:35 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,MASTERCARD,MASTERCARD,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:50 AM,28/07/2024 11:52 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:58 AM,28/07/2024 11:59 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,VISA,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:02 PM,28/07/2024 12:03 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:12 PM,28/07/2024 12:13 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:16 PM,28/07/2024 12:16 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 01:38 PM,28/07/2024 01:38 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:50 PM,28/07/2024 02:50 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:57 PM,28/07/2024 02:57 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 03:00 PM,28/07/2024 03:00 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:25 PM,28/07/2024 06:26 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,950.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:28 PM,28/07/2024 06:28 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,950.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:39 PM,28/07/2024 07:39 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:41 PM,28/07/2024 07:42 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,"
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/lead.md -->

---
updatedAt: 2025-07-31T08:59:07.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Lead

The section will describe the lead API overview, request and response model.

The Lead API facilitates the creation of leads and the merchant onboarding process by enabling the efficient submission and validation of essential KYC details. By using this API, businesses can efficiently manage and automate the initial steps of onboarding new merchants or clients.

## Benefits for Businesses:

* **Improved Onboarding Speed:** By streamlining the lead creation and KYC submission processes, businesses can onboard merchants more quickly, reducing the time to revenue.
* **Regulatory Compliance:** The API ensures that all KYC information is collected in accordance with regulatory requirements, helping businesses avoid penalties and legal issues.
* **Scalability:** The Lead API can handle large volumes of leads and onboarding requests, making it suitable for businesses of all sizes.

## Key Considerations:

* **Unique entity Information:** Each lead should be associated with a unique legal entity
* **Distinct Email Addresses:** Please ensure to provide a unique email address for each lead.
* **Separate Brand details:** When onboarding multiple merchants or clients, it's essential to provide unique brand information for each submission.
* **Mandatory Field:** Treat the National ID as a mandatory field for all Saudi merchants. The Lead API submission should be configured to reject any submission for Saudi merchants that lacks a valid National ID. This helps in maintaining compliance with local regulations and prevents incomplete data submissions.

## Segment Keys

Tap will generate keys (Public Key - Secret Key) for your segment:

* Segment must use the secret key in case of any direct API call.
* Segment must use the public key in the integration with connect SDK.

## Files API

Before passing any files to the Lead API, you must create them using the TAP [Files API.](files) The Files API enables you to upload and manage the files associated with the lead.

## Lead API

Once you have the segment keys and any required files in place, you can use the Lead API to send the merchant information and initiate the onboarding process.

POST <https://api.tap.company/v3/connect/lead>


---
<!-- https://developers.tap.company/reference/create-a-lead-v3.md -->

---
updatedAt: 2025-12-11T11:21:17.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Lead (Merchant)

This is version 3 endpoint to create a lead and the newest. Use this key to call this API with success response sk_test_qdiChYK2reTf4AByvS8Wkx9H

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "lead-new.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v3/lead"
    }
  ],
  "security": [],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Lead",
        "description": "This is version 3 endpoint to create a lead and the newest. Use this key to call this API with success response sk_test_qdiChYK2reTf4AByvS8Wkx9H",
        "operationId": "create-a-lead-v3",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "country"
                ],
                "properties": {
                  "country": {
                    "type": "string",
                    "description": "Base country of the busines in ISO2",
                    "default": "AE"
                  },
                  "brand": {
                    "type": "object",
                    "description": "Information about the brand associated with this lead",
                    "properties": {
                      "name": {
                        "type": "array",
                        "description": "Array representing the brand names in multiple languages.",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "description": "The brand name in a specific language. Must have a minimum of 3 characters.",
                              "default": "brandName"
                            },
                            "lang": {
                              "type": "string",
                              "description": "The language code for the brand name (e.g., en, ar).",
                              "default": "en"
                            }
                          },
                          "required": [
                            "text",
                            "lang"
                          ],
                          "type": "object"
                        }
                      },
                      "logo": {
                        "type": "string",
                        "description": "File ID for the brand logo."
                      },
                      "channel_services": {
                        "type": "array",
                        "description": "Array of sales channels associated with this brand",
                        "items": {
                          "properties": {
                            "channel": {
                              "type": "string",
                              "description": "The brand's sales channel. Accepted values are: Website, Twitter, Instagram, iOS, Android, Call center, Linkedin, Physical store",
                              "default": "website"
                            },
                            "address": {
                              "type": "string",
                              "description": "The brand channel's address.",
                              "default": "https://example.company"
                            }
                          },
                          "type": "object"
                        }
                      },
                      "segment": {
                        "type": "object",
                        "description": "Information about the brand segment associated withj t",
                        "properties": {
                          "type": {
                            "type": "object",
                            "description": "Information about the specific business the brand operates within.",
                            "properties": {
                              "code": {
                                "type": "string",
                                "description": "The business segment type code, which must be one of the accepted values (e.g., \"non_profit\").",
                                "default": "non_profit"
                              }
                            }
                          },
                          "team": {
                            "type": "object",
                            "description": "Information about the team responsible for managing the segment of the brand.",
                            "properties": {
                              "code": {
                                "type": "string",
                                "description": "The segment team size code, which must be one of the accepted values (e.g., small).",
                                "default": "small"
                              }
                            }
                          }
                        }
                      },
                      "terms": {
                        "type": "array",
                        "description": "the terms details of the business",
                        "items": {
                          "properties": {
                            "term": {
                              "type": "string",
                              "description": "The agreement type. Accepted values are: general, chargeback, refund",
                              "default": "general"
                            },
                            "agree": {
                              "type": "boolean",
                              "description": "Boolean indicating if the term has been agreed to.",
                              "default": true
                            }
                          },
                          "type": "object"
                        }
                      },
                      "operations": {
                        "type": "object",
                        "properties": {}
                      }
                    }
                  },
                  "users": {
                    "type": "array",
                    "description": "Information about the user associated with this lead",
                    "items": {
                      "properties": {
                        "name": {
                          "type": "array",
                          "description": "Information about the name associated with this lead",
                          "items": {
                            "properties": {
                              "lang": {
                                "type": "string",
                                "description": "The language code for the user's name.",
                                "default": "en"
                              },
                              "title": {
                                "type": "string",
                                "description": "The user's title (e.g., \"Mr.\", \"Mrs.\").",
                                "default": "Mr."
                              },
                              "first": {
                                "type": "string",
                                "description": "The user's first name.",
                                "default": "John"
                              },
                              "middle": {
                                "type": "string",
                                "description": "The user's middle name.",
                                "default": "Bob"
                              },
                              "last": {
                                "type": "string",
                                "description": "The user's last name.",
                                "default": "Doe"
                              }
                            },
                            "type": "object"
                          }
                        },
                        "contact": {
                          "type": "object",
                          "description": "Information about the user's contact details associated with this lead",
                          "properties": {
                            "email": {
                              "type": "array",
                              "description": "Information about the user's emails associated with this lead",
                              "items": {
                                "properties": {
                                  "address": {
                                    "type": "string",
                                    "description": "The user's email address.",
                                    "default": "test@tap.com"
                                  },
                                  "primary": {
                                    "type": "boolean",
                                    "description": "Boolean indicating if the email is primary.",
                                    "default": true
                                  }
                                },
                                "type": "object"
                              }
                            },
                            "phone": {
                              "type": "array",
                              "description": "Information about the user's phone numbers associated with this lead",
                              "items": {
                                "properties": {
                                  "country_code": {
                                    "type": "string",
                                    "description": "The user's phone country code",
                                    "default": "971"
                                  },
                                  "number": {
                                    "type": "string",
                                    "description": "user's phone number without the country code.",
                                    "default": "1234567"
                                  },
                                  "primary": {
                                    "type": "boolean",
                                    "description": "Boolean indicating if the phone number is primary.",
                                    "default": true
                                  }
                                },
                                "type": "object"
                              }
                            }
                          }
                        },
                        "phone": {
                          "type": "array",
                          "description": "Information about the user's phone details associated with this lead",
                          "items": {
                            "properties": {
                              "country_code": {
                                "type": "string",
                                "description": "The user's phone country code",
                                "default": "971"
                              },
                              "number": {
                                "type": "string",
                                "description": "user's phone number without the country code.",
                                "default": "1234567"
                              },
                              "primary": {
                                "type": "boolean",
                                "description": "Boolean indicating if the phone number is primary.",
                                "default": true
                              }
                            },
                            "type": "object"
                          }
                        },
                        "identification": {
                          "type": "object",
                          "description": "Information about the user's identification associated with this lead.",
                          "properties": {
                            "nationality": {
                              "type": "string",
                              "description": "Specifies the user's nationality using two-character ISO code (e.g., SA for Saudi Arabia).",
                              "default": "SA"
                            },
                            "number": {
                              "type": "string",
                              "description": "The user's ID number.",
                              "default": "123456"
                            },
                            "type": {
                              "type": "string",
                              "description": "The user's identification type. valid values are: national_id, passport, iqamah, gcc_national_id",
                              "default": "national_id"
                            },
                            "country": {
                              "type": "string",
                              "description": "Specifies the user's identification country using a two-character ISO code (e.g., SA for Saudi Arabia).",
                              "default": "SA"
                            }
                          }
                        },
                        "birth": {
                          "type": "object",
                          "description": "Information about the user's birth details associated with this lead.",
                          "properties": {
                            "country": {
                              "type": "string",
                              "description": "The country of the user's birth."
                            },
                            "city": {
                              "type": "string",
                              "description": "The city of the user's birth."
                            },
                            "date": {
                              "type": "string",
                              "description": "user's birth date in the format YYYY-MM-DD."
                            }
                          }
                        },
                        "primary": {
                          "type": "boolean",
                          "description": "Boolean indicating if this user is the primary user.",
                          "default": true
                        }
                      },
                      "type": "object"
                    }
                  },
                  "entity": {
                    "type": "object",
                    "description": "Information about the entity associated with this lead",
                    "properties": {
                      "legal_name": {
                        "type": "array",
                        "description": "Information about the entity name associated with this lead.",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "description": "The legal name of the entity in a specific language."
                            },
                            "lang": {
                              "type": "string",
                              "description": "The language code for the entity's legal name."
                            }
                          },
                          "type": "object"
                        }
                      },
                      "tax": {
                        "type": "object",
                        "description": "Information about the entity's tax associated with this lead.",
                        "properties": {
                          "number": {
                            "type": "string",
                            "description": "The Entity's tax number"
                          },
                          "issuing_date": {
                            "type": "string",
                            "description": "The Entity's tax issuing date in the format YYYY-MM-DD",
                            "format": "date"
                          },
                          "expiry_date": {
                            "type": "string",
                            "description": "The entity tax's expiry date in the format YYYY-MM-DD"
                          },
                          "documents": {
                            "type": "array",
                            "description": "Information about the entity's tax documents associated with this lead.",
                            "items": {
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "description": "The tax document's name",
                                  "default": "Tax_document"
                                },
                                "number": {
                                  "type": "string",
                                  "description": "The tax document's number",
                                  "default": "12435678912"
                                },
                                "issuing_country": {
                                  "type": "string",
                                  "description": "The tax document's issuing country in a 2-character ISO format",
                                  "default": "SA"
                                },
                                "issuing_date": {
                                  "type": "string",
                                  "description": "The tax document's issuing date",
                                  "default": "2019-07-09"
                                },
                                "expiry_date": {
                                  "type": "string",
                                  "description": "The tax document's expiry date",
                                  "default": "2021-07-09"
                                },
                                "images": {
                                  "type": "array",
                                  "description": "The tax document's files. Extracted from the Files API",
                                  "default": [],
                                  "items": {
                                    "type": "string"
                                  }
                                }
                              },
                              "type": "object"
                            }
                          }
                        }
                      },
                      "carries_a_license": {
                        "type": "boolean",
                        "description": "Indicates if the entity is licensed or not.",
                        "default": true
                      },
                      "license": {
                        "type": "object",
                        "description": "Information about the entity license associated with this lead.",
                        "properties": {
                          "number": {
                            "type": "string",
                            "description": "The license number associated with the entity.",
                            "default": "1234567"
                          },
                          "country": {
                            "type": "string",
                            "description": "The country where the license was issued.",
                            "default": "AE"
                          },
                          "type": {
                            "type": "string",
                            "description": "Indicates the license type; accepted values are Establishment, Trust, Partnership, LLC, JSC, Foreign JSC Branch, Mix LLC, Foreign LLC, GCC Partnership, GCC LLC, GCC JSC, Foreign LLC Branch, Profession LLC, and Freelancer.",
                            "default": "LLC"
                          },
                          "documents": {
                            "type": "array",
                            "description": "Information about the entity's license documents associated with this lead.",
                            "items": {
                              "properties": {
                                "type": {
                                  "type": "string",
                                  "description": "The type of document (e.g., \"commercial_registration\").",
                                  "default": "commercial_registration"
                                },
                                "number": {
                                  "type": "string",
                                  "description": "The license document number.",
                                  "default": "12345678"
                                },
                                "issuing_country": {
                                  "type": "string",
                                  "description": "The country where the document was issued.",
                                  "default": "AE"
                                },
                                "issuing_date": {
                                  "type": "string",
                                  "description": "The issuing date of the license document in the format YYYY-MM-DD.",
                                  "default": "2021-01-01"
                                },
                                "expiry_date": {
                                  "type": "string",
                                  "description": "The expiry date of the license document in the format YYYY-MM-DD.",
                                  "default": "2030-01-01"
                                },
                                "image": {
                                  "type": "string",
                                  "description": "The file name of the uploaded license document."
                                }
                              },
                              "type": "object"
                            }
                          }
                        }
                      }
                    }
                  },
                  "wallet": {
                    "type": "object",
                    "description": "Information about the wallet associated with this lead",
                    "properties": {
                      "currency": {
                        "type": "string",
                        "description": "The currency of the wallet, which should be supported for the country (e.g., SAR,USD).",
                        "default": "AED"
                      },
                      "country": {
                        "type": "string",
                        "description": "The country where the wallet is based using a two-character ISO code.(e.g., \"SA\" for Saudi Arabia)."
                      },
                      "name": {
                        "type": "array",
                        "description": "Information about the wallet name associated with this lead.",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "description": "The wallet display name text.",
                              "default": "walletName"
                            },
                            "lang": {
                              "type": "string",
                              "description": "The language code for the wallet display name.",
                              "default": "en"
                            }
                          },
                          "type": "object"
                        }
                      },
                      "linked_financial_account": {
                        "type": "object",
                        "description": "Information about the linked financial account associated with this lead.",
                        "properties": {
                          "bank": {
                            "type": "object",
                            "description": "Information about the linked account's bank associated with this lead.",
                            "properties": {
                              "account": {
                                "type": "object",
                                "description": "Information about the wallet is linked account associated with this lead.",
                                "properties": {
                                  "name": {
                                    "type": "string",
                                    "description": "The name of the beneficiary.",
                                    "default": "John"
                                  },
                                  "number": {
                                    "type": "string",
                                    "description": "The bank account number.",
                                    "default": "123456789"
                                  },
                                  "swift": {
                                    "type": "string",
                                    "description": "The bank's SWIFT code.",
                                    "default": "AEXXXXXX"
                                  },
                                  "iban": {
                                    "type": "string",
                                    "description": "The beneficiary's IBAN.",
                                    "default": "AE123456789012345"
                                  }
                                }
                              },
                              "brand": {
                                "type": "object",
                                "description": "Information about the linked account's bank brand associated with this lead.",
                                "properties": {
                                  "name": {
                                    "type": "object",
                                    "description": "Information about the linked account's bank brand",
                                    "properties": {
                                      "text": {
                                        "type": "string",
                                        "description": "The name of the bank in a specific language."
                                      },
                                      "lang": {
                                        "type": "string",
                                        "description": "The language code for the bank's name."
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      },
                      "bank": {
                        "type": "object",
                        "description": "Information about the bank associated with this lead.",
                        "properties": {
                          "documents": {
                            "type": "object",
                            "description": "Information about the wallet's bank documents associated with this lead.",
                            "properties": {
                              "type": {
                                "type": "string",
                                "description": "The document type for the bank statement or IBAN certificate (e.g., \"bank_statement\")."
                              },
                              "number": {
                                "type": "string",
                                "description": "The document number for the bank statement or IBAN certificate."
                              },
                              "issuing_country": {
                                "type": "string",
                                "description": "The issuing country of the bank document."
                              },
                              "issuing_date": {
                                "type": "string",
                                "description": "The issuing date of the bank document."
                              },
                              "images": {
                                "type": "string",
                                "description": "An array of uploaded files for the bank statement or IBAN certificate."
                              }
                            }
                          }
                        }
                      }
                    }
                  },
                  "merchant": {
                    "type": "object",
                    "description": "Merchant platform and/or payment provider details",
                    "properties": {
                      "payment_provider": {
                        "type": "object",
                        "description": "Information about the payment provider associated with this brand",
                        "properties": {
                          "technology": {
                            "type": "object",
                            "description": "Object associated with the payment provider technology.",
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "The technology ID associated with this payment provider."
                              }
                            }
                          },
                          "institution": {
                            "type": "object",
                            "description": "Object associated with the payment provider institution.",
                            "properties": {
                              "id": {
                                "type": "string",
                                "description": "The payment institution ID associated with this lead."
                              }
                            }
                          }
                        }
                      },
                      "development_house": {
                        "type": "object",
                        "description": "Information about the development house associated with this lead.",
                        "properties": {
                          "id": {
                            "type": "string",
                            "description": "The development house ID associated with this lead."
                          }
                        }
                      },
                      "platforms": {
                        "type": "array",
                        "description": "Information about the platforms associated with this lead.",
                        "items": {
                          "properties": {
                            "id": {
                              "type": "string",
                              "description": "The platform ID linked to the lead."
                            }
                          },
                          "type": "object"
                        }
                      }
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "The set of key-value pairs that you can attach to an object. This can be useful for storing additional information in a structured format.",
                    "properties": {
                      "udf": {
                        "type": "string"
                      }
                    }
                  },
                  "post": {
                    "type": "object",
                    "description": "The URL for posting updates",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "Endpoint where connect will push the data to",
                        "default": "https://www.example.com/postURL"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"id\": \"led_xxxx\",\n  \"brand\": {\n    \"name\": {\n      \"en\": \"merchantNameEn\",\n      \"ar\": \"merchantNameAr\"\n    },\n    \"logo\": \"file_656848322076980748\",\n    \"operations\": {\n      \"sales\": {\n        \"period\": \"monthly\",\n        \"range\": {\n          \"from\": \"10000\",\n          \"to\": \"80000\"\n        },\n        \"currency\": \"AED\"\n      }\n    },\n    \"channel_services\": [\n      {\n        \"channel\": \"website\",\n        \"address\": \"https://www.website.company/\"\n      },\n      {\n        \"channel\": \"website\",\n        \"address\": \"https://www.website.company/\"\n      }\n    ]\n  },\n  \"entity\": {\n    \"country\": \"AE\",\n    \"is_licensed\": true,\n    \"license\": {\n      \"number\": \"1010000000\",\n      \"country\": \"AE\",\n      \"type\": \"commercial_registration\"\n    },\n    \"tax\": {\n      \"number\": \"123456789\",\n      \"issuing_date\": \"2022-01-01\",\n      \"expiry_date\": \"2025-01-01\"\n    }\n  },\n  \"wallet\": {\n    \"bank\": {\n      \"name\": \"ADIB\",\n      \"account\": {\n        \"name\": \"ABC\",\n        \"number\": \"77777777777\",\n        \"swift\": \"77777777777\",\n        \"iban\": \"SA000000000000000009\"\n      }\n    }\n  },\n  \"user\": {\n    \"name\": {\n      \"lang\": \"en\",\n      \"title\": \"Mr\",\n      \"first\": \"John\",\n      \"last\": \"Doe\"\n    },\n    \"nationality\": \"AE\",\n    \"identification\": {\n      \"number\": \"00000000\",\n      \"type\": \"national_id\",\n      \"issuer\": \"AE\"\n    },\n    \"birth\": {\n      \"country\": \"AE\",\n      \"city\": \"Dubai\",\n      \"date\": \"1990-01-01\"\n    },\n    \"primary\": true\n  },\n  \"post\": {\n    \"url\": \"https://merchant.company/post_url\"\n  },\n  \"metadata\": {\n    \"param1\": \"value\"\n  },\n  \"reference_lead_id\": \"xxx\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "led_xxxx"
                    },
                    "brand": {
                      "type": "object",
                      "properties": {
                        "name": {
                          "type": "object",
                          "properties": {
                            "en": {
                              "type": "string",
                              "example": "merchantNameEn"
                            },
                            "ar": {
                              "type": "string",
                              "example": "merchantNameAr"
                            }
                          }
                        },
                        "logo": {
                          "type": "string",
                          "example": "file_656848322076980748"
                        },
                        "operations": {
                          "type": "object",
                          "properties": {
                            "sales": {
                              "type": "object",
                              "properties": {
                                "period": {
                                  "type": "string",
                                  "example": "monthly"
                                },
                                "range": {
                                  "type": "object",
                                  "properties": {
                                    "from": {
                                      "type": "string",
                                      "example": "10000"
                                    },
                                    "to": {
                                      "type": "string",
                                      "example": "80000"
                                    }
                                  }
                                },
                                "currency": {
                                  "type": "string",
                                  "example": "AED"
                                }
                              }
                            }
                          }
                        },
                        "channel_services": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "channel": {
                                "type": "string",
                                "example": "website"
                              },
                              "address": {
                                "type": "string",
                                "example": "https://www.website.company/"
                              }
                            }
                          }
                        }
                      }
                    },
                    "entity": {
                      "type": "object",
                      "properties": {
                        "country": {
                          "type": "string",
                          "example": "AE"
                        },
                        "is_licensed": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "license": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "example": "1010000000"
                            },
                            "country": {
                              "type": "string",
                              "example": "AE"
                            },
                            "type": {
                              "type": "string",
                              "example": "commercial_registration"
                            }
                          }
                        },
                        "tax": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "example": "123456789"
                            },
                            "issuing_date": {
                              "type": "string",
                              "example": "2022-01-01"
                            },
                            "expiry_date": {
                              "type": "string",
                              "example": "2025-01-01"
                            }
                          }
                        }
                      }
                    },
                    "wallet": {
                      "type": "object",
                      "properties": {
                        "bank": {
                          "type": "object",
                          "properties": {
                            "name": {
                              "type": "string",
                              "example": "ADIB"
                            },
                            "account": {
                              "type": "object",
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "example": "ABC"
                                },
                                "number": {
                                  "type": "string",
                                  "example": "77777777777"
                                },
                                "swift": {
                                  "type": "string",
                                  "example": "77777777777"
                                },
                                "iban": {
                                  "type": "string",
                                  "example": "SA000000000000000009"
                                }
                              }
                            }
                          }
                        }
                      }
                    },
                    "user": {
                      "type": "object",
                      "properties": {
                        "name": {
                          "type": "object",
                          "properties": {
                            "lang": {
                              "type": "string",
                              "example": "en"
                            },
                            "title": {
                              "type": "string",
                              "example": "Mr"
                            },
                            "first": {
                              "type": "string",
                              "example": "John"
                            },
                            "last": {
                              "type": "string",
                              "example": "Doe"
                            }
                          }
                        },
                        "nationality": {
                          "type": "string",
                          "example": "AE"
                        },
                        "identification": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "example": "00000000"
                            },
                            "type": {
                              "type": "string",
                              "example": "national_id"
                            },
                            "issuer": {
                              "type": "string",
                              "example": "AE"
                            }
                          }
                        },
                        "birth": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string",
                              "example": "AE"
                            },
                            "city": {
                              "type": "string",
                              "example": "Dubai"
                            },
                            "date": {
                              "type": "string",
                              "example": "1990-01-01"
                            }
                          }
                        },
                        "primary": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        }
                      }
                    },
                    "post": {
                      "type": "object",
                      "properties": {
                        "url": {
                          "type": "string",
                          "example": "https://merchant.company/post_url"
                        }
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "properties": {
                        "param1": {
                          "type": "string",
                          "example": "value"
                        }
                      }
                    },
                    "reference_lead_id": {
                      "type": "string",
                      "example": "xxx"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/retrieve-a-lead.md -->

---
updatedAt: 2026-10-09T07:46:07.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Retrieve a Lead

This endpoint retrieves the details of a lead that was previously created.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "lead.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v3/lead"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_GM34ihbYXa8wcKjqenoQFHS2"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{lead_id}": {
      "get": {
        "summary": "Retrieve a Lead",
        "description": "This endpoint retrieves the details of a lead that was previously created.",
        "operationId": "retrieve-a-lead",
        "parameters": [
          {
            "name": "lead_id",
            "in": "path",
            "description": "The ID of the Lead which needs to be retrieved.",
            "schema": {
              "type": "string",
              "default": "led_xxxx"
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n  \"id\": \"led_xxxx\",\n  \"brand\": {\n    \"name\": {\n      \"en\": \"merchantNameEn\",\n      \"ar\": \"merchantNameAr\"\n    },\n    \"logo\": \"file_656848322076980748\",\n    \"operations\": {\n      \"sales\": {\n        \"period\": \"monthly\",\n        \"range\": {\n          \"from\": \"10000\",\n          \"to\": \"80000\"\n        },\n        \"currency\": \"AED\"\n      }\n    },\n    \"channel_services\": [\n      {\n        \"channel\": \"website\",\n        \"address\": \"https://www.website.company/\"\n      },\n      {\n        \"channel\": \"website\",\n        \"address\": \"https://www.website.company/\"\n      }\n    ]\n  },\n  \"entity\": {\n    \"country\": \"AE\",\n    \"is_licensed\": true,\n    \"license\": {\n      \"number\": \"1010000000\",\n      \"country\": \"AE\",\n      \"type\": \"commercial_registration\"\n    },\n    \"tax\": {\n      \"number\": \"123456789\",\n      \"issuing_date\": \"2022-01-01\",\n      \"expiry_date\": \"2025-01-01\"\n    }\n  },\n  \"wallet\": {\n    \"bank\": {\n      \"name\": \"ADIB\",\n      \"account\": {\n        \"name\": \"ABC\",\n        \"number\": \"77777777777\",\n        \"swift\": \"77777777777\",\n        \"iban\": \"SA000000000000000009\"\n      }\n    }\n  },\n  \"user\": {\n    \"name\": {\n      \"lang\": \"en\",\n      \"title\": \"Mr\",\n      \"first\": \"John\",\n      \"last\": \"Doe\"\n    },\n    \"nationality\": \"AE\",\n    \"identification\": {\n      \"number\": \"00000000\",\n      \"type\": \"national_id\",\n      \"issuer\": \"AE\"\n    },\n    \"birth\": {\n      \"country\": \"AE\",\n      \"city\": \"Dubai\",\n      \"date\": \"1990-01-01\"\n    },\n    \"primary\": true\n  },\n  \"post\": {\n    \"url\": \"https://merchant.company/post_url\"\n  },\n  \"metadata\": {\n    \"param1\": \"value\"\n  },\n  \"reference_lead_id\": \"xxx\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "led_xxxx"
                    },
                    "brand": {
                      "type": "object",
                      "properties": {
                        "name": {
                          "type": "object",
                          "properties": {
                            "en": {
                              "type": "string",
                              "example": "merchantNameEn"
                            },
                            "ar": {
                              "type": "string",
                              "example": "merchantNameAr"
                            }
                          }
                        },
                        "logo": {
                          "type": "string",
                          "example": "file_656848322076980748"
                        },
                        "operations": {
                          "type": "object",
                          "properties": {
                            "sales": {
                              "type": "object",
                              "properties": {
                                "period": {
                                  "type": "string",
                                  "example": "monthly"
                                },
                                "range": {
                                  "type": "object",
                                  "properties": {
                                    "from": {
                                      "type": "string",
                                      "example": "10000"
                                    },
                                    "to": {
                                      "type": "string",
                                      "example": "80000"
                                    }
                                  }
                                },
                                "currency": {
                                  "type": "string",
                                  "example": "AED"
                                }
                              }
                            }
                          }
                        },
                        "channel_services": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "channel": {
                                "type": "string",
                                "example": "website"
                              },
                              "address": {
                                "type": "string",
                                "example": "https://www.website.company/"
                              }
                            }
                          }
                        }
                      }
                    },
                    "entity": {
                      "type": "object",
                      "properties": {
                        "country": {
                          "type": "string",
                          "example": "AE"
                        },
                        "is_licensed": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "license": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "example": "1010000000"
                            },
                            "country": {
                              "type": "string",
                              "example": "AE"
                            },
                            "type": {
                              "type": "string",
                              "example": "commercial_registration"
                            }
                          }
                        },
                        "tax": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "example": "123456789"
                            },
                            "issuing_date": {
                              "type": "string",
                              "example": "2022-01-01"
                            },
                            "expiry_date": {
                              "type": "string",
                              "example": "2025-01-01"
                            }
                          }
                        }
                      }
                    },
                    "wallet": {
                      "type": "object",
                      "properties": {
                        "bank": {
                          "type": "object",
                          "properties": {
                            "name": {
                              "type": "string",
                              "example": "ADIB"
                            },
                            "account": {
                              "type": "object",
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "example": "ABC"
                                },
                                "number": {
                                  "type": "string",
                                  "example": "77777777777"
                                },
                                "swift": {
                                  "type": "string",
                                  "example": "77777777777"
                                },
                                "iban": {
                                  "type": "string",
                                  "example": "SA000000000000000009"
                                }
                              }
                            }
                          }
                        }
                      }
                    },
                    "user": {
                      "type": "object",
                      "properties": {
                        "name": {
                          "type": "object",
                          "properties": {
                            "lang": {
                              "type": "string",
                              "example": "en"
                            },
                            "title": {
                              "type": "string",
                              "example": "Mr"
                            },
                            "first": {
                              "type": "string",
                              "example": "John"
                            },
                            "last": {
                              "type": "string",
                              "example": "Doe"
                            }
                          }
                        },
                        "nationality": {
                          "type": "string",
                          "example": "AE"
                        },
                        "identification": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "example": "00000000"
                            },
                            "type": {
                              "type": "string",
                              "example": "national_id"
                            },
                            "issuer": {
                              "type": "string",
                              "example": "AE"
                            }
                          }
                        },
                        "birth": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string",
                              "example": "AE"
                            },
                            "city": {
                              "type": "string",
                              "example": "Dubai"
                            },
                            "date": {
                              "type": "string",
                              "example": "1990-01-01"
                            }
                          }
                        },
                        "primary": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        }
                      }
                    },
                    "post": {
                      "type": "object",
                      "properties": {
                        "url": {
                          "type": "string",
                          "example": "https://merchant.company/post_url"
                        }
                      }
                    },
                    "metadata": {
                      "type": "object",
                      "properties": {
                        "param1": {
                          "type": "string",
                          "example": "value"
                        }
                      }
                    },
                    "reference_lead_id": {
                      "type": "string",
                      "example": "xxx"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-a-lead-for-retailer.md -->

---
updatedAt: 2026-06-22T11:39:15.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create lead for retailer

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "lead-retailer."
  },
  "servers": [
    {
      "url": "https://api.tap.company/v3/lead"
    }
  ],
  "paths": {
    "/": {
      "post": {
        "description": "",
        "operationId": "get_",
        "responses": {
          "200": {
            "description": "",
            "content": {
              "application/json": {
                "examples": {
                  "OK": {
                    "summary": "OK",
                    "value": {
                      "id": "led_abvdefg123456789",
                      "status": "registered",
                      "created": 1765384940984,
                      "object": "lead",
                      "live_mode": true,
                      "api_version": "v3",
                      "feature_version": "v1",
                      "country": "SA",
                      "pending_action": "tap",
                      "last_contact": 0,
                      "segment": {
                        "type": "BUSINESS",
                        "sub_segment": {
                          "type": "RETAILER"
                        }
                      },
                      "brand": {
                        "id": "brd_123456789",
                        "name": [
                          {
                            "lang": "en",
                            "text": "retailer-tap-testing-04"
                          }
                        ],
                        "logo": "file_3W7X2825740RuWv8C911t942",
                        "operations": {
                          "sales": {
                            "id": "sub_range_V74129221433Nqj328AT9C430",
                            "name": {
                              "ar": "1,000,001 إلى 10,000,000",
                              "en": "1,000,001 to 10,000,000"
                            },
                            "currency": "SAR",
                            "range": {
                              "from": 100001,
                              "to": 10000000
                            },
                            "sub": [
                              {
                                "id": "sub_range_V74129221433Nqj328AT9C430",
                                "name": {
                                  "ar": "5,000,001 الي 10,000,000",
                                  "en": "5,000,001 to 10,000,0000"
                                },
                                "range": {
                                  "from": 5000001,
                                  "to": 10000000
                                }
                              }
                            ]
                          },
                          "customer_base": {
                            "id": "customer_range_jdabj83748bajdaj28",
                            "name": {
                              "ar": "501 إلى 1,000",
                              "en": "501 to 1,000"
                            },
                            "locations": [
                              {
                                "id": "customer_base_0ApZ28221441WzZz26Gh9H805",
                                "code": "local",
                                "name": {
                                  "ar": "محلي",
                                  "en": "Local"
                                }
                              }
                            ]
                          }
                        },
                        "terms": [
                          {
                            "term": "general",
                            "agree": true,
                            "agreed_at": 1765384971644
                          },
                          {
                            "term": "chargeback",
                            "agree": true,
                            "agreed_at": 1765384971644
                          },
                          {
                            "term": "refund",
                            "agree": true,
                            "agreed_at": 1765384971644
                          }
                        ],
                        "channel_services": [
                          {
                            "id": "sales_channel_L3me8221219f4rQ28dX9v337",
                            "code": "website",
                            "name": {
                              "ar": "متجر الكتروني",
                              "en": "Website"
                            },
                            "address": "https://www.website.net/",
                            "logo": "https://dash.b-cdn.net/icons/menu/website_v2.svg",
                            "channel": "website"
                          }
                        ]
                      },
                      "users": [
                        {
                          "name": [
                            {
                              "first": "User",
                              "middle": "name",
                              "last": "last",
                              "lang": "en"
                            }
                          ],
                          "contact": {
                            "email": [
                              {
                                "address": "retailer@website.com",
                                "primary": true
                              }
                            ],
                            "phone": [
                              {
                                "country_code": "966",
                                "number": "555555555",
                                "primary": true
                              }
                            ]
                          },
                          "identification": {
                            "number": "1234567894",
                            "country": "SA",
                            "type": "national_id",
                            "nationality": "SA"
                          },
                          "birth": {
                            "country": "SA",
                            "date": "1998-09-22"
                          },
                          "primary": true
                        }
                      ],
                      "entity": {
                        "id": "ent_123456789",
                        "legal_name": [
                          {
                            "lang": "en",
                            "text": "Entity Legal Name"
                          }
                        ],
                        "carries_a_license": true,
                        "license": {
                          "number": "700900009",
                          "country": "SA",
                          "type": "LLC",
                          "documents": [
                            {
                              "name": "commercial_registration",
                              "issuing_country": "SA",
                              "images": [
                                "file_3W7X2825740RuWv8C911t942"
                              ]
                            }
                          ]
                        }
                      },
                      "wallet": {
                        "name": [
                          {
                            "lang": "en",
                            "text": "Wallet Display name text"
                          }
                        ],
                        "linked_financial_account": {
                          "bank": {
                            "account": {
                              "name": "Beneficiary Name",
                              "iban": "SA123000000456789"
                            },
                            "documents": [
                              {
                                "name": "bank_statement",
                                "issuing_country": "SA",
                                "images": [
                                  "file_3W7X2825740RuWv8C911t942"
                                ]
                              }
                            ]
                          }
                        }
                      },
                      "merchant": {
                        "marketplace": false
                      },
                      "post": {
                        "merchant_url": "https://webhook.site/123456789"
                      },
                      "marketplace": {
                        "id": "merchant_123456789",
                        "brand": {
                          "id": "brd_123456789",
                          "status": "Active",
                          "created": 1696854780000,
                          "name": [
                            {
                              "lang": "ar",
                              "text": "حساب تجريبي"
                            },
                            {
                              "lang": "en",
                              "text": "Testing accounth"
                            }
                          ],
                          "logo": "file_1201837960837480448"
                        },
                        "legacy_id": "26123567"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "User object without identification field": {
                    "summary": "User object without identification field",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "identification_id required"
                        }
                      ]
                    }
                  },
                  "Phone with incorrect length": {
                    "summary": "Phone with incorrect length",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Phone number length is incorrect. Should be between {min}-{max} digits"
                        }
                      ]
                    }
                  },
                  "Email address with invalid format": {
                    "summary": "Email address with invalid format",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "invalid email format"
                        }
                      ]
                    }
                  },
                  "Users field with empty array": {
                    "summary": "Users field with empty array",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "identification_id required"
                        }
                      ]
                    }
                  },
                  "Country is invalid": {
                    "summary": "Country is invalid",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Country is invalid, country mismatches marketplace country."
                        }
                      ]
                    }
                  },
                  "Birth date with invalid format": {
                    "summary": "Birth date with invalid format",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Invalid date format. yyyy-MM-dd allowed."
                        }
                      ]
                    }
                  },
                  " Post URL with invalid format": {
                    "summary": " Post URL with invalid format",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Invalid URL: [not-a-valid-url]. Please provide valid URL in post.url field"
                        }
                      ]
                    }
                  },
                  "Unified number with invalid format": {
                    "summary": "Unified number with invalid format",
                    "value": {
                      "errors": [
                        {
                          "code": "7017",
                          "error": "Not_Found",
                          "description": "CR Not Found"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          },
          "401": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Unauthorized": {
                    "summary": "Unauthorized",
                    "value": {
                      "errors": [
                        {
                          "code": "2107",
                          "description": "Authorization Required"
                        }
                      ]
                    }
                  },
                  "Unauthorized - Invalid API Key": {
                    "summary": "Unauthorized - Invalid API Key",
                    "value": {
                      "errors": [
                        {
                          "code": "2104",
                          "description": "Invalid API Key"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Unauthorized"
          }
        },
        "parameters": [],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "segment": {
                    "type": "object",
                    "properties": {
                      "type": {
                        "type": "string",
                        "default": "BUSINESS",
                        "description": "Always the type will be business"
                      },
                      "sub_segment": {
                        "type": "object",
                        "properties": {
                          "type": {
                            "type": "string",
                            "default": "RETAILER",
                            "description": "Always the type will be retailer to create a retailer account under a marketplace."
                          }
                        },
                        "required": [
                          "type"
                        ],
                        "description": "The sub segment for the lead."
                      }
                    },
                    "required": [
                      "type",
                      "sub_segment"
                    ],
                    "description": "The segment of the lead."
                  },
                  "country": {
                    "type": "string",
                    "default": "SA",
                    "description": "The country code in iso-2 format, the country must be the same country of the marketplace account since Tap can not split the payment across the countries."
                  },
                  "brand": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "default": "brand name",
                              "description": "The brand name of the retailer account"
                            },
                            "lang": {
                              "type": "string",
                              "default": "en",
                              "description": "the language en,ar."
                            }
                          },
                          "type": "object",
                          "required": [
                            "text",
                            "lang"
                          ]
                        },
                        "description": "The brand name details. At least one brand name with the lang: en is required."
                      },
                      "logo": {
                        "type": "string",
                        "default": "file_123456789",
                        "description": "The logo of the brand, it is required from the KYC team."
                      },
                      "channel_services": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "channel": {
                              "type": "string",
                              "default": "website",
                              "description": "the channels are (website, twitter, instagram, ios, android, call_center, linkedin, physical_store)"
                            },
                            "address": {
                              "type": "string",
                              "default": "https://www.website.company/",
                              "description": "The reference of the channel, the marketplace can add his website as a reference. "
                            }
                          },
                          "type": "object",
                          "required": [
                            "address",
                            "channel"
                          ]
                        },
                        "description": "At least one channel service to be added, it is required from the KYC team."
                      }
                    },
                    "required": [
                      "name",
                      "logo",
                      "channel_services"
                    ],
                    "description": "The brand details of the retailer account."
                  },
                  "entity": {
                    "type": "object",
                    "properties": {
                      "legal_name": {
                        "type": "array",
                        "description": "The legal name of the entity, at least one entity name in en language. ",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "description": "the legal name of the entity",
                              "default": "Entity Legal Name"
                            },
                            "lang": {
                              "type": "string",
                              "default": "en",
                              "description": "The language of the text"
                            }
                          },
                          "type": "object",
                          "required": [
                            "text",
                            "lang"
                          ]
                        }
                      },
                      "license": {
                        "type": "object",
                        "description": "The license details of the entity",
                        "default": "123456789",
                        "properties": {
                          "number": {
                            "type": "string",
                            "default": "123456789",
                            "description": "The license number of the entity."
                          },
                          "unified_number": {
                            "type": "string",
                            "default": "123456789",
                            "description": "Required for the merchants in KSA."
                          },
                          "country": {
                            "type": "string",
                            "default": "SA",
                            "description": "The country code in iso-2 format, the country must be the same country of the marketplace account since Tap can not split the payment across the countries."
                          },
                          "type": {
                            "type": "string",
                            "default": "LLC",
                            "description": "The available types (Establishment,Trust,Partnership,LLC,JSC,Foreign JSC Branch,Mix LLC,Foreign LLC,GCC Partnership,GCC LLC,GCC JSC,Foreign LLC Branch,Profession LLC,Freelancer)"
                          },
                          "documents": {
                            "type": "array",
                            "items": {
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "default": "commercial_registration",
                                  "description": "commercial_registration,commercial_registration\narticle_of_association\n"
                                },
                                "number": {
                                  "type": "string",
                                  "description": "the number in the document",
                                  "default": "123456789"
                                },
                                "issuing_country": {
                                  "type": "string",
                                  "default": "KW",
                                  "description": "The country code in iso-2 format such as (SA,KW,BH,QA,AE,OM)"
                                },
                                "images": {
                                  "type": "array",
                                  "items": {
                                    "type": "string"
                                  },
                                  "description": "Add the file ID of the uploaded file via the file API."
                                }
                              },
                              "type": "object"
                            },
                            "description": "The documents that you need to upload."
                          }
                        },
                        "required": [
                          "number",
                          "unified_number",
                          "country",
                          "type"
                        ]
                      }
                    },
                    "required": [
                      "license"
                    ],
                    "description": "The entity details of the retailer account."
                  },
                  "users": {
                    "type": "array",
                    "description": "List of the users linked to the account",
                    "items": {
                      "properties": {
                        "name": {
                          "type": "array",
                          "items": {
                            "properties": {
                              "first": {
                                "type": "string",
                                "default": "First",
                                "description": "The first name of the user."
                              },
                              "middle": {
                                "type": "string",
                                "default": "Middle",
                                "description": "The middle name of the user."
                              },
                              "last": {
                                "type": "string",
                                "default": "Last",
                                "description": "The last name of the user."
                              },
                              "lang": {
                                "type": "string",
                                "default": "en",
                                "description": "en,ar"
                              }
                            },
                            "type": "object",
                            "required": [
                              "first",
                              "middle",
                              "last",
                              "lang"
                            ]
                          },
                          "description": "The name details of the user"
                        },
                        "contact": {
                          "type": "object",
                          "properties": {
                            "email": {
                              "type": "array",
                              "items": {
                                "properties": {
                                  "address": {
                                    "type": "string",
                                    "default": "retailer@website.com"
                                  },
                                  "primary": {
                                    "type": "boolean",
                                    "default": "true"
                                  }
                                },
                                "type": "object"
                              },
                              "description": "The email details of the user."
                            },
                            "phone": {
                              "type": "array",
                              "items": {
                                "properties": {
                                  "country_code": {
                                    "type": "string",
                                    "default": "966",
                                    "description": "The country code of the phone number without +"
                                  },
                                  "number": {
                                    "type": "string",
                                    "default": "555555555",
                                    "description": "the phone number."
                                  },
                                  "primary": {
                                    "type": "boolean",
                                    "default": "true"
                                  }
                                },
                                "type": "object",
                                "required": [
                                  "country_code",
                                  "number",
                                  "primary"
                                ]
                              },
                              "description": "The phone number of the user."
                            }
                          },
                          "required": [
                            "phone",
                            "email"
                          ],
                          "description": "The email and the phone number details of the user"
                        },
                        "identification": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "default": "1234567890"
                            },
                            "type": {
                              "type": "string",
                              "default": "national_id"
                            },
                            "country": {
                              "type": "string",
                              "default": "KW"
                            },
                            "nationality": {
                              "type": "string",
                              "default": "KW"
                            }
                          },
                          "required": [
                            "type"
                          ]
                        },
                        "birth": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string"
                            },
                            "city": {
                              "type": "string"
                            },
                            "date": {
                              "type": "string",
                              "default": "1998-08-22",
                              "description": "The date of birth in yyyy-MM-dd format.\nIt must be matching the dob of the identification number holder"
                            }
                          }
                        },
                        "primary": {
                          "type": "boolean",
                          "default": "true",
                          "description": ""
                        }
                      },
                      "type": "object",
                      "required": [
                        "name",
                        "contact",
                        "identification",
                        "birth"
                      ]
                    }
                  },
                  "wallet": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "default": "Wallet Display name text"
                            },
                            "lang": {
                              "type": "string",
                              "default": "en",
                              "description": "en,ar"
                            }
                          },
                          "type": "object"
                        }
                      },
                      "linked_financial_account": {
                        "type": "object",
                        "properties": {
                          "bank": {
                            "type": "object",
                            "properties": {
                              "account": {
                                "type": "object",
                                "properties": {
                                  "name": {
                                    "type": "string",
                                    "default": "Beneficiary Name"
                                  },
                                  "iban": {
                                    "type": "string",
                                    "default": "SA123000000456789"
                                  }
                                },
                                "required": [
                                  "iban"
                                ]
                              },
                              "documents": {
                                "type": "array",
                                "items": {
                                  "properties": {
                                    "name": {
                                      "type": "string",
                                      "default": "bank_statement"
                                    },
                                    "issuing_country": {
                                      "type": "string",
                                      "default": "SA",
                                      "description": "The country code in iso-2 format such as (SA,KW,BH,QA,AE,OM)"
                                    },
                                    "images": {
                                      "type": "array",
                                      "items": {
                                        "type": "string"
                                      }
                                    },
                                    "number": {
                                      "type": "string"
                                    },
                                    "issuing_date": {
                                      "type": "string"
                                    }
                                  },
                                  "type": "object"
                                }
                              }
                            },
                            "required": [
                              "account",
                              "documents"
                            ]
                          }
                        },
                        "required": [
                          "bank"
                        ]
                      }
                    },
                    "required": [
                      "linked_financial_account"
                    ],
                    "description": "The wallet details of the retailer account."
                  },
                  "marketplace": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "The MID of the marketplace",
                        "default": "12345678"
                      }
                    },
                    "description": "The object that define the marketplace details. "
                  },
                  "post": {
                    "type": "object",
                    "properties": {
                      "url": {
                        "type": "string",
                        "default": "https://webhook.site/123456789",
                        "description": "the url of the webhook"
                      }
                    },
                    "description": "the webhook to receive the lead creation response"
                  },
                  "metadata": {
                    "type": "object",
                    "properties": {},
                    "description": "Extra object that the merchant can add more details regarding the account, (for the merchant references only)"
                  }
                },
                "required": [
                  "segment",
                  "country",
                  "brand",
                  "entity",
                  "wallet",
                  "marketplace",
                  "users"
                ]
              }
            }
          }
        },
        "summary": "Create lead for retailer"
      }
    }
  },
  "components": {
    "securitySchemes": {
      "BearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": ""
      }
    }
  },
  "x-readme": {
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "security": [
    {
      "BearerAuth": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/update-a-lead-for-retailer.md -->

---
updatedAt: 2026-06-23T13:41:58.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Update Lead

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "lead-retailer."
  },
  "servers": [
    {
      "url": "https://api.tap.company/v3/lead"
    }
  ],
  "paths": {
    "/{lead_id}": {
      "put": {
        "description": "",
        "operationId": "get_-1",
        "responses": {
          "200": {
            "description": "",
            "content": {
              "application/json": {
                "examples": {
                  "OK": {
                    "summary": "OK",
                    "value": {
                      "id": "led_abvdefg123456789",
                      "status": "registered",
                      "created": 1765384940984,
                      "object": "lead",
                      "live_mode": true,
                      "api_version": "v3",
                      "feature_version": "v1",
                      "country": "SA",
                      "pending_action": "tap",
                      "last_contact": 0,
                      "segment": {
                        "type": "BUSINESS",
                        "sub_segment": {
                          "type": "RETAILER"
                        }
                      },
                      "brand": {
                        "id": "brd_123456789",
                        "name": [
                          {
                            "lang": "en",
                            "text": "retailer-tap-testing-04"
                          }
                        ],
                        "logo": "file_3W7X2825740RuWv8C911t942",
                        "operations": {
                          "sales": {
                            "id": "sub_range_V74129221433Nqj328AT9C430",
                            "name": {
                              "ar": "1,000,001 إلى 10,000,000",
                              "en": "1,000,001 to 10,000,000"
                            },
                            "currency": "SAR",
                            "range": {
                              "from": 100001,
                              "to": 10000000
                            },
                            "sub": [
                              {
                                "id": "sub_range_V74129221433Nqj328AT9C430",
                                "name": {
                                  "ar": "5,000,001 الي 10,000,000",
                                  "en": "5,000,001 to 10,000,0000"
                                },
                                "range": {
                                  "from": 5000001,
                                  "to": 10000000
                                }
                              }
                            ]
                          },
                          "customer_base": {
                            "id": "customer_range_jdabj83748bajdaj28",
                            "name": {
                              "ar": "501 إلى 1,000",
                              "en": "501 to 1,000"
                            },
                            "locations": [
                              {
                                "id": "customer_base_0ApZ28221441WzZz26Gh9H805",
                                "code": "local",
                                "name": {
                                  "ar": "محلي",
                                  "en": "Local"
                                }
                              }
                            ]
                          }
                        },
                        "terms": [
                          {
                            "term": "general",
                            "agree": true,
                            "agreed_at": 1765384971644
                          },
                          {
                            "term": "chargeback",
                            "agree": true,
                            "agreed_at": 1765384971644
                          },
                          {
                            "term": "refund",
                            "agree": true,
                            "agreed_at": 1765384971644
                          }
                        ],
                        "channel_services": [
                          {
                            "id": "sales_channel_L3me8221219f4rQ28dX9v337",
                            "code": "website",
                            "name": {
                              "ar": "متجر الكتروني",
                              "en": "Website"
                            },
                            "address": "https://www.website.net/",
                            "logo": "https://dash.b-cdn.net/icons/menu/website_v2.svg",
                            "channel": "website"
                          }
                        ]
                      },
                      "users": [
                        {
                          "name": [
                            {
                              "first": "User",
                              "middle": "name",
                              "last": "last",
                              "lang": "en"
                            }
                          ],
                          "contact": {
                            "email": [
                              {
                                "address": "retailer@website.com",
                                "primary": true
                              }
                            ],
                            "phone": [
                              {
                                "country_code": "966",
                                "number": "555555555",
                                "primary": true
                              }
                            ]
                          },
                          "identification": {
                            "number": "1234567894",
                            "country": "SA",
                            "type": "national_id",
                            "nationality": "SA"
                          },
                          "birth": {
                            "country": "SA",
                            "date": "1998-09-22"
                          },
                          "primary": true
                        }
                      ],
                      "entity": {
                        "id": "ent_123456789",
                        "legal_name": [
                          {
                            "lang": "en",
                            "text": "Entity Legal Name"
                          }
                        ],
                        "carries_a_license": true,
                        "license": {
                          "number": "700900009",
                          "country": "SA",
                          "type": "LLC",
                          "documents": [
                            {
                              "name": "commercial_registration",
                              "issuing_country": "SA",
                              "images": [
                                "file_3W7X2825740RuWv8C911t942"
                              ]
                            }
                          ]
                        }
                      },
                      "wallet": {
                        "name": [
                          {
                            "lang": "en",
                            "text": "Wallet Display name text"
                          }
                        ],
                        "linked_financial_account": {
                          "bank": {
                            "account": {
                              "name": "Beneficiary Name",
                              "iban": "SA123000000456789"
                            },
                            "documents": [
                              {
                                "name": "bank_statement",
                                "issuing_country": "SA",
                                "images": [
                                  "file_3W7X2825740RuWv8C911t942"
                                ]
                              }
                            ]
                          }
                        }
                      },
                      "merchant": {
                        "marketplace": false
                      },
                      "post": {
                        "merchant_url": "https://webhook.site/123456789"
                      },
                      "marketplace": {
                        "id": "merchant_123456789",
                        "brand": {
                          "id": "brd_123456789",
                          "status": "Active",
                          "created": 1696854780000,
                          "name": [
                            {
                              "lang": "ar",
                              "text": "حساب تجريبي"
                            },
                            {
                              "lang": "en",
                              "text": "Testing accounth"
                            }
                          ],
                          "logo": "file_1201837960837480448"
                        },
                        "legacy_id": "26123567"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "User object without identification field": {
                    "summary": "User object without identification field",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "identification_id required"
                        }
                      ]
                    }
                  },
                  "Phone with incorrect length": {
                    "summary": "Phone with incorrect length",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Phone number length is incorrect. Should be between {min}-{max} digits"
                        }
                      ]
                    }
                  },
                  "Email address with invalid format": {
                    "summary": "Email address with invalid format",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "invalid email format"
                        }
                      ]
                    }
                  },
                  "Users field with empty array": {
                    "summary": "Users field with empty array",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "identification_id required"
                        }
                      ]
                    }
                  },
                  "Country is invalid": {
                    "summary": "Country is invalid",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Country is invalid, country mismatches marketplace country."
                        }
                      ]
                    }
                  },
                  "Birth date with invalid format": {
                    "summary": "Birth date with invalid format",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Invalid date format. yyyy-MM-dd allowed."
                        }
                      ]
                    }
                  },
                  " Post URL with invalid format": {
                    "summary": " Post URL with invalid format",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Invalid URL: [not-a-valid-url]. Please provide valid URL in post.url field"
                        }
                      ]
                    }
                  },
                  "Unified number with invalid format": {
                    "summary": "Unified number with invalid format",
                    "value": {
                      "errors": [
                        {
                          "code": "7017",
                          "error": "Not_Found",
                          "description": "CR Not Found"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          },
          "401": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Unauthorized": {
                    "summary": "Unauthorized",
                    "value": {
                      "errors": [
                        {
                          "code": "2107",
                          "description": "Authorization Required"
                        }
                      ]
                    }
                  },
                  "Unauthorized - Invalid API Key": {
                    "summary": "Unauthorized - Invalid API Key",
                    "value": {
                      "errors": [
                        {
                          "code": "2104",
                          "description": "Invalid API Key"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Unauthorized"
          }
        },
        "parameters": [
          {
            "in": "path",
            "name": "lead_id",
            "schema": {
              "type": "string"
            },
            "required": true
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "country": {
                    "type": "string",
                    "default": "SA",
                    "description": "The country code in iso-2 format, the country must be the same country of the marketplace account since Tap can not split the payment across the countries."
                  },
                  "brand": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "default": "brand name",
                              "description": "The brand name of the retailer account"
                            },
                            "lang": {
                              "type": "string",
                              "default": "en",
                              "description": "the language en,ar."
                            }
                          },
                          "type": "object",
                          "required": [
                            "text",
                            "lang"
                          ]
                        },
                        "description": "The brand name details. At least one brand name with the lang: en is required."
                      },
                      "logo": {
                        "type": "string",
                        "default": "file_123456789",
                        "description": "The logo of the brand, it is required from the KYC team."
                      },
                      "channel_services": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "channel": {
                              "type": "string",
                              "default": "website",
                              "description": "the channels are (website, twitter, instagram, ios, android, call_center, linkedin, physical_store)"
                            },
                            "address": {
                              "type": "string",
                              "default": "https://www.website.company/",
                              "description": "The reference of the channel, the marketplace can add his website as a reference. "
                            }
                          },
                          "type": "object",
                          "required": [
                            "address",
                            "channel"
                          ]
                        },
                        "description": "At least one channel service to be added, it is required from the KYC team."
                      }
                    },
                    "required": [
                      "name",
                      "logo",
                      "channel_services"
                    ],
                    "description": "The brand details of the retailer account."
                  },
                  "entity": {
                    "type": "object",
                    "properties": {
                      "legal_name": {
                        "type": "array",
                        "description": "The legal name of the entity, at least one entity name in en language. ",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "description": "the legal name of the entity",
                              "default": "Entity Legal Name"
                            },
                            "lang": {
                              "type": "string",
                              "default": "en",
                              "description": "The language of the text"
                            }
                          },
                          "type": "object",
                          "required": [
                            "text",
                            "lang"
                          ]
                        }
                      },
                      "license": {
                        "type": "object",
                        "description": "The license details of the entity",
                        "default": "123456789",
                        "properties": {
                          "number": {
                            "type": "string",
                            "default": "123456789",
                            "description": "The license number of the entity."
                          },
                          "unified_number": {
                            "type": "string",
                            "default": "123456789",
                            "description": "Required for the merchants in KSA."
                          },
                          "country": {
                            "type": "string",
                            "default": "SA",
                            "description": "The country code in iso-2 format, the country must be the same country of the marketplace account since Tap can not split the payment across the countries."
                          },
                          "type": {
                            "type": "string",
                            "default": "LLC",
                            "description": "The available types (Establishment,Trust,Partnership,LLC,JSC,Foreign JSC Branch,Mix LLC,Foreign LLC,GCC Partnership,GCC LLC,GCC JSC,Foreign LLC Branch,Profession LLC,Freelancer)"
                          },
                          "documents": {
                            "type": "array",
                            "items": {
                              "properties": {
                                "name": {
                                  "type": "string",
                                  "default": "commercial_registration",
                                  "description": "commercial_registration,commercial_registration\narticle_of_association\n"
                                },
                                "number": {
                                  "type": "string",
                                  "description": "the number in the document",
                                  "default": "123456789"
                                },
                                "issuing_country": {
                                  "type": "string",
                                  "default": "KW",
                                  "description": "The country code in iso-2 format such as (SA,KW,BH,QA,AE,OM)"
                                },
                                "images": {
                                  "type": "array",
                                  "items": {
                                    "type": "string"
                                  },
                                  "description": "Add the file ID of the uploaded file via the file API."
                                }
                              },
                              "type": "object"
                            },
                            "description": "The documents that you need to upload."
                          }
                        },
                        "required": [
                          "number",
                          "unified_number",
                          "country",
                          "type"
                        ]
                      }
                    },
                    "required": [
                      "license"
                    ],
                    "description": "The entity details of the retailer account."
                  },
                  "users": {
                    "type": "array",
                    "description": "List of the users linked to the account",
                    "items": {
                      "properties": {
                        "name": {
                          "type": "array",
                          "items": {
                            "properties": {
                              "first": {
                                "type": "string",
                                "default": "First",
                                "description": "The first name of the user."
                              },
                              "middle": {
                                "type": "string",
                                "default": "Middle",
                                "description": "The middle name of the user."
                              },
                              "last": {
                                "type": "string",
                                "default": "Last",
                                "description": "The last name of the user."
                              },
                              "lang": {
                                "type": "string",
                                "default": "en",
                                "description": "en,ar"
                              }
                            },
                            "type": "object",
                            "required": [
                              "first",
                              "middle",
                              "last",
                              "lang"
                            ]
                          },
                          "description": "The name details of the user"
                        },
                        "contact": {
                          "type": "object",
                          "properties": {
                            "email": {
                              "type": "array",
                              "items": {
                                "properties": {
                                  "address": {
                                    "type": "string",
                                    "default": "retailer@website.com"
                                  },
                                  "primary": {
                                    "type": "boolean",
                                    "default": "true"
                                  }
                                },
                                "type": "object"
                              },
                              "description": "The email details of the user."
                            },
                            "phone": {
                              "type": "array",
                              "items": {
                                "properties": {
                                  "country_code": {
                                    "type": "string",
                                    "default": "966",
                                    "description": "The country code of the phone number without +"
                                  },
                                  "number": {
                                    "type": "string",
                                    "default": "555555555",
                                    "description": "the phone number."
                                  },
                                  "primary": {
                                    "type": "boolean",
                                    "default": "true"
                                  }
                                },
                                "type": "object",
                                "required": [
                                  "country_code",
                                  "number",
                                  "primary"
                                ]
                              },
                              "description": "The phone number of the user."
                            }
                          },
                          "required": [
                            "phone",
                            "email"
                          ],
                          "description": "The email and the phone number details of the user"
                        },
                        "identification": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string",
                              "default": "1234567890"
                            },
                            "type": {
                              "type": "string",
                              "default": "national_id"
                            },
                            "country": {
                              "type": "string",
                              "default": "KW"
                            },
                            "nationality": {
                              "type": "string",
                              "default": "KW"
                            }
                          },
                          "required": [
                            "type"
                          ]
                        },
                        "birth": {
                          "type": "object",
                          "properties": {
                            "country": {
                              "type": "string"
                            },
                            "city": {
                              "type": "string"
                            },
                            "date": {
                              "type": "string",
                              "default": "1998-08-22",
                              "description": "The date of birth in yyyy-MM-dd format.\nIt must be matching the dob of the identification number holder"
                            }
                          }
                        },
                        "primary": {
                          "type": "boolean",
                          "default": "true",
                          "description": ""
                        }
                      },
                      "type": "object",
                      "required": [
                        "name",
                        "contact",
                        "identification",
                        "birth"
                      ]
                    }
                  },
                  "wallet": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "text": {
                              "type": "string",
                              "default": "Wallet Display name text"
                            },
                            "lang": {
                              "type": "string",
                              "default": "en",
                              "description": "en,ar"
                            }
                          },
                          "type": "object"
                        }
                      },
                      "linked_financial_account": {
                        "type": "object",
                        "properties": {
                          "bank": {
                            "type": "object",
                            "properties": {
                              "account": {
                                "type": "object",
                                "properties": {
                                  "name": {
                                    "type": "string",
                                    "default": "Beneficiary Name"
                                  },
                                  "iban": {
                                    "type": "string",
                                    "default": "SA123000000456789"
                                  }
                                },
                                "required": [
                                  "iban"
                                ]
                              },
                              "documents": {
                                "type": "array",
                                "items": {
                                  "properties": {
                                    "name": {
                                      "type": "string",
                                      "default": "bank_statement"
                                    },
                                    "issuing_country": {
                                      "type": "string",
                                      "default": "SA",
                                      "description": "The country code in iso-2 format such as (SA,KW,BH,QA,AE,OM)"
                                    },
                                    "images": {
                                      "type": "array",
                                      "items": {
                                        "type": "string"
                                      }
                                    },
                                    "number": {
                                      "type": "string"
                                    },
                                    "issuing_date": {
                                      "type": "string"
                                    }
                                  },
                                  "type": "object"
                                }
                              }
                            },
                            "required": [
                              "account",
                              "documents"
                            ]
                          }
                        },
                        "required": [
                          "bank"
                        ]
                      }
                    },
                    "required": [
                      "linked_financial_account"
                    ],
                    "description": "The wallet details of the retailer account."
                  },
                  "marketplace": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "The MID of the marketplace",
                        "default": "12345678"
                      }
                    },
                    "description": "The object that define the marketplace details. "
                  },
                  "post": {
                    "type": "object",
                    "properties": {
                      "url": {
                        "type": "string",
                        "default": "https://webhook.site/123456789",
                        "description": "the url of the webhook"
                      }
                    },
                    "description": "the webhook to receive the lead creation response"
                  },
                  "metadata": {
                    "type": "object",
                    "properties": {},
                    "description": "Extra object that the merchant can add more details regarding the account, (for the merchant references only)"
                  }
                },
                "required": [
                  "country",
                  "brand",
                  "entity",
                  "wallet",
                  "marketplace",
                  "users"
                ]
              }
            }
          }
        },
        "summary": "Update Lead"
      }
    }
  },
  "components": {
    "securitySchemes": {
      "BearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": ""
      }
    }
  },
  "x-readme": {
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "security": [
    {
      "BearerAuth": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/convert-lead-to-a-retailer.md -->

---
updatedAt: 2025-12-11T11:40:01.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create an Account (Retailer)

After creating a lead ID for a Retailer you need to use this API to convert the lead to a Retailer account and get the retailer.id 

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "connect.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v3/connect"
    }
  ],
  "security": [],
  "paths": {
    "/account": {
      "post": {
        "description": "",
        "operationId": "post_connectaccount",
        "responses": {
          "200": {
            "description": "",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "lead": {
                      "type": "object",
                      "default": "led_123456789",
                      "properties": {
                        "id": {
                          "type": "string",
                          "default": "led_1234567890"
                        },
                        "status": {
                          "type": "string",
                          "default": "registered"
                        },
                        "contact": {
                          "type": "object",
                          "properties": {
                            "email": {
                              "type": "string",
                              "default": "retailer@tap.company"
                            },
                            "phone": {
                              "type": "object",
                              "properties": {
                                "country_Code": {
                                  "type": "string",
                                  "default": "966"
                                },
                                "number": {
                                  "type": "string",
                                  "default": "555555555"
                                }
                              },
                              "required": [
                                "country_Code",
                                "number"
                              ]
                            }
                          },
                          "required": [
                            "email",
                            "phone"
                          ]
                        }
                      },
                      "required": [
                        "status",
                        "id",
                        "contact"
                      ]
                    },
                    "retailer": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "default": "1234567",
                          "description": "the retailer ID that will be used in the split payments."
                        },
                        "status": {
                          "type": "object",
                          "properties": {
                            "payout": {
                              "type": "boolean",
                              "default": "false"
                            }
                          },
                          "required": [
                            "payout"
                          ]
                        }
                      },
                      "required": [
                        "id",
                        "status"
                      ]
                    }
                  },
                  "required": [
                    "lead",
                    "retailer"
                  ]
                },
                "examples": {
                  "OK": {
                    "summary": "OK",
                    "value": {
                      "auth": {},
                      "lead": {
                        "id": "led_8CUaS3326814jFu813f90i549",
                        "status": "registered",
                        "contact": {
                          "email": "retailer01@tap.com",
                          "phone": {
                            "country_code": "966",
                            "number": "555555555"
                          }
                        }
                      },
                      "retailer": {
                        "id": "123456",
                        "status": {
                          "payout": false
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Missing Data": {
                    "summary": "Missing Data",
                    "value": {
                      "errors": [
                        {
                          "code": "7022",
                          "error": "Invalid_Data",
                          "description": "Lead is not eligible for creating an account. Missing Data: [x1, x2, x3]"
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          }
        },
        "parameters": [],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "lead_id": {
                    "type": "string",
                    "default": "led_1234567890"
                  }
                },
                "required": [
                  "lead_id"
                ]
              }
            }
          }
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": false,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/business.md -->

---
updatedAt: 2025-06-12T00:07:15.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Business

This section will describe the Business API overview, the request and response example.

## Overview

The business API is used to create a business account on Tap. With these APIs, you can directly onboard the business and upload required documents such as ID, Commercial Registration license, and Logo.

**Business KYC:**\ <ins>The following documents and fields are required:</ins>

* Identity document (Civil ID or Passport)
* Commercial Registration License
* Business Logo

<ins>Please note that all required fields on the documents must be filled out:</ins>

* Identity Document: Issue date, expiry date, issuing country
* Commercial Registration License: Issue Date, expiry date, commercial registration number
* Logo: File size cannot exceed 1 MB.

> 📘
>
> When uploading the documents, please attach the File\_ID reference to each document type.

<ins>Banking Information:</ins>

* IBAN (34 digits)
* Swift code (8 digits)
* Account number (16 digits)

<ins>Business Owner/Authorized Signatory KYC:</ins>

* Name of Owner/Authorized Signatory (First Name, Middle Name, Last Name)
* Contact Details (Country Code and Mobile Number)
* Email Address (of the Business Owner)

<ins>Authorization of Business:</ins>

* Any document to verify the authorized signatory / owner of the business.

<ins>Business information:</ins>

* Sector (e.g., Fashion, Food, Tourism)
* Website
* Social Media Pages (e.g., LinkedIn, Instagram, Facebook)
* About (Miscellaneous Business Information)

## The Business Request Example

```json
{
	"name": {
		"en": "Flexwares",
		"ar": "فلكس ويرزدفع"
	},
	"type": "corp",
	"entity": {
		"legal_name": {
			"en": "Flexwares",
			"ar": "فلكس ويرزدفع"
		},
		"is_licensed": "true",
		"license": {
			"type": "Commercial Registration",
			"number": "2134342SE"
		},
		"not_for_profit": false,
		"country": "KW",
		"tax_number": "1234567890",
		"documents": [
			{
				"type": "Commercial Registration",
				"number": "1234567890",
				"issuing_country": "KW",
				"issuing_date": "2019-07-09",
				"expiry_date": "2021-07-09",
				"files": [
					"file_984450183956131840"
				]
			}
		],
		"bank_account": {
			"iban": "INBNK00045545555555555555",
			"swift_code": "SWFT12345678909836435647",
			"account_number": "DFGHGFVB876215bsdjhkn"
		},
		"billing_address": {
			"recipient_name": "test",
			"address_1": "Address one",
			"address_2": "Address two",
			"po_box": "0000",
			"district": "Salmiya",
			"city": "Hawally",
			"state": "Kuwait",
			"zip_code": "30003",
			"country": "KW"
		}
	},
	"contact_person": {
		"name": {
			"title": "Mr",
			"first": "Test",
			"middle": "Test",
			"last": "Test"
		},
		"contact_info": {
			"primary": {
				"email": "test@test.com",
				"phone": {
					"country_code": "965",
					"number": "51234567"
				}
			}
		},
		"nationality": "KW",
		"date_of_birth": "2000-01-02",
		"is_authorized": true,
		"authorization": {
			"name": {
				"title": "Mr",
				"first": "Test",
				"middle": "Test",
				"last": "Test"
			},
			"type": "identity_document",
			"issuing_country": "KW",
			"issuing_date": "2012-03-03",
			"expiry_date": "2020-03-03",
			"files": [
				"file_984450183956131840"
			]
		},
		"identification": [
			{
				"name": {
					"title": "Mr",
					"first": "Test",
					"middle": "Test",
					"last": "Test"
				},
				"type": "identity_document",
				"number": "123456789",
				"issuing_country": "KW",
				"issuing_date": "2012-02-02",
				"expiry_date": "2012-02-02",
				"files": [
					"file_984450183956131840"
				]
			}
		]
	},
	"brands": [
		{
			"name": {
				"en": "Flexwares",
				"ar": "فلكس ويرزدفع"
			},
			"sector": [
				"Others"
			],
			"website": "https://www.flexwares.company/",
			"social": [
				"https://add.cc"
			],
			"logo": "file_984450183956131840",
			"content": {
				"tag_line": {
					"en": "Walk free",
					"ar": "المشي الحرتروني",
					"zh": "自由走"
				},
				"about": {
					"en": "The Flexwares is a shoe store company selling awsome and long lasting shoes. Come and check out our products online.",
					"ar": "هذه هي شركة لبيع الأحذية تبيع أحذية رهيبة وطويلة الأمد. تعال وتحقق من منتجاتنا عبر الإنتر",
					"zh": "这是一家鞋店公司，销售长久耐用的鞋子。快来在线查看我们的产品。"
				}
			}
		}
	],
	"post": {
		"url": "http://flexwares.company/post_url"
	},
	"metadata": {
		"mtd": "metadata"
	}
}
```

## The Business Response Example

```json
{
    "id": "bus_SdTwK2822815pAo319Mi5H407",
    "status": "Active",
    "created": 1655626538781,
    "object": "business",
    "live_mode": false,
    "api_version": "v2",
    "feature_version": "v1",
    "name": {
        "ar": "فلكس ويرزدفع",
        "en": "Flexwares"
    },
    "type": "corp",
    "brands": [
        {
            "id": "brd_u5TwK3422815FcYJ19zE5D771",
            "status": "Active",
            "created": 1655626534771,
            "name": {
                "ar": "فلكس ويرزدفع",
                "en": "Flexwares"
            },
            "sector": [
                "Others"
            ],
            "logo": "file_984450183956131840",
            "content": {
                "tag_line": {
                    "ar": "المشي الحرتروني",
                    "en": "Walk free",
                    "zh": "自由走"
                },
                "about": {
                    "ar": "هذه هي شركة لبيع الأحذية تبيع أحذية رهيبة وطويلة الأمد. تعال وتحقق من منتجاتنا عبر الإنتر",
                    "en": "The Flexwares is a shoe store company selling awsome and long lasting shoes. Come and check out our products online.",
                    "zh": "这是一家鞋店公司，销售长久耐用的鞋子。快来在线查看我们的产品。"
                }
            },
            "website": "https://www.flexwares.company/",
            "social": [
                "https://add.cc"
            ]
        }
    ],
    "entity": {
        "id": "ent_NpTwK2822815gW2C19rt5d407",
        "status": "Active",
        "created": 1655626532930,
        "legal_name": {
            "ar": "فلكس ويرزدفع",
            "en": "Flexwares"
        },
        "license": {
            "type": "Commercial Registration",
            "number": "2134342SE"
        },
        "country": "KW",
        "documents": [
            {
                "id": "doc_YfTwK3222815z2Z619qt5e543",
                "status": "Active",
                "created": 1655626532543,
                "type": "Commercial Registration",
                "number": "1234567890",
                "issuing_country": "KW",
                "issuing_date": "2019-07-09T00:00:00.000+00:00",
                "expiry_date": "2021-07-09T00:00:00.000+00:00",
                "files": [
                    "file_984450183956131840"
                ]
            }
        ],
        "wallets": [
            {
                "id": "wal_1pTwK2822815mZfK19sH5I407",
                "status": "Active",
                "created": 1655626533149,
                "base_currency": "KWD",
                "country": "KW",
                "primary_wallet": true,
                "bank_account": {
                    "id": "bka_0LTwK3222815C1ox191B5b736",
                    "status": "Active",
                    "created": 1655626532737,
                    "iban": "INBNK00045545555555555555",
                    "account_number": "DFGHGFVB876215bsdjhkn",
                    "swift_code": "SWFT12345678909836435647"
                },
                "is_merchant": false,
                "is_non_resident": false
            }
        ],
        "branches": [
            {
                "id": "brc_r0TwK3422815btrF19IN5z868",
                "created": 1655626534868,
                "virtual": true,
                "brands": [
                    "brd_u5TwK3422815FcYJ19zE5D771"
                ]
            }
        ],
        "operator": {
            "id": "opr_sqTwK2822815Lagg19Qv5U407",
            "status": "Active",
            "created": 1655626534452,
            "developer_id": "dev_75TwK2822815F5cQ19v35I407",
            "name": "Default",
            "is_merchant": false,
            "api_credentials": {
                "test": {
                    "secret": "sk_test_OvnL46M5a2I7zuDpQrh10SxV",
                    "public": "pk_test_KH8sjIAUcXob14fVNkDY7t0M"
                }
            },
            "_merchant": false
        },
        "is_licensed": true,
        "not_for_profit": false,
        "taxable": true,
        "tax_number": "1234567890",
        "billing_address": {
            "id": "add_AZTwK32228158J4p19yP5L833",
            "country": "KW",
            "state": "Kuwait",
            "city": "Hawally",
            "zip_code": "30003",
            "recipient_name": "test",
            "po_box": "0000",
            "district": "Salmiya",
            "address_1": "Address one",
            "address_2": "Address two"
        }
    },
    "user": {
        "id": "usr_75TwK2822815F5cQ19v35I407",
        "status": "Active",
        "created": 1655626538781,
        "name": {
            "title": "Mr",
            "first": "Test",
            "middle": "Test",
            "last": "Test"
        },
        "contact_info": {
            "primary": {
                "email": "test@test.com",
                "phone": {
                    "country_code": "965",
                    "number": "51234567"
                }
            }
        },
        "authorization": {
            "id": "doc_gKTwK3222815xU0m19Fb5O447",
            "status": "CREATED",
            "created": 1655626532447,
            "name": {
                "title": "Mr",
                "first": "Test",
                "middle": "Test",
                "last": "Test"
            },
            "type": "identity_document",
            "issuing_country": "KW",
            "issuing_date": "2012-03-03T00:00:00.000+00:00",
            "expiry_date": "2020-03-03T00:00:00.000+00:00",
            "files": [
                "file_984450183956131840"
            ]
        },
        "identification": [
            {
                "id": "doc_p5TwK32228154T0d19DH5U350",
                "status": "CREATED",
                "created": 1655626532350,
                "name": {
                    "title": "Mr",
                    "first": "Test",
                    "middle": "Test",
                    "last": "Test"
                },
                "type": "identity_document",
                "number": "123456789",
                "issuing_country": "KW",
                "issuing_date": "2012-02-02T00:00:00.000+00:00",
                "expiry_date": "2012-02-02T00:00:00.000+00:00",
                "files": [
                    "file_984450183956131840"
                ]
            }
        ],
        "nationality": "KW",
        "date_of_birth": "2000-01-02T00:00:00.000+00:00",
        "is_authorized": true,
        "is_verified": false
    },
    "post": {
        "url": "http://flexwares.company/post_url"
    },
    "metadata": {
        "mtd": "metadata"
    }

  "destination_id": "56657933"
}
```


---
<!-- https://developers.tap.company/reference/create-a-business.md -->

---
updatedAt: 2025-06-12T00:07:17.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Business

This endpoint allows you to create a business.

For every business created, you can add entities, brands, branches, and other related information, granting you access to all features in Tap.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "business.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/business"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_BPmcTgEfuK1dHslMaLGY42Ry"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Business",
        "description": "This endpoint allows you to create a business.",
        "operationId": "create-a-business",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "name",
                  "type",
                  "entity",
                  "brands"
                ],
                "properties": {
                  "name": {
                    "type": "object",
                    "description": "Name object accepts multiple languages. Languages that are accepted ar,en,fr,fa,es,ru,tl,it,nl,de,tr,hi,ml,ur,pa,te,ta,bn and zh",
                    "properties": {
                      "en": {
                        "type": "string",
                        "description": "The legal brand name of the business in English (minimum 3 characters).",
                        "default": "Brand Name"
                      }
                    }
                  },
                  "type": {
                    "type": "string",
                    "description": "The type of business. The accepted values are \"ind\" or \"corp\". Use \"ind\" for individual based businesses (e.g. Instagram businesses, freelancers etc.) and \"corp\" for registered businesses.",
                    "default": "corp"
                  },
                  "entity": {
                    "type": "object",
                    "description": "The entity details of the business.",
                    "properties": {
                      "license": {
                        "type": "object",
                        "properties": {
                          "number": {
                            "type": "string",
                            "description": "The ID of the license (no validation required).",
                            "default": "2134342SE"
                          }
                        }
                      },
                      "country": {
                        "type": "string",
                        "description": "The country where the business located. The value ISO2 code accepted.",
                        "default": "KW"
                      }
                    }
                  },
                  "contact_person": {
                    "type": "object",
                    "properties": {
                      "name": {
                        "type": "object",
                        "description": "The name of the contact person.",
                        "properties": {
                          "title": {
                            "type": "string",
                            "default": "Mr"
                          },
                          "first": {
                            "type": "string",
                            "default": "Test"
                          },
                          "middle": {
                            "type": "string",
                            "description": "Test",
                            "default": "Test"
                          },
                          "last": {
                            "type": "string",
                            "default": "Test"
                          }
                        }
                      },
                      "contact_info": {
                        "type": "object",
                        "description": "The contact information.",
                        "properties": {
                          "primary": {
                            "type": "object",
                            "properties": {
                              "email": {
                                "type": "string",
                                "description": "The email address of the contact. No length validation required.",
                                "default": "test@test.com"
                              },
                              "phone": {
                                "type": "object",
                                "description": "The phone number of the merchant. Validation is based on the country, with different lengths for each country's phone number.",
                                "properties": {
                                  "country_code": {
                                    "type": "string",
                                    "default": "965"
                                  },
                                  "number": {
                                    "type": "string",
                                    "default": "51234567"
                                  }
                                }
                              }
                            }
                          }
                        }
                      },
                      "nationality": {
                        "type": "string",
                        "description": "The nationality of the contact person.",
                        "default": "KW"
                      },
                      "date_of_birth": {
                        "type": "string",
                        "description": "The date of birth  of the contact person.",
                        "default": "2000-01-02"
                      },
                      "is_authorized": {
                        "type": "boolean",
                        "description": "boolean flag to denote whether the contact person is an authorized signatory. Indicates if the contact person has authorization.",
                        "default": true
                      },
                      "authorization": {
                        "type": "object",
                        "description": "The name of the authorized person.",
                        "properties": {
                          "name": {
                            "type": "object",
                            "properties": {
                              "title": {
                                "type": "string",
                                "default": "Mr"
                              },
                              "first": {
                                "type": "string",
                                "default": "Test"
                              },
                              "middle": {
                                "type": "string",
                                "description": "Test",
                                "default": "Test"
                              },
                              "last": {
                                "type": "string",
                                "default": "Test"
                              }
                            }
                          },
                          "type": {
                            "type": "string",
                            "description": "The authorization type for the contact person. Accepts the following values: identity_document (default), civil_id, national_id, passport.",
                            "default": "identity_document"
                          },
                          "issuing_country": {
                            "type": "string",
                            "default": "KW"
                          },
                          "issuing_date": {
                            "type": "string",
                            "default": "2012-03-03"
                          },
                          "expiry_date": {
                            "type": "string",
                            "default": "2020-03-03"
                          },
                          "files": {
                            "type": "array",
                            "default": [
                              "file_984450183956131840"
                            ],
                            "items": {
                              "type": "string"
                            }
                          }
                        }
                      },
                      "identification": {
                        "type": "array",
                        "items": {
                          "properties": {
                            "name": {
                              "type": "object",
                              "description": "Contact full name details",
                              "properties": {
                                "title": {
                                  "type": "string",
                                  "description": "The title of the individual. Accepts only the following values: Mr., Mrs., Ms., Prof. (Professor), Dr. (Doctor). This is an optional field.",
                                  "default": "Mr"
                                },
                                "first": {
                                  "type": "string",
                                  "description": "The first name of the merchant owner. Must be at least 3 characters long.",
                                  "default": "Muhammed"
                                },
                                "middle": {
                                  "type": "string",
                                  "description": "The middle name of the merchant owner. Must be at least 1 character if provided.",
                                  "default": "L"
                                },
                                "last": {
                                  "type": "string",
                                  "description": "The last name of the merchant owner. Must be at least 3 characters long.",
                                  "default": "Fazan"
                                }
                              }
                            },
                            "type": {
                              "type": "string",
                              "description": "The type of identification document attached.",
                              "default": "identity_document"
                            },
                            "number": {
                              "type": "string",
                              "description": "The identification number",
                              "default": "312312313"
                            },
                            "issuing_country": {
                              "type": "string",
                              "description": "Identification issuing country in ISO 2 format",
                              "default": "AE"
                            },
                            "issuing_date": {
                              "type": "string",
                              "description": "Identification issuing date",
                              "default": "2012-02-02"
                            },
                            "expiry_date": {
                              "type": "string",
                              "description": "Identification expiry date",
                              "default": "2025-03-03"
                            },
                            "files": {
                              "type": "array",
                              "description": "Front and Back files IDs uploaded for the identification document",
                              "default": [],
                              "items": {
                                "type": "string"
                              }
                            }
                          },
                          "required": [
                            "number"
                          ],
                          "type": "object"
                        }
                      }
                    }
                  },
                  "brands": {
                    "type": "array",
                    "description": "The brand of the business.",
                    "items": {
                      "properties": {
                        "name": {
                          "type": "object",
                          "description": "Name of the object is \"name\". Brand name can be added In multiple languages. Languages that are accepted ar,en,fr,fa,es,ru,tl,it,nl,de,tr,hi,ml,ur,pa,te,ta,bn and zh",
                          "properties": {
                            "en": {
                              "type": "string",
                              "description": "The legal brand name of the business in English (minimum 3 characters).",
                              "default": "Brand Name"
                            }
                          }
                        }
                      },
                      "type": "object"
                    }
                  },
                  "post": {
                    "type": "object",
                    "description": "The url of the webhook.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "After completed, Tap will post the business response to this url.",
                        "default": "http://test.company/post_url"
                      }
                    }
                  },
                  "metadata": {
                    "type": "object",
                    "description": "The used defined \"key\": \"value\" pairs to be passed in the business object.",
                    "properties": {
                      "mtd": {
                        "type": "string",
                        "description": "Set of key/value pairs that you can attach to an object. It can be useful for storing additional information about the object in a structured format. Individual keys can be unset by posting an empty value to them. All keys can be unset by posting an empty value to metadata.",
                        "default": "metadata"
                      }
                    }
                  },
                  "idempotent": {
                    "type": "string",
                    "description": "The idempotent string to restrict duplicate creation of business. If the same idempotent string is passed, a new business will not be created, whereas the response of the first business will be returned."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/list-all-businesses.md -->

---
updatedAt: 2025-06-12T00:07:18.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List All Businesses

This endpoint lists all business under a marketplace.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "business.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/business"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_BPmcTgEfuK1dHslMaLGY42Ry"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "summary": "List All Businesses",
        "description": "This endpoint lists all business under a marketplace.",
        "operationId": "list-all-businesses",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "period": {
                    "type": "object",
                    "properties": {}
                  },
                  "business_id": {
                    "type": "string",
                    "default": "bus_vSTwK17202028hJHG29eE3x920"
                  },
                  "idempotent": {
                    "type": "string",
                    "description": "Unique value that was passed in the business creation request"
                  },
                  "brand": {
                    "type": "object",
                    "description": "The brand details",
                    "properties": {
                      "name": {
                        "type": "object",
                        "description": "Name of the object is \"name\". Brand name can be added In multiple languages. Languages that are accepted ar,en,fr,fa,es,ru,tl,it,nl,de,tr,hi,ml,ur,pa,te,ta,bn and zh",
                        "properties": {
                          "en": {
                            "type": "string",
                            "description": "The legal brand name of the business in English (minimum 3 characters).",
                            "default": "Brand Name"
                          }
                        }
                      }
                    }
                  },
                  "entity": {
                    "type": "object",
                    "description": "The entity details",
                    "properties": {
                      "license": {
                        "type": "object",
                        "properties": {
                          "number": {
                            "type": "string",
                            "description": "The ID of the license (no validation required).",
                            "default": "2134342SE"
                          }
                        }
                      },
                      "country": {
                        "type": "string",
                        "description": "The country where the business located. The value ISO2 code accepted.",
                        "default": "KW"
                      }
                    }
                  },
                  "user": {
                    "type": "object",
                    "properties": {
                      "contact": {
                        "type": "object",
                        "properties": {
                          "email": {
                            "type": "string",
                            "description": "The email address of the contact. No length validation required.",
                            "default": "test@test.com"
                          },
                          "phone": {
                            "type": "object",
                            "description": "The phone number of the merchant. Validation is based on the country, with different lengths for each country's phone number.",
                            "properties": {
                              "country_code": {
                                "type": "string",
                                "default": "965"
                              },
                              "number": {
                                "type": "string",
                                "default": "51234567"
                              }
                            }
                          }
                        }
                      },
                      "identification": {
                        "type": "object",
                        "required": [
                          "number"
                        ],
                        "properties": {
                          "name": {
                            "type": "object",
                            "description": "Contact full name details",
                            "properties": {
                              "title": {
                                "type": "string",
                                "description": "The title of the individual. Accepts only the following values: Mr., Mrs., Ms., Prof. (Professor), Dr. (Doctor). This is an optional field.",
                                "default": "Mr"
                              },
                              "first": {
                                "type": "string",
                                "description": "The first name of the merchant owner. Must be at least 3 characters long.",
                                "default": "Muhammed"
                              },
                              "middle": {
                                "type": "string",
                                "description": "The middle name of the merchant owner. Must be at least 1 character if provided.",
                                "default": "L"
                              },
                              "last": {
                                "type": "string",
                                "description": "The last name of the merchant owner. Must be at least 3 characters long.",
                                "default": "Fazan"
                              }
                            }
                          },
                          "type": {
                            "type": "string",
                            "description": "The type of identification document attached.",
                            "default": "identity_document"
                          },
                          "number": {
                            "type": "string",
                            "description": "The identification number",
                            "default": "312312313"
                          },
                          "issuing_country": {
                            "type": "string",
                            "description": "Identification issuing country in ISO 2 format",
                            "default": "AE"
                          },
                          "issuing_date": {
                            "type": "string",
                            "description": "Identification issuing date",
                            "default": "2012-02-02"
                          },
                          "expiry_date": {
                            "type": "string",
                            "description": "Identification expiry date",
                            "default": "2025-03-03"
                          },
                          "files": {
                            "type": "array",
                            "description": "Front and Back files IDs uploaded for the identification document",
                            "default": [
                              "file_1283029488200626176"
                            ],
                            "items": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  },
                  "page": {
                    "type": "integer",
                    "description": "Number of pages to be returned",
                    "default": 1,
                    "format": "int32"
                  },
                  "limit": {
                    "type": "integer",
                    "description": "Limit number of results",
                    "default": 10,
                    "format": "int32"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/destinations.md -->

---
updatedAt: 2025-06-12T00:07:20.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Destinations

# Overview

The "destinations" parameter can be used to transfer funds from one business to another within Tap. It allows the merchant to split a payment and send a portion of it to a different business, known as the destination business.

## The Destination Request

```json
{
  "display_name": "destplay",
  "business_id": "bus_Wntp1311012lnAh527153",
  "business_entity_id": "bsa_MxYZ1311012Viln527900",
  "brand_id": "brd_O4ZZ1311012Adr8527056",
  "branch_id": "brc_3Ud11311012OgEi527915",
  "bank_account": {
    "iban": "KWNBOKXXXXXXXXXXXXXXXXXXX"
  },
  "settlement_by": "Acquirer"
}
```

## The Destination Response

```json
{
  "id": "7691116100",
  "status": "Active",
  "created": 1573480740377,
  "object": "merchant",
  "live_mode": false,
  "api_version": "v2",
  "feature_version": "v2",
  "display_name": "mecplay",
  "business_id": "bus_jICJ50019921aGRG11Ja103291",
  "business_entity_id": "ent_QTFo56019921OSHN11Bv10y128",
  "brand_id": "brd_Uf1y59019921WrJI11h7107174",
  "branch_id": "brc_cemO2019922120F11jP10B63",
  "wallets": {
    "id": "wal_St480191659nfRg11aV108158",
    "status": "Active",
    "created": 1573480740158,
    "base_currency": "currency_YH3M1311012RFUc7214",
    "country": "country_as_QDVW13110125v1z7214",
    "settlement_by": "Acquirer",
    "primary_wallet": false
  },
  "bank_account": {
    "id": "bka_kKSB59191658lXvp11bY10h930",
    "status": "Active",
    "created": 1573480739930,
    "iban": "KWNBOKXXXXXXXXXXXXXXXXXXX"
  },
  "settlement_by": "Acquirer"
}
```


---
<!-- https://developers.tap.company/reference/retrieve-a-destination.md -->

---
updatedAt: 2025-06-12T00:07:20.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Retrieve a Destination

This endpoint can be used to retrieve a destination.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "destinations.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/destination"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_9qzLtb4lidCQ7gc6paKJ0DYZ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{destination_id}": {
      "get": {
        "summary": "Retrieve a Destination",
        "description": "This endpoint can be used to retrieve a destination.",
        "operationId": "retrieve-a-destination",
        "parameters": [
          {
            "name": "destination_id",
            "in": "path",
            "description": "Unique identifier for the destination object.",
            "schema": {
              "type": "string",
              "default": "5552612042"
            },
            "required": true
          }
        ],
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "text/plain": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"id\": \"5552612042\",\n    \"created\": 1737893562960,\n    \"object\": \"destination\",\n    \"live_mode\": false,\n    \"api_version\": \"v2\",\n    \"feature_version\": \"v1\",\n    \"display_name\": \"destplay\",\n    \"business_entity_id\": \"ent_6OTwK32251139TGAy26md0072\",\n    \"wallet_id\": \"wal_BdTwK40251212hMy526JE0Y7\",\n    \"business_id\": \"bus_VoTwK32251139lfYb26HL0P72\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "5552612042"
                    },
                    "created": {
                      "type": "integer",
                      "example": 1737893562960,
                      "default": 0
                    },
                    "object": {
                      "type": "string",
                      "example": "destination"
                    },
                    "live_mode": {
                      "type": "boolean",
                      "example": false,
                      "default": true
                    },
                    "api_version": {
                      "type": "string",
                      "example": "v2"
                    },
                    "feature_version": {
                      "type": "string",
                      "example": "v1"
                    },
                    "display_name": {
                      "type": "string",
                      "example": "destplay"
                    },
                    "business_entity_id": {
                      "type": "string",
                      "example": "ent_6OTwK32251139TGAy26md0072"
                    },
                    "wallet_id": {
                      "type": "string",
                      "example": "wal_BdTwK40251212hMy526JE0Y7"
                    },
                    "business_id": {
                      "type": "string",
                      "example": "bus_VoTwK32251139lfYb26HL0P72"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/list-all-destinations.md -->

---
updatedAt: 2025-06-12T00:07:21.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List All Destinations

This endpoint can be used to list all destinations.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "destinations.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/destination"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_9qzLtb4lidCQ7gc6paKJ0DYZ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "summary": "List All Destinations",
        "description": "This endpoint can be used to list all destinations.",
        "operationId": "list-all-destinations",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "limit",
                  "page"
                ],
                "properties": {
                  "period": {
                    "type": "object",
                    "properties": {
                      "date": {
                        "type": "object",
                        "properties": {}
                      }
                    }
                  },
                  "limit": {
                    "type": "integer",
                    "description": "The maximum number of destinations to return in a single call. Minimum: 1; Maximum: 50.",
                    "default": 10,
                    "format": "int32"
                  },
                  "page": {
                    "type": "integer",
                    "description": "The default is 1. It will help you when you apply a pagination to get the destinations.",
                    "default": 1,
                    "format": "int32"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/list-destinations-transfers.md -->

---
updatedAt: 2026-11-16T11:21:10.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List Retailers Transfers

This endpoint retrieves all transfers made by the marketplace to the selected retailer(s).

It supports automated reconciliation for retailers operating under the marketplace, allowing the marketplace to search and retrieve transfer records using various filters, including date range, payout ID, settlement ID, and more.

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "destinationsv4"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v4/destination"
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "responses": {
          "200": {
            "description": "Successful response",
            "content": {
              "application/json": {
                "examples": {
                  "Success": {
                    "summary": "Success",
                    "value": {
                      "object": "list",
                      "live_mode": false,
                      "count": 1,
                      "total_count": 52,
                      "has_more": true,
                      "transfers": [
                        {
                          "id": "destination_transaction_TS02A0420262240u9H00103407",
                          "object": "Destination Transaction",
                          "live_mode": false,
                          "api_version": "V2",
                          "created": "1772394006225",
                          "status": "PROCESSED",
                          "currency": "SAR",
                          "amount": 1018,
                          "charge": {
                            "id": "chg_TS04A1120262239w8R90103894",
                            "object": "charge",
                            "live_mode": false,
                            "customer_initiated": true,
                            "api_version": "V2",
                            "method": "CHARGE",
                            "status": "CAPTURED",
                            "amount": 1060,
                            "currency": "SAR",
                            "threeDSecure": true,
                            "card_threeDSecure": true,
                            "save_card": false,
                            "merchant_id": "68016",
                            "product": "GOSELL",
                            "description": "Basket Order (ID: 341)",
                            "metadata": {
                              "booking_id": "341",
                              "is_balance_payment": "false"
                            },
                            "order": {
                              "id": "ord_N7l121262239r1Hi1Nn28925"
                            },
                            "transaction": {
                              "authorization_id": "311173",
                              "timezone": "UTC+03:00",
                              "created": "1772404751893",
                              "expiry": {
                                "period": 30,
                                "type": "MINUTE"
                              },
                              "asynchronous": false,
                              "amount": 1060,
                              "currency": "SAR",
                              "date": {
                                "created": 1772404751893,
                                "completed": 1772404797470,
                                "posted": 1773009601309
                              }
                            },
                            "reference": {
                              "track": "tck_TS07A1720262239Tj1b0103228",
                              "payment": "17012622390322822663",
                              "transaction": "341",
                              "order": "341",
                              "acquirer": "606022311173",
                              "gateway": "123456789"
                            },
                            "response": {
                              "code": "000",
                              "message": "Captured"
                            },
                            "security": {
                              "threeDSecure": {
                                "id": "auth_payer_Y1WA422622398npC1fa2K850",
                                "status": "Y"
                              }
                            },
                            "acquirer": {
                              "id": "acq_fsrz025840vXZp92R4U255",
                              "response": {
                                "code": "00",
                                "message": "Approved"
                              },
                              "country": "SA",
                              "name": "Saudi Awwal Bank",
                              "mid": "TEST80001701"
                            },
                            "gateway": {
                              "response": {
                                "code": "0",
                                "message": "APPROVED"
                              },
                              "id": "payment_gateway_provider_Xlhx34231430oqES28108o916",
                              "name": "MPGS",
                              "type": "PSF"
                            },
                            "card": {
                              "object": "card",
                              "first_six": "512345",
                              "first_eight": "51234500",
                              "scheme": "MASTERCARD",
                              "brand": "MASTERCARD",
                              "last_four": "0008",
                              "name": "MALEK",
                              "expiry": {
                                "month": "12",
                                "year": "27"
                              },
                              "registered": false
                            },
                            "receipt": {
                              "id": "201801262239036494",
                              "email": true,
                              "sms": true
                            },
                            "customer": {
                              "registered": false,
                              "id": "cus_TS04A5520262239y1OQ0103391",
                              "first_name": "aaa",
                              "last_name": "User",
                              "email": "ahmed@tap.company",
                              "phone": {
                                "country_code": "966",
                                "number": "528544582"
                              },
                              "country": {
                                "code": "SA",
                                "name": "SA"
                              },
                              "region": {
                                "code": "L",
                                "name": "Local"
                              }
                            },
                            "merchant": {
                              "country": "SA",
                              "currency": "SAR",
                              "payment_provider": {
                                "technology": {
                                  "id": "technology_EqJf46231515pLzg7GN84113",
                                  "brand": {
                                    "id": "brd_E1UaS5234435g7zp7j645",
                                    "name": {
                                      "en": "Tap Payments",
                                      "ar": "Tap Payments"
                                    },
                                    "logo": "file_1145711963407163392"
                                  }
                                },
                                "institution": {
                                  "id": "payment_facilitator_0XGK112353432x77q584",
                                  "brand": {
                                    "id": "brd_E1UaS5234435g7zp7j645",
                                    "name": {
                                      "en": "Tap Payments",
                                      "ar": "Tap Payments"
                                    },
                                    "logo": "file_1145711963407163392"
                                  }
                                }
                              },
                              "id": "merchant_nvUaSX5U27W60A263",
                              "legacy_id": "68016"
                            },
                            "location": {
                              "ip": "141.179.98.151",
                              "country": "SA",
                              "city": "Riyadh"
                            },
                            "source": {
                              "object": "token",
                              "type": "CARD_NOT_PRESENT",
                              "payment_type": "DEBIT",
                              "channel": "INTERNET",
                              "id": "tok_TS76A42262239s6EX1F82C121",
                              "on_file": false,
                              "payment_method": "MASTERCARD"
                            },
                            "redirect": {
                              "status": "SUCCESS",
                              "url": "https://myjoy2-f4711.web.app/"
                            },
                            "payouts": {
                              "amount": 1036.74,
                              "currency": "SAR",
                              "count": 1,
                              "payout": [
                                {
                                  "date": 1772404808314,
                                  "by": "Tap",
                                  "reference_id": "0801262240033146901",
                                  "id": "payout_TS03A1520261001Py4k0203121",
                                  "amount": 1036.74,
                                  "created": 1772446033634
                                }
                              ]
                            },
                            "destinations": {
                              "amount": 1018,
                              "currency": "SAR",
                              "count": 1,
                              "destination": [
                                {
                                  "id": "680123456",
                                  "amount": 1018,
                                  "currency": "SAR",
                                  "transfer": {
                                    "id": "trf_TS02A0420262240u9H00103407",
                                    "amount": 1018,
                                    "currency": "SAR"
                                  }
                                }
                              ]
                            },
                            "refunds": {
                              "summary": {
                                "charge_amount": 1060,
                                "refund_amount": 1060,
                                "refunded_count": 2,
                                "remaing_amount": 0,
                                "remaing_percentage": 0
                              },
                              "refund": [
                                {
                                  "id": "re_TS07A2520262240Px3m0103372",
                                  "amount": 1000,
                                  "currency": "SAR",
                                  "created": "1772404827709",
                                  "date": "1772404828336",
                                  "status": "REFUNDED"
                                },
                                {
                                  "id": "re_TS04A5620262240j8PM0103693",
                                  "amount": 60,
                                  "currency": "SAR",
                                  "created": "1772404857817",
                                  "date": "1772404858513",
                                  "status": "REFUNDED"
                                }
                              ]
                            },
                            "net": {
                              "currency": "SAR",
                              "amount": 1028.37,
                              "base": {
                                "amount": 1060,
                                "currency": "SAR",
                                "fee": 31.63
                              }
                            },
                            "issuer": {
                              "id": "bnk_TS03A1520261001Tb340203121",
                              "name": "",
                              "country": "LR",
                              "region": "G",
                              "issuer_region": {
                                "code": "G",
                                "name": "Global"
                              }
                            },
                            "authentication": {
                              "version": "3DS2",
                              "acsEci": "02",
                              "authentication_token": "kHyn+7YFi1EUAREAAAAvNUe6Hv8=",
                              "transaction_id": "f3f94dae-f756-4c68-93cb-9868f699a461",
                              "paRes_status": "Y",
                              "protocol_version": "2.2.0",
                              "transaction_status": "Y",
                              "ds_transaction_id": "f3f94dae-f756-4c68-93cb-9868f699a461",
                              "threeDSecure": {
                                "acs_eci": "02",
                                "authentication_token": "kHyn+7YFi1EUAREAAAAvNUe6Hv8=",
                                "transaction_id": "f3f94dae-f756-4c68-93cb-9868f699a461",
                                "version": "3DS2",
                                "acs_trans_id": "0edc4072-aa0e-42cd-8c1a-77bbff0973ec",
                                "message_version": "2.2.0",
                                "trans_status": "Y",
                                "mode": "C",
                                "type": "CHARGE",
                                "status": "AUTHENTICATED",
                                "provider": "MPGS"
                              },
                              "id": "auth_payer_Y1WA422622398npC1fa2K850",
                              "status": "AUTHENTICATED",
                              "data": {
                                "asc_eci": "02",
                                "type": "Issuer"
                              }
                            },
                            "activities": [
                              {
                                "id": "activity_TS06A5620262239w8N60103804",
                                "object": "activity",
                                "created": 1772404751893,
                                "status": "INITIATED",
                                "currency": "SAR",
                                "amount": 1060,
                                "remarks": "charge - created",
                                "txn_id": "chg_TS04A1120262239w8R90103894"
                              },
                              {
                                "id": "activity_TS07A5720262239Np150103471",
                                "object": "activity",
                                "created": 1772404797471,
                                "status": "CAPTURED",
                                "currency": "SAR",
                                "amount": 1060,
                                "remarks": "charge - captured",
                                "txn_id": "chg_TS04A1120262239w8R90103894"
                              }
                            ],
                            "auto_reversed": false,
                            "payment": {
                              "type": "CARD",
                              "account": "Debit",
                              "method": "MASTERCARD",
                              "scheme": "MASTERCARD",
                              "authentication": "3DS",
                              "card": "Debit Card",
                              "wallet": ""
                            },
                            "exchange": {
                              "requested": {
                                "amount": 1060,
                                "currency": "SAR"
                              },
                              "capture": {
                                "amount": 1060,
                                "currency": "SAR",
                                "rate": 1
                              },
                              "settlement": {
                                "amount": 1060,
                                "currency": "SAR",
                                "rate": 1
                              }
                            },
                            "balance": {
                              "id": "bal_TS04A1120262239w8R90103894",
                              "status": "PAID_OUT",
                              "settlement": {
                                "id": "settlement_TSAaejkl1773009601309gehnm234",
                                "scheduled": 1773009601309,
                                "activities": [
                                  {
                                    "object": "activity",
                                    "status": "PENDING",
                                    "date": 1773009601309
                                  },
                                  {
                                    "object": "activity",
                                    "status": "SETTLED",
                                    "date": 1773009601309
                                  }
                                ]
                              },
                              "payout": {
                                "id": "",
                                "scheduled": 1773096001309,
                                "activities": [
                                  {
                                    "object": "activity",
                                    "status": "PAID_OUT",
                                    "date": 1773096001309
                                  }
                                ]
                              }
                            },
                            "browser": {
                              "name": "Mozilla",
                              "agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"
                            },
                            "device": {
                              "location": {
                                "ip": "141.179.98.151",
                                "country": "SA",
                                "city": "Riyadh",
                                "region": {
                                  "code": "L",
                                  "name": "Local"
                                }
                              }
                            },
                            "submerchant": {
                              "id": "1234",
                              "name": "Ballonah Marketpla",
                              "mcc": "7399",
                              "address": {
                                "city": "Riyadh",
                                "country": "SAU",
                                "street": "Saudi Arabia"
                              }
                            },
                            "protect": {
                              "id": "protect_TS035620262239Rl010103795",
                              "status": "SCREENED"
                            },
                            "intent": {
                              "id": "intent_CtHr17262239ENBh1jH2s401",
                              "customer_initiated": false
                            }
                          },
                          "reversals": [
                            {
                              "id": "reversal_destination_transaction_TS03A2520262240b8JM0103963",
                              "refund_id": "re_TS07A2520262240Px3m0103372",
                              "created": "1772404827678",
                              "amount": 970,
                              "currency": "SAR"
                            },
                            {
                              "id": "reversal_destination_transaction_TS07A5620262240Qt680103808",
                              "refund_id": "re_TS04A5620262240j8PM0103693",
                              "created": "1772404857766",
                              "amount": 48,
                              "currency": "SAR"
                            }
                          ],
                          "merchant": {
                            "payment_provider": {
                              "technology": {
                                "id": "technology_EqJf46231515pLzg7GN84113",
                                "brand": {
                                  "id": "brd_E1UaS7231447Es5g7zp7j645",
                                  "name": {
                                    "en": "Tap Payments",
                                    "ar": "Tap Payments"
                                  },
                                  "logo": "file_1145711963407163392"
                                }
                              },
                              "institution": {
                                "id": "payment_facilitator_0XGK1123156l5bx7eB7q584",
                                "brand": {
                                  "id": "brd_E1UaS7231447Es5g7zp7j645",
                                  "name": {
                                    "en": "Tap Payments",
                                    "ar": "Tap Payments"
                                  },
                                  "logo": "file_1145711963407163392"
                                }
                              }
                            },
                            "retailer": {
                              "id": "680123456",
                              "currency": "SAR"
                            },
                            "id": "merchant_nvUaS25HX5U27W60A263",
                            "legacy_id": "680123456"
                          },
                          "exchange": {
                            "requested": {
                              "amount": 1018,
                              "currency": "SAR"
                            },
                            "capture": {
                              "amount": 1018,
                              "currency": "SAR",
                              "rate": 1
                            }
                          },
                          "retailer": {
                            "destination_id": "680123456",
                            "status": "Active",
                            "display_name": "Default",
                            "wallet_id": "wal_JfUaS32262127TCF224UU1J950"
                          }
                        }
                      ]
                    }
                  }
                }
              }
            }
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Date Range Validation Error": {
                    "summary": "Date Range Validation Error",
                    "value": {
                      "errors": [
                        {
                          "code": "1174",
                          "description": "Date range should be less than or equal to 31 days"
                        }
                      ],
                      "http_code": "400"
                    }
                  },
                  "Merchant Validation Error": {
                    "summary": "Merchant Validation Error",
                    "value": {
                      "errors": [
                        {
                          "code": "1164",
                          "description": "Merchant id is invalid"
                        }
                      ],
                      "http_code": "400"
                    }
                  },
                  "General Bad Request Error": {
                    "summary": "General Bad Request Error",
                    "value": {
                      "errors": [
                        {
                          "code": "1167",
                          "description": "Destination not found"
                        }
                      ],
                      "http_code": "404"
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          }
        },
        "parameters": [],
        "summary": "List Retailers Transfers",
        "operationId": "post_list",
        "description": "",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "limit": {
                    "type": "number",
                    "default": "50",
                    "description": "The records limit, the default is 50. The  minimum is 1 and the maximum is 50"
                  },
                  "page_no": {
                    "type": "number",
                    "default": "1",
                    "description": "The page number is starting from 1 until the [total_count/limit] "
                  },
                  "period": {
                    "type": "object",
                    "properties": {
                      "date": {
                        "type": "object",
                        "properties": {
                          "from": {
                            "type": "number",
                            "default": "1787356800000"
                          },
                          "to": {
                            "type": "number",
                            "default": "1790035200000"
                          }
                        },
                        "required": [
                          "from",
                          "to"
                        ],
                        "description": "The date range to search within. Maximum 30 days"
                      }
                    },
                    "description": "To add the date range to search within the selected period",
                    "required": [
                      "date"
                    ]
                  },
                  "merchants": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the merchant IDs of the marketplace, the retailer IDs should be added in the retailers list."
                  },
                  "payouts": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "settlements": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": ""
                  },
                  "retailers": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the retailer IDs"
                  },
                  "destination_transactions": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "transfers": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "mobile": {
                    "type": "string"
                  },
                  "email": {
                    "type": "string"
                  },
                  "customers": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the customers IDs"
                  },
                  "payment_methods": {
                    "type": "array",
                    "description": "To filter by the payment methods, for example: VISA,MASTERCARD,MADA",
                    "default": "",
                    "items": {
                      "type": "string"
                    }
                  },
                  "charges": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the charge IDs"
                  },
                  "sources": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the token IDs"
                  },
                  "filters": {
                    "type": "object",
                    "properties": {
                      "currency": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        },
                        "description": "To filter by currency with iso-3 format (SAR,KWD,AED,...)"
                      },
                      "payment_scheme": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        },
                        "description": "To filter by the payment scheme such us VISA, MASTERCARD and MADA"
                      }
                    }
                  }
                },
                "required": [
                  "period"
                ]
              }
            }
          }
        },
        "x-internal": false
      }
    }
  },
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization"
      }
    }
  },
  "x-readme": {
    "explorer-enabled": false,
    "proxy-enabled": true
  },
  "security": [
    {
      "sec0": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/list-retailers-reverse-transfers.md -->

---
updatedAt: 2026-11-16T11:21:27.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List Retailers Reverse Transfers

This endpoint retrieves all reversed transfers from the selected retailer(s)' wallets, typically associated with refunds.

It supports automated reconciliation of refund-related transactions for retailers operating under the marketplace, allowing the marketplace to search and retrieve reversed transfer records using various filters, including date range, payout ID, settlement ID, and more.

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "reversedestination"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v4/reversedestination"
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Success": {
                    "summary": "Success",
                    "value": {
                      "object": "list",
                      "live_mode": false,
                      "count": 1,
                      "total_count": 17,
                      "has_more": true,
                      "transfers": [
                        {
                          "id": "reverse_destination_transaction_TS07A5620262240Qt680103808",
                          "object": "Reverse Destination Transaction",
                          "live_mode": false,
                          "api_version": "V2",
                          "created": "1772394057000",
                          "status": "PROCESSED",
                          "currency": "SAR",
                          "amount": 48,
                          "refund": {
                            "id": "re_TS04A5620262240j8PM0103693",
                            "object": "refund",
                            "api_version": "V2",
                            "live_mode": false,
                            "merchant_id": "68016389",
                            "amount": 60,
                            "charge_id": "chg_TS04A1120262239w8R90103894",
                            "created": "1772404857817",
                            "date": "1772404858513",
                            "currency": "SAR",
                            "status": "REFUNDED",
                            "reference": {
                              "id": "5701262240038334837",
                              "gateway": "123456789",
                              "payment": "activity_TS04A5720262240Hh5p0103848",
                              "acquirer": "606022306004"
                            },
                            "receipt": {
                              "id": "405701262240031622",
                              "email": false,
                              "sms": false
                            },
                            "response": {
                              "code": "000",
                              "message": "Refunded"
                            },
                            "destinations": {
                              "reverse_destinations": true,
                              "amount": 48,
                              "currency": "SAR",
                              "count": 1,
                              "destination": [
                                {
                                  "id": "68024226",
                                  "amount": 48,
                                  "currency": "SAR",
                                  "reverse_transfer": {
                                    "id": "reverse_destination_transaction_TS07A5620262240Qt680103808",
                                    "amount": 48,
                                    "currency": "SAR"
                                  }
                                }
                              ]
                            },
                            "acquirer": {
                              "id": "acq_fsrz025840vXZp92R4U255",
                              "response": {
                                "code": "000",
                                "message": "Refunded"
                              },
                              "country": "SA",
                              "name": "Saudi Awwal Bank",
                              "mid": "TEST80001701"
                            },
                            "gateway": {
                              "response": {
                                "code": "000",
                                "message": "Refunded"
                              },
                              "id": "payment_gateway_provider_Xlhx34231430oqES28108o916",
                              "name": "MPGS",
                              "type": "PSF"
                            },
                            "product": "GOSELL",
                            "charge": {
                              "id": "chg_TS04A1120262239w8R90103894",
                              "object": "charge",
                              "live_mode": false,
                              "customer_initiated": true,
                              "amount": 1060,
                              "currency": "SAR",
                              "threeDSecure": true,
                              "card_threeDSecure": true,
                              "save_card": false,
                              "description": "Basket Order (ID: 341)",
                              "metadata": {
                                "booking_id": "341",
                                "is_balance_payment": "false"
                              },
                              "reference": {
                                "track": "tck_TS07A1720262239Tj1b0103228",
                                "payment": "17012622390322822663",
                                "transaction": "341",
                                "order": "341",
                                "acquirer": "606022311173",
                                "gateway": "123456789"
                              },
                              "card": {
                                "object": "card",
                                "first_six": "512345",
                                "first_eight": "51234500",
                                "scheme": "MASTERCARD",
                                "brand": "MASTERCARD",
                                "last_four": "0008",
                                "name": "MALEK",
                                "expiry": {
                                  "month": "12",
                                  "year": "27"
                                },
                                "registered": false
                              },
                              "receipt": {
                                "id": "201801262239036494",
                                "email": true,
                                "sms": true
                              },
                              "customer": {
                                "registered": false,
                                "id": "cus_TS04A5520262239y1OQ0103391",
                                "first_name": "aaa",
                                "last_name": "User",
                                "email": "malekote4111@gmail.com",
                                "phone": {
                                  "country_code": "966",
                                  "number": "528544582"
                                },
                                "country": {
                                  "code": "SA",
                                  "name": "SA"
                                },
                                "region": {
                                  "code": "L",
                                  "name": "Local"
                                }
                              },
                              "source": {
                                "object": "token",
                                "type": "CARD_NOT_PRESENT",
                                "payment_type": "DEBIT",
                                "channel": "INTERNET",
                                "id": "tok_TS76A42262239s6EX1F82C121",
                                "on_file": false,
                                "payment_method": "MASTERCARD"
                              },
                              "redirect": {
                                "status": "SUCCESS",
                                "url": "https://myjoy2-f4711.web.app/"
                              },
                              "issuer": {
                                "name": "",
                                "country": "LR",
                                "region": "G",
                                "issuer_region": {
                                  "code": "G",
                                  "name": "Global"
                                }
                              },
                              "authentication": {
                                "version": "3DS2",
                                "acsEci": "02",
                                "authentication_token": "kHyn+7YFi1EUAREAAAAvNUe6Hv8=",
                                "transaction_id": "f3f94dae-f756-4c68-93cb-9868f699a461",
                                "paRes_status": "Y",
                                "protocol_version": "2.2.0",
                                "transaction_status": "Y",
                                "ds_transaction_id": "f3f94dae-f756-4c68-93cb-9868f699a461",
                                "id": "auth_payer_Y1WA422622398npC1fa2K850"
                              },
                              "auto_reversed": false,
                              "payment": {
                                "type": "CARD",
                                "account": "Debit",
                                "method": "MASTERCARD",
                                "scheme": "MASTERCARD",
                                "authentication": "3DS",
                                "card": "Debit Card",
                                "wallet": ""
                              },
                              "device": {
                                "location": {
                                  "ip": "141.179.98.151",
                                  "country": "SA",
                                  "city": "Riyadh",
                                  "region": {
                                    "code": "L",
                                    "name": "Local"
                                  }
                                }
                              }
                            },
                            "transaction": {
                              "timezone": "UTC",
                              "asynchronous": false,
                              "amount": 60,
                              "currency": "SAR",
                              "date": {
                                "created": 1772404857817,
                                "completed": 1772404858513,
                                "posted": 1772404858513,
                                "transaction": 1772404857817
                              }
                            },
                            "exchange": {
                              "settlement": {
                                "amount": 60,
                                "currency": "SAR",
                                "rate": 1
                              }
                            },
                            "balance": {
                              "id": "bal_TS04A1120262239w8R90103894",
                              "status": "PAID_OUT",
                              "settlement": {
                                "id": "settlement_TSAaejkl1772404858513gehnm234",
                                "scheduled": 1772404858513,
                                "activities": [
                                  {
                                    "object": "activity",
                                    "status": "SETTLED",
                                    "date": 1772404858513
                                  }
                                ]
                              },
                              "payout": {
                                "id": "payout_20260302_TS031820261403w4D52510273",
                                "scheduled": 1772491258513,
                                "activities": [
                                  {
                                    "status": "PAID_OUT",
                                    "date": 1772491258513
                                  }
                                ]
                              }
                            },
                            "order": {
                              "id": "ord_N7l121262239r1Hi1Nn28925"
                            },
                            "location": {
                              "ip": "15.207.236.69",
                              "country": "IN",
                              "city": "Mumbai"
                            },
                            "browser": {
                              "name": "Edge",
                              "agent": "Deno/2.1.4 (variant; SupabaseEdgeRuntime/1.70.5)"
                            },
                            "device": {
                              "type": "DESKTOP",
                              "location": {
                                "ip": "15.207.236.69",
                                "country": "IN",
                                "city": "Mumbai",
                                "region": {
                                  "code": "G",
                                  "name": "Global"
                                }
                              }
                            },
                            "summary": {
                              "charge_amount": 1060,
                              "refund_amount": 1060,
                              "refunded_count": 2,
                              "remaing_amount": 0,
                              "remaing_percentage": 0
                            },
                            "wallet": {
                              "type": "PT_WALLET",
                              "customer_id": "cus_TS04A5520262239y1OQ0103391",
                              "destination": {
                                "first_six": "512345",
                                "last_four": "0008",
                                "name": "MALEK",
                                "scheme": "MASTERCARD",
                                "brand": "MASTERCARD",
                                "object": "destination",
                                "type": "CARD_NOT_PRESENT",
                                "payment_type": "DEBIT",
                                "id": "tok_TS76A42262239s6EX1F82C121",
                                "payment_method": "MASTERCARD"
                              },
                              "debit": false
                            },
                            "net": {
                              "amount": 59.75,
                              "currency": "SAR",
                              "base": {
                                "amount": 60,
                                "currency": "SAR",
                                "fee": 0.25
                              }
                            },
                            "merchant": {
                              "country": "SA",
                              "currency": "SAR",
                              "payment_provider": {
                                "technology": {
                                  "id": "technology_EqJf46231515pLzg7GN84113",
                                  "brand": {
                                    "id": "brd_E1UaS7231447Es5g7zp7j645",
                                    "name": {
                                      "en": "Tap Payments",
                                      "ar": "Tap Payments"
                                    },
                                    "logo": "file_1145711963407163392"
                                  }
                                },
                                "institution": {
                                  "id": "payment_facilitator_0XGK1123156l5bx7eB7q584",
                                  "brand": {
                                    "id": "brd_E1UaS7231447Es5g7zp7j645",
                                    "name": {
                                      "en": "Tap Payments",
                                      "ar": "Tap Payments"
                                    },
                                    "logo": "file_1145711963407163392"
                                  }
                                }
                              },
                              "retailer": {
                                "id": "68024226"
                              },
                              "id": "merchant_nvUaS25261359HX5U27W60A263",
                              "legacy_id": "68016389"
                            },
                            "reverse_destination": false,
                            "request_body": {
                              "charge_id": "chg_TS04A1120262239w8R90103894",
                              "amount": 60,
                              "currency": "SAR",
                              "destinations": {
                                "reverse_destinations": true,
                                "destination": [
                                  {
                                    "id": "68024226",
                                    "amount": 48,
                                    "currency": "SAR"
                                  }
                                ]
                              },
                              "reason": "Customer requested cancellation"
                            },
                            "reason": "Customer requested cancellation"
                          },
                          "merchant": {
                            "country": "SA",
                            "currency": "SAR",
                            "payment_provider": {
                              "technology": {
                                "id": "technology_EqJf46231515pLzg7GN84113",
                                "brand": {
                                  "id": "brd_E1UaS7231447Es5g7zp7j645",
                                  "name": {
                                    "en": "Tap Payments",
                                    "ar": "Tap Payments"
                                  },
                                  "logo": "file_1145711963407163392"
                                }
                              },
                              "institution": {
                                "id": "payment_facilitator_0XGK1123156l5bx7eB7q584",
                                "brand": {
                                  "id": "brd_E1UaS7231447Es5g7zp7j645",
                                  "name": {
                                    "en": "Tap Payments",
                                    "ar": "Tap Payments"
                                  },
                                  "logo": "file_1145711963407163392"
                                }
                              }
                            },
                            "retailer": {
                              "id": "68024226"
                            },
                            "id": "merchant_nvUaS25261359HX5U27W60A263",
                            "legacy_id": "68016389"
                          },
                          "retailer": {
                            "destination_id": "68024226",
                            "status": "Active",
                            "display_name": "Default",
                            "wallet_id": "wal_JfUaS32262127TCF224UU1J950"
                          }
                        }
                      ]
                    }
                  }
                }
              }
            },
            "description": "OK"
          },
          "400": {
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {}
                },
                "examples": {
                  "Date Range Validation Error": {
                    "summary": "Date Range Validation Error",
                    "value": {
                      "errors": [
                        {
                          "code": "1174",
                          "description": "Date range should be less than or equal to 31 days"
                        }
                      ],
                      "http_code": "400"
                    }
                  },
                  "Merchant Validation Error": {
                    "summary": "Merchant Validation Error",
                    "value": {
                      "errors": [
                        {
                          "code": "1164",
                          "description": "Merchant id is invalid"
                        }
                      ],
                      "http_code": "400"
                    }
                  },
                  "General Bad Request Error": {
                    "summary": "General Bad Request Error",
                    "value": {
                      "errors": [
                        {
                          "code": "1167",
                          "description": "Destination not found"
                        }
                      ],
                      "http_code": "404"
                    }
                  }
                }
              }
            },
            "description": "Bad Request"
          }
        },
        "parameters": [],
        "summary": "List Retailers Reverse Transfers",
        "operationId": "post_list",
        "description": "",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "limit": {
                    "type": "number",
                    "default": "50",
                    "description": "The records limit, the default is 50. The  minimum is 1 and the  maximum is 50"
                  },
                  "page_no": {
                    "type": "number",
                    "default": "1",
                    "description": "The page number is starting from 1 until the [total_count/limit] "
                  },
                  "period": {
                    "type": "object",
                    "properties": {
                      "date": {
                        "type": "object",
                        "properties": {
                          "from": {
                            "type": "number",
                            "default": "1787356800000"
                          },
                          "to": {
                            "type": "number",
                            "default": "1790035200000"
                          }
                        },
                        "required": [
                          "from",
                          "to"
                        ]
                      }
                    },
                    "required": [
                      "date"
                    ],
                    "description": ""
                  },
                  "merchants": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the merchant IDs"
                  },
                  "payouts": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "settlements": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "retailers": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the retailer IDs"
                  },
                  "transfers": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "mobile": {
                    "type": "string"
                  },
                  "email": {
                    "type": "string"
                  },
                  "customers": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the customers IDs"
                  },
                  "payment_methods": {
                    "type": "array",
                    "description": "To filter by the payment methods, for example: VISA,MASTERCARD,MADA",
                    "default": "",
                    "items": {
                      "type": "string"
                    }
                  },
                  "charges": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the charge IDs"
                  },
                  "sources": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "To filter by the token IDs"
                  },
                  "filters": {
                    "type": "object",
                    "properties": {
                      "currency": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        },
                        "description": "To filter by currency with iso-3 format (SAR,KWD,AED,...)"
                      },
                      "payment_scheme": {
                        "type": "array",
                        "items": {
                          "type": "string"
                        },
                        "description": "To filter by the payment scheme such us VISA, MASTERCARD and MADA"
                      }
                    }
                  }
                },
                "required": [
                  "period"
                ]
              }
            }
          }
        },
        "x-internal": false
      }
    }
  },
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization"
      }
    }
  },
  "x-readme": {
    "explorer-enabled": false,
    "proxy-enabled": true
  },
  "security": [
    {
      "sec0": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/create-a-merchant.md -->

---
updatedAt: 2026-06-30T11:14:14.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Merchant

This endpoint creates a merchant linked to your business.

To create merchants for your business, you must provide information about the linked entity, brand, and branch. If the wallet belongs to the same business and entity, the merchant can be linked to an existing wallet. Otherwise, you can create a new wallet for each merchant and link it with a bank account.

Related Guide: [Getting Started](https://developers.tap.company/docs/getting-started)

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "merchant.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/merchant"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_oqAcdQztv84agVkCBZEup0Hh"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Merchant",
        "description": "This endpoint creates a merchant linked to your business.",
        "operationId": "create-a-merchant",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "display_name": {
                    "type": "string",
                    "description": "Merchant display name",
                    "default": "Flexwares"
                  },
                  "business_id": {
                    "type": "string",
                    "description": "Business ID",
                    "default": "bus_uITwK4822102a8ye23cB9g556"
                  },
                  "business_entity_id": {
                    "type": "string",
                    "description": "Business entity ID linked to the business",
                    "default": "ent_iDTwK4822102vRLG239U9h562"
                  },
                  "brand_id": {
                    "type": "string",
                    "description": "Brand ID linked to business",
                    "default": "brd_p0TwK322103Il27234M9h207"
                  },
                  "branch_id": {
                    "type": "string",
                    "description": "Branch ID linked to business",
                    "default": "brc_oETwK322103Om1s23Oa9R301"
                  },
                  "wallet_id": {
                    "type": "string",
                    "description": "Wallet ID linked to business.",
                    "default": "wal_vlTwK4822102vK0s23Up9M562"
                  },
                  "charge_currenices": {
                    "type": "array",
                    "description": "List of ISO currencies code",
                    "default": [
                      "KWD"
                    ],
                    "items": {
                      "type": "string"
                    }
                  },
                  "bank_account": {
                    "type": "object",
                    "description": "IBAN for payouts",
                    "properties": {
                      "iban": {
                        "type": "string",
                        "description": "The  IBAN for transactions.",
                        "default": "INBNK00045545555555555555"
                      }
                    }
                  },
                  "settlement_by": {
                    "type": "string",
                    "description": "Whether settled by acquirer, provider or bank",
                    "default": "Bank"
                  },
                  "payment_provider": {
                    "type": "object",
                    "description": "Merchant payment provider IDs",
                    "properties": {
                      "technology_id": {
                        "type": "string",
                        "description": "For PSP merchants whose segment is payment technology, this parameter should have their payment technology ID"
                      },
                      "settlement_by": {
                        "type": "string",
                        "description": "For PSP merchants whose segment is payment facilitator, this parameter should have their payment facilitator ID."
                      }
                    }
                  },
                  "platforms": {
                    "type": "array",
                    "description": "For creating merchants under platforms, the sub platform ID should be passed here.",
                    "items": {
                      "properties": {
                        "id": {
                          "type": "string"
                        }
                      },
                      "type": "object"
                    }
                  }
                },
                "required": [
                  "brand_id",
                  "business_id",
                  "display_name",
                  "business_entity_id"
                ]
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/list-all-merchants.md -->

---
updatedAt: 2025-06-12T00:07:29.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List All Merchants

This endpoint lists all merchants.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "merchant.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/merchant"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_oqAcdQztv84agVkCBZEup0Hh"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/list": {
      "post": {
        "summary": "List All Merchants",
        "description": "This endpoint lists all merchants.",
        "operationId": "list-all-merchants",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "period": {
                    "type": "object",
                    "properties": {
                      "date": {
                        "type": "object",
                        "properties": {
                          "from": {
                            "type": "integer",
                            "default": 1516315144000,
                            "format": "int32"
                          },
                          "to": {
                            "type": "integer",
                            "default": 1545172744000,
                            "format": "int32"
                          }
                        }
                      }
                    }
                  },
                  "limit": {
                    "type": "integer",
                    "default": 10,
                    "format": "int32"
                  },
                  "page": {
                    "type": "integer",
                    "default": 1,
                    "format": "int32"
                  },
                  "business_id": {
                    "type": "string",
                    "default": "bus_vSTwK17202028hJHG29eE3x920"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/create-a-customer.md -->

---
updatedAt: 2025-06-21T11:50:20.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Customer

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Customers.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/customers"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "description": "",
        "operationId": "post_",
        "responses": {
          "200": {
            "description": ""
          }
        },
        "parameters": [],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "properties": {
                  "first_name": {
                    "type": "string",
                    "default": "First",
                    "description": "The first name of the customer"
                  },
                  "middle_name": {
                    "type": "string",
                    "default": "Middle",
                    "description": "The middle name of the customer"
                  },
                  "last_name": {
                    "type": "string",
                    "default": "Last"
                  },
                  "email": {
                    "type": "string",
                    "default": "customer@test.com",
                    "description": "The email of the customer.(Required if the phone is not provided)"
                  },
                  "phone": {
                    "type": "object",
                    "description": "The phone number of the customer.(Required if the email is not provided)",
                    "properties": {
                      "country_code": {
                        "type": "string",
                        "default": "965",
                        "description": "The country code of the mobile number."
                      },
                      "number": {
                        "type": "string",
                        "default": "512345678",
                        "description": "The number of the customer without the country code."
                      }
                    },
                    "required": [
                      "country_code",
                      "number"
                    ]
                  }
                },
                "type": "object",
                "required": [
                  "first_name"
                ]
              }
            }
          }
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/retrieve-a-customer.md -->

---
updatedAt: 2025-06-21T11:50:34.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Retrieve a Customer 

Retrieve the Customer details

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Customers.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/customers"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{customer_id}": {
      "get": {
        "description": "",
        "operationId": "get_{customer_id}",
        "responses": {
          "200": {
            "description": ""
          }
        },
        "parameters": [
          {
            "in": "path",
            "name": "customer_id",
            "schema": {
              "type": "string"
            },
            "required": true
          }
        ]
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/update-a-customer.md -->

---
updatedAt: 2025-06-21T11:50:46.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Update a Customer 

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Customers.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/customers"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/{customer_id}": {
      "put": {
        "description": "",
        "operationId": "put_{customer_id}",
        "responses": {
          "200": {
            "description": ""
          }
        },
        "parameters": [
          {
            "in": "path",
            "name": "customer_id",
            "schema": {
              "type": "string"
            },
            "required": true
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "properties": {
                  "first_name": {
                    "type": "string",
                    "default": "Ahmed",
                    "description": "The first name of the customer"
                  },
                  "middle_name": {
                    "type": "string",
                    "default": "K",
                    "description": "The middle name of the customer"
                  },
                  "last_name": {
                    "type": "string",
                    "default": "Customer",
                    "description": "The last name of the customer"
                  },
                  "email": {
                    "type": "string",
                    "default": "customer@test.com",
                    "description": "The email of the customer.(Required if the phone is not provided)"
                  },
                  "phone": {
                    "type": "object",
                    "properties": {
                      "country_code": {
                        "type": "string",
                        "default": "965",
                        "description": "The country code of the mobile number."
                      },
                      "number": {
                        "type": "string",
                        "default": "512345678",
                        "description": "The number of the customer without the country code."
                      }
                    },
                    "required": [
                      "country_code"
                    ],
                    "description": "The phone number of the customer.(Required if the email  is not provided)"
                  }
                },
                "type": "object",
                "required": [
                  "first_name"
                ]
              }
            }
          }
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/customer-list.md -->

---
updatedAt: 2025-06-21T11:50:59.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# List All Customers

Retreive all the customers created using the API key

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Customers.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/customers"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/list/": {
      "post": {
        "description": "",
        "operationId": "get_list",
        "responses": {
          "200": {
            "description": ""
          }
        },
        "parameters": [],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "properties": {
                  "limit": {
                    "type": "string",
                    "default": "50"
                  },
                  "page": {
                    "type": "string",
                    "default": "1"
                  },
                  "starting_after": {
                    "type": "string",
                    "default": "cus_TS1234567890"
                  }
                },
                "type": "object"
              }
            }
          }
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/files.md -->

---
updatedAt: 2025-06-12T00:07:57.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Files

The section will describe the file API overview, request model, and response model.

## Overview

The files API endpoint in Tap is used to upload files to the Tap server. This is typically used in the onboarding process for merchants, where the file IDs are required for creating a business account, uploading required documents such as ID, commercial registration license, and logo, and for other API requests.

## File Request Example

To upload a file, a request of type multipart/form-data is required. The request must include the file to be uploaded, as well as the parameters for creating a file. These parameters are listed in the [File Body Request Table](https://ixlcfimy.readme.io/reference/files#file-body-request-table-multipartform-data).

After the file is uploaded, the response will include a file ID that can be used to reference the file in other API requests. It is important to note that there are limits to the file size and type that can be uploaded, and files that exceed these limits will not be accepted by the Tap server.

#### File Body Request Table (multipart/form-data)

<Table align={["left","left","left","left"]}>
  <thead>
    <tr>
      <th>
        Field Name
      </th>

      <th>
        Field Type
      </th>

      <th>
        Description
      </th>

      <th>
        Data Format
      </th>
    </tr>
  </thead>

  <tbody>
    <tr>
      <td>
        `file`
      </td>

      <td>
        file
      </td>

      <td>
        *required*\
        The file to be uploaded. This should follow the specifications of RFC 2388 (which defines file transfers for the multipart/form-data protocol).
      </td>

      <td>
        [file](https://ixlcfimy.readme.io/reference/files#file-format-table-possible-values)
      </td>
    </tr>

    <tr>
      <td>
        `purpose`
      </td>

      <td>
        string
      </td>

      <td>
        *required*\
        The purpose of the file. Possible values are business\_icon, business\_logo, customer\_signature, dispute\_evidence, finance\_report\_run, identity\_document, pci\_document, sigma\_scheduled\_query, or tax\_document\_user\_upload, memorandum\_association, bank\_statement , bank\_certificate, article\_of\_association, commercial\_registration  

        For more details check [File Purpose](https://ixlcfimy.readme.io/reference/files#file-purpose-table)
      </td>

      <td>
        Text
      </td>
    </tr>

    <tr>
      <td>
        `title`
      </td>

      <td>
        string
      </td>

      <td>
        *required*\
        Title of the document
      </td>

      <td>
        Text
      </td>
    </tr>

    <tr>
      <td>
        `file_link_create`
      </td>

      <td>
        boolean
      </td>

      <td>
        *required*\
        Whether to create a public link for the newly created file
      </td>

      <td>
        true/false
      </td>
    </tr>

    <tr>
      <td>
        `expires_at`
      </td>

      <td>
        timestamp
      </td>

      <td>
        *required*\
        A future timestamp after which the link will no longer be usable.\
        ( use millisecond formate)
      </td>

      <td>
        millisecond
      </td>
    </tr>

    <tr>
      <td>
        `file_link_meta_data`
      </td>

      <td>
        object
      </td>

      <td>
        *optional*\
        Set of key-value pairs that you can attach to an object. This can be useful for storing additional information about the object in a structured format.
      </td>

      <td>

      </td>
    </tr>
  </tbody>
</Table>

#### File Purpose Table

| PURPOSE                    | SUPPORTED FILE FORMATS                                                             | DESCRIPTION                          | MAX SIZE |
| :------------------------- | :--------------------------------------------------------------------------------- | :----------------------------------- | :------- |
| `business_logo`            | A business logo.                                                                   | GIF, JPEG, PNG                       | 512KB    |
| `customer_signature`       | A customer signature.                                                              | JPG, PNG                             | 4MB      |
| `dispute_evidence`         | Evidence to submit with a dispute response.                                        | JPEG, PDF, PNG                       | 8MB      |
| `identity_document`        | A document to verify the identity of an account owner during account provisioning. | JPEG, PNG                            | < 10MB   |
| `pci_document`             | A self-assessment PCI questionnaire.                                               | PDF                                  | 16MB     |
| `tax_document_user_upload` | A user-uploaded tax document.A user-uploaded tax document.                         | CSV, DOCX, JPG, PDF, PNG, XLS, XLSX, | 16MB     |

#### File Format Table (Possible values)

| FILE FORMAT | MIME TYPE                                                                                                                                      |
| :---------- | :--------------------------------------------------------------------------------------------------------------------------------------------- |
| CSV         | text/csv                                                                                                                                       |
| DOCX        | application/vnd.openxmlformats-officedocument.wordprocessingml.documentapplication/vnd.openxmlformats-officedocument.wordprocessingml.document |
| GIF         | image/gif                                                                                                                                      |
| PNG         | image/png                                                                                                                                      |
| JPEG        | image/jpeg                                                                                                                                     |
| PDF         | application/pdf                                                                                                                                |
| XLS         | application/vnd.ms-excel                                                                                                                       |
| XLSX        | application/vnd.openxmlformats-officedocument.spreadsheetml.sheet                                                                              |

## File Response Example

After uploading a file, the JSON response will be returned with the file id that is required in some APIs. In the following table, you will find the response details.

<Table align={["left","left","left"]}>
  <thead>
    <tr>
      <th>
        Key
      </th>

      <th>
        Value
      </th>

      <th>
        Description
      </th>
    </tr>
  </thead>

  <tbody>
    <tr>
      <td>
        `id`
      </td>

      <td>
        string
      </td>

      <td>
        *optional*\
        File id, Its unique ID provide by Tap
      </td>
    </tr>

    <tr>
      <td>
        `object`
      </td>

      <td>
        string
      </td>

      <td>
        *optional*\
        Name of the object-"file"
      </td>
    </tr>

    <tr>
      <td>
        `live_mode`
      </td>

      <td>
        boolean
      </td>

      <td>
        *optional*\
        Environment mode
      </td>
    </tr>

    <tr>
      <td>
        `api_version`
      </td>

      <td>
        string
      </td>

      <td>
        *optional*\
        Tap API version
      </td>
    </tr>

    <tr>
      <td>
        `feature_version`
      </td>

      <td>
        string
      </td>

      <td>
        *optional*\
        Tap API feature version
      </td>
    </tr>

    <tr>
      <td>
        `created`
      </td>

      <td>
        integer
      </td>

      <td>
        *optional*\
        File created date and time, Measured in seconds since the Unix epoc
      </td>
    </tr>

    <tr>
      <td>
        `filename`
      </td>

      <td>
        string
      </td>

      <td>
        *optional*\
        Name of the file
      </td>
    </tr>

    <tr>
      <td>
        `purpose`
      </td>

      <td>
        string 
      </td>

      <td>
        *optional*\
        Purpose or Identification of the file (Please check the table File Formate to know Possible values & MAX SIZE)
      </td>
    </tr>

    <tr>
      <td>
        `size`
      </td>

      <td>
        integer
      </td>

      <td>
        *optional*\
        The size in bytes of the file
      </td>
    </tr>

    <tr>
      <td>
        `title`
      </td>

      <td>
        string
      </td>

      <td>
        *optional*\
        A user friendly title for the file
      </td>
    </tr>

    <tr>
      <td>
        `type`
      </td>

      <td>
        string
      </td>

      <td>
        *optional*\
        The type of the file returned (e.g., csv, pdf, jpg, or png).
      </td>
    </tr>

    <tr>
      <td>
        `url`
      </td>

      <td>
        string
      </td>

      <td>
        *optional*\
        URL of the file
      </td>
    </tr>

    <tr>
      <td>
        `links`
      </td>

      <td>
        array[object]
      </td>

      <td>
        *optional*\
        List of file links
      </td>
    </tr>
  </tbody>
</Table>

```json
{
  "id": "file_641212279714869248",
  "object": "file",
  "live_mode": false,
  "api_version": "1.0",
  "feature_version": "1.0",
  "created": 1572947320,
  "filename": "8801760e0a28ae2105e4ada503e30b8c.jpg",
  "purpose": "identity_document",
  "size": 346827,
  "title": "test",
  "type": "jpg",
  "url": "/files/file_641212279714869248",
  "links": [
    {
      "id": "link_641212281036075008",
      "object": "file_link",
      "live_mode": true,
      "api_version": "1.0",
      "feature_version": "1.0",
      "created": 1572947320,
      "expired": false,
      "expires_at": 1234567,
      "metadata": {
        "key1": "value1",
        "key2": "value2"
      },
      "url": "/links/fl_test_641212281036075009"
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/create-a-file.md -->

---
updatedAt: 2025-06-12T00:07:57.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a File

This endpoint creates a file.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "files.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/files"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a File",
        "description": "This endpoint creates a file.",
        "operationId": "create-a-file",
        "parameters": [
          {
            "name": "accept",
            "in": "header",
            "schema": {
              "type": "string",
              "default": "multipart/form-data"
            }
          }
        ],
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "purpose",
                  "file",
                  "title",
                  "expires_at",
                  "file_link_create"
                ],
                "properties": {
                  "purpose": {
                    "type": "string",
                    "description": "The purpose of the file. Possible values are business_icon, business_logo, customer_signature, dispute_evidence, finance_report_run, identity_document, pci_document, sigma_scheduled_query, or tax_document_user_upload.",
                    "default": "identity_document"
                  },
                  "file": {
                    "type": "string",
                    "description": "The file to upload. The file should follow the specifications of RFC 2388 (which defines file transfers for the multipart/form-data protocol).",
                    "default": "file_990913504414658560",
                    "format": "binary"
                  },
                  "title": {
                    "type": "string",
                    "description": "Title of the document",
                    "default": "Civil ID"
                  },
                  "expires_at": {
                    "type": "string",
                    "description": "A future timestamp after which the link will no longer be usable.",
                    "default": "1913743462",
                    "format": "date-time"
                  },
                  "file_link_create": {
                    "type": "boolean",
                    "description": "Whether to create a public link for the newly created file",
                    "default": true
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/webhook-api.md -->

---
updatedAt: 2025-06-12T00:08:09.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Payout Webhook and Download API

This documentation outlines the integration process for receiving and handling payout information through our Webhook and Payout Download API. The process is designed to provide detailed payout information, including transaction-level data, to our users whether merchants or platforms.

# Flow Overview

**Payout Webhook:** Initiated for each payout, this webhook sends a summary of payout-related information.\
**Payout Download API:** After receiving a payout ID from the webhook, this API is used to download detailed payout files, including transaction-level data.

# Payout Webhook Specification

## Payout Webhook structure

**The webhook response includes the following objects:**

* ***payoutId*** :Unique identifier for the payout.
* ***payoutStatus*** : Shows status of the payout (PENDING, INITIATED, FAILED, PAID\_OUT).
* ***payoutDate*** :Date when the payout was processed.
* ***payoutAmount***: Total amount of the payout.
* ***payoutCurrency***: Currency of the payout amount.
* ***merchantId***: Unique identifier for the merchant.
* ***wallet*** :  Which will include walletId, legacy\_id, walletCountry, wallet Bank (bankId, bankCountry, bankName, swift and beneficiary information (beneficiaryName and beneficiaryIBAN).

### Response Example

```curl Payout Response
{
  "id": "payout_33271023375023",
  "status": "PAID_OUT",
  "date": 1698589980000,
  "amount": 8.16,
  "currency": "SAR",
  "merchant_id": "26374580",
  "wallet": {
    "id": "26374580",
    "legacy_id": "26374580",
    "country": "SA",
    "bank": {
      "id": "55",
      "country": "SA",
      "name": "RAJHI",
      "swift": "RJHISARI",
      "beneficiary": {
        "name": "Nowaf Naif D Almarkhan",
        "iban": "XXXXX8715"
      }
    }
  }
}
```

## Webhook Endpoint

User needs to provide an endpoint to receive webhook notifications. This endpoint should be capable of handling HTTPS POST responses with a JSON payload.

Also there is an alternative approach to filtering the payout report according to specific dates. Instead of manually sorting through the report, you can utilize our "List All Payouts" endpoint, which provides the functionality to filter the report based on specific dates. By utilizing this endpoint, you will be able to streamline the process and efficiently extract the desired data without the need for manual filtering.

## List all payout endpoint

### Request Example

```
curl --request POST \
  --url https://api.tap.company/v2/payouts/list \
  --header 'authorization: Bearer sk_test_UCSe**********zyh8' \
  --header 'content-type: application/json' \
  --data '{
	"period": {
		"date": {
			"from": 1701523751000,
			"to": 1704202151000
		}
	}
}'

```

### Response Example

```curl
{
	"object": "list",
	"live_mode": false,
	"api_version": "V2",
	"count": 7,
	"has_more": false,
	"payouts": [
		{
			"id": "payout_1234567234567876",
			"status": "PAID_OUT",
			"date": 1690848301000,
			"amount": 7351.874,
			"currency": "KWD",
			"merchant_id": "20860903",
			"wallet": {
				"id": "wallet_34567876",
				"legacy_id": "34567876",
				"country": "KW",
				"bank": {
					"id": "10",
					"country": "KW",
					"name": "KFH",
					"swift": "KFHOKWKW",
					"beneficiary": {
						"name": "TEST",
						"iban": "XXXXX6275"
					}
				}
			},
			"settlements_available": true
		},
		{
			"id": "payout_1234567234567877",
			"status": "PAID_OUT",
			"date": 1691107501000,
			"amount": 10233.934,
			"currency": "KWD",
			"merchant_id": "20860903",
			"wallet": {
				"id": "wallet_34567877",
				"legacy_id": "34567877",
				"country": "KW",
				"bank": {
					"id": "10",
					"country": "KW",
					"name": "KFH",
					"swift": "KFHOKWKW",
					"beneficiary": {
						"name": "TEST",
						"iban": "XXXXX6275"
					}
				}
			},
			"settlements_available": true
		},
		{
			"id": "payout_1234567234567879",
			"status": "PAID_OUT",
			"date": 1691193901000,
			"amount": 7197.136,
			"currency": "KWD",
			"merchant_id": "20860903",
			"wallet": {
				"id": "wallet_34567879",
				"legacy_id": "34567879",
				"country": "KW",
				"bank": {
					"id": "10",
					"country": "KW",
					"name": "KFH",
					"swift": "KFHOKWKW",
					"beneficiary": {
						"name": "TEST",
						"iban": "XXXXX6275"
					}
				}
			},
			"settlements_available": true
		},
		{
			"id": "payout_1234567234567878",
			"status": "PAID_OUT",
			"date": 1691625901000,
			"amount": 7300.088,
			"currency": "KWD",
			"merchant_id": "20860903",
			"wallet": {
				"id": "wallet_34567878",
				"legacy_id": "34567878",
				"country": "KW",
				"bank": {
					"id": "10",
					"country": "KW",
					"name": "KFH",
					"swift": "KFHOKWKW",
					"beneficiary": {
						"name": "TEST",
						"iban": "XXXXX6275"
					}
				}
			},
			"settlements_available": false,
			"settlements_description": ""
		},
		{
			"id": "payout_1234567234567871",
			"status": "PAID_OUT",
			"date": 1691798701000,
			"amount": 15767.762,
			"currency": "KWD",
			"merchant_id": "20860903",
			"wallet": {
				"id": "wallet_34567871",
				"legacy_id": "34567871",
				"country": "KW",
				"bank": {
					"id": "10",
					"country": "KW",
					"name": "KFH",
					"swift": "KFHOKWKW",
					"beneficiary": {
						"name": "TEST",
						"iban": "XXXXX6275"
					}
				}
			},
			"settlements_available": true
		},
		{
			"id": "payout_1234567234567872",
			"status": "PAID_OUT",
			"date": 1691885101000,
			"amount": 7917.486,
			"currency": "KWD",
			"merchant_id": "20860903",
			"wallet": {
				"id": "wallet_34567872",
				"legacy_id": "34567872",
				"country": "KW",
				"bank": {
					"id": "10",
					"country": "KW",
					"name": "KFH",
					"swift": "KFHOKWKW",
					"beneficiary": {
						"name": "TEST",
						"iban": "XXXXX6275"
					}
				}
			},
			"settlements_available": true
		},
		{
			"id": "payout_1234567234567873",
			"status": "PAID_OUT",
			"date": 1692057901000,
			"amount": 11190.685,
			"currency": "KWD",
			"merchant_id": "20860903",
			"wallet": {
				"id": "wallet_34567873",
				"legacy_id": "34567873",
				"country": "KW",
				"bank": {
					"id": "10",
					"country": "KW",
					"name": "KFH",
					"swift": "KFHOKWKW",
					"beneficiary": {
						"name": "TEST",
						"iban": "XXXXX6275"
					}
				}
			},
			"settlements_available": true
		}
	]
}

```

## Security

Webhook responses will include a signature header for verification. Please ensure your endpoint validates this signature before processing the endpoint.

# Payout Download API

The below describes the Payout Download API request and response. Again, note that in the request, you will be passing the Payout ID that you will get from the Payout Webhook:

## Request

```curl
curl --location 'https://api.tap.company/v2/payouts/download' \
--header 'Authorization: Bearer sk_live_jKA******************8Mn' \
--header 'Content-Type: application/json' \
--data '{
  "payouts": {
    "payout_id": [
      "payout_33235465657023"
    ]
  }
}'
```

###

**The payout request includes the following object:**

**payoutId:** The unique identifier for the payout (obtained from the webhook).

## Response

After executing the provided cURL command, you will receive a response in a file format. It is important that you save this file as it will be in the format of a zip file. Inside the zip file, you will find the payout information and sheets.

```curl text
PK����Re�W���9�����&���29102023  - CHARGES 332387573923.csv��Kn�0��z�`�p�Oeg$�������L�BmI����պ�z��$����n��_���?Q~����jӬ�CRZ�M(�._����|j�����	�~��)|��}[4M"�m��̷�7U[&�mZU���SQ���x#_}��fs�4T'&�;���N��_�1,B��p0qT|��-";9J��l|�98Q�8�E�W�b�J��\.��ۛ��N0���]���M��e���z����m������i�.ߎ�"(þ}�b�PJ�(HJ�y=������"�V�]���wBO�4m���5�fT.���o_]���w�c��q]�������h$��A����(λ�g(.�=�{����:�١L��ب�H�7��W:�N!(#)�,fY�5t���P��eYP��P!-�aD�@�2�*���p�/��f�˃#"N5�N<2�^C�[��λ`Wρ�Ș9w2^�~�5��xb���t�Q��r�Ө���I�V�G�Q��y%G�ߐ���Ռ�x6d����}�������3��(�cȼ>���
��9�P]�U
Bά�IX�2c����SO�_PK����Re�W��;,����/��-���29101023  - PAYOUT SUMMARY 3327134823.csvUOI�@��������<�w�B�$Ì�i��̓O���/���^��{�������E�)���0�� MbQ�b��P)b�,�Y�L|�YK��a��L$����"������4��0�5���L�|4��0��4)lQ;��b��
:h��g�Cʃ75a�{{"7����V��e��5�"&ǉ��PK�����Re�W���9�����&�����������������29102023  - CHARGES 33271023375023.csvPK�����Re�W��;,����/��-�������������}��29102023  - PAYOUT SUMMARY 33271023375023.csvPK���������������
```

## Sample Folder after Calling the Payout Download API

You can find a sample of the payout folder that will be downloaded after calling the above API by clicking on this [link](https://drive.google.com/drive/folders/1D5YTG5ZucN8urWquzbh7rtEt3IeoLWgi).

# File Structure

Each payout file would have the two standard sheets below:

***Summary Sheet:*** This contains a summarized information of the payout.\
***Charges Sheet:*** List of charges associated with the payout.

Aside from the two standard sheets above, there could be additional sheets for potential transaction types (refunds, disputes, dispute\_release) affecting the payout amount:

***Refund Sheet:*** List of refunds associated with the payout. Note that refunds reduce the payment amount.\
***Dispute Sheet:*** List of transactions that are disputed by cardholders. Note that disputes reduce the payment      amount.\
***Dispute\_Release Sheet:*** List of transactions that were disputed earlier and resolved in favor of the merchant. Note that disputes releases increase the payment amount.

* Disputed transactions, if any, are received by us from issuer banks, where upon receipt, we would place the transaction, or equivalent amount, on hold. Hence, an incoming dispute reduces the payout amount.
* The subsequent actions can be in days or months after the receipt of the disputes, depending on the case, and are either releasing the transection or chargeback the transaction, depending on the dispute resolution.
* If the resolution was to release the transaction, then this will be listed in Dispute\_Release sheet (of a future payout).
* If the resolution was to chargeback the transaction, there won't be any further impact to the payout amount (of any future payout) as the transaction was placed on hold earlier.
* Dispute resolution is carried out based on the scheme dispute guidelines.

### Additional Information

* The webhook and payout file is at a payout level irrespective of how many payouts the user has in a given day.
* In case of a combined payout for multiple wallets/terminals, the process remains the same, where the webhook and payout files will be at a payout level.

**Security and Authentication**\
Authentication details for accessing the Payout Download API will be provided separately. Please ensure secure handling of all credentials and access tokens.

# Integration Steps

1. Set up a secure endpoint to receive webhook notifications.
2. Validate the webhook signature.
3. Use the payoutId from the webhook to call the Payout Download API.
4. Process and store the data from the downloaded payout files as per your system requirements.


---
<!-- https://developers.tap.company/reference/testing-cards.md -->

---
updatedAt: 2026-10-28T13:02:41.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Test Cards Numbers

Please use the following test card number to simulate the charging process as your customer.

Note: To enter the KNET test card number on the KNET page, select KNET Test Card \[KNET1] option from the Bank drop-down list.

## Local Payment Methods

| Payment Method | Card Number      | Expiry Date | PIN/CVV        | Status       |
| :------------- | :--------------- | :---------- | :------------- | :----------- |
| KNET           | 8888880000000001 | 09/30       | 1234           | CAPTURED     |
| KNET           | 8888880000000002 | 09/30       | 1234           | CAPTURED     |
| KNET           | 8888880000000001 | 05/21       | 1234           | NOT CAPTURED |
| Benefit        | 4600410123456789 | 12/27       | 1234           | CAPTURED     |
| Benefit        | 7777770123456789 | 12/27       | 1234           | NOT CAPTURED |
| Benefit        | 1111110123456789 | 12/27       | 1234           | DECLINED     |
| Naps/QPay      | 4215375500883243 | 12/26       | 944 (OTP 1234) | CAPTURED     |
| Naps/QPay      | 4712580028965277 | 12/26       | 878 (OTP 1234) | CAPTURED     |
| Naps/QPay      | 5318012475972742 | 10/26       | 944 (OTP 1234) | CAPTURED     |
| JAYWAN         | 6690109000011016 | 01/39       | 100            | CAPTURED     |
| JAYWAN         | 6690109000011008 | 01/39       | 100            | CAPTURED     |
| JAYWAN         | 6690109000011032 | 01/39       | 100            | DECLINED     |
| JAYWAN         | 6690109000011057 | 01/39       | 100            | DECLINED     |

## Credit/Debit Cards

| Payment Method   | Card Number      | 3D Secure Enrolled |
| :--------------- | :--------------- | :----------------- |
| MasterCard       | 5123450000000008 | Yes                |
| MasterCard       | 5111111111111118 | No                 |
| VISA             | 4508750015741019 | Yes                |
| VISA             | 4012000033330026 | No                 |
| VISA             | 4440000009900010 | Yes                |
| VISA             | 4440000042200014 | Yes                |
| VISA             | 4440000042200022 | Yes                |
| American Express | 345678901234564  | Yes                |
| American Express | 371449635398431  | No                 |
| Mada             | 4464040000000007 | Yes                |
| Mada             | 5588480000000003 | No                 |
| OmanNet          | 4837915060379278 | Yes                |

## Expiry Dates

| Expiry Date | Transaction Response    |
| :---------- | :---------------------- |
| 01/39       | APPROVED                |
| 05/22       | DECLINED                |
| 04/27       | EXPIRED\_CARD           |
| 08/28       | TIMED\_OUT              |
| 01/37       | ACQUIRER\_SYSTEM\_ERROR |
| 02/37       | UNSPECIFIED\_FAILURE    |
| 05/37       | UNKNOWN                 |
| 07/30       | APPROVED (OmanNet)      |

## CSC/CVV

|                         | CSC/CVV           | Response Gateway Code for MasterCard & Visa Cards |
| :---------------------- | :---------------- | :------------------------------------------------ |
| MasterCard & Visa Cards | 100               | MATCH                                             |
| MasterCard & Visa Cards | 101               | NOT\_PROCESSED                                    |
| MasterCard & Visa Cards | 102               | NO\_MATCH                                         |
| American Express        | 1000              | MATCH                                             |
| American Express        | 1010              | NOT\_PROCESSED                                    |
| American Express        | 1020              | NO\_MATCH                                         |
| OmanNet                 | 844 (OTP is 9999) | MATCH                                             |

<br />

<br />

## STC Pay Phone Numbers

| Country Code | Phone Number |
| :----------- | :----------- |
| 966          | 548220713    |
| 966          | 550955806    |
| 966          | 554748162    |
| 966          | 554774102    |


---
<!-- https://developers.tap.company/reference/charge-response-codes.md -->

---
updatedAt: 2026-01-19T06:59:00.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Charges Response Codes

| Code | Message                                   |
| :--- | :---------------------------------------- |
| 000  | Captured                                  |
| 100  | Initiated                                 |
| 301  | Abandoned                                 |
| 302  | Canceled                                  |
| 303  | Deferred                                  |
| 304  | Expired                                   |
| 401  | Failed                                    |
| 402  | Failed, Invalid Parameter                 |
| 403  | Failed, Duplicate                         |
| 404  | Failed, Locked                            |
| 405  | Failed, Invalid Card No                   |
| 406  | Failed, Invalid Expiry                    |
| 407  | Failed, Expired Card                      |
| 408  | Failed, Unspecified Failure               |
| 501  | Declined                                  |
| 502  | Declined, Incorrect CSC/CVV               |
| 503  | Declined, 3D Security - Incorrect         |
| 504  | Declined, 3D Security - Card not Enrolled |
| 505  | Declined, Insufficient Funds              |
| 506  | Declined, Transaction Type Not Supported  |
| 507  | Declined, Card Issuer                     |
| 508  | Declined, Card Issuer - No Reply          |
| 509  | Declined, Card Issuer - Do not Contact    |
| 510  | Declined, Card Issuer - Referral Response |
| 511  | Declined, Card Issuer - Error             |
| 512  | Declined, Not Authenticated               |
| 513  | Declined, Card Acquirer - Error           |
| 514  | Declined, Card Issuer - Risk Check        |
| 515  | Declined, Tap                             |
| 516  | Declined, Authentication Failed           |
| 701  | Restricted                                |
| 702  | Restricted, Retry Limit Exceeded          |
| 703  | Restricted, Bank                          |
| 704  | Restricted, Tap                           |
| 801  | Timed Out                                 |
| 901  | Unknown                                   |

<br />

# Authorize Response Codes

| Code | Message                                   |
| :--- | :---------------------------------------- |
| 000  | Captured                                  |
| 001  | Authorized                                |
| 100  | Initiated                                 |
| 301  | Abandoned                                 |
| 302  | Canceled                                  |
| 303  | Deferred                                  |
| 304  | Expired                                   |
| 401  | Failed                                    |
| 402  | Failed, Invalid Parameter                 |
| 403  | Failed, Duplicate                         |
| 404  | Failed, Locked                            |
| 405  | Failed, Invalid Card No                   |
| 406  | Failed, Invalid Expiry                    |
| 407  | Failed, Expired Card                      |
| 408  | Failed, Unspecified Failure               |
| 501  | Declined                                  |
| 502  | Declined, Incorrect CSC/CVV               |
| 503  | Declined, 3D Security - Incorrect         |
| 504  | Declined, 3D Security - Card not Enrolled |
| 505  | Declined, Insufficient Funds              |
| 506  | Declined, Transaction Type Not Supported  |
| 507  | Declined, Card Issuer                     |
| 508  | Declined, Card Issuer - No Reply          |
| 509  | Declined, Card Issuer - Do not Contact    |
| 510  | Declined, Card Issuer - Referral Response |
| 511  | Declined, Card Issuer - Error             |
| 512  | Declined, Not Authenticated               |
| 513  | Declined, Card Acquirer - Error           |
| 514  | Declined, Card Issuer - Risk Check        |
| 515  | Declined, Tap                             |
| 516  | Declined, Authentication Failed           |
| 601  | Void                                      |
| 701  | Restricted                                |
| 702  | Restricted, Retry Limit Exceeded          |
| 703  | Restricted, Bank                          |
| 704  | Restricted, Tap                           |
| 801  | Timed Out                                 |
| 901  | Unknown                                   |

# Refunds Response Codes

| Code | Message                                |
| :--- | :------------------------------------- |
| 000  | Refunded                               |
| 100  | Pending                                |
| 200  | In Progress                            |
| 301  | Canceled                               |
| 401  | Failed                                 |
| 402  | Failed, Invalid Parameter              |
| 403  | Failed, Duplicate                      |
| 501  | Declined                               |
| 502  | Declined, Insufficient Balance         |
| 503  | Declined, Refund not Supported         |
| 504  | Declined, Partial Refund not Supported |
| 601  | Restricted                             |
| 602  | Restricted, Bank                       |
| 701  | Timed Out                              |
| 801  | Unknown                                |

## &#x20;HTTP Response Codes

| Code                               | Description                                                                                  |
| :--------------------------------- | :------------------------------------------------------------------------------------------- |
| 200 - OK                           | Everything worked as expected.                                                               |
| 400 - Bad Request                  | The request was unacceptable, often due to missing a required parameter.                     |
| 401 - Unauthorized                 | No Valid API key was provided.                                                               |
| 402 - Request Failed               | The parameters were valid but the request failed.                                            |
| 403 - Forbidden                    | Access is denied.                                                                            |
| 404 - Not Found                    | The requested resource does not exist.                                                       |
| 409 - Conflict                     | The request conflicts with another request.                                                  |
| 429 - Too Many Requests            | Too many requests hit the API quickly. We recommend an exponential backoff of your requests. |
| 500, 502, 503, 504 - Server Errors | Something went wrong on Tap's end.                                                           |

# Error Codes 'Bad Requests'

If the API request fails, Tap returns an appropriate error code

| Code | Description                                                                 |
| :--- | :-------------------------------------------------------------------------- |
| 1100 | Header values are missing                                                   |
| 1101 | Secret API Key and Environment are mismatched                               |
| 1102 | Request values are empty                                                    |
| 1103 | Required inputs are invalid                                                 |
| 1104 | Customer id is missing                                                      |
| 1105 | Customer id is invalid                                                      |
| 1106 | Customer not found                                                          |
| 1107 | Customer id is not matching with existing customer                          |
| 1108 | Save card features are not enabled                                          |
| 1109 | Non-3D secure transactions are not allowed                                  |
| 1110 | Redirect URL is missing                                                     |
| 1111 | Redirect URL is invalid                                                     |
| 1112 | Authorize id is missing                                                     |
| 1113 | Authorize id is invalid                                                     |
| 1114 | Please check the Authorize status                                           |
| 1115 | Authorize not found                                                         |
| 1116 | Save card feature not supported for this transaction                        |
| 1117 | Amount is invalid                                                           |
| 1118 | Currency code is invalid                                                    |
| 1119 | Currency code not supported                                                 |
| 1120 | Statement descriptor is invalid or length should be less than 60 characters |
| 1121 | The 'description' should be less than 1000 characters                       |
| 1122 | Merchant order reference length should be less than 100 characters          |
| 1123 | Merchant transaction reference length should be less than 100 characters    |
| 1124 | Source id is missing                                                        |
| 1125 | Source id is invalid                                                        |
| 1126 | Source already used, Please create the new source                           |
| 1127 | The metadata key length should be less than 250 characters                  |
| 1128 | Metadata value length should be less than 1000 characters                   |
| 1129 | Customer id or Customer information is required                             |
| 1130 | Customer's first name is required                                           |
| 1131 | Customer's first name length should be less than 150 characters             |
| 1132 | Customer last name is required                                              |
| 1133 | Customer last name length should be less than 150 characters                |
| 1134 | Customer middle name length should be less than 150 characters              |
| 1135 | Phone number is required                                                    |
| 1136 | Phone number country code is invalid                                        |
| 1137 | Phone number is invalid                                                     |
| 1138 | Email Address is invalid                                                    |
| 1139 | Customer phone number or email address is required                          |
| 1140 | Card number is invalid                                                      |
| 1141 | Card expiry is invalid                                                      |
| 1142 | Charge id is missing                                                        |
| 1143 | Charge id is invalid                                                        |
| 1144 | Charge id not found                                                         |
| 1145 | Authenticate type is missing                                                |
| 1146 | Authenticate type is invalid                                                |
| 1147 | Confirmation code is missing                                                |
| 1148 | Confirmation code is invalid                                                |
| 1149 | Currency code is not matching with existing currency code                   |
| 1150 | Capture amount exceeds with the outstanding authorized amount               |
| 1151 | Gateway timed out                                                           |
| 1152 | Invalid authorize auto schedule type                                        |
| 1153 | Invalid authorize auto schedule time                                        |
| 1154 | BIN is missing                                                              |
| 1155 | BIN is invalid                                                              |
| 1156 | Refund reason is missing                                                    |
| 1157 | Refund reason length should be less than 250 characters                     |
| 1158 | Refund id is missing                                                        |
| 1159 | Refund id is invalid                                                        |
| 1160 | Refund not found                                                            |
| 1161 | Requested refund amount exceeds                                             |
| 1162 | Invalid row count should be less than or equal to 50                        |
| 1163 | Provided card is not supported, Please try with another card                |
| 1164 | Merchant id is invalid                                                      |
| 1165 | Transfer id is missing                                                      |
| 1166 | Transfer id is invalid                                                      |
| 1167 | Transfer not found                                                          |
| 1168 | Requested transfer amount exceeds with charge amount                        |
| 1169 | Destination and Application cannot be applied in the same charge request    |
| 1170 | Transfer Currency code is invalid                                           |
| 1171 | Destination id cannot be duplicated                                         |
| 1172 | Destination id invalid                                                      |
| 2100 | Invalid JSON request                                                        |
| 2101 | The server is currently unavailable (overloaded or down)                    |
| 2102 | Request not found                                                           |
| 2103 | Application Required                                                        |
| 2104 | Invalid API Key                                                             |
| 2105 | API credentials are required                                                |
| 2106 | Please use the secret key, the public key given                             |
| 2107 | Authorization Required                                                      |
| 2108 | It is likely that you need to grant permission\_name                        |
| 4100 | Card validation failed - card name can only have 10 integer values          |
| 4101 | Card validation failed - Card has expired                                   |
| 4102 | Card validation failed - cvc is too short/long                              |
| 9998 | Required inputs are invalid. Please check the currency or amount            |
| 9999 | Internal server error                                                       |

# Standard Errors

Each error has a unique error code and description, errors are returned in an array of error objects. below is the schema and example of an error.

```Text Example
{
  "errors": [
    {
      "code": "1144",
      "description": "Charge not found"
    }
  ]
}
```

/


---
<!-- https://developers.tap.company/reference/getting-started-with-your-api-7.md -->

---
updatedAt: 2025-06-12T00:08:27.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Getting Started With Your API

This page will help you get started with BIN.

This is where you show your users how to set it up. You can use code samples, like this:

```javascript
$http.post('/someUrl', data).success(successCallback);

alert('test');
```

Try typing `/` to see how easy it is to add more content!


---
<!-- https://developers.tap.company/reference/download-disputes.md -->

---
updatedAt: 2025-06-12T00:08:28.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Download Disputes

This endpoint allows you to retrieve a list of disputes with detailed information for each dispute. The response returned can be saved in a CSV file.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "disputes.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v2/disputes/"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization",
        "x-bearer-format": "bearer",
        "x-default": "sk_test_XKokBfNWv6FIYuTMg5sLPjhJ"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/download": {
      "post": {
        "summary": "Download Disputes",
        "description": "This endpoint allows you to retrieve a list of disputes with detailed information for each dispute. The response returned can be saved in a CSV file.",
        "operationId": "download-disputes",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "period"
                ],
                "properties": {
                  "period": {
                    "type": "object",
                    "description": "Retrieve disputes for a selected period",
                    "properties": {
                      "date": {
                        "type": "object",
                        "description": "the exact date to retrieve in",
                        "properties": {
                          "from": {
                            "type": "string",
                            "description": "Timestamp of the exact date/time you want to generate disputes from",
                            "default": "1736507775000"
                          },
                          "to": {
                            "type": "string",
                            "description": "Timestamp of the exact date/time you want to generate disputes to",
                            "default": "1739186175000"
                          }
                        }
                      }
                    }
                  },
                  "merchants": {
                    "type": "array",
                    "description": "List of merchant IDs for which the charges are being queried",
                    "default": [
                      "599424"
                    ],
                    "items": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "text/plain": {
                "examples": {
                  "Result": {
                    "value": "payout_id,settlement_id,charge_id,currency,amount,status,authorization_id,status_code,status_message,gateway_code,gateway_message,issuer_code,issuer_message,charge_date,capture_date,post_date,settlement_date,payout_date,track_id,reference_gateway,reference_acquirer,reference_transaction,reference_order,receipt,customer_id,customer_name,customer_phone_code,customer_phone,customer_email,first_eight,last_four,issuer_country,payment_method,payment_scheme,payment_type,merchant_id,product,post_currency,post_amount,fee,fee_vat,net_amount,metadata_1,metadata_2,metadata_3,metadata_4,metadata_5\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:43 AM,28/07/2024 12:44 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 10:33 AM,28/07/2024 10:35 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,MASTERCARD,MASTERCARD,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:50 AM,28/07/2024 11:52 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 11:58 AM,28/07/2024 11:59 AM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,VISA,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:02 PM,28/07/2024 12:03 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:12 PM,28/07/2024 12:13 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 12:16 PM,28/07/2024 12:16 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 01:38 PM,28/07/2024 01:38 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:50 PM,28/07/2024 02:50 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 02:57 PM,28/07/2024 02:57 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 03:00 PM,28/07/2024 03:00 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,200.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:25 PM,28/07/2024 06:26 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,DEBIT,599242,GOSELL,AED,200.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,950.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 06:28 PM,28/07/2024 06:28 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,VISA,CREDIT,599242,GOSELL,AED,950.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:39 PM,28/07/2024 07:39 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,\npayout_xxxx,settlement_xxxx,chg_xxxx,AED,160.000,CAPTURED,xxxx,\"000 \",Captured,\"0 \",Transaction Approved,\"00 \",Approved,28/07/2024 07:41 PM,28/07/2024 07:42 PM,28/07/2024,04/08/2024,04/08/2024,tck_xxxx,\"xxxx\",xxxx,\"xxxx-xxxx-xxxx-xxx\",\"xxxx-xxxx-xxxx-xxxx\",\"xxxx\",cus_xxxx,John Doe,965,\"xxxxx\",test@hotmail.com,xxxxxx,xxxx,QA,APPLE_PAY,MASTERCARD,DEBIT,599242,GOSELL,AED,160.000,xxx,0.000,xxx,,,,,"
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/getting-started-with-your-api-17.md -->

---
updatedAt: 2025-06-12T00:08:28.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Getting Started With Your API

This page will help you get started with Tokens (Encrypted Card).

This is where you show your users how to set it up. You can use code samples, like this:

```javascript
$http.post('/someUrl', data).success(successCallback);

alert('test');
```

Try typing `/` to see how easy it is to add more content!


---
<!-- https://developers.tap.company/reference/create-a-connect-url.md -->

---
updatedAt: 2025-09-24T13:20:05.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# Create a Connect URL

This endpoint converts a lead into a connect URL which the merchant can complete the onboarding process.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "connect.",
    "version": "1.0"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v3/connect"
    }
  ],
  "security": [],
  "paths": {
    "/": {
      "post": {
        "summary": "Create a Connect URL",
        "description": "This endpoint converts a lead into a connect URL which the merchant can complete the onboarding process.",
        "operationId": "create-a-connect-url",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "scope",
                  "lead",
                  "redirect",
                  "post"
                ],
                "properties": {
                  "scope": {
                    "type": "string",
                    "description": "Authenticating the lead created and converting it to an account if all validation rules are met",
                    "default": "merchant"
                  },
                  "data": {
                    "type": "array",
                    "description": "Array of data to be sent by connect after account creation to the post url: \"operation\" , \"brand\" , \"entity\" , \"merchant\"",
                    "default": [
                      "operation",
                      "brand",
                      "entity",
                      "merchant"
                    ],
                    "items": {
                      "type": "string"
                    }
                  },
                  "lead": {
                    "type": "object",
                    "description": "Contains information about the lead",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "Lead ID created for the merchant using the lead API.",
                        "default": "led_xxxx"
                      }
                    }
                  },
                  "board": {
                    "type": "object",
                    "description": "Configuration settings related to the display and editability of interface",
                    "properties": {
                      "editable": {
                        "type": "boolean",
                        "description": "Enable the modification of the already added information from the lead",
                        "default": true
                      },
                      "display": {
                        "type": "boolean",
                        "description": "Show/Hide the board details after completing the connect flow. Board will contains the below information: Brand info-Entity “License” info-Individual “users” info-Tax “if any‘ info-Bank info",
                        "default": true
                      }
                    }
                  },
                  "redirect": {
                    "type": "object",
                    "description": "Redirection page following the account creation & board",
                    "required": [
                      "url"
                    ],
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "Redirection page following the account creation & board",
                        "default": "http://example.com/redirectUrl"
                      }
                    }
                  },
                  "post": {
                    "type": "object",
                    "description": "URL where the webhook is set up.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "URL for the merchant's post endpoint",
                        "default": "http://example.com/postUrl"
                      }
                    }
                  },
                  "webhook": {
                    "type": "object",
                    "description": "URL where the webhook is set up.",
                    "properties": {
                      "url": {
                        "type": "string",
                        "description": "Endpoint to push the operator details if wasn't sent previously on the post url",
                        "default": "http://example.com/webhookUrl"
                      }
                    }
                  },
                  "interface": {
                    "type": "object",
                    "description": "Configuration settings for customizing the appearance and behavior of the interface",
                    "properties": {
                      "direction": {
                        "type": "string",
                        "description": "Defines the text direction for the Connect Interface",
                        "default": "rtl"
                      },
                      "locale": {
                        "type": "string",
                        "description": "Specifies the language to be used in the Connect Interface",
                        "default": "en"
                      },
                      "edges": {
                        "type": "string",
                        "description": "Determines the style of the interface edges in the Connect Interface. Values available: curved-straight",
                        "default": "curved"
                      }
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"id\": \"connect_xxxx\",\n    \"created\": 1722856025033,\n    \"api_version\": \"v3\",\n    \"token\": \"xxxx\",\n    \"operator\": {\n        \"public_key\": \"pk_test_xxxx\"\n    },\n    \"scope\": \"auth\",\n    \"data\": [\n        \"operator\",\n        \"brand\",\n        \"entity\",\n        \"merchant\"\n    ],\n    \"lead\": {\n        \"id\": \"led_xxxx\"\n    },\n    \"board\": {\n        \"display\": true,\n        \"editable\": true\n    },\n    \"interface\": {\n        \"locale\": \"en\",\n        \"direction\": \"ltr\",\n        \"edges\": \"curved\"\n    },\n    \"connect\": {\n        \"url\": \"https://url-shortner.dev.tap.company/xxxx\"\n    },\n    \"redirect\": {\n        \"url\": \"https://example.com/redirectUrl\"\n    },\n    \"post\": {\n        \"url\": \"https://example.com/postUrl\"\n    },\n    \"lead_id\": \"led_xxxx\",\n    \"public_key\": \"pk_test_xxxx\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "id": {
                      "type": "string",
                      "example": "connect_xxxx"
                    },
                    "created": {
                      "type": "integer",
                      "example": 1722856025033,
                      "default": 0
                    },
                    "api_version": {
                      "type": "string",
                      "example": "v3"
                    },
                    "token": {
                      "type": "string",
                      "example": "xxxx"
                    },
                    "operator": {
                      "type": "object",
                      "properties": {
                        "public_key": {
                          "type": "string",
                          "example": "pk_test_xxxx"
                        }
                      }
                    },
                    "scope": {
                      "type": "string",
                      "example": "auth"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "string",
                        "example": "operator"
                      }
                    },
                    "lead": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "led_xxxx"
                        }
                      }
                    },
                    "board": {
                      "type": "object",
                      "properties": {
                        "display": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "editable": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        }
                      }
                    },
                    "interface": {
                      "type": "object",
                      "properties": {
                        "locale": {
                          "type": "string",
                          "example": "en"
                        },
                        "direction": {
                          "type": "string",
                          "example": "ltr"
                        },
                        "edges": {
                          "type": "string",
                          "example": "curved"
                        }
                      }
                    },
                    "connect": {
                      "type": "object",
                      "properties": {
                        "url": {
                          "type": "string",
                          "example": "https://url-shortner.dev.tap.company/xxxx"
                        }
                      }
                    },
                    "redirect": {
                      "type": "object",
                      "properties": {
                        "url": {
                          "type": "string",
                          "example": "https://example.com/redirectUrl"
                        }
                      }
                    },
                    "post": {
                      "type": "object",
                      "properties": {
                        "url": {
                          "type": "string",
                          "example": "https://example.com/postUrl"
                        }
                      }
                    },
                    "lead_id": {
                      "type": "string",
                      "example": "led_xxxx"
                    },
                    "public_key": {
                      "type": "string",
                      "example": "pk_test_xxxx"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "400",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {}
                }
              }
            }
          }
        },
        "deprecated": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": false,
    "proxy-enabled": true
  },
  "x-readme-fauxas": true
}
```


---
<!-- https://developers.tap.company/reference/get_new-endpoint-1.md -->

---
updatedAt: 2026-10-13T07:12:52.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# New Endpoint

This is your first endpoint! Edit this page to start documenting your API.

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "destinationsv4"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v4/destination"
    }
  ],
  "paths": {
    "/new-endpoint": {
      "get": {
        "summary": "New Endpoint",
        "description": "This is your first endpoint! Edit this page to start documenting your API.",
        "operationId": "get_new-endpoint",
        "responses": {
          "200": {
            "description": "Successful response"
          }
        }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization"
      }
    }
  },
  "x-readme": {
    "explorer-enabled": false,
    "proxy-enabled": true
  },
  "security": [
    {
      "sec0": []
    }
  ]
}
```


---
<!-- https://developers.tap.company/reference/get_new-endpoint-2.md -->

---
updatedAt: 2026-10-14T18:09:37.000Z
agentTools:
  projectIndex: https://developers.tap.company/llms.txt
---

# New Endpoint

This is your first endpoint! Edit this page to start documenting your API.

# OpenAPI definition

```json
{
  "openapi": "3.0.0",
  "info": {
    "version": "1.0.0",
    "title": "reversedestination"
  },
  "servers": [
    {
      "url": "https://api.tap.company/v4/reversedestination"
    }
  ],
  "paths": {
    "/new-endpoint": {
      "get": {
        "summary": "New Endpoint",
        "description": "This is your first endpoint! Edit this page to start documenting your API.",
        "operationId": "get_new-endpoint",
        "responses": {
          "200": {
            "description": "Successful response"
          }
        }
      }
    }
  },
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "apiKey",
        "in": "header",
        "name": "Authorization"
      }
    }
  },
  "x-readme": {
    "explorer-enabled": false,
    "proxy-enabled": true
  },
  "security": [
    {
      "sec0": []
    }
  ]
}
```
