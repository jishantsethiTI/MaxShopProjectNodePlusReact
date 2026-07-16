# ModernShop

ModernShop is a small full-stack learning project: an **Express + TypeScript REST API**
backend paired with a **React + Vite + TypeScript** single-page app (SPA) frontend. It
started life as Maximilian Schwarzmüller's "NodeJS – The Complete Guide" course project
(a server-rendered EJS app) and was rewritten step by step into this ESM/TypeScript
backend + React frontend split, as a way to learn both stacks side by side.

If you're new to this codebase, see [`ARCHITECTURE.md`](./ARCHITECTURE.md) for a deeper
walkthrough of how a request actually flows through the app.

## Tech stack

- **Backend** (`server/`): Express 4, TypeScript running directly via [`tsx`](https://github.com/privatenumber/tsx)
  (ESM, no build/compile step), MySQL via `mysql2/promise`.
- **Frontend** (`client/`): React 19, Vite, TypeScript, React Router v7, [`oxlint`](https://oxc.rs)
  for linting.

## Prerequisites

- Node 22 or later.
- A local MySQL server running, with a `nodecourse` database containing a `products` table
  (columns: `id` int unsigned auto_increment primary key, `title` varchar, `price` double,
  `description` text, `imageUrl` varchar). The database name (`nodecourse`) is a naming
  leftover from the original course project — see `server/util/database.ts`.

## Setup

Install dependencies for **both** halves of the project — they have separate `package.json`
files and separate `node_modules`:

```bash
cd server
npm install

cd ../client
npm install
```

Then, from `server/`, copy `.env.example` to `.env` and fill in your local MySQL credentials:

```bash
cd server
cp .env.example .env
```

`.env` is gitignored — it's never committed, so your password never ends up in git history.

## Running in development

Development runs as **two separate processes**, in two terminals:

```bash
# terminal 1 — from server/
npm start
# runs `tsx watch app.ts` — the Express API on http://localhost:3000
```

```bash
# terminal 2 — from client/
npm run dev
# runs Vite — the React app on http://localhost:5173
```

Open **http://localhost:5173** in your browser — that's the app. `client/vite.config.ts`
proxies any request to `/api/*` through to `http://localhost:3000`, so the React app can
call `fetch('/api/products')` as a plain relative URL and never needs a CORS setup in dev.

## Building for production

```bash
cd client
npm run build         # produces client/dist/

cd ../server
npm run start-server  # runs `tsx app.ts`
```

In production there's just **one process, one port** (`http://localhost:3000`): `server/app.ts`
serves the JSON API under `/api/*` and also serves the built React app from
`client/dist`, with a fallback route so client-side routes (like `/products/3`) still work
even on a hard page refresh. See `ARCHITECTURE.md` for why that fallback is needed.

## Project structure

```
server/
  app.ts               Express entry point
  routes/               URL + HTTP verb -> controller mappings, no logic
  controllers/           request handling: validate input, call a model, respond with JSON
  models/                data access: product.ts talks to MySQL, cart.ts talks to a JSON file
  util/database.ts       the shared MySQL connection pool
  data/                  cart.json (live cart data) — see "Known quirks" below

client/
  src/
    pages/             one component per route (Shop, Cart, Admin, ...)
    components/        smaller reusable pieces (nav bar, product card, ...)
    api/                typed fetch() wrapper functions, one per backend endpoint
    hooks/              small reusable React hooks (e.g. useDocumentTitle)
```

## Known quirks

- **`server/data/products.json` is stale and unused.** It's a leftover from before this
  project was converted to use MySQL. `server/models/product.ts` only ever reads/writes the
  MySQL `products` table — this JSON file is never read by the running app. Live product
  data lives in MySQL; live cart data lives in `server/data/cart.json` (which *is* actually
  used — see `server/models/cart.ts`).
- **The MySQL database is still named `nodecourse`**, not "modernshop" — a naming leftover
  from the original course project, kept as-is rather than renamed.

## Further reading

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the request/data flow, the frontend
structure, the dev-vs-production serving model, and the full API contract.
