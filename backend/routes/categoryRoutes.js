import express from "express";

import {imageUpload} from "../middlewares/handleImageUpload.js";
import { createCategory, deleteCategory, readCategory, readCategories, updateCategory } from '../controllers/categoryController.js'

const router = express.Router();

// Create and Update endpoints using Multer middleware to handle image uploads before moving to controllers
router.post('/create-category', imageUpload.single('image'), createCategory)
router.put('/update-category/:categoryId', imageUpload.single('image'), updateCategory)

router.delete('/delete-category/:categoryId', deleteCategory)
router.get('/read-categories', readCategories)
router.get('/:categoryId', readCategory)

export default router;