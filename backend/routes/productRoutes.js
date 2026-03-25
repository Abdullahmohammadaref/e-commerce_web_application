import express from 'express'

import {imageUpload} from "../middlewares/handleImageUpload.js";
import { createProduct, deleteProduct, readProduct, readProducts, updateProduct, readFilteredProductsByCategory, readFilteredProductsByBrand } from '../controllers/productController.js'

const router = express.Router();

// Create and Update endpoints using Multer middleware to handle image uploads before moving to controllers
router.post('/create-product', imageUpload.single('image'), createProduct)
router.put('/update-product/:productId', imageUpload.single('image'), updateProduct)

router.delete('/delete-product/:productId', deleteProduct)
router.get('/read-products', readProducts)
router.get('/:productId', readProduct)

// Getting products based on a specific category or brand
router.get('/categories/:productId', readFilteredProductsByCategory)
router.get('/brands/:productId', readFilteredProductsByBrand)

export default router;