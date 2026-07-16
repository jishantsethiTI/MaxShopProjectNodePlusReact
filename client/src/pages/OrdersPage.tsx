/**
 * The orders page — /orders. Intentionally just a placeholder: there's
 * no order-placing feature in this app yet. The original EJS version had
 * the exact same stub (an orders.ejs page with no real data behind it) —
 * this isn't unfinished work left over from the React conversion.
 */
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function OrdersPage() {
  useDocumentTitle('Your Orders');

  return (
    <main>
      <h1>Nothing there!</h1>
    </main>
  );
}

export default OrdersPage;
