/**
 * Admin controller — handlers for /api/admin/products (create/update/delete),
 * mounted via routes/admin.ts. This is the "manage products" side of the
 * API; controllers/shop.ts is the "browse products" side.
 */
import type { Request, Response } from 'express';

import Product from '../models/product.ts';

export const getProducts = async (req: Request, res: Response) => {
  const products = await Product.fetchAll();
  res.json(products);
};

export const postProduct = async (req: Request, res: Response) => {
  const { title, imageUrl, price, description } = req.body;
  const product = new Product(null, title, imageUrl, description, price);
  await product.save();
  res.status(201).json(product);
};

export const putProduct = async (req: Request, res: Response) => {
  // req.params.productId comes in from the URL as a string, but the
  // Product model (and the MySQL id column) expects a number — this
  // guard converts it and rejects anything that isn't a real number
  // before it ever reaches the database.
  const prodId = Number(req.params.productId);
  if (Number.isNaN(prodId)) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
  const { title, imageUrl, price, description } = req.body;
  const product = new Product(prodId, title, imageUrl, description, price);
  await product.save();
  res.json(product);
};

export const deleteProduct = async (req: Request, res: Response) => {
  const prodId = Number(req.params.productId);
  if (Number.isNaN(prodId)) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
  await Product.deleteById(prodId);
  res.status(204).end();
};
