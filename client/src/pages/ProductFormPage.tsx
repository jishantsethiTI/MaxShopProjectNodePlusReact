/**
 * One shared form for both "/admin/add-product" and
 * "/admin/edit-product/:productId" (see App.tsx). Which mode it's in is
 * decided purely by whether a `:productId` route param is present —
 * `editing` below — matching the original EJS version's single
 * edit-product.ejs template that toggled the same way.
 */
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createProduct, getProduct, updateProduct } from '../api/products';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function ProductFormPage() {
  const { productId } = useParams();
  const editing = Boolean(productId);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');

  useDocumentTitle(editing ? 'Edit Product' : 'Add Product');

  useEffect(() => {
    // Only fetch existing data when editing — the add-product form
    // should just stay blank.
    if (editing && productId) {
      getProduct(productId).then(product => {
        if (!product) {
          return;
        }
        setTitle(product.title);
        setImageUrl(product.imageUrl);
        setPrice(String(product.price));
        setDescription(product.description);
      });
    }
  }, [editing, productId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const input = { title, imageUrl, price: Number(price), description };
    if (editing && productId) {
      await updateProduct(productId, input);
      navigate('/admin/products');
    } else {
      await createProduct(input);
      navigate('/');
    }
  };

  return (
    <main>
      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-control">
          <label htmlFor="title">Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={event => setTitle(event.target.value)}
          />
        </div>
        <div className="form-control">
          <label htmlFor="imageUrl">Image URL</label>
          <input
            type="text"
            id="imageUrl"
            value={imageUrl}
            onChange={event => setImageUrl(event.target.value)}
          />
        </div>
        <div className="form-control">
          <label htmlFor="price">Price</label>
          <input
            type="number"
            id="price"
            step="0.01"
            value={price}
            onChange={event => setPrice(event.target.value)}
          />
        </div>
        <div className="form-control">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={5}
            value={description}
            onChange={event => setDescription(event.target.value)}
          />
        </div>
        <button className="btn" type="submit">
          {editing ? 'Update Product' : 'Add Product'}
        </button>
      </form>
    </main>
  );
}

export default ProductFormPage;
