/** Renders a list of products as a grid of ProductCards, or a message if the list is empty. */
import type { Product } from '../api/types';
import ProductCard from './ProductCard';

function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <h1>No Products Found!</h1>;
  }

  return (
    <div className="grid">
      {products.map(product => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}

export default ProductGrid;
