/**
 * Shared TypeScript shapes for data coming from / going to the backend
 * API (routes/controllers/models on the Express side). Kept in one file
 * so every page/component imports the same definitions instead of each
 * re-declaring its own.
 */
export interface Product {
  id: number;
  title: string;
  imageUrl: string;
  description: string;
  price: number;
}

export interface CartItem {
  productData: Product;
  qty: number;
}

export interface Cart {
  products: CartItem[];
  totalPrice: number;
}

/** The fields needed to create or update a product — everything except `id`, which the server assigns. */
export interface ProductInput {
  title: string;
  imageUrl: string;
  price: number;
  description: string;
}
