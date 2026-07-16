/**
 * The backend API's base URL, from the VITE_API_URL environment variable
 * (see .env.example). Every function in products.ts/cart.ts prefixes its
 * fetch() call with this — there's no dev proxy anymore, so this is the
 * one place that knows where the API actually lives, in dev or prod.
 */
export const API_URL = import.meta.env.VITE_API_URL;
