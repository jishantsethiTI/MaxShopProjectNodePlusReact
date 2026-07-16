/**
 * The "Add to Cart" button shown on every product card and the detail
 * page. It's a <form> (not just a <button onClick>) to match the
 * semantics of the original EJS version, but the submit is intercepted
 * in JS and sent as a fetch() call instead of a real form POST/page reload.
 */
import type { FormEvent } from 'react';
import { addToCart } from '../api/cart';

function AddToCartForm({ productId }: { productId: number }) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    addToCart(productId);
  };

  return (
    <form onSubmit={handleSubmit}>
      <button className="btn" type="submit">
        Add to Cart
      </button>
    </form>
  );
}

export default AddToCartForm;
