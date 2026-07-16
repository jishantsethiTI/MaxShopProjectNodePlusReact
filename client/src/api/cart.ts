/** Cart-related API calls — same plain-fetch-wrapper style as ./products.ts. */
import { API_URL } from './config';
import type { Cart } from './types';

export async function getCart(): Promise<Cart> {
  const res = await fetch(`${API_URL}/api/cart`);
  return res.json();
}

export async function addToCart(productId: number): Promise<Cart> {
  const res = await fetch(`${API_URL}/api/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });
  return res.json();
}

export async function removeFromCart(productId: number): Promise<Cart> {
  const res = await fetch(`${API_URL}/api/cart/${productId}`, { method: 'DELETE' });
  return res.json();
}
