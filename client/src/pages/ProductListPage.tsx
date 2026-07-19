/**
 * The product grid page — used for BOTH the "/" (Shop) and "/products"
 * (Products) routes (see App.tsx), which show identical content in this
 * app. Rather than having two near-duplicate page components (which is
 * what the original EJS version did, with index.ejs and
 * product-list.ejs being copy-pasted templates), one component here
 * takes the differing `title` as a prop.
 */
import { useEffect, useState } from 'react';
import { getProducts } from '../api/products';
import type { Product } from '../api/types';
import ProductGrid from '../components/ProductGrid';
import Spinner from '../components/Spinner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function ProductListPage({ title }: { title: string }) {
  // Three states, not one: `products` is undefined while the fetch is in
  // flight (show a spinner), an array once it succeeds (show the grid), and
  // `error` is set if the request fails (show a message). Without this, a
  // failed API call would silently render an empty page.
  const [products, setProducts] = useState<Product[]>();
  const [error, setError] = useState(false);

  useDocumentTitle(title);

  useEffect(() => {
    setProducts(undefined);
    setError(false);
    getProducts()
      .then(setProducts)
      .catch(() => setError(true));
  }, [title]);

  if (error) {
    return (
      <main className="centered">
        <h1>Couldn’t load products. Please try again.</h1>
      </main>
    );
  }

  if (products === undefined) {
    return (
      <main>
        <Spinner />
      </main>
    );
  }

  return (
    <main>
      <ProductGrid products={products} />
    </main>
  );
}

export default ProductListPage;
