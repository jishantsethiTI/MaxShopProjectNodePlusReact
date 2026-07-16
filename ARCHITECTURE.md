# Architecture

A deeper walkthrough of how ModernShop is put together. Start with [`README.md`](./README.md)
if you just want to get it running — this doc is for understanding *how* it works.

## High-level picture

```
 Browser
   │
   │  React SPA (client/)
   │  fetch('/api/products'), fetch('/api/cart'), ...
   ▼
 Express (server/app.ts)
   │
   ├─ routes/  → controllers/  → models/  →  MySQL                 (products)
   │                                     └─  server/data/cart.json  (cart)
   │
   ▼
 JSON response back up to the browser
```

The backend is a fairly classic layered Express app: **routes** decide which URL+verb maps
to which function, **controllers** handle the actual request (validate input, call a model,
send a response), and **models** are the only code allowed to touch the database or
filesystem. Nothing above a model ever runs a SQL query or reads a file directly.

## Backend request flow — two traced examples

**Reading a single product** (`GET /api/products/5`):

1. `server/routes/shop.ts` matches `GET /products/:productId` → calls `server/controllers/shop.ts#getProduct`.
2. The controller converts the URL's `:productId` (a string) to a number, and rejects the
   request with `400` if that fails.
3. It calls `server/models/product.ts#findById(5)`, which runs a parameterized
   `SELECT * FROM products WHERE id = ?` against MySQL (via the shared pool in
   `server/util/database.ts`) — one targeted row, not "fetch everything and filter in JS".
4. If no row comes back, the controller responds `404`. Otherwise it responds `200` with the
   product as JSON.

**Adding something to the cart** (`POST /api/cart`):

1. `server/routes/shop.ts` matches `POST /cart` → calls `server/controllers/shop.ts#postCart`.
2. The controller looks up the product by id (same `findById` as above) to get its current
   price and confirm it actually exists.
3. It calls `server/models/cart.ts#addProduct(id, price)`. **This is the one model that
   doesn't use MySQL at all** — it reads and rewrites `server/data/cart.json` directly with
   `fs/promises`. That's a deliberate simplification for this project (there's only one
   shared cart, no user accounts/sessions exist), not an oversight.
4. The updated cart is returned as JSON.

Every other endpoint follows the same route → controller → model → (MySQL or `cart.json`)
→ JSON shape.

## Frontend structure

`client/src/App.tsx` defines the full route table with React Router. Each route renders one
page component from `client/src/pages/`, which calls one or more typed functions from
`client/src/api/` (plain `fetch()` wrappers — no React Query/axios) to talk to the backend.

| Route | Page | Calls |
|---|---|---|
| `/` and `/products` | `ProductListPage` (shared, different `title` prop) | `GET /api/products` |
| `/products/:productId` | `ProductDetailPage` | `GET /api/products/:id` |
| `/cart` | `CartPage` | `GET /api/cart`, `DELETE /api/cart/:id` |
| `/orders` | `OrdersPage` | *(placeholder — no backend call)* |
| `/checkout` | `CheckoutPage` | *(placeholder — no backend call)* |
| `/admin/products` | `AdminProductsPage` | `GET /api/admin/products`, `DELETE /api/admin/products/:id` |
| `/admin/add-product`, `/admin/edit-product/:id` | `ProductFormPage` (shared) | `POST`/`PUT /api/admin/products` |
| anything else | `NotFoundPage` | — |

`ProductDetailPage.tsx` is the clearest example of a pattern used across several pages: a
piece of state typed as `Product | null | undefined`, where `undefined` means "still
loading", `null` means "confirmed not found", and an actual `Product` means "loaded". Three
distinct states, not a single `loading` boolean — that distinction is what lets the page show
a real "not found" message instead of crashing when a product id doesn't exist.

## Dev vs. production serving

|  | Development | Production |
|---|---|---|
| Processes | 2 (`tsx watch app.ts` + Vite dev server) | 1 (`tsx app.ts`) |
| Ports | API on `:3000`, frontend on `:5173` | Everything on `:3000` |
| How the frontend reaches the API | Vite's dev proxy forwards `/api/*` to `:3000` (`client/vite.config.ts`) | Same origin — no proxy needed |
| How the frontend is served | Vite dev server (instant HMR) | `express.static(client/dist)` in `server/app.ts` |

In production, `server/app.ts` also registers a catch-all route *after* the static file server: any
request that isn't an `/api/*` call and doesn't match a real file gets `client/dist/index.html`
sent back instead of a 404. That's needed because React Router handles routes like
`/products/3` entirely in the browser — there's no `products/3` file on disk — so a hard
refresh (or someone pasting that URL directly) needs the server to still hand back the app's
`index.html` and let React Router take it from there.

## API contract

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/api/products` | — | `Product[]` |
| GET | `/api/products/:id` | — | `Product` (200) or `{message}` (404 / 400 for a non-numeric id) |
| GET | `/api/admin/products` | — | `Product[]` |
| POST | `/api/admin/products` | `{title, imageUrl, price, description}` | `Product` (201, includes the real MySQL-assigned `id`) |
| PUT | `/api/admin/products/:id` | `{title, imageUrl, price, description}` | `Product` (200) |
| DELETE | `/api/admin/products/:id` | — | 204, no body |
| GET | `/api/cart` | — | `{products: [{productData: Product, qty}], totalPrice}` |
| POST | `/api/cart` | `{productId}` | updated cart (200) |
| DELETE | `/api/cart/:productId` | — | updated cart (200) |
| GET | `/api/orders` | — | `[]` (placeholder — no real order model exists) |

`Product` shape: `{ id, title, imageUrl, description, price }` (see `client/src/api/types.ts`
and `server/models/product.ts`).

## Known simplifications / intentionally out of scope

- **No authentication or authorization anywhere.** There's a single shared cart and no
  concept of separate users. Admin routes aren't protected.
- **Cart stays file-based on purpose.** `server/models/cart.ts` reads/writes
  `server/data/cart.json` instead of MySQL — not migrated as part of the backend rewrite,
  and not planned to be.
- **`/orders` and `/checkout` are intentional placeholders**, not unfinished work from any
  particular rewrite — the original EJS version of this project had the same stub page and
  empty template.
- **`server/data/products.json` is a stale, unused leftover** from before the product model
  moved to MySQL. It is never read by the running app.
- **The MySQL database is still named `nodecourse`**, a naming leftover from the original
  course project, kept as-is.
