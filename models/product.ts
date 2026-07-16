/**
 * Product model — the MySQL-backed data layer for products.
 *
 * Routes and controllers never talk to the database directly; they always
 * go through this class. Compare with models/cart.ts, which is NOT
 * MySQL-backed (see that file's top comment for why).
 */
import dbPool from '../util/database.ts';

import Cart from './cart.ts';
import type { ResultSetHeader } from 'mysql2';

export default class Product {
  id: number | null;
  title: string;
  imageUrl: string;
  description: string;
  price: string | number;

  constructor(
    id: number | null,
    title: string,
    imageUrl: string,
    description: string,
    price: string | number
  ) {
    this.id = id;
    this.title = title;
    this.imageUrl = imageUrl;
    this.description = description;
    this.price = price;
  }

  /**
   * Creates a new row (INSERT) if this product has no id yet, or updates
   * the existing row (UPDATE) if it does. Either way the instance you
   * called this on is returned with `id` filled in, so the caller can
   * send it straight back in an API response.
   */
  async save(): Promise<Product> {
    if (this.id) {
      await dbPool.execute(
        'UPDATE products SET title = ?, price = ?, imageUrl = ?, description = ? WHERE id = ?',
        [this.title, this.price, this.imageUrl, this.description, this.id]
      );
      return this;
    }
    // `result.insertId` is the real auto-increment id MySQL just assigned.
    // Reading it back here (instead of guessing an id client-side) is what
    // lets the API response contain the product's actual, permanent id.
    const [result] = (await dbPool.execute(
      'INSERT INTO products (title, price, imageUrl, description) VALUES (?, ?, ?, ?)',
      [this.title, this.price, this.imageUrl, this.description]
    )) as [ResultSetHeader, unknown];
    this.id = result.insertId;
    return this;
  }

  /**
   * Deletes the product, then also removes it from the cart (if it was in
   * there) so the cart never points at a product id that no longer exists.
   */
  static async deleteById(id: number): Promise<void> {
    const product = await Product.findById(id);
    await dbPool.execute('DELETE FROM products WHERE id = ?', [id]);
    if (product) {
      await Cart.deleteProduct(id, product.price);
    }
  }

  static async fetchAll(): Promise<Product[]> {
    const [rows] = await dbPool.execute('SELECT * FROM products');
    return rows as Product[];
  }

  /**
   * Looks up a single product by primary key using an indexed
   * `WHERE id = ?` query — not `fetchAll()` plus a JS `.find()` — so a
   * single lookup stays a fast, targeted query instead of pulling every
   * row over the wire just to throw most of them away.
   */
  static async findById(id: number): Promise<Product | undefined> {
    const [rows] = await dbPool.execute('SELECT * FROM products WHERE id = ?', [id]);
    return (rows as Product[])[0];
  }
}
