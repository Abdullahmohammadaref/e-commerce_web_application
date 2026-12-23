/**
 * @file seoController.ts
 * @description Dynamic /sitemap.xml and /robots.txt generators for public storefront routes.
 */

import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import Product from '../../models/product.model.js';

const ProductModel = Product as unknown as mongoose.Model<{ slug: string; updatedAt?: Date }>;

export async function getRobotsTxt(_req: Request, res: Response): Promise<void> {
  const base = (process.env.PUBLIC_APP_URL || 'http://localhost:5180').replace(/\/+$/, '');
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${base}/sitemap.xml\n`);
}

export async function getSitemapXml(_req: Request, res: Response): Promise<void> {
  const base = (process.env.PUBLIC_APP_URL || 'http://localhost:5180').replace(/\/+$/, '');
  const products = await ProductModel.find({ status: 'active' }).select('slug updatedAt').limit(500).lean();
  const staticPaths = ['/', '/catalogue', '/categories', '/brands', '/faq', '/contact', '/policies/returns', '/policies/privacy', '/policies/terms', '/policies/warranty'];
  const urls = [
    ...staticPaths.map((p) => `<url><loc>${base}${p}</loc></url>`),
    ...products.map((p) => `<url><loc>${base}/product/${encodeURIComponent(p.slug)}</loc></url>`),
  ];
  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`);
}
