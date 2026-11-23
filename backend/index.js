import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

import 'dotenv/config';

import productRoutes from './routes/productRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import purchaseRoutes from './routes/purchaseRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { guestSession } from './src/middlewares/guestSession.ts';

import { fileURLToPath } from 'url';
import path, { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// start an express application
const app = express();

app.use(cors());
app.use(express.json());
app.use(guestSession);
app.use(express.static(path.join(__dirname, 'public')));

// Use routes - supporting clean /api/auth as well as legacy /auth
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes);

app.use('/product', productRoutes);
app.use('/brand', brandRoutes);
app.use('/category', categoryRoutes);
app.use('/purchase', purchaseRoutes);

// start server with connect to MongoDB database
const port = process.env.PORT || 5025;

if (process.env.NODE_ENV !== 'test') {
  mongoose
    .connect(process.env.MONGODB_CONNECTION_STRING)
    .then(() => {
      console.log('Connected to the database successfully!');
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
