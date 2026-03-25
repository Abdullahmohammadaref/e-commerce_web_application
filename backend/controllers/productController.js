import Product from '../models/product.model.js';
import sharp from "sharp";
import fs from "fs/promises";

// Edits uploaded images using sharp and fs before creating or editing a product
export const createProduct = async (req, res) => {
    try {
        let newProduct
        let image = null
        if (req.file) {
            await sharp(req.file.path).resize({
                width: 300,
                height: 300,
                fit: 'contain', //'contain'
                withoutEnlargement: true,
                background: {r:15, g:23, b:42, alpha:0}
            }).toFile(`./public/images/products/${req.file.filename}`)
            await fs.unlink(req.file.path)
            image = `/images/products/${req.file.filename}`
        }
        newProduct = await Product.create({
            name: req.body.name,
            category: req.body.category,
            brand: req.body.brand,
            price: req.body.price,
            stock: req.body.stock,
            isFeatured: req.body.isFeatured,
            description: req.body.description,
            image: image
        })
        res.status(201).json(newProduct)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const deleteProduct = async (req, res) => {
    try {
        const response = await Product.deleteOne({ _id: req.params.productId })
        if (response.deletedCount === 0) {
            res.status(404).json({ message: 'Deletion failed'})
        } else {
            res.status(200).json({message: 'Deleted Successfully'})
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

export const updateProduct = async (req, res) => {
    try {
        let updatedProduct
        const product = await Product.findOne({ _id: req.params.productId })
        if (!product) {
            throw new Error("Product couldn't be found")
        }
        if (req.file) {
            await sharp(req.file.path).resize({
                width: 300,
                height: 300,
                fit: 'contain', //'contain'
                withoutEnlargement: true,
                background: {r:15, g:23, b:42, alpha:0}
            }).toFile(`./public/images/products/${req.file.filename}`)
            await fs.unlink(req.file.path)
            updatedProduct = await product.updateOne({
                name: req.body.name,
                category: req.body.category,
                brand: req.body.brand,
                price: req.body.price,
                stock: req.body.stock,
                isFeatured: req.body.isFeatured,
                description: req.body.description,
                image: `/images/products/${req.file.filename}`
            })
        } else {
            updatedProduct = await product.updateOne({
                name: req.body.name,
                category: req.body.category,
                brand: req.body.brand,
                price: req.body.price,
                stock: req.body.stock,
                isFeatured: req.body.isFeatured,
                description: req.body.description,
            })
        }
        res.status(201).json(updatedProduct)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const readProducts = async (req, res) => {
    try {
        const products = await Product.find({})
        res.status(200).json(products)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const readProduct = async (req, res) => {
    try {
        const product = await Product.findOne({ _id: req.params.productId }).populate('category').populate('brand')
        if (!product) {
            res.status(404)
        } else {
            res.status(200).json(product)
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
// Query products by category or brand
export const readFilteredProductsByCategory = async (req, res) => {
    try {
        const products = await Product.find({ category: req.params.productId })
        if (!products) {
            res.status(404)
        } else {
            res.status(200).json(products)
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const readFilteredProductsByBrand = async (req, res) => {
    try {
        const products = await Product.find({ brand: req.params.productId })
        if (!products) {
            res.status(404)
        } else {
            res.status(200).json(products)
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}