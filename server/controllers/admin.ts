/**
 * Admin controller — handlers for /api/admin/products (create/update/delete),
 * mounted via routes/admin.ts. This is the "manage products" side of the
 * API; controllers/shop.ts is the "browse products" side.
 *
 * Every handler wraps DB calls in try/catch so an unexpected DB error returns
 * a 500 JSON response instead of crashing the Node process (unhandled promise
 * rejection crashes the process in Node 15+).
 */
import type { Request, Response } from 'express';
import { ObjectId } from 'mongodb';

import Product from '../models/product.ts';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.fetchAll();
    res.json(products);
  } catch {
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

function validateProductBody(body: Record<string, unknown>) {
  const { title, imageUrl, price, description } = body;
  if (!title || !imageUrl || price === undefined || !description) {
    return 'title, imageUrl, price and description are all required';
  }
  if (isNaN(Number(price)) || Number(price) <= 0) {
    return 'price must be a positive number';
  }
  return null;
}

export const postProduct = async (req: Request, res: Response) => {
  const error = validateProductBody(req.body);
  if (error) return res.status(400).json({ message: error });

  try {
    const { title, imageUrl, price, description } = req.body;
    const product = new Product(null, title, imageUrl, description, price);
    await product.save();
    res.status(201).json(product);
  } catch {
    res.status(500).json({ message: 'Failed to create product' });
  }
};

export const putProduct = async (req: Request, res: Response) => {
  // productId is a MongoDB _id hex string. Reject anything that isn't a
  // valid ObjectId before it reaches the model (new ObjectId(...) would
  // otherwise throw on a malformed string).
  const prodId = req.params.productId;
  if (!ObjectId.isValid(prodId)) {
    return res.status(400).json({ message: 'Invalid product id' });
  }

  const error = validateProductBody(req.body);
  if (error) return res.status(400).json({ message: error });

  try {
    const { title, imageUrl, price, description } = req.body;
    const product = new Product(prodId, title, imageUrl, description, price);
    await product.save();
    res.json(product);
  } catch {
    res.status(500).json({ message: 'Failed to update product' });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  const prodId = req.params.productId;
  if (!ObjectId.isValid(prodId)) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
  try {
    await Product.deleteById(prodId);
    res.status(204).end();
  } catch {
    res.status(500).json({ message: 'Failed to delete product' });
  }
};
