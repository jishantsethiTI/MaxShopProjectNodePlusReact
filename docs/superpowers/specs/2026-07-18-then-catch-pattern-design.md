# Design: Replace async/await with .then().catch() in Controllers

**Date:** 2026-07-18
**Scope:** `server/controllers/admin.ts`, `server/controllers/shop.ts`

## Goal

Convert all async DB method calls inside Express route handlers from `async/await + try/catch` to Promise `.then().catch()` chains. Handlers keep the `async` keyword. `server/controllers/error.ts` is synchronous and stays unchanged.

## Current State

| File | Handlers | Error handling |
|---|---|---|
| `admin.ts` | 5 (getProducts, postProduct, putProduct, deleteProduct) | `try/catch` around each await |
| `shop.ts` | 6 (getProducts, getProduct, getCart, postCart, deleteCartProduct, getOrders) | None — bare awaits with no error handling |
| `error.ts` | 1 (get404) | N/A — synchronous |

`shop.ts` is currently unsafe in Node 15+: unhandled promise rejections crash the process.

## Approach

**Pattern:** Keep handlers `async`. Replace `await + try/catch` with `.then().catch()` on each Promise-returning method call.

**Multi-step handlers:**
- **Independent async calls** (e.g. `getCart`: fetches cart and products with no dependency) → `Promise.all([...]).then(...).catch(...)`
- **Sequential async calls** (e.g. `postCart`, `deleteCartProduct`: must find product before modifying cart) → nested `.then().then().catch()`

## Handler-by-handler plan

### admin.ts

**getProducts** — single call, simple chain:
```ts
Product.fetchAll()
  .then(products => res.json(products))
  .catch(() => res.status(500).json({ message: 'Failed to fetch products' }));
```

**postProduct** — single call:
```ts
new Product(null, title, imageUrl, description, price).save()
  .then(product => res.status(201).json(product))
  .catch(() => res.status(500).json({ message: 'Failed to create product' }));
```

**putProduct** — single call:
```ts
new Product(prodId, title, imageUrl, description, price).save()
  .then(product => res.json(product))
  .catch(() => res.status(500).json({ message: 'Failed to update product' }));
```

**deleteProduct** — single call:
```ts
Product.deleteById(prodId)
  .then(() => res.status(204).end())
  .catch(() => res.status(500).json({ message: 'Failed to delete product' }));
```

### shop.ts

**getProducts** — single call, add `.catch()` (currently missing):
```ts
Product.fetchAll()
  .then(products => res.json(products))
  .catch(() => res.status(500).json({ message: 'Failed to fetch products' }));
```

**getProduct** — single call, add `.catch()`:
```ts
Product.findById(prodId)
  .then(product => {
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  })
  .catch(() => res.status(500).json({ message: 'Failed to fetch product' }));
```

**getCart** — two independent calls → `Promise.all`:
```ts
Promise.all([Cart.getCart(), Product.fetchAll()])
  .then(([cart, products]) => {
    const cartProducts = cart.products
      .map(cartItem => {
        const productData = products.find(p => p._id?.toString() === cartItem.id);
        return productData ? { productData, qty: cartItem.qty } : null;
      })
      .filter((item): item is { productData: ProductDoc; qty: number } => item !== null);
    res.json({ products: cartProducts, totalPrice: cart.totalPrice });
  })
  .catch(() => res.status(500).json({ message: 'Failed to fetch cart' }));
```

**postCart** — sequential: find product then add to cart:
```ts
Product.findById(prodId)
  .then(product => {
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return Cart.addProduct(prodId, product.price).then(cart => res.json(cart));
  })
  .catch(() => res.status(500).json({ message: 'Failed to add to cart' }));
```

**deleteCartProduct** — sequential: find product then remove from cart:
```ts
Product.findById(prodId)
  .then(product => {
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return Cart.deleteProduct(prodId, product.price).then(cart => res.json(cart));
  })
  .catch(() => res.status(500).json({ message: 'Failed to remove from cart' }));
```

**getOrders** — synchronous stub, no change needed.

## Error handling consistency

All `.catch()` callbacks return a `500` JSON response. No error object is logged or leaked to the client.

## Out of scope

- `error.ts` — synchronous, no change
- Adding error logging (e.g. `console.error`) — not requested
- Changing HTTP status codes or error messages beyond what already exists
