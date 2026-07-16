# Architecture

A deeper walkthrough of how ModernShop is put together. Start with [`README.md`](./README.md)
if you just want to get it running — this doc is for understanding *how* it works.

## High-level picture

```
 Browser
   │
   │  React SPA (client/) — a separate origin from the API, always
   │  fetch(`${VITE_API_URL}/api/products`), fetch(`${VITE_API_URL}/api/cart`), ...
   ▼
 Express (server/app.ts) — allows the frontend's origin via CORS
   │
   ├─ routes/  → controllers/  → models/  →  MySQL                 (products)
   │                                     └─  server/data/cart.json  (cart)
   │
   ▼
 JSON response back up to the browser
```

`server/` and `client/` are **two independent deployments**, not one app split into two
folders. `server/` knows nothing about the frontend — no static file serving, no HTML, no
SPA fallback — it's a pure JSON API. `client/` is a static site (once built) that could be
hosted anywhere and simply happens to call this particular API's URL. The only thing linking
them at runtime is: the frontend knows the API's URL (`VITE_API_URL`), and the API allows
requests from the frontend's origin (`CLIENT_ORIGIN`, enforced via CORS).

The backend itself is a fairly classic layered Express app: **routes** decide which URL+verb
maps to which function, **controllers** handle the actual request (validate input, call a
model, send a response), and **models** are the only code allowed to touch the database or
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

## Dev vs. production — same architecture, just different URLs

Unlike a lot of small full-stack projects, dev and prod here use the **same shape** — two
separate origins talking over CORS — rather than switching to a combined single-server setup
in production. Only the actual URLs change:

|  | Development | Production |
|---|---|---|
| Processes | 2 (`tsx watch app.ts` + Vite dev server) | 2 (deployed separately, e.g. a Node host + a static host) |
| Frontend's URL | `http://localhost:5173` | Wherever `client/dist` is deployed (Netlify/Vercel/S3/...) |
| API's URL | `http://localhost:3000` | Wherever `server/` is deployed (a VPS/Railway/Render/...) |
| How the frontend reaches the API | Direct `fetch()` to `VITE_API_URL` (`client/.env`) | Same — just `VITE_API_URL` points at the real deployed API |
| How the API allows that request | CORS, allowing `CLIENT_ORIGIN` (`server/.env`) | Same — just `CLIENT_ORIGIN` is the real deployed frontend's URL |

Because `client/dist` is just static files (HTML/CSS/JS) once built, it doesn't need Node or
Express to serve it at all — any static host works. And because `server/` never serves HTML,
visiting its URL directly (e.g. `http://localhost:3000/`) returns a 404, not the website —
only `/api/*` routes exist on it.

(An earlier version of this project had `server/app.ts` also serve the built frontend from
the same process, with a catch-all route sending back `client/dist/index.html` for any
non-API request so client-side routes like `/products/3` would survive a hard refresh. That
combined-server approach is also common and simpler to deploy as a single unit — this
project moved away from it specifically to demonstrate the split-deployment model.)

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
