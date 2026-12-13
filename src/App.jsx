import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MiddlewareInspector from './components/MiddlewareInspector';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import OrdersPage from './pages/OrdersPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ShopPage from './pages/ShopPage';

export default function App() {
  const [inspectorOpen, setInspectorOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar
          inspectorOpen={inspectorOpen}
          onToggleInspector={() => setInspectorOpen((prev) => !prev)}
        />
        <main className="main-container">
          <Routes>
            <Route path="/" element={<ShopPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        <MiddlewareInspector
          isOpen={inspectorOpen}
          onClose={() => setInspectorOpen(false)}
        />
      </div>
    </BrowserRouter>
  );
}
