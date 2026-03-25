import Category from "../models/category.model.js";
import Product from "../models/product.model.js";
import sharp from "sharp";
import fs from "fs/promises";


// Edits uploaded images using sharp and fs before creating or editing a category
export const createCategory = async (req, res) => {
    try {
        let newCategory
        let image = null
        if (req.file) {
            await sharp(req.file.path).resize({
                width: 300,
                height: 300,
                fit: 'contain', //'contain'
                withoutEnlargement: true,
                background: {r:15, g:23, b:42, alpha:0}
            }).toFile(`./public/images/categories/${req.file.filename}`)
            await fs.unlink(req.file.path)
            image = `/images/categories/${req.file.filename}`
        }
        newCategory = await Category.create({ name: req.body.name, isFeatured: req.body.isFeatured, image: image })
        res.status(201).json(newCategory)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const updateCategory = async (req, res) => {
    try {
        let updatedCategory
        const category = await Category.findOne({ _id: req.params.categoryId })
        if (!category) {
            throw new Error("Category couldn't be found")
        }
        if (req.file) {
            await sharp(req.file.path).resize({
                width: 300,
                height: 300,
                fit: 'contain', //'inside'
                withoutEnlargement: true,
                background: {r:15, g:23, b:42, alpha:0}
            }).toFile(`./public/images/categories/${req.file.filename}`)
            await fs.unlink(req.file.path)
            updatedCategory = await category.updateOne({ name: req.body.name, isFeatured: req.body.isFeatured, image: `/images/categories/${req.file.filename}` })
        } else {
            updatedCategory = await category.updateOne({ name: req.body.name, isFeatured: req.body.isFeatured })
        }
        res.status(201).json(updatedCategory)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
// Deletes a category and all its related products

export const deleteCategory = async (req, res) => {
    try {
        const response = await Category.deleteOne({ _id: req.params.categoryId })
        if (response.deletedCount === 0) {
            return res.status(404).json({ message: 'Deletion failed: Category not found.'})
        } else {
            await Product.deleteMany({ category: req.params.categoryId })
            return res.status(200).json({message: 'Deleted Successfully'})
        }
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}
export const readCategories = async (req, res) => {
    try {
        const categories = await Category.find({})
        res.status(200).json(categories)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const readCategory = async (req, res) => {
    try {
        const category = await Category.findOne({ _id: req.params.categoryId })
        if (!category) {
            res.status(404)
        } else {
            res.status(200).json(category)
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}