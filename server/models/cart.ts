/**
 * Cart model — intentionally file-based, NOT MySQL.
 *
 * Unlike models/product.ts, this model reads and writes a plain JSON file
 * (data/cart.json) via fs/promises. That's a deliberate simplification for
 * this learning project, not an oversight: there's only ever one shared
 * cart (no user accounts/sessions exist in this app), so a single JSON
 * file is enough, and it means the Cart model can be understood without
 * knowing any SQL at all.
 */
import fs from 'fs/promises';
import path from 'path';

const p = path.join(import.meta.dirname, '..', 'data', 'cart.json');

interface CartProduct {
  // The product's _id as a hex string (see models/product.ts). Stored as a
  // string, not an ObjectId, since this is written to a plain JSON file.
  id: string;
  qty: number;
}

interface CartData {
  products: CartProduct[];
  totalPrice: number;
}

/** Reads data/cart.json, or returns an empty cart if the file doesn't exist yet. */
async function readCart(): Promise<CartData> {
  try {
    const fileContent = await fs.readFile(p);
    return JSON.parse(fileContent.toString());
  } catch {
    return { products: [], totalPrice: 0 };
  }
}

export default class Cart {
  /** Adds a product to the cart, or bumps its quantity by one if it's already in there. */
  static async addProduct(id: string, productPrice: string | number): Promise<CartData> {
    const cart = await readCart();
    const existingProductIndex = cart.products.findIndex(prod => prod.id === id);
    const existingProduct = cart.products[existingProductIndex];
    if (existingProduct) {
      cart.products = [...cart.products];
      cart.products[existingProductIndex] = { ...existingProduct, qty: existingProduct.qty + 1 };
    } else {
      cart.products = [...cart.products, { id, qty: 1 }];
    }
    cart.totalPrice = cart.totalPrice + +productPrice;
    await fs.writeFile(p, JSON.stringify(cart));
    return cart;
  }

  static async deleteProduct(id: string, productPrice: string | number): Promise<CartData> {
    const cart = await readCart();
    const product = cart.products.find(prod => prod.id === id);
    if (!product) {
      return cart;
    }
    cart.products = cart.products.filter(prod => prod.id !== id);
    cart.totalPrice = cart.totalPrice - +productPrice * product.qty;
    await fs.writeFile(p, JSON.stringify(cart));
    return cart;
  }

  static async getCart(): Promise<CartData> {
    return readCart();
  }
}
