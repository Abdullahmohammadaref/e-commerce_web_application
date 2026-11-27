/**
 * @file handleImageUpload.js
 * @description Multer and Sharp media pipeline for local, zero-third-party asset optimization.
 * Handles WebP image conversion, 400px catalog thumbnails, and technical PDF cut-sheet validation.
 */

import multer from 'multer';
import sharp from 'sharp';
import fs from 'fs/promises';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const UPLOAD_ROOT = path.resolve(__dirname, '../uploads');
const TEMP_DIR = path.join(UPLOAD_ROOT, 'temp');
const PRODUCTS_DIR = path.join(UPLOAD_ROOT, 'products');
const DOCUMENTS_DIR = path.join(UPLOAD_ROOT, 'documents');

// Ensure destination directories exist
[TEMP_DIR, PRODUCTS_DIR, DOCUMENTS_DIR].forEach((dir) => {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, TEMP_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (_req, file, cb) => {
  const allowedImageMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  const allowedDocMimes = ['application/pdf'];

  if (allowedImageMimes.includes(file.mimetype) || allowedDocMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Only JPEG, PNG, WebP and PDF files are allowed.`));
  }
};

export const mediaUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024 // 25MB limit (for cut-sheets)
  }
});

// Legacy export compatibility
export const imageUpload = mediaUpload;

/**
 * Optimizes an uploaded image file into full-size WebP and 400px thumbnail WebP
 * @param {string} tempPath - Absolute or relative path to the temporary file
 * @param {string} filenameBase - Unique base name for generated files
 * @returns {Promise<{ imageUrl: string, thumbnailUrl: string }>}
 */
export async function optimizeProductImage(tempPath, filenameBase) {
  const fullFilename = `${filenameBase}.webp`;
  const thumbFilename = `${filenameBase}_thumb.webp`;

  const fullDest = path.join(PRODUCTS_DIR, fullFilename);
  const thumbDest = path.join(PRODUCTS_DIR, thumbFilename);

  // 1. Full size image (max width 1600px, WebP quality 85)
  await sharp(tempPath)
    .resize({
      width: 1600,
      fit: 'inside',
      withoutEnlargement: true
    })
    .webp({ quality: 85 })
    .toFile(fullDest);

  // 2. Thumbnail (max width 400px, WebP quality 80)
  await sharp(tempPath)
    .resize({
      width: 400,
      fit: 'inside',
      withoutEnlargement: true
    })
    .webp({ quality: 80 })
    .toFile(thumbDest);

  // Remove temporary source file
  try {
    await fs.unlink(tempPath);
  } catch (_e) {
    // Ignore error if file was already moved/deleted
  }

  return {
    imageUrl: `/uploads/products/${fullFilename}`,
    thumbnailUrl: `/uploads/products/${thumbFilename}`
  };
}

/**
 * Validates and moves an uploaded technical PDF cut-sheet
 * @param {string} tempPath - Path to temp file
 * @param {string} originalName - Original filename
 * @returns {Promise<string>} - Public URL path to document
 */
export async function processTechnicalCutSheet(tempPath, originalName) {
  const sanitizedName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const filename = `${Date.now()}-${sanitizedName}`;
  const dest = path.join(DOCUMENTS_DIR, filename);

  await fs.rename(tempPath, dest);
  return `/uploads/documents/${filename}`;
}

/**
 * Express middleware to process product media after multer has stored files in temp
 */
export async function processProductMediaMiddleware(req, _res, next) {
  try {
    const files = req.files || (req.file ? { [req.file.fieldname]: [req.file] } : null);

    if (!files) {
      return next();
    }

    const uniqueId = `prod_${Date.now()}_${Math.round(Math.random() * 1e6)}`;

    // Process primary image
    const imageFiles = files.image || (req.file && req.file.fieldname === 'image' ? [req.file] : null);
    if (imageFiles && imageFiles[0]) {
      const imgResult = await optimizeProductImage(imageFiles[0].path, uniqueId);
      req.processedImage = imgResult.imageUrl;
      req.processedThumbnail = imgResult.thumbnailUrl;
    }

    // Process secondary hover image
    const hoverImageFiles = files.hoverImage || (req.file && req.file.fieldname === 'hoverImage' ? [req.file] : null);
    if (hoverImageFiles && hoverImageFiles[0]) {
      const hoverResult = await optimizeProductImage(hoverImageFiles[0].path, `${uniqueId}_hover`);
      req.processedHoverImage = hoverResult.imageUrl;
      req.processedHoverThumbnail = hoverResult.thumbnailUrl;
    }

    // Process additional gallery images (multi-upload)
    if (Array.isArray(files.galleryFiles) && files.galleryFiles.length > 0) {
      const uploadedUrls = [];
      for (let idx = 0; idx < files.galleryFiles.length; idx++) {
        const galResult = await optimizeProductImage(files.galleryFiles[idx].path, `${uniqueId}_gal_${idx}`);
        uploadedUrls.push(galResult.imageUrl);
      }
      req.processedGalleryImages = uploadedUrls;
    }

    // Process cut-sheet PDF
    const pdfFiles = files.pdf || files.specSheet || (req.file && (req.file.fieldname === 'pdf' || req.file.fieldname === 'specSheet') ? [req.file] : null);
    if (pdfFiles && pdfFiles[0]) {
      const pdfUrl = await processTechnicalCutSheet(pdfFiles[0].path, pdfFiles[0].originalname);
      req.processedSpecSheet = pdfUrl;
    }

    next();
  } catch (error) {
    next(error);
  }
}
