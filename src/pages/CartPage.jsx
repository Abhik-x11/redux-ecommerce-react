import { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingCart, Tag, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  selectCartItems,
  selectCartTotals,
  selectPromoCode,
} from '../store/selectors';
import {
  applyPromoCode,
  clearCart,
  removeFromCart,
  updateQuantity,
} from '../store/slices/cartSlice';

export default function CartPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const promoCode = useSelector(selectPromoCode);
  const totals = useSelector(selectCartTotals);

  const [promoInput, setPromoInput] = useState(promoCode);

  function handleApplyPromo(e) {
    e.preventDefault();
    dispatch(applyPromoCode(promoInput));
  }

  if (items.length === 0) {
    return (
      <div className="state-box">
        <ShoppingCart size={40} className="state-muted-icon" />
        <h2>Your Cart is Empty</h2>
        <p>Browse products from Fake Store API and add items to your cart.</p>
        <Link to="/" className="btn btn-primary">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h1>Shopping Cart</h1>
          <p className="muted-text">{totals.itemCount} item(s) persisted in localStorage</p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-ghost-danger"
          onClick={() => dispatch(clearCart())}
        >
          <Trash2 size={15} />
          <span>Clear Cart</span>
        </button>
      </div>

      <div className="cart-layout">
        <div className="cart-items-col">
          {items.map((item) => (
            <article key={item.id} className="cart-item-card">
              <img src={item.image} alt={item.title} className="cart-thumb" />

              <div className="cart-item-info">
                <span className="product-cat">{item.category}</span>
                <Link to={`/product/${item.id}`} className="cart-item-title">
                  {item.title}
                </Link>
                <p className="cart-unit-price">${Number(item.price).toFixed(2)} each</p>
              </div>

              <div className="qty-controls">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() =>
                    dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))
                  }
                  aria-label={`Decrease quantity for ${item.title}`}
                >
                  <Minus size={14} />
                </button>
                <span className="qty-val">{item.quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() =>
                    dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))
                  }
                  aria-label={`Increase quantity for ${item.title}`}
                >
                  <Plus size={14} />
                </button>
              </div>

              <div className="cart-line-total">
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                <button
                  type="button"
                  className="remove-link"
                  onClick={() => dispatch(removeFromCart(item.id))}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>

        <aside className="summary-card">
          <h2>Order Summary</h2>

          <form onSubmit={handleApplyPromo} className="promo-form">
            <label htmlFor="promo-code">
              <Tag size={14} /> Promo Code (try <code>SAVE10</code> or <code>WELCOME15</code>)
            </label>
            <div className="promo-row">
              <input
                id="promo-code"
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="SAVE10"
              />
              <button type="submit" className="btn btn-sm btn-secondary">
                Apply
              </button>
            </div>
          </form>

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
              <span>Estimated Tax (8%)</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="summary-total">
              <span>Final Price</span>
              <strong>${totals.finalPrice.toFixed(2)}</strong>
            </div>
          </div>

          <Link to="/checkout" className="btn btn-primary btn-full">
            <span>Proceed to Checkout</span>
            <ArrowRight size={16} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
