/**
 * Product model — the MongoDB-backed data layer for products.
 *
 * Routes and controllers never talk to the database directly; they always
 * go through this class. Compare with models/cart.ts, which is file-backed
 * (see that file's top comment for why).
 */
import { ObjectId } from 'mongodb';
import { getDb } from '../util/mongoDb.ts';

/**
 * Plain data shape of a product DOCUMENT in MongoDB — no methods.
 * Used to type the 'products' collection so queries know what fields exist.
 *
 * `_id` is MongoDB's built-in primary key: an ObjectId that Mongo generates
 * automatically when you insert a document WITHOUT an _id. It is optional
 * here precisely so insertOne can omit it and let Mongo assign it. When this
 * document is sent to the browser as JSON, the ObjectId serialises to a hex
 * string like "507f1f77bcf86cd799439011".
 *
 * Contrast with the Product class below: ProductDoc is only a *type* (erased
 * at runtime, can't be `new`ed), while Product is a *value* you instantiate
 * with `new` and call `.save()` on.
 */
export interface ProductDoc {
  _id?: ObjectId;
  title: string;
  imageUrl: string;
  description: string;
  price: string | number;
}

export default class Product {
  _id: ObjectId | null;
  title: string;
  imageUrl: string;
  description: string;
  price: string | number;

  // `id` comes in as a string (that's how it arrives in a URL / JSON) and is
  // converted to an ObjectId here. null means "new product, no id yet".
  constructor(
    id: string | null,
    title: string,
    imageUrl: string,
    description: string,
    price: string | number
  ) {
    this._id = id ? new ObjectId(id) : null;
    this.title = title;
    this.imageUrl = imageUrl;
    this.description = description;
    this.price = price;
  }

  /**
   * Inserts a new product document if this instance has no _id yet, or
   * updates the matching document if it does. Returns the instance so the
   * caller can send it straight back in an API response.
   *
   * The collection is typed <ProductDoc> (the data interface), NOT <Product>
   * (the class) — a class type would require every stored document to also
   * have a save() method, which a plain document never does.
   */
  async save(): Promise<Product> {
    const collection = getDb('shop').collection<ProductDoc>('products');
    if (this._id) {
      await collection.updateOne(
        { _id: this._id },
        {
          $set: {
            title: this.title,
            price: this.price,
            imageUrl: this.imageUrl,
            description: this.description,
          },
        }
      );
    } else {
      // _id is deliberately omitted so Mongo generates one, then we read the
      // generated id back so the API response includes the product's real id.
      const result = await collection.insertOne({
        title: this.title,
        price: this.price,
        imageUrl: this.imageUrl,
        description: this.description,
      });
      this._id = result.insertedId;
    }
    return this;
  }

  static async fetchAll(): Promise<ProductDoc[]> {
    return getDb('shop').collection<ProductDoc>('products').find({}).toArray();
  }

  /**
   * Looks up a single product by its _id. `id` is the hex string from the
   * URL, converted back to an ObjectId to query. Returns null (not undefined)
   * when nothing matches — that's what Mongo's findOne returns, and callers
   * check `if (!product)`.
   */
  static async findById(id: string): Promise<ProductDoc | null> {
    return getDb('shop').collection<ProductDoc>('products').findOne({ _id: new ObjectId(id) });
  }

  static async deleteById(id: string) {
    return getDb('shop').collection<ProductDoc>('products').deleteOne({ _id: new ObjectId(id) });
  }
}
