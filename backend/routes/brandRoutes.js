import express from "express";

import {imageUpload} from "../middlewares/handleImageUpload.js";
import { createBrand, deleteBrand, readBrand, readBrands, updateBrand } from '../controllers/brandController.js'

const router = express.Router();

// Create and Update endpoints using Multer middleware to handle image uploads before moving to controllers
router.post('/create-brand', imageUpload.single('image'), createBrand)
router.put('/update-brand/:brandId', imageUpload.single('image'), updateBrand)

router.delete('/delete-brand/:brandId', deleteBrand)
router.get('/read-brands', readBrands)
router.get('/:brandId', readBrand)

export default router;