/**
 * Product-related API calls. One small function per backend endpoint,
 * using the browser's built-in fetch() — no axios/React Query/SWR. For
 * a project this size, plain fetch wrappers are easy to read top-to-bottom
 * and there's nothing a bigger data-fetching library would meaningfully
 * simplify yet.
 */
import { API_URL } from './config';
import type { Product, ProductInput } from './types';

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/api/products`);
  return res.json();
}

/** Returns null (instead of throwing) when the product doesn't exist, so pages can show a "not found" message. */
export async function getProduct(id: number): Promise<Product | null> {
  const res = await fetch(`${API_URL}/api/products/${id}`);
  if (!res.ok) {
    return null;
  }
  return res.json();
}

export async function getAdminProducts(): Promise<Product[]> {
  const res = await fetch(`${API_URL}/api/admin/products`);
  return res.json();
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const res = await fetch(`${API_URL}/api/admin/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function updateProduct(id: number, input: ProductInput): Promise<Product> {
  const res = await fetch(`${API_URL}/api/admin/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function deleteProduct(id: number): Promise<void> {
  await fetch(`${API_URL}/api/admin/products/${id}`, { method: 'DELETE' });
}
