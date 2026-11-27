/**
 * @file index.js
 * @description Main Express application entry point. Configures CORS, JSON parsing,
 * guest sessions, static asset routes, and API endpoints for auth, catalog, and storefront settings.
 */

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import 'dotenv/config';
import { fileURLToPath } from 'url';
import path, { dirname } from 'path';

import productRoutes from './routes/productRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import attributeRoutes from './routes/attributeRoutes.js';
import purchaseRoutes from './routes/purchaseRoutes.js';
import authRoutes from './routes/authRoutes.js';
import storefrontRoutes from './routes/storefrontRoutes.js';
import warehouseRoutes from './src/routes/warehouseRoutes.ts';
import cartRoutes from './src/routes/cartRoutes.ts';
import wishlistRoutes from './src/routes/wishlistRoutes.ts';
import './src/models/warehouse.model.ts';
import './src/models/cart.model.ts';
import './src/models/wishlist.model.ts';
import AttributeDefinition from './models/attribute.model.js';
import Product from './models/product.model.js';
import { ensureDefaultAttributes, syncCatalogDerivedData } from './utils/catalogSpecs.js';
import { guestSession } from './src/middlewares/guestSession.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

app.use(cors({ exposedHeaders: ['x-guest-session'] }));
app.use(express.json());
app.use(guestSession);

// Serve public static assets and local media uploads
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/uploads/products', express.static(path.join(__dirname, 'uploads/products')));
app.use('/uploads/documents', express.static(path.join(__dirname, 'uploads/documents')));

// Auth Routes (REST /api/auth + legacy /auth)
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

// Catalog & Product Discovery Routes (REST /api/ + legacy paths)
app.use('/api/products', productRoutes);
app.use('/product', productRoutes);

app.use('/api/categories', categoryRoutes);
app.use('/category', categoryRoutes);

app.use('/api/attributes', attributeRoutes);
app.use('/attribute', attributeRoutes);

app.use('/api/brands', brandRoutes);
app.use('/brand', brandRoutes);

app.use('/api/purchases', purchaseRoutes);
app.use('/purchase', purchaseRoutes);

// Dynamic Storefront CMS, Draft/Publish & Business Warehouse Settings Routes
app.use('/api/settings/storefront', storefrontRoutes);
app.use('/settings/storefront', storefrontRoutes);
app.use('/api/settings/warehouses', warehouseRoutes);

// Hybrid Guest/Authenticated Cart & Wishlist Engine Routes
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);

const port = process.env.PORT || 5025;

if (process.env.NODE_ENV !== 'test') {
  mongoose
    .connect(process.env.MONGODB_CONNECTION_STRING)
    .then(async () => {
      console.log('Connected to the database successfully!');
      const [attrCount, unindexedProdCount] = await Promise.all([
        AttributeDefinition.countDocuments(),
        Product.countDocuments({
          status: 'active',
          $or: [
            { categoryAncestors: { $size: 0 } },
            { categoryAncestors: { $exists: false } }
          ]
        })
      ]);
      if (attrCount === 0 || unindexedProdCount > 0) {
        await ensureDefaultAttributes();
        await syncCatalogDerivedData();
        console.log('Synchronized default attributes and catalog ancestor paths.');
      }
      app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.log('Error connecting to the database.', error);
    });
}

export { app };
export default app;
