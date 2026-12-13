import { useState } from 'react';
import { CheckCircle2, CreditCard, Loader2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  selectAuth,
  selectCartItems,
  selectCartTotals,
  selectOrders,
} from '../store/selectors';
import { clearCart } from '../store/slices/cartSlice';
import { placeOrder } from '../store/slices/ordersSlice';

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(selectAuth);
  const items = useSelector(selectCartItems);
  const totals = useSelector(selectCartTotals);
  const { status, error } = useSelector(selectOrders);

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    const action = await dispatch(
      placeOrder({
        customer: { fullName, email, address, city, postalCode },
        items,
        totals,
      })
    );
    if (placeOrder.fulfilled.match(action)) {
      dispatch(clearCart());
      navigate('/orders');
    }
  }

  if (items.length === 0) {
    return (
      <div className="state-box">
        <h2>No Items to Checkout</h2>
        <p>Add products to your cart before proceeding to checkout.</p>
        <Link to="/" className="btn btn-primary">
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h1>Secure Checkout</h1>
          <p className="muted-text">Protected route — signed in as {user?.email}</p>
        </div>
      </div>

      <div className="cart-layout">
        <form onSubmit={handleCheckoutSubmit} className="checkout-form-card" noValidate>
          <h2>Shipping &amp; Payment</h2>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="co-name">Full Name *</label>
              <input
                id="co-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="co-email">Email</label>
              <input
                id="co-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="co-address">Street Address *</label>
            <input
              id="co-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="221B Baker Street"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="co-city">City *</label>
              <input
                id="co-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Kolkata"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="co-zip">Postal Code</label>
              <input
                id="co-zip"
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="700001"
              />
            </div>
          </div>

          <div className="payment-note">
            <CreditCard size={16} />
            <span>Simulated payment workflow — no real card charge is performed.</span>
          </div>

          {error && (
            <div className="form-error-box" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? <Loader2 size={16} className="spin" /> : <CheckCircle2 size={16} />}
            <span>
              {status === 'loading'
                ? 'Placing Order...'
                : `Place Order ($${totals.finalPrice.toFixed(2)})`}
            </span>
          </button>
        </form>

        <aside className="summary-card">
          <h2>Items ({totals.itemCount})</h2>
          <div className="checkout-items-list">
            {items.map((item) => (
              <div key={item.id} className="checkout-mini-row">
                <span>
                  {item.title} × {item.quantity}
                </span>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
          </div>

          <div className="summary-lines">
            <div className="summary-line">
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-line discount-line">
              <span>{totals.discountLabel || 'Discount'}</span>
              <span>-${totals.discountAmount.toFixed(2)}</span>
            </div>
            <div className="summary-line">
              <span>Tax (8%)</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <strong>${totals.finalPrice.toFixed(2)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
