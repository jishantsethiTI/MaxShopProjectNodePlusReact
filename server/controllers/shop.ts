/**
 * Shop controller — handlers for the public-facing /api routes: browsing
 * products, viewing one product, and managing the cart. Mounted via
 * routes/shop.ts. This is the "customer" side of the API; controllers/admin.ts
 * is the "manage products" side.
 */
import type { Request, Response } from 'express';
import { ObjectId } from 'mongodb';

import Product from '../models/product.ts';
import type { ProductDoc } from '../models/product.ts';
import Cart from '../models/cart.ts';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.fetchAll();
    res.json(products);
  } catch {
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

export const getProduct = async (req: Request, res: Response) => {
  try {
    const prodId = req.params.productId;
    if (!ObjectId.isValid(prodId)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }
    const product = await Product.findById(prodId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch {
    res.status(500).json({ message: 'Failed to fetch product' });
  }
};

/**
 * The cart file only stores {id, qty} pairs (see models/cart.ts), so this
 * joins each cart entry against the full product list to attach the
 * title/price/image the frontend needs to actually display the cart.
 * Any cart entry whose product no longer exists is silently dropped.
 */
export const getCart = async (req: Request, res: Response) => {
  try {
    const cart = await Cart.getCart();
    const products = await Product.fetchAll();
    const cartProducts = cart.products
      .map(cartItem => {
        // product._id is an ObjectId; cartItem.id is its hex string. Comparing
        // an ObjectId to a string with === is always false, so stringify first.
        const productData = products.find(product => product._id?.toString() === cartItem.id);
        return productData ? { productData, qty: cartItem.qty } : null;
      })
      .filter((item): item is { productData: ProductDoc; qty: number } => item !== null);
    res.json({ products: cartProducts, totalPrice: cart.totalPrice });
  } catch {
    res.status(500).json({ message: 'Failed to fetch cart' });
  }
};

export const postCart = async (req: Request, res: Response) => {
  try {
    const prodId = req.body.productId;
    if (!ObjectId.isValid(prodId)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }
    const product = await Product.findById(prodId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const cart = await Cart.addProduct(prodId, product.price);
    res.json(cart);
  } catch {
    res.status(500).json({ message: 'Failed to add to cart' });
  }
};

export const deleteCartProduct = async (req: Request, res: Response) => {
  try {
    const prodId = req.params.productId;
    if (!ObjectId.isValid(prodId)) {
      return res.status(400).json({ message: 'Invalid product id' });
    }
    const product = await Product.findById(prodId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    const cart = await Cart.deleteProduct(prodId, product.price);
    res.json(cart);
  } catch {
    res.status(500).json({ message: 'Failed to remove from cart' });
  }
};

// Orders aren't a real feature yet — this always returns an empty list.
// The original EJS version of this project had the same stub (an
// "orders.ejs" page with no real data behind it either).
export const getOrders = async (req: Request, res: Response) => {
  res.json([]);
};
