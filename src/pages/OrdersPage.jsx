import { CheckCircle2, Package } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { selectOrders } from '../store/selectors';
import { clearLatestOrder } from '../store/slices/ordersSlice';

export default function OrdersPage() {
  const dispatch = useDispatch();
  const { history, latestOrder } = useSelector(selectOrders);

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <h1>Order History</h1>
          <p className="muted-text">Protected view — {history.length} saved order(s)</p>
        </div>
        <Link to="/" className="btn btn-sm btn-primary">
          Continue Shopping
        </Link>
      </div>

      {latestOrder && (
        <section className="confirmation-banner" aria-label="Order Confirmation">
          <div className="confirm-left">
            <CheckCircle2 size={28} />
            <div>
              <h2>Order Confirmed! #{latestOrder.orderId}</h2>
              <p>
                Thank you, {latestOrder.customer.fullName}. Your total of{' '}
                <strong>${latestOrder.totals.finalPrice.toFixed(2)}</strong> has been recorded.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => dispatch(clearLatestOrder())}
          >
            Dismiss
          </button>
        </section>
      )}

      {history.length === 0 ? (
        <div className="state-box">
          <Package size={38} className="state-muted-icon" />
          <h2>No Orders Yet</h2>
          <p>Complete checkout from your cart to see order confirmations and history here.</p>
          <Link to="/" className="btn btn-primary">
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {history.map((order) => (
            <article key={order.orderId} className="order-card">
              <div className="order-card-head">
                <div>
                  <h3>Order #{order.orderId}</h3>
                  <span className="muted-text">
                    {new Date(order.createdAt).toLocaleString()} • Ship to{' '}
                    {order.customer.fullName}, {order.customer.city}
                  </span>
                </div>
                <span className="status-confirmed">{order.status}</span>
              </div>

              <div className="order-items-mini">
                {order.items.map((item) => (
                  <div key={item.id} className="order-item-row">
                    <span>
                      {item.title} × {item.quantity}
                    </span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="order-card-foot">
                <span>
                  Subtotal: ${order.totals.subtotal.toFixed(2)} | Discount: -$
                  {order.totals.discountAmount.toFixed(2)} | Tax: ${order.totals.tax.toFixed(2)}
                </span>
                <strong>Final Total: ${order.totals.finalPrice.toFixed(2)}</strong>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
