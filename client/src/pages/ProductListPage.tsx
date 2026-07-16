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
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function ProductListPage({ title }: { title: string }) {
  const [products, setProducts] = useState<Product[]>([]);

  useDocumentTitle(title);

  useEffect(() => {
    getProducts().then(setProducts);
  }, [title]);

  return (
    <main>
      <ProductGrid products={products} />
    </main>
  );
}

export default ProductListPage;
