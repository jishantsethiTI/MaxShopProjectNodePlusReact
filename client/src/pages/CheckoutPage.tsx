/**
 * The checkout page — /checkout. Intentionally empty: the original EJS
 * version's checkout.ejs was itself a completely empty file, so this
 * mirrors that same "not built yet" state rather than being an
 * oversight from the React conversion.
 */
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function CheckoutPage() {
  useDocumentTitle('Checkout');

  return <main />;
}

export default CheckoutPage;
