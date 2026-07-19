/** The single-product page — /products/:productId. */
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getProduct } from '../api/products';
import type { Product } from '../api/types';
import AddToCartForm from '../components/AddToCartForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function ProductDetailPage() {
  const { productId } = useParams();

  /**
   * `product` deliberately has three distinct states, not two:
   *   - undefined -> still loading, haven't gotten a response yet
   *   - null      -> confirmed not found (the API returned 404)
   *   - Product   -> loaded successfully, safe to render
   * Collapsing this to a single boolean "loading" flag would make it
   * impossible to tell "still loading" apart from "doesn't exist" — and
   * that's exactly what caused the old EJS version of this page to crash
   * with a server error instead of showing a friendly message when a
   * product id didn't exist.
   */
  const [product, setProduct] = useState<Product | null | undefined>(undefined);

  useEffect(() => {
    setProduct(undefined);
    if (productId) {
      getProduct(productId).then(setProduct);
    }
  }, [productId]);

  useDocumentTitle(
    product === undefined ? 'Loading…' : product === null ? 'Product Not Found' : product.title
  );

  if (product === undefined) {
    return null;
  }

  if (product === null) {
    return (
      <main className="centered">
        <h1>Product Not Found!</h1>
      </main>
    );
  }

  return (
    <main className="centered">
      <h1>{product.title}</h1>
      <hr />
      <div>
        <img src={product.imageUrl} alt={product.title} />
      </div>
      <h2>{product.price}</h2>
      <p>{product.description}</p>
      <AddToCartForm productId={product._id} />
    </main>
  );
}

export default ProductDetailPage;
