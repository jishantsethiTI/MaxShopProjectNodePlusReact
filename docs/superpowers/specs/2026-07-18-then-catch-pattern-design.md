# Error Handling in Express Controllers: try/catch vs .then().catch()

**Date:** 2026-07-18
**Scope:** `server/controllers/admin.ts`, `server/controllers/shop.ts`

## Rule

| You are writing...          | Use              |
|-----------------------------|------------------|
| `async` function + `await`  | `try/catch`      |
| Raw Promise chain (no await)| `.then().catch()` |

Never mix them. Mixing `.then().catch()` inside an `async` function is harder to read and offers no benefit.

## Why this matters in Node 15+

An `async` function that `await`s a rejected Promise and has no `try/catch` throws an **unhandled promise rejection**, which crashes the entire Node process in Node 15+. A single bad DB call can take down the server for every user.

## Pattern used in this project

Every Express handler is `async`. Every `await` is inside a `try/catch`. The `catch` block sends a `500` so the server never crashes.

```ts
// ✅ correct — async function uses try/catch
export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.fetchAll();
    res.json(products);
  } catch {
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};
```

```ts
// ❌ wrong — mixing await with .then().catch() inside an async function
export const getProducts = async (req: Request, res: Response) => {
  Product.fetchAll()
    .then(products => res.json(products))
    .catch(() => res.status(500).json({ message: 'Failed to fetch products' }));
};
```

The second example looks fine but is confusing: you have an `async` function that never `await`s — the handler returns before the Promise resolves, which can lead to subtle bugs (e.g. sending a response after the handler has already returned).

## When .then().catch() IS correct

Only when you are writing a raw Promise chain with no `async/await` at all:

```ts
// ✅ correct — no async keyword, no await, pure Promise chain
function loadProducts() {
  return Product.fetchAll()
    .then(products => process(products))
    .catch(err => console.error(err));
}
```

Max's original course code uses this style because it was written before `async/await` became standard. It is not wrong — it is just the older style.

## State after this change

| File       | Handlers | Error handling         |
|------------|----------|------------------------|
| `admin.ts` | 5        | `try/catch` on each    |
| `shop.ts`  | 5 + stub | `try/catch` on each    |
| `error.ts` | 1        | synchronous, no change |
