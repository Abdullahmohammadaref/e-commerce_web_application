import Brand from "../models/brand.model.js";
import Product from "../models/product.model.js";

import sharp from "sharp";
import fs from "fs/promises";

// Edits uploaded images using sharp and fs before creating or editing a brand
export const createBrand = async (req, res) => {
    try {
        let newBrand
        let image = null
        if (req.file) {
            await sharp(req.file.path).resize({
                width: 300,
                height: 300,
                fit: 'contain',
                withoutEnlargement: true,
                background: {r:15, g:23, b:42, alpha:0}
            }).toFile(`./public/images/brands/${req.file.filename}`)
            await fs.unlink(req.file.path)
            image = `/images/brands/${req.file.filename}`
        }
        newBrand = await Brand.create({ name: req.body.name, isFeatured: req.body.isFeatured, image: image })
        res.status(201).json(newBrand)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const updateBrand = async (req, res) => {
    try {
        let updatedBrand
        const brand = await Brand.findOne({ _id: req.params.brandId })
        if (!brand) {
            throw new Error("Brand couldn't be found")
        }
        if (req.file) {
            await sharp(req.file.path).resize({
                width: 300,
                height: 300,
                fit: 'contain',
                withoutEnlargement: true,
                background: {r:15, g:23, b:42, alpha:0}
            }).toFile(`./public/images/brands/${req.file.filename}`)
            await fs.unlink(req.file.path)
            updatedBrand = await brand.updateOne({ name: req.body.name, isFeatured: req.body.isFeatured, image: `/images/brands/${req.file.filename}` })
        } else {
            updatedBrand = await brand.updateOne({ name: req.body.name, isFeatured: req.body.isFeatured })
        }
        res.status(201).json(updatedBrand)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
// Deletes a brand and all its related products
export const deleteBrand = async (req, res) => {
    try {
        const response = await Brand.deleteOne({ _id: req.params.brandId })
        if (response.deletedCount === 0) {
            return res.status(404).json({ message: 'Deletion failed: Brand not found.'})
        } else {
            await Product.deleteMany({ brand: req.params.brandId })
            return res.status(200).json({message: 'Deleted Successfully'})
        }
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }
}

export const readBrands = async (req, res) => {
    try {
        const brands = await Brand.find({})
        res.status(200).json(brands)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
export const readBrand = async (req, res) => {
    try {
        const brand = await Brand.findOne({ _id: req.params.brandId })
        if (!brand) {
            res.status(404)
        } else {
            res.status(200).json(brand)
        }
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
