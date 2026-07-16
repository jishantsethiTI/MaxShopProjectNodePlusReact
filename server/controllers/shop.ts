/**
 * Shop controller — handlers for the public-facing /api routes: browsing
 * products, viewing one product, and managing the cart. Mounted via
 * routes/shop.ts. This is the "customer" side of the API; controllers/admin.ts
 * is the "manage products" side.
 */
import type { Request, Response } from 'express';

import Product from '../models/product.ts';
import Cart from '../models/cart.ts';

export const getProducts = async (req: Request, res: Response) => {
  const products = await Product.fetchAll();
  res.json(products);
};

export const getProduct = async (req: Request, res: Response) => {
  const prodId = Number(req.params.productId);
  if (Number.isNaN(prodId)) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
  const product = await Product.findById(prodId);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  res.json(product);
};

/**
 * The cart file only stores {id, qty} pairs (see models/cart.ts), so this
 * joins each cart entry against the full product list to attach the
 * title/price/image the frontend needs to actually display the cart.
 * Any cart entry whose product no longer exists is silently dropped.
 */
export const getCart = async (req: Request, res: Response) => {
  const cart = await Cart.getCart();
  const products = await Product.fetchAll();
  const cartProducts = cart.products
    .map(cartItem => {
      const productData = products.find(product => product.id === cartItem.id);
      return productData ? { productData, qty: cartItem.qty } : null;
    })
    .filter((item): item is { productData: Product; qty: number } => item !== null);
  res.json({ products: cartProducts, totalPrice: cart.totalPrice });
};

export const postCart = async (req: Request, res: Response) => {
  const prodId = Number(req.body.productId);
  if (Number.isNaN(prodId)) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
  const product = await Product.findById(prodId);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  const cart = await Cart.addProduct(prodId, product.price);
  res.json(cart);
};

export const deleteCartProduct = async (req: Request, res: Response) => {
  const prodId = Number(req.params.productId);
  if (Number.isNaN(prodId)) {
    return res.status(400).json({ message: 'Invalid product id' });
  }
  const product = await Product.findById(prodId);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  const cart = await Cart.deleteProduct(prodId, product.price);
  res.json(cart);
};

// Orders aren't a real feature yet — this always returns an empty list.
// The original EJS version of this project had the same stub (an
// "orders.ejs" page with no real data behind it either).
export const getOrders = async (req: Request, res: Response) => {
  res.json([]);
};
