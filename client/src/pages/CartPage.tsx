/** The cart page — /cart. Fetches the current cart and lets you remove items from it. */
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import type { Cart } from '../api/types';
import { getCart, removeFromCart } from '../api/cart';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);

  useDocumentTitle('Your Cart');

  useEffect(() => {
    getCart().then(setCart);
  }, []);

  const handleDelete = (event: FormEvent, productId: string) => {
    event.preventDefault();
    // Re-render with whatever cart the server sends back, rather than
    // guessing the new state locally — keeps this page always in sync
    // with data/cart.json on the backend.
    removeFromCart(productId).then(setCart);
  };

  if (!cart) {
    return null;
  }

  if (cart.products.length === 0) {
    return (
      <main>
        <h1>No Products in Cart!</h1>
      </main>
    );
  }

  return (
    <main>
      <ul className="cart__item-list">
        {cart.products.map(item => (
          <li className="cart__item" key={item.productData._id}>
            <h1>{item.productData.title}</h1>
            <h2>Quantity: {item.qty}</h2>
            <form onSubmit={event => handleDelete(event, item.productData._id)}>
              <button className="btn danger" type="submit">
                Delete
              </button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default CartPage;
