import express from "express";

import { createPurchase, capturePurchase, readPurchases } from '../controllers/purchaseController.js'

const router = express.Router();

// Paypal endpoints
router.post("/api/create-purchase", createPurchase);
router.post("/api/capture-purchase", capturePurchase);

router.get('/read-purchases/:userId', readPurchases)

export default router;