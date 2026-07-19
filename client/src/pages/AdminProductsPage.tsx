/** The admin product list — /admin/products. Same product grid as the shop pages, plus Edit/Delete controls. */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminProducts, deleteProduct } from '../api/products';
import type { Product } from '../api/types';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useDocumentTitle('Admin Products');

  useEffect(() => {
    getAdminProducts().then(setProducts);
  }, []);

  const handleDelete = async (productId: string) => {
    await deleteProduct(productId);
    // Remove it from local state immediately rather than re-fetching the
    // whole list — the DELETE request already told us it succeeded.
    setProducts(current => current.filter(product => product._id !== productId));
  };

  if (products.length === 0) {
    return (
      <main>
        <h1>No Products Found!</h1>
      </main>
    );
  }

  return (
    <main>
      <div className="grid">
        {products.map(product => (
          <article className="card product-item" key={product._id}>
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
              <Link to={`/admin/edit-product/${product._id}`} className="btn">
                Edit
              </Link>
              <form
                onSubmit={event => {
                  event.preventDefault();
                  handleDelete(product._id);
                }}
              >
                <button className="btn" type="submit">
                  Delete
                </button>
              </form>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export default AdminProductsPage;
