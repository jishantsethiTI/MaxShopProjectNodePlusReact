/** One product tile in a grid — used by ProductGrid.tsx (Shop/Products/Admin Products pages). */
import { Link } from 'react-router-dom';
import type { Product } from '../api/types';
import AddToCartForm from './AddToCartForm';

function ProductCard({ product }: { product: Product }) {
  return (
    <article className="card product-item">
      <header className="card__header">
        <h1 className="product__title">{product.title}</h1>
      </header>
      <div className="card__image">
        <img src={product.imageUrl} alt={product.title} />
      </div>
      <div className="card__content">
        <h2 className="product__price">${product.price}</h2>
        <p className="product__description">{product.description}</p>
      </div>
      <div className="card__actions">
        <Link to={`/products/${product._id}`} className="btn">
          Details
        </Link>
        <AddToCartForm productId={product._id} />
      </div>
    </article>
  );
}

export default ProductCard;
