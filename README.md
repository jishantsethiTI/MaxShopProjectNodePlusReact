# ModernShop

ModernShop is a small full-stack learning project: an **Express + TypeScript REST API**
backend paired with a **React + Vite + TypeScript** single-page app (SPA) frontend. It
started life as Maximilian Schwarzmüller's "NodeJS – The Complete Guide" course project
(a server-rendered EJS app) and was rewritten step by step into this ESM/TypeScript
backend + React frontend split, as a way to learn both stacks side by side.

The backend and frontend are **genuinely separate deployments** — not just separate folders.
`server/` is a pure JSON API with no idea the frontend exists; `client/` is a standalone
static site that talks to the API over the network (CORS), the same way it would if the API
were hosted at `api.example.com` and the site at `example.com`. Neither one serves the other.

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

Then set up environment variables for both halves — copy each `.env.example` to `.env`:

```bash
cd server
cp .env.example .env   # fill in your local MySQL credentials

cd ../client
cp .env.example .env   # points at the API's URL, defaults to localhost:3000
```

Both `.env` files are gitignored — nothing in them ends up in git history.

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

Open **http://localhost:5173** in your browser — that's the app. The frontend calls the API
directly at `VITE_API_URL` (`client/.env`, defaults to `http://localhost:3000`) using plain
`fetch()`, and the API allows that cross-origin request via CORS (`CLIENT_ORIGIN` in
`server/.env`). There's no dev proxy — this is meant to mirror how they'd talk to each other
in production too, just on localhost.

## Building for production

The two halves deploy **completely separately** — there's no single combined build:

```bash
cd client
npm run build   # produces client/dist/ — a plain static site, deploy it anywhere
                 # (Netlify, Vercel, S3+CloudFront, ...) with VITE_API_URL set to your
                 # real deployed API's URL

cd ../server
npm run start-server   # runs `tsx app.ts` — deploy this anywhere Node can run
                         # (a VPS, Railway, Render, ...) with CLIENT_ORIGIN set to your
                         # real deployed frontend's URL
```

Visiting the API's URL directly (e.g. `http://localhost:3000/`) will **not** show the
website — only `/api/*` routes exist on this server. See `ARCHITECTURE.md` for why this
split (vs. one combined server) is how the project is set up.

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
