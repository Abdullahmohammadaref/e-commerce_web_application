# Source: https://docs.geidea.net/reference/llms.txt


---
<!-- https://docs.geidea.net/reference/welcome-to-geideas-api-reference-documentation.md -->

---
updatedAt: 2025-06-25T21:33:35.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Welcome

Geidea's API Reference Documentation

### Introduction

Unlock the full potential of our APIs to power your applications with seamless integration. Our APIs provide access to a range of functionalities tailored to meet your needs in Egypt, KSA, and UAE. Whether you're building innovative solutions, enhancing user experiences, or streamlining processes, our APIs offer the tools you need to succeed.

***

### Key Features

* **Location-specific APIs:** Access APIs optimized for Egypt, KSA, and UAE, ensuring localized solutions tailored to your target market.

* **Comprehensive Documentation:** Dive into detailed documentation covering every aspect of our APIs, including endpoints, parameters, authentication methods, and response formats.

* **Developer-Friendly:** Our APIs are designed with developers in mind, offering clear and concise documentation, sample code snippets, and SDKs for popular frameworks and programming languages.

* **Robust Support:** Benefit from dedicated support to assist you in integrating our APIs seamlessly into your applications, troubleshooting any issues, and optimizing performance.


---
<!-- https://docs.geidea.net/reference/create-session-v2-1.md -->

---
updatedAt: 2026-06-22T05:56:11.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Create Session

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "CHECKOUT  - V2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v2/direct/session": {
      "post": {
        "summary": "Create Session",
        "description": "",
        "operationId": "create-session-v2",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount",
                  "currency",
                  "signature"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "description": "The total amount value of the payment. This parameter is required, and the format is a double - a number with 2 digits after the decimal point. For example 19.99",
                    "default": 1850,
                    "format": "float"
                  },
                  "currency": {
                    "type": "string",
                    "description": "The currency of the payment. This is a 3-digit alphabetic code, following the ISO 4217 currency code standard. For example: SAR",
                    "default": "SAR"
                  },
                  "timestamp": {
                    "type": "string",
                    "description": "The timestamp of the moment at which the create session request has been initiated.",
                    "default": "2/21/2024 5:16:48 AM"
                  },
                  "merchantReferenceId": {
                    "type": "string",
                    "description": "The unique identifier for the session given added by the merchant. Must be a valid UUID",
                    "default": "10"
                  },
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request.",
                    "default": "tF04+uS/SE+z4Bx6JxtO7UAd/srkX9KK7pM3Ertp2iM="
                  },
                  "paymentIntentId": {
                    "type": "string",
                    "description": "If you have previously generated a payment intent, you can use this parameter to link your order to the payment intent. This will process a payment for the specified payment intent."
                  },
                  "paymentOperation": {
                    "type": "string",
                    "description": "The type of payment operation to be performed. This is an optional parameter - if not submitted, the Geidea gateway will process a 'Pay' operation by default.",
                    "default": "Pay",
                    "enum": [
                      "Pay",
                      "PreAuthorize",
                      "AuthorizeCapture"
                    ]
                  },
                  "cardOnFile": {
                    "type": "boolean",
                    "description": "Indicates whether to store the payment method for future use. If you pass 'true' in this field, Geidea will save the card and will return a tokenId in the callback after the order. This tokenId can be used later to process a payment for the same customer using the saved payment method."
                  },
                  "metadata": {
                    "type": "object",
                    "description": "Object that contain parameter to pass additional custom data",
                    "properties": {
                      "custom": {
                        "type": "string",
                        "description": "Custom value that can be passed in the request"
                      }
                    }
                  },
                  "appearance": {
                    "type": "object",
                    "description": "This object allows you to modify the appearance of the Geidea Checkout payment widget.",
                    "properties": {
                      "merchant": {
                        "type": "object",
                        "description": "An object containing parameters for merchant details customization on HPP",
                        "properties": {
                          "name": {
                            "type": "string",
                            "description": "A value indicating the name the merchant name displayed on HPP"
                          },
                          "logoUrl": {
                            "type": "string",
                            "description": "A value indicating the merchant logo Url to be passed and displayed on HPP"
                          }
                        }
                      },
                      "showEmail": {
                        "type": "boolean",
                        "description": "A boolean value indicating whether the email field should be displayed on the payment page.",
                        "enum": [
                          "true",
                          "false"
                        ]
                      },
                      "showAddress": {
                        "type": "boolean",
                        "description": "A boolean value indicating whether the address fields should be displayed on the payment page.",
                        "enum": [
                          "true",
                          "false"
                        ]
                      },
                      "showPhone": {
                        "type": "boolean",
                        "description": "A boolean value indicating whether the customer phone field should be displayed on the payment page.",
                        "enum": [
                          "true",
                          "false"
                        ]
                      },
                      "receiptPage": {
                        "type": "boolean",
                        "description": "A boolean value indicating whether the payment receipt page should be displayed after the payment is completed.",
                        "enum": [
                          "true",
                          "false"
                        ]
                      },
                      "uiMode": {
                        "type": "string",
                        "description": "Specifies the appearance of the HPP. Use 'dropin' to display a simplified version without the merchant logo and name. Use 'modal' to show the full version, including the merchant logo and name.",
                        "default": "modal",
                        "enum": [
                          "modal",
                          "dropin",
                          "redirection"
                        ]
                      },
                      "styles": {
                        "type": "object",
                        "description": "This object will allow you to style the HPP page to be displayed differently",
                        "properties": {
                          "headerColor": {
                            "type": "string",
                            "description": "Hexadecimal color value that will allow you to update the header color of HPP"
                          },
                          "hppProfile": {
                            "type": "string",
                            "description": "A value that changes the shape of the HPP. Available types are: simple or compressed"
                          },
                          "hideGeideaLogo": {
                            "type": "boolean",
                            "description": "A boolean value indicating whether to hide Geidea Logo from the bottom of the HPP page. Default is false"
                          }
                        }
                      }
                    }
                  },
                  "language": {
                    "type": "string",
                    "description": "The language to be used on the checkout page.",
                    "default": "en",
                    "enum": [
                      "en",
                      "ar"
                    ]
                  },
                  "callbackUrl": {
                    "type": "string",
                    "description": "The URL where the payment gateway should send the callback after the transaction is completed. It must have a valid SSL certificate and start with 'https://'",
                    "default": "https://www.callbackurl.com"
                  },
                  "subscriptionId": {
                    "type": "string",
                    "description": "The subscription Id for which the payment is initiated. Must be a valid GUID.  Subscription ID (generated from the create subscription API) can be passed in the request to capture the card on file details during the first transaction and later Geidea will auto-debit the customers as per the set frequency and interval based on securely stored token."
                  },
                  "returnUrl": {
                    "type": "string",
                    "description": "A URL that can be used to redirect to a different page after the transaction has been completed",
                    "default": "https://www.geidea.net"
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer object that specifies all details of the customer",
                    "properties": {
                      "email": {
                        "type": "string",
                        "description": "The email of the customer that can be collected in the transaction details",
                        "default": "customer@email.com"
                      },
                      "phoneNumber": {
                        "type": "string",
                        "description": "The phone number of the customer that can be collected in the transaction details",
                        "default": "+966501231231"
                      },
                      "phoneCountryCode": {
                        "type": "string",
                        "description": "Country Code of the phone number of the customer",
                        "default": "+966"
                      },
                      "firstName": {
                        "type": "string",
                        "description": "A value indicating the customer's first name"
                      },
                      "lastName": {
                        "type": "string",
                        "description": "A value indicating the customer's last name"
                      },
                      "address": {
                        "type": "object",
                        "description": "The address of the customer including the shipping & billing addresses",
                        "properties": {
                          "billing": {
                            "type": "object",
                            "description": "The billing address of the customer to be collected in the transaction details",
                            "properties": {
                              "country": {
                                "type": "string",
                                "description": "The country code for the billing address of the customer. For example, \"SAU\" for Saudi Arabia"
                              },
                              "city": {
                                "type": "string",
                                "description": "The city name for the billing address of the customer."
                              },
                              "street": {
                                "type": "string",
                                "description": "The street name for the billing address of the customer."
                              },
                              "postalCode": {
                                "type": "string",
                                "description": "The postal code for the billing address of the customer."
                              }
                            }
                          },
                          "shipping": {
                            "type": "object",
                            "description": "The shipping address of the customer to be collected in the transaction details",
                            "properties": {
                              "country": {
                                "type": "string",
                                "description": "The country code for the shipping address of the customer. For example, \"SAU\" for Saudi Arabia"
                              },
                              "city": {
                                "type": "string",
                                "description": "The city name for the shipping address of the customer."
                              },
                              "street": {
                                "type": "string",
                                "description": "The street name for the shipping address of the customer."
                              },
                              "postalCode": {
                                "type": "string",
                                "description": "The postal code for the shipping address of the customer."
                              }
                            }
                          }
                        }
                      }
                    }
                  },
                  "cofAgreement": {
                    "type": "object",
                    "description": "Agreement object to specify the details of the agreement between the merchant & a customer for a specific transaction",
                    "properties": {
                      "id": {
                        "type": "string",
                        "description": "An id that can be used to make an agreement merchant & a customer for a specific transaction"
                      },
                      "type": {
                        "type": "string",
                        "description": "The type of agreement of a specific transaction. The value that can be used is \"Unscheduled\""
                      }
                    }
                  },
                  "initiatedBy": {
                    "type": "string",
                    "description": "A value indicating whether the request is started from Customer(Internet) or Merchant.",
                    "default": "Internet",
                    "enum": [
                      "Internet",
                      "Merchant"
                    ]
                  },
                  "tokenid": {
                    "type": "string",
                    "description": "Tokenid that can be passed to create session for a CIT token payment or MIT unscheduled payment"
                  },
                  "platform": {
                    "type": "object",
                    "description": "Details of the platform used to run the payment page",
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Name of the platform the payment page is launched on"
                      },
                      "version": {
                        "type": "string",
                        "description": "Version number of the platform"
                      },
                      "pluginVersion": {
                        "type": "string",
                        "description": "The plugin version of the payment page"
                      },
                      "partnerId": {
                        "type": "string"
                      }
                    }
                  },
                  "paymentOptions": {
                    "type": "array",
                    "description": "A list of available of option to make available on the payment page",
                    "items": {
                      "type": "object",
                      "properties": {
                        "label": {
                          "type": "string",
                          "description": "Label to show the payment method option as on the payment page",
                          "enum": [
                            "Valu",
                            "Souhoola",
                            "GooglePay",
                            "StcPay",
                            "Tamara",
                            "Tabby",
                            "MeezaDigital",
                            "bankinstallment",
                            "card"
                          ]
                        },
                        "paymentMethods": {
                          "type": "string",
                          "description": "The payment method to display on the payment page. For example, 'visa', 'mastercard',... etc",
                          "default": "",
                          "enum": [
                            "meezadigital",
                            "valu",
                            "souhoola",
                            "googlepay",
                            "stcpay",
                            "tamara",
                            "tabby",
                            "bankinstallment",
                            "card"
                          ]
                        }
                      }
                    }
                  },
                  "hideWallets": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "description": "This parameter hides the device payment, and it should be passed correctly apple-pay / google-pay / samsung-pay"
                  },
                  "order": {
                    "type": "object",
                    "description": "The object indicating details of the order",
                    "properties": {
                      "integrationType": {
                        "type": "string",
                        "description": "A value indicating the type of integration of the payment gateway for this order"
                      },
                      "description": {
                        "type": "string",
                        "description": "A value to add a description of the order"
                      },
                      "summary": {
                        "type": "object",
                        "description": "An object indicating summary details of the orders",
                        "properties": {
                          "subTotal": {
                            "type": "float",
                            "description": "A the subtotal value of the order"
                          },
                          "shipping": {
                            "type": "string",
                            "description": "The shipping details of the order"
                          },
                          "vat": {
                            "type": "float",
                            "description": "A VAT value if applicable for the order"
                          }
                        }
                      },
                      "statementDescriptor": {
                        "type": "object",
                        "description": "A value indicating the statement details",
                        "properties": {
                          "name": {
                            "type": "string",
                            "description": "A value for the customer name"
                          },
                          "phone": {
                            "type": "string",
                            "description": "A value of the customer's phone number"
                          }
                        }
                      },
                      "items": {
                        "type": "array",
                        "description": "List of item objects",
                        "items": {
                          "type": "object",
                          "properties": {
                            "merchantitemId": {
                              "type": "string",
                              "description": "Id of the merchant's item"
                            },
                            "name": {
                              "type": "string",
                              "description": "The name of the item"
                            },
                            "description": {
                              "type": "string",
                              "description": "Description of the item"
                            },
                            "categories": {
                              "type": "string",
                              "description": "Categories that the item belongs to"
                            },
                            "count": {
                              "type": "string",
                              "description": "Quantity of the item"
                            },
                            "price": {
                              "type": "float",
                              "description": "Price per one quantity of the item"
                            },
                            "sku": {
                              "type": "string",
                              "description": "The SKU of the item"
                            }
                          }
                        }
                      }
                    }
                  },
                  "callbackHeaders": {
                    "type": "string",
                    "format": "json",
                    "enum": [
                      "{\"key\":\"value\"}"
                    ]
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "amount": 1850,
                    "currency": "EGP",
                    "language": "en",
                    "timestamp": "2/21/2024 5:16:48 AM",
                    "callbackUrl": "https://webhook.site/8ef88a07-b575-40a4-9a27-f2e78edf931e",
                    "merchantReferenceId": "10",
                    "paymentIntentId": null,
                    "paymentOperation": "Pay",
                    "cardOnFile": false,
                    "appearance": {
                      "showEmail": false,
                      "showAddress": false,
                      "showPhone": false,
                      "receiptPage": false,
                      "styles": {
                        "hideGeideaLogo": false
                      },
                      "uiMode": "modal"
                    },
                    "signature": "tF04+uS/SE+z4Bx6JxtO7UAd/srkX9KK7pM3Ertp2iM="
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
                    "value": "{\n    \"session\": {\n        \"id\": \"f1a0f785-7601-4d53-8f43-08dc33d8302c\",\n        \"amount\": 1850,\n        \"currency\": \"EGP\",\n        \"callbackUrl\": \"https://webhook.site/8ef88a07-b575-40a4-9a27-f2e78edf931e\",\n        \"returnUrl\": null,\n        \"expiryDate\": \"2024-03-04T14:28:52.0623131Z\",\n        \"status\": \"Initiated\",\n        \"merchantId\": \"4907f9f6-af43-434a-340a-08da8933ece3\",\n        \"merchantPublicKey\": \"40225a89-be31-4f2e-a10a-27b2bbc4e3b3\",\n        \"language\": \"en\",\n        \"merchantReferenceId\": \"10\",\n        \"paymentIntentId\": null,\n        \"paymentOperation\": \"Pay\",\n        \"cardOnFile\": false,\n        \"cofAgreement\": {\n            \"id\": null,\n            \"type\": null\n        },\n        \"initiatedBy\": null,\n        \"tokenId\": null,\n        \"customer\": null,\n        \"platform\": {\n            \"name\": null,\n            \"version\": null,\n            \"pluginVersion\": null,\n            \"partnerId\": null\n        },\n        \"paymentOptions\": null,\n        \"recurrence\": null,\n        \"order\": null,\n        \"items\": null,\n        \"appearance\": {\n            \"merchant\": {\n                \"name\": null,\n                \"logoUrl\": null\n            },\n            \"showEmail\": false,\n            \"showAddress\": false,\n            \"showPhone\": false,\n            \"receiptPage\": false,\n            \"styles\": {\n                \"headerColor\": null,\n                \"hppProfile\": null,\n                \"hideGeideaLogo\": false\n            }\n        },\n        \"metadata\": {\n            \"custom\": null\n        },\n        \"paymentMethod\": {\n            \"cardNumber\": null,\n            \"cardholderName\": null,\n            \"cvv\": null,\n            \"expiryDate\": {\n                \"month\": null,\n                \"year\": null\n            }\n        },\n        \"subscription\": null\n    },\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "session": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "f1a0f785-7601-4d53-8f43-08dc33d8302c"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 1850
                        },
                        "currency": {
                          "type": "string",
                          "example": "EGP"
                        },
                        "callbackUrl": {
                          "type": "string",
                          "example": "https://webhook.site/8ef88a07-b575-40a4-9a27-f2e78edf931e"
                        },
                        "returnUrl": {},
                        "expiryDate": {
                          "type": "string",
                          "example": "2024-03-04T14:28:52.0623131Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "Initiated"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "4907f9f6-af43-434a-340a-08da8933ece3"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "40225a89-be31-4f2e-a10a-27b2bbc4e3b3"
                        },
                        "language": {
                          "type": "string",
                          "example": "en"
                        },
                        "merchantReferenceId": {
                          "type": "string",
                          "example": "10"
                        },
                        "paymentIntentId": {},
                        "paymentOperation": {
                          "type": "string",
                          "example": "Pay"
                        },
                        "cardOnFile": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "cofAgreement": {
                          "type": "object",
                          "properties": {
                            "id": {},
                            "type": {}
                          }
                        },
                        "initiatedBy": {},
                        "tokenId": {},
                        "customer": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string"
                            },
                            "referenceId": {
                              "type": "string"
                            },
                            "create": {
                              "type": "boolean"
                            },
                            "setDefaultMethod": {
                              "type": "boolean"
                            },
                            "email": {
                              "type": "string",
                              "default": "customer@email.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "default": "+966501231231"
                            },
                            "firstName": {
                              "type": "string"
                            },
                            "lastName": {
                              "type": "string"
                            },
                            "address": {
                              "type": "object",
                              "properties": {
                                "billing": {
                                  "type": "object",
                                  "properties": {
                                    "country": {
                                      "type": "string"
                                    },
                                    "city": {
                                      "type": "string"
                                    },
                                    "street": {
                                      "type": "string"
                                    },
                                    "postalCode": {
                                      "type": "string"
                                    }
                                  }
                                },
                                "shipping": {
                                  "type": "object",
                                  "properties": {
                                    "country": {
                                      "type": "string"
                                    },
                                    "city": {
                                      "type": "string"
                                    },
                                    "street": {
                                      "type": "string"
                                    },
                                    "postalCode": {
                                      "type": "string"
                                    }
                                  }
                                }
                              }
                            }
                          }
                        },
                        "platform": {
                          "type": "object",
                          "properties": {
                            "name": {},
                            "version": {},
                            "pluginVersion": {},
                            "partnerId": {}
                          }
                        },
                        "paymentOptions": {},
                        "recurrence": {
                          "type": "object",
                          "description": "If not passed in the original session creation. The default value will be null",
                          "properties": {
                            "amount": {
                              "type": "integer"
                            },
                            "currency": {
                              "type": "string"
                            },
                            "cycleInterval": {
                              "type": "string"
                            },
                            "frequency": {
                              "type": "integer"
                            },
                            "typeOfPayment": {
                              "type": "string"
                            },
                            "startDate": {
                              "type": "string"
                            },
                            "endDate": {
                              "type": "string"
                            },
                            "numberOfPayments": {
                              "type": "integer"
                            },
                            "minimumDaysBetweenPayments": {
                              "type": "integer"
                            },
                            "description": {
                              "type": "string"
                            }
                          }
                        },
                        "order": {
                          "type": "object",
                          "properties": {
                            "integrationType": {
                              "type": "string"
                            },
                            "description": {
                              "type": "string"
                            },
                            "summary": {
                              "type": "object",
                              "properties": {
                                "subTotal": {
                                  "type": "integer"
                                },
                                "shipping": {
                                  "type": "integer"
                                },
                                "vat": {
                                  "type": "integer"
                                }
                              }
                            },
                            "statementDescriptor": {
                              "type": "object",
                              "properties": {
                                "name": {
                                  "type": "string"
                                },
                                "phone": {
                                  "type": "string"
                                }
                              }
                            },
                            "items": {
                              "type": "array",
                              "items": {
                                "properties": {
                                  "merchantItemId": {
                                    "type": "string"
                                  },
                                  "name": {
                                    "type": "string"
                                  },
                                  "description": {
                                    "type": "string"
                                  },
                                  "categories": {
                                    "type": "string"
                                  },
                                  "count": {
                                    "type": "integer"
                                  },
                                  "price": {
                                    "type": "integer"
                                  },
                                  "sku": {
                                    "type": "string"
                                  }
                                }
                              }
                            }
                          }
                        },
                        "appearance": {
                          "type": "object",
                          "properties": {
                            "merchant": {
                              "type": "object",
                              "properties": {
                                "name": {},
                                "logoUrl": {}
                              }
                            },
                            "showEmail": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "showAddress": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "showPhone": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "receiptPage": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "styles": {
                              "type": "object",
                              "properties": {
                                "headerColor": {},
                                "hppProfile": {},
                                "hideGeideaLogo": {
                                  "type": "boolean",
                                  "example": false,
                                  "default": true
                                }
                              }
                            }
                          }
                        },
                        "metadata": {
                          "type": "object",
                          "properties": {
                            "custom": {}
                          }
                        },
                        "paymentMethod": {
                          "type": "object",
                          "properties": {
                            "cardNumber": {},
                            "cardholderName": {},
                            "cvv": {},
                            "expiryDate": {
                              "type": "object",
                              "properties": {
                                "month": {},
                                "year": {}
                              }
                            }
                          }
                        },
                        "subscription": {
                          "type": "object",
                          "properties": {
                            "number": {
                              "type": "string"
                            },
                            "typeOfPayment": {
                              "type": "string"
                            },
                            "occurenceType": {
                              "type": "string"
                            },
                            "subscriptionid": {
                              "type": "string"
                            },
                            "description": {
                              "type": "string"
                            },
                            "startDate": {
                              "type": "string"
                            },
                            "endDate": {
                              "type": "string"
                            },
                            "cycleInterval": {
                              "type": "string"
                            },
                            "cycleFrequencey": {
                              "type": "integer"
                            },
                            "numberOfPayments": {
                              "type": "integer"
                            },
                            "recurringPaymentAmount": {
                              "type": "double"
                            },
                            "currency": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"responseMessage\": \"HPP Integration error\",\n    \"detailedResponseMessage\": \"Invalid amount\",\n    \"language\": \"EN\",\n    \"responseCode\": \"110\",\n    \"detailedResponseCode\": \"003\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "responseMessage": {
                      "type": "string",
                      "example": "HPP Integration error"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "Invalid amount"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "110"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "003"
                    }
                  }
                }
              }
            }
          }
        },
        "parameters": [
          {
            "in": "header",
            "name": "deviceBrand",
            "schema": {
              "type": "string"
            },
            "description": "For instance Apple"
          },
          {
            "in": "header",
            "name": "deviceModel",
            "schema": {
              "type": "string"
            },
            "description": "For instance 14 Pro"
          },
          {
            "in": "header",
            "name": "deviceType",
            "schema": {
              "type": "string"
            },
            "description": "For instance iPhone"
          },
          {
            "in": "header",
            "name": "language",
            "schema": {
              "type": "string"
            },
            "description": "For instance en or ar"
          },
          {
            "in": "header",
            "name": "sdkVersion",
            "schema": {
              "type": "string"
            },
            "description": "For instance 1.0.0"
          },
          {
            "in": "header",
            "name": "OSVersion",
            "schema": {
              "type": "string"
            },
            "description": "For instance 18.0"
          }
        ]
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/create-session-subscription.md -->

---
updatedAt: 2025-06-25T21:34:28.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Create Session - Subscription

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "CHECKOUT  - V2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v2/direct/session-subscription": {
      "post": {
        "summary": "Create Session - Subscription",
        "description": "",
        "operationId": "create-session-subscription",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount",
                  "currency",
                  "signature",
                  "subscriptionId"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "description": "The total amount value of the payment. This parameter is required, and the format is a double - a number with 2 digits after the decimal point. For example 19.99",
                    "default": 1850,
                    "format": "float"
                  },
                  "currency": {
                    "type": "string",
                    "description": "The currency of the payment. This is a 3-digit alphabetic code, following the ISO 4217 currency code standard. For example: SAR",
                    "default": "SAR"
                  },
                  "timestamp": {
                    "type": "string",
                    "description": "The timestamp of the moment at which the create session request has been initiated.",
                    "default": "2/21/2024 5:16:48 AM"
                  },
                  "merchantReferenceId": {
                    "type": "string",
                    "description": "The unique identifier for the session given added by the merchant. Must be a valid UUID",
                    "default": "10"
                  },
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request.",
                    "default": "tF04+uS/SE+z4Bx6JxtO7UAd/srkX9KK7pM3Ertp2iM="
                  },
                  "subscriptionId": {
                    "type": "string",
                    "description": "The subscription Id for which the payment is initiated. Must be a valid GUID.  Subscription ID (generated from the create subscription API) can be passed in the request to capture the card on file details during the first transaction and later Geidea will auto-debit the customers as per the set frequency and interval based on securely stored token."
                  },
                  "paymentIntentId": {
                    "type": "string",
                    "description": "If you have previously generated a payment intent, you can use this parameter to link your order to the payment intent. This will process a payment for the specified payment intent."
                  },
                  "paymentOperation": {
                    "type": "string",
                    "description": "The type of payment operation to be performed. This is an optional parameter - if not submitted, the Geidea gateway will process a 'Pay' operation by default.",
                    "default": "Pay",
                    "enum": [
                      "Pay",
                      "PreAuthorize",
                      "AuthorizeCapture"
                    ]
                  },
                  "cardOnFile": {
                    "type": "boolean",
                    "description": "Indicates whether to store the payment method for future use. If you pass 'true' in this field, Geidea will save the card and will return a tokenId in the callback after the order. This tokenId can be used later to process a payment for the same customer using the saved payment method."
                  },
                  "language": {
                    "type": "string",
                    "description": "The language to be used on the checkout page.",
                    "default": "en",
                    "enum": [
                      "en",
                      "ar"
                    ]
                  },
                  "callbackUrl": {
                    "type": "string",
                    "description": "The URL where the payment gateway should send the callback after the transaction is completed. It must have a valid SSL certificate and start with 'https://'",
                    "default": "https://www.callbackurl.com"
                  }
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/standalone-save-card.md -->

---
updatedAt: 2025-10-21T08:31:37.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Standalone Save Card

<br />

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "CHECKOUT  - V2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v2/direct/session/saveCard": {
      "post": {
        "description": "",
        "operationId": "post_payment-intentapiv2directsessionsaveCard",
        "responses": {
          "200": {
            "description": ""
          }
        },
        "parameters": [
          {
            "in": "header",
            "name": "deviceBrand",
            "schema": {
              "type": "string"
            },
            "description": "For instance Apple"
          },
          {
            "in": "header",
            "name": "deviceModel",
            "schema": {
              "type": "string"
            },
            "description": "For instance 14 Pro"
          },
          {
            "in": "header",
            "name": "deviceType",
            "schema": {
              "type": "string"
            },
            "description": "For instance iPhone"
          },
          {
            "in": "header",
            "name": "language",
            "schema": {
              "type": "string"
            },
            "description": "For instance en or ar"
          },
          {
            "in": "header",
            "name": "sdkVersion",
            "schema": {
              "type": "string"
            },
            "description": "For instance 1.0.0"
          },
          {
            "in": "header",
            "name": "OSVersion",
            "schema": {
              "type": "string"
            },
            "description": "For instance 18.0"
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "currency": {
                    "type": "string",
                    "enum": [
                      "EGP",
                      "SAR",
                      "AED"
                    ],
                    "default": "EGP"
                  },
                  "callbackUrl": {
                    "type": "string"
                  },
                  "returnUrl": {
                    "type": "string"
                  },
                  "language": {
                    "type": "string",
                    "enum": [
                      "en",
                      "ar"
                    ]
                  },
                  "merchantReferenceId": {
                    "type": "string"
                  },
                  "signature": {
                    "type": "string",
                    "default": "ENif6Ew2pXCCP1ToOs1VN9xBW7xZeV88ee+Mrd2rrXs="
                  },
                  "timeStamp": {
                    "type": "string",
                    "default": "10/20/2025 5:16:48 AM"
                  },
                  "cofAgreement": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string"
                      },
                      "type": {
                        "type": "string",
                        "enum": [
                          "Unscheduled"
                        ]
                      }
                    }
                  },
                  "appearance": {
                    "type": "array",
                    "items": {
                      "properties": {
                        "receiptPage": {
                          "type": "boolean",
                          "enum": [
                            true,
                            false
                          ]
                        },
                        "uiMode": {
                          "type": "string",
                          "enum": [
                            "modal",
                            "dropin"
                          ]
                        },
                        "styles": {
                          "type": "object",
                          "properties": {
                            "hideGeideaLogo": {
                              "type": "boolean",
                              "enum": [
                                true,
                                false
                              ]
                            }
                          }
                        }
                      },
                      "type": "object"
                    }
                  }
                },
                "required": [
                  "currency",
                  "signature",
                  "timeStamp"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/create-quick-payment-link-1.md -->

---
updatedAt: 2025-10-05T12:02:49.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Create Quick Payment Link

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Link",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/quick": {
      "post": {
        "summary": "Create Quick Payment Link",
        "description": "",
        "operationId": "create-quick-payment-link",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount",
                  "currency",
                  "customer",
                  "signature"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "description": "Amount for which payment link is created. Amount must be greater than 0.01. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                    "default": 100,
                    "format": "double"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Currency for which payment link is created. Currency must be 3 characters in length. Acceptable currencies are: SAR, AED",
                    "default": "EGP",
                    "enum": [
                      "SAR",
                      "EGP",
                      "AED",
                      "QAR",
                      "OMR",
                      "BHD",
                      "KWD",
                      "USD",
                      "GBP",
                      "EUR"
                    ]
                  },
                  "timestamp": {
                    "type": "string",
                    "default": "2/21/2024 5:16:48 AM"
                  },
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request.",
                    "default": "tF04+uS/SE+z4Bx6JxtO7UAd/srkX9KK7pM3Ertp2iM="
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer Object",
                    "required": [
                      "name",
                      "email",
                      "phoneNumber",
                      "phoneCountryCode"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Customer Name",
                        "default": "Kiran"
                      },
                      "email": {
                        "type": "string",
                        "description": "Email of customer. One of email or phoneNumber must be present.",
                        "default": "testmail@geidea.com"
                      },
                      "phoneCountryCode": {
                        "type": "string",
                        "description": "Country code of customer's phone number eg: \"+971\". If phoneNumber is passed, phoneCountryCode must be passed.",
                        "default": "+20"
                      },
                      "phoneNumber": {
                        "type": "string",
                        "description": "Customer's phone number  eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed.  One of email or phoneNumber must be present.",
                        "default": "1111111111"
                      }
                    }
                  },
                  "eInvoiceDetails": {
                    "type": "object",
                    "properties": {
                      "callbackUrl": {
                        "type": "string"
                      },
                      "merchantReferenceId": {
                        "type": "string"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/create-payment-link.md -->

---
updatedAt: 2025-06-25T21:34:31.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Create Payment Link

API to create a Payment Link

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Link",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice": {
      "post": {
        "summary": "Create Payment Link",
        "description": "API to create a Payment Link",
        "operationId": "create-payment-link",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount",
                  "currency",
                  "customer",
                  "eInvoiceDetails"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "description": "Amount for which payment link is created. Amount must be greater than 0.01. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                    "default": 20,
                    "format": "double"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Currency for which payment link is created. Currency must be 3 characters in length. Acceptable currencies are: SAR, AED",
                    "default": "SAR",
                    "enum": [
                      "SAR",
                      "EGP",
                      "AED",
                      "QAR",
                      "OMR",
                      "BHD",
                      "KWD",
                      "USD",
                      "GBP",
                      "EUR"
                    ]
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer Object",
                    "required": [
                      "name",
                      "email",
                      "phoneCountryCode",
                      "phoneNumber"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Customer Name",
                        "default": "Kiran"
                      },
                      "email": {
                        "type": "string",
                        "description": "Email of customer. One of email or phoneNumber must be present.",
                        "default": "testmail@geidea.com"
                      },
                      "phoneCountryCode": {
                        "type": "string",
                        "description": "Country code of customer's phone number eg: \"+971\". If phoneNumber is passed, phoneCountryCode must be passed.",
                        "default": "+20"
                      },
                      "phoneNumber": {
                        "type": "string",
                        "description": "Customer's phone number  eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed.  One of email or phoneNumber must be present.",
                        "default": "8003030083"
                      }
                    }
                  },
                  "eInvoiceDetails": {
                    "type": "object",
                    "description": "e-Invoice details object",
                    "required": [
                      "subtotal",
                      "grandTotal",
                      "eInvoiceItems"
                    ],
                    "properties": {
                      "eInvoiceItems": {
                        "type": "array",
                        "description": "List of e-Invoice items",
                        "items": {
                          "properties": {
                            "eInvoiceItemId": {
                              "type": "string",
                              "description": "e-Invoice item ID",
                              "default": "17e95202-d151-43ff-d6af-08db4614f0bb"
                            },
                            "description": {
                              "type": "string",
                              "description": "Item description. If not set in request, it is set to null automatically and the value is returned in response.",
                              "default": "Subscription for TFM tech"
                            },
                            "price": {
                              "type": "number",
                              "description": "Item Price",
                              "default": 10,
                              "format": "double"
                            },
                            "quantity": {
                              "type": "integer",
                              "description": "Quantity of item",
                              "default": 2,
                              "format": "int32"
                            },
                            "itemDiscountType": {
                              "type": "string",
                              "description": "Type of discount applied on item",
                              "default": "Amount",
                              "enum": [
                                "Amount",
                                "Percentage"
                              ]
                            },
                            "taxType": {
                              "type": "string",
                              "description": "Type of tax levied on item",
                              "default": "Amount",
                              "enum": [
                                "Amount",
                                "Percentage"
                              ]
                            },
                            "total": {
                              "type": "number",
                              "description": "Total price including tax levied. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                              "default": 20,
                              "format": "double"
                            },
                            "priceWithDiscount": {
                              "type": "number",
                              "description": "Item price after discount is applied. If not set in request, it is set to value of eInvoiceItems.price automatically and the value is returned in response",
                              "format": "double"
                            },
                            "priceTax": {
                              "type": "number",
                              "description": "Tax on Item Price. If not set in request, it is set to zero automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "priceTotal": {
                              "type": "number",
                              "description": "Total Price inclusive of Tax. If not set in request, it is set to value of eInvoiceItems.price automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "sku": {
                              "type": "string",
                              "description": "Item SKU. If not set in request, it is set to null automatically and the value is returned in response."
                            },
                            "itemDiscount": {
                              "type": "number",
                              "description": "Discount applied on item. If not set in request, it is set to null automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "tax": {
                              "type": "number",
                              "description": "Tax on item. If not set in request, it is set to null automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "totalWithoutTax": {
                              "type": "number",
                              "description": "Total price of item without tax. If not set in request, it is set to value of amount automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "totalTax": {
                              "type": "number",
                              "description": "Tax for the item. If not set in request, it is set to zero automatically and the value is returned in response.",
                              "format": "double"
                            }
                          },
                          "required": [
                            "price",
                            "quantity",
                            "total"
                          ],
                          "type": "object"
                        }
                      },
                      "subtotal": {
                        "type": "number",
                        "description": "Subtotal inclusive of tax. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                        "default": 20,
                        "format": "double"
                      },
                      "grandTotal": {
                        "type": "number",
                        "description": "Grand Total. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]. Must be same as amount.",
                        "default": 20,
                        "format": "double"
                      },
                      "extraChargesType": {
                        "type": "string",
                        "description": "Type of extra charges levied",
                        "default": "Amount",
                        "enum": [
                          "Amount",
                          "Percentage"
                        ]
                      },
                      "invoiceDiscountType": {
                        "type": "string",
                        "description": "Type of discount applied on invoice",
                        "default": "Amount",
                        "enum": [
                          "Amount",
                          "Percentage"
                        ]
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of eInvoice. If not set in request, it is set to \"Detailed\" automatically and the value is returned in response.",
                        "enum": [
                          "Detailed",
                          "Quick"
                        ]
                      },
                      "collectCustomersBillingShippingAddress": {
                        "type": "boolean",
                        "description": "Flag indicating to capture Customer's billing and shipping addresses. If not set in request, it is set to false automatically and the value is returned in response"
                      },
                      "preAuthorizeAmount": {
                        "type": "boolean",
                        "description": "Flag indicating whether to preauthorize the amount. If not set in request, it is set to false automatically and the value is returned in response."
                      },
                      "subtotalWithoutTax": {
                        "type": "number",
                        "description": "Subtotal exclusive of tax. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity] if passed. If not set in request, it is set to [eInvoiceItems.price * eInvoiceItems.quantity] value automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "subtotalTax": {
                        "type": "number",
                        "description": "Subtotal tax. If not set in request, it is set to zero automatically and the value is returned in response",
                        "format": "double"
                      },
                      "extraCharges": {
                        "type": "number",
                        "description": "Extra charges levied. If not set in request, it is set to null automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "chargeDescription": {
                        "type": "string",
                        "description": "Description of charge levied. If not set in request, it is set to null automatically and the value is returned in response."
                      },
                      "merchantReferenceId": {
                        "type": "string",
                        "description": "The merchant account identifier for which the payment link is created."
                      },
                      "callbackUrl": {
                        "type": "string"
                      },
                      "invoiceDiscount": {
                        "type": "number",
                        "description": "Discount applied on invoice. If not set in request, it is set to null automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "language": {
                        "type": "string",
                        "description": "Language to be displayed in Payment Page. If not set in request, it is set to \"EN\" automatically and the value is returned in response.",
                        "enum": [
                          "EN",
                          "AR"
                        ]
                      }
                    }
                  },
                  "expiryDate": {
                    "type": "string",
                    "description": "Expiry date of payment link. If not set in request, it is set to a date of 30 days after activation date automatically and the value is returned in response. If activationDate is not set, the date of 30 days after payment link creation date is set as expiry date and it is returned in response.",
                    "format": "date"
                  },
                  "activationDate": {
                    "type": "string",
                    "description": "Activation date of payment link. If not set in request, it is set to null the value is returned in response.",
                    "format": "date"
                  }
                }
              },
              "examples": {
                "SuccessfulRequest": {
                  "value": {
                    "amount": 20,
                    "currency": "SAR",
                    "customer": {
                      "email": "test2@gmail.com",
                      "phoneCountryCode": "+966",
                      "phoneNumber": "511111111",
                      "name": "John"
                    },
                    "eInvoiceDetails": {
                      "type": "Detailed",
                      "collectCustomersBillingShippingAddress": true,
                      "preAuthorizeAmount": true,
                      "subtotalWithoutTax": 20,
                      "subtotalTax": 0,
                      "subtotal": 20,
                      "grandTotal": 20,
                      "extraCharges": 0,
                      "extraChargesType": "Amount",
                      "chargeDescription": "My commerce payment",
                      "merchantReferenceId": "3fa283474",
                      "invoiceDiscount": 0,
                      "invoiceDiscountType": "Amount",
                      "language": "EN",
                      "eInvoiceItems": [
                        {
                          "eInvoiceItemId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                          "description": "Popsicles",
                          "price": 10,
                          "priceWithDiscount": 10,
                          "priceTax": 0,
                          "priceTotal": 10,
                          "quantity": 2,
                          "sku": "1245",
                          "itemDiscount": 0,
                          "itemDiscountType": "Amount",
                          "tax": 0,
                          "taxType": "Amount",
                          "totalWithoutTax": 20,
                          "totalTax": 0,
                          "total": 20
                        }
                      ]
                    },
                    "expiryDate": "2023-02-10T08:54:33.617Z",
                    "activationDate": "2023-01-23T08:54:33.617Z"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "201",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"paymentIntent\": {\n        \"link\": \"https://merchant.geidea.net/payByLink/y1u-w7l-7kx-ave\",\n        \"customer\": {\n            \"customerId\": \"5c1b22c7-afce-4d62-3418-08daffb5fd79\",\n            \"email\": \"test2@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": null,\n            \"updatedDate\": \"2023-01-30T19:17:00.1230959Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 20,\n            \"subtotalTax\": 0,\n            \"subtotal\": 20,\n            \"grandTotal\": 20,\n            \"extraCharges\": 0,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"dedd5cc5-3b69-436b-6cc3-08daffb5fdb9\",\n                    \"description\": \"string\",\n                    \"price\": 10,\n                    \"priceWithDiscount\": 10,\n                    \"priceTax\": 0,\n                    \"priceTotal\": 10,\n                    \"quantity\": 2,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 20,\n                    \"totalTax\": 0,\n                    \"total\": 20\n                }\n            ]\n        },\n        \"eInvoiceSentLinks\": [],\n        \"paymentIntentId\": \"3e6b56a1-2d9b-45dc-ac40-08daffad24e3\",\n        \"number\": \"681954961446\",\n        \"urlSlug\": \"y1u-w7l-7kx-ave\",\n        \"type\": \"EInvoice\",\n        \"amount\": 20,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-01-29T08:54:33.617Z\",\n        \"status\": \"Created\",\n        \"customerId\": \"5c1b22c7-afce-4d62-3418-08daffb5fd79\",\n        \"eInvoiceUploadId\": null,\n        \"staticPaylinkId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-30T19:17:00.1779812Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": null,\n        \"updatedBy\": null\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "link": {
                          "type": "string",
                          "example": "https://merchant.geidea.net/payByLink/y1u-w7l-7kx-ave"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "5c1b22c7-afce-4d62-3418-08daffb5fd79"
                            },
                            "email": {
                              "type": "string",
                              "example": "test2@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {},
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-30T19:17:00.1230959Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "dedd5cc5-3b69-436b-6cc3-08daffb5fdb9"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 2,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 20,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 20,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentLinks": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "3e6b56a1-2d9b-45dc-ac40-08daffad24e3"
                        },
                        "number": {
                          "type": "string",
                          "example": "681954961446"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "y1u-w7l-7kx-ave"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 20,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-01-29T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "Created"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "5c1b22c7-afce-4d62-3418-08daffb5fd79"
                        },
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-30T19:17:00.1779812Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {},
                        "updatedBy": {}
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-0ac27789dc3a69904dea094826a51fac-7df969aada378cfd-01\",\n    \"errors\": {\n        \"ActivationDate\": [\n            \"'Activation date' must be greater than 01/29/2023\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-0ac27789dc3a69904dea094826a51fac-7df969aada378cfd-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "ActivationDate": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "'Activation date' must be greater than 01/29/2023"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/find-list-of-payment-links.md -->

---
updatedAt: 2025-06-25T21:34:32.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Fetch All or Search Payment Links

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Link",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice": {
      "get": {
        "summary": "Fetch All or Search Payment Links",
        "description": "",
        "operationId": "find-list-of-payment-links",
        "parameters": [
          {
            "name": "FromDate",
            "in": "query",
            "description": "Start Date",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "ToDate",
            "in": "query",
            "description": "End Date",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "FromAmount",
            "in": "query",
            "description": "Amount range begin, min amount",
            "schema": {
              "type": "number",
              "format": "double"
            }
          },
          {
            "name": "ToAmount",
            "in": "query",
            "description": "Amount range end, max amount",
            "schema": {
              "type": "number",
              "format": "double"
            }
          },
          {
            "name": "Currency",
            "in": "query",
            "description": "Currency in which payment link is created",
            "schema": {
              "type": "string",
              "enum": [
                "SAR",
                "EGP",
                "AED",
                "QAR",
                "OMR",
                "BHD",
                "KWD",
                "USD",
                "GBP",
                "EUR"
              ]
            }
          },
          {
            "name": "SortOrder",
            "in": "query",
            "description": "Order of sorting of payment links (ASC, DESC)",
            "schema": {
              "type": "string",
              "default": "ASC"
            }
          },
          {
            "name": "SortBy",
            "in": "query",
            "description": "Indicates the field to sort by",
            "schema": {
              "type": "string",
              "enum": [
                "Name"
              ],
              "default": "Name"
            }
          },
          {
            "name": "Skip",
            "in": "query",
            "schema": {
              "type": "integer",
              "format": "int32",
              "default": 0
            }
          },
          {
            "name": "Take",
            "in": "query",
            "schema": {
              "type": "integer",
              "format": "int32",
              "default": 50
            }
          },
          {
            "name": "TotalCountOnly",
            "in": "query",
            "schema": {
              "type": "boolean"
            }
          },
          {
            "name": "EInvoiceUploadId",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "StaticPaylinkId",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "Status",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "Number",
            "in": "query",
            "schema": {
              "type": "integer",
              "format": "int32"
            }
          },
          {
            "name": "HasOrders",
            "in": "query",
            "schema": {
              "type": "boolean"
            }
          },
          {
            "name": "FromPaidDate",
            "in": "query",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "ToPaidDate",
            "in": "query",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "CustomerName",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "Reference",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "SubscriptionId",
            "in": "query",
            "description": "ID of subscription used for recurring payments",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"paymentIntents\": [\n        {\n            \"link\": \"https://merchant.geidea.net/payByLink/cte-dyr-1o1-bms\",\n            \"customer\": {\n                \"customerId\": \"2fdeb991-fc85-4f44-1437-08daf7e8daf6\",\n                \"email\": \"test2@gmail.com\",\n                \"phoneNumber\": \"511111111\",\n                \"phoneCountryCode\": \"+966\",\n                \"name\": \"John\",\n                \"updatedBy\": null,\n                \"updatedDate\": \"2023-01-24T06:44:41.215432Z\",\n                \"addresses\": []\n            },\n            \"eInvoiceDetails\": {\n                \"type\": \"Detailed\",\n                \"collectCustomersBillingShippingAddress\": true,\n                \"preAuthorizeAmount\": true,\n                \"subtotalWithoutTax\": 20.00,\n                \"subtotalTax\": 0.00,\n                \"subtotal\": 20.00,\n                \"grandTotal\": 20.00,\n                \"extraCharges\": 0.00,\n                \"extraChargesType\": \"Amount\",\n                \"chargeDescription\": \"string\",\n                \"merchantReferenceId\": \"string\",\n                \"invoiceDiscount\": 0.00,\n                \"invoiceDiscountType\": \"Amount\",\n                \"language\": \"EN\",\n                \"eInvoiceItems\": [\n                    {\n                        \"eInvoiceItemId\": \"4d20400e-ad21-42b3-6020-08daf7e7b64d\",\n                        \"description\": \"string\",\n                        \"price\": 10.00,\n                        \"priceWithDiscount\": 10.00,\n                        \"priceTax\": 0.00,\n                        \"priceTotal\": 10.00,\n                        \"quantity\": 2,\n                        \"sku\": \"string\",\n                        \"itemDiscount\": 0.00,\n                        \"itemDiscountType\": \"Amount\",\n                        \"tax\": 0.00,\n                        \"taxType\": \"Amount\",\n                        \"totalWithoutTax\": 20.00,\n                        \"totalTax\": 0.00,\n                        \"total\": 20.00\n                    }\n                ]\n            },\n            \"eInvoiceSentLinks\": [],\n            \"paymentIntentId\": \"26c8f032-6789-466a-7909-08daf7e7b637\",\n            \"number\": \"803262445358\",\n            \"urlSlug\": \"cte-dyr-1o1-bms\",\n            \"type\": \"EInvoice\",\n            \"amount\": 20.00,\n            \"currency\": \"SAR\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n            \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n            \"status\": \"Created\",\n            \"customerId\": \"2fdeb991-fc85-4f44-1437-08daf7e8daf6\",\n            \"eInvoiceUploadId\": null,\n            \"staticPaylinkId\": null,\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"orders\": [],\n            \"isPending\": true,\n            \"createdDate\": \"2023-01-24T06:44:41.2846272Z\",\n            \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"updatedDate\": null,\n            \"updatedBy\": null\n        },\n        {\n            \"link\": \"https://merchant.geidea.net/payByLink/84u-jqk-jl9-qye\",\n            \"customer\": {\n                \"customerId\": \"85a60e5c-cfe3-4740-7a29-08daf7e7b5df\",\n                \"email\": \"test2@gmail.com\",\n                \"phoneNumber\": \"511111111\",\n                \"phoneCountryCode\": \"+966\",\n                \"name\": \"John\",\n                \"updatedBy\": null,\n                \"updatedDate\": \"2023-01-24T06:37:46.2975566Z\",\n                \"addresses\": []\n            },\n            \"eInvoiceDetails\": {\n                \"type\": \"Detailed\",\n                \"collectCustomersBillingShippingAddress\": true,\n                \"preAuthorizeAmount\": true,\n                \"subtotalWithoutTax\": 20.00,\n                \"subtotalTax\": 0.00,\n                \"subtotal\": 20.00,\n                \"grandTotal\": 20.00,\n                \"extraCharges\": 0.00,\n                \"extraChargesType\": \"Amount\",\n                \"chargeDescription\": \"string\",\n                \"merchantReferenceId\": \"string\",\n                \"invoiceDiscount\": 0.00,\n                \"invoiceDiscountType\": \"Amount\",\n                \"language\": \"EN\",\n                \"eInvoiceItems\": [\n                    {\n                        \"eInvoiceItemId\": \"a0e2f9c2-5f52-4d85-34fa-08daf7f29d81\",\n                        \"description\": \"string\",\n                        \"price\": 10.00,\n                        \"priceWithDiscount\": 10.00,\n                        \"priceTax\": 0.00,\n                        \"priceTotal\": 10.00,\n                        \"quantity\": 2,\n                        \"sku\": \"string\",\n                        \"itemDiscount\": 0.00,\n                        \"itemDiscountType\": \"Amount\",\n                        \"tax\": 0.00,\n                        \"taxType\": \"Amount\",\n                        \"totalWithoutTax\": 20.00,\n                        \"totalTax\": 0.00,\n                        \"total\": 20.00\n                    }\n                ]\n            },\n            \"eInvoiceSentLinks\": [],\n            \"paymentIntentId\": \"299b0253-b811-4e99-0794-08daf7ec2bc4\",\n            \"number\": \"949182445131\",\n            \"urlSlug\": \"84u-jqk-jl9-qye\",\n            \"type\": \"EInvoice\",\n            \"amount\": 20.00,\n            \"currency\": \"SAR\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n            \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n            \"status\": \"Created\",\n            \"customerId\": \"85a60e5c-cfe3-4740-7a29-08daf7e7b5df\",\n            \"eInvoiceUploadId\": null,\n            \"staticPaylinkId\": null,\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"orders\": [],\n            \"isPending\": true,\n            \"createdDate\": \"2023-01-24T06:37:46.3649772Z\",\n            \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"updatedDate\": null,\n            \"updatedBy\": null\n        },\n        {\n            \"link\": \"https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp\",\n            \"customer\": {\n                \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n                \"email\": \"test@gmail.com\",\n                \"phoneNumber\": \"511111111\",\n                \"phoneCountryCode\": \"+966\",\n                \"name\": \"John\",\n                \"updatedBy\": \"PGW\",\n                \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n                \"addresses\": []\n            },\n            \"eInvoiceDetails\": {\n                \"type\": \"Detailed\",\n                \"collectCustomersBillingShippingAddress\": true,\n                \"preAuthorizeAmount\": true,\n                \"subtotalWithoutTax\": 100.00,\n                \"subtotalTax\": 0.00,\n                \"subtotal\": 100.00,\n                \"grandTotal\": 100.00,\n                \"extraCharges\": 0.00,\n                \"extraChargesType\": \"Amount\",\n                \"chargeDescription\": \"string\",\n                \"merchantReferenceId\": \"string\",\n                \"invoiceDiscount\": 0.00,\n                \"invoiceDiscountType\": \"Amount\",\n                \"language\": \"EN\",\n                \"eInvoiceItems\": [\n                    {\n                        \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                        \"description\": \"string\",\n                        \"price\": 10.00,\n                        \"priceWithDiscount\": 10.00,\n                        \"priceTax\": 0.00,\n                        \"priceTotal\": 10.00,\n                        \"quantity\": 10,\n                        \"sku\": \"string\",\n                        \"itemDiscount\": 0.00,\n                        \"itemDiscountType\": \"Amount\",\n                        \"tax\": 0.00,\n                        \"taxType\": \"Amount\",\n                        \"totalWithoutTax\": 100.00,\n                        \"totalTax\": 0.00,\n                        \"total\": 100.00\n                    }\n                ]\n            },\n            \"eInvoiceSentLinks\": [],\n            \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n            \"number\": \"901996084874\",\n            \"urlSlug\": \"62s-g9t-o8i-9cp\",\n            \"type\": \"EInvoice\",\n            \"amount\": 100.00,\n            \"currency\": \"SAR\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n            \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n            \"status\": \"SentToCustomer\",\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"eInvoiceUploadId\": null,\n            \"staticPaylinkId\": null,\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"orders\": [],\n            \"isPending\": true,\n            \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n            \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n            \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n        }\n    ],\n    \"totalCount\": 3,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntents": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "link": {
                            "type": "string",
                            "example": "https://merchant.geidea.net/payByLink/cte-dyr-1o1-bms"
                          },
                          "customer": {
                            "type": "object",
                            "properties": {
                              "customerId": {
                                "type": "string",
                                "example": "2fdeb991-fc85-4f44-1437-08daf7e8daf6"
                              },
                              "email": {
                                "type": "string",
                                "example": "test2@gmail.com"
                              },
                              "phoneNumber": {
                                "type": "string",
                                "example": "511111111"
                              },
                              "phoneCountryCode": {
                                "type": "string",
                                "example": "+966"
                              },
                              "name": {
                                "type": "string",
                                "example": "John"
                              },
                              "updatedBy": {},
                              "updatedDate": {
                                "type": "string",
                                "example": "2023-01-24T06:44:41.215432Z"
                              },
                              "addresses": {
                                "type": "array"
                              }
                            }
                          },
                          "eInvoiceDetails": {
                            "type": "object",
                            "properties": {
                              "type": {
                                "type": "string",
                                "example": "Detailed"
                              },
                              "collectCustomersBillingShippingAddress": {
                                "type": "boolean",
                                "example": true,
                                "default": true
                              },
                              "preAuthorizeAmount": {
                                "type": "boolean",
                                "example": true,
                                "default": true
                              },
                              "subtotalWithoutTax": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "subtotalTax": {
                                "type": "integer",
                                "example": 0,
                                "default": 0
                              },
                              "subtotal": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "grandTotal": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "extraCharges": {
                                "type": "integer",
                                "example": 0,
                                "default": 0
                              },
                              "extraChargesType": {
                                "type": "string",
                                "example": "Amount"
                              },
                              "chargeDescription": {
                                "type": "string",
                                "example": "string"
                              },
                              "merchantReferenceId": {
                                "type": "string",
                                "example": "string"
                              },
                              "invoiceDiscount": {
                                "type": "integer",
                                "example": 0,
                                "default": 0
                              },
                              "invoiceDiscountType": {
                                "type": "string",
                                "example": "Amount"
                              },
                              "language": {
                                "type": "string",
                                "example": "EN"
                              },
                              "eInvoiceItems": {
                                "type": "array",
                                "items": {
                                  "type": "object",
                                  "properties": {
                                    "eInvoiceItemId": {
                                      "type": "string",
                                      "example": "4d20400e-ad21-42b3-6020-08daf7e7b64d"
                                    },
                                    "description": {
                                      "type": "string",
                                      "example": "string"
                                    },
                                    "price": {
                                      "type": "integer",
                                      "example": 10,
                                      "default": 0
                                    },
                                    "priceWithDiscount": {
                                      "type": "integer",
                                      "example": 10,
                                      "default": 0
                                    },
                                    "priceTax": {
                                      "type": "integer",
                                      "example": 0,
                                      "default": 0
                                    },
                                    "priceTotal": {
                                      "type": "integer",
                                      "example": 10,
                                      "default": 0
                                    },
                                    "quantity": {
                                      "type": "integer",
                                      "example": 2,
                                      "default": 0
                                    },
                                    "sku": {
                                      "type": "string",
                                      "example": "string"
                                    },
                                    "itemDiscount": {
                                      "type": "integer",
                                      "example": 0,
                                      "default": 0
                                    },
                                    "itemDiscountType": {
                                      "type": "string",
                                      "example": "Amount"
                                    },
                                    "tax": {
                                      "type": "integer",
                                      "example": 0,
                                      "default": 0
                                    },
                                    "taxType": {
                                      "type": "string",
                                      "example": "Amount"
                                    },
                                    "totalWithoutTax": {
                                      "type": "integer",
                                      "example": 20,
                                      "default": 0
                                    },
                                    "totalTax": {
                                      "type": "integer",
                                      "example": 0,
                                      "default": 0
                                    },
                                    "total": {
                                      "type": "integer",
                                      "example": 20,
                                      "default": 0
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "eInvoiceSentLinks": {
                            "type": "array"
                          },
                          "paymentIntentId": {
                            "type": "string",
                            "example": "26c8f032-6789-466a-7909-08daf7e7b637"
                          },
                          "number": {
                            "type": "string",
                            "example": "803262445358"
                          },
                          "urlSlug": {
                            "type": "string",
                            "example": "cte-dyr-1o1-bms"
                          },
                          "type": {
                            "type": "string",
                            "example": "EInvoice"
                          },
                          "amount": {
                            "type": "integer",
                            "example": 20,
                            "default": 0
                          },
                          "currency": {
                            "type": "string",
                            "example": "SAR"
                          },
                          "merchantId": {
                            "type": "string",
                            "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                          },
                          "merchantPublicKey": {
                            "type": "string",
                            "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                          },
                          "expiryDate": {
                            "type": "string",
                            "example": "2023-02-10T08:54:33.617Z"
                          },
                          "activationDate": {
                            "type": "string",
                            "example": "2023-02-10T08:54:33.617Z"
                          },
                          "status": {
                            "type": "string",
                            "example": "Created"
                          },
                          "customerId": {
                            "type": "string",
                            "example": "2fdeb991-fc85-4f44-1437-08daf7e8daf6"
                          },
                          "eInvoiceUploadId": {},
                          "staticPaylinkId": {},
                          "subscriptionId": {},
                          "subscriptionOccurrenceId": {},
                          "orders": {
                            "type": "array"
                          },
                          "isPending": {
                            "type": "boolean",
                            "example": true,
                            "default": true
                          },
                          "createdDate": {
                            "type": "string",
                            "example": "2023-01-24T06:44:41.2846272Z"
                          },
                          "createdBy": {
                            "type": "string",
                            "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                          },
                          "updatedDate": {},
                          "updatedBy": {}
                        }
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "example": 3,
                      "default": 0
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/update-payment-links.md -->

---
updatedAt: 2025-06-25T21:34:32.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Update Payment Link

API to update the Payment Link

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Link",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice": {
      "put": {
        "summary": "Update Payment Link",
        "description": "API to update the Payment Link",
        "operationId": "update-payment-links",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "paymentIntentId",
                  "amount",
                  "currency"
                ],
                "properties": {
                  "paymentIntentId": {
                    "type": "string",
                    "description": "Payment Intent ID generated when a new request was created.",
                    "default": "236b4763-0bc5-4d8b-f2ef-08db4614f0a2"
                  },
                  "amount": {
                    "type": "number",
                    "description": "Amount for which payment link is created. Amount must be greater than 0.01. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                    "default": 20,
                    "format": "double"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Currency for which payment link is created. Currency must be 3 characters in length. Acceptable currencies are: SAR, AED",
                    "default": "SAR",
                    "enum": [
                      "EGP",
                      "SAR",
                      "AED",
                      "QAR",
                      "OMR",
                      "BHD",
                      "KWD",
                      "USD",
                      "GBP",
                      "EUR"
                    ]
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer Object",
                    "required": [
                      "name",
                      "email",
                      "phoneCountryCode",
                      "phoneNumber"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Customer Name",
                        "default": "Kiran"
                      },
                      "email": {
                        "type": "string",
                        "description": "Email of customer. One of email or phoneNumber must be present.",
                        "default": "testmail@geidea.com"
                      },
                      "phoneCountryCode": {
                        "type": "string",
                        "description": "Country code of customer's phone number eg: \"+971\". If phoneNumber is passed, phoneCountryCode must be passed.",
                        "default": "+966"
                      },
                      "phoneNumber": {
                        "type": "string",
                        "description": "Customer's phone number  eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed.  One of email or phoneNumber must be present.",
                        "default": "8003030083"
                      }
                    }
                  },
                  "eInvoiceDetails": {
                    "type": "object",
                    "description": "e-Invoice details object",
                    "required": [
                      "subtotal",
                      "grandTotal"
                    ],
                    "properties": {
                      "eInvoiceItems": {
                        "type": "array",
                        "description": "List of e-Invoice items",
                        "items": {
                          "properties": {
                            "eInvoiceItemId": {
                              "type": "string",
                              "description": "e-Invoice item ID",
                              "default": "17e95202-d151-43ff-d6af-08db4614f0bb"
                            },
                            "description": {
                              "type": "string",
                              "description": "Item description. If not set in request, it is set to null automatically and the value is returned in response.",
                              "default": "Subscription for TFM tech"
                            },
                            "price": {
                              "type": "number",
                              "description": "Item Price",
                              "default": 10,
                              "format": "double"
                            },
                            "quantity": {
                              "type": "integer",
                              "description": "Quantity of item",
                              "default": 2,
                              "format": "int32"
                            },
                            "itemDiscountType": {
                              "type": "string",
                              "description": "Type of discount applied on item",
                              "default": "Amount",
                              "enum": [
                                "Amount",
                                "Percentage"
                              ]
                            },
                            "taxType": {
                              "type": "string",
                              "description": "Type of tax levied on item",
                              "default": "Amount",
                              "enum": [
                                "Amount",
                                "Percentage"
                              ]
                            },
                            "total": {
                              "type": "number",
                              "description": "Total price including tax levied. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                              "default": 20,
                              "format": "double"
                            },
                            "priceWithDiscount": {
                              "type": "number",
                              "description": "Item price after discount is applied. If not set in request, it is set to value of eInvoiceItems.price automatically and the value is returned in response",
                              "format": "double"
                            },
                            "priceTax": {
                              "type": "number",
                              "description": "Tax on Item Price. If not set in request, it is set to zero automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "priceTotal": {
                              "type": "number",
                              "description": "Total Price inclusive of Tax. If not set in request, it is set to value of eInvoiceItems.price automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "sku": {
                              "type": "string",
                              "description": "Item SKU. If not set in request, it is set to null automatically and the value is returned in response."
                            },
                            "itemDiscount": {
                              "type": "number",
                              "description": "Discount applied on item. If not set in request, it is set to null automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "tax": {
                              "type": "number",
                              "description": "Tax on item. If not set in request, it is set to null automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "totalWithoutTax": {
                              "type": "number",
                              "description": "Total price of item without tax. If not set in request, it is set to value of amount automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "totalTax": {
                              "type": "number",
                              "description": "Tax for the item. If not set in request, it is set to zero automatically and the value is returned in response.",
                              "format": "double"
                            }
                          },
                          "required": [
                            "price",
                            "quantity",
                            "total"
                          ],
                          "type": "object"
                        }
                      },
                      "subtotal": {
                        "type": "number",
                        "description": "Subtotal inclusive of tax. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                        "default": 20,
                        "format": "double"
                      },
                      "grandTotal": {
                        "type": "number",
                        "description": "Grand Total. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]. Must be same as amount.",
                        "default": 20,
                        "format": "double"
                      },
                      "extraChargesType": {
                        "type": "string",
                        "description": "Type of extra charges levied",
                        "default": "Amount",
                        "enum": [
                          "Amount",
                          "Percentage"
                        ]
                      },
                      "invoiceDiscountType": {
                        "type": "string",
                        "description": "Type of discount applied on invoice",
                        "default": "Amount",
                        "enum": [
                          "Amount",
                          "Percentage"
                        ]
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of eInvoice. If not set in request, it is set to \"Detailed\" automatically and the value is returned in response.",
                        "enum": [
                          "Detailed",
                          "Quick"
                        ]
                      },
                      "collectCustomersBillingShippingAddress": {
                        "type": "boolean",
                        "description": "Flag indicating to capture Customer's billing and shipping addresses. If not set in request, it is set to false automatically and the value is returned in response"
                      },
                      "preAuthorizeAmount": {
                        "type": "boolean",
                        "description": "Flag indicating whether to preauthorize the amount. If not set in request, it is set to false automatically and the value is returned in response."
                      },
                      "subtotalWithoutTax": {
                        "type": "number",
                        "description": "Subtotal exclusive of tax. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity] if passed. If not set in request, it is set to [eInvoiceItems.price * eInvoiceItems.quantity] value automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "subtotalTax": {
                        "type": "number",
                        "description": "Subtotal tax. If not set in request, it is set to zero automatically and the value is returned in response",
                        "format": "double"
                      },
                      "extraCharges": {
                        "type": "number",
                        "description": "Extra charges levied. If not set in request, it is set to null automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "chargeDescription": {
                        "type": "string",
                        "description": "Description of charge levied. If not set in request, it is set to null automatically and the value is returned in response."
                      },
                      "merchantReferenceId": {
                        "type": "string",
                        "description": "The merchant account identifier for which the payment link is created."
                      },
                      "invoiceDiscount": {
                        "type": "number",
                        "description": "Discount applied on invoice. If not set in request, it is set to null automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "language": {
                        "type": "string",
                        "description": "Language to be displayed in Payment Page. If not set in request, it is set to \"EN\" automatically and the value is returned in response.",
                        "enum": [
                          "EN",
                          "AR"
                        ]
                      }
                    }
                  },
                  "status": {
                    "type": "string",
                    "description": "Status of the Payment Intent. Only SentToCustomer is allowed for merchant to change",
                    "enum": [
                      "Created",
                      "Incomplete",
                      "Preauthorized",
                      "Paid",
                      "Expired",
                      "SentToCustomer",
                      "PartiallyCompleted"
                    ]
                  }
                }
              },
              "examples": {
                "StatusChange": {
                  "value": {
                    "paymentIntentId": "82249793-ef36-4478-0776-08daf7ec2bc4",
                    "amount": 100,
                    "currency": "SAR",
                    "status": "SentToCustomer",
                    "customer": {
                      "email": "test@gmail.com",
                      "phoneCountryCode": "+966",
                      "phoneNumber": "511111111",
                      "name": "John"
                    },
                    "eInvoiceDetails": {
                      "type": "Detailed",
                      "collectCustomersBillingShippingAddress": true,
                      "preAuthorizeAmount": true,
                      "subtotalWithoutTax": 100,
                      "subtotalTax": 0,
                      "subtotal": 100,
                      "grandTotal": 100,
                      "extraCharges": 0,
                      "extraChargesType": "Amount",
                      "chargeDescription": "string",
                      "merchantReferenceId": "string",
                      "invoiceDiscount": 0,
                      "invoiceDiscountType": "Amount",
                      "language": "EN",
                      "eInvoiceItems": [
                        {
                          "eInvoiceItemId": "eeeead6c-db54-4906-34eb-08daf7f29d81",
                          "description": "string",
                          "price": 10,
                          "priceWithDiscount": 10,
                          "priceTax": 0,
                          "priceTotal": 10,
                          "quantity": 10,
                          "sku": "string",
                          "itemDiscount": 0,
                          "itemDiscountType": "Amount",
                          "tax": 0,
                          "taxType": "Amount",
                          "totalWithoutTax": 100,
                          "totalTax": 0,
                          "total": 100
                        }
                      ]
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
                    "value": "{\n    \"paymentIntent\": {\n        \"link\": \"https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp\",\n        \"customer\": {\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"email\": \"test@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 100,\n            \"subtotalTax\": 0,\n            \"subtotal\": 100,\n            \"grandTotal\": 100,\n            \"extraCharges\": 0,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                    \"description\": \"string\",\n                    \"price\": 10,\n                    \"priceWithDiscount\": 10,\n                    \"priceTax\": 0,\n                    \"priceTotal\": 10,\n                    \"quantity\": 10,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 100,\n                    \"totalTax\": 0,\n                    \"total\": 100\n                }\n            ]\n        },\n        \"eInvoiceSentLinks\": [],\n        \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n        \"number\": \"901996084874\",\n        \"urlSlug\": \"62s-g9t-o8i-9cp\",\n        \"type\": \"EInvoice\",\n        \"amount\": 100,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n        \"status\": \"SentToCustomer\",\n        \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n        \"eInvoiceUploadId\": null,\n        \"staticPaylinkId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n        \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "link": {
                          "type": "string",
                          "example": "https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {
                              "type": "string",
                              "example": "PGW"
                            },
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-23T21:51:29.2698764Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "eeeead6c-db54-4906-34eb-08daf7f29d81"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentLinks": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "82249793-ef36-4478-0776-08daf7ec2bc4"
                        },
                        "number": {
                          "type": "string",
                          "example": "901996084874"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "62s-g9t-o8i-9cp"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "SentToCustomer"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                        },
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-23T20:32:53.765755Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-01-23T21:47:03.318728Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        }
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/get-payment-link-by-id.md -->

---
updatedAt: 2025-06-25T21:34:33.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Fetch Payment Link Details

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Link",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/{paymentIntentId}": {
      "get": {
        "summary": "Fetch Payment Link Details",
        "description": "",
        "operationId": "get-payment-link-by-id",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "ID of Payment Intent",
            "schema": {
              "type": "string",
              "default": "82249793-ef36-4478-0776-08daf7ec2bc4"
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
                    "value": "{\n    \"paymentIntent\": {\n        \"link\": \"https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp\",\n        \"customer\": {\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"email\": \"test@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 100.00,\n            \"subtotalTax\": 0.00,\n            \"subtotal\": 100.00,\n            \"grandTotal\": 100.00,\n            \"extraCharges\": 0.00,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0.00,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                    \"description\": \"string\",\n                    \"price\": 10.00,\n                    \"priceWithDiscount\": 10.00,\n                    \"priceTax\": 0.00,\n                    \"priceTotal\": 10.00,\n                    \"quantity\": 10,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0.00,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0.00,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 100.00,\n                    \"totalTax\": 0.00,\n                    \"total\": 100.00\n                }\n            ]\n        },\n        \"eInvoiceSentLinks\": [],\n        \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n        \"number\": \"901996084874\",\n        \"urlSlug\": \"62s-g9t-o8i-9cp\",\n        \"type\": \"EInvoice\",\n        \"amount\": 100.00,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n        \"status\": \"SentToCustomer\",\n        \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n        \"eInvoiceUploadId\": null,\n        \"staticPaylinkId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n        \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "link": {
                          "type": "string",
                          "example": "https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {
                              "type": "string",
                              "example": "PGW"
                            },
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-23T21:51:29.2698764Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "eeeead6c-db54-4906-34eb-08daf7f29d81"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentLinks": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "82249793-ef36-4478-0776-08daf7ec2bc4"
                        },
                        "number": {
                          "type": "string",
                          "example": "901996084874"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "62s-g9t-o8i-9cp"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "SentToCustomer"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                        },
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-23T20:32:53.765755Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-01-23T21:47:03.318728Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        }
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/delete-payment-link.md -->

---
updatedAt: 2025-06-25T21:34:34.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Delete Payment Link

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Link",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/{paymentIntentId}": {
      "delete": {
        "summary": "Delete Payment Link",
        "description": "",
        "operationId": "delete-payment-Link",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "ID of Payment Intent",
            "schema": {
              "type": "string",
              "default": "82249793-ef36-4478-0776-08daf7ec2bc4"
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
                    "value": "{\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/send-by-email-1.md -->

---
updatedAt: 2025-06-25T21:45:23.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Send Payment link by Email

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Link",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/{paymentIntentId}/SendByEmail": {
      "post": {
        "summary": "Send Payment link by Email",
        "description": "",
        "operationId": "send-by-email",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "ID of Payment Intent",
            "schema": {
              "type": "string",
              "default": "82249793-ef36-4478-0776-08daf7ec2bc4"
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
                    "value": "{\n    \"paymentIntent\": {\n        \"link\": \"https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp\",\n        \"customer\": {\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"email\": \"test@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 100.00,\n            \"subtotalTax\": 0.00,\n            \"subtotal\": 100.00,\n            \"grandTotal\": 100.00,\n            \"extraCharges\": 0.00,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0.00,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                    \"description\": \"string\",\n                    \"price\": 10.00,\n                    \"priceWithDiscount\": 10.00,\n                    \"priceTax\": 0.00,\n                    \"priceTotal\": 10.00,\n                    \"quantity\": 10,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0.00,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0.00,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 100.00,\n                    \"totalTax\": 0.00,\n                    \"total\": 100.00\n                }\n            ]\n        },\n        \"eInvoiceSentLinks\": [],\n        \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n        \"number\": \"901996084874\",\n        \"urlSlug\": \"62s-g9t-o8i-9cp\",\n        \"type\": \"EInvoice\",\n        \"amount\": 100.00,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n        \"status\": \"SentToCustomer\",\n        \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n        \"eInvoiceUploadId\": null,\n        \"staticPaylinkId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n        \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "link": {
                          "type": "string",
                          "example": "https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {
                              "type": "string",
                              "example": "PGW"
                            },
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-23T21:51:29.2698764Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "eeeead6c-db54-4906-34eb-08daf7f29d81"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentLinks": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "82249793-ef36-4478-0776-08daf7ec2bc4"
                        },
                        "number": {
                          "type": "string",
                          "example": "901996084874"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "62s-g9t-o8i-9cp"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "SentToCustomer"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                        },
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-23T20:32:53.765755Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-01-23T21:47:03.318728Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        }
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/send-payment-link-by-sms-1.md -->

---
updatedAt: 2025-06-25T21:45:23.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Send Payment Link by SMS

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Link",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/{paymentIntentId}/sendBySms": {
      "post": {
        "summary": "Send Payment Link by SMS",
        "description": "",
        "operationId": "send-payment-link-by-sms",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "ID of Payment Intent",
            "schema": {
              "type": "string",
              "default": "82249793-ef36-4478-0776-08daf7ec2bc4"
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
                    "value": "{\n    \"paymentIntent\": {\n        \"link\": \"https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp\",\n        \"customer\": {\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"email\": \"test@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 100.00,\n            \"subtotalTax\": 0.00,\n            \"subtotal\": 100.00,\n            \"grandTotal\": 100.00,\n            \"extraCharges\": 0.00,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0.00,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                    \"description\": \"string\",\n                    \"price\": 10.00,\n                    \"priceWithDiscount\": 10.00,\n                    \"priceTax\": 0.00,\n                    \"priceTotal\": 10.00,\n                    \"quantity\": 10,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0.00,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0.00,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 100.00,\n                    \"totalTax\": 0.00,\n                    \"total\": 100.00\n                }\n            ]\n        },\n        \"eInvoiceSentLinks\": [],\n        \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n        \"number\": \"901996084874\",\n        \"urlSlug\": \"62s-g9t-o8i-9cp\",\n        \"type\": \"EInvoice\",\n        \"amount\": 100.00,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n        \"status\": \"SentToCustomer\",\n        \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n        \"eInvoiceUploadId\": null,\n        \"staticPaylinkId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n        \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "link": {
                          "type": "string",
                          "example": "https://merchant.geidea.net/payByLink/62s-g9t-o8i-9cp"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {
                              "type": "string",
                              "example": "PGW"
                            },
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-23T21:51:29.2698764Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "eeeead6c-db54-4906-34eb-08daf7f29d81"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentLinks": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "82249793-ef36-4478-0776-08daf7ec2bc4"
                        },
                        "number": {
                          "type": "string",
                          "example": "901996084874"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "62s-g9t-o8i-9cp"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "SentToCustomer"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                        },
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-23T20:32:53.765755Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-01-23T21:47:03.318728Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        }
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/create-payment-invoice.md -->

---
updatedAt: 2026-04-12T13:57:27.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Create Payment Invoice

API to create a Payment Invoice

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice": {
      "post": {
        "summary": "Create Payment Invoice",
        "description": "API to create a Payment Invoice",
        "operationId": "create-payment-invoice",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount",
                  "currency",
                  "customer",
                  "eInvoiceDetails"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "description": "Amount for which payment invoice is created. Amount must be greater than 0.01. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                    "default": 20,
                    "format": "double"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Currency for which payment invoice is created. Currency must be 3 characters in length. Acceptable currencies are: SAR, AED",
                    "default": "SAR",
                    "enum": [
                      "SAR",
                      "EGP",
                      "AED",
                      "QAR",
                      "OMR",
                      "BHD",
                      "KWD",
                      "USD",
                      "GBP",
                      "EUR"
                    ]
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer Object",
                    "required": [
                      "name",
                      "email",
                      "phoneCountryCode",
                      "phoneNumber"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Customer Name",
                        "default": "Kiran"
                      },
                      "email": {
                        "type": "string",
                        "description": "Email of customer. One of email or phoneNumber must be present.",
                        "default": "testmail@geidea.com"
                      },
                      "phoneCountryCode": {
                        "type": "string",
                        "description": "Country code of customer's phone number eg: \"+966\". If phoneNumber is passed, phoneCountryCode must be passed.",
                        "default": "+9660"
                      },
                      "phoneNumber": {
                        "type": "string",
                        "description": "Customer's phone number  eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed.  One of email or phoneNumber must be present.",
                        "default": "500001111"
                      }
                    }
                  },
                  "eInvoiceDetails": {
                    "type": "object",
                    "description": "e-Invoice details object",
                    "required": [
                      "subtotal",
                      "grandTotal",
                      "eInvoiceItems"
                    ],
                    "properties": {
                      "eInvoiceItems": {
                        "type": "array",
                        "description": "List of e-Invoice items",
                        "items": {
                          "properties": {
                            "eInvoiceItemId": {
                              "type": "string",
                              "description": "e-Invoice item ID",
                              "default": "17e95202-d151-43ff-d6af-08db4614f0bb"
                            },
                            "description": {
                              "type": "string",
                              "description": "Item description. If not set in request, it is set to null automatically and the value is returned in response.",
                              "default": "Subscription for TFM tech"
                            },
                            "price": {
                              "type": "number",
                              "description": "Item Price",
                              "default": 10,
                              "format": "double"
                            },
                            "quantity": {
                              "type": "integer",
                              "description": "Quantity of item",
                              "default": 2,
                              "format": "int32"
                            },
                            "itemDiscountType": {
                              "type": "string",
                              "description": "Type of discount applied on item",
                              "default": "Amount",
                              "enum": [
                                "Amount",
                                "Percentage"
                              ]
                            },
                            "taxType": {
                              "type": "string",
                              "description": "Type of tax levied on item",
                              "default": "Amount",
                              "enum": [
                                "Amount",
                                "Percentage"
                              ]
                            },
                            "total": {
                              "type": "number",
                              "description": "Total price including tax levied. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                              "default": 20,
                              "format": "double"
                            },
                            "priceWithDiscount": {
                              "type": "number",
                              "description": "Item price after discount is applied. If not set in request, it is set to value of eInvoiceItems.price automatically and the value is returned in response",
                              "format": "double"
                            },
                            "priceTax": {
                              "type": "number",
                              "description": "Tax on Item Price. If not set in request, it is set to zero automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "priceTotal": {
                              "type": "number",
                              "description": "Total Price inclusive of Tax. If not set in request, it is set to value of eInvoiceItems.price automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "sku": {
                              "type": "string",
                              "description": "Item SKU. If not set in request, it is set to null automatically and the value is returned in response."
                            },
                            "itemDiscount": {
                              "type": "number",
                              "description": "Discount applied on item. If not set in request, it is set to null automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "tax": {
                              "type": "number",
                              "description": "Tax on item. If not set in request, it is set to null automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "totalWithoutTax": {
                              "type": "number",
                              "description": "Total price of item without tax. If not set in request, it is set to value of amount automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "totalTax": {
                              "type": "number",
                              "description": "Tax for the item. If not set in request, it is set to zero automatically and the value is returned in response.",
                              "format": "double"
                            }
                          },
                          "required": [
                            "price",
                            "quantity",
                            "total"
                          ],
                          "type": "object"
                        }
                      },
                      "subtotal": {
                        "type": "number",
                        "description": "Subtotal inclusive of tax. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                        "default": 20,
                        "format": "double"
                      },
                      "grandTotal": {
                        "type": "number",
                        "description": "Grand Total. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]. Must be same as amount.",
                        "default": 20,
                        "format": "double"
                      },
                      "extraChargesType": {
                        "type": "string",
                        "description": "Type of extra charges levied",
                        "default": "Amount",
                        "enum": [
                          "Amount",
                          "Percentage"
                        ]
                      },
                      "invoiceDiscountType": {
                        "type": "string",
                        "description": "Type of discount applied on invoice",
                        "default": "Amount",
                        "enum": [
                          "Amount",
                          "Percentage"
                        ]
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of eInvoice. If not set in request, it is set to \"Detailed\" automatically and the value is returned in response.",
                        "enum": [
                          "Detailed",
                          "Quick"
                        ]
                      },
                      "collectCustomersBillingShippingAddress": {
                        "type": "boolean",
                        "description": "Flag indicating to capture Customer's billing and shipping addresses. If not set in request, it is set to false automatically and the value is returned in response"
                      },
                      "preAuthorizeAmount": {
                        "type": "boolean",
                        "description": "Flag indicating whether to preauthorize the amount. If not set in request, it is set to false automatically and the value is returned in response."
                      },
                      "subtotalWithoutTax": {
                        "type": "number",
                        "description": "Subtotal exclusive of tax. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity] if passed. If not set in request, it is set to [eInvoiceItems.price * eInvoiceItems.quantity] value automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "subtotalTax": {
                        "type": "number",
                        "description": "Subtotal tax. If not set in request, it is set to zero automatically and the value is returned in response",
                        "format": "double"
                      },
                      "extraCharges": {
                        "type": "number",
                        "description": "Extra charges levied. If not set in request, it is set to null automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "chargeDescription": {
                        "type": "string",
                        "description": "Description of charge levied. If not set in request, it is set to null automatically and the value is returned in response."
                      },
                      "merchantReferenceId": {
                        "type": "string",
                        "description": "The merchant account identifier for which the payment invoice is created."
                      },
                      "callbackUrl": {
                        "type": "string"
                      },
                      "invoiceDiscount": {
                        "type": "number",
                        "description": "Discount applied on invoice. If not set in request, it is set to null automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "language": {
                        "type": "string",
                        "description": "Language to be displayed in Payment Page. If not set in request, it is set to \"EN\" automatically and the value is returned in response.",
                        "enum": [
                          "EN",
                          "AR"
                        ]
                      }
                    }
                  },
                  "expiryDate": {
                    "type": "string",
                    "description": "Expiry date of payment invoice. If not set in request, it is set to a date of 30 days after activation date automatically and the value is returned in response. If activationDate is not set, the date of 30 days after payment invoice creation date is set as expiry date and it is returned in response.",
                    "format": "date"
                  },
                  "activationDate": {
                    "type": "string",
                    "description": "Activation date of payment invoice. If not set in request, it is set to null the value is returned in response.",
                    "format": "date"
                  }
                }
              },
              "examples": {
                "SuccessfulRequest": {
                  "value": {
                    "amount": 20,
                    "currency": "SAR",
                    "customer": {
                      "email": "test2@gmail.com",
                      "phoneCountryCode": "+966",
                      "phoneNumber": "511111111",
                      "name": "John"
                    },
                    "eInvoiceDetails": {
                      "type": "Detailed",
                      "collectCustomersBillingShippingAddress": true,
                      "preAuthorizeAmount": true,
                      "subtotalWithoutTax": 20,
                      "subtotalTax": 0,
                      "subtotal": 20,
                      "grandTotal": 20,
                      "extraCharges": 0,
                      "extraChargesType": "Amount",
                      "chargeDescription": "My commerce payment",
                      "merchantReferenceId": "3fa283474",
                      "invoiceDiscount": 0,
                      "invoiceDiscountType": "Amount",
                      "language": "EN",
                      "eInvoiceItems": [
                        {
                          "eInvoiceItemId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                          "description": "Popsicles",
                          "price": 10,
                          "priceWithDiscount": 10,
                          "priceTax": 0,
                          "priceTotal": 10,
                          "quantity": 2,
                          "sku": "1245",
                          "itemDiscount": 0,
                          "itemDiscountType": "Amount",
                          "tax": 0,
                          "taxType": "Amount",
                          "totalWithoutTax": 20,
                          "totalTax": 0,
                          "total": 20
                        }
                      ]
                    },
                    "expiryDate": "2023-02-10T08:54:33.617Z",
                    "activationDate": "2023-01-23T08:54:33.617Z"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "201",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"paymentIntent\": {\n        \"invoiceId\": \"INV-202604-071247030279\",\n        \"customer\": {\n            \"customerId\": \"5c1b22c7-afce-4d62-3418-08daffb5fd79\",\n            \"email\": \"test2@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": null,\n            \"updatedDate\": \"2023-01-30T19:17:00.1230959Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 20,\n            \"subtotalTax\": 0,\n            \"subtotal\": 20,\n            \"grandTotal\": 20,\n            \"extraCharges\": 0,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"dedd5cc5-3b69-436b-6cc3-08daffb5fdb9\",\n                    \"description\": \"string\",\n                    \"price\": 10,\n                    \"priceWithDiscount\": 10,\n                    \"priceTax\": 0,\n                    \"priceTotal\": 10,\n                    \"quantity\": 2,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 20,\n                    \"totalTax\": 0,\n                    \"total\": 20\n                }\n            ]\n        },\n        \"eInvoiceSentinvoices\": [],\n        \"paymentIntentId\": \"3e6b56a1-2d9b-45dc-ac40-08daffad24e3\",\n        \"number\": \"681954961446\",\n        \"urlSlug\": \"y1u-w7l-7kx-ave\",\n        \"type\": \"EInvoice\",\n        \"amount\": 20,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-01-29T08:54:33.617Z\",\n        \"status\": \"Created\",\n        \"customerId\": \"5c1b22c7-afce-4d62-3418-08daffb5fd79\",\n        \"eInvoiceUploadId\": null,\n        \"staticPayinvoiceId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-30T19:17:00.1779812Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": null,\n        \"updatedBy\": null\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "invoiceId": {
                          "type": "string",
                          "example": "INV-202604-071247030279"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "5c1b22c7-afce-4d62-3418-08daffb5fd79"
                            },
                            "email": {
                              "type": "string",
                              "example": "test2@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {},
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-30T19:17:00.1230959Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "dedd5cc5-3b69-436b-6cc3-08daffb5fdb9"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 2,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 20,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 20,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentinvoices": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "3e6b56a1-2d9b-45dc-ac40-08daffad24e3"
                        },
                        "number": {
                          "type": "string",
                          "example": "681954961446"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "y1u-w7l-7kx-ave"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 20,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-01-29T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "Created"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "5c1b22c7-afce-4d62-3418-08daffb5fd79"
                        },
                        "eInvoiceUploadId": {},
                        "staticPayinvoiceId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-30T19:17:00.1779812Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {},
                        "updatedBy": {}
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-0ac27789dc3a69904dea094826a51fac-7df969aada378cfd-01\",\n    \"errors\": {\n        \"ActivationDate\": [\n            \"'Activation date' must be greater than 01/29/2023\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-0ac27789dc3a69904dea094826a51fac-7df969aada378cfd-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "ActivationDate": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "'Activation date' must be greater than 01/29/2023"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/create-quick-payment-invoice.md -->

---
updatedAt: 2026-11-19T10:56:13.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Create Quick Payment Invoice

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/quick": {
      "post": {
        "summary": "Create Quick Payment Invoice",
        "description": "",
        "operationId": "create-quick-payment-invoice",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount",
                  "currency",
                  "customer",
                  "signature"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "description": "Amount for which payment invoice is created. Amount must be greater than 0.01. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                    "default": 100,
                    "format": "double"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Currency for which payment invoice is created. Currency must be 3 characters in length. Acceptable currencies are: SAR, AED",
                    "default": "EGP",
                    "enum": [
                      "SAR",
                      "EGP",
                      "AED",
                      "QAR",
                      "OMR",
                      "BHD",
                      "KWD",
                      "USD",
                      "GBP",
                      "EUR"
                    ]
                  },
                  "timestamp": {
                    "type": "string",
                    "default": "2/21/2024 5:16:48 AM"
                  },
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request.",
                    "default": "tF04+uS/SE+z4Bx6JxtO7UAd/srkX9KK7pM3Ertp2iM="
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer Object",
                    "required": [
                      "name",
                      "email",
                      "phoneNumber",
                      "phoneCountryCode"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Customer Name",
                        "default": "Kiran"
                      },
                      "email": {
                        "type": "string",
                        "description": "Email of customer. One of email or phoneNumber must be present.",
                        "default": "testmail@geidea.com"
                      },
                      "phoneCountryCode": {
                        "type": "string",
                        "description": "Country code of customer's phone number eg: \"+971\". If phoneNumber is passed, phoneCountryCode must be passed.",
                        "default": "+20"
                      },
                      "phoneNumber": {
                        "type": "string",
                        "description": "Customer's phone number  eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed.  One of email or phoneNumber must be present.",
                        "default": "1111111111"
                      }
                    }
                  },
                  "eInvoiceDetails": {
                    "type": "object",
                    "properties": {
                      "callbackUrl": {
                        "type": "string"
                      },
                      "merchantReferenceId": {
                        "type": "string"
                      }
                    }
                  },
                  "expiryDate": {
                    "type": "string",
                    "default": "2026-12-31T20:59:59Z",
                    "description": "Expiry Date of the Pay By Link, if not passed by default it sets to 30 days from link creation"
                  },
                  "createAndSend": {
                    "type": "boolean",
                    "default": "false",
                    "description": "createAndSend allows you to either create the link and send it later via another API called by passing the value as \"false\" or you can set it as \"true\" and the API will create the link and sends the link via the available methods"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/update-payment-invoices.md -->

---
updatedAt: 2026-04-12T13:57:43.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Update Payment Invoice

API to update the Payment invoice

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice": {
      "put": {
        "summary": "Update Payment invoice",
        "description": "API to update the Payment invoice",
        "operationId": "update-payment-invoices",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "paymentIntentId",
                  "amount",
                  "currency"
                ],
                "properties": {
                  "paymentIntentId": {
                    "type": "string",
                    "description": "Payment Intent ID generated when a new request was created.",
                    "default": "236b4763-0bc5-4d8b-f2ef-08db4614f0a2"
                  },
                  "amount": {
                    "type": "number",
                    "description": "Amount for which payment invoice is created. Amount must be greater than 0.01. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                    "default": 20,
                    "format": "double"
                  },
                  "currency": {
                    "type": "string",
                    "description": "Currency for which payment invoice is created. Currency must be 3 characters in length. Acceptable currencies are: SAR, AED",
                    "default": "SAR",
                    "enum": [
                      "EGP",
                      "SAR",
                      "AED",
                      "QAR",
                      "OMR",
                      "BHD",
                      "KWD",
                      "USD",
                      "GBP",
                      "EUR"
                    ]
                  },
                  "customer": {
                    "type": "object",
                    "description": "Customer Object",
                    "required": [
                      "name",
                      "email",
                      "phoneCountryCode",
                      "phoneNumber"
                    ],
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Customer Name",
                        "default": "Kiran"
                      },
                      "email": {
                        "type": "string",
                        "description": "Email of customer. One of email or phoneNumber must be present.",
                        "default": "testmail@geidea.com"
                      },
                      "phoneCountryCode": {
                        "type": "string",
                        "description": "Country code of customer's phone number eg: \"+971\". If phoneNumber is passed, phoneCountryCode must be passed.",
                        "default": "+966"
                      },
                      "phoneNumber": {
                        "type": "string",
                        "description": "Customer's phone number  eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed.  One of email or phoneNumber must be present.",
                        "default": "8003030083"
                      }
                    }
                  },
                  "eInvoiceDetails": {
                    "type": "object",
                    "description": "e-Invoice details object",
                    "required": [
                      "subtotal",
                      "grandTotal"
                    ],
                    "properties": {
                      "eInvoiceItems": {
                        "type": "array",
                        "description": "List of e-Invoice items",
                        "items": {
                          "properties": {
                            "eInvoiceItemId": {
                              "type": "string",
                              "description": "e-Invoice item ID",
                              "default": "17e95202-d151-43ff-d6af-08db4614f0bb"
                            },
                            "description": {
                              "type": "string",
                              "description": "Item description. If not set in request, it is set to null automatically and the value is returned in response.",
                              "default": "Subscription for TFM tech"
                            },
                            "price": {
                              "type": "number",
                              "description": "Item Price",
                              "default": 10,
                              "format": "double"
                            },
                            "quantity": {
                              "type": "integer",
                              "description": "Quantity of item",
                              "default": 2,
                              "format": "int32"
                            },
                            "itemDiscountType": {
                              "type": "string",
                              "description": "Type of discount applied on item",
                              "default": "Amount",
                              "enum": [
                                "Amount",
                                "Percentage"
                              ]
                            },
                            "taxType": {
                              "type": "string",
                              "description": "Type of tax levied on item",
                              "default": "Amount",
                              "enum": [
                                "Amount",
                                "Percentage"
                              ]
                            },
                            "total": {
                              "type": "number",
                              "description": "Total price including tax levied. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                              "default": 20,
                              "format": "double"
                            },
                            "priceWithDiscount": {
                              "type": "number",
                              "description": "Item price after discount is applied. If not set in request, it is set to value of eInvoiceItems.price automatically and the value is returned in response",
                              "format": "double"
                            },
                            "priceTax": {
                              "type": "number",
                              "description": "Tax on Item Price. If not set in request, it is set to zero automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "priceTotal": {
                              "type": "number",
                              "description": "Total Price inclusive of Tax. If not set in request, it is set to value of eInvoiceItems.price automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "sku": {
                              "type": "string",
                              "description": "Item SKU. If not set in request, it is set to null automatically and the value is returned in response."
                            },
                            "itemDiscount": {
                              "type": "number",
                              "description": "Discount applied on item. If not set in request, it is set to null automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "tax": {
                              "type": "number",
                              "description": "Tax on item. If not set in request, it is set to null automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "totalWithoutTax": {
                              "type": "number",
                              "description": "Total price of item without tax. If not set in request, it is set to value of amount automatically and the value is returned in response.",
                              "format": "double"
                            },
                            "totalTax": {
                              "type": "number",
                              "description": "Tax for the item. If not set in request, it is set to zero automatically and the value is returned in response.",
                              "format": "double"
                            }
                          },
                          "required": [
                            "price",
                            "quantity",
                            "total"
                          ],
                          "type": "object"
                        }
                      },
                      "subtotal": {
                        "type": "number",
                        "description": "Subtotal inclusive of tax. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]",
                        "default": 20,
                        "format": "double"
                      },
                      "grandTotal": {
                        "type": "number",
                        "description": "Grand Total. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity]. Must be same as amount.",
                        "default": 20,
                        "format": "double"
                      },
                      "extraChargesType": {
                        "type": "string",
                        "description": "Type of extra charges levied",
                        "default": "Amount",
                        "enum": [
                          "Amount",
                          "Percentage"
                        ]
                      },
                      "invoiceDiscountType": {
                        "type": "string",
                        "description": "Type of discount applied on invoice",
                        "default": "Amount",
                        "enum": [
                          "Amount",
                          "Percentage"
                        ]
                      },
                      "type": {
                        "type": "string",
                        "description": "Type of eInvoice. If not set in request, it is set to \"Detailed\" automatically and the value is returned in response.",
                        "enum": [
                          "Detailed",
                          "Quick"
                        ]
                      },
                      "collectCustomersBillingShippingAddress": {
                        "type": "boolean",
                        "description": "Flag indicating to capture Customer's billing and shipping addresses. If not set in request, it is set to false automatically and the value is returned in response"
                      },
                      "preAuthorizeAmount": {
                        "type": "boolean",
                        "description": "Flag indicating whether to preauthorize the amount. If not set in request, it is set to false automatically and the value is returned in response."
                      },
                      "subtotalWithoutTax": {
                        "type": "number",
                        "description": "Subtotal exclusive of tax. Must be equal to [eInvoiceItems.price * eInvoiceItems.quantity] if passed. If not set in request, it is set to [eInvoiceItems.price * eInvoiceItems.quantity] value automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "subtotalTax": {
                        "type": "number",
                        "description": "Subtotal tax. If not set in request, it is set to zero automatically and the value is returned in response",
                        "format": "double"
                      },
                      "extraCharges": {
                        "type": "number",
                        "description": "Extra charges levied. If not set in request, it is set to null automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "chargeDescription": {
                        "type": "string",
                        "description": "Description of charge levied. If not set in request, it is set to null automatically and the value is returned in response."
                      },
                      "merchantReferenceId": {
                        "type": "string",
                        "description": "The merchant account identifier for which the payment invoice is created."
                      },
                      "invoiceDiscount": {
                        "type": "number",
                        "description": "Discount applied on invoice. If not set in request, it is set to null automatically and the value is returned in response.",
                        "format": "double"
                      },
                      "language": {
                        "type": "string",
                        "description": "Language to be displayed in Payment Page. If not set in request, it is set to \"EN\" automatically and the value is returned in response.",
                        "enum": [
                          "EN",
                          "AR"
                        ]
                      }
                    }
                  },
                  "status": {
                    "type": "string",
                    "description": "Status of the Payment Intent. Only SentToCustomer is allowed for merchant to change",
                    "enum": [
                      "Created",
                      "Incomplete",
                      "Preauthorized",
                      "Paid",
                      "Expired",
                      "SentToCustomer",
                      "PartiallyCompleted"
                    ]
                  }
                }
              },
              "examples": {
                "StatusChange": {
                  "value": {
                    "paymentIntentId": "82249793-ef36-4478-0776-08daf7ec2bc4",
                    "amount": 100,
                    "currency": "SAR",
                    "status": "SentToCustomer",
                    "customer": {
                      "email": "test@gmail.com",
                      "phoneCountryCode": "+966",
                      "phoneNumber": "511111111",
                      "name": "John"
                    },
                    "eInvoiceDetails": {
                      "type": "Detailed",
                      "collectCustomersBillingShippingAddress": true,
                      "preAuthorizeAmount": true,
                      "subtotalWithoutTax": 100,
                      "subtotalTax": 0,
                      "subtotal": 100,
                      "grandTotal": 100,
                      "extraCharges": 0,
                      "extraChargesType": "Amount",
                      "chargeDescription": "string",
                      "merchantReferenceId": "string",
                      "invoiceDiscount": 0,
                      "invoiceDiscountType": "Amount",
                      "language": "EN",
                      "eInvoiceItems": [
                        {
                          "eInvoiceItemId": "eeeead6c-db54-4906-34eb-08daf7f29d81",
                          "description": "string",
                          "price": 10,
                          "priceWithDiscount": 10,
                          "priceTax": 0,
                          "priceTotal": 10,
                          "quantity": 10,
                          "sku": "string",
                          "itemDiscount": 0,
                          "itemDiscountType": "Amount",
                          "tax": 0,
                          "taxType": "Amount",
                          "totalWithoutTax": 100,
                          "totalTax": 0,
                          "total": 100
                        }
                      ]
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
                    "value": "{\n    \"paymentIntent\": {\n        \"invoiceId\": \"INV-202604-071247030279\",\n        \"customer\": {\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"email\": \"test@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 100,\n            \"subtotalTax\": 0,\n            \"subtotal\": 100,\n            \"grandTotal\": 100,\n            \"extraCharges\": 0,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                    \"description\": \"string\",\n                    \"price\": 10,\n                    \"priceWithDiscount\": 10,\n                    \"priceTax\": 0,\n                    \"priceTotal\": 10,\n                    \"quantity\": 10,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 100,\n                    \"totalTax\": 0,\n                    \"total\": 100\n                }\n            ]\n        },\n        \"eInvoiceSentinvoices\": [],\n        \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n        \"number\": \"901996084874\",\n        \"urlSlug\": \"62s-g9t-o8i-9cp\",\n        \"type\": \"EInvoice\",\n        \"amount\": 100,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n        \"status\": \"SentToCustomer\",\n        \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n        \"eInvoiceUploadId\": null,\n        \"staticPayinvoiceId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n        \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "invoiceId": {
                          "type": "string",
                          "example": "INV-202604-071247030279"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {
                              "type": "string",
                              "example": "PGW"
                            },
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-23T21:51:29.2698764Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "eeeead6c-db54-4906-34eb-08daf7f29d81"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentinvoices": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "82249793-ef36-4478-0776-08daf7ec2bc4"
                        },
                        "number": {
                          "type": "string",
                          "example": "901996084874"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "62s-g9t-o8i-9cp"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "SentToCustomer"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                        },
                        "eInvoiceUploadId": {},
                        "staticPayinvoiceId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-23T20:32:53.765755Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-01-23T21:47:03.318728Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        }
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/get-payment-invoice-by-id.md -->

---
updatedAt: 2026-04-12T13:57:49.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Fetch Payment Invoice Details

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/{paymentIntentId}": {
      "get": {
        "summary": "Fetch Payment Invoice Details",
        "description": "",
        "operationId": "get-payment-invoice-by-id",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "ID of Payment Intent",
            "schema": {
              "type": "string",
              "default": "82249793-ef36-4478-0776-08daf7ec2bc4"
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
                    "value": "{\n    \"paymentIntent\": {\n        \"invoiceId\": \"INV-202604-071247030279\",\n        \"customer\": {\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"email\": \"test@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 100.00,\n            \"subtotalTax\": 0.00,\n            \"subtotal\": 100.00,\n            \"grandTotal\": 100.00,\n            \"extraCharges\": 0.00,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0.00,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                    \"description\": \"string\",\n                    \"price\": 10.00,\n                    \"priceWithDiscount\": 10.00,\n                    \"priceTax\": 0.00,\n                    \"priceTotal\": 10.00,\n                    \"quantity\": 10,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0.00,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0.00,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 100.00,\n                    \"totalTax\": 0.00,\n                    \"total\": 100.00\n                }\n            ]\n        },\n        \"eInvoiceSentinvoices\": [],\n        \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n        \"number\": \"901996084874\",\n        \"urlSlug\": \"62s-g9t-o8i-9cp\",\n        \"type\": \"EInvoice\",\n        \"amount\": 100.00,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n        \"status\": \"SentToCustomer\",\n        \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n        \"eInvoiceUploadId\": null,\n        \"staticPayinvoiceId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n        \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "invoiceId": {
                          "type": "string",
                          "example": "INV-202604-071247030279"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {
                              "type": "string",
                              "example": "PGW"
                            },
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-23T21:51:29.2698764Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "eeeead6c-db54-4906-34eb-08daf7f29d81"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentLinks": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "82249793-ef36-4478-0776-08daf7ec2bc4"
                        },
                        "number": {
                          "type": "string",
                          "example": "901996084874"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "62s-g9t-o8i-9cp"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "SentToCustomer"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                        },
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-23T20:32:53.765755Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-01-23T21:47:03.318728Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        }
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/find-list-of-payment-invoices.md -->

---
updatedAt: 2026-04-12T13:57:57.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Fetch All or Search Payment Invoices

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice": {
      "get": {
        "summary": "Fetch All or Search Payment invoices",
        "description": "",
        "operationId": "find-list-of-payment-invoices",
        "parameters": [
          {
            "name": "FromDate",
            "in": "query",
            "description": "Start Date",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "ToDate",
            "in": "query",
            "description": "End Date",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "FromAmount",
            "in": "query",
            "description": "Amount range begin, min amount",
            "schema": {
              "type": "number",
              "format": "double"
            }
          },
          {
            "name": "ToAmount",
            "in": "query",
            "description": "Amount range end, max amount",
            "schema": {
              "type": "number",
              "format": "double"
            }
          },
          {
            "name": "Currency",
            "in": "query",
            "description": "Currency in which payment invoice is created",
            "schema": {
              "type": "string",
              "enum": [
                "SAR",
                "EGP",
                "AED",
                "QAR",
                "OMR",
                "BHD",
                "KWD",
                "USD",
                "GBP",
                "EUR"
              ]
            }
          },
          {
            "name": "SortOrder",
            "in": "query",
            "description": "Order of sorting of payment invoices (ASC, DESC)",
            "schema": {
              "type": "string",
              "default": "ASC"
            }
          },
          {
            "name": "SortBy",
            "in": "query",
            "description": "Indicates the field to sort by",
            "schema": {
              "type": "string",
              "enum": [
                "Name"
              ],
              "default": "Name"
            }
          },
          {
            "name": "Skip",
            "in": "query",
            "schema": {
              "type": "integer",
              "format": "int32",
              "default": 0
            }
          },
          {
            "name": "Take",
            "in": "query",
            "schema": {
              "type": "integer",
              "format": "int32",
              "default": 50
            }
          },
          {
            "name": "TotalCountOnly",
            "in": "query",
            "schema": {
              "type": "boolean"
            }
          },
          {
            "name": "EInvoiceUploadId",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "StaticPayinvoiceId",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "Status",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "Number",
            "in": "query",
            "schema": {
              "type": "integer",
              "format": "int32"
            }
          },
          {
            "name": "HasOrders",
            "in": "query",
            "schema": {
              "type": "boolean"
            }
          },
          {
            "name": "FromPaidDate",
            "in": "query",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "ToPaidDate",
            "in": "query",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "CustomerName",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "Reference",
            "in": "query",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "SubscriptionId",
            "in": "query",
            "description": "ID of subscription used for recurring payments",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"paymentIntents\": [\n        {\n            \"invoiceId\": \"INV-202604-071247030279\",\n            \"customer\": {\n                \"customerId\": \"2fdeb991-fc85-4f44-1437-08daf7e8daf6\",\n                \"email\": \"test2@gmail.com\",\n                \"phoneNumber\": \"511111111\",\n                \"phoneCountryCode\": \"+966\",\n                \"name\": \"John\",\n                \"updatedBy\": null,\n                \"updatedDate\": \"2023-01-24T06:44:41.215432Z\",\n                \"addresses\": []\n            },\n            \"eInvoiceDetails\": {\n                \"type\": \"Detailed\",\n                \"collectCustomersBillingShippingAddress\": true,\n                \"preAuthorizeAmount\": true,\n                \"subtotalWithoutTax\": 20.00,\n                \"subtotalTax\": 0.00,\n                \"subtotal\": 20.00,\n                \"grandTotal\": 20.00,\n                \"extraCharges\": 0.00,\n                \"extraChargesType\": \"Amount\",\n                \"chargeDescription\": \"string\",\n                \"merchantReferenceId\": \"string\",\n                \"invoiceDiscount\": 0.00,\n                \"invoiceDiscountType\": \"Amount\",\n                \"language\": \"EN\",\n                \"eInvoiceItems\": [\n                    {\n                        \"eInvoiceItemId\": \"4d20400e-ad21-42b3-6020-08daf7e7b64d\",\n                        \"description\": \"string\",\n                        \"price\": 10.00,\n                        \"priceWithDiscount\": 10.00,\n                        \"priceTax\": 0.00,\n                        \"priceTotal\": 10.00,\n                        \"quantity\": 2,\n                        \"sku\": \"string\",\n                        \"itemDiscount\": 0.00,\n                        \"itemDiscountType\": \"Amount\",\n                        \"tax\": 0.00,\n                        \"taxType\": \"Amount\",\n                        \"totalWithoutTax\": 20.00,\n                        \"totalTax\": 0.00,\n                        \"total\": 20.00\n                    }\n                ]\n            },\n            \"eInvoiceSentinvoices\": [],\n            \"paymentIntentId\": \"26c8f032-6789-466a-7909-08daf7e7b637\",\n            \"number\": \"803262445358\",\n            \"urlSlug\": \"cte-dyr-1o1-bms\",\n            \"type\": \"EInvoice\",\n            \"amount\": 20.00,\n            \"currency\": \"SAR\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n            \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n            \"status\": \"Created\",\n            \"customerId\": \"2fdeb991-fc85-4f44-1437-08daf7e8daf6\",\n            \"eInvoiceUploadId\": null,\n            \"staticPayinvoiceId\": null,\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"orders\": [],\n            \"isPending\": true,\n            \"createdDate\": \"2023-01-24T06:44:41.2846272Z\",\n            \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"updatedDate\": null,\n            \"updatedBy\": null\n        },\n        {\n            \"invoiceId\": \"INV-202604-071247030279\",\n            \"customer\": {\n                \"customerId\": \"85a60e5c-cfe3-4740-7a29-08daf7e7b5df\",\n                \"email\": \"test2@gmail.com\",\n                \"phoneNumber\": \"511111111\",\n                \"phoneCountryCode\": \"+966\",\n                \"name\": \"John\",\n                \"updatedBy\": null,\n                \"updatedDate\": \"2023-01-24T06:37:46.2975566Z\",\n                \"addresses\": []\n            },\n            \"eInvoiceDetails\": {\n                \"type\": \"Detailed\",\n                \"collectCustomersBillingShippingAddress\": true,\n                \"preAuthorizeAmount\": true,\n                \"subtotalWithoutTax\": 20.00,\n                \"subtotalTax\": 0.00,\n                \"subtotal\": 20.00,\n                \"grandTotal\": 20.00,\n                \"extraCharges\": 0.00,\n                \"extraChargesType\": \"Amount\",\n                \"chargeDescription\": \"string\",\n                \"merchantReferenceId\": \"string\",\n                \"invoiceDiscount\": 0.00,\n                \"invoiceDiscountType\": \"Amount\",\n                \"language\": \"EN\",\n                \"eInvoiceItems\": [\n                    {\n                        \"eInvoiceItemId\": \"a0e2f9c2-5f52-4d85-34fa-08daf7f29d81\",\n                        \"description\": \"string\",\n                        \"price\": 10.00,\n                        \"priceWithDiscount\": 10.00,\n                        \"priceTax\": 0.00,\n                        \"priceTotal\": 10.00,\n                        \"quantity\": 2,\n                        \"sku\": \"string\",\n                        \"itemDiscount\": 0.00,\n                        \"itemDiscountType\": \"Amount\",\n                        \"tax\": 0.00,\n                        \"taxType\": \"Amount\",\n                        \"totalWithoutTax\": 20.00,\n                        \"totalTax\": 0.00,\n                        \"total\": 20.00\n                    }\n                ]\n            },\n            \"eInvoiceSentinvoices\": [],\n            \"paymentIntentId\": \"299b0253-b811-4e99-0794-08daf7ec2bc4\",\n            \"number\": \"949182445131\",\n            \"urlSlug\": \"84u-jqk-jl9-qye\",\n            \"type\": \"EInvoice\",\n            \"amount\": 20.00,\n            \"currency\": \"SAR\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n            \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n            \"status\": \"Created\",\n            \"customerId\": \"85a60e5c-cfe3-4740-7a29-08daf7e7b5df\",\n            \"eInvoiceUploadId\": null,\n            \"staticPayinvoiceId\": null,\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"orders\": [],\n            \"isPending\": true,\n            \"createdDate\": \"2023-01-24T06:37:46.3649772Z\",\n            \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"updatedDate\": null,\n            \"updatedBy\": null\n        },\n        {\n            \"invoiceId\": \"INV-202604-071247030279\",\n            \"customer\": {\n                \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n                \"email\": \"test@gmail.com\",\n                \"phoneNumber\": \"511111111\",\n                \"phoneCountryCode\": \"+966\",\n                \"name\": \"John\",\n                \"updatedBy\": \"PGW\",\n                \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n                \"addresses\": []\n            },\n            \"eInvoiceDetails\": {\n                \"type\": \"Detailed\",\n                \"collectCustomersBillingShippingAddress\": true,\n                \"preAuthorizeAmount\": true,\n                \"subtotalWithoutTax\": 100.00,\n                \"subtotalTax\": 0.00,\n                \"subtotal\": 100.00,\n                \"grandTotal\": 100.00,\n                \"extraCharges\": 0.00,\n                \"extraChargesType\": \"Amount\",\n                \"chargeDescription\": \"string\",\n                \"merchantReferenceId\": \"string\",\n                \"invoiceDiscount\": 0.00,\n                \"invoiceDiscountType\": \"Amount\",\n                \"language\": \"EN\",\n                \"eInvoiceItems\": [\n                    {\n                        \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                        \"description\": \"string\",\n                        \"price\": 10.00,\n                        \"priceWithDiscount\": 10.00,\n                        \"priceTax\": 0.00,\n                        \"priceTotal\": 10.00,\n                        \"quantity\": 10,\n                        \"sku\": \"string\",\n                        \"itemDiscount\": 0.00,\n                        \"itemDiscountType\": \"Amount\",\n                        \"tax\": 0.00,\n                        \"taxType\": \"Amount\",\n                        \"totalWithoutTax\": 100.00,\n                        \"totalTax\": 0.00,\n                        \"total\": 100.00\n                    }\n                ]\n            },\n            \"eInvoiceSentinvoices\": [],\n            \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n            \"number\": \"901996084874\",\n            \"urlSlug\": \"62s-g9t-o8i-9cp\",\n            \"type\": \"EInvoice\",\n            \"amount\": 100.00,\n            \"currency\": \"SAR\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n            \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n            \"status\": \"SentToCustomer\",\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"eInvoiceUploadId\": null,\n            \"staticPayinvoiceId\": null,\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"orders\": [],\n            \"isPending\": true,\n            \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n            \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n            \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n        }\n    ],\n    \"totalCount\": 3,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntents": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "invoiceId": {
                            "type": "string",
                            "example": "INV-202604-071247030279"
                          },
                          "customer": {
                            "type": "object",
                            "properties": {
                              "customerId": {
                                "type": "string",
                                "example": "2fdeb991-fc85-4f44-1437-08daf7e8daf6"
                              },
                              "email": {
                                "type": "string",
                                "example": "test2@gmail.com"
                              },
                              "phoneNumber": {
                                "type": "string",
                                "example": "511111111"
                              },
                              "phoneCountryCode": {
                                "type": "string",
                                "example": "+966"
                              },
                              "name": {
                                "type": "string",
                                "example": "John"
                              },
                              "updatedBy": {},
                              "updatedDate": {
                                "type": "string",
                                "example": "2023-01-24T06:44:41.215432Z"
                              },
                              "addresses": {
                                "type": "array"
                              }
                            }
                          },
                          "eInvoiceDetails": {
                            "type": "object",
                            "properties": {
                              "type": {
                                "type": "string",
                                "example": "Detailed"
                              },
                              "collectCustomersBillingShippingAddress": {
                                "type": "boolean",
                                "example": true,
                                "default": true
                              },
                              "preAuthorizeAmount": {
                                "type": "boolean",
                                "example": true,
                                "default": true
                              },
                              "subtotalWithoutTax": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "subtotalTax": {
                                "type": "integer",
                                "example": 0,
                                "default": 0
                              },
                              "subtotal": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "grandTotal": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "extraCharges": {
                                "type": "integer",
                                "example": 0,
                                "default": 0
                              },
                              "extraChargesType": {
                                "type": "string",
                                "example": "Amount"
                              },
                              "chargeDescription": {
                                "type": "string",
                                "example": "string"
                              },
                              "merchantReferenceId": {
                                "type": "string",
                                "example": "string"
                              },
                              "invoiceDiscount": {
                                "type": "integer",
                                "example": 0,
                                "default": 0
                              },
                              "invoiceDiscountType": {
                                "type": "string",
                                "example": "Amount"
                              },
                              "language": {
                                "type": "string",
                                "example": "EN"
                              },
                              "eInvoiceItems": {
                                "type": "array",
                                "items": {
                                  "type": "object",
                                  "properties": {
                                    "eInvoiceItemId": {
                                      "type": "string",
                                      "example": "4d20400e-ad21-42b3-6020-08daf7e7b64d"
                                    },
                                    "description": {
                                      "type": "string",
                                      "example": "string"
                                    },
                                    "price": {
                                      "type": "integer",
                                      "example": 10,
                                      "default": 0
                                    },
                                    "priceWithDiscount": {
                                      "type": "integer",
                                      "example": 10,
                                      "default": 0
                                    },
                                    "priceTax": {
                                      "type": "integer",
                                      "example": 0,
                                      "default": 0
                                    },
                                    "priceTotal": {
                                      "type": "integer",
                                      "example": 10,
                                      "default": 0
                                    },
                                    "quantity": {
                                      "type": "integer",
                                      "example": 2,
                                      "default": 0
                                    },
                                    "sku": {
                                      "type": "string",
                                      "example": "string"
                                    },
                                    "itemDiscount": {
                                      "type": "integer",
                                      "example": 0,
                                      "default": 0
                                    },
                                    "itemDiscountType": {
                                      "type": "string",
                                      "example": "Amount"
                                    },
                                    "tax": {
                                      "type": "integer",
                                      "example": 0,
                                      "default": 0
                                    },
                                    "taxType": {
                                      "type": "string",
                                      "example": "Amount"
                                    },
                                    "totalWithoutTax": {
                                      "type": "integer",
                                      "example": 20,
                                      "default": 0
                                    },
                                    "totalTax": {
                                      "type": "integer",
                                      "example": 0,
                                      "default": 0
                                    },
                                    "total": {
                                      "type": "integer",
                                      "example": 20,
                                      "default": 0
                                    }
                                  }
                                }
                              }
                            }
                          },
                          "eInvoiceSentinvoices": {
                            "type": "array"
                          },
                          "paymentIntentId": {
                            "type": "string",
                            "example": "26c8f032-6789-466a-7909-08daf7e7b637"
                          },
                          "number": {
                            "type": "string",
                            "example": "803262445358"
                          },
                          "urlSlug": {
                            "type": "string",
                            "example": "cte-dyr-1o1-bms"
                          },
                          "type": {
                            "type": "string",
                            "example": "EInvoice"
                          },
                          "amount": {
                            "type": "integer",
                            "example": 20,
                            "default": 0
                          },
                          "currency": {
                            "type": "string",
                            "example": "SAR"
                          },
                          "merchantId": {
                            "type": "string",
                            "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                          },
                          "merchantPublicKey": {
                            "type": "string",
                            "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                          },
                          "expiryDate": {
                            "type": "string",
                            "example": "2023-02-10T08:54:33.617Z"
                          },
                          "activationDate": {
                            "type": "string",
                            "example": "2023-02-10T08:54:33.617Z"
                          },
                          "status": {
                            "type": "string",
                            "example": "Created"
                          },
                          "customerId": {
                            "type": "string",
                            "example": "2fdeb991-fc85-4f44-1437-08daf7e8daf6"
                          },
                          "eInvoiceUploadId": {},
                          "staticPayinvoiceId": {},
                          "subscriptionId": {},
                          "subscriptionOccurrenceId": {},
                          "orders": {
                            "type": "array"
                          },
                          "isPending": {
                            "type": "boolean",
                            "example": true,
                            "default": true
                          },
                          "createdDate": {
                            "type": "string",
                            "example": "2023-01-24T06:44:41.2846272Z"
                          },
                          "createdBy": {
                            "type": "string",
                            "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                          },
                          "updatedDate": {},
                          "updatedBy": {}
                        }
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "example": 3,
                      "default": 0
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/delete-payment-invoice.md -->

---
updatedAt: 2026-04-12T13:58:04.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Delete Payment Invoice

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/{paymentIntentId}": {
      "delete": {
        "summary": "Delete Payment invoice",
        "description": "",
        "operationId": "delete-payment-invoice",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "ID of Payment Intent",
            "schema": {
              "type": "string",
              "default": "82249793-ef36-4478-0776-08daf7ec2bc4"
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
                    "value": "{\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/send-by-email-2.md -->

---
updatedAt: 2026-04-12T13:58:10.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Send Payment Invoice by Email

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/{paymentIntentId}/SendByEmail": {
      "post": {
        "summary": "Send Payment Invoice by Email",
        "description": "",
        "operationId": "send-by-email",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "ID of Payment Intent",
            "schema": {
              "type": "string",
              "default": "82249793-ef36-4478-0776-08daf7ec2bc4"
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
                    "value": "{\n    \"paymentIntent\": {\n        \"invoiceId\": \"INV-202604-071247030279\",\n        \"customer\": {\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"email\": \"test@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 100.00,\n            \"subtotalTax\": 0.00,\n            \"subtotal\": 100.00,\n            \"grandTotal\": 100.00,\n            \"extraCharges\": 0.00,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0.00,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                    \"description\": \"string\",\n                    \"price\": 10.00,\n                    \"priceWithDiscount\": 10.00,\n                    \"priceTax\": 0.00,\n                    \"priceTotal\": 10.00,\n                    \"quantity\": 10,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0.00,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0.00,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 100.00,\n                    \"totalTax\": 0.00,\n                    \"total\": 100.00\n                }\n            ]\n        },\n        \"eInvoiceSentLinks\": [],\n        \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n        \"number\": \"901996084874\",\n        \"urlSlug\": \"62s-g9t-o8i-9cp\",\n        \"type\": \"EInvoice\",\n        \"amount\": 100.00,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n        \"status\": \"SentToCustomer\",\n        \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n        \"eInvoiceUploadId\": null,\n        \"staticPaylinkId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n        \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "invoiceId": {
                          "type": "string",
                          "example": "INV-202604-071247030279"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {
                              "type": "string",
                              "example": "PGW"
                            },
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-23T21:51:29.2698764Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "eeeead6c-db54-4906-34eb-08daf7f29d81"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentLinks": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "82249793-ef36-4478-0776-08daf7ec2bc4"
                        },
                        "number": {
                          "type": "string",
                          "example": "901996084874"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "62s-g9t-o8i-9cp"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "SentToCustomer"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                        },
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-23T20:32:53.765755Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-01-23T21:47:03.318728Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        }
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/send-payment-invoice-by-sms.md -->

---
updatedAt: 2026-04-12T13:58:18.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Send Payment Invoice by SMS

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/payment-intent/api/v1/direct/eInvoice/{paymentIntentId}/sendBySms": {
      "post": {
        "summary": "Send Payment Invoice by SMS",
        "description": "",
        "operationId": "send-payment-invoice-by-sms",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "ID of Payment Intent",
            "schema": {
              "type": "string",
              "default": "82249793-ef36-4478-0776-08daf7ec2bc4"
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
                    "value": "{\n    \"paymentIntent\": {\n        \"invoiceId\": \"INV-202604-071247030279\",\n        \"customer\": {\n            \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n            \"email\": \"test@gmail.com\",\n            \"phoneNumber\": \"511111111\",\n            \"phoneCountryCode\": \"+966\",\n            \"name\": \"John\",\n            \"updatedBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-23T21:51:29.2698764Z\",\n            \"addresses\": []\n        },\n        \"eInvoiceDetails\": {\n            \"type\": \"Detailed\",\n            \"collectCustomersBillingShippingAddress\": true,\n            \"preAuthorizeAmount\": true,\n            \"subtotalWithoutTax\": 100.00,\n            \"subtotalTax\": 0.00,\n            \"subtotal\": 100.00,\n            \"grandTotal\": 100.00,\n            \"extraCharges\": 0.00,\n            \"extraChargesType\": \"Amount\",\n            \"chargeDescription\": \"string\",\n            \"merchantReferenceId\": \"string\",\n            \"invoiceDiscount\": 0.00,\n            \"invoiceDiscountType\": \"Amount\",\n            \"language\": \"EN\",\n            \"eInvoiceItems\": [\n                {\n                    \"eInvoiceItemId\": \"eeeead6c-db54-4906-34eb-08daf7f29d81\",\n                    \"description\": \"string\",\n                    \"price\": 10.00,\n                    \"priceWithDiscount\": 10.00,\n                    \"priceTax\": 0.00,\n                    \"priceTotal\": 10.00,\n                    \"quantity\": 10,\n                    \"sku\": \"string\",\n                    \"itemDiscount\": 0.00,\n                    \"itemDiscountType\": \"Amount\",\n                    \"tax\": 0.00,\n                    \"taxType\": \"Amount\",\n                    \"totalWithoutTax\": 100.00,\n                    \"totalTax\": 0.00,\n                    \"total\": 100.00\n                }\n            ]\n        },\n        \"eInvoiceSentLinks\": [],\n        \"paymentIntentId\": \"82249793-ef36-4478-0776-08daf7ec2bc4\",\n        \"number\": \"901996084874\",\n        \"urlSlug\": \"62s-g9t-o8i-9cp\",\n        \"type\": \"EInvoice\",\n        \"amount\": 100.00,\n        \"currency\": \"SAR\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"expiryDate\": \"2023-02-10T08:54:33.617Z\",\n        \"activationDate\": \"2023-02-10T08:54:33.617Z\",\n        \"status\": \"SentToCustomer\",\n        \"customerId\": \"ed46791d-22da-41f4-7a1c-08daf7e7b5df\",\n        \"eInvoiceUploadId\": null,\n        \"staticPaylinkId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [],\n        \"isPending\": true,\n        \"createdDate\": \"2023-01-23T20:32:53.765755Z\",\n        \"createdBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"updatedDate\": \"2023-01-23T21:47:03.318728Z\",\n        \"updatedBy\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\"\n    },\n    \"termsAndConditions\": null,\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "invoiceId": {
                          "type": "string",
                          "example": "INV-202604-071247030279"
                        },
                        "customer": {
                          "type": "object",
                          "properties": {
                            "customerId": {
                              "type": "string",
                              "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                            },
                            "email": {
                              "type": "string",
                              "example": "test@gmail.com"
                            },
                            "phoneNumber": {
                              "type": "string",
                              "example": "511111111"
                            },
                            "phoneCountryCode": {
                              "type": "string",
                              "example": "+966"
                            },
                            "name": {
                              "type": "string",
                              "example": "John"
                            },
                            "updatedBy": {
                              "type": "string",
                              "example": "PGW"
                            },
                            "updatedDate": {
                              "type": "string",
                              "example": "2023-01-23T21:51:29.2698764Z"
                            },
                            "addresses": {
                              "type": "array"
                            }
                          }
                        },
                        "eInvoiceDetails": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Detailed"
                            },
                            "collectCustomersBillingShippingAddress": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "preAuthorizeAmount": {
                              "type": "boolean",
                              "example": true,
                              "default": true
                            },
                            "subtotalWithoutTax": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "subtotalTax": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "subtotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "grandTotal": {
                              "type": "integer",
                              "example": 100,
                              "default": 0
                            },
                            "extraCharges": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "extraChargesType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "chargeDescription": {
                              "type": "string",
                              "example": "string"
                            },
                            "merchantReferenceId": {
                              "type": "string",
                              "example": "string"
                            },
                            "invoiceDiscount": {
                              "type": "integer",
                              "example": 0,
                              "default": 0
                            },
                            "invoiceDiscountType": {
                              "type": "string",
                              "example": "Amount"
                            },
                            "language": {
                              "type": "string",
                              "example": "EN"
                            },
                            "eInvoiceItems": {
                              "type": "array",
                              "items": {
                                "type": "object",
                                "properties": {
                                  "eInvoiceItemId": {
                                    "type": "string",
                                    "example": "eeeead6c-db54-4906-34eb-08daf7f29d81"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "price": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceWithDiscount": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "priceTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "priceTotal": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "quantity": {
                                    "type": "integer",
                                    "example": 10,
                                    "default": 0
                                  },
                                  "sku": {
                                    "type": "string",
                                    "example": "string"
                                  },
                                  "itemDiscount": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "itemDiscountType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "tax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "taxType": {
                                    "type": "string",
                                    "example": "Amount"
                                  },
                                  "totalWithoutTax": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  },
                                  "totalTax": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "total": {
                                    "type": "integer",
                                    "example": 100,
                                    "default": 0
                                  }
                                }
                              }
                            }
                          }
                        },
                        "eInvoiceSentLinks": {
                          "type": "array"
                        },
                        "paymentIntentId": {
                          "type": "string",
                          "example": "82249793-ef36-4478-0776-08daf7ec2bc4"
                        },
                        "number": {
                          "type": "string",
                          "example": "901996084874"
                        },
                        "urlSlug": {
                          "type": "string",
                          "example": "62s-g9t-o8i-9cp"
                        },
                        "type": {
                          "type": "string",
                          "example": "EInvoice"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "activationDate": {
                          "type": "string",
                          "example": "2023-02-10T08:54:33.617Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "SentToCustomer"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "ed46791d-22da-41f4-7a1c-08daf7e7b5df"
                        },
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array"
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2023-01-23T20:32:53.765755Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-01-23T21:47:03.318728Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        }
                      }
                    },
                    "termsAndConditions": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/apple-pay-v-2.md -->

---
updatedAt: 2025-08-26T08:02:02.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Apple Pay Direct API

The Apple Pay API allows merchants to process payments using Apple Pay. This API accepts a decrypted Apple Pay payment token, validates it, and processes the transaction through the payment gateway.  Use this endpoint after you have:

1. Integrated Apple Pay on your frontend (Web / iOS app).

2. Collected and decrypted the Apple Pay token (server-side or via your PSP).

3. Prepared the payment request with required details.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "direct-apis-v2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.geidea.ae/pgw/api/"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/v2/direct/apple/pay": {
      "post": {
        "summary": "Apple Pay Direct API",
        "description": "The Apple Pay API allows merchants to process payments using Apple Pay.This API accepts a decrypted Apple Pay payment token, validates it, and processes the transaction through the payment gateway.",
        "operationId": "apple-pay-v-2",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "sessionId",
                  "method",
                  "walletData",
                  "source",
                  "initiatedBy"
                ],
                "properties": {
                  "sessionId": {
                    "type": "string",
                    "description": "A session ID, is a unique identifier that a server generates as part of the create session API call and assigns to a merchant transaction for the duration of the session (15 min)."
                  },
                  "method": {
                    "type": "string",
                    "description": "The method paramter identifies if the direct Apple Pay payment request will be using the encrypted or decrypted Apple Pay payment token.",
                    "default": "decrypted",
                    "enum": [
                      "decrypted"
                    ]
                  },
                  "walletData": {
                    "type": "string",
                    "description": "The wallet data parameter will have all required payment token data to process the Apple Pay payment token. The wallet data needs to be encoded in the payment request.",
                    "default": "{\"applicationPrimaryAccountNumber\":\"5167885865744728\",\"applicationExpirationDate\":\"3012\",\"currencyCode\":\"AED\",\"transactionAmount\":1.00,\"cardholderName\":\"/\",\"deviceManufacturerIdentifier\":\"049510030273\",\"paymentDataType\":\"3DSecure\",\"paymentData\":{\"onlinePaymentCryptogram\":\"MNruTdFuowAZBSE6irH3AoABFIA=\",\"eciIndicator\":\"2\"},\"network\":\"MasterCard\",\"displayName\":\"MasterCard2095\",\"type\":\"credit\"}"
                  },
                  "source": {
                    "type": "string",
                    "description": "Source of capturing the transaction. Use \"DirectAPI\" for this call.",
                    "default": "DirectAPI",
                    "enum": [
                      "HPP",
                      "MobileApp",
                      "DirectAPI"
                    ]
                  },
                  "initiatedBy": {
                    "type": "string",
                    "description": "A value indicating whether the request is started from Customer(Internet) or Merchant.",
                    "default": "Internet",
                    "enum": [
                      "Internet",
                      "Merchant"
                    ]
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "SessionId": "a05da74b-859a-4daf-5bec-08dc33dd067b",
                    "Method": "decrypted",
                    "WalletData": "{\"applicationPrimaryAccountNumber\":\"5167885865744728\",\"applicationExpirationDate\":\"3012\",\"currencyCode\":\"AED\",\"transactionAmount\":1.00,\"cardholderName\":\"/\",\"deviceManufacturerIdentifier\":\"049510030273\",\"paymentDataType\":\"3DSecure\",\"paymentData\":{\"onlinePaymentCryptogram\":\"MNruTdFuowAZBSE6irH3AoABFIA=\",\"eciIndicator\":\"2\"},\"network\":\"MasterCard\",\"displayName\":\"MasterCard2095\",\"type\":\"credit\"}",
                    "Source": "Direct",
                    "InitiatedBy": "Internet"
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
                    "value": "{\n    \"order\": {\n        \"orderId\": \"d56026ac-2784-4524-eef7-08dc33b7e268\",\n        \"amount\": 1850.00,\n        \"tipAmount\": 0.00,\n        \"convenienceFeeAmount\": 0.00,\n        \"totalAmount\": 1850.00,\n        \"settleAmount\": 1850.00,\n        \"currency\": \"EGP\",\n        \"settleCurrency\": \"EGP\",\n        \"language\": \"en\",\n        \"detailedStatus\": \"Paid\",\n        \"status\": \"Success\",\n        \"threeDSecureId\": \"5e3cf62a-9ec7-4d26-ca24-08dc33b7e269\",\n        \"merchantId\": \"4907f9f6-af43-434a-340a-08da8933ece3\",\n        \"merchantPublicKey\": \"40225a89-be31-4f2e-a10a-27b2bbc4e3b3\",\n        \"parentOrderId\": null,\n        \"merchantReferenceId\": null,\n        \"mcc\": \"4011\",\n        \"callbackUrl\": \"https://omnytr.free.beeceptor.com\",\n        \"billingAddress\": null,\n        \"shippingAddress\": null,\n        \"returnUrl\": \"https://webhook.site/92c440a0-4b17-4f96-ad72-bb8c91080f05\",\n        \"cardOnFile\": false,\n        \"tokenId\": null,\n        \"initiatedBy\": \"Internet\",\n        \"agreementId\": null,\n        \"agreementType\": null,\n        \"amountVariability\": null,\n        \"paymentOperation\": \"Pay\",\n        \"custom\": null,\n        \"paymentIntent\": null,\n        \"restrictPaymentMethods\": true,\n        \"paymentMethods\": null,\n        \"platform\": null,\n        \"statementDescriptor\": null,\n        \"description\": null,\n        \"setDefaultPaymentMethod\": false,\n        \"recurrence\": null,\n        \"transactions\": [\n            {\n                \"transactionId\": \"5e3cf62a-9ec7-4d26-ca24-08dc33b7e269\",\n                \"type\": \"Authentication\",\n                \"status\": \"Success\",\n                \"amount\": 1850.00,\n                \"currency\": \"EGP\",\n                \"source\": \"MobileApp\",\n                \"authorizationCode\": null,\n                \"rrn\": null,\n                \"stan\": \"0\",\n                \"paymentMethod\": {\n                    \"type\": \"Card\",\n                    \"brand\": \"mastercard\",\n                    \"cardholderName\": \"kanti\",\n                    \"maskedCardNumber\": \"512345******0008\",\n                    \"wallet\": null,\n                    \"expiryDate\": {\n                        \"month\": 1,\n                        \"year\": 39\n                    },\n                    \"sameBank\": false,\n                    \"issuingCountry\": null,\n                    \"fundingType\": null,\n                    \"issuingBank\": null,\n                    \"cardCategory\": null\n                },\n                \"codes\": {\n                    \"acquirerCode\": null,\n                    \"acquirerMessage\": null,\n                    \"responseCode\": \"000\",\n                    \"responseMessage\": \"Success\",\n                    \"detailedResponseCode\": \"000\",\n                    \"detailedResponseMessage\": \"The operation was successful\"\n                },\n                \"authenticationDetails\": {\n                    \"acsEci\": \"02\",\n                    \"authenticationToken\": \"kHyn+7YFi1EUAREAAAAvNUe6Hv8=\",\n                    \"paResStatus\": null,\n                    \"veResEnrolled\": null,\n                    \"xid\": \"6ac70f42-f347-419d-b2b6-ee13b2b9bf7a\",\n                    \"accountAuthenticationValue\": null,\n                    \"proofXml\": null,\n                    \"threeDSecureServerTransactionId\": null,\n                    \"acsTransactionId\": \"dc1d9f8c-41d8-4553-9c86-26d3d19d1ce6\",\n                    \"directoryServerId\": \"A999999999\",\n                    \"dsTransactionId\": \"6ac70f42-f347-419d-b2b6-ee13b2b9bf7a\",\n                    \"methodCompleted\": false,\n                    \"methodSupported\": \"SUPPORTED\",\n                    \"protocolVersion\": \"2.1.0\",\n                    \"requestorId\": \"MAS00001_INT_MPGS_MTTESTGEIDEATESTE\",\n                    \"requestorName\": \"Geidea Technology\",\n                    \"transactionStatus\": \"Y\",\n                    \"statusReasonCode\": null,\n                    \"acsReferenceNumber\": null,\n                    \"dsReferenceNumber\": null\n                },\n                \"postilionDetails\": null,\n                \"terminalDetails\": null,\n                \"meezaDetails\": null,\n                \"bnplDetails\": null,\n                \"bankInstallmentDetails\": null,\n                \"correlationId\": \"01016686-b45a-41c3-8b36-04e2971bfde6\",\n                \"parentTransactionId\": null,\n                \"paymentAttemptId\": \"e8cbc40e-21cd-4c47-8b7f-d4df44c342c7\",\n                \"acquirer\": {\n                    \"additionalResponseData\": null,\n                    \"batch\": null,\n                    \"customData\": null,\n                    \"date\": null,\n                    \"id\": null,\n                    \"merchantId\": \"001222222222\",\n                    \"settlementDate\": null,\n                    \"time\": null,\n                    \"timeZone\": null,\n                    \"transactionId\": null\n                },\n                \"authorizationResponse\": {\n                    \"autoExpiry\": null,\n                    \"avsCode\": null,\n                    \"cardLevelIndicator\": null,\n                    \"cardSecurityCodeError\": null,\n                    \"cardSecurityCodePresenceIndicator\": null,\n                    \"commercialCard\": null,\n                    \"commercialCardIndicator\": null,\n                    \"financialNetworkCode\": null,\n                    \"financialNetworkDate\": null,\n                    \"marketSpecificData\": null,\n                    \"merchantAdviceCode\": null,\n                    \"paySvcData\": null,\n                    \"posData\": null,\n                    \"posEntryMode\": null,\n                    \"posEntryModeChanged\": null,\n                    \"processingCode\": null,\n                    \"responseCode\": null,\n                    \"date\": null,\n                    \"responseMessage\": null,\n                    \"returnAci\": null,\n                    \"time\": null,\n                    \"timeZone\": null,\n                    \"trackQuality\": null,\n                    \"transactionIdentifier\": null,\n                    \"transactionIntegrityClass\": null,\n                    \"validationCode\": null,\n                    \"vpasResponse\": null\n                },\n                \"madaDetails\": null,\n                \"refundType\": null,\n                \"refundStatus\": null,\n                \"isExtensionComplete\": null,\n                \"extensionDate\": \"2024-03-04T13:36:08.5778312\",\n                \"deviceId\": \"f4767e8c-6806-4ac5-e345-08dbfbc233db\",\n                \"createdDate\": \"2024-03-04T13:33:33.9731001\",\n                \"createdBy\": \"PGW\",\n                \"updatedDate\": \"2024-03-04T13:36:08.5784054\",\n                \"updatedBy\": \"PGW\"\n            },\n            {\n                \"transactionId\": \"a6fb46cf-49f5-4b42-1f5b-08dc33b7815d\",\n                \"type\": \"Pay\",\n                \"status\": \"Success\",\n                \"amount\": 1850.00,\n                \"currency\": \"EGP\",\n                \"source\": \"MobileApp\",\n                \"authorizationCode\": \"012721\",\n                \"rrn\": \"406413012721\",\n                \"stan\": \"12721\",\n                \"paymentMethod\": {\n                    \"type\": \"Card\",\n                    \"brand\": \"mastercard\",\n                    \"cardholderName\": \"otst-PUT\",\n                    \"maskedCardNumber\": \"512345******0008\",\n                    \"wallet\": null,\n                    \"expiryDate\": {\n                        \"month\": 1,\n                        \"year\": 39\n                    },\n                    \"sameBank\": false,\n                    \"issuingCountry\": null,\n                    \"fundingType\": null,\n                    \"issuingBank\": null,\n                    \"cardCategory\": null\n                },\n                \"codes\": {\n                    \"acquirerCode\": \"00\",\n                    \"acquirerMessage\": \"Approved\",\n                    \"responseCode\": \"000\",\n                    \"responseMessage\": \"Success\",\n                    \"detailedResponseCode\": \"000\",\n                    \"detailedResponseMessage\": \"The operation was successful\"\n                },\n                \"authenticationDetails\": null,\n                \"postilionDetails\": null,\n                \"terminalDetails\": null,\n                \"meezaDetails\": null,\n                \"bnplDetails\": null,\n                \"bankInstallmentDetails\": null,\n                \"correlationId\": \"d8d90890-d166-4e42-875a-7742976c1600\",\n                \"parentTransactionId\": null,\n                \"paymentAttemptId\": \"e8cbc40e-21cd-4c47-8b7f-d4df44c342c7\",\n                \"acquirer\": {\n                    \"additionalResponseData\": null,\n                    \"batch\": 20240304,\n                    \"customData\": null,\n                    \"date\": \"0304\",\n                    \"id\": \"NBE_S2I\",\n                    \"merchantId\": \"001222222222\",\n                    \"settlementDate\": \"2024-03-04T00:00:00\",\n                    \"time\": null,\n                    \"timeZone\": \"+0200\",\n                    \"transactionId\": \"123456789\"\n                },\n                \"authorizationResponse\": {\n                    \"autoExpiry\": null,\n                    \"avsCode\": null,\n                    \"cardLevelIndicator\": null,\n                    \"cardSecurityCodeError\": \"M\",\n                    \"cardSecurityCodePresenceIndicator\": null,\n                    \"commercialCard\": \"888\",\n                    \"commercialCardIndicator\": \"3\",\n                    \"financialNetworkCode\": \"777\",\n                    \"financialNetworkDate\": null,\n                    \"marketSpecificData\": null,\n                    \"merchantAdviceCode\": null,\n                    \"paySvcData\": null,\n                    \"posData\": \"1025100006600\",\n                    \"posEntryMode\": \"812\",\n                    \"posEntryModeChanged\": null,\n                    \"processingCode\": \"003000\",\n                    \"responseCode\": \"00\",\n                    \"date\": null,\n                    \"responseMessage\": null,\n                    \"returnAci\": null,\n                    \"time\": null,\n                    \"timeZone\": null,\n                    \"trackQuality\": null,\n                    \"transactionIdentifier\": \"123456789\",\n                    \"transactionIntegrityClass\": null,\n                    \"validationCode\": null,\n                    \"vpasResponse\": null\n                },\n                \"madaDetails\": null,\n                \"refundType\": null,\n                \"refundStatus\": null,\n                \"isExtensionComplete\": null,\n                \"extensionDate\": \"2024-03-04T13:36:58.8979722Z\",\n                \"deviceId\": \"f4767e8c-6806-4ac5-e345-08dbfbc233db\",\n                \"createdDate\": \"2024-03-04T13:36:57.0031484\",\n                \"createdBy\": \"PGW\",\n                \"updatedDate\": \"2024-03-04T13:36:58.898706Z\",\n                \"updatedBy\": \"PGW\"\n            }\n        ],\n        \"orderItems\": [],\n        \"isTokenPayment\": false,\n        \"paymentMethod\": {\n            \"type\": \"Card\",\n            \"brand\": \"mastercard\",\n            \"cardholderName\": \"otst-PUT\",\n            \"maskedCardNumber\": \"512345******0008\",\n            \"wallet\": null,\n            \"expiryDate\": {\n                \"month\": 1,\n                \"year\": 39\n            },\n            \"sameBank\": false,\n            \"issuingCountry\": null,\n            \"fundingType\": null,\n            \"issuingBank\": null,\n            \"cardCategory\": null\n        },\n        \"totalAuthorizedAmount\": 1850.00,\n        \"totalCapturedAmount\": 1850.00,\n        \"totalRefundedAmount\": 0,\n        \"orderSource\": \"GeideaGateway\",\n        \"paymentBrands\": [\n            \"mastercard\"\n        ],\n        \"multiCurrency\": {\n            \"authCurrency\": \"EGP\",\n            \"authAmount\": 1850.00,\n            \"settleCurrency\": \"EGP\",\n            \"settleAmount\": 1850.00,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null\n        },\n        \"isTest\": true,\n        \"cashOnDelivery\": false,\n        \"amountToCollect\": null,\n        \"isDownPayment\": false,\n        \"exchangeRate\": null,\n        \"exchangeFeePercentage\": null,\n        \"exchangeFeeAmount\": null,\n        \"deviceId\": \"f4767e8c-6806-4ac5-e345-08dbfbc233db\",\n        \"gatewayDecision\": \"ContinueToPay\",\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"refundType\": null,\n        \"refundStatus\": null,\n        \"bankId\": \"1003\",\n        \"isPayWithToken\": false,\n        \"customerName\": null,\n        \"customerEmail\": null,\n        \"createCustomer\": false,\n        \"customerReferenceId\": null,\n        \"customerId\": null,\n        \"customerPhoneNumber\": null,\n        \"customerPhoneCountryCode\": null,\n        \"customerCustomValue\": null,\n        \"airLine\": null,\n        \"createdDate\": \"2024-03-04T13:33:33.9731001\",\n        \"createdBy\": \"PGW\",\n        \"updatedDate\": \"2024-03-04T13:34:03.1484588\",\n        \"updatedBy\": \"PGW\"\n    },\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"en\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "order": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "string",
                          "example": "d56026ac-2784-4524-eef7-08dc33b7e268"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "tipAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "convenienceFeeAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalAmount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "settleAmount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "EGP"
                        },
                        "settleCurrency": {
                          "type": "string",
                          "example": "EGP"
                        },
                        "language": {
                          "type": "string",
                          "example": "en"
                        },
                        "detailedStatus": {
                          "type": "string",
                          "example": "Paid"
                        },
                        "status": {
                          "type": "string",
                          "example": "Success"
                        },
                        "threeDSecureId": {
                          "type": "string",
                          "example": "5e3cf62a-9ec7-4d26-ca24-08dc33b7e269"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "4907f9f6-af43-434a-340a-08da8933ece3"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "40225a89-be31-4f2e-a10a-27b2bbc4e3b3"
                        },
                        "parentOrderId": {},
                        "merchantReferenceId": {},
                        "mcc": {
                          "type": "string",
                          "example": "4011"
                        },
                        "callbackUrl": {
                          "type": "string",
                          "example": "https://omnytr.free.beeceptor.com"
                        },
                        "billingAddress": {},
                        "shippingAddress": {},
                        "returnUrl": {
                          "type": "string",
                          "example": "https://webhook.site/92c440a0-4b17-4f96-ad72-bb8c91080f05"
                        },
                        "cardOnFile": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "tokenId": {},
                        "initiatedBy": {
                          "type": "string",
                          "example": "Internet"
                        },
                        "agreementId": {},
                        "agreementType": {},
                        "amountVariability": {},
                        "paymentOperation": {
                          "type": "string",
                          "example": "Pay"
                        },
                        "custom": {},
                        "paymentIntent": {},
                        "restrictPaymentMethods": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "paymentMethods": {},
                        "platform": {},
                        "statementDescriptor": {},
                        "description": {},
                        "setDefaultPaymentMethod": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "recurrence": {},
                        "transactions": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "transactionId": {
                                "type": "string",
                                "example": "5e3cf62a-9ec7-4d26-ca24-08dc33b7e269"
                              },
                              "type": {
                                "type": "string",
                                "example": "Authentication"
                              },
                              "status": {
                                "type": "string",
                                "example": "Success"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 1850,
                                "default": 0
                              },
                              "currency": {
                                "type": "string",
                                "example": "EGP"
                              },
                              "source": {
                                "type": "string",
                                "example": "MobileApp"
                              },
                              "authorizationCode": {},
                              "rrn": {},
                              "stan": {
                                "type": "string",
                                "example": "0"
                              },
                              "paymentMethod": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string",
                                    "example": "Card"
                                  },
                                  "brand": {
                                    "type": "string",
                                    "example": "mastercard"
                                  },
                                  "cardholderName": {
                                    "type": "string",
                                    "example": "kanti"
                                  },
                                  "maskedCardNumber": {
                                    "type": "string",
                                    "example": "512345******0008"
                                  },
                                  "wallet": {},
                                  "expiryDate": {
                                    "type": "object",
                                    "properties": {
                                      "month": {
                                        "type": "integer",
                                        "example": 1,
                                        "default": 0
                                      },
                                      "year": {
                                        "type": "integer",
                                        "example": 39,
                                        "default": 0
                                      }
                                    }
                                  },
                                  "sameBank": {
                                    "type": "boolean",
                                    "example": false,
                                    "default": true
                                  },
                                  "issuingCountry": {},
                                  "fundingType": {},
                                  "issuingBank": {},
                                  "cardCategory": {}
                                }
                              },
                              "codes": {
                                "type": "object",
                                "properties": {
                                  "acquirerCode": {},
                                  "acquirerMessage": {},
                                  "responseCode": {
                                    "type": "string",
                                    "example": "000"
                                  },
                                  "responseMessage": {
                                    "type": "string",
                                    "example": "Success"
                                  },
                                  "detailedResponseCode": {
                                    "type": "string",
                                    "example": "000"
                                  },
                                  "detailedResponseMessage": {
                                    "type": "string",
                                    "example": "The operation was successful"
                                  }
                                }
                              },
                              "authenticationDetails": {
                                "type": "object",
                                "properties": {
                                  "acsEci": {
                                    "type": "string",
                                    "example": "02"
                                  },
                                  "authenticationToken": {
                                    "type": "string",
                                    "example": "kHyn+7YFi1EUAREAAAAvNUe6Hv8="
                                  },
                                  "paResStatus": {},
                                  "veResEnrolled": {},
                                  "xid": {
                                    "type": "string",
                                    "example": "6ac70f42-f347-419d-b2b6-ee13b2b9bf7a"
                                  },
                                  "accountAuthenticationValue": {},
                                  "proofXml": {},
                                  "threeDSecureServerTransactionId": {},
                                  "acsTransactionId": {
                                    "type": "string",
                                    "example": "dc1d9f8c-41d8-4553-9c86-26d3d19d1ce6"
                                  },
                                  "directoryServerId": {
                                    "type": "string",
                                    "example": "A999999999"
                                  },
                                  "dsTransactionId": {
                                    "type": "string",
                                    "example": "6ac70f42-f347-419d-b2b6-ee13b2b9bf7a"
                                  },
                                  "methodCompleted": {
                                    "type": "boolean",
                                    "example": false,
                                    "default": true
                                  },
                                  "methodSupported": {
                                    "type": "string",
                                    "example": "SUPPORTED"
                                  },
                                  "protocolVersion": {
                                    "type": "string",
                                    "example": "2.1.0"
                                  },
                                  "requestorId": {
                                    "type": "string",
                                    "example": "MAS00001_INT_MPGS_MTTESTGEIDEATESTE"
                                  },
                                  "requestorName": {
                                    "type": "string",
                                    "example": "Geidea Technology"
                                  },
                                  "transactionStatus": {
                                    "type": "string",
                                    "example": "Y"
                                  },
                                  "statusReasonCode": {},
                                  "acsReferenceNumber": {},
                                  "dsReferenceNumber": {}
                                }
                              },
                              "postilionDetails": {},
                              "terminalDetails": {},
                              "meezaDetails": {},
                              "bnplDetails": {},
                              "bankInstallmentDetails": {},
                              "correlationId": {
                                "type": "string",
                                "example": "01016686-b45a-41c3-8b36-04e2971bfde6"
                              },
                              "parentTransactionId": {},
                              "paymentAttemptId": {
                                "type": "string",
                                "example": "e8cbc40e-21cd-4c47-8b7f-d4df44c342c7"
                              },
                              "acquirer": {
                                "type": "object",
                                "properties": {
                                  "additionalResponseData": {},
                                  "batch": {},
                                  "customData": {},
                                  "date": {},
                                  "id": {},
                                  "merchantId": {
                                    "type": "string",
                                    "example": "001222222222"
                                  },
                                  "settlementDate": {},
                                  "time": {},
                                  "timeZone": {},
                                  "transactionId": {}
                                }
                              },
                              "authorizationResponse": {
                                "type": "object",
                                "properties": {
                                  "autoExpiry": {},
                                  "avsCode": {},
                                  "cardLevelIndicator": {},
                                  "cardSecurityCodeError": {},
                                  "cardSecurityCodePresenceIndicator": {},
                                  "commercialCard": {},
                                  "commercialCardIndicator": {},
                                  "financialNetworkCode": {},
                                  "financialNetworkDate": {},
                                  "marketSpecificData": {},
                                  "merchantAdviceCode": {},
                                  "paySvcData": {},
                                  "posData": {},
                                  "posEntryMode": {},
                                  "posEntryModeChanged": {},
                                  "processingCode": {},
                                  "responseCode": {},
                                  "date": {},
                                  "responseMessage": {},
                                  "returnAci": {},
                                  "time": {},
                                  "timeZone": {},
                                  "trackQuality": {},
                                  "transactionIdentifier": {},
                                  "transactionIntegrityClass": {},
                                  "validationCode": {},
                                  "vpasResponse": {}
                                }
                              },
                              "madaDetails": {},
                              "refundType": {},
                              "refundStatus": {},
                              "isExtensionComplete": {},
                              "extensionDate": {
                                "type": "string",
                                "example": "2024-03-04T13:36:08.5778312"
                              },
                              "deviceId": {
                                "type": "string",
                                "example": "f4767e8c-6806-4ac5-e345-08dbfbc233db"
                              },
                              "createdDate": {
                                "type": "string",
                                "example": "2024-03-04T13:33:33.9731001"
                              },
                              "createdBy": {
                                "type": "string",
                                "example": "PGW"
                              },
                              "updatedDate": {
                                "type": "string",
                                "example": "2024-03-04T13:36:08.5784054"
                              },
                              "updatedBy": {
                                "type": "string",
                                "example": "PGW"
                              }
                            }
                          }
                        },
                        "orderItems": {
                          "type": "array"
                        },
                        "isTokenPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "paymentMethod": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Card"
                            },
                            "brand": {
                              "type": "string",
                              "example": "mastercard"
                            },
                            "cardholderName": {
                              "type": "string",
                              "example": "otst-PUT"
                            },
                            "maskedCardNumber": {
                              "type": "string",
                              "example": "512345******0008"
                            },
                            "wallet": {},
                            "expiryDate": {
                              "type": "object",
                              "properties": {
                                "month": {
                                  "type": "integer",
                                  "example": 1,
                                  "default": 0
                                },
                                "year": {
                                  "type": "integer",
                                  "example": 39,
                                  "default": 0
                                }
                              }
                            },
                            "sameBank": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "issuingCountry": {},
                            "fundingType": {},
                            "issuingBank": {},
                            "cardCategory": {}
                          }
                        },
                        "totalAuthorizedAmount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "totalCapturedAmount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "totalRefundedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "orderSource": {
                          "type": "string",
                          "example": "GeideaGateway"
                        },
                        "paymentBrands": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "mastercard"
                          }
                        },
                        "multiCurrency": {
                          "type": "object",
                          "properties": {
                            "authCurrency": {
                              "type": "string",
                              "example": "EGP"
                            },
                            "authAmount": {
                              "type": "integer",
                              "example": 1850,
                              "default": 0
                            },
                            "settleCurrency": {
                              "type": "string",
                              "example": "EGP"
                            },
                            "settleAmount": {
                              "type": "integer",
                              "example": 1850,
                              "default": 0
                            },
                            "exchangeRate": {},
                            "exchangeFeePercentage": {},
                            "exchangeFeeAmount": {}
                          }
                        },
                        "isTest": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "cashOnDelivery": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amountToCollect": {},
                        "isDownPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "exchangeRate": {},
                        "exchangeFeePercentage": {},
                        "exchangeFeeAmount": {},
                        "deviceId": {
                          "type": "string",
                          "example": "f4767e8c-6806-4ac5-e345-08dbfbc233db"
                        },
                        "gatewayDecision": {
                          "type": "string",
                          "example": "ContinueToPay"
                        },
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "refundType": {},
                        "refundStatus": {},
                        "bankId": {
                          "type": "string",
                          "example": "1003"
                        },
                        "isPayWithToken": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "customerName": {},
                        "customerEmail": {},
                        "createCustomer": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "customerReferenceId": {},
                        "customerId": {},
                        "customerPhoneNumber": {},
                        "customerPhoneCountryCode": {},
                        "customerCustomValue": {},
                        "airLine": {},
                        "createdDate": {
                          "type": "string",
                          "example": "2024-03-04T13:33:33.9731001"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "PGW"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2024-03-04T13:34:03.1484588"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "PGW"
                        }
                      }
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "en"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"orderId\": null,\n    \"responseMessage\": \"Payment intent processing failed\",\n    \"detailedResponseMessage\": \"Invalid paymentIntentID for this account\",\n    \"language\": \"EN\",\n    \"responseCode\": \"210\",\n    \"detailedResponseCode\": \"001\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Payment intent processing failed"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "Invalid paymentIntentID for this account"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "210"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "001"
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false,
        "x-readme": {
          "samples-languages": [
            "json"
          ]
        },
        "security": [
          {
            "sec0": []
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
<!-- https://docs.geidea.net/reference/initiate-authentication-v2.md -->

---
updatedAt: 2025-08-26T05:51:02.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Initiate Authentication

<HTMLBlock>{`
<a href="https://docs.geidea.net/docs/initiate-authentication-v-2">Go Back</a>
`}</HTMLBlock>

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "direct-apis-v2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.geidea.ae/pgw/api/"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/v6/direct/authenticate/initiate": {
      "post": {
        "summary": "Initiate Authentication",
        "description": "",
        "operationId": "initiate-authentication-v2",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "sessionId",
                  "cardNumber",
                  "ReturnUrl"
                ],
                "properties": {
                  "sessionId": {
                    "type": "string",
                    "description": "A session ID, is a unique identifier that a server generates as part of the create session API call and assigns to a merchant transaction for the duration of the session (15 min)."
                  },
                  "cardNumber": {
                    "type": "string",
                    "description": "Valid card number, as a string without any separators. Length of 16 for Visa, MasterCard, Mada cards. Length of 15 for American Express cards.",
                    "default": "5123450000000008"
                  },
                  "ReturnUrl": {
                    "type": "string",
                    "description": "The URL where the client will be automatically redirected to once the Authentication process has been successful. Must be dynamic, based on the order being created. Must be a URL with a HTTPS protocol.",
                    "default": "https://samplereturnurl.com"
                  },
                  "merchantName": {
                    "type": "string",
                    "description": "Name of the merchant initiating the transaction"
                  },
                  "callbackUrl": {
                    "type": "string",
                    "description": "The URL where the response containing order details will be returned. Must be a valid URL and must have an HTTPS protocol.",
                    "default": "https://samplecallbackurl.com"
                  },
                  "isSetPaymentMethodEnabled": {
                    "type": "boolean",
                    "description": "If this is set to true, then the customer is allowed to use the payment gateway"
                  },
                  "isCreateCustomerEnabled": {
                    "type": "boolean",
                    "description": "If this is set to true, then the customer account will be created and can be used for later transactions."
                  },
                  "paymentOperation": {
                    "type": "string",
                    "description": "Type of payment operation that is carried out with this transaction",
                    "default": "Pay",
                    "enum": [
                      "Pay",
                      "PreAuthorize",
                      "AuthorizeCapture"
                    ]
                  },
                  "cardOnFile": {
                    "type": "boolean",
                    "description": "This field only applies if you collect details of card from your payers, store them, and either you or your payers use the stored value for subsequent payments."
                  },
                  "restrictPaymentMethods": {
                    "type": "boolean",
                    "description": "Flag indicating whether certain type of payment methods are restricted for this transaction"
                  },
                  "source": {
                    "type": "string",
                    "description": "Source of capturing the transaction. Use \"DirectAPI\" for this call.",
                    "default": "DirectAPI",
                    "enum": [
                      "HPP. MobileApp",
                      "DirectAPI"
                    ]
                  },
                  "deviceIdentification": {
                    "type": "object",
                    "properties": {
                      "providerDeviceId": {
                        "type": "string",
                        "description": "Unique identifier of the customer device used for the payment.",
                        "default": "6fd571631df9d1e58269af54eeb4c1f0"
                      },
                      "language": {
                        "type": "string",
                        "description": "The language settings of the device or browser. ISO 639-1 code must be used",
                        "default": "en",
                        "enum": [
                          "en",
                          "ar"
                        ]
                      },
                      "userAgent": {
                        "type": "string",
                        "description": "The User-Agent is a characteristic string that lets servers and network peers identify the application, operating system, vendor, and/or version of the requesting user agent.",
                        "default": "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36"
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
                    "value": "{\n    \"orderId\": \"66001ccd-f8eb-446e-d634-08dd5bd373b9\",\n    \"threeDSecureId\": \"428e2d83-b7af-43bd-176f-08dd5bd37492\",\n    \"redirectHtml\": \"<div id=\\\"initiate3dsSimpleRedirect\\\" xmlns=\\\"http://www.w3.org/1999/html\\\"><iframe id=\\\"methodFrame\\\" name=\\\"methodFrame\\\" height=\\\"100\\\" width=\\\"200\\\"> </iframe><form id=\\\"initiate3dsSimpleRedirectForm\\\" method=\\\"POST\\\" action=\\\"https://centinelapistag.cardinalcommerce.com/V1/Cruise/Collect\\\"target=\\\"methodFrame\\\"> <input type=\\\"hidden\\\" name=\\\"JWT\\\" value=\\\"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIyYTRiNTUwYi1mZTU2LTQ2MzUtYTk1Yy1lMzAzMTJkZjEwNDUiLCJpYXQiOjE3NDUzMDk1MjEsImlzcyI6IjVkZDgzYmYwMGU0MjNkMTQ5OGRjYmFjYSIsImV4cCI6MTc0NTMxMzEyMSwiT3JnVW5pdElkIjoiNjdlZmQ2MGZhMTQzZGU2NTc3MTFjMzIwIiwiUmVmZXJlbmNlSWQiOiJhNzI3ZWNkYS04Y2M2LTRiYmEtODlkMC1hZjFmNTI5NWM1MWIifQ.QfLEWPyuzpyhK-vFn40wisguHQtwEFso0T1lhGIDTTo\\\"/></form> <script id=\\\"initiate-authentication-script\\\"> var e = document.getElementById(\\\"initiate3dsSimpleRedirectForm\\\");if (e) { e.submit(); if (e.parentNode !== null) { e.parentNode.removeChild(e); } } </script> </div>\",\n    \"gatewayDecision\": \"ContinueToPayer\",\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"en\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {
                      "type": "string",
                      "example": "66001ccd-f8eb-446e-d634-08dd5bd373b9"
                    },
                    "threeDSecureId": {
                      "type": "string",
                      "example": "428e2d83-b7af-43bd-176f-08dd5bd37492"
                    },
                    "redirectHtml": {
                      "type": "string",
                      "example": "<div id=\"initiate3dsSimpleRedirect\" xmlns=\"http://www.w3.org/1999/html\"><iframe id=\"methodFrame\" name=\"methodFrame\" height=\"100\" width=\"200\"> </iframe><form id=\"initiate3dsSimpleRedirectForm\" method=\"POST\" action=\"https://centinelapistag.cardinalcommerce.com/V1/Cruise/Collect\"target=\"methodFrame\"> <input type=\"hidden\" name=\"JWT\" value=\"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIyYTRiNTUwYi1mZTU2LTQ2MzUtYTk1Yy1lMzAzMTJkZjEwNDUiLCJpYXQiOjE3NDUzMDk1MjEsImlzcyI6IjVkZDgzYmYwMGU0MjNkMTQ5OGRjYmFjYSIsImV4cCI6MTc0NTMxMzEyMSwiT3JnVW5pdElkIjoiNjdlZmQ2MGZhMTQzZGU2NTc3MTFjMzIwIiwiUmVmZXJlbmNlSWQiOiJhNzI3ZWNkYS04Y2M2LTRiYmEtODlkMC1hZjFmNTI5NWM1MWIifQ.QfLEWPyuzpyhK-vFn40wisguHQtwEFso0T1lhGIDTTo\"/></form> <script id=\"initiate-authentication-script\"> var e = document.getElementById(\"initiate3dsSimpleRedirectForm\");if (e) { e.submit(); if (e.parentNode !== null) { e.parentNode.removeChild(e); } } </script> </div>"
                    },
                    "gatewayDecision": {
                      "type": "string",
                      "example": "ContinueToPayer"
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "en"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"responseMessage\": \"HPP Integration error\",\n    \"detailedResponseMessage\": \"Invalid amount\",\n    \"language\": \"EN\",\n    \"responseCode\": \"110\",\n    \"detailedResponseCode\": \"003\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "responseMessage": {
                      "type": "string",
                      "example": "HPP Integration error"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "Invalid amount"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "110"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "003"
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
<!-- https://docs.geidea.net/reference/authenticate-payer-v-2.md -->

---
updatedAt: 2025-08-26T05:51:02.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Authenticate Payer

<HTMLBlock>{`
<a href="https://docs.geidea.net/docs/authenticate-payer-v2">Go Back</a>
`}</HTMLBlock>

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "direct-apis-v2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.geidea.ae/pgw/api/"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/v6/direct/authenticate/payer": {
      "post": {
        "summary": "Authenticate Payer",
        "description": "",
        "operationId": "authenticate-payer-v-2",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "sessionId",
                  "orderId",
                  "paymentMethod",
                  "deviceIdentification"
                ],
                "properties": {
                  "sessionId": {
                    "type": "string",
                    "description": "A session ID, is a unique identifier that a server generates as part of the create session API call and assigns to a merchant transaction for the duration of the session (15 min)."
                  },
                  "orderId": {
                    "type": "string",
                    "description": "This is a unique identifier for this order to discern it from others order you created. If orderId is not sent with the request, an orderId is created by the server and returned in the response. The orderid can be used to refer to this order in subsequent transactions and in retrieving meta data about the order. The orderId must always be unique for every order created under your merchant profile. This must be a valid GUID."
                  },
                  "source": {
                    "type": "string",
                    "description": "Source of capturing the transaction. Use \"DirectAPI\" for this call.",
                    "default": "DirectAPI",
                    "enum": [
                      "HPP",
                      "MobileApp",
                      "DirectAPI"
                    ]
                  },
                  "paymentMethod": {
                    "type": "object",
                    "description": "Details of the card used for the purchase.",
                    "required": [
                      "cardholderName",
                      "cardNumber",
                      "cvv"
                    ],
                    "properties": {
                      "cardholderName": {
                        "type": "string",
                        "description": "Name on card",
                        "default": "Ahmed"
                      },
                      "cardNumber": {
                        "type": "string",
                        "description": "Valid card number, as a string without any separators.",
                        "default": "5123450000000008"
                      },
                      "cvv": {
                        "type": "string",
                        "description": "Card Verification Value. This code is usually composed of a three-digit number provided available at the back of the card or 4 digit number above the card number on the right side on the front of the card",
                        "default": "100"
                      },
                      "expiryDate": {
                        "type": "object",
                        "description": "Expiry month and year of the card",
                        "required": [
                          "month",
                          "year"
                        ],
                        "properties": {
                          "month": {
                            "type": "string",
                            "description": "2 digit number for the month",
                            "default": "01"
                          },
                          "year": {
                            "type": "string",
                            "description": "2-digit year code",
                            "default": "39"
                          }
                        }
                      }
                    }
                  },
                  "deviceIdentification": {
                    "type": "object",
                    "description": "Unique device identifier",
                    "properties": {
                      "providerDeviceId": {
                        "type": "string",
                        "description": "Unique identifier of the customer device used for the payment.",
                        "default": "6fd571631df9d1e58269af54eeb4c1f0"
                      },
                      "language": {
                        "type": "string",
                        "description": "The language settings of the device or browser. ISO 639-1 code must be used",
                        "default": "en",
                        "enum": [
                          "en",
                          "ar"
                        ]
                      },
                      "userAgent": {
                        "type": "string",
                        "description": "The User-Agent is a characteristic string that lets servers and network peers identify the application, operating system, vendor, and/or version of the requesting user agent.",
                        "default": "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36"
                      }
                    }
                  },
                  "timeZone": {
                    "type": "string",
                    "description": "Time in minutes from UTC timezone."
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "sessionId": "a05da74b-859a-4daf-5bec-08dc33dd067b",
                    "orderId": "d56026ac-2784-4524-eef7-08dc33b7e268",
                    "paymentMethod": {
                      "cardholderName": "kanti",
                      "cardNumber": "5123450000000008",
                      "cvv": "100",
                      "expiryDate": {
                        "month": 1,
                        "year": 39
                      }
                    },
                    "deviceIdentification": {
                      "providerDeviceId": "bc8e1fc68c1c6188f95947cec64ce1b0",
                      "language": "en",
                      "userAgent": "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/79.0.3945.79 Safari/537.36"
                    },
                    "timeZone": -480,
                    "source": "MobileApp"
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
                    "value": "{\n    \"orderId\": \"d56026ac-2784-4524-eef7-08dc33b7e268\",\n    \"threeDSecureId\": \"5e3cf62a-9ec7-4d26-ca24-08dc33b7e269\",\n    \"htmlBodyContent\": \"<div id=\\\"threedsChallengeRedirect\\\" xmlns=\\\"http://www.w3.org/1999/html\\\" style=\\\" height: 100vh\\\"> <form id =\\\"threedsChallengeRedirectForm\\\" method=\\\"POST\\\" action=\\\"https://mtf.gateway.mastercard.com/acs/mastercard/v2/prompt\\\" target=\\\"challengeFrame\\\"> <input type=\\\"hidden\\\" name=\\\"creq\\\" value=\\\"eyJ0aHJlZURTU2VydmVyVHJhbnNJRCI6IjlmMDZmZjc5LTVlYjUtNDdlMS05ZjZkLWU0MzQyYWUyYjFkYyJ9\\\" /> </form> <iframe id=\\\"challengeFrame\\\" name=\\\"challengeFrame\\\" width=\\\"100%\\\" height=\\\"100%\\\" ></iframe> <script id=\\\"authenticate-payer-script\\\"> var e=document.getElementById(\\\"threedsChallengeRedirectForm\\\"); if (e) { e.submit(); if (e.parentNode !== null) { e.parentNode.removeChild(e); } } </script> </div>\",\n    \"gatewayDecision\": \"ContinueToPay\",\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"en\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {
                      "type": "string",
                      "example": "d56026ac-2784-4524-eef7-08dc33b7e268"
                    },
                    "threeDSecureId": {
                      "type": "string",
                      "example": "5e3cf62a-9ec7-4d26-ca24-08dc33b7e269"
                    },
                    "htmlBodyContent": {
                      "type": "string",
                      "example": "<div id=\"threedsChallengeRedirect\" xmlns=\"http://www.w3.org/1999/html\" style=\" height: 100vh\"> <form id =\"threedsChallengeRedirectForm\" method=\"POST\" action=\"https://mtf.gateway.mastercard.com/acs/mastercard/v2/prompt\" target=\"challengeFrame\"> <input type=\"hidden\" name=\"creq\" value=\"eyJ0aHJlZURTU2VydmVyVHJhbnNJRCI6IjlmMDZmZjc5LTVlYjUtNDdlMS05ZjZkLWU0MzQyYWUyYjFkYyJ9\" /> </form> <iframe id=\"challengeFrame\" name=\"challengeFrame\" width=\"100%\" height=\"100%\" ></iframe> <script id=\"authenticate-payer-script\"> var e=document.getElementById(\"threedsChallengeRedirectForm\"); if (e) { e.submit(); if (e.parentNode !== null) { e.parentNode.removeChild(e); } } </script> </div>"
                    },
                    "gatewayDecision": {
                      "type": "string",
                      "example": "ContinueToPay"
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "en"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"orderId\": \"d56026ac-2784-4524-eef7-08dc33b7f268\",\n    \"responseMessage\": \"General error\",\n    \"detailedResponseMessage\": \"Order not found\",\n    \"language\": \"en\",\n    \"responseCode\": \"100\",\n    \"detailedResponseCode\": \"011\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {
                      "type": "string",
                      "example": "d56026ac-2784-4524-eef7-08dc33b7f268"
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "General error"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "Order not found"
                    },
                    "language": {
                      "type": "string",
                      "example": "en"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "100"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "011"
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
<!-- https://docs.geidea.net/reference/pay-v-2.md -->

---
updatedAt: 2025-08-26T05:55:04.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Pay

The Apple Pay API allows merchants to process payments using Apple Pay.This API accepts a decrypted Apple Pay payment token, validates it, and processes the transaction through the payment gateway.

<HTMLBlock>{`
<a href="https://docs.geidea.net/docs/pay-v2">Go Back</a>
`}</HTMLBlock>

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "direct-apis-v2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.geidea.ae/pgw/api/"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/v2/direct/pay": {
      "post": {
        "summary": "Pay",
        "description": "",
        "operationId": "pay-v-2",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "sessionId",
                  "orderId",
                  "threeDSecureId",
                  "paymentMethod"
                ],
                "properties": {
                  "sessionId": {
                    "type": "string",
                    "description": "A session ID, is a unique identifier that a server generates as part of the create session API call and assigns to a merchant transaction for the duration of the session (15 min)."
                  },
                  "orderId": {
                    "type": "string",
                    "description": "This is a unique identifier for this order to discern it from others order you created. If orderId is not sent with the request, an orderId is created by the server and returned in the response. The orderid can be used to refer to this order in subsequent transactions and in retrieving meta data about the order. The orderId must always be unique for every order created under your merchant profile. This must be a valid GUID."
                  },
                  "threeDSecureId": {
                    "type": "string",
                    "description": "3D Secure ID of the order created through the Authenticate Payer operation."
                  },
                  "paymentMethod": {
                    "type": "object",
                    "description": "Details of the card used for the purchase.",
                    "required": [
                      "cardholderName",
                      "cardNumber",
                      "cvv"
                    ],
                    "properties": {
                      "cardholderName": {
                        "type": "string",
                        "description": "Name on card",
                        "default": "Ahmed"
                      },
                      "cardNumber": {
                        "type": "string",
                        "description": "Valid card number, as a string without any separators.",
                        "default": "5123450000000008"
                      },
                      "cvv": {
                        "type": "string",
                        "description": "Card Verification Value. This code is usually composed of a three-digit number provided available at the back of the card or 4 digit number above the card number on the right side on the front of the card",
                        "default": "100"
                      },
                      "expiryDate": {
                        "type": "object",
                        "description": "Expiry month and year of the card",
                        "required": [
                          "month",
                          "year"
                        ],
                        "properties": {
                          "month": {
                            "type": "string",
                            "description": "2 digit number for the month",
                            "default": "01"
                          },
                          "year": {
                            "type": "string",
                            "description": "2-digit year code",
                            "default": "39"
                          }
                        }
                      }
                    }
                  },
                  "source": {
                    "type": "string",
                    "description": "Source of capturing the transaction. Use \"DirectAPI\" for this call.",
                    "default": "DirectAPI",
                    "enum": [
                      "HPP",
                      "MobileApp",
                      "DirectAPI"
                    ]
                  },
                  "paymentOperation": {
                    "type": "string",
                    "description": "Type of payment operation that is carried out with this transaction",
                    "default": "Pay",
                    "enum": [
                      "PreAuthorize",
                      "AuthorizeCapture",
                      "Pay"
                    ]
                  },
                  "customerPhoneNumber": {
                    "type": "string",
                    "description": "Customer's phone number eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed."
                  },
                  "customerPhoneCountryCode": {
                    "type": "string",
                    "description": "Country code of customer's phone number eg: \"+971\". If phoneNumber is passed, phoneCountryCode must be passed"
                  },
                  "ReturnUrl": {
                    "type": "string",
                    "description": "The URL where the client will be automatically redirected to once the Authentication process has been successful. Must be dynamic, based on the order being created. Must be a URL with a HTTPS protocol.",
                    "default": "https://somereturnurl.com"
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "sessionId": "a05da74b-859a-4daf-5bec-08dc33dd067b",
                    "orderId": "d56026ac-2784-4524-eef7-08dc33b7e268",
                    "threeDSecureId": "5e3cf62a-9ec7-4d26-ca24-08dc33b7e269",
                    "paymentOperation": "Pay",
                    "customerPhoneNumber": null,
                    "customerPhoneCountryCode": null,
                    "paymentMethod": {
                      "cardholderName": "otst-PUT",
                      "cardNumber": "5123450000000008",
                      "cvv": "100",
                      "expiryDate": {
                        "month": 1,
                        "year": 39
                      }
                    },
                    "ReturnUrl": "https://omnytr.free.beeceptor.com",
                    "source": "MobileApp"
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
                    "value": "{\n    \"order\": {\n        \"orderId\": \"d56026ac-2784-4524-eef7-08dc33b7e268\",\n        \"amount\": 1850.00,\n        \"tipAmount\": 0.00,\n        \"convenienceFeeAmount\": 0.00,\n        \"totalAmount\": 1850.00,\n        \"settleAmount\": 1850.00,\n        \"currency\": \"EGP\",\n        \"settleCurrency\": \"EGP\",\n        \"language\": \"en\",\n        \"detailedStatus\": \"Paid\",\n        \"status\": \"Success\",\n        \"threeDSecureId\": \"5e3cf62a-9ec7-4d26-ca24-08dc33b7e269\",\n        \"merchantId\": \"4907f9f6-af43-434a-340a-08da8933ece3\",\n        \"merchantPublicKey\": \"40225a89-be31-4f2e-a10a-27b2bbc4e3b3\",\n        \"parentOrderId\": null,\n        \"merchantReferenceId\": null,\n        \"mcc\": \"4011\",\n        \"callbackUrl\": \"https://omnytr.free.beeceptor.com\",\n        \"billingAddress\": null,\n        \"shippingAddress\": null,\n        \"returnUrl\": \"https://webhook.site/92c440a0-4b17-4f96-ad72-bb8c91080f05\",\n        \"cardOnFile\": false,\n        \"tokenId\": null,\n        \"initiatedBy\": \"Internet\",\n        \"agreementId\": null,\n        \"agreementType\": null,\n        \"amountVariability\": null,\n        \"paymentOperation\": \"Pay\",\n        \"custom\": null,\n        \"paymentIntent\": null,\n        \"restrictPaymentMethods\": true,\n        \"paymentMethods\": null,\n        \"platform\": null,\n        \"statementDescriptor\": null,\n        \"description\": null,\n        \"setDefaultPaymentMethod\": false,\n        \"recurrence\": null,\n        \"transactions\": [\n            {\n                \"transactionId\": \"5e3cf62a-9ec7-4d26-ca24-08dc33b7e269\",\n                \"type\": \"Authentication\",\n                \"status\": \"Success\",\n                \"amount\": 1850.00,\n                \"currency\": \"EGP\",\n                \"source\": \"MobileApp\",\n                \"authorizationCode\": null,\n                \"rrn\": null,\n                \"stan\": \"0\",\n                \"paymentMethod\": {\n                    \"type\": \"Card\",\n                    \"brand\": \"mastercard\",\n                    \"cardholderName\": \"kanti\",\n                    \"maskedCardNumber\": \"512345******0008\",\n                    \"wallet\": null,\n                    \"expiryDate\": {\n                        \"month\": 1,\n                        \"year\": 39\n                    },\n                    \"sameBank\": false,\n                    \"issuingCountry\": null,\n                    \"fundingType\": null,\n                    \"issuingBank\": null,\n                    \"cardCategory\": null\n                },\n                \"codes\": {\n                    \"acquirerCode\": null,\n                    \"acquirerMessage\": null,\n                    \"responseCode\": \"000\",\n                    \"responseMessage\": \"Success\",\n                    \"detailedResponseCode\": \"000\",\n                    \"detailedResponseMessage\": \"The operation was successful\"\n                },\n                \"authenticationDetails\": {\n                    \"acsEci\": \"02\",\n                    \"authenticationToken\": \"kHyn+7YFi1EUAREAAAAvNUe6Hv8=\",\n                    \"paResStatus\": null,\n                    \"veResEnrolled\": null,\n                    \"xid\": \"6ac70f42-f347-419d-b2b6-ee13b2b9bf7a\",\n                    \"accountAuthenticationValue\": null,\n                    \"proofXml\": null,\n                    \"threeDSecureServerTransactionId\": null,\n                    \"acsTransactionId\": \"dc1d9f8c-41d8-4553-9c86-26d3d19d1ce6\",\n                    \"directoryServerId\": \"A999999999\",\n                    \"dsTransactionId\": \"6ac70f42-f347-419d-b2b6-ee13b2b9bf7a\",\n                    \"methodCompleted\": false,\n                    \"methodSupported\": \"SUPPORTED\",\n                    \"protocolVersion\": \"2.1.0\",\n                    \"requestorId\": \"MAS00001_INT_MPGS_MTTESTGEIDEATESTE\",\n                    \"requestorName\": \"Geidea Technology\",\n                    \"transactionStatus\": \"Y\",\n                    \"statusReasonCode\": null,\n                    \"acsReferenceNumber\": null,\n                    \"dsReferenceNumber\": null\n                },\n                \"postilionDetails\": null,\n                \"terminalDetails\": null,\n                \"meezaDetails\": null,\n                \"bnplDetails\": null,\n                \"bankInstallmentDetails\": null,\n                \"correlationId\": \"01016686-b45a-41c3-8b36-04e2971bfde6\",\n                \"parentTransactionId\": null,\n                \"paymentAttemptId\": \"e8cbc40e-21cd-4c47-8b7f-d4df44c342c7\",\n                \"acquirer\": {\n                    \"additionalResponseData\": null,\n                    \"batch\": null,\n                    \"customData\": null,\n                    \"date\": null,\n                    \"id\": null,\n                    \"merchantId\": \"001222222222\",\n                    \"settlementDate\": null,\n                    \"time\": null,\n                    \"timeZone\": null,\n                    \"transactionId\": null\n                },\n                \"authorizationResponse\": {\n                    \"autoExpiry\": null,\n                    \"avsCode\": null,\n                    \"cardLevelIndicator\": null,\n                    \"cardSecurityCodeError\": null,\n                    \"cardSecurityCodePresenceIndicator\": null,\n                    \"commercialCard\": null,\n                    \"commercialCardIndicator\": null,\n                    \"financialNetworkCode\": null,\n                    \"financialNetworkDate\": null,\n                    \"marketSpecificData\": null,\n                    \"merchantAdviceCode\": null,\n                    \"paySvcData\": null,\n                    \"posData\": null,\n                    \"posEntryMode\": null,\n                    \"posEntryModeChanged\": null,\n                    \"processingCode\": null,\n                    \"responseCode\": null,\n                    \"date\": null,\n                    \"responseMessage\": null,\n                    \"returnAci\": null,\n                    \"time\": null,\n                    \"timeZone\": null,\n                    \"trackQuality\": null,\n                    \"transactionIdentifier\": null,\n                    \"transactionIntegrityClass\": null,\n                    \"validationCode\": null,\n                    \"vpasResponse\": null\n                },\n                \"madaDetails\": null,\n                \"refundType\": null,\n                \"refundStatus\": null,\n                \"isExtensionComplete\": null,\n                \"extensionDate\": \"2024-03-04T13:36:08.5778312\",\n                \"deviceId\": \"f4767e8c-6806-4ac5-e345-08dbfbc233db\",\n                \"createdDate\": \"2024-03-04T13:33:33.9731001\",\n                \"createdBy\": \"PGW\",\n                \"updatedDate\": \"2024-03-04T13:36:08.5784054\",\n                \"updatedBy\": \"PGW\"\n            },\n            {\n                \"transactionId\": \"a6fb46cf-49f5-4b42-1f5b-08dc33b7815d\",\n                \"type\": \"Pay\",\n                \"status\": \"Success\",\n                \"amount\": 1850.00,\n                \"currency\": \"EGP\",\n                \"source\": \"MobileApp\",\n                \"authorizationCode\": \"012721\",\n                \"rrn\": \"406413012721\",\n                \"stan\": \"12721\",\n                \"paymentMethod\": {\n                    \"type\": \"Card\",\n                    \"brand\": \"mastercard\",\n                    \"cardholderName\": \"otst-PUT\",\n                    \"maskedCardNumber\": \"512345******0008\",\n                    \"wallet\": null,\n                    \"expiryDate\": {\n                        \"month\": 1,\n                        \"year\": 39\n                    },\n                    \"sameBank\": false,\n                    \"issuingCountry\": null,\n                    \"fundingType\": null,\n                    \"issuingBank\": null,\n                    \"cardCategory\": null\n                },\n                \"codes\": {\n                    \"acquirerCode\": \"00\",\n                    \"acquirerMessage\": \"Approved\",\n                    \"responseCode\": \"000\",\n                    \"responseMessage\": \"Success\",\n                    \"detailedResponseCode\": \"000\",\n                    \"detailedResponseMessage\": \"The operation was successful\"\n                },\n                \"authenticationDetails\": null,\n                \"postilionDetails\": null,\n                \"terminalDetails\": null,\n                \"meezaDetails\": null,\n                \"bnplDetails\": null,\n                \"bankInstallmentDetails\": null,\n                \"correlationId\": \"d8d90890-d166-4e42-875a-7742976c1600\",\n                \"parentTransactionId\": null,\n                \"paymentAttemptId\": \"e8cbc40e-21cd-4c47-8b7f-d4df44c342c7\",\n                \"acquirer\": {\n                    \"additionalResponseData\": null,\n                    \"batch\": 20240304,\n                    \"customData\": null,\n                    \"date\": \"0304\",\n                    \"id\": \"NBE_S2I\",\n                    \"merchantId\": \"001222222222\",\n                    \"settlementDate\": \"2024-03-04T00:00:00\",\n                    \"time\": null,\n                    \"timeZone\": \"+0200\",\n                    \"transactionId\": \"123456789\"\n                },\n                \"authorizationResponse\": {\n                    \"autoExpiry\": null,\n                    \"avsCode\": null,\n                    \"cardLevelIndicator\": null,\n                    \"cardSecurityCodeError\": \"M\",\n                    \"cardSecurityCodePresenceIndicator\": null,\n                    \"commercialCard\": \"888\",\n                    \"commercialCardIndicator\": \"3\",\n                    \"financialNetworkCode\": \"777\",\n                    \"financialNetworkDate\": null,\n                    \"marketSpecificData\": null,\n                    \"merchantAdviceCode\": null,\n                    \"paySvcData\": null,\n                    \"posData\": \"1025100006600\",\n                    \"posEntryMode\": \"812\",\n                    \"posEntryModeChanged\": null,\n                    \"processingCode\": \"003000\",\n                    \"responseCode\": \"00\",\n                    \"date\": null,\n                    \"responseMessage\": null,\n                    \"returnAci\": null,\n                    \"time\": null,\n                    \"timeZone\": null,\n                    \"trackQuality\": null,\n                    \"transactionIdentifier\": \"123456789\",\n                    \"transactionIntegrityClass\": null,\n                    \"validationCode\": null,\n                    \"vpasResponse\": null\n                },\n                \"madaDetails\": null,\n                \"refundType\": null,\n                \"refundStatus\": null,\n                \"isExtensionComplete\": null,\n                \"extensionDate\": \"2024-03-04T13:36:58.8979722Z\",\n                \"deviceId\": \"f4767e8c-6806-4ac5-e345-08dbfbc233db\",\n                \"createdDate\": \"2024-03-04T13:36:57.0031484\",\n                \"createdBy\": \"PGW\",\n                \"updatedDate\": \"2024-03-04T13:36:58.898706Z\",\n                \"updatedBy\": \"PGW\"\n            }\n        ],\n        \"orderItems\": [],\n        \"isTokenPayment\": false,\n        \"paymentMethod\": {\n            \"type\": \"Card\",\n            \"brand\": \"mastercard\",\n            \"cardholderName\": \"otst-PUT\",\n            \"maskedCardNumber\": \"512345******0008\",\n            \"wallet\": null,\n            \"expiryDate\": {\n                \"month\": 1,\n                \"year\": 39\n            },\n            \"sameBank\": false,\n            \"issuingCountry\": null,\n            \"fundingType\": null,\n            \"issuingBank\": null,\n            \"cardCategory\": null\n        },\n        \"totalAuthorizedAmount\": 1850.00,\n        \"totalCapturedAmount\": 1850.00,\n        \"totalRefundedAmount\": 0,\n        \"orderSource\": \"GeideaGateway\",\n        \"paymentBrands\": [\n            \"mastercard\"\n        ],\n        \"multiCurrency\": {\n            \"authCurrency\": \"EGP\",\n            \"authAmount\": 1850.00,\n            \"settleCurrency\": \"EGP\",\n            \"settleAmount\": 1850.00,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null\n        },\n        \"isTest\": true,\n        \"cashOnDelivery\": false,\n        \"amountToCollect\": null,\n        \"isDownPayment\": false,\n        \"exchangeRate\": null,\n        \"exchangeFeePercentage\": null,\n        \"exchangeFeeAmount\": null,\n        \"deviceId\": \"f4767e8c-6806-4ac5-e345-08dbfbc233db\",\n        \"gatewayDecision\": \"ContinueToPay\",\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"refundType\": null,\n        \"refundStatus\": null,\n        \"bankId\": \"1003\",\n        \"isPayWithToken\": false,\n        \"customerName\": null,\n        \"customerEmail\": null,\n        \"createCustomer\": false,\n        \"customerReferenceId\": null,\n        \"customerId\": null,\n        \"customerPhoneNumber\": null,\n        \"customerPhoneCountryCode\": null,\n        \"customerCustomValue\": null,\n        \"airLine\": null,\n        \"createdDate\": \"2024-03-04T13:33:33.9731001\",\n        \"createdBy\": \"PGW\",\n        \"updatedDate\": \"2024-03-04T13:34:03.1484588\",\n        \"updatedBy\": \"PGW\"\n    },\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"en\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "order": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "string",
                          "example": "d56026ac-2784-4524-eef7-08dc33b7e268"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "tipAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "convenienceFeeAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalAmount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "settleAmount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "EGP"
                        },
                        "settleCurrency": {
                          "type": "string",
                          "example": "EGP"
                        },
                        "language": {
                          "type": "string",
                          "example": "en"
                        },
                        "detailedStatus": {
                          "type": "string",
                          "example": "Paid"
                        },
                        "status": {
                          "type": "string",
                          "example": "Success"
                        },
                        "threeDSecureId": {
                          "type": "string",
                          "example": "5e3cf62a-9ec7-4d26-ca24-08dc33b7e269"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "4907f9f6-af43-434a-340a-08da8933ece3"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "40225a89-be31-4f2e-a10a-27b2bbc4e3b3"
                        },
                        "parentOrderId": {},
                        "merchantReferenceId": {},
                        "mcc": {
                          "type": "string",
                          "example": "4011"
                        },
                        "callbackUrl": {
                          "type": "string",
                          "example": "https://omnytr.free.beeceptor.com"
                        },
                        "billingAddress": {},
                        "shippingAddress": {},
                        "returnUrl": {
                          "type": "string",
                          "example": "https://webhook.site/92c440a0-4b17-4f96-ad72-bb8c91080f05"
                        },
                        "cardOnFile": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "tokenId": {},
                        "initiatedBy": {
                          "type": "string",
                          "example": "Internet"
                        },
                        "agreementId": {},
                        "agreementType": {},
                        "amountVariability": {},
                        "paymentOperation": {
                          "type": "string",
                          "example": "Pay"
                        },
                        "custom": {},
                        "paymentIntent": {},
                        "restrictPaymentMethods": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "paymentMethods": {},
                        "platform": {},
                        "statementDescriptor": {},
                        "description": {},
                        "setDefaultPaymentMethod": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "recurrence": {},
                        "transactions": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "transactionId": {
                                "type": "string",
                                "example": "5e3cf62a-9ec7-4d26-ca24-08dc33b7e269"
                              },
                              "type": {
                                "type": "string",
                                "example": "Authentication"
                              },
                              "status": {
                                "type": "string",
                                "example": "Success"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 1850,
                                "default": 0
                              },
                              "currency": {
                                "type": "string",
                                "example": "EGP"
                              },
                              "source": {
                                "type": "string",
                                "example": "MobileApp"
                              },
                              "authorizationCode": {},
                              "rrn": {},
                              "stan": {
                                "type": "string",
                                "example": "0"
                              },
                              "paymentMethod": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string",
                                    "example": "Card"
                                  },
                                  "brand": {
                                    "type": "string",
                                    "example": "mastercard"
                                  },
                                  "cardholderName": {
                                    "type": "string",
                                    "example": "kanti"
                                  },
                                  "maskedCardNumber": {
                                    "type": "string",
                                    "example": "512345******0008"
                                  },
                                  "wallet": {},
                                  "expiryDate": {
                                    "type": "object",
                                    "properties": {
                                      "month": {
                                        "type": "integer",
                                        "example": 1,
                                        "default": 0
                                      },
                                      "year": {
                                        "type": "integer",
                                        "example": 39,
                                        "default": 0
                                      }
                                    }
                                  },
                                  "sameBank": {
                                    "type": "boolean",
                                    "example": false,
                                    "default": true
                                  },
                                  "issuingCountry": {},
                                  "fundingType": {},
                                  "issuingBank": {},
                                  "cardCategory": {}
                                }
                              },
                              "codes": {
                                "type": "object",
                                "properties": {
                                  "acquirerCode": {},
                                  "acquirerMessage": {},
                                  "responseCode": {
                                    "type": "string",
                                    "example": "000"
                                  },
                                  "responseMessage": {
                                    "type": "string",
                                    "example": "Success"
                                  },
                                  "detailedResponseCode": {
                                    "type": "string",
                                    "example": "000"
                                  },
                                  "detailedResponseMessage": {
                                    "type": "string",
                                    "example": "The operation was successful"
                                  }
                                }
                              },
                              "authenticationDetails": {
                                "type": "object",
                                "properties": {
                                  "acsEci": {
                                    "type": "string",
                                    "example": "02"
                                  },
                                  "authenticationToken": {
                                    "type": "string",
                                    "example": "kHyn+7YFi1EUAREAAAAvNUe6Hv8="
                                  },
                                  "paResStatus": {},
                                  "veResEnrolled": {},
                                  "xid": {
                                    "type": "string",
                                    "example": "6ac70f42-f347-419d-b2b6-ee13b2b9bf7a"
                                  },
                                  "accountAuthenticationValue": {},
                                  "proofXml": {},
                                  "threeDSecureServerTransactionId": {},
                                  "acsTransactionId": {
                                    "type": "string",
                                    "example": "dc1d9f8c-41d8-4553-9c86-26d3d19d1ce6"
                                  },
                                  "directoryServerId": {
                                    "type": "string",
                                    "example": "A999999999"
                                  },
                                  "dsTransactionId": {
                                    "type": "string",
                                    "example": "6ac70f42-f347-419d-b2b6-ee13b2b9bf7a"
                                  },
                                  "methodCompleted": {
                                    "type": "boolean",
                                    "example": false,
                                    "default": true
                                  },
                                  "methodSupported": {
                                    "type": "string",
                                    "example": "SUPPORTED"
                                  },
                                  "protocolVersion": {
                                    "type": "string",
                                    "example": "2.1.0"
                                  },
                                  "requestorId": {
                                    "type": "string",
                                    "example": "MAS00001_INT_MPGS_MTTESTGEIDEATESTE"
                                  },
                                  "requestorName": {
                                    "type": "string",
                                    "example": "Geidea Technology"
                                  },
                                  "transactionStatus": {
                                    "type": "string",
                                    "example": "Y"
                                  },
                                  "statusReasonCode": {},
                                  "acsReferenceNumber": {},
                                  "dsReferenceNumber": {}
                                }
                              },
                              "postilionDetails": {},
                              "terminalDetails": {},
                              "meezaDetails": {},
                              "bnplDetails": {},
                              "bankInstallmentDetails": {},
                              "correlationId": {
                                "type": "string",
                                "example": "01016686-b45a-41c3-8b36-04e2971bfde6"
                              },
                              "parentTransactionId": {},
                              "paymentAttemptId": {
                                "type": "string",
                                "example": "e8cbc40e-21cd-4c47-8b7f-d4df44c342c7"
                              },
                              "acquirer": {
                                "type": "object",
                                "properties": {
                                  "additionalResponseData": {},
                                  "batch": {},
                                  "customData": {},
                                  "date": {},
                                  "id": {},
                                  "merchantId": {
                                    "type": "string",
                                    "example": "001222222222"
                                  },
                                  "settlementDate": {},
                                  "time": {},
                                  "timeZone": {},
                                  "transactionId": {}
                                }
                              },
                              "authorizationResponse": {
                                "type": "object",
                                "properties": {
                                  "autoExpiry": {},
                                  "avsCode": {},
                                  "cardLevelIndicator": {},
                                  "cardSecurityCodeError": {},
                                  "cardSecurityCodePresenceIndicator": {},
                                  "commercialCard": {},
                                  "commercialCardIndicator": {},
                                  "financialNetworkCode": {},
                                  "financialNetworkDate": {},
                                  "marketSpecificData": {},
                                  "merchantAdviceCode": {},
                                  "paySvcData": {},
                                  "posData": {},
                                  "posEntryMode": {},
                                  "posEntryModeChanged": {},
                                  "processingCode": {},
                                  "responseCode": {},
                                  "date": {},
                                  "responseMessage": {},
                                  "returnAci": {},
                                  "time": {},
                                  "timeZone": {},
                                  "trackQuality": {},
                                  "transactionIdentifier": {},
                                  "transactionIntegrityClass": {},
                                  "validationCode": {},
                                  "vpasResponse": {}
                                }
                              },
                              "madaDetails": {},
                              "refundType": {},
                              "refundStatus": {},
                              "isExtensionComplete": {},
                              "extensionDate": {
                                "type": "string",
                                "example": "2024-03-04T13:36:08.5778312"
                              },
                              "deviceId": {
                                "type": "string",
                                "example": "f4767e8c-6806-4ac5-e345-08dbfbc233db"
                              },
                              "createdDate": {
                                "type": "string",
                                "example": "2024-03-04T13:33:33.9731001"
                              },
                              "createdBy": {
                                "type": "string",
                                "example": "PGW"
                              },
                              "updatedDate": {
                                "type": "string",
                                "example": "2024-03-04T13:36:08.5784054"
                              },
                              "updatedBy": {
                                "type": "string",
                                "example": "PGW"
                              }
                            }
                          }
                        },
                        "orderItems": {
                          "type": "array"
                        },
                        "isTokenPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "paymentMethod": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Card"
                            },
                            "brand": {
                              "type": "string",
                              "example": "mastercard"
                            },
                            "cardholderName": {
                              "type": "string",
                              "example": "otst-PUT"
                            },
                            "maskedCardNumber": {
                              "type": "string",
                              "example": "512345******0008"
                            },
                            "wallet": {},
                            "expiryDate": {
                              "type": "object",
                              "properties": {
                                "month": {
                                  "type": "integer",
                                  "example": 1,
                                  "default": 0
                                },
                                "year": {
                                  "type": "integer",
                                  "example": 39,
                                  "default": 0
                                }
                              }
                            },
                            "sameBank": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "issuingCountry": {},
                            "fundingType": {},
                            "issuingBank": {},
                            "cardCategory": {}
                          }
                        },
                        "totalAuthorizedAmount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "totalCapturedAmount": {
                          "type": "integer",
                          "example": 1850,
                          "default": 0
                        },
                        "totalRefundedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "orderSource": {
                          "type": "string",
                          "example": "GeideaGateway"
                        },
                        "paymentBrands": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "mastercard"
                          }
                        },
                        "multiCurrency": {
                          "type": "object",
                          "properties": {
                            "authCurrency": {
                              "type": "string",
                              "example": "EGP"
                            },
                            "authAmount": {
                              "type": "integer",
                              "example": 1850,
                              "default": 0
                            },
                            "settleCurrency": {
                              "type": "string",
                              "example": "EGP"
                            },
                            "settleAmount": {
                              "type": "integer",
                              "example": 1850,
                              "default": 0
                            },
                            "exchangeRate": {},
                            "exchangeFeePercentage": {},
                            "exchangeFeeAmount": {}
                          }
                        },
                        "isTest": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "cashOnDelivery": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amountToCollect": {},
                        "isDownPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "exchangeRate": {},
                        "exchangeFeePercentage": {},
                        "exchangeFeeAmount": {},
                        "deviceId": {
                          "type": "string",
                          "example": "f4767e8c-6806-4ac5-e345-08dbfbc233db"
                        },
                        "gatewayDecision": {
                          "type": "string",
                          "example": "ContinueToPay"
                        },
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "refundType": {},
                        "refundStatus": {},
                        "bankId": {
                          "type": "string",
                          "example": "1003"
                        },
                        "isPayWithToken": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "customerName": {},
                        "customerEmail": {},
                        "createCustomer": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "customerReferenceId": {},
                        "customerId": {},
                        "customerPhoneNumber": {},
                        "customerPhoneCountryCode": {},
                        "customerCustomValue": {},
                        "airLine": {},
                        "createdDate": {
                          "type": "string",
                          "example": "2024-03-04T13:33:33.9731001"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "PGW"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2024-03-04T13:34:03.1484588"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "PGW"
                        }
                      }
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "en"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"orderId\": null,\n    \"responseMessage\": \"Payment intent processing failed\",\n    \"detailedResponseMessage\": \"Invalid paymentIntentID for this account\",\n    \"language\": \"EN\",\n    \"responseCode\": \"210\",\n    \"detailedResponseCode\": \"001\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Payment intent processing failed"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "Invalid paymentIntentID for this account"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "210"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "001"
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
<!-- https://docs.geidea.net/reference/merchant-initiated-transactions-1.md -->

---
updatedAt: 2026-06-01T07:34:53.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Merchant Initiated Transactions

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Additional Payments",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v2/direct/pay/token": {
      "post": {
        "summary": "Merchant Initiated Transactions",
        "description": "",
        "operationId": "merchant-initiated-transactions",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "sessionid",
                  "signature",
                  "agreementId",
                  "agreementType",
                  "initiatedBy",
                  "tokenId",
                  "payWithToken",
                  "timestamp"
                ],
                "properties": {
                  "sessionid": {
                    "type": "string",
                    "description": "A session ID, is a unique identifier that a server generates as part of the create session API call and assigns to a merchant transaction for the duration of the session (15 min)."
                  },
                  "timestamp": {
                    "type": "string",
                    "default": "5/21/2026 5:16:48 AM"
                  },
                  "payWithToken": {
                    "type": "boolean",
                    "enum": [
                      true,
                      false
                    ]
                  },
                  "callbackUrl": {
                    "type": "string",
                    "description": "The URL where the payment gateway should send the callback after the transaction is completed. It must have a valid SSL certificate and start with 'https://'",
                    "default": "https://www.callbackurl.com"
                  },
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request."
                  },
                  "merchantReferenceId": {
                    "type": "string",
                    "description": "A unique merchant identifier for the order. You can send your own reference ID using this field."
                  },
                  "paymentOperation": {
                    "type": "string",
                    "default": "pay"
                  },
                  "initiatedBy": {
                    "type": "string",
                    "description": "A value indicating whether the request is started from Merchant.",
                    "default": "Merchant"
                  },
                  "agreementId": {
                    "type": "string",
                    "description": "This is a string value that represents the unique identifier of the card-on-file agreement to use. This ID must be agreed upon between the merchant and the payment gateway before the COF service can be used. It is recommended to use a unique value for each card-on-file agreement to avoid confusion or conflicts."
                  },
                  "agreementType": {
                    "type": "string",
                    "description": "This is a string value that represents the type of card-on-file agreement to use. There are different types of card-on-file agreements available, and the type of agreement used can affect how the customer's card information is stored and processed. The currently supported values are RECURRING and UNSCHEDULED.",
                    "default": "Unscheduled"
                  },
                  "tokenId": {
                    "type": "string"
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
                    "value": "{\n    \"order\": {\n        \"orderId\": \"cb6258c6-61d7-4764-c8b1-08db7c97c22f\",\n        \"amount\": 101,\n        \"tipAmount\": 0,\n        \"convenienceFeeAmount\": 0,\n        \"totalAmount\": 101,\n        \"settleAmount\": 101,\n        \"currency\": \"SAR\",\n        \"settleCurrency\": \"SAR\",\n        \"language\": \"EN\",\n        \"detailedStatus\": \"Paid\",\n        \"status\": \"Success\",\n        \"threeDSecureId\": null,\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"parentOrderId\": \"d6461d2f-49ac-46c1-5a86-08db7c97ecf9\",\n        \"merchantReferenceId\": \"MerchantReferenceId\",\n        \"mcc\": null,\n        \"callbackUrl\": \"https://webhook.site/49bda391-8158-4bdc-a72b-ecd5607c7ad1\",\n        \"customerEmail\": null,\n        \"billingAddress\": null,\n        \"shippingAddress\": null,\n        \"returnUrl\": null,\n        \"cardOnFile\": false,\n        \"tokenId\": \"03ce28f7-5a53-46d8-822e-08db663a4c5b\",\n        \"initiatedBy\": \"Merchant\",\n        \"agreementId\": \"123456789\",\n        \"agreementType\": \"Unscheduled\",\n        \"paymentOperation\": \"Pay\",\n        \"custom\": null,\n        \"paymentIntent\": null,\n        \"restrictPaymentMethods\": false,\n        \"paymentMethods\": null,\n        \"platform\": null,\n        \"statementDescriptor\": null,\n        \"description\": null,\n        \"createCustomer\": false,\n        \"setDefaultPaymentMethod\": false,\n        \"customerReferenceId\": null,\n        \"customerId\": null,\n        \"recurrence\": null,\n        \"transactions\": [\n            {\n                \"transactionId\": \"b964964c-cd18-4f2c-2116-08db7c97ed28\",\n                \"type\": \"Pay\",\n                \"status\": \"Success\",\n                \"amount\": 101.00,\n                \"currency\": \"SAR\",\n                \"source\": \"DirectAPI\",\n                \"authorizationCode\": \"200470\",\n                \"rrn\": \"318807200470\",\n                \"stan\": \"200470\",\n                \"paymentMethod\": {\n                    \"type\": \"Card\",\n                    \"brand\": \"mastercard\",\n                    \"cardholderName\": \"sido\",\n                    \"maskedCardNumber\": \"512345******0008\",\n                    \"wallet\": null,\n                    \"expiryDate\": {\n                        \"month\": 1,\n                        \"year\": 39\n                    },\n                    \"sameBank\": false,\n                    \"issuingCountry\": null,\n                    \"fundingType\": null,\n                    \"issuingBank\": null,\n                    \"cardCategory\": null\n                },\n                \"codes\": {\n                    \"acquirerCode\": \"00\",\n                    \"acquirerMessage\": \"Approved\",\n                    \"responseCode\": \"000\",\n                    \"responseMessage\": \"Success\",\n                    \"detailedResponseCode\": \"000\",\n                    \"detailedResponseMessage\": \"The operation was successful\"\n                },\n                \"authenticationDetails\": null,\n                \"postilionDetails\": null,\n                \"terminalDetails\": null,\n                \"meezaDetails\": null,\n                \"bnplDetails\": null,\n                \"bankInstallmentDetails\": null,\n                \"correlationId\": \"859bb1e9-5cec-4b80-9f19-b511f67bf323\",\n                \"parentTransactionId\": null,\n                \"paymentAttemptId\": \"2b7231cf-a33d-4b11-8a31-c710fcc07804\",\n                \"acquirer\": {\n                    \"additionalResponseData\": null,\n                    \"batch\": 20230707,\n                    \"customData\": null,\n                    \"date\": \"0707\",\n                    \"id\": \"RIYADBANK_S2I\",\n                    \"merchantId\": \"3000000023\",\n                    \"settlementDate\": \"2023-07-07T00:00:00\",\n                    \"time\": null,\n                    \"timeZone\": \"+0300\",\n                    \"transactionId\": \"123456789\"\n                },\n                \"authorizationResponse\": {\n                    \"autoExpiry\": null,\n                    \"avsCode\": null,\n                    \"cardLevelIndicator\": null,\n                    \"cardSecurityCodeError\": null,\n                    \"cardSecurityCodePresenceIndicator\": null,\n                    \"commercialCard\": \"888\",\n                    \"commercialCardIndicator\": \"3\",\n                    \"financialNetworkCode\": \"777\",\n                    \"financialNetworkDate\": null,\n                    \"marketSpecificData\": null,\n                    \"merchantAdviceCode\": null,\n                    \"paySvcData\": null,\n                    \"posData\": \"2034100000000\",\n                    \"posEntryMode\": \"102\",\n                    \"posEntryModeChanged\": null,\n                    \"processingCode\": \"003000\",\n                    \"responseCode\": \"00\",\n                    \"date\": null,\n                    \"responseMessage\": null,\n                    \"returnAci\": null,\n                    \"time\": null,\n                    \"timeZone\": null,\n                    \"trackQuality\": null,\n                    \"transactionIdentifier\": \"123456789\",\n                    \"transactionIntegrityClass\": null,\n                    \"validationCode\": null,\n                    \"vpasResponse\": null\n                },\n                \"madaDetails\": null,\n                \"refundType\": null,\n                \"refundStatus\": null,\n                \"createdDate\": \"2023-07-07T07:52:46.0803268\",\n                \"createdBy\": \"PGW\",\n                \"updatedDate\": \"2023-07-07T07:52:49.0314396Z\",\n                \"updatedBy\": \"PGW\"\n            }\n        ],\n        \"orderItems\": [],\n        \"isTokenPayment\": true,\n        \"paymentMethod\": {\n            \"type\": \"Card\",\n            \"brand\": \"mastercard\",\n            \"cardholderName\": \"sido\",\n            \"maskedCardNumber\": \"512345******0008\",\n            \"wallet\": null,\n            \"expiryDate\": {\n                \"month\": 1,\n                \"year\": 39\n            },\n            \"sameBank\": false,\n            \"issuingCountry\": null,\n            \"fundingType\": null,\n            \"issuingBank\": null,\n            \"cardCategory\": null\n        },\n        \"totalAuthorizedAmount\": 101.00,\n        \"totalCapturedAmount\": 101.00,\n        \"totalRefundedAmount\": 0,\n        \"orderSource\": \"GeideaGateway\",\n        \"paymentBrands\": [\n            \"mastercard\"\n        ],\n        \"multiCurrency\": {\n            \"authCurrency\": \"SAR\",\n            \"authAmount\": 101,\n            \"settleCurrency\": \"SAR\",\n            \"settleAmount\": 101,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null\n        },\n        \"isTest\": true,\n        \"cashOnDelivery\": false,\n        \"amountToCollect\": null,\n        \"isDownPayment\": false,\n        \"exchangeRate\": null,\n        \"exchangeFeePercentage\": null,\n        \"exchangeFeeAmount\": null,\n        \"deviceId\": null,\n        \"gatewayDecision\": \"ContinueToPayer\",\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"customerPhoneNumber\": null,\n        \"customerPhoneCountryCode\": null,\n        \"refundType\": null,\n        \"refundStatus\": null,\n        \"bankId\": null,\n        \"createdDate\": \"2023-07-07T07:52:45.9954003Z\",\n        \"createdBy\": \"PGW\",\n        \"updatedDate\": \"2023-07-07T07:52:45.9954003Z\",\n        \"updatedBy\": null\n    },\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "order": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "string",
                          "example": "cb6258c6-61d7-4764-c8b1-08db7c97c22f"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 101,
                          "default": 0
                        },
                        "tipAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "convenienceFeeAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalAmount": {
                          "type": "integer",
                          "example": 101,
                          "default": 0
                        },
                        "settleAmount": {
                          "type": "integer",
                          "example": 101,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "settleCurrency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "language": {
                          "type": "string",
                          "example": "EN"
                        },
                        "detailedStatus": {
                          "type": "string",
                          "example": "Paid"
                        },
                        "status": {
                          "type": "string",
                          "example": "Success"
                        },
                        "threeDSecureId": {},
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "parentOrderId": {
                          "type": "string",
                          "example": "d6461d2f-49ac-46c1-5a86-08db7c97ecf9"
                        },
                        "merchantReferenceId": {
                          "type": "string",
                          "example": "MerchantReferenceId"
                        },
                        "mcc": {},
                        "callbackUrl": {
                          "type": "string",
                          "example": "https://webhook.site/49bda391-8158-4bdc-a72b-ecd5607c7ad1"
                        },
                        "customerEmail": {},
                        "billingAddress": {},
                        "shippingAddress": {},
                        "returnUrl": {},
                        "cardOnFile": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "tokenId": {
                          "type": "string",
                          "example": "03ce28f7-5a53-46d8-822e-08db663a4c5b"
                        },
                        "initiatedBy": {
                          "type": "string",
                          "example": "Merchant"
                        },
                        "agreementId": {
                          "type": "string",
                          "example": "123456789"
                        },
                        "agreementType": {
                          "type": "string",
                          "example": "Unscheduled"
                        },
                        "paymentOperation": {
                          "type": "string",
                          "example": "Pay"
                        },
                        "custom": {},
                        "paymentIntent": {},
                        "restrictPaymentMethods": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "paymentMethods": {},
                        "platform": {},
                        "statementDescriptor": {},
                        "description": {},
                        "createCustomer": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "setDefaultPaymentMethod": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "customerReferenceId": {},
                        "customerId": {},
                        "recurrence": {},
                        "transactions": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "transactionId": {
                                "type": "string",
                                "example": "b964964c-cd18-4f2c-2116-08db7c97ed28"
                              },
                              "type": {
                                "type": "string",
                                "example": "Pay"
                              },
                              "status": {
                                "type": "string",
                                "example": "Success"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 101,
                                "default": 0
                              },
                              "currency": {
                                "type": "string",
                                "example": "SAR"
                              },
                              "source": {
                                "type": "string",
                                "example": "DirectAPI"
                              },
                              "authorizationCode": {
                                "type": "string",
                                "example": "200470"
                              },
                              "rrn": {
                                "type": "string",
                                "example": "318807200470"
                              },
                              "stan": {
                                "type": "string",
                                "example": "200470"
                              },
                              "paymentMethod": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string",
                                    "example": "Card"
                                  },
                                  "brand": {
                                    "type": "string",
                                    "example": "mastercard"
                                  },
                                  "cardholderName": {
                                    "type": "string",
                                    "example": "sido"
                                  },
                                  "maskedCardNumber": {
                                    "type": "string",
                                    "example": "512345******0008"
                                  },
                                  "wallet": {},
                                  "expiryDate": {
                                    "type": "object",
                                    "properties": {
                                      "month": {
                                        "type": "integer",
                                        "example": 1,
                                        "default": 0
                                      },
                                      "year": {
                                        "type": "integer",
                                        "example": 39,
                                        "default": 0
                                      }
                                    }
                                  },
                                  "sameBank": {
                                    "type": "boolean",
                                    "example": false,
                                    "default": true
                                  },
                                  "issuingCountry": {},
                                  "fundingType": {},
                                  "issuingBank": {},
                                  "cardCategory": {}
                                }
                              },
                              "codes": {
                                "type": "object",
                                "properties": {
                                  "acquirerCode": {
                                    "type": "string",
                                    "example": "00"
                                  },
                                  "acquirerMessage": {
                                    "type": "string",
                                    "example": "Approved"
                                  },
                                  "responseCode": {
                                    "type": "string",
                                    "example": "000"
                                  },
                                  "responseMessage": {
                                    "type": "string",
                                    "example": "Success"
                                  },
                                  "detailedResponseCode": {
                                    "type": "string",
                                    "example": "000"
                                  },
                                  "detailedResponseMessage": {
                                    "type": "string",
                                    "example": "The operation was successful"
                                  }
                                }
                              },
                              "authenticationDetails": {},
                              "postilionDetails": {},
                              "terminalDetails": {},
                              "meezaDetails": {},
                              "bnplDetails": {},
                              "bankInstallmentDetails": {},
                              "correlationId": {
                                "type": "string",
                                "example": "859bb1e9-5cec-4b80-9f19-b511f67bf323"
                              },
                              "parentTransactionId": {},
                              "paymentAttemptId": {
                                "type": "string",
                                "example": "2b7231cf-a33d-4b11-8a31-c710fcc07804"
                              },
                              "acquirer": {
                                "type": "object",
                                "properties": {
                                  "additionalResponseData": {},
                                  "batch": {
                                    "type": "integer",
                                    "example": 20230707,
                                    "default": 0
                                  },
                                  "customData": {},
                                  "date": {
                                    "type": "string",
                                    "example": "0707"
                                  },
                                  "id": {
                                    "type": "string",
                                    "example": "RIYADBANK_S2I"
                                  },
                                  "merchantId": {
                                    "type": "string",
                                    "example": "3000000023"
                                  },
                                  "settlementDate": {
                                    "type": "string",
                                    "example": "2023-07-07T00:00:00"
                                  },
                                  "time": {},
                                  "timeZone": {
                                    "type": "string",
                                    "example": "+0300"
                                  },
                                  "transactionId": {
                                    "type": "string",
                                    "example": "123456789"
                                  }
                                }
                              },
                              "authorizationResponse": {
                                "type": "object",
                                "properties": {
                                  "autoExpiry": {},
                                  "avsCode": {},
                                  "cardLevelIndicator": {},
                                  "cardSecurityCodeError": {},
                                  "cardSecurityCodePresenceIndicator": {},
                                  "commercialCard": {
                                    "type": "string",
                                    "example": "888"
                                  },
                                  "commercialCardIndicator": {
                                    "type": "string",
                                    "example": "3"
                                  },
                                  "financialNetworkCode": {
                                    "type": "string",
                                    "example": "777"
                                  },
                                  "financialNetworkDate": {},
                                  "marketSpecificData": {},
                                  "merchantAdviceCode": {},
                                  "paySvcData": {},
                                  "posData": {
                                    "type": "string",
                                    "example": "2034100000000"
                                  },
                                  "posEntryMode": {
                                    "type": "string",
                                    "example": "102"
                                  },
                                  "posEntryModeChanged": {},
                                  "processingCode": {
                                    "type": "string",
                                    "example": "003000"
                                  },
                                  "responseCode": {
                                    "type": "string",
                                    "example": "00"
                                  },
                                  "date": {},
                                  "responseMessage": {},
                                  "returnAci": {},
                                  "time": {},
                                  "timeZone": {},
                                  "trackQuality": {},
                                  "transactionIdentifier": {
                                    "type": "string",
                                    "example": "123456789"
                                  },
                                  "transactionIntegrityClass": {},
                                  "validationCode": {},
                                  "vpasResponse": {}
                                }
                              },
                              "madaDetails": {},
                              "refundType": {},
                              "refundStatus": {},
                              "createdDate": {
                                "type": "string",
                                "example": "2023-07-07T07:52:46.0803268"
                              },
                              "createdBy": {
                                "type": "string",
                                "example": "PGW"
                              },
                              "updatedDate": {
                                "type": "string",
                                "example": "2023-07-07T07:52:49.0314396Z"
                              },
                              "updatedBy": {
                                "type": "string",
                                "example": "PGW"
                              }
                            }
                          }
                        },
                        "orderItems": {
                          "type": "array"
                        },
                        "isTokenPayment": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "paymentMethod": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Card"
                            },
                            "brand": {
                              "type": "string",
                              "example": "mastercard"
                            },
                            "cardholderName": {
                              "type": "string",
                              "example": "sido"
                            },
                            "maskedCardNumber": {
                              "type": "string",
                              "example": "512345******0008"
                            },
                            "wallet": {},
                            "expiryDate": {
                              "type": "object",
                              "properties": {
                                "month": {
                                  "type": "integer",
                                  "example": 1,
                                  "default": 0
                                },
                                "year": {
                                  "type": "integer",
                                  "example": 39,
                                  "default": 0
                                }
                              }
                            },
                            "sameBank": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "issuingCountry": {},
                            "fundingType": {},
                            "issuingBank": {},
                            "cardCategory": {}
                          }
                        },
                        "totalAuthorizedAmount": {
                          "type": "integer",
                          "example": 101,
                          "default": 0
                        },
                        "totalCapturedAmount": {
                          "type": "integer",
                          "example": 101,
                          "default": 0
                        },
                        "totalRefundedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "orderSource": {
                          "type": "string",
                          "example": "GeideaGateway"
                        },
                        "paymentBrands": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "mastercard"
                          }
                        },
                        "multiCurrency": {
                          "type": "object",
                          "properties": {
                            "authCurrency": {
                              "type": "string",
                              "example": "SAR"
                            },
                            "authAmount": {
                              "type": "integer",
                              "example": 101,
                              "default": 0
                            },
                            "settleCurrency": {
                              "type": "string",
                              "example": "SAR"
                            },
                            "settleAmount": {
                              "type": "integer",
                              "example": 101,
                              "default": 0
                            },
                            "exchangeRate": {},
                            "exchangeFeePercentage": {},
                            "exchangeFeeAmount": {}
                          }
                        },
                        "isTest": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "cashOnDelivery": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amountToCollect": {},
                        "isDownPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "exchangeRate": {},
                        "exchangeFeePercentage": {},
                        "exchangeFeeAmount": {},
                        "deviceId": {},
                        "gatewayDecision": {
                          "type": "string",
                          "example": "ContinueToPayer"
                        },
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "customerPhoneNumber": {},
                        "customerPhoneCountryCode": {},
                        "refundType": {},
                        "refundStatus": {},
                        "bankId": {},
                        "createdDate": {
                          "type": "string",
                          "example": "2023-07-07T07:52:45.9954003Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "PGW"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-07-07T07:52:45.9954003Z"
                        },
                        "updatedBy": {}
                      }
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-df692852bdd8a697628141c01db29ccd-f2bc6ac26b3b7d98-01\",\n    \"errors\": {\n        \"Amount\": [\n            \"'Amount' must be greater than or equal to '0.01'.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-df692852bdd8a697628141c01db29ccd-f2bc6ac26b3b7d98-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "Amount": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "'Amount' must be greater than or equal to '0.01'."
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
        "x-readme": {
          "code-samples": [
            {
              "language": "text",
              "code": "curl --location 'https://api.merchant.geidea.net/pgw/api/v1/direct/pay/token' \\\n--header 'accept: text/plain' \\\n--header 'Content-Type: application/json' \\\n--header 'Authorization: Basic YTA4N2Y0Y2EtOTg5MC00MDdiLTljMmYtNzYzMDgzNmNjMDIwOmE2ODk5NTU3LTRjYjMtNDFhYi05ZGYzLWE2NTQwYjIzYWI2MA==' \\\n--data '{\n    \"amount\": 101,\n    \"payWithToken\": true,\n    \"currency\": \"SAR\",\n    \"callbackUrl\": \"https://webhook.site/49bda391-8158-4bdc-a72b-ecd5607c7ad1\",\n    \"tokenId\": \"03ce28f7-5a53-46d8-822e-08db663a4c5b\",\n    \"merchantReferenceId\": \"MerchantReferenceId\",\n    \"isCreateCustomerEnabled\": false,\n    \"isSetPaymentMethodEnabled\": false,\n    \"paymentOperation\": \"pay\",\n    \"initiatedBy\": \"Merchant\",\n    \"agreementId\": \"123456789\",\n    \"agreementType\": \"Unscheduled\"\n \n}'",
              "name": "Sample Request - cURL"
            }
          ],
          "samples-languages": [
            "text"
          ]
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/capture-transaction-1.md -->

---
updatedAt: 2025-06-25T21:45:30.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Capture Transaction

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Transaction Management",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v1/direct/capture": {
      "post": {
        "summary": "Capture Transaction",
        "description": "",
        "operationId": "capture-transaction",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "orderId"
                ],
                "properties": {
                  "orderId": {
                    "type": "string",
                    "description": "Unique ID for the order."
                  },
                  "callbackUrl": {
                    "type": "string",
                    "description": "The URL of your callback server to receive useful information for keeping track of your inventory, records, etc. The URL may have protocol (http/https), subdomain (optional), domain name and path (optional)"
                  },
                  "captureAmount": {
                    "type": "number",
                    "description": "Amount for which capture is requested. Amount must be greater than 0.01. Won't be allowed to capture more than the amount requested in the Authorize request.",
                    "format": "float"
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/void-payment-1.md -->

---
updatedAt: 2025-06-25T21:45:31.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Void Payment

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Transaction Management",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v3/direct/void": {
      "post": {
        "summary": "Void Payment",
        "description": "",
        "operationId": "void-payment",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "orderId"
                ],
                "properties": {
                  "orderId": {
                    "type": "string",
                    "description": "Unique ID for the order"
                  },
                  "callbackUrl": {
                    "type": "string",
                    "description": "The URL of your callback server to receive useful information for keeping track of your inventory, records, etc. The URL may have protocol (http/https), subdomain (optional), domain name and path (optional)"
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "orderId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                    "callbackUrl": "string"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-2ce18ad1624210d55e76a1f00c04337e-fb67c621ab824db2-01\",\n    \"errors\": {\n        \"CallbackUrl\": [\n            \"'CallbackUrl' is not in the correct format.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-2ce18ad1624210d55e76a1f00c04337e-fb67c621ab824db2-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "CallbackUrl": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "'CallbackUrl' is not in the correct format."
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/refund-1-1.md -->

---
updatedAt: 2026-07-30T07:15:10.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Refund - Full or Partial

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Transaction Management",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v2/direct/refund": {
      "post": {
        "summary": "Refund - Full or Partial",
        "description": "",
        "operationId": "refund-1",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "orderId",
                  "signature",
                  "refundAmount",
                  "timestamp",
                  "callbackUrl"
                ],
                "properties": {
                  "orderId": {
                    "type": "string",
                    "description": "This is a unique identifier for this order to discern it from the other orders you created. If orderId is not sent with the request, an orderId is created by the server and returned in the response. The orderid can be used to refer to this order in subsequent transactions and in retrieving metadata about the order. The orderId must always be unique for every order created under your merchant profile. This must be a valid GUID.",
                    "default": "8fc74500-9c90-47f6-93c9-08db0d960781"
                  },
                  "callbackUrl": {
                    "type": "string",
                    "description": "The URL where the response containing order details will be returned. Must be a valid URL and must have an HTTPS protocol.",
                    "default": "https://www.callback.com"
                  },
                  "refundAmount": {
                    "type": "number",
                    "description": "Amount for which refund is requested. Amount must be greater than 0.01. Must not have more than 2 digits after the decimal point.",
                    "default": 10.23,
                    "format": "float"
                  },
                  "timestamp": {
                    "type": "string",
                    "description": "The timestamp of the moment at which the refund request has been initiated.",
                    "default": "2/21/2024 5:16:48 AM"
                  },
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request."
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "orderId": "8fc74500-9c90-47f6-93c9-08db0d960781",
                    "callbackUrl": "https://www.goog.lo",
                    "refundAmount": 10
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
                    "value": "{\n    \"orderId\": \"8fc74500-9c90-47f6-93c9-08db0d960781\",\n    \"responseMessage\": \"Refund failed\",\n    \"detailedResponseMessage\": \"Refund failed - payment for order has not been completed\",\n    \"language\": \"en\",\n    \"responseCode\": \"800\",\n    \"detailedResponseCode\": \"002\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {
                      "type": "string",
                      "example": "8fc74500-9c90-47f6-93c9-08db0d960781"
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Refund failed"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "Refund failed - payment for order has not been completed"
                    },
                    "language": {
                      "type": "string",
                      "example": "en"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "800"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "002"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-6b581a1cc0b34fd0f36650963ef7088f-4a6c1fa2f7f530f0-01\",\n    \"errors\": {\n        \"$\": [\n            \"The JSON object contains a trailing comma at the end which is not supported in this mode. Change the reader options. Path: $ | LineNumber: 4 | BytePositionInLine: 0.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-6b581a1cc0b34fd0f36650963ef7088f-4a6c1fa2f7f530f0-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "$": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "The JSON object contains a trailing comma at the end which is not supported in this mode. Change the reader options. Path: $ | LineNumber: 4 | BytePositionInLine: 0."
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
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/cancel-order-2.md -->

---
updatedAt: 2025-06-25T21:45:32.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Cancel Order

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Transaction Management",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v1/direct/cancel": {
      "post": {
        "summary": "Cancel Order",
        "description": "",
        "operationId": "cancel-order",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "orderId"
                ],
                "properties": {
                  "orderId": {
                    "type": "string",
                    "description": "Unique ID for the order.",
                    "default": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
                  },
                  "reason": {
                    "type": "string",
                    "description": "Reason for cancellation of order",
                    "default": "CancelledByUser",
                    "enum": [
                      "CancelledByUser",
                      "TimedOut",
                      "TimedOutOn3DS"
                    ]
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
                    "value": "{\n  \"orderId\": \"10f76592-a9cf-497d-a8a2-08db0d953e54\",\n  \"reason\": \"Cancelled By User\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {
                      "type": "string",
                      "example": "10f76592-a9cf-497d-a8a2-08db0d953e54"
                    },
                    "reason": {
                      "type": "string",
                      "example": "Cancelled By User"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-1e1e837f6d3ed3b82a2a91a63e22d305-edecf7e427dddbcb-01\",\n    \"errors\": {\n        \"OrderId\": [\n            \"'OrderId' must not be empty.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-1e1e837f6d3ed3b82a2a91a63e22d305-edecf7e427dddbcb-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "OrderId": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "'OrderId' must not be empty."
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/fetch-or-search-all-transactions-1.md -->

---
updatedAt: 2025-06-25T21:45:33.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Fetch all or Search Transactions or Orders

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Transaction Management",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw//api/v1/direct/order": {
      "get": {
        "summary": "Fetch all or Search Transactions or Orders",
        "description": "",
        "operationId": "fetch-or-search-all-transactions",
        "parameters": [
          {
            "name": "FromDate",
            "in": "query",
            "description": "Start Date (YYYY-MM-DD)",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "ToDate",
            "in": "query",
            "description": "End Date (YYYY-MM-DD)",
            "schema": {
              "type": "string",
              "format": "date"
            }
          },
          {
            "name": "Skip",
            "in": "query",
            "schema": {
              "type": "integer",
              "format": "int32"
            }
          },
          {
            "name": "Take",
            "in": "query",
            "schema": {
              "type": "integer",
              "format": "int32"
            }
          },
          {
            "name": "DetailedStatuses",
            "in": "query",
            "description": "Detailed Status of the transaction",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "Status",
            "in": "query",
            "description": "Transaction Status",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "200",
            "content": {
              "application/json": {
                "examples": {
                  "Result": {
                    "value": "{\n    \"orders\": [\n        {\n            \"orderId\": \"80ff8b91-cace-4a94-508e-08daefc7eac1\",\n            \"amount\": 20.00,\n            \"tipAmount\": 0.00,\n            \"convenienceFeeAmount\": 0.00,\n            \"totalAmount\": 20.00,\n            \"settleAmount\": 20.00,\n            \"currency\": \"SAR\",\n            \"settleCurrency\": \"SAR\",\n            \"language\": \"EN\",\n            \"detailedStatus\": \"Paid\",\n            \"status\": \"Success\",\n            \"threeDSecureId\": null,\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"parentOrderId\": \"6b4e256a-eeb5-49c4-5080-08daefc7eac1\",\n            \"merchantReferenceId\": null,\n            \"mcc\": null,\n            \"callbackUrl\": null,\n            \"customerEmail\": null,\n            \"billingAddress\": null,\n            \"shippingAddress\": null,\n            \"returnUrl\": null,\n            \"cardOnFile\": false,\n            \"tokenId\": \"09cae8c5-7f1b-45a7-1814-08dae3240197\",\n            \"initiatedBy\": \"Internet\",\n            \"agreementId\": null,\n            \"agreementType\": null,\n            \"paymentOperation\": \"Pay\",\n            \"custom\": null,\n            \"paymentIntent\": null,\n            \"restrictPaymentMethods\": false,\n            \"paymentMethods\": null,\n            \"platform\": null,\n            \"statementDescriptor\": null,\n            \"description\": null,\n            \"createCustomer\": false,\n            \"setDefaultPaymentMethod\": false,\n            \"customerReferenceId\": null,\n            \"customerId\": null,\n            \"recurrence\": null,\n            \"transactions\": [],\n            \"orderItems\": [],\n            \"isTokenPayment\": true,\n            \"paymentMethod\": null,\n            \"totalAuthorizedAmount\": 0,\n            \"totalCapturedAmount\": 0,\n            \"totalRefundedAmount\": 0,\n            \"orderSource\": \"GeideaGateway\",\n            \"paymentBrands\": [],\n            \"multiCurrency\": {\n                \"authCurrency\": \"SAR\",\n                \"authAmount\": 20.00,\n                \"settleCurrency\": \"SAR\",\n                \"settleAmount\": 20.00,\n                \"exchangeRate\": null,\n                \"exchangeFeePercentage\": null,\n                \"exchangeFeeAmount\": null\n            },\n            \"isTest\": true,\n            \"cashOnDelivery\": false,\n            \"amountToCollect\": null,\n            \"isDownPayment\": false,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null,\n            \"deviceId\": null,\n            \"gatewayDecision\": \"ContinueToPayer\",\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"customerPhoneNumber\": null,\n            \"customerPhoneCountryCode\": null,\n            \"createdDate\": \"2023-01-10T15:55:31.1823205\",\n            \"createdBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-10T15:55:31.8454835\",\n            \"updatedBy\": \"PGW\"\n        },\n        {\n            \"orderId\": \"9c7710c3-70af-4007-cb3b-08daefc61f2a\",\n            \"amount\": 500.00,\n            \"tipAmount\": 0.00,\n            \"convenienceFeeAmount\": 0.00,\n            \"totalAmount\": 500.00,\n            \"settleAmount\": 500.00,\n            \"currency\": \"SAR\",\n            \"settleCurrency\": \"SAR\",\n            \"language\": \"EN\",\n            \"detailedStatus\": \"Paid\",\n            \"status\": \"Success\",\n            \"threeDSecureId\": null,\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"parentOrderId\": \"6b4e256a-eeb5-49c4-5080-08daefc7eac1\",\n            \"merchantReferenceId\": null,\n            \"mcc\": null,\n            \"callbackUrl\": null,\n            \"customerEmail\": null,\n            \"billingAddress\": null,\n            \"shippingAddress\": null,\n            \"returnUrl\": null,\n            \"cardOnFile\": false,\n            \"tokenId\": \"09cae8c5-7f1b-45a7-1814-08dae3240197\",\n            \"initiatedBy\": \"Internet\",\n            \"agreementId\": null,\n            \"agreementType\": null,\n            \"paymentOperation\": \"Pay\",\n            \"custom\": null,\n            \"paymentIntent\": null,\n            \"restrictPaymentMethods\": false,\n            \"paymentMethods\": null,\n            \"platform\": null,\n            \"statementDescriptor\": null,\n            \"description\": null,\n            \"createCustomer\": false,\n            \"setDefaultPaymentMethod\": false,\n            \"customerReferenceId\": null,\n            \"customerId\": null,\n            \"recurrence\": null,\n            \"transactions\": [],\n            \"orderItems\": [],\n            \"isTokenPayment\": true,\n            \"paymentMethod\": null,\n            \"totalAuthorizedAmount\": 0,\n            \"totalCapturedAmount\": 0,\n            \"totalRefundedAmount\": 0,\n            \"orderSource\": \"GeideaGateway\",\n            \"paymentBrands\": [],\n            \"multiCurrency\": {\n                \"authCurrency\": \"SAR\",\n                \"authAmount\": 500.00,\n                \"settleCurrency\": \"SAR\",\n                \"settleAmount\": 500.00,\n                \"exchangeRate\": null,\n                \"exchangeFeePercentage\": null,\n                \"exchangeFeeAmount\": null\n            },\n            \"isTest\": true,\n            \"cashOnDelivery\": false,\n            \"amountToCollect\": null,\n            \"isDownPayment\": false,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null,\n            \"deviceId\": null,\n            \"gatewayDecision\": \"ContinueToPayer\",\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"customerPhoneNumber\": null,\n            \"customerPhoneCountryCode\": null,\n            \"createdDate\": \"2023-01-10T15:54:46.8023002\",\n            \"createdBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-10T15:54:48.1660289\",\n            \"updatedBy\": \"PGW\"\n        },\n        {\n            \"orderId\": \"6b4e256a-eeb5-49c4-5080-08daefc7eac1\",\n            \"amount\": 123.00,\n            \"tipAmount\": 0.00,\n            \"convenienceFeeAmount\": 0.00,\n            \"totalAmount\": 123.00,\n            \"settleAmount\": 123.00,\n            \"currency\": \"SAR\",\n            \"settleCurrency\": \"SAR\",\n            \"language\": \"en\",\n            \"detailedStatus\": \"Paid\",\n            \"status\": \"Success\",\n            \"threeDSecureId\": \"f3c61f02-5d17-433f-a8c6-08daefc7eac4\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"parentOrderId\": null,\n            \"merchantReferenceId\": null,\n            \"mcc\": null,\n            \"callbackUrl\": \"https://webhook.site/b64f56f2-9423-4368-9aa3-e2de7f7bae33\",\n            \"customerEmail\": null,\n            \"billingAddress\": null,\n            \"shippingAddress\": null,\n            \"returnUrl\": \"https://someurl.com\",\n            \"cardOnFile\": true,\n            \"tokenId\": \"09cae8c5-7f1b-45a7-1814-08dae3240197\",\n            \"initiatedBy\": \"Internet\",\n            \"agreementId\": null,\n            \"agreementType\": null,\n            \"paymentOperation\": \"Pay\",\n            \"custom\": null,\n            \"paymentIntent\": null,\n            \"restrictPaymentMethods\": false,\n            \"paymentMethods\": null,\n            \"platform\": null,\n            \"statementDescriptor\": null,\n            \"description\": null,\n            \"createCustomer\": false,\n            \"setDefaultPaymentMethod\": false,\n            \"customerReferenceId\": null,\n            \"customerId\": null,\n            \"recurrence\": null,\n            \"transactions\": [],\n            \"orderItems\": [],\n            \"isTokenPayment\": false,\n            \"paymentMethod\": null,\n            \"totalAuthorizedAmount\": 0,\n            \"totalCapturedAmount\": 0,\n            \"totalRefundedAmount\": 0,\n            \"orderSource\": \"GeideaGateway\",\n            \"paymentBrands\": [],\n            \"multiCurrency\": {\n                \"authCurrency\": \"SAR\",\n                \"authAmount\": 123.00,\n                \"settleCurrency\": \"SAR\",\n                \"settleAmount\": 123.00,\n                \"exchangeRate\": null,\n                \"exchangeFeePercentage\": null,\n                \"exchangeFeeAmount\": null\n            },\n            \"isTest\": true,\n            \"cashOnDelivery\": false,\n            \"amountToCollect\": null,\n            \"isDownPayment\": false,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null,\n            \"deviceId\": null,\n            \"gatewayDecision\": \"ContinueToPay\",\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"customerPhoneNumber\": null,\n            \"customerPhoneCountryCode\": null,\n            \"createdDate\": \"2023-01-10T15:36:39.3516107\",\n            \"createdBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-10T15:54:10.1427883\",\n            \"updatedBy\": \"PGW\"\n        },\n        {\n            \"orderId\": \"271a84af-143a-4f24-cb2f-08daefc61f2a\",\n            \"amount\": 500.00,\n            \"tipAmount\": 0.00,\n            \"convenienceFeeAmount\": 0.00,\n            \"totalAmount\": 500.00,\n            \"settleAmount\": 500.00,\n            \"currency\": \"SAR\",\n            \"settleCurrency\": \"SAR\",\n            \"language\": \"en\",\n            \"detailedStatus\": \"Paid\",\n            \"status\": \"Success\",\n            \"threeDSecureId\": \"5ca39338-0727-4029-25b1-08daefc5e5da\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"parentOrderId\": null,\n            \"merchantReferenceId\": null,\n            \"mcc\": null,\n            \"callbackUrl\": null,\n            \"customerEmail\": null,\n            \"billingAddress\": {\n                \"countryCode\": null,\n                \"street\": null,\n                \"city\": null,\n                \"postCode\": null\n            },\n            \"shippingAddress\": {\n                \"countryCode\": null,\n                \"street\": null,\n                \"city\": null,\n                \"postCode\": null\n            },\n            \"returnUrl\": null,\n            \"cardOnFile\": true,\n            \"tokenId\": \"fbc14bdd-4d0c-4cf3-1813-08dae3240197\",\n            \"initiatedBy\": \"Internet\",\n            \"agreementId\": null,\n            \"agreementType\": null,\n            \"paymentOperation\": \"Pay\",\n            \"custom\": null,\n            \"paymentIntent\": null,\n            \"restrictPaymentMethods\": true,\n            \"paymentMethods\": null,\n            \"platform\": null,\n            \"statementDescriptor\": null,\n            \"description\": null,\n            \"createCustomer\": false,\n            \"setDefaultPaymentMethod\": false,\n            \"customerReferenceId\": null,\n            \"customerId\": null,\n            \"recurrence\": null,\n            \"transactions\": [],\n            \"orderItems\": [],\n            \"isTokenPayment\": false,\n            \"paymentMethod\": null,\n            \"totalAuthorizedAmount\": 0,\n            \"totalCapturedAmount\": 0,\n            \"totalRefundedAmount\": 0,\n            \"orderSource\": \"GeideaGateway\",\n            \"paymentBrands\": [],\n            \"multiCurrency\": {\n                \"authCurrency\": \"SAR\",\n                \"authAmount\": 500.00,\n                \"settleCurrency\": \"SAR\",\n                \"settleAmount\": 500.00,\n                \"exchangeRate\": null,\n                \"exchangeFeePercentage\": null,\n                \"exchangeFeeAmount\": null\n            },\n            \"isTest\": true,\n            \"cashOnDelivery\": false,\n            \"amountToCollect\": null,\n            \"isDownPayment\": false,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null,\n            \"deviceId\": \"631b1f6d-f718-457b-f313-08daf0306be9\",\n            \"gatewayDecision\": \"ContinueToPay\",\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"customerPhoneNumber\": null,\n            \"customerPhoneCountryCode\": null,\n            \"createdDate\": \"2023-01-10T15:31:32.0182143\",\n            \"createdBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-10T15:32:29.6613388\",\n            \"updatedBy\": \"PGW\"\n        },\n        {\n            \"orderId\": \"eda8eb60-b50b-4644-4d66-08daefc7eac1\",\n            \"amount\": 500.00,\n            \"tipAmount\": 0.00,\n            \"convenienceFeeAmount\": 0.00,\n            \"totalAmount\": 500.00,\n            \"settleAmount\": 500.00,\n            \"currency\": \"SAR\",\n            \"settleCurrency\": \"SAR\",\n            \"language\": \"en\",\n            \"detailedStatus\": \"Paid\",\n            \"status\": \"Success\",\n            \"threeDSecureId\": \"e01731af-7bbb-4791-a337-08daefc7eac4\",\n            \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n            \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n            \"parentOrderId\": null,\n            \"merchantReferenceId\": null,\n            \"mcc\": null,\n            \"callbackUrl\": null,\n            \"customerEmail\": null,\n            \"billingAddress\": {\n                \"countryCode\": null,\n                \"street\": null,\n                \"city\": null,\n                \"postCode\": null\n            },\n            \"shippingAddress\": {\n                \"countryCode\": null,\n                \"street\": null,\n                \"city\": null,\n                \"postCode\": null\n            },\n            \"returnUrl\": null,\n            \"cardOnFile\": false,\n            \"tokenId\": null,\n            \"initiatedBy\": \"Internet\",\n            \"agreementId\": null,\n            \"agreementType\": null,\n            \"paymentOperation\": \"Pay\",\n            \"custom\": null,\n            \"paymentIntent\": null,\n            \"restrictPaymentMethods\": true,\n            \"paymentMethods\": null,\n            \"platform\": null,\n            \"statementDescriptor\": null,\n            \"description\": null,\n            \"createCustomer\": false,\n            \"setDefaultPaymentMethod\": false,\n            \"customerReferenceId\": null,\n            \"customerId\": null,\n            \"recurrence\": null,\n            \"transactions\": [],\n            \"orderItems\": [],\n            \"isTokenPayment\": false,\n            \"paymentMethod\": null,\n            \"totalAuthorizedAmount\": 0,\n            \"totalCapturedAmount\": 0,\n            \"totalRefundedAmount\": 0,\n            \"orderSource\": \"GeideaGateway\",\n            \"paymentBrands\": [],\n            \"multiCurrency\": {\n                \"authCurrency\": \"SAR\",\n                \"authAmount\": 500.00,\n                \"settleCurrency\": \"SAR\",\n                \"settleAmount\": 500.00,\n                \"exchangeRate\": null,\n                \"exchangeFeePercentage\": null,\n                \"exchangeFeeAmount\": null\n            },\n            \"isTest\": true,\n            \"cashOnDelivery\": false,\n            \"amountToCollect\": null,\n            \"isDownPayment\": false,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null,\n            \"deviceId\": \"14b90417-2522-4479-4b5b-08da6a10e762\",\n            \"gatewayDecision\": \"ContinueToPay\",\n            \"subscriptionId\": null,\n            \"subscriptionOccurrenceId\": null,\n            \"customerPhoneNumber\": null,\n            \"customerPhoneCountryCode\": null,\n            \"createdDate\": \"2023-01-09T21:26:08.8147647\",\n            \"createdBy\": \"PGW\",\n            \"updatedDate\": \"2023-01-09T21:27:36.5605554\",\n            \"updatedBy\": \"PGW\"\n        }\n    ],\n    \"totalCount\": 5,\n    \"totalAmount\": 0,\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orders": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "orderId": {
                            "type": "string",
                            "example": "80ff8b91-cace-4a94-508e-08daefc7eac1"
                          },
                          "amount": {
                            "type": "integer",
                            "example": 20,
                            "default": 0
                          },
                          "tipAmount": {
                            "type": "integer",
                            "example": 0,
                            "default": 0
                          },
                          "convenienceFeeAmount": {
                            "type": "integer",
                            "example": 0,
                            "default": 0
                          },
                          "totalAmount": {
                            "type": "integer",
                            "example": 20,
                            "default": 0
                          },
                          "settleAmount": {
                            "type": "integer",
                            "example": 20,
                            "default": 0
                          },
                          "currency": {
                            "type": "string",
                            "example": "SAR"
                          },
                          "settleCurrency": {
                            "type": "string",
                            "example": "SAR"
                          },
                          "language": {
                            "type": "string",
                            "example": "EN"
                          },
                          "detailedStatus": {
                            "type": "string",
                            "example": "Paid"
                          },
                          "status": {
                            "type": "string",
                            "example": "Success"
                          },
                          "threeDSecureId": {},
                          "merchantId": {
                            "type": "string",
                            "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                          },
                          "merchantPublicKey": {
                            "type": "string",
                            "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                          },
                          "parentOrderId": {
                            "type": "string",
                            "example": "6b4e256a-eeb5-49c4-5080-08daefc7eac1"
                          },
                          "merchantReferenceId": {},
                          "mcc": {},
                          "callbackUrl": {},
                          "customerEmail": {},
                          "billingAddress": {},
                          "shippingAddress": {},
                          "returnUrl": {},
                          "cardOnFile": {
                            "type": "boolean",
                            "example": false,
                            "default": true
                          },
                          "tokenId": {
                            "type": "string",
                            "example": "09cae8c5-7f1b-45a7-1814-08dae3240197"
                          },
                          "initiatedBy": {
                            "type": "string",
                            "example": "Internet"
                          },
                          "agreementId": {},
                          "agreementType": {},
                          "paymentOperation": {
                            "type": "string",
                            "example": "Pay"
                          },
                          "custom": {},
                          "paymentIntent": {},
                          "restrictPaymentMethods": {
                            "type": "boolean",
                            "example": false,
                            "default": true
                          },
                          "paymentMethods": {},
                          "platform": {},
                          "statementDescriptor": {},
                          "description": {},
                          "createCustomer": {
                            "type": "boolean",
                            "example": false,
                            "default": true
                          },
                          "setDefaultPaymentMethod": {
                            "type": "boolean",
                            "example": false,
                            "default": true
                          },
                          "customerReferenceId": {},
                          "customerId": {},
                          "recurrence": {},
                          "transactions": {
                            "type": "array"
                          },
                          "orderItems": {
                            "type": "array"
                          },
                          "isTokenPayment": {
                            "type": "boolean",
                            "example": true,
                            "default": true
                          },
                          "paymentMethod": {},
                          "totalAuthorizedAmount": {
                            "type": "integer",
                            "example": 0,
                            "default": 0
                          },
                          "totalCapturedAmount": {
                            "type": "integer",
                            "example": 0,
                            "default": 0
                          },
                          "totalRefundedAmount": {
                            "type": "integer",
                            "example": 0,
                            "default": 0
                          },
                          "orderSource": {
                            "type": "string",
                            "example": "GeideaGateway"
                          },
                          "paymentBrands": {
                            "type": "array"
                          },
                          "multiCurrency": {
                            "type": "object",
                            "properties": {
                              "authCurrency": {
                                "type": "string",
                                "example": "SAR"
                              },
                              "authAmount": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "settleCurrency": {
                                "type": "string",
                                "example": "SAR"
                              },
                              "settleAmount": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "exchangeRate": {},
                              "exchangeFeePercentage": {},
                              "exchangeFeeAmount": {}
                            }
                          },
                          "isTest": {
                            "type": "boolean",
                            "example": true,
                            "default": true
                          },
                          "cashOnDelivery": {
                            "type": "boolean",
                            "example": false,
                            "default": true
                          },
                          "amountToCollect": {},
                          "isDownPayment": {
                            "type": "boolean",
                            "example": false,
                            "default": true
                          },
                          "exchangeRate": {},
                          "exchangeFeePercentage": {},
                          "exchangeFeeAmount": {},
                          "deviceId": {},
                          "gatewayDecision": {
                            "type": "string",
                            "example": "ContinueToPayer"
                          },
                          "subscriptionId": {},
                          "subscriptionOccurrenceId": {},
                          "customerPhoneNumber": {},
                          "customerPhoneCountryCode": {},
                          "createdDate": {
                            "type": "string",
                            "example": "2023-01-10T15:55:31.1823205"
                          },
                          "createdBy": {
                            "type": "string",
                            "example": "PGW"
                          },
                          "updatedDate": {
                            "type": "string",
                            "example": "2023-01-10T15:55:31.8454835"
                          },
                          "updatedBy": {
                            "type": "string",
                            "example": "PGW"
                          }
                        }
                      }
                    },
                    "totalCount": {
                      "type": "integer",
                      "example": 5,
                      "default": 0
                    },
                    "totalAmount": {
                      "type": "integer",
                      "example": 0,
                      "default": 0
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-a306d33cb2c8075a0d4722d397014b0d-db3b29d705bf2d63-01\",\n    \"errors\": {\n        \"Take\": [\n            \"The value '' is invalid.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-a306d33cb2c8075a0d4722d397014b0d-db3b29d705bf2d63-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "Take": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "The value '' is invalid."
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/get-order-by-id-1.md -->

---
updatedAt: 2025-06-25T21:45:33.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Fetch Transaction or Order

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Transaction Management",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v1/direct/order/{orderId}": {
      "get": {
        "summary": "Fetch Transaction or Order",
        "description": "",
        "operationId": "get-order-by-id",
        "parameters": [
          {
            "name": "orderId",
            "in": "path",
            "description": "Unique ID for the order. If orderId is not provided, then all orders for the merchant account are returned in the response.",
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
                    "value": "{\n    \"order\": {\n        \"orderId\": \"79eb2427-49fe-427e-79b3-08db080e276f\",\n        \"amount\": 20.00,\n        \"tipAmount\": 0.00,\n        \"convenienceFeeAmount\": 0.00,\n        \"totalAmount\": 20.00,\n        \"settleAmount\": 20.00,\n        \"currency\": \"SAR\",\n        \"settleCurrency\": \"SAR\",\n        \"language\": \"en\",\n        \"detailedStatus\": \"OrderFailed\",\n        \"status\": \"Failed\",\n        \"threeDSecureId\": \"552e17c6-ef87-451d-1021-08db080d001e\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"parentOrderId\": null,\n        \"merchantReferenceId\": \"string\",\n        \"mcc\": null,\n        \"callbackUrl\": \"https://some-return-url.com\",\n        \"customerEmail\": null,\n        \"billingAddress\": {\n            \"countryCode\": \"IND\",\n            \"street\": \"Street 1\",\n            \"city\": \"Hyderabad\",\n            \"postCode\": \"500081\"\n        },\n        \"shippingAddress\": {\n            \"countryCode\": \"IND\",\n            \"street\": \"Street 1\",\n            \"city\": \"Hyderabad\",\n            \"postCode\": \"500081\"\n        },\n        \"returnUrl\": \"https://some-return-url.com\",\n        \"cardOnFile\": true,\n        \"tokenId\": null,\n        \"initiatedBy\": \"Internet\",\n        \"agreementId\": \"PG231\",\n        \"agreementType\": \"Recurring\",\n        \"paymentOperation\": \"Pay\",\n        \"custom\": \"Payment for Subscription\",\n        \"paymentIntent\": null,\n        \"restrictPaymentMethods\": true,\n        \"paymentMethods\": null,\n        \"platform\": {\n            \"integrationType\": \"API integration\",\n            \"name\": \"GPG\",\n            \"version\": \"2.0.9\",\n            \"pluginVersion\": \"0.1.1\",\n            \"partnerId\": \"G25021\"\n        },\n        \"statementDescriptor\": {\n            \"name\": \"Electronics\",\n            \"phone\": \"8123456789\"\n        },\n        \"description\": \"Payment for electronics\",\n        \"createCustomer\": false,\n        \"setDefaultPaymentMethod\": true,\n        \"customerReferenceId\": \"string\",\n        \"customerId\": \"3fa85f64-5717-4562-b3fc-2c963f66afa6\",\n        \"recurrence\": {\n            \"recurrenceId\": \"26bb404f-7e10-4ccc-98c7-08db0ab244d3\",\n            \"orderId\": \"79eb2427-49fe-427e-79b3-08db080e276f\",\n            \"amount\": 10.00,\n            \"currency\": \"SAR\",\n            \"cycleInterval\": \"Day\",\n            \"cycleFrequency\": 2,\n            \"numberOfPayments\": 2,\n            \"startDate\": \"2023-02-13T00:00:00\",\n            \"endDate\": \"2023-02-24T00:00:00\",\n            \"minimumDaysBetweenPayments\": 5,\n            \"description\": \"For Subscription ID - Appu Tech\",\n            \"createdDate\": \"0001-01-01T00:00:00\",\n            \"createdBy\": \"\",\n            \"updatedDate\": null,\n            \"updatedBy\": null\n        },\n        \"transactions\": [\n            {\n                \"transactionId\": \"552e17c6-ef87-451d-1021-08db080d001e\",\n                \"type\": \"Authentication\",\n                \"status\": \"Failed\",\n                \"amount\": 20.00,\n                \"currency\": \"SAR\",\n                \"source\": \"HPP\",\n                \"authorizationCode\": null,\n                \"rrn\": null,\n                \"stan\": null,\n                \"paymentMethod\": {\n                    \"type\": \"Card\",\n                    \"brand\": \"visa\",\n                    \"cardholderName\": \"Name\",\n                    \"maskedCardNumber\": \"495530******2083\",\n                    \"wallet\": null,\n                    \"expiryDate\": {\n                        \"month\": 11,\n                        \"year\": 23\n                    },\n                    \"sameBank\": false,\n                    \"issuingCountry\": \"USA\",\n                    \"fundingType\": \"CREDIT\",\n                    \"issuingBank\": null,\n                    \"cardCategory\": \"\"\n                },\n                \"codes\": {\n                    \"acquirerCode\": null,\n                    \"acquirerMessage\": null,\n                    \"responseCode\": \"100\",\n                    \"responseMessage\": \"General error\",\n                    \"detailedResponseCode\": \"999\",\n                    \"detailedResponseMessage\": \"Transaction could not be completed due to invalid request\"\n                },\n                \"authenticationDetails\": null,\n                \"postilionDetails\": null,\n                \"terminalDetails\": null,\n                \"meezaDetails\": null,\n                \"bnplDetails\": null,\n                \"bankInstallmentDetails\": null,\n                \"correlationId\": \"6aa71e53-9463-4da6-9e52-ef583c0495a8\",\n                \"parentTransactionId\": null,\n                \"paymentAttemptId\": null,\n                \"acquirer\": null,\n                \"authorizationResponse\": null,\n                \"madaDetails\": null,\n                \"createdDate\": \"2023-02-13T06:33:53.4240553\",\n                \"createdBy\": \"PGW\",\n                \"updatedDate\": \"2023-02-13T06:36:18.1177687\",\n                \"updatedBy\": \"PGW\"\n            }\n        ],\n        \"orderItems\": [],\n        \"isTokenPayment\": false,\n        \"paymentMethod\": {\n            \"type\": \"Card\",\n            \"brand\": \"visa\",\n            \"cardholderName\": \"Name\",\n            \"maskedCardNumber\": \"495530******2083\",\n            \"wallet\": null,\n            \"expiryDate\": {\n                \"month\": 11,\n                \"year\": 23\n            },\n            \"sameBank\": false,\n            \"issuingCountry\": \"USA\",\n            \"fundingType\": \"CREDIT\",\n            \"issuingBank\": null,\n            \"cardCategory\": \"\"\n        },\n        \"totalAuthorizedAmount\": 0,\n        \"totalCapturedAmount\": 0,\n        \"totalRefundedAmount\": 0,\n        \"orderSource\": \"GeideaGateway\",\n        \"paymentBrands\": [\n            \"visa\"\n        ],\n        \"multiCurrency\": {\n            \"authCurrency\": \"SAR\",\n            \"authAmount\": 20.00,\n            \"settleCurrency\": \"SAR\",\n            \"settleAmount\": 20.00,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null\n        },\n        \"isTest\": true,\n        \"cashOnDelivery\": false,\n        \"amountToCollect\": null,\n        \"isDownPayment\": false,\n        \"exchangeRate\": null,\n        \"exchangeFeePercentage\": null,\n        \"exchangeFeeAmount\": null,\n        \"deviceId\": \"deea6803-3360-4b65-c3c3-08db0a88a53d\",\n        \"gatewayDecision\": \"Reject\",\n        \"subscriptionId\": \"3fa85f64-5717-4562-b3fc-2c963f66afa6\",\n        \"subscriptionOccurrenceId\": null,\n        \"customerPhoneNumber\": null,\n        \"customerPhoneCountryCode\": null,\n        \"createdDate\": \"2023-02-13T06:33:53.4240553\",\n        \"createdBy\": \"PGW\",\n        \"updatedDate\": \"2023-02-13T06:52:01.1934668\",\n        \"updatedBy\": \"PGW\"\n    },\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "order": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "string",
                          "example": "79eb2427-49fe-427e-79b3-08db080e276f"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 20,
                          "default": 0
                        },
                        "tipAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "convenienceFeeAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalAmount": {
                          "type": "integer",
                          "example": 20,
                          "default": 0
                        },
                        "settleAmount": {
                          "type": "integer",
                          "example": 20,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "settleCurrency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "language": {
                          "type": "string",
                          "example": "en"
                        },
                        "detailedStatus": {
                          "type": "string",
                          "example": "OrderFailed"
                        },
                        "status": {
                          "type": "string",
                          "example": "Failed"
                        },
                        "threeDSecureId": {
                          "type": "string",
                          "example": "552e17c6-ef87-451d-1021-08db080d001e"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "parentOrderId": {},
                        "merchantReferenceId": {
                          "type": "string",
                          "example": "string"
                        },
                        "mcc": {},
                        "callbackUrl": {
                          "type": "string",
                          "example": "https://some-return-url.com"
                        },
                        "customerEmail": {},
                        "billingAddress": {
                          "type": "object",
                          "properties": {
                            "countryCode": {
                              "type": "string",
                              "example": "IND"
                            },
                            "street": {
                              "type": "string",
                              "example": "Street 1"
                            },
                            "city": {
                              "type": "string",
                              "example": "Hyderabad"
                            },
                            "postCode": {
                              "type": "string",
                              "example": "500081"
                            }
                          }
                        },
                        "shippingAddress": {
                          "type": "object",
                          "properties": {
                            "countryCode": {
                              "type": "string",
                              "example": "IND"
                            },
                            "street": {
                              "type": "string",
                              "example": "Street 1"
                            },
                            "city": {
                              "type": "string",
                              "example": "Hyderabad"
                            },
                            "postCode": {
                              "type": "string",
                              "example": "500081"
                            }
                          }
                        },
                        "returnUrl": {
                          "type": "string",
                          "example": "https://some-return-url.com"
                        },
                        "cardOnFile": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "tokenId": {},
                        "initiatedBy": {
                          "type": "string",
                          "example": "Internet"
                        },
                        "agreementId": {
                          "type": "string",
                          "example": "PG231"
                        },
                        "agreementType": {
                          "type": "string",
                          "example": "Recurring"
                        },
                        "paymentOperation": {
                          "type": "string",
                          "example": "Pay"
                        },
                        "custom": {
                          "type": "string",
                          "example": "Payment for Subscription"
                        },
                        "paymentIntent": {},
                        "restrictPaymentMethods": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "paymentMethods": {},
                        "platform": {
                          "type": "object",
                          "properties": {
                            "integrationType": {
                              "type": "string",
                              "example": "API integration"
                            },
                            "name": {
                              "type": "string",
                              "example": "GPG"
                            },
                            "version": {
                              "type": "string",
                              "example": "2.0.9"
                            },
                            "pluginVersion": {
                              "type": "string",
                              "example": "0.1.1"
                            },
                            "partnerId": {
                              "type": "string",
                              "example": "G25021"
                            }
                          }
                        },
                        "statementDescriptor": {
                          "type": "object",
                          "properties": {
                            "name": {
                              "type": "string",
                              "example": "Electronics"
                            },
                            "phone": {
                              "type": "string",
                              "example": "8123456789"
                            }
                          }
                        },
                        "description": {
                          "type": "string",
                          "example": "Payment for electronics"
                        },
                        "createCustomer": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "setDefaultPaymentMethod": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "customerReferenceId": {
                          "type": "string",
                          "example": "string"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
                        },
                        "recurrence": {
                          "type": "object",
                          "properties": {
                            "recurrenceId": {
                              "type": "string",
                              "example": "26bb404f-7e10-4ccc-98c7-08db0ab244d3"
                            },
                            "orderId": {
                              "type": "string",
                              "example": "79eb2427-49fe-427e-79b3-08db080e276f"
                            },
                            "amount": {
                              "type": "integer",
                              "example": 10,
                              "default": 0
                            },
                            "currency": {
                              "type": "string",
                              "example": "SAR"
                            },
                            "cycleInterval": {
                              "type": "string",
                              "example": "Day"
                            },
                            "cycleFrequency": {
                              "type": "integer",
                              "example": 2,
                              "default": 0
                            },
                            "numberOfPayments": {
                              "type": "integer",
                              "example": 2,
                              "default": 0
                            },
                            "startDate": {
                              "type": "string",
                              "example": "2023-02-13T00:00:00"
                            },
                            "endDate": {
                              "type": "string",
                              "example": "2023-02-24T00:00:00"
                            },
                            "minimumDaysBetweenPayments": {
                              "type": "integer",
                              "example": 5,
                              "default": 0
                            },
                            "description": {
                              "type": "string",
                              "example": "For Subscription ID - Appu Tech"
                            },
                            "createdDate": {
                              "type": "string",
                              "example": "0001-01-01T00:00:00"
                            },
                            "createdBy": {
                              "type": "string",
                              "example": ""
                            },
                            "updatedDate": {},
                            "updatedBy": {}
                          }
                        },
                        "transactions": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "transactionId": {
                                "type": "string",
                                "example": "552e17c6-ef87-451d-1021-08db080d001e"
                              },
                              "type": {
                                "type": "string",
                                "example": "Authentication"
                              },
                              "status": {
                                "type": "string",
                                "example": "Failed"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "currency": {
                                "type": "string",
                                "example": "SAR"
                              },
                              "source": {
                                "type": "string",
                                "example": "HPP"
                              },
                              "authorizationCode": {},
                              "rrn": {},
                              "stan": {},
                              "paymentMethod": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string",
                                    "example": "Card"
                                  },
                                  "brand": {
                                    "type": "string",
                                    "example": "visa"
                                  },
                                  "cardholderName": {
                                    "type": "string",
                                    "example": "Name"
                                  },
                                  "maskedCardNumber": {
                                    "type": "string",
                                    "example": "495530******2083"
                                  },
                                  "wallet": {},
                                  "expiryDate": {
                                    "type": "object",
                                    "properties": {
                                      "month": {
                                        "type": "integer",
                                        "example": 11,
                                        "default": 0
                                      },
                                      "year": {
                                        "type": "integer",
                                        "example": 23,
                                        "default": 0
                                      }
                                    }
                                  },
                                  "sameBank": {
                                    "type": "boolean",
                                    "example": false,
                                    "default": true
                                  },
                                  "issuingCountry": {
                                    "type": "string",
                                    "example": "USA"
                                  },
                                  "fundingType": {
                                    "type": "string",
                                    "example": "CREDIT"
                                  },
                                  "issuingBank": {},
                                  "cardCategory": {
                                    "type": "string",
                                    "example": ""
                                  }
                                }
                              },
                              "codes": {
                                "type": "object",
                                "properties": {
                                  "acquirerCode": {},
                                  "acquirerMessage": {},
                                  "responseCode": {
                                    "type": "string",
                                    "example": "100"
                                  },
                                  "responseMessage": {
                                    "type": "string",
                                    "example": "General error"
                                  },
                                  "detailedResponseCode": {
                                    "type": "string",
                                    "example": "999"
                                  },
                                  "detailedResponseMessage": {
                                    "type": "string",
                                    "example": "Transaction could not be completed due to invalid request"
                                  }
                                }
                              },
                              "authenticationDetails": {},
                              "postilionDetails": {},
                              "terminalDetails": {},
                              "meezaDetails": {},
                              "bnplDetails": {},
                              "bankInstallmentDetails": {},
                              "correlationId": {
                                "type": "string",
                                "example": "6aa71e53-9463-4da6-9e52-ef583c0495a8"
                              },
                              "parentTransactionId": {},
                              "paymentAttemptId": {},
                              "acquirer": {},
                              "authorizationResponse": {},
                              "madaDetails": {},
                              "createdDate": {
                                "type": "string",
                                "example": "2023-02-13T06:33:53.4240553"
                              },
                              "createdBy": {
                                "type": "string",
                                "example": "PGW"
                              },
                              "updatedDate": {
                                "type": "string",
                                "example": "2023-02-13T06:36:18.1177687"
                              },
                              "updatedBy": {
                                "type": "string",
                                "example": "PGW"
                              }
                            }
                          }
                        },
                        "orderItems": {
                          "type": "array"
                        },
                        "isTokenPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "paymentMethod": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Card"
                            },
                            "brand": {
                              "type": "string",
                              "example": "visa"
                            },
                            "cardholderName": {
                              "type": "string",
                              "example": "Name"
                            },
                            "maskedCardNumber": {
                              "type": "string",
                              "example": "495530******2083"
                            },
                            "wallet": {},
                            "expiryDate": {
                              "type": "object",
                              "properties": {
                                "month": {
                                  "type": "integer",
                                  "example": 11,
                                  "default": 0
                                },
                                "year": {
                                  "type": "integer",
                                  "example": 23,
                                  "default": 0
                                }
                              }
                            },
                            "sameBank": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "issuingCountry": {
                              "type": "string",
                              "example": "USA"
                            },
                            "fundingType": {
                              "type": "string",
                              "example": "CREDIT"
                            },
                            "issuingBank": {},
                            "cardCategory": {
                              "type": "string",
                              "example": ""
                            }
                          }
                        },
                        "totalAuthorizedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalCapturedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalRefundedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "orderSource": {
                          "type": "string",
                          "example": "GeideaGateway"
                        },
                        "paymentBrands": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "visa"
                          }
                        },
                        "multiCurrency": {
                          "type": "object",
                          "properties": {
                            "authCurrency": {
                              "type": "string",
                              "example": "SAR"
                            },
                            "authAmount": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "settleCurrency": {
                              "type": "string",
                              "example": "SAR"
                            },
                            "settleAmount": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "exchangeRate": {},
                            "exchangeFeePercentage": {},
                            "exchangeFeeAmount": {}
                          }
                        },
                        "isTest": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "cashOnDelivery": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amountToCollect": {},
                        "isDownPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "exchangeRate": {},
                        "exchangeFeePercentage": {},
                        "exchangeFeeAmount": {},
                        "deviceId": {
                          "type": "string",
                          "example": "deea6803-3360-4b65-c3c3-08db0a88a53d"
                        },
                        "gatewayDecision": {
                          "type": "string",
                          "example": "Reject"
                        },
                        "subscriptionId": {
                          "type": "string",
                          "example": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
                        },
                        "subscriptionOccurrenceId": {},
                        "customerPhoneNumber": {},
                        "customerPhoneCountryCode": {},
                        "createdDate": {
                          "type": "string",
                          "example": "2023-02-13T06:33:53.4240553"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "PGW"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-02-13T06:52:01.1934668"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "PGW"
                        }
                      }
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-df077140465e6097ae655b57d6d80193-b92b059eeeffc8fb-01\",\n    \"errors\": {\n        \"orderId\": [\n            \"The value '79eb2427-49fe-427e-79b3-08db080e27' is not valid.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-df077140465e6097ae655b57d6d80193-b92b059eeeffc8fb-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "The value '79eb2427-49fe-427e-79b3-08db080e27' is not valid."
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/retrieve-token-1.md -->

---
updatedAt: 2025-06-25T21:45:35.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Retrieve Token

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Transaction Management",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v1/direct/token/{tokenId}": {
      "get": {
        "summary": "Retrieve Token",
        "description": "",
        "operationId": "retrieve-token",
        "parameters": [
          {
            "name": "tokenId",
            "in": "path",
            "description": "Token ID of instrument",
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
                    "value": "{\n    \"orderId\": null,\n    \"responseMessage\": \"Tokenized payment failed\",\n    \"detailedResponseMessage\": \"Invalid token\",\n    \"language\": \"EN\",\n    \"responseCode\": \"750\",\n    \"detailedResponseCode\": \"002\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "orderId": {},
                    "responseMessage": {
                      "type": "string",
                      "example": "Tokenized payment failed"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "Invalid token"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "750"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "002"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-510315c07fb069bd725ee5f803157ba2-28f9efcc1253ace8-01\",\n    \"errors\": {\n        \"tokenId\": [\n            \"The value '9e9be157-40e7-476d-a8ea-8b5a81176c' is not valid.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-510315c07fb069bd725ee5f803157ba2-28f9efcc1253ace8-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "tokenId": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "The value '9e9be157-40e7-476d-a8ea-8b5a81176c' is not valid."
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/deletetoken.md -->

---
updatedAt: 2026-07-21T09:43:08.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Delete Token

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Pay By Invoice (KSA)",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v1/direct/token/delete/{tokenID}": {
      "delete": {
        "summary": "Delete Token",
        "description": "",
        "operationId": "delete-payment-invoice-1",
        "parameters": [
          {
            "in": "path",
            "name": "tokenID",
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
                    "value": "{\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
        "x-internal": false
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/fetch-transaction-or-order-by-merchant-reference-1.md -->

---
updatedAt: 2025-06-25T21:45:34.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Fetch Transaction or Order by Merchant Reference Id

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Transaction Management",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.merchant.geidea.net",
      "description": "Egypt - Production"
    },
    {
      "url": "https://api.geidea.ae",
      "description": "UAE - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v1/direct/order?MerchantReferenceId={MerchantReferenceId}": {
      "get": {
        "summary": "Fetch Transaction or Order by Merchant Reference Id",
        "description": "",
        "operationId": "fetch-transaction-or-order-by-merchant-reference",
        "parameters": [
          {
            "name": "MerchantReferenceId",
            "in": "path",
            "description": "Unique reference ID provided by the merchant when the order is created.",
            "schema": {
              "type": "string",
              "default": "MECH9s89"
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
                    "value": "{\n    \"order\": {\n        \"orderId\": \"79eb2427-49fe-427e-79b3-08db080e276f\",\n        \"amount\": 20.00,\n        \"tipAmount\": 0.00,\n        \"convenienceFeeAmount\": 0.00,\n        \"totalAmount\": 20.00,\n        \"settleAmount\": 20.00,\n        \"currency\": \"SAR\",\n        \"settleCurrency\": \"SAR\",\n        \"language\": \"en\",\n        \"detailedStatus\": \"OrderFailed\",\n        \"status\": \"Failed\",\n        \"threeDSecureId\": \"552e17c6-ef87-451d-1021-08db080d001e\",\n        \"merchantId\": \"e80ece7e-fb2a-4c0b-de94-08d8a29a107b\",\n        \"merchantPublicKey\": \"a087f4ca-9890-407b-9c2f-7630836cc020\",\n        \"parentOrderId\": null,\n        \"merchantReferenceId\": \"string\",\n        \"mcc\": null,\n        \"callbackUrl\": \"https://some-return-url.com\",\n        \"customerEmail\": null,\n        \"billingAddress\": {\n            \"countryCode\": \"IND\",\n            \"street\": \"Street 1\",\n            \"city\": \"Hyderabad\",\n            \"postCode\": \"500081\"\n        },\n        \"shippingAddress\": {\n            \"countryCode\": \"IND\",\n            \"street\": \"Street 1\",\n            \"city\": \"Hyderabad\",\n            \"postCode\": \"500081\"\n        },\n        \"returnUrl\": \"https://some-return-url.com\",\n        \"cardOnFile\": true,\n        \"tokenId\": null,\n        \"initiatedBy\": \"Internet\",\n        \"agreementId\": \"PG231\",\n        \"agreementType\": \"Recurring\",\n        \"paymentOperation\": \"Pay\",\n        \"custom\": \"Payment for Subscription\",\n        \"paymentIntent\": null,\n        \"restrictPaymentMethods\": true,\n        \"paymentMethods\": null,\n        \"platform\": {\n            \"integrationType\": \"API integration\",\n            \"name\": \"GPG\",\n            \"version\": \"2.0.9\",\n            \"pluginVersion\": \"0.1.1\",\n            \"partnerId\": \"G25021\"\n        },\n        \"statementDescriptor\": {\n            \"name\": \"Electronics\",\n            \"phone\": \"8123456789\"\n        },\n        \"description\": \"Payment for electronics\",\n        \"createCustomer\": false,\n        \"setDefaultPaymentMethod\": true,\n        \"customerReferenceId\": \"string\",\n        \"customerId\": \"3fa85f64-5717-4562-b3fc-2c963f66afa6\",\n        \"recurrence\": {\n            \"recurrenceId\": \"26bb404f-7e10-4ccc-98c7-08db0ab244d3\",\n            \"orderId\": \"79eb2427-49fe-427e-79b3-08db080e276f\",\n            \"amount\": 10.00,\n            \"currency\": \"SAR\",\n            \"cycleInterval\": \"Day\",\n            \"cycleFrequency\": 2,\n            \"numberOfPayments\": 2,\n            \"startDate\": \"2023-02-13T00:00:00\",\n            \"endDate\": \"2023-02-24T00:00:00\",\n            \"minimumDaysBetweenPayments\": 5,\n            \"description\": \"For Subscription ID - Appu Tech\",\n            \"createdDate\": \"0001-01-01T00:00:00\",\n            \"createdBy\": \"\",\n            \"updatedDate\": null,\n            \"updatedBy\": null\n        },\n        \"transactions\": [\n            {\n                \"transactionId\": \"552e17c6-ef87-451d-1021-08db080d001e\",\n                \"type\": \"Authentication\",\n                \"status\": \"Failed\",\n                \"amount\": 20.00,\n                \"currency\": \"SAR\",\n                \"source\": \"HPP\",\n                \"authorizationCode\": null,\n                \"rrn\": null,\n                \"stan\": null,\n                \"paymentMethod\": {\n                    \"type\": \"Card\",\n                    \"brand\": \"visa\",\n                    \"cardholderName\": \"Name\",\n                    \"maskedCardNumber\": \"495530******2083\",\n                    \"wallet\": null,\n                    \"expiryDate\": {\n                        \"month\": 11,\n                        \"year\": 23\n                    },\n                    \"sameBank\": false,\n                    \"issuingCountry\": \"USA\",\n                    \"fundingType\": \"CREDIT\",\n                    \"issuingBank\": null,\n                    \"cardCategory\": \"\"\n                },\n                \"codes\": {\n                    \"acquirerCode\": null,\n                    \"acquirerMessage\": null,\n                    \"responseCode\": \"100\",\n                    \"responseMessage\": \"General error\",\n                    \"detailedResponseCode\": \"999\",\n                    \"detailedResponseMessage\": \"Transaction could not be completed due to invalid request\"\n                },\n                \"authenticationDetails\": null,\n                \"postilionDetails\": null,\n                \"terminalDetails\": null,\n                \"meezaDetails\": null,\n                \"bnplDetails\": null,\n                \"bankInstallmentDetails\": null,\n                \"correlationId\": \"6aa71e53-9463-4da6-9e52-ef583c0495a8\",\n                \"parentTransactionId\": null,\n                \"paymentAttemptId\": null,\n                \"acquirer\": null,\n                \"authorizationResponse\": null,\n                \"madaDetails\": null,\n                \"createdDate\": \"2023-02-13T06:33:53.4240553\",\n                \"createdBy\": \"PGW\",\n                \"updatedDate\": \"2023-02-13T06:36:18.1177687\",\n                \"updatedBy\": \"PGW\"\n            }\n        ],\n        \"orderItems\": [],\n        \"isTokenPayment\": false,\n        \"paymentMethod\": {\n            \"type\": \"Card\",\n            \"brand\": \"visa\",\n            \"cardholderName\": \"Name\",\n            \"maskedCardNumber\": \"495530******2083\",\n            \"wallet\": null,\n            \"expiryDate\": {\n                \"month\": 11,\n                \"year\": 23\n            },\n            \"sameBank\": false,\n            \"issuingCountry\": \"USA\",\n            \"fundingType\": \"CREDIT\",\n            \"issuingBank\": null,\n            \"cardCategory\": \"\"\n        },\n        \"totalAuthorizedAmount\": 0,\n        \"totalCapturedAmount\": 0,\n        \"totalRefundedAmount\": 0,\n        \"orderSource\": \"GeideaGateway\",\n        \"paymentBrands\": [\n            \"visa\"\n        ],\n        \"multiCurrency\": {\n            \"authCurrency\": \"SAR\",\n            \"authAmount\": 20.00,\n            \"settleCurrency\": \"SAR\",\n            \"settleAmount\": 20.00,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null\n        },\n        \"isTest\": true,\n        \"cashOnDelivery\": false,\n        \"amountToCollect\": null,\n        \"isDownPayment\": false,\n        \"exchangeRate\": null,\n        \"exchangeFeePercentage\": null,\n        \"exchangeFeeAmount\": null,\n        \"deviceId\": \"deea6803-3360-4b65-c3c3-08db0a88a53d\",\n        \"gatewayDecision\": \"Reject\",\n        \"subscriptionId\": \"3fa85f64-5717-4562-b3fc-2c963f66afa6\",\n        \"subscriptionOccurrenceId\": null,\n        \"customerPhoneNumber\": null,\n        \"customerPhoneCountryCode\": null,\n        \"createdDate\": \"2023-02-13T06:33:53.4240553\",\n        \"createdBy\": \"PGW\",\n        \"updatedDate\": \"2023-02-13T06:52:01.1934668\",\n        \"updatedBy\": \"PGW\"\n    },\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "order": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "string",
                          "example": "79eb2427-49fe-427e-79b3-08db080e276f"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 20,
                          "default": 0
                        },
                        "tipAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "convenienceFeeAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalAmount": {
                          "type": "integer",
                          "example": 20,
                          "default": 0
                        },
                        "settleAmount": {
                          "type": "integer",
                          "example": 20,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "settleCurrency": {
                          "type": "string",
                          "example": "SAR"
                        },
                        "language": {
                          "type": "string",
                          "example": "en"
                        },
                        "detailedStatus": {
                          "type": "string",
                          "example": "OrderFailed"
                        },
                        "status": {
                          "type": "string",
                          "example": "Failed"
                        },
                        "threeDSecureId": {
                          "type": "string",
                          "example": "552e17c6-ef87-451d-1021-08db080d001e"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "e80ece7e-fb2a-4c0b-de94-08d8a29a107b"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "a087f4ca-9890-407b-9c2f-7630836cc020"
                        },
                        "parentOrderId": {},
                        "merchantReferenceId": {
                          "type": "string",
                          "example": "string"
                        },
                        "mcc": {},
                        "callbackUrl": {
                          "type": "string",
                          "example": "https://some-return-url.com"
                        },
                        "customerEmail": {},
                        "billingAddress": {
                          "type": "object",
                          "properties": {
                            "countryCode": {
                              "type": "string",
                              "example": "IND"
                            },
                            "street": {
                              "type": "string",
                              "example": "Street 1"
                            },
                            "city": {
                              "type": "string",
                              "example": "Hyderabad"
                            },
                            "postCode": {
                              "type": "string",
                              "example": "500081"
                            }
                          }
                        },
                        "shippingAddress": {
                          "type": "object",
                          "properties": {
                            "countryCode": {
                              "type": "string",
                              "example": "IND"
                            },
                            "street": {
                              "type": "string",
                              "example": "Street 1"
                            },
                            "city": {
                              "type": "string",
                              "example": "Hyderabad"
                            },
                            "postCode": {
                              "type": "string",
                              "example": "500081"
                            }
                          }
                        },
                        "returnUrl": {
                          "type": "string",
                          "example": "https://some-return-url.com"
                        },
                        "cardOnFile": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "tokenId": {},
                        "initiatedBy": {
                          "type": "string",
                          "example": "Internet"
                        },
                        "agreementId": {
                          "type": "string",
                          "example": "PG231"
                        },
                        "agreementType": {
                          "type": "string",
                          "example": "Recurring"
                        },
                        "paymentOperation": {
                          "type": "string",
                          "example": "Pay"
                        },
                        "custom": {
                          "type": "string",
                          "example": "Payment for Subscription"
                        },
                        "paymentIntent": {},
                        "restrictPaymentMethods": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "paymentMethods": {},
                        "platform": {
                          "type": "object",
                          "properties": {
                            "integrationType": {
                              "type": "string",
                              "example": "API integration"
                            },
                            "name": {
                              "type": "string",
                              "example": "GPG"
                            },
                            "version": {
                              "type": "string",
                              "example": "2.0.9"
                            },
                            "pluginVersion": {
                              "type": "string",
                              "example": "0.1.1"
                            },
                            "partnerId": {
                              "type": "string",
                              "example": "G25021"
                            }
                          }
                        },
                        "statementDescriptor": {
                          "type": "object",
                          "properties": {
                            "name": {
                              "type": "string",
                              "example": "Electronics"
                            },
                            "phone": {
                              "type": "string",
                              "example": "8123456789"
                            }
                          }
                        },
                        "description": {
                          "type": "string",
                          "example": "Payment for electronics"
                        },
                        "createCustomer": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "setDefaultPaymentMethod": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "customerReferenceId": {
                          "type": "string",
                          "example": "string"
                        },
                        "customerId": {
                          "type": "string",
                          "example": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
                        },
                        "recurrence": {
                          "type": "object",
                          "properties": {
                            "recurrenceId": {
                              "type": "string",
                              "example": "26bb404f-7e10-4ccc-98c7-08db0ab244d3"
                            },
                            "orderId": {
                              "type": "string",
                              "example": "79eb2427-49fe-427e-79b3-08db080e276f"
                            },
                            "amount": {
                              "type": "integer",
                              "example": 10,
                              "default": 0
                            },
                            "currency": {
                              "type": "string",
                              "example": "SAR"
                            },
                            "cycleInterval": {
                              "type": "string",
                              "example": "Day"
                            },
                            "cycleFrequency": {
                              "type": "integer",
                              "example": 2,
                              "default": 0
                            },
                            "numberOfPayments": {
                              "type": "integer",
                              "example": 2,
                              "default": 0
                            },
                            "startDate": {
                              "type": "string",
                              "example": "2023-02-13T00:00:00"
                            },
                            "endDate": {
                              "type": "string",
                              "example": "2023-02-24T00:00:00"
                            },
                            "minimumDaysBetweenPayments": {
                              "type": "integer",
                              "example": 5,
                              "default": 0
                            },
                            "description": {
                              "type": "string",
                              "example": "For Subscription ID - Appu Tech"
                            },
                            "createdDate": {
                              "type": "string",
                              "example": "0001-01-01T00:00:00"
                            },
                            "createdBy": {
                              "type": "string",
                              "example": ""
                            },
                            "updatedDate": {},
                            "updatedBy": {}
                          }
                        },
                        "transactions": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "transactionId": {
                                "type": "string",
                                "example": "552e17c6-ef87-451d-1021-08db080d001e"
                              },
                              "type": {
                                "type": "string",
                                "example": "Authentication"
                              },
                              "status": {
                                "type": "string",
                                "example": "Failed"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 20,
                                "default": 0
                              },
                              "currency": {
                                "type": "string",
                                "example": "SAR"
                              },
                              "source": {
                                "type": "string",
                                "example": "HPP"
                              },
                              "authorizationCode": {},
                              "rrn": {},
                              "stan": {},
                              "paymentMethod": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string",
                                    "example": "Card"
                                  },
                                  "brand": {
                                    "type": "string",
                                    "example": "visa"
                                  },
                                  "cardholderName": {
                                    "type": "string",
                                    "example": "Name"
                                  },
                                  "maskedCardNumber": {
                                    "type": "string",
                                    "example": "495530******2083"
                                  },
                                  "wallet": {},
                                  "expiryDate": {
                                    "type": "object",
                                    "properties": {
                                      "month": {
                                        "type": "integer",
                                        "example": 11,
                                        "default": 0
                                      },
                                      "year": {
                                        "type": "integer",
                                        "example": 23,
                                        "default": 0
                                      }
                                    }
                                  },
                                  "sameBank": {
                                    "type": "boolean",
                                    "example": false,
                                    "default": true
                                  },
                                  "issuingCountry": {
                                    "type": "string",
                                    "example": "USA"
                                  },
                                  "fundingType": {
                                    "type": "string",
                                    "example": "CREDIT"
                                  },
                                  "issuingBank": {},
                                  "cardCategory": {
                                    "type": "string",
                                    "example": ""
                                  }
                                }
                              },
                              "codes": {
                                "type": "object",
                                "properties": {
                                  "acquirerCode": {},
                                  "acquirerMessage": {},
                                  "responseCode": {
                                    "type": "string",
                                    "example": "100"
                                  },
                                  "responseMessage": {
                                    "type": "string",
                                    "example": "General error"
                                  },
                                  "detailedResponseCode": {
                                    "type": "string",
                                    "example": "999"
                                  },
                                  "detailedResponseMessage": {
                                    "type": "string",
                                    "example": "Transaction could not be completed due to invalid request"
                                  }
                                }
                              },
                              "authenticationDetails": {},
                              "postilionDetails": {},
                              "terminalDetails": {},
                              "meezaDetails": {},
                              "bnplDetails": {},
                              "bankInstallmentDetails": {},
                              "correlationId": {
                                "type": "string",
                                "example": "6aa71e53-9463-4da6-9e52-ef583c0495a8"
                              },
                              "parentTransactionId": {},
                              "paymentAttemptId": {},
                              "acquirer": {},
                              "authorizationResponse": {},
                              "madaDetails": {},
                              "createdDate": {
                                "type": "string",
                                "example": "2023-02-13T06:33:53.4240553"
                              },
                              "createdBy": {
                                "type": "string",
                                "example": "PGW"
                              },
                              "updatedDate": {
                                "type": "string",
                                "example": "2023-02-13T06:36:18.1177687"
                              },
                              "updatedBy": {
                                "type": "string",
                                "example": "PGW"
                              }
                            }
                          }
                        },
                        "orderItems": {
                          "type": "array"
                        },
                        "isTokenPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "paymentMethod": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "Card"
                            },
                            "brand": {
                              "type": "string",
                              "example": "visa"
                            },
                            "cardholderName": {
                              "type": "string",
                              "example": "Name"
                            },
                            "maskedCardNumber": {
                              "type": "string",
                              "example": "495530******2083"
                            },
                            "wallet": {},
                            "expiryDate": {
                              "type": "object",
                              "properties": {
                                "month": {
                                  "type": "integer",
                                  "example": 11,
                                  "default": 0
                                },
                                "year": {
                                  "type": "integer",
                                  "example": 23,
                                  "default": 0
                                }
                              }
                            },
                            "sameBank": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "issuingCountry": {
                              "type": "string",
                              "example": "USA"
                            },
                            "fundingType": {
                              "type": "string",
                              "example": "CREDIT"
                            },
                            "issuingBank": {},
                            "cardCategory": {
                              "type": "string",
                              "example": ""
                            }
                          }
                        },
                        "totalAuthorizedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalCapturedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalRefundedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "orderSource": {
                          "type": "string",
                          "example": "GeideaGateway"
                        },
                        "paymentBrands": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "visa"
                          }
                        },
                        "multiCurrency": {
                          "type": "object",
                          "properties": {
                            "authCurrency": {
                              "type": "string",
                              "example": "SAR"
                            },
                            "authAmount": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "settleCurrency": {
                              "type": "string",
                              "example": "SAR"
                            },
                            "settleAmount": {
                              "type": "integer",
                              "example": 20,
                              "default": 0
                            },
                            "exchangeRate": {},
                            "exchangeFeePercentage": {},
                            "exchangeFeeAmount": {}
                          }
                        },
                        "isTest": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "cashOnDelivery": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amountToCollect": {},
                        "isDownPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "exchangeRate": {},
                        "exchangeFeePercentage": {},
                        "exchangeFeeAmount": {},
                        "deviceId": {
                          "type": "string",
                          "example": "deea6803-3360-4b65-c3c3-08db0a88a53d"
                        },
                        "gatewayDecision": {
                          "type": "string",
                          "example": "Reject"
                        },
                        "subscriptionId": {
                          "type": "string",
                          "example": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
                        },
                        "subscriptionOccurrenceId": {},
                        "customerPhoneNumber": {},
                        "customerPhoneCountryCode": {},
                        "createdDate": {
                          "type": "string",
                          "example": "2023-02-13T06:33:53.4240553"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "PGW"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2023-02-13T06:52:01.1934668"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "PGW"
                        }
                      }
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-df077140465e6097ae655b57d6d80193-b92b059eeeffc8fb-01\",\n    \"errors\": {\n        \"orderId\": [\n            \"The value '79eb2427-49fe-427e-79b3-08db080e27' is not valid.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-df077140465e6097ae655b57d6d80193-b92b059eeeffc8fb-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "The value '79eb2427-49fe-427e-79b3-08db080e27' is not valid."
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
    "proxy-enabled": true,
    "samples-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/create-qr-code.md -->

---
updatedAt: 2025-06-25T21:34:54.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Create QR Code

<br />

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "meeza-qr",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.merchant.geidea.net/payment-intent/"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/api/v2/meezaPayment/image/base64": {
      "post": {
        "summary": "Create QR Code",
        "description": "",
        "operationId": "create-qr-code",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "merchantPublicKey",
                  "sessionId"
                ],
                "properties": {
                  "merchantPublicKey": {
                    "type": "string",
                    "description": "The unique identifier for the session given added by the merchant. Must be a valid UUID."
                  },
                  "sessionId": {
                    "type": "string",
                    "description": "A session ID, is a unique identifier that a server generates as part of the create session API call and assigns to a merchant transaction for the duration of the session (15 min)."
                  },
                  "customerEmail": {
                    "type": "string",
                    "description": "Email of customer. Must be a valid email."
                  },
                  "merchantReferenceId": {
                    "type": "string",
                    "description": "The unique identifier for the session given added by the merchant. Must be a valid UUID."
                  },
                  "BillingAddressCountryCode": {
                    "type": "string",
                    "description": "Country Code for billing address. Must be valid ISO-3-Alpha code"
                  },
                  "BillingAddressCity": {
                    "type": "string",
                    "description": "Name of city in billing address"
                  },
                  "BillingAddressStreetAndNumber": {
                    "type": "string",
                    "description": "Name of street in billing address"
                  },
                  "BillingAddressPostalCode": {
                    "type": "string",
                    "description": "Postal Code in billing address"
                  },
                  "ShippingAddressCountryCode": {
                    "type": "string",
                    "description": "Country Code for shipping address. Must be valid ISO-3-Alpha code"
                  },
                  "ShippingAddressCity": {
                    "type": "string",
                    "description": "Name of city in shipping address"
                  },
                  "ShippingAddressStreetAndNumber": {
                    "type": "string",
                    "description": "Name of street in shipping address"
                  },
                  "ShippingAddressPostalCode": {
                    "type": "string",
                    "description": "Postal code in shipping address"
                  },
                  "PlatformIntegrationType": {
                    "type": "string",
                    "description": "Type of integration",
                    "default": "API"
                  },
                  "PlatformName": {
                    "type": "string"
                  },
                  "PlatformVersion": {
                    "type": "string"
                  },
                  "PlatformPluginVersion": {
                    "type": "string"
                  },
                  "PlatformPartnerId": {
                    "type": "string"
                  },
                  "StatementDescriptorName": {
                    "type": "string",
                    "description": "An object that contains the statement descriptor information for the payment. This information will appear on the customer's bank statement. This contains the customer name."
                  },
                  "StatementDescriptorPhone": {
                    "type": "string",
                    "description": "An object that contains the statement descriptor information for the payment. This information will appear on the customer's bank statement. This contains the phone number."
                  },
                  "language": {
                    "type": "string",
                    "description": "Language for Hosted Payment Page",
                    "default": "en",
                    "enum": [
                      "en",
                      "ar"
                    ]
                  },
                  "custom": {
                    "type": "string",
                    "description": "This object allows you to attach any custom parameter to the payment. The value that you provide in the metadata.custom parameter will be returned to you after the payment in the callback."
                  },
                  "callbackUrl": {
                    "type": "string",
                    "description": "The URL where the payment gateway should send the callback after the transaction is completed. It must have a valid SSL certificate and start with 'https://'",
                    "default": "https://www.callbackurl.com"
                  },
                  "customerReferenceId": {
                    "type": "string",
                    "description": "Identification Number, assigned to the Customer for the purposes of identifying the Customer when the Customer accesses the payment service."
                  },
                  "createCustomer": {
                    "type": "boolean",
                    "description": "If this is set to true, a customer account is created on Geidea platform. This must be set to false, when customer ID is not null. When this is set to true, customerReferenceId must not be passed."
                  },
                  "orderId": {
                    "type": "string",
                    "description": "This is a unique identifier for this order to discern it from others order you created.  If orderId is not sent with the request, an orderId is created by the server and returned in the response.  The orderid can be used to refer to this order in subsequent transactions and in retrieving meta data about the order.  The orderId must always be unique for every order created under your merchant profile. This must be a valid GUID. You can pass `null` if you do not wish to pass any value."
                  },
                  "deviceIdentification": {
                    "type": "object",
                    "description": "Device on which transaction is initiated",
                    "properties": {
                      "language": {
                        "type": "string",
                        "description": "The language to be used on the checkout page.",
                        "default": "en",
                        "enum": [
                          "en",
                          "ar"
                        ]
                      },
                      "userAgent": {
                        "type": "string",
                        "description": "A computer program such as a browser in a Web context.",
                        "default": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.103 Safari/537.36"
                      }
                    }
                  },
                  "customerPhoneNumber": {
                    "type": "string",
                    "description": "Customer's phone number eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed. One of email or phoneNumber must be present."
                  },
                  "customerPhoneCountryCode": {
                    "type": "string",
                    "description": "Country code of customer's phone number eg: \"+971\". If phoneNumber is passed, phoneCountryCode must be passed.",
                    "default": "+20"
                  },
                  "source": {
                    "type": "string",
                    "description": "Source of capturing the transaction, like, HPP",
                    "default": "HPP",
                    "enum": [
                      "HPP",
                      "Internet"
                    ]
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "merchantPublicKey": "2a6bfdef-3a50-40da-9718-430d1524f632",
                    "sessionId": "d267e391-a553-4a5e-ba77-08dc5fa2efa2"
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
                    "value": "{\n    \"image\": \"iVBORw0KGgoAAAANSUhEUgAAAYEAAAGBCAIAAAAPO5pzAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAO7UlEQVR4nO3dSY4bSRAEQAmY/39Zc69DAolYvEiaXbs2NluORFQo8r9///79AQj57w9AjgwCkmQQkCSDgCQZBCTJICBJBgFJMghIkkFAkgwCkmQQkCSDgCQZBCTJICBJBgFJMghIkkFAkgwCkmQQkFTKoL9///5Z8Rh6/bjv+aeVK1+5msx9vtHcJ7r66ZWrT3R17tWl3mnu6567VOW+V6yDgCQZBCTJICBJBgFJnRnUWCy8qqVVCn6Vc9eqv2sl+bPzfa9+z+dzz/edM/c2o3Jwo9S/0DPrICBJBgFJMghIkkFA0mAGrTW/ztXwGgtvcyXMVK9zY4n6fKPzQzYW7FN/SKk28Ze0p1sHAUkyCEiSQUCSDAKSPjKDKjXLyrlXT5UauPGSsutVifrqUo0qvexz30LjY3yEj8wg4GvIICBJBgFJMghI+sIMSo2Xvip+Vx4jVXecG6jSeN/zuWvjw9cmxnyBL8wg4IPIICBJBgFJMghIGsygVEvu3ESCytjjxt7utQ3zzlc+mxsC3djcfDbX6d7onUNvrlgHAUkyCEiSQUCSDAKSOjNobS+6K41TI64KjY1Fyrlm38qV534ba3tJvuSp5v42zge/hHUQkCSDgCQZBCTJICCplEEv6bOslCErP20sf1Z8xKZ3cwOk514yrD3V2dzf80tYBwFJMghIkkFAkgwCkgYz6CNGHzROjL4aqVGZNzzXNn02N3059Xkrl1rb4/BsbnDN3AuKB+sgIEkGAUkyCEiSQUDSSzOoUuKqlAPnpvNeTYw+n3t15atq95XKoI+zxktVzM3PnqscXx38klEeL80g4EfIICBJBgFJMghI2sugxg0CGyvWlWEOD5Vqd+Mehy+ZCjK3H2RF4/Tlxq0W5x7jfPDVja4udcU6CEiSQUCSDAKSZBCQVMqgxlkHD40tqpXqYOPUiEqf9MPaUOSzSvf2J27TWNH4u7o69+qpUn9X1kFAkgwCkmQQkCSDgKTODJqrdzZuH9h4cKWQ/DDXZXs+92FtVHNjw+6Vq8Ema13yV+YKyak55dZBQJIMApJkEJAkg4CkvT0OU0MG1iYoz7WZro16aNxdb22zvbn3Bo3fUWNX8UtazBtZBwFJMghIkkFAkgwCkgYzqLEcWLlvY9Fu7jFeUrNMjUw5m/tDmhvGMjdS46zxzU/l4CvWQUCSDAKSZBCQJIOApFif9Nw4jsql5vbem9unsPGZ1+qsZ43PPDcFZW3jybmHbJxxXmEdBCTJICBJBgFJMghI2uuTbhzlcTUmYq4Z9CWDq9dmaMz14D40bofZ+Guf+7wPc28G1srMV6yDgCQZBCTJICBJBgFJL82g1NyPK2tDr9dqpS+pd76kA7ty7tyGiHOTqh/WavAvzSDgR8ggIEkGAUkyCEgqZdBceWztUqkxz+cbnc9t3Jqu0pI7t+ffXEF3brfIs7UG5cYJ6GuveqyDgCQZBCTJICBJBgFJnRk0N/mhcQj02mTf1D6FFXMV+rV5FJWqc+rVx8NLmrnXXtdYBwFJMghIkkFAkgwCkkoZtLZxXeOVz+c2Vn8rH2Fu+PTcpeZmlZzNNaBfecl+kI3t6fY4BH6CDAKSZBCQJIOApMHZHQ9zVbrUNn5Xj7G2p2NjYfVs7Y3E1W/jqkQ9997gfN8rjWPLr260VsC2DgKSZBCQJIOAJBkEJA1mUKWUOLdv39VPrzR+hLU28bn7Nn7d5/telZkrv/aXfClXU5/XNtqssA4CkmQQkCSDgCQZBCQNzu6Y22xvrYNzbS5E48CNqys3lorPKu3pc9XQuXnSFZW9JM+XOp+bmmJuHQQkySAgSQYBSTIISOqc3fFQqXhVStTnSz00tlyvzf24UhltcXXlxoMrFfqr+75kf8QrqZ0m50rU1kFAkgwCkmQQkCSDgKTODLqqllXKgS/Z1+3qIa9cNQrPzdCYGy/90FgbXjP3R3i+0Uv6782TBr6EDAKSZBCQJIOApMEMqhQLG3usz9aGQM9VBysaS9RzjcKNvc6N1e6rUnHlV7f2quds7vu1DgKSZBCQJIOAJBkEJHVm0Ny+fan9Aht7f89e0ux7/uncb2NuskfjiJirG1X+gNe61efGgFyxDgKSZBCQJIOAJBkEJA3O7niYmyddsdbc3Ngp2zhvpLEHt/HgK3P7FDZutPnQ+MdwPnducktj27R1EJAkg4AkGQQkySAgaa9PunJwpYDdWM9ea2C9mhh9vtHcYOPKTxu3pWwsjs71ha+9VZh7L3T1VFesg4AkGQQkySAgSQYBSaUMmuuUbWwGvTp3rTd0bd++tZ3qrlQq5Ws7IFau/JLdIq8OnutlP7MOApJkEJAkg4AkGQQklTJobs+/xl3f1iqaV/3Zc5vPNc7ebqzQz/3ar7rkK0/1MNdzfL5R45XXJuScWQcBSTIISJJBQJIMApL2Mig1E7pybmN7a6U42jhFoVLunbNWdj3ft1I4b2wjnvu8V+euNc1bBwFJMghIkkFAkgwCkjpnd8y1TV9d6iy11WKlnfchNUF5rjH6LLUBZOPBL3n1cb5UZaCKedLAp5JBQJIMApJkEJA0OLujojJEIjUi+urKjQ/ZWDtsLNifrW21mBo+3Tghe631OTV63DoISJJBQJIMApJkEJA0mEFzAygazQ29vrpR44iJuXJv5eCrcyt7WDY2r6ek/vvBXCf0mXUQkCSDgCQZBCTJICCpM4M+cQ7u3Jjnqy0Pz+emfrGNl1qb63y+8tx9r4axNPYrX/30zDxp4BfJICBJBgFJMghI6sygxsEIjS2bc9XQuT3wGgvJcz3WjQXdudHFc2Mx1gaqXN33rDJRZO6prIOAJBkEJMkgIEkGAUmdexw+NM5naCwlPqxdaq0kP1dlT5XVzxpHiDQWZVPf4Fnq3DPrICBJBgFJMghIkkFA0t4ehy/Zxm/u4LO5nuOHuekNjaOL13b1e5gr985tprjW2115TVRhHQQkySAgSQYBSTIISHppBjWO1J3rDV2rDl7dt9L721iUPV+5sdrdWEef+0IrB5/PTY21afTSDAJ+hAwCkmQQkCSDgKTO2R3v7A09S5XlUmNPrh4j1a69Vlde6/xulPqA5yubJw18KhkEJMkgIEkGAUmdGXQuU13VDte2pmvc1e9srn5/dd+HuTJzqlTcOKf8I3blrDzV1WOYJw18JxkEJMkgIEkGAUmd86Qby8yVuuNZ455/c0/VaK55vXKpqxs1loof5oZPz736WNs8co11EJAkg4AkGQQkySAgaTCD5jbbO5vbAXGtbXquTfyh8Xd1/unc5oIPjXM/GnudG7/flzRkm90BfAkZBCTJICBJBgFJe/Okz+c+pIrQlRtVzp0rQr9kD7zGwdVz38L54IfKpJrGPum1odf2OAS+kwwCkmQQkCSDgKTBedIPV0W7lzSSPqyNTVjrhE6Zm3My96LgylrleK7j3Dxp4CfIICBJBgFJMghIGpwnPdfPWiklru1yd3XfxoOvLtXYCX0+9+qpGjXOhD77iFklZ6n3FdZBQJIMApJkEJAkg4CkvQy6KlI2lj/PN7qyNifh6lIv2U7vJSX5td0xz1e+utTanp2Vc+fK6tZBQJIMApJkEJAkg4Ckt8yTnmsFTmlsYG0ciX0+d23/vKuD53p/17rGz5e6sjZRZO0fnXUQkCSDgCQZBCTJICBpcJ70XPdnatp0ag5Go7ny9vlGVx3YL/kW5h7y6uC53UCvHmOOdRCQJIOAJBkEJMkgIKlznnTl4LkJDKnu7auD5yq4V0/VWLJ9+Ii3CmeNn/fK2pcyNz78zDoISJJBQJIMApJkEJA0OLtjrWa5Vv+bK6xePdVZ4zM3vhlo/GOYG0BxfozGAnblmStfylrt/4p1EJAkg4AkGQQkySAgaXB2x0OlCpsqUZ+9ZMO8q3PXKppncyX5yqXWRpdc3XfuvYF50gAyCIiSQUCSDAKSOjOoMoDi6sqVcxsbhV8ykGFuWsVa5XitYXfu+137M1v7t2CeNPATZBCQJIOAJBkEJA1mUGrq89r2cg9zH+F8o7Wt6dYK9nP3nStvV7qK13bHfMkA6QfrICBJBgFJMghIkkFA0lv2OHyYa6qeGyHyUGlCbXzIs8rv+Z2F8yuNYzEeUiXqyiju1FdmHQQkySAgSQYBSTIISOrc47BirjzWeO6VtQrf2mjqxvLnlY/oKW/s3V97jKtz51gHAUkyCEiSQUCSDAKS9uZJV6ZNz23zdj54bt7w+VKNc3/XyvmNj9G4peVcI/hD4zzptanPqbHWD9ZBQJIMApJkEJAkg4CkvXnSVz99qGwBeNZYSlzbTfBhbtzy1blnjQNGGgebpGacn889P8baBPS1zm/rICBJBgFJMghIkkFA0l4GzRXe5op254e8+ulcJ/Tc8OnG2Sznx7i6b2OTcWMX9doriLmPcHUjfdLAl5BBQJIMApJkEJD00j0O51pU11qfz9bGLTf2o1cutTYH43ypq5/O7QjY2M1cOfglw6etg4AkGQQkySAgSQYBSW/Z4/Dsqhw4t6nh3FDkxtJ4ZWD23EiNuYngjZXUxo+/9oWerc11qbAOApJkEJAkg4AkGQQkDe5xWNHYVlsZUNBobj+5ueEka+OWKwdXnup87lyJ+urcuYnR54PX3jhZBwFJMghIkkFAkgwCkgYzaK541lgtq1Ss16rdldbnxhutFSnP1nbHnBvkMvfXnpqQXWEdBCTJICBJBgFJMghI+oYMSnX3VrqZrzQOCZl7qsau4sZi8Nrw6UZrPeWNj1HxDRkEfC4ZBCTJICBJBgFJP5dBjYXkuc0UH+bqyqnW2Iq1qd5X5jZTTLWn65MGfoIMApJkEJAkg4CkwQyaq2nNdfc2bgLXOBL7bG6AdKXJeG4sxtW5a13jc9sWrrU+2+MQ+EUyCEiSQUCSDAKSOjPonfOGK72wjfMorg5uHF7ROCL6JftBzg1UmevAPt+3Ym2A9FxLvXUQkCSDgCQZBCTJICCplEEfMephbS+6uSt/4keY+4CN41ZSj9HoC25kHQQkySAgSQYBSTIISJJBQJIMApJkEJAkg4AkGQQkySAgSQYBSTIISJJBQJIMApJkEJAkg4AkGQQkySAgSQYBSf8DYA9MbvqTcjwAAAAASUVORK5CYII=\",\n    \"type\": \"image/png\",\n    \"message\": \"00020101021226330016A00000073210000101096755837755204179953038185406850.005802EG5910SphinxTeam600320662300522F7u8fse7bUn1jAjcaRR_3Q060064200002ar0110SphinxTeam6304F6E2\",\n    \"paymentIntentId\": \"7ebcbb17-bbc7-496d-f58c-08dc69147fdd\",\n    \"responseMessage\": \"Success\",\n    \"detailedResponseMessage\": \"The operation was successful\",\n    \"language\": \"EN\",\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "image": {
                      "type": "string",
                      "example": "iVBORw0KGgoAAAANSUhEUgAAAYEAAAGBCAIAAAAPO5pzAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAO7UlEQVR4nO3dSY4bSRAEQAmY/39Zc69DAolYvEiaXbs2NluORFQo8r9///79AQj57w9AjgwCkmQQkCSDgCQZBCTJICBJBgFJMghIkkFAkgwCkmQQkCSDgCQZBCTJICBJBgFJMghIkkFAkgwCkmQQkFTKoL9///5Z8Rh6/bjv+aeVK1+5msx9vtHcJ7r66ZWrT3R17tWl3mnu6567VOW+V6yDgCQZBCTJICBJBgFJnRnUWCy8qqVVCn6Vc9eqv2sl+bPzfa9+z+dzz/edM/c2o3Jwo9S/0DPrICBJBgFJMghIkkFA0mAGrTW/ztXwGgtvcyXMVK9zY4n6fKPzQzYW7FN/SKk28Ze0p1sHAUkyCEiSQUCSDAKSPjKDKjXLyrlXT5UauPGSsutVifrqUo0qvexz30LjY3yEj8wg4GvIICBJBgFJMghI+sIMSo2Xvip+Vx4jVXecG6jSeN/zuWvjw9cmxnyBL8wg4IPIICBJBgFJMghIGsygVEvu3ESCytjjxt7utQ3zzlc+mxsC3djcfDbX6d7onUNvrlgHAUkyCEiSQUCSDAKSOjNobS+6K41TI64KjY1Fyrlm38qV534ba3tJvuSp5v42zge/hHUQkCSDgCQZBCTJICCplEEv6bOslCErP20sf1Z8xKZ3cwOk514yrD3V2dzf80tYBwFJMghIkkFAkgwCkgYz6CNGHzROjL4aqVGZNzzXNn02N3059Xkrl1rb4/BsbnDN3AuKB+sgIEkGAUkyCEiSQUDSSzOoUuKqlAPnpvNeTYw+n3t15atq95XKoI+zxktVzM3PnqscXx38klEeL80g4EfIICBJBgFJMghI2sugxg0CGyvWlWEOD5Vqd+Mehy+ZCjK3H2RF4/Tlxq0W5x7jfPDVja4udcU6CEiSQUCSDAKSZBCQVMqgxlkHD40tqpXqYOPUiEqf9MPaUOSzSvf2J27TWNH4u7o69+qpUn9X1kFAkgwCkmQQkCSDgKTODJqrdzZuH9h4cKWQ/DDXZXs+92FtVHNjw+6Vq8Ema13yV+YKyak55dZBQJIMApJkEJAkg4CkvT0OU0MG1iYoz7WZro16aNxdb22zvbn3Bo3fUWNX8UtazBtZBwFJMghIkkFAkgwCkgYzqLEcWLlvY9Fu7jFeUrNMjUw5m/tDmhvGMjdS46zxzU/l4CvWQUCSDAKSZBCQJIOApFif9Nw4jsql5vbem9unsPGZ1+qsZ43PPDcFZW3jybmHbJxxXmEdBCTJICBJBgFJMghI2uuTbhzlcTUmYq4Z9CWDq9dmaMz14D40bofZ+Guf+7wPc28G1srMV6yDgCQZBCTJICBJBgFJL82g1NyPK2tDr9dqpS+pd76kA7ty7tyGiHOTqh/WavAvzSDgR8ggIEkGAUkyCEgqZdBceWztUqkxz+cbnc9t3Jqu0pI7t+ffXEF3brfIs7UG5cYJ6GuveqyDgCQZBCTJICBJBgFJnRk0N/mhcQj02mTf1D6FFXMV+rV5FJWqc+rVx8NLmrnXXtdYBwFJMghIkkFAkgwCkkoZtLZxXeOVz+c2Vn8rH2Fu+PTcpeZmlZzNNaBfecl+kI3t6fY4BH6CDAKSZBCQJIOApMHZHQ9zVbrUNn5Xj7G2p2NjYfVs7Y3E1W/jqkQ9997gfN8rjWPLr260VsC2DgKSZBCQJIOAJBkEJA1mUKWUOLdv39VPrzR+hLU28bn7Nn7d5/telZkrv/aXfClXU5/XNtqssA4CkmQQkCSDgCQZBCQNzu6Y22xvrYNzbS5E48CNqys3lorPKu3pc9XQuXnSFZW9JM+XOp+bmmJuHQQkySAgSQYBSTIISOqc3fFQqXhVStTnSz00tlyvzf24UhltcXXlxoMrFfqr+75kf8QrqZ0m50rU1kFAkgwCkmQQkCSDgKTODLqqllXKgS/Z1+3qIa9cNQrPzdCYGy/90FgbXjP3R3i+0Uv6782TBr6EDAKSZBCQJIOApMEMqhQLG3usz9aGQM9VBysaS9RzjcKNvc6N1e6rUnHlV7f2quds7vu1DgKSZBCQJIOAJBkEJHVm0Ny+fan9Aht7f89e0ux7/uncb2NuskfjiJirG1X+gNe61efGgFyxDgKSZBCQJIOAJBkEJA3O7niYmyddsdbc3Ngp2zhvpLEHt/HgK3P7FDZutPnQ+MdwPnducktj27R1EJAkg4AkGQQkySAgaa9PunJwpYDdWM9ea2C9mhh9vtHcYOPKTxu3pWwsjs71ha+9VZh7L3T1VFesg4AkGQQkySAgSQYBSaUMmuuUbWwGvTp3rTd0bd++tZ3qrlQq5Ws7IFau/JLdIq8OnutlP7MOApJkEJAkg4AkGQQklTJobs+/xl3f1iqaV/3Zc5vPNc7ebqzQz/3ar7rkK0/1MNdzfL5R45XXJuScWQcBSTIISJJBQJIMApL2Mig1E7pybmN7a6U42jhFoVLunbNWdj3ft1I4b2wjnvu8V+euNc1bBwFJMghIkkFAkgwCkjpnd8y1TV9d6iy11WKlnfchNUF5rjH6LLUBZOPBL3n1cb5UZaCKedLAp5JBQJIMApJkEJA0OLujojJEIjUi+urKjQ/ZWDtsLNifrW21mBo+3Tghe631OTV63DoISJJBQJIMApJkEJA0mEFzAygazQ29vrpR44iJuXJv5eCrcyt7WDY2r6ek/vvBXCf0mXUQkCSDgCQZBCTJICCpM4M+cQ7u3Jjnqy0Pz+emfrGNl1qb63y+8tx9r4axNPYrX/30zDxp4BfJICBJBgFJMghI6sygxsEIjS2bc9XQuT3wGgvJcz3WjQXdudHFc2Mx1gaqXN33rDJRZO6prIOAJBkEJMkgIEkGAUmdexw+NM5naCwlPqxdaq0kP1dlT5XVzxpHiDQWZVPf4Fnq3DPrICBJBgFJMghIkkFA0t4ehy/Zxm/u4LO5nuOHuekNjaOL13b1e5gr985tprjW2115TVRhHQQkySAgSQYBSTIISHppBjWO1J3rDV2rDl7dt9L721iUPV+5sdrdWEef+0IrB5/PTY21afTSDAJ+hAwCkmQQkCSDgKTO2R3v7A09S5XlUmNPrh4j1a69Vlde6/xulPqA5yubJw18KhkEJMkgIEkGAUmdGXQuU13VDte2pmvc1e9srn5/dd+HuTJzqlTcOKf8I3blrDzV1WOYJw18JxkEJMkgIEkGAUmd86Qby8yVuuNZ455/c0/VaK55vXKpqxs1loof5oZPz736WNs8co11EJAkg4AkGQQkySAgaTCD5jbbO5vbAXGtbXquTfyh8Xd1/unc5oIPjXM/GnudG7/flzRkm90BfAkZBCTJICBJBgFJe/Okz+c+pIrQlRtVzp0rQr9kD7zGwdVz38L54IfKpJrGPum1odf2OAS+kwwCkmQQkCSDgKTBedIPV0W7lzSSPqyNTVjrhE6Zm3My96LgylrleK7j3Dxp4CfIICBJBgFJMghIGpwnPdfPWiklru1yd3XfxoOvLtXYCX0+9+qpGjXOhD77iFklZ6n3FdZBQJIMApJkEJAkg4CkvQy6KlI2lj/PN7qyNifh6lIv2U7vJSX5td0xz1e+utTanp2Vc+fK6tZBQJIMApJkEJAkg4Ckt8yTnmsFTmlsYG0ciX0+d23/vKuD53p/17rGz5e6sjZRZO0fnXUQkCSDgCQZBCTJICBpcJ70XPdnatp0ag5Go7ny9vlGVx3YL/kW5h7y6uC53UCvHmOOdRCQJIOAJBkEJMkgIKlznnTl4LkJDKnu7auD5yq4V0/VWLJ9+Ii3CmeNn/fK2pcyNz78zDoISJJBQJIMApJkEJA0OLtjrWa5Vv+bK6xePdVZ4zM3vhlo/GOYG0BxfozGAnblmStfylrt/4p1EJAkg4AkGQQkySAgaXB2x0OlCpsqUZ+9ZMO8q3PXKppncyX5yqXWRpdc3XfuvYF50gAyCIiSQUCSDAKSOjOoMoDi6sqVcxsbhV8ykGFuWsVa5XitYXfu+137M1v7t2CeNPATZBCQJIOAJBkEJA1mUGrq89r2cg9zH+F8o7Wt6dYK9nP3nStvV7qK13bHfMkA6QfrICBJBgFJMghIkkFA0lv2OHyYa6qeGyHyUGlCbXzIs8rv+Z2F8yuNYzEeUiXqyiju1FdmHQQkySAgSQYBSTIISOrc47BirjzWeO6VtQrf2mjqxvLnlY/oKW/s3V97jKtz51gHAUkyCEiSQUCSDAKS9uZJV6ZNz23zdj54bt7w+VKNc3/XyvmNj9G4peVcI/hD4zzptanPqbHWD9ZBQJIMApJkEJAkg4CkvXnSVz99qGwBeNZYSlzbTfBhbtzy1blnjQNGGgebpGacn889P8baBPS1zm/rICBJBgFJMghIkkFA0l4GzRXe5op254e8+ulcJ/Tc8OnG2Sznx7i6b2OTcWMX9doriLmPcHUjfdLAl5BBQJIMApJkEJD00j0O51pU11qfz9bGLTf2o1cutTYH43ypq5/O7QjY2M1cOfglw6etg4AkGQQkySAgSQYBSW/Z4/Dsqhw4t6nh3FDkxtJ4ZWD23EiNuYngjZXUxo+/9oWerc11qbAOApJkEJAkg4AkGQQkDe5xWNHYVlsZUNBobj+5ueEka+OWKwdXnup87lyJ+urcuYnR54PX3jhZBwFJMghIkkFAkgwCkgYzaK541lgtq1Ss16rdldbnxhutFSnP1nbHnBvkMvfXnpqQXWEdBCTJICBJBgFJMghI+oYMSnX3VrqZrzQOCZl7qsau4sZi8Nrw6UZrPeWNj1HxDRkEfC4ZBCTJICBJBgFJP5dBjYXkuc0UH+bqyqnW2Iq1qd5X5jZTTLWn65MGfoIMApJkEJAkg4CkwQyaq2nNdfc2bgLXOBL7bG6AdKXJeG4sxtW5a13jc9sWrrU+2+MQ+EUyCEiSQUCSDAKSOjPonfOGK72wjfMorg5uHF7ROCL6JftBzg1UmevAPt+3Ym2A9FxLvXUQkCSDgCQZBCTJICCplEEfMephbS+6uSt/4keY+4CN41ZSj9HoC25kHQQkySAgSQYBSTIISJJBQJIMApJkEJAkg4AkGQQkySAgSQYBSTIISJJBQJIMApJkEJAkg4AkGQQkySAgSQYBSf8DYA9MbvqTcjwAAAAASUVORK5CYII="
                    },
                    "type": {
                      "type": "string",
                      "example": "image/png"
                    },
                    "message": {
                      "type": "string",
                      "example": "00020101021226330016A00000073210000101096755837755204179953038185406850.005802EG5910SphinxTeam600320662300522F7u8fse7bUn1jAjcaRR_3Q060064200002ar0110SphinxTeam6304F6E2"
                    },
                    "paymentIntentId": {
                      "type": "string",
                      "example": "7ebcbb17-bbc7-496d-f58c-08dc69147fdd"
                    },
                    "responseMessage": {
                      "type": "string",
                      "example": "Success"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "The operation was successful"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"type\": \"https://tools.ietf.org/html/rfc7231#section-6.5.1\",\n    \"title\": \"One or more validation errors occurred.\",\n    \"status\": 400,\n    \"traceId\": \"00-72c91bc525661269b9a7261dec052b21-ed3cdfc947069b94-01\",\n    \"errors\": {\n        \"$.sessionId\": [\n            \"The JSON value could not be converted to System.Guid. Path: $.sessionId | LineNumber: 2 | BytePositionInLine: 19.\"\n        ]\n    }\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "type": {
                      "type": "string",
                      "example": "https://tools.ietf.org/html/rfc7231#section-6.5.1"
                    },
                    "title": {
                      "type": "string",
                      "example": "One or more validation errors occurred."
                    },
                    "status": {
                      "type": "integer",
                      "example": 400,
                      "default": 0
                    },
                    "traceId": {
                      "type": "string",
                      "example": "00-72c91bc525661269b9a7261dec052b21-ed3cdfc947069b94-01"
                    },
                    "errors": {
                      "type": "object",
                      "properties": {
                        "$.sessionId": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "The JSON value could not be converted to System.Guid. Path: $.sessionId | LineNumber: 2 | BytePositionInLine: 19."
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
<!-- https://docs.geidea.net/reference/request-to-pay.md -->

---
updatedAt: 2025-06-25T21:34:55.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Request to Pay

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "base-url",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.merchant.geidea.net"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/meeza/api/v2/direct/transaction/requestToPay": {
      "post": {
        "summary": "Request to Pay",
        "description": "",
        "operationId": "request-to-pay",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "receiverId",
                  "merchantPublicKey",
                  "paymentIntentId",
                  "sessionId"
                ],
                "properties": {
                  "receiverId": {
                    "type": "string",
                    "description": "Mobile number of customer to whom the payment request notification must be sent. Number must begin with zero (0)"
                  },
                  "merchantPublicKey": {
                    "type": "string",
                    "description": "Unique public key assigned to the merchant. It must be in valid UUID."
                  },
                  "paymentIntentId": {
                    "type": "string",
                    "description": "Payment Intent ID generated for the QR payment request as part of the Create QR code API call. Must be a valid UUID."
                  },
                  "sessionId": {
                    "type": "string",
                    "description": "Unique ID for the payment session. Generated using the Create Session API call. Must be a valid UUID"
                  },
                  "merchantName": {
                    "type": "string",
                    "description": "Name of the merchant"
                  },
                  "deviceIdentification": {
                    "type": "object",
                    "properties": {
                      "providerDeviceId": {
                        "type": "string"
                      },
                      "language": {
                        "type": "string",
                        "description": "The language to be used on the notification.",
                        "default": "en",
                        "enum": [
                          "en",
                          "ar"
                        ]
                      },
                      "requestId": {
                        "type": "string"
                      },
                      "userAgent": {
                        "type": "string",
                        "description": "A computer program such as a browser in a Web context.",
                        "default": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/51.0.2704.103 Safari/537.36"
                      }
                    }
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "receiverId": "01153522626",
                    "merchantPublicKey": "2a6bfdef-3a50-40da-9718-430d1524f632",
                    "paymentIntentId": "aee501ad-2053-4c89-ba78-08dc5fa2efa2"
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
                    "value": "{\n    \"responseCode\": \"00000\",\n    \"responseDescription\": \"Approved Or Completed Successfully\",\n    \"receiverName\": \"\",\n    \"receiverAddress\": \"\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "responseCode": {
                      "type": "string",
                      "example": "00000"
                    },
                    "responseDescription": {
                      "type": "string",
                      "example": "Approved Or Completed Successfully"
                    },
                    "receiverName": {
                      "type": "string",
                      "example": ""
                    },
                    "receiverAddress": {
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
                    "value": "{\n    \"responseCode\": \"99999\",\n    \"responseDescription\": \"Invalid R2P request data\",\n    \"receiverName\": \"\",\n    \"receiverAddress\": \"\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "responseCode": {
                      "type": "string",
                      "example": "99999"
                    },
                    "responseDescription": {
                      "type": "string",
                      "example": "Invalid R2P request data"
                    },
                    "receiverName": {
                      "type": "string",
                      "example": ""
                    },
                    "receiverAddress": {
                      "type": "string",
                      "example": ""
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
<!-- https://docs.geidea.net/reference/get-order-id.md -->

---
updatedAt: 2025-06-25T21:34:56.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Get Order ID

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "meeza-qr",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.merchant.geidea.net/payment-intent/"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/api/v1/paymentIntent/{paymentIntentID}": {
      "get": {
        "summary": "Get Order ID",
        "description": "",
        "operationId": "get-order-id",
        "parameters": [
          {
            "name": "paymentIntentID",
            "in": "path",
            "description": "Payment Intent ID generated for the QR payment request as part of the Create QR code API call. Must be a valid UUID.",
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
                    "value": "{\n    \"paymentIntent\": {\n        \"paymentIntentId\": \"c81d576e-bfe7-4377-1428-08dc69da66ec\",\n        \"parentPaymentIntentId\": null,\n        \"number\": \"602061367920\",\n        \"urlSlug\": null,\n        \"type\": \"MeezaPayment\",\n        \"amount\": 123.00,\n        \"currency\": \"EGP\",\n        \"merchantId\": \"6876f6bc-f8eb-4253-f160-08d973705ffb\",\n        \"merchantPublicKey\": \"6620c3e2-5088-41a8-8be6-98c003153932\",\n        \"expiryDate\": \"2024-05-10T12:56:14.354239Z\",\n        \"activationDate\": null,\n        \"status\": \"Paid\",\n        \"customerId\": null,\n        \"eInvoiceUploadId\": null,\n        \"staticPaylinkId\": null,\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"orders\": [\n            {\n                \"paymentIntentId\": \"c81d576e-bfe7-4377-1428-08dc69da66ec\",\n                \"orderId\": \"72bde1e7-22cf-42d4-3bc4-08dc69da0e58\",\n                \"createdDate\": \"2024-05-10T12:41:24.981062Z\",\n                \"orderStatus\": \"Success\"\n            }\n        ],\n        \"isPending\": false,\n        \"createdDate\": \"2024-05-10T12:41:14.3823822Z\",\n        \"createdBy\": \"6876f6bc-f8eb-4253-f160-08d973705ffb\",\n        \"updatedDate\": \"2024-05-10T12:41:24.981062Z\",\n        \"updatedBy\": \"6876f6bc-f8eb-4253-f160-08d973705ffb\"\n    },\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "paymentIntent": {
                      "type": "object",
                      "properties": {
                        "paymentIntentId": {
                          "type": "string",
                          "example": "c81d576e-bfe7-4377-1428-08dc69da66ec"
                        },
                        "parentPaymentIntentId": {},
                        "number": {
                          "type": "string",
                          "example": "602061367920"
                        },
                        "urlSlug": {},
                        "type": {
                          "type": "string",
                          "example": "MeezaPayment"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 123,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "EGP"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "6876f6bc-f8eb-4253-f160-08d973705ffb"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "6620c3e2-5088-41a8-8be6-98c003153932"
                        },
                        "expiryDate": {
                          "type": "string",
                          "example": "2024-05-10T12:56:14.354239Z"
                        },
                        "activationDate": {},
                        "status": {
                          "type": "string",
                          "example": "Paid"
                        },
                        "customerId": {},
                        "eInvoiceUploadId": {},
                        "staticPaylinkId": {},
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "orders": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "paymentIntentId": {
                                "type": "string",
                                "example": "c81d576e-bfe7-4377-1428-08dc69da66ec"
                              },
                              "orderId": {
                                "type": "string",
                                "example": "72bde1e7-22cf-42d4-3bc4-08dc69da0e58"
                              },
                              "createdDate": {
                                "type": "string",
                                "example": "2024-05-10T12:41:24.981062Z"
                              },
                              "orderStatus": {
                                "type": "string",
                                "example": "Success"
                              }
                            }
                          }
                        },
                        "isPending": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2024-05-10T12:41:14.3823822Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "6876f6bc-f8eb-4253-f160-08d973705ffb"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2024-05-10T12:41:24.981062Z"
                        },
                        "updatedBy": {
                          "type": "string",
                          "example": "6876f6bc-f8eb-4253-f160-08d973705ffb"
                        }
                      }
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
<!-- https://docs.geidea.net/reference/get-order-details.md -->

---
updatedAt: 2025-06-25T21:34:57.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Get Order Details

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "base-url",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.merchant.geidea.net"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v1/order/{paymentIntentId}/{orderId}": {
      "get": {
        "summary": "Get Order Details",
        "description": "",
        "operationId": "get-order-details",
        "parameters": [
          {
            "name": "paymentIntentId",
            "in": "path",
            "description": "Payment Intent ID generated for the QR payment request as part of the Create QR code API call. Must be a valid UUID.",
            "schema": {
              "type": "string"
            },
            "required": true
          },
          {
            "name": "orderid",
            "in": "path",
            "description": "Unique ID for the order. If orderId is not provided, then all orders for the merchant account are returned in the response.",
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
                    "value": "{\n    \"order\": {\n        \"orderId\": \"72bde1e7-22cf-42d4-3bc4-08dc69da0e58\",\n        \"amount\": 123.00,\n        \"tipAmount\": 0.00,\n        \"convenienceFeeAmount\": 0.00,\n        \"totalAmount\": 123.00,\n        \"settleAmount\": 123.00,\n        \"currency\": \"EGP\",\n        \"settleCurrency\": \"EGP\",\n        \"language\": \"en\",\n        \"detailedStatus\": \"Paid\",\n        \"status\": \"Success\",\n        \"threeDSecureId\": null,\n        \"merchantId\": \"6876f6bc-f8eb-4253-f160-08d973705ffb\",\n        \"merchantPublicKey\": \"6620c3e2-5088-41a8-8be6-98c003153932\",\n        \"parentOrderId\": null,\n        \"merchantReferenceId\": null,\n        \"mcc\": \"5085\",\n        \"callbackUrl\": \"https://webhook.site/ed5ff8d8-5b2c-457c-b003-8659cbc1e6ed\",\n        \"billingAddress\": {\n            \"countryCode\": null,\n            \"street\": null,\n            \"city\": null,\n            \"postCode\": null\n        },\n        \"shippingAddress\": {\n            \"countryCode\": null,\n            \"street\": null,\n            \"city\": null,\n            \"postCode\": null\n        },\n        \"returnUrl\": null,\n        \"cardOnFile\": false,\n        \"tokenId\": null,\n        \"initiatedBy\": null,\n        \"agreementId\": null,\n        \"agreementType\": null,\n        \"amountVariability\": null,\n        \"paymentOperation\": \"Pay\",\n        \"custom\": null,\n        \"paymentIntent\": {\n            \"id\": \"c81d576e-bfe7-4377-1428-08dc69da66ec\",\n            \"parentPaymentIntentId\": null,\n            \"type\": \"MeezaPayment\",\n            \"number\": \"602061367920\"\n        },\n        \"restrictPaymentMethods\": false,\n        \"paymentMethods\": null,\n        \"platform\": null,\n        \"statementDescriptor\": null,\n        \"description\": null,\n        \"setDefaultPaymentMethod\": false,\n        \"recurrence\": null,\n        \"transactions\": [\n            {\n                \"transactionId\": \"17cb2a05-55af-4086-dbad-08dc69da0e5a\",\n                \"type\": \"Pay\",\n                \"status\": \"Success\",\n                \"amount\": 123.00,\n                \"currency\": \"EGP\",\n                \"source\": \"HPP\",\n                \"authorizationCode\": null,\n                \"rrn\": \"996bc4c1-d8a8-4c36-a335-74429bb3b2d9\",\n                \"stan\": null,\n                \"paymentMethod\": {\n                    \"type\": \"QR\",\n                    \"brand\": \"MeezaDigital\",\n                    \"cardholderName\": \"\",\n                    \"maskedCardNumber\": \"\",\n                    \"wallet\": \"MeezaDigital\",\n                    \"expiryDate\": null,\n                    \"sameBank\": false,\n                    \"issuingCountry\": null,\n                    \"fundingType\": null,\n                    \"issuingBank\": null,\n                    \"cardCategory\": null\n                },\n                \"codes\": {\n                    \"acquirerCode\": null,\n                    \"acquirerMessage\": null,\n                    \"responseCode\": \"000\",\n                    \"responseMessage\": \"Success\",\n                    \"detailedResponseCode\": \"000\",\n                    \"detailedResponseMessage\": \"The operation was successful\"\n                },\n                \"authenticationDetails\": null,\n                \"postilionDetails\": null,\n                \"terminalDetails\": null,\n                \"meezaDetails\": {\n                    \"transactionId\": \"17cb2a05-55af-4086-dbad-08dc69da0e5a\",\n                    \"meezaTransactionId\": \"996bc4c1-d8a8-4c36-a335-74429bb3b2d9\",\n                    \"type\": \"P2M\",\n                    \"transactionTimeStamp\": \"2024-05-10T12:41:24.7304291\",\n                    \"adviceId\": \"aeb94d02-ac1e-4d89-a00b-deab0c06152d\",\n                    \"senderId\": \"00201004353401\",\n                    \"senderName\": \"Test sender\",\n                    \"senderAddress\": \"Test address\",\n                    \"receiverId\": \"156503411\",\n                    \"receiverName\": null,\n                    \"receiverScheme\": null,\n                    \"receiverAddress\": null,\n                    \"amount\": 123.00,\n                    \"currency\": \"EGP\",\n                    \"description\": \"\",\n                    \"responseCode\": \"00000\",\n                    \"responseDescription\": \"Approved Or Completed Successfully\",\n                    \"interchange\": 0.00,\n                    \"interchangeAction\": \"\",\n                    \"reference1\": \"#0522blcdyOe_d0MUKAjcadpm7A0600\",\n                    \"reference2\": \"\",\n                    \"tips\": 0.00,\n                    \"convenienceFee\": 0.00\n                },\n                \"bnplDetails\": null,\n                \"bankInstallmentDetails\": null,\n                \"correlationId\": \"4f9bf790-f841-44f3-af22-8a57c85db60f\",\n                \"parentTransactionId\": null,\n                \"paymentAttemptId\": null,\n                \"acquirer\": null,\n                \"authorizationResponse\": null,\n                \"madaDetails\": null,\n                \"refundType\": null,\n                \"refundStatus\": null,\n                \"isExtensionComplete\": null,\n                \"extensionDate\": null,\n                \"deviceId\": null,\n                \"fingerPrintJson\": null,\n                \"fingerPrintRequestId\": null,\n                \"fingerPrintProviderName\": null,\n                \"geideaCodeDetails\": null,\n                \"visaInstallmentDetails\": null,\n                \"geideaCodeRefundDetails\": null,\n                \"createdDate\": \"2024-05-10T12:41:24.9359474\",\n                \"createdBy\": \"MeezaIntegrationApi\",\n                \"updatedDate\": \"2024-05-10T12:41:24.9359474\",\n                \"updatedBy\": null\n            }\n        ],\n        \"orderItems\": [],\n        \"isTokenPayment\": false,\n        \"paymentMethod\": {\n            \"type\": \"QR\",\n            \"brand\": \"MeezaDigital\",\n            \"cardholderName\": \"\",\n            \"maskedCardNumber\": \"\",\n            \"wallet\": \"MeezaDigital\",\n            \"expiryDate\": null,\n            \"sameBank\": false,\n            \"issuingCountry\": null,\n            \"fundingType\": null,\n            \"issuingBank\": null,\n            \"cardCategory\": null\n        },\n        \"totalAuthorizedAmount\": 123.00,\n        \"totalCapturedAmount\": 123.00,\n        \"totalRefundedAmount\": 0,\n        \"orderSource\": \"GeideaGateway\",\n        \"paymentBrands\": [\n            \"meezadigital\"\n        ],\n        \"multiCurrency\": {\n            \"authCurrency\": \"EGP\",\n            \"authAmount\": 123.00,\n            \"settleCurrency\": \"EGP\",\n            \"settleAmount\": 123.00,\n            \"exchangeRate\": null,\n            \"exchangeFeePercentage\": null,\n            \"exchangeFeeAmount\": null\n        },\n        \"isTest\": true,\n        \"cashOnDelivery\": false,\n        \"amountToCollect\": null,\n        \"isDownPayment\": false,\n        \"exchangeRate\": null,\n        \"exchangeFeePercentage\": null,\n        \"exchangeFeeAmount\": null,\n        \"deviceId\": \"14b90417-2522-4479-4b5b-08da6a10e762\",\n        \"gatewayDecision\": \"ContinueToPayer\",\n        \"subscriptionId\": null,\n        \"subscriptionOccurrenceId\": null,\n        \"refundType\": null,\n        \"refundStatus\": null,\n        \"bankId\": null,\n        \"isPayWithToken\": false,\n        \"customerName\": null,\n        \"customerEmail\": null,\n        \"createCustomer\": false,\n        \"customerReferenceId\": null,\n        \"customerId\": null,\n        \"customerPhoneNumber\": null,\n        \"customerPhoneCountryCode\": null,\n        \"customerCustomValue\": null,\n        \"airLine\": null,\n        \"geideaCodePRN\": null,\n        \"geideaCodeExpiryDate\": null,\n        \"createdDate\": \"2024-05-10T12:41:24.9359474\",\n        \"createdBy\": \"MeezaIntegrationApi\",\n        \"updatedDate\": \"2024-05-10T12:41:24.9359474\",\n        \"updatedBy\": null\n    },\n    \"paymentProviderSetting\": null,\n    \"tokenCryptogram\": null,\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "order": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "string",
                          "example": "72bde1e7-22cf-42d4-3bc4-08dc69da0e58"
                        },
                        "amount": {
                          "type": "integer",
                          "example": 123,
                          "default": 0
                        },
                        "tipAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "convenienceFeeAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "totalAmount": {
                          "type": "integer",
                          "example": 123,
                          "default": 0
                        },
                        "settleAmount": {
                          "type": "integer",
                          "example": 123,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "EGP"
                        },
                        "settleCurrency": {
                          "type": "string",
                          "example": "EGP"
                        },
                        "language": {
                          "type": "string",
                          "example": "en"
                        },
                        "detailedStatus": {
                          "type": "string",
                          "example": "Paid"
                        },
                        "status": {
                          "type": "string",
                          "example": "Success"
                        },
                        "threeDSecureId": {},
                        "merchantId": {
                          "type": "string",
                          "example": "6876f6bc-f8eb-4253-f160-08d973705ffb"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "6620c3e2-5088-41a8-8be6-98c003153932"
                        },
                        "parentOrderId": {},
                        "merchantReferenceId": {},
                        "mcc": {
                          "type": "string",
                          "example": "5085"
                        },
                        "callbackUrl": {
                          "type": "string",
                          "example": "https://webhook.site/ed5ff8d8-5b2c-457c-b003-8659cbc1e6ed"
                        },
                        "billingAddress": {
                          "type": "object",
                          "properties": {
                            "countryCode": {},
                            "street": {},
                            "city": {},
                            "postCode": {}
                          }
                        },
                        "shippingAddress": {
                          "type": "object",
                          "properties": {
                            "countryCode": {},
                            "street": {},
                            "city": {},
                            "postCode": {}
                          }
                        },
                        "returnUrl": {},
                        "cardOnFile": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "tokenId": {},
                        "initiatedBy": {},
                        "agreementId": {},
                        "agreementType": {},
                        "amountVariability": {},
                        "paymentOperation": {
                          "type": "string",
                          "example": "Pay"
                        },
                        "custom": {},
                        "paymentIntent": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "c81d576e-bfe7-4377-1428-08dc69da66ec"
                            },
                            "parentPaymentIntentId": {},
                            "type": {
                              "type": "string",
                              "example": "MeezaPayment"
                            },
                            "number": {
                              "type": "string",
                              "example": "602061367920"
                            }
                          }
                        },
                        "restrictPaymentMethods": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "paymentMethods": {},
                        "platform": {},
                        "statementDescriptor": {},
                        "description": {},
                        "setDefaultPaymentMethod": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "recurrence": {},
                        "transactions": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "transactionId": {
                                "type": "string",
                                "example": "17cb2a05-55af-4086-dbad-08dc69da0e5a"
                              },
                              "type": {
                                "type": "string",
                                "example": "Pay"
                              },
                              "status": {
                                "type": "string",
                                "example": "Success"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 123,
                                "default": 0
                              },
                              "currency": {
                                "type": "string",
                                "example": "EGP"
                              },
                              "source": {
                                "type": "string",
                                "example": "HPP"
                              },
                              "authorizationCode": {},
                              "rrn": {
                                "type": "string",
                                "example": "996bc4c1-d8a8-4c36-a335-74429bb3b2d9"
                              },
                              "stan": {},
                              "paymentMethod": {
                                "type": "object",
                                "properties": {
                                  "type": {
                                    "type": "string",
                                    "example": "QR"
                                  },
                                  "brand": {
                                    "type": "string",
                                    "example": "MeezaDigital"
                                  },
                                  "cardholderName": {
                                    "type": "string",
                                    "example": ""
                                  },
                                  "maskedCardNumber": {
                                    "type": "string",
                                    "example": ""
                                  },
                                  "wallet": {
                                    "type": "string",
                                    "example": "MeezaDigital"
                                  },
                                  "expiryDate": {},
                                  "sameBank": {
                                    "type": "boolean",
                                    "example": false,
                                    "default": true
                                  },
                                  "issuingCountry": {},
                                  "fundingType": {},
                                  "issuingBank": {},
                                  "cardCategory": {}
                                }
                              },
                              "codes": {
                                "type": "object",
                                "properties": {
                                  "acquirerCode": {},
                                  "acquirerMessage": {},
                                  "responseCode": {
                                    "type": "string",
                                    "example": "000"
                                  },
                                  "responseMessage": {
                                    "type": "string",
                                    "example": "Success"
                                  },
                                  "detailedResponseCode": {
                                    "type": "string",
                                    "example": "000"
                                  },
                                  "detailedResponseMessage": {
                                    "type": "string",
                                    "example": "The operation was successful"
                                  }
                                }
                              },
                              "authenticationDetails": {},
                              "postilionDetails": {},
                              "terminalDetails": {},
                              "meezaDetails": {
                                "type": "object",
                                "properties": {
                                  "transactionId": {
                                    "type": "string",
                                    "example": "17cb2a05-55af-4086-dbad-08dc69da0e5a"
                                  },
                                  "meezaTransactionId": {
                                    "type": "string",
                                    "example": "996bc4c1-d8a8-4c36-a335-74429bb3b2d9"
                                  },
                                  "type": {
                                    "type": "string",
                                    "example": "P2M"
                                  },
                                  "transactionTimeStamp": {
                                    "type": "string",
                                    "example": "2024-05-10T12:41:24.7304291"
                                  },
                                  "adviceId": {
                                    "type": "string",
                                    "example": "aeb94d02-ac1e-4d89-a00b-deab0c06152d"
                                  },
                                  "senderId": {
                                    "type": "string",
                                    "example": "00201004353401"
                                  },
                                  "senderName": {
                                    "type": "string",
                                    "example": "Test sender"
                                  },
                                  "senderAddress": {
                                    "type": "string",
                                    "example": "Test address"
                                  },
                                  "receiverId": {
                                    "type": "string",
                                    "example": "156503411"
                                  },
                                  "receiverName": {},
                                  "receiverScheme": {},
                                  "receiverAddress": {},
                                  "amount": {
                                    "type": "integer",
                                    "example": 123,
                                    "default": 0
                                  },
                                  "currency": {
                                    "type": "string",
                                    "example": "EGP"
                                  },
                                  "description": {
                                    "type": "string",
                                    "example": ""
                                  },
                                  "responseCode": {
                                    "type": "string",
                                    "example": "00000"
                                  },
                                  "responseDescription": {
                                    "type": "string",
                                    "example": "Approved Or Completed Successfully"
                                  },
                                  "interchange": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "interchangeAction": {
                                    "type": "string",
                                    "example": ""
                                  },
                                  "reference1": {
                                    "type": "string",
                                    "example": "#0522blcdyOe_d0MUKAjcadpm7A0600"
                                  },
                                  "reference2": {
                                    "type": "string",
                                    "example": ""
                                  },
                                  "tips": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  },
                                  "convenienceFee": {
                                    "type": "integer",
                                    "example": 0,
                                    "default": 0
                                  }
                                }
                              },
                              "bnplDetails": {},
                              "bankInstallmentDetails": {},
                              "correlationId": {
                                "type": "string",
                                "example": "4f9bf790-f841-44f3-af22-8a57c85db60f"
                              },
                              "parentTransactionId": {},
                              "paymentAttemptId": {},
                              "acquirer": {},
                              "authorizationResponse": {},
                              "madaDetails": {},
                              "refundType": {},
                              "refundStatus": {},
                              "isExtensionComplete": {},
                              "extensionDate": {},
                              "deviceId": {},
                              "fingerPrintJson": {},
                              "fingerPrintRequestId": {},
                              "fingerPrintProviderName": {},
                              "geideaCodeDetails": {},
                              "visaInstallmentDetails": {},
                              "geideaCodeRefundDetails": {},
                              "createdDate": {
                                "type": "string",
                                "example": "2024-05-10T12:41:24.9359474"
                              },
                              "createdBy": {
                                "type": "string",
                                "example": "MeezaIntegrationApi"
                              },
                              "updatedDate": {
                                "type": "string",
                                "example": "2024-05-10T12:41:24.9359474"
                              },
                              "updatedBy": {}
                            }
                          }
                        },
                        "orderItems": {
                          "type": "array"
                        },
                        "isTokenPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "paymentMethod": {
                          "type": "object",
                          "properties": {
                            "type": {
                              "type": "string",
                              "example": "QR"
                            },
                            "brand": {
                              "type": "string",
                              "example": "MeezaDigital"
                            },
                            "cardholderName": {
                              "type": "string",
                              "example": ""
                            },
                            "maskedCardNumber": {
                              "type": "string",
                              "example": ""
                            },
                            "wallet": {
                              "type": "string",
                              "example": "MeezaDigital"
                            },
                            "expiryDate": {},
                            "sameBank": {
                              "type": "boolean",
                              "example": false,
                              "default": true
                            },
                            "issuingCountry": {},
                            "fundingType": {},
                            "issuingBank": {},
                            "cardCategory": {}
                          }
                        },
                        "totalAuthorizedAmount": {
                          "type": "integer",
                          "example": 123,
                          "default": 0
                        },
                        "totalCapturedAmount": {
                          "type": "integer",
                          "example": 123,
                          "default": 0
                        },
                        "totalRefundedAmount": {
                          "type": "integer",
                          "example": 0,
                          "default": 0
                        },
                        "orderSource": {
                          "type": "string",
                          "example": "GeideaGateway"
                        },
                        "paymentBrands": {
                          "type": "array",
                          "items": {
                            "type": "string",
                            "example": "meezadigital"
                          }
                        },
                        "multiCurrency": {
                          "type": "object",
                          "properties": {
                            "authCurrency": {
                              "type": "string",
                              "example": "EGP"
                            },
                            "authAmount": {
                              "type": "integer",
                              "example": 123,
                              "default": 0
                            },
                            "settleCurrency": {
                              "type": "string",
                              "example": "EGP"
                            },
                            "settleAmount": {
                              "type": "integer",
                              "example": 123,
                              "default": 0
                            },
                            "exchangeRate": {},
                            "exchangeFeePercentage": {},
                            "exchangeFeeAmount": {}
                          }
                        },
                        "isTest": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "cashOnDelivery": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "amountToCollect": {},
                        "isDownPayment": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "exchangeRate": {},
                        "exchangeFeePercentage": {},
                        "exchangeFeeAmount": {},
                        "deviceId": {
                          "type": "string",
                          "example": "14b90417-2522-4479-4b5b-08da6a10e762"
                        },
                        "gatewayDecision": {
                          "type": "string",
                          "example": "ContinueToPayer"
                        },
                        "subscriptionId": {},
                        "subscriptionOccurrenceId": {},
                        "refundType": {},
                        "refundStatus": {},
                        "bankId": {},
                        "isPayWithToken": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "customerName": {},
                        "customerEmail": {},
                        "createCustomer": {
                          "type": "boolean",
                          "example": false,
                          "default": true
                        },
                        "customerReferenceId": {},
                        "customerId": {},
                        "customerPhoneNumber": {},
                        "customerPhoneCountryCode": {},
                        "customerCustomValue": {},
                        "airLine": {},
                        "geideaCodePRN": {},
                        "geideaCodeExpiryDate": {},
                        "createdDate": {
                          "type": "string",
                          "example": "2024-05-10T12:41:24.9359474"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "MeezaIntegrationApi"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2024-05-10T12:41:24.9359474"
                        },
                        "updatedBy": {}
                      }
                    },
                    "paymentProviderSetting": {},
                    "tokenCryptogram": {},
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
<!-- https://docs.geidea.net/reference/send-notification.md -->

---
updatedAt: 2025-06-25T21:34:58.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Send Notification

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "base-url",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.merchant.geidea.net"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/pgw/api/v1/MeezaPaymentNotification": {
      "post": {
        "summary": "Send Notification",
        "description": "",
        "operationId": "send-notification",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "orderId"
                ],
                "properties": {
                  "orderId": {
                    "type": "string",
                    "description": "Unique ID for the order."
                  }
                }
              },
              "examples": {
                "Request Example": {
                  "value": {
                    "orderId": "72bde1e7-22cf-42d4-3bc4-08dc69da0e58"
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
                    "value": ""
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
<!-- https://docs.geidea.net/reference/create-subscription.md -->

---
updatedAt: 2026-05-19T09:24:41.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Create Subscriptions

This page will help you get started with Checkout - Subscription.

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Subscriptions - v2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net/subscriptions/api/v1",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.geidea.ae/subscriptions/api/v1",
      "description": "UAE - Production"
    },
    {
      "url": "https://api.merchant.geidea.net/subscriptions/api/v1",
      "description": "Egypt - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/direct/subscription": {
      "post": {
        "summary": "Create Subscriptions",
        "description": "This page will help you get started with Checkout - Subscription.",
        "operationId": "create-subscription",
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "recurringPaymentAmount",
                  "currency",
                  "cycleInterval",
                  "cycleFrequency",
                  "typeOfPayment",
                  "signature"
                ],
                "properties": {
                  "recurringPaymentAmount": {
                    "type": "number",
                    "description": "Subscription amount ex: 100.00",
                    "default": 100,
                    "format": "float"
                  },
                  "currency": {
                    "type": "string",
                    "description": "The currency of the payment. This is a 3-digit alphabetic code, following the ISO 4217 currency code standard. For example: AED",
                    "default": "AED",
                    "enum": [
                      "EGP",
                      "SAR",
                      "USD",
                      "EUR"
                    ]
                  },
                  "cycleInterval": {
                    "type": "string",
                    "description": "Frequency for which a subscription transaction must be executed.",
                    "default": "month",
                    "enum": [
                      "day",
                      "week",
                      "month",
                      "year"
                    ]
                  },
                  "cycleFrequency": {
                    "type": "integer",
                    "description": "Number of times the subscription must be executed 1, 2, etc...",
                    "default": 3,
                    "format": "int32"
                  },
                  "typeOfPayment": {
                    "type": "string",
                    "description": "Indicates type of Recurring Payment. RecurringPayment: means subsequent payment will be auto-collected from the customer based on his first payment  RecurringLink: means a payment link will be sent to the customer based on the cycle interval and frequency. The customer needs to be present every time to pay  If you are using Geidea Session or direct API's then you can pass typeOfPayment\" = 'RecurringPayment\"& \"isFirstPmtPBL\":false and collect the first payment from the customer via HPP.  The subsequent payments will be auto-collected from the customer based on the scheduled job",
                    "default": "RecurringPayment",
                    "enum": [
                      "RecurringLink",
                      "RecurringPayment"
                    ]
                  },
                  "customerId": {
                    "type": "string",
                    "description": "If you have already created a customer using the customerRequest object, you can pass it here. One of customerRequest Object or customerId is mandatory.",
                    "default": "aa6d9ce5-7441-4fff-7328-08dc3cbb2fe8"
                  },
                  "customerRequest": {
                    "type": "object",
                    "description": "Details of the customer required to create a customer. Once a customer is created you can send the customer Id in all future subscription requests. One of customerRequest Object or customerId is mandatory.",
                    "properties": {
                      "name": {
                        "type": "string",
                        "description": "Customer Name"
                      },
                      "email": {
                        "type": "string",
                        "description": "Email of customer. One of email or phoneNumber must be present."
                      },
                      "phoneCountryCode": {
                        "type": "string",
                        "description": "Country code of customer's phone number eg: \"+971\". If phoneNumber is passed, phoneCountryCode must be passed."
                      },
                      "phone": {
                        "type": "string",
                        "description": "Customer's phone number eg: \"511111111\". If phoneCountryCode is passed, phoneNumber must be passed. One of email or phoneNumber must be present."
                      },
                      "number": {
                        "type": "string"
                      }
                    }
                  },
                  "description": {
                    "type": "string",
                    "description": "The description of the subscription ex: TV channel plan A"
                  },
                  "startDate": {
                    "type": "string",
                    "description": "Start date of subscription. Ex: \"2024-03-05T09:26:07.472Z\""
                  },
                  "endDate": {
                    "type": "string",
                    "description": "The end date of the subscription. For creating an endless subscription do not pass the endDate. For creating a subscription for a specific period, pass the endDate or numberOfPayments"
                  },
                  "numberOfPayments": {
                    "type": "string",
                    "description": "The number of payments for the subscription. For creating an endless subscription do not pass the endDate. For creating a subscription for a specific period, pass the endDate or numberOfPayments"
                  },
                  "language": {
                    "type": "string",
                    "description": "The language to be used on the checkout page.",
                    "default": "en",
                    "enum": [
                      "en",
                      "ar"
                    ]
                  },
                  "isFirstPmtPBL": {
                    "type": "boolean",
                    "description": "Use this parameter as with value `true` or `false` depending upon how you would like to collect the first payment. If you pass this as `true` the customer will receive the first payment request as a payment link. If you are using Geidea Session or direct API's please pass the value as false. Default value will be true",
                    "default": true
                  },
                  "paylinkExpirationPeriod": {
                    "type": "string",
                    "description": "The payment link expiration date, is required only when the isFirstPmtPBL parameter is set to true. The default expiration period for the payment link is 7 days. If you want to use any cycle frequency less than 7 days, please make sure you are passing the expiration period accordingly."
                  },
                  "timestamp": {
                    "type": "string",
                    "description": "The timestamp of the moment at which the create subscription request has been initiated."
                  },
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request."
                  },
                  "AmountVariability": {
                    "type": "string",
                    "description": "Indicates whether the subscription amount is fixed or changing during the subscription. If value is \"FIXED\" then the amount does not change during the subscription. If the value is \"VARIABLE\" then amount can be changed for the subscription. Note: If \"FIXED\" is used then \"currency\", \"recurringPaymentAmount\" and \"cycleFrequency\" can't be updated",
                    "default": "VARIABLE",
                    "enum": [
                      "VARIABLE",
                      "FIXED"
                    ]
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
                    "value": "{\n    \"subscription\": {\n        \"customerName\": \"hsbc\",\n        \"customerEmail\": \"sub.test@geidea.net\",\n        \"customerPhoneCountryCode\": \"+971\",\n        \"customerPhone\": \"529872786\",\n        \"customerAddresses\": [],\n        \"subscriptionId\": \"8a055aa4-13d9-4f74-421d-08dc3cbb381c\",\n        \"merchantId\": \"0ee5274f-5b1a-4415-62a8-08dc20998061\",\n        \"merchantPublicKey\": \"db5d957d-a0fd-4a1e-9312-5eb7ae6b3db4\",\n        \"description\": \"Subscription #453293393959\",\n        \"recurringPaymentAmount\": 100,\n        \"currency\": \"AED\",\n        \"initialPaymentAmount\": null,\n        \"initialPaymentExpirationPeriod\": null,\n        \"startDate\": \"2024-03-08T00:00:00Z\",\n        \"endDate\": \"2124-03-08T00:00:00Z\",\n        \"cycleInterval\": \"Month\",\n        \"cycleFrequency\": 3,\n        \"occurrences\": [\n            {\n                \"occurrenceId\": \"9c6e2c11-82c1-4fc2-7e67-08dc3cbb3826\",\n                \"subscriptionId\": \"8a055aa4-13d9-4f74-421d-08dc3cbb381c\",\n                \"type\": \"Recurring\",\n                \"amount\": 100,\n                \"date\": \"2024-03-08T00:00:00Z\",\n                \"status\": \"NotProcessed\",\n                \"retries\": [],\n                \"paylinkId\": null,\n                \"orderId\": null,\n                \"isInFinalStatus\": false\n            }\n        ],\n        \"nextOccurrenceDate\": \"2024-03-08T00:00:00Z\",\n        \"status\": \"Created\",\n        \"typeOfPayment\": \"RecurringPayment\",\n        \"paylinkExpirationPeriod\": 7,\n        \"numberOfPayments\": null,\n        \"customerId\": \"d0edbc67-38b9-4ef4-7329-08dc3cbb2fe8\",\n        \"number\": \"453293393959\",\n        \"language\": \"AR\",\n        \"agreementId\": null,\n        \"merchantName\": \"\",\n        \"amountVariability\": \"FIXED\",\n        \"applePayRecurringToken\": null,\n        \"isFirstPmtPBL\": true,\n        \"createdDate\": \"2024-03-08T05:08:46.896845Z\",\n        \"createdBy\": \"DirectApi\",\n        \"updatedDate\": \"2024-03-08T05:08:46.896845Z\",\n        \"updatedBy\": null\n    },\n    \"responseCode\": \"000\",\n    \"detailedResponseCode\": \"000\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "subscription": {
                      "type": "object",
                      "properties": {
                        "customerName": {
                          "type": "string",
                          "example": "hsbc"
                        },
                        "customerEmail": {
                          "type": "string",
                          "example": "sub.test@geidea.net"
                        },
                        "customerPhoneCountryCode": {
                          "type": "string",
                          "example": "+971"
                        },
                        "customerPhone": {
                          "type": "string",
                          "example": "529872786"
                        },
                        "customerAddresses": {
                          "type": "array"
                        },
                        "subscriptionId": {
                          "type": "string",
                          "example": "8a055aa4-13d9-4f74-421d-08dc3cbb381c"
                        },
                        "merchantId": {
                          "type": "string",
                          "example": "0ee5274f-5b1a-4415-62a8-08dc20998061"
                        },
                        "merchantPublicKey": {
                          "type": "string",
                          "example": "db5d957d-a0fd-4a1e-9312-5eb7ae6b3db4"
                        },
                        "description": {
                          "type": "string",
                          "example": "Subscription #453293393959"
                        },
                        "recurringPaymentAmount": {
                          "type": "integer",
                          "example": 100,
                          "default": 0
                        },
                        "currency": {
                          "type": "string",
                          "example": "AED"
                        },
                        "initialPaymentAmount": {},
                        "initialPaymentExpirationPeriod": {},
                        "startDate": {
                          "type": "string",
                          "example": "2024-03-08T00:00:00Z"
                        },
                        "endDate": {
                          "type": "string",
                          "example": "2124-03-08T00:00:00Z"
                        },
                        "cycleInterval": {
                          "type": "string",
                          "example": "Month"
                        },
                        "cycleFrequency": {
                          "type": "integer",
                          "example": 3,
                          "default": 0
                        },
                        "occurrences": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "occurrenceId": {
                                "type": "string",
                                "example": "9c6e2c11-82c1-4fc2-7e67-08dc3cbb3826"
                              },
                              "subscriptionId": {
                                "type": "string",
                                "example": "8a055aa4-13d9-4f74-421d-08dc3cbb381c"
                              },
                              "type": {
                                "type": "string",
                                "example": "Recurring"
                              },
                              "amount": {
                                "type": "integer",
                                "example": 100,
                                "default": 0
                              },
                              "date": {
                                "type": "string",
                                "example": "2024-03-08T00:00:00Z"
                              },
                              "status": {
                                "type": "string",
                                "example": "NotProcessed"
                              },
                              "retries": {
                                "type": "array"
                              },
                              "paylinkId": {},
                              "orderId": {},
                              "isInFinalStatus": {
                                "type": "boolean",
                                "example": false,
                                "default": true
                              }
                            }
                          }
                        },
                        "nextOccurrenceDate": {
                          "type": "string",
                          "example": "2024-03-08T00:00:00Z"
                        },
                        "status": {
                          "type": "string",
                          "example": "Created"
                        },
                        "typeOfPayment": {
                          "type": "string",
                          "example": "RecurringPayment"
                        },
                        "paylinkExpirationPeriod": {
                          "type": "integer",
                          "example": 7,
                          "default": 0
                        },
                        "numberOfPayments": {},
                        "customerId": {
                          "type": "string",
                          "example": "d0edbc67-38b9-4ef4-7329-08dc3cbb2fe8"
                        },
                        "number": {
                          "type": "string",
                          "example": "453293393959"
                        },
                        "language": {
                          "type": "string",
                          "example": "AR"
                        },
                        "agreementId": {},
                        "merchantName": {
                          "type": "string",
                          "example": ""
                        },
                        "amountVariability": {
                          "type": "string",
                          "example": "FIXED"
                        },
                        "applePayRecurringToken": {},
                        "isFirstPmtPBL": {
                          "type": "boolean",
                          "example": true,
                          "default": true
                        },
                        "createdDate": {
                          "type": "string",
                          "example": "2024-03-08T05:08:46.896845Z"
                        },
                        "createdBy": {
                          "type": "string",
                          "example": "DirectApi"
                        },
                        "updatedDate": {
                          "type": "string",
                          "example": "2024-03-08T05:08:46.896845Z"
                        },
                        "updatedBy": {}
                      }
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "000"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "000"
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
                    "value": "{\n    \"responseMessage\": \"Customer processing failed\",\n    \"detailedResponseMessage\": \"Unable to create customer, combination of an email and phone number already exists\",\n    \"language\": \"EN\",\n    \"responseCode\": \"250\",\n    \"detailedResponseCode\": \"006\"\n}"
                  }
                },
                "schema": {
                  "type": "object",
                  "properties": {
                    "responseMessage": {
                      "type": "string",
                      "example": "Customer processing failed"
                    },
                    "detailedResponseMessage": {
                      "type": "string",
                      "example": "Unable to create customer, combination of an email and phone number already exists"
                    },
                    "language": {
                      "type": "string",
                      "example": "EN"
                    },
                    "responseCode": {
                      "type": "string",
                      "example": "250"
                    },
                    "detailedResponseCode": {
                      "type": "string",
                      "example": "006"
                    }
                  }
                }
              }
            }
          }
        },
        "deprecated": false,
        "x-readme": {
          "code-samples": [
            {
              "language": "curl",
              "code": "curl --location 'https://api.merchant.geidea.net/subscriptions/api/v1/direct/subscription' \\\n--header 'accept: text/plain' \\\n--header 'Authorization: Basic ZGI1ZDk1N2QtYTBmZC00YTFlLTkzMTItNWViN2FlNmIzZGI0OjA0NWRjYTJhLWM4MzMtNDVmMC04ZjIyLTQ0NGU1MGIwOGYwYw==' \\\n--header 'Content-Type: application/json' \\\n--data-raw '{\n    \"recurringPaymentAmount\": \"100\",\n    \"currency\": \"AED\",\n    \"cycleInterval\": \"month\",\n    \"cycleFrequency\": 3,\n    \"typeOfPayment\": \"RecurringPayment\",\n    \"customerRequest\": {\n        \"name\": \"hsbc\",\n        \"email\": \"sub.test@geidea.net\",\n        \"phoneCountryCode\": \"+971\",\n        \"phone\": \"529872786\",\n        \"number\": \"467715071205\"\n    }\n}'"
            }
          ],
          "samples-languages": [
            "curl"
          ]
        }
      }
    }
  },
  "x-readme": {
    "headers": [],
    "explorer-enabled": true,
    "proxy-enabled": true
  }
}
```


---
<!-- https://docs.geidea.net/reference/get-subscription-2.md -->

---
updatedAt: 2025-06-25T21:35:01.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Get Subscription

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Subscriptions - v2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net/subscriptions/api/v1",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.geidea.ae/subscriptions/api/v1",
      "description": "UAE - Production"
    },
    {
      "url": "https://api.merchant.geidea.net/subscriptions/api/v1",
      "description": "Egypt - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/direct/subscription/{subscriptionid}": {
      "get": {
        "summary": "Get Subscription",
        "description": "",
        "operationId": "get-subscription",
        "parameters": [
          {
            "name": "subscriptionid",
            "in": "path",
            "description": "The id that was generated on the creation of the subscription",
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
                  "signature"
                ],
                "properties": {
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request."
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
  }
}
```


---
<!-- https://docs.geidea.net/reference/cancel-subscription-2.md -->

---
updatedAt: 2025-06-25T21:35:02.000Z
agentTools:
  projectIndex: https://docs.geidea.net/llms.txt
---

# Cancel Subscription

# OpenAPI definition

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Subscriptions - v2",
    "version": "2.0"
  },
  "servers": [
    {
      "url": "https://api.ksamerchant.geidea.net/subscriptions/api/v1",
      "description": "Saudi Arabia - Production"
    },
    {
      "url": "https://api.geidea.ae/subscriptions/api/v1",
      "description": "UAE - Production"
    },
    {
      "url": "https://api.merchant.geidea.net/subscriptions/api/v1",
      "description": "Egypt - Production"
    }
  ],
  "components": {
    "securitySchemes": {
      "sec0": {
        "type": "http",
        "scheme": "basic"
      }
    }
  },
  "security": [
    {
      "sec0": []
    }
  ],
  "paths": {
    "/direct/subscription/{subscriptionid}/cancel": {
      "post": {
        "summary": "Cancel Subscription",
        "description": "",
        "operationId": "cancel-subscription",
        "parameters": [
          {
            "name": "subscriptionid",
            "in": "path",
            "description": "The id generated on the subscription creation",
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
                  "signature"
                ],
                "properties": {
                  "signature": {
                    "type": "string",
                    "description": "A parameter to ensure the security and authenticity of API communications. It involves generating a signature using the contents of the API request and secret keys, which is then sent along with the request."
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
  }
}
```
