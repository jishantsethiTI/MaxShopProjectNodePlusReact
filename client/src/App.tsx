/**
 * The route table for the whole frontend. Every URL the app responds to
 * is listed here, each mapped to the page component that renders it —
 * this is the client-side equivalent of routes/admin.ts and
 * routes/shop.ts on the Express side. <Navigation /> is rendered once,
 * outside <Routes>, so the nav bar stays on screen across every page.
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navigation from './components/Navigation';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import CheckoutPage from './pages/CheckoutPage';
import AdminProductsPage from './pages/AdminProductsPage';
import ProductFormPage from './pages/ProductFormPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <Navigation />
      <Routes>
        {/* "/" and "/products" intentionally render the exact same page
            component with a different title — see ProductListPage.tsx. */}
        <Route path="/" element={<ProductListPage title="Shop" />} />
        <Route path="/products" element={<ProductListPage title="All Products" />} />
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/admin/products" element={<AdminProductsPage />} />
        {/* Add and edit share one component too — see ProductFormPage.tsx. */}
        <Route path="/admin/add-product" element={<ProductFormPage />} />
        <Route path="/admin/edit-product/:productId" element={<ProductFormPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
