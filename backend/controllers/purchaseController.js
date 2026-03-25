import Product from '../models/product.model.js';
import Purchase from "../models/purchase.model.js";
import {
    ApiError,
    Client,
    Environment,
    LogLevel,
    OrdersController,
    PaymentsController,
} from "@paypal/paypal-server-sdk";

//code form PayPal docs
const client = new Client({
    clientCredentialsAuthCredentials: {
        oAuthClientId: process.env.PAYPAL_CLIENT_ID,
        oAuthClientSecret: process.env.PAYPAL_CLIENT_SECRET,
    },
    timeout: 0,
    environment: Environment.Sandbox,
    logging: {
        logLevel: LogLevel.Info,
        logRequest: { logBody: true },
        logResponse: { logHeaders: true },
    },
});
const ordersController = new OrdersController(client);
const paymentsController = new PaymentsController(client);
const createOrder = async (products) => {
    let totalValue = 0
    const items = []
    for (const product of products) {
        totalValue += product.price * product.quantity
        items.push(
            {
                name: `${product.name}`,
                unitAmount: {
                    currencyCode: "EUR",
                    value: `${product.price}`,
                },
                quantity: `${product.quantity}`,
                description: `${product.description}`,
            }
        )
    }
    const collect = {
        body: {
            intent: "CAPTURE",
            purchaseUnits: [
                {
                    amount: {
                        currencyCode: "EUR",
                        value: `${totalValue}`,
                        breakdown: {
                            itemTotal: {
                                currencyCode: "EUR",
                                value: `${totalValue}`,
                            },
                        },
                    },
                    items: items,
                },
            ],
        },
        prefer: "return=minimal",
    };
    try {
        const { body, ...httpResponse } = await ordersController.createOrder(
            collect
        );
        return {
            jsonResponse: JSON.parse(body),
            httpStatusCode: httpResponse.statusCode,
        };
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(error.message);
        }
    }
};
const captureOrder = async (orderID) => {
    const collect = {
        id: orderID,
        prefer: "return=minimal",
    };

    try {
        const { body, ...httpResponse } = await ordersController.captureOrder(
            collect
        );
        return {
            jsonResponse: JSON.parse(body),
            httpStatusCode: httpResponse.statusCode,
        };
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(error.message);
        }
    }
};


// communicate with PayPal and the frontend application and create a purchase
export const createPurchase = async (req, res) => {
    try {
        const { jsonResponse, httpStatusCode } = await createOrder(req.body.products);
        res.status(httpStatusCode).json(jsonResponse);
    } catch (error) {
        console.error("Failed to create order:", error);
        res.status(500).json({ error: "Failed to create order." });
    }
}
export const capturePurchase = async (req, res) => {
    try {
        const { orderID, products, user } = req.body;
        const { jsonResponse, httpStatusCode } = await captureOrder(orderID);

        let totalValue = 0
        const productRecord = []
        for (const product of products) {
            totalValue += product.price * product.quantity
            const productObject = await Product.findOne({ _id: product._id })
            if (!productObject) {
                throw new Error("Product couldn't be found")
            }
            if (productObject.stock < product.quantity) {
                throw new Error("stock less than quantity")
            }
            productObject.stock -= product.quantity
            await productObject.save()
            productRecord.push({
                productId: product._id,
                name: product.name,
                image: product.image,
                quantity: product.quantity,
                price: product.price
            })
        }
        await Purchase.create({
            User: user._id,
            Products: productRecord
        })

        res.status(httpStatusCode).json(jsonResponse);
    } catch (error) {
        console.error("Failed to create order:", error);
        res.status(500).json({ error: "Failed to capture order." });
    }
}

export const readPurchases = async (req, res) =>{
    try {
        const purchases = await Purchase.find({ User: req.params.userId })
        if (!purchases) {
            res.status(404)
        } else {
            res.status(200).json(purchases)
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
