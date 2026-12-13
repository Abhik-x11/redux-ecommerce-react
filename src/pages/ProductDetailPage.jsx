import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import {
  selectDetailError,
  selectDetailStatus,
  selectProductById,
} from '../store/selectors';
import { addToCart } from '../store/slices/cartSlice';
import { fetchProductById } from '../store/slices/productsSlice';

export default function ProductDetailPage() {
  const { id } = useParams();
  const numericId = Number(id);
  const dispatch = useDispatch();

  const product = useSelector((state) => selectProductById(state, numericId));
  const detailStatus = useSelector(selectDetailStatus);
  const detailError = useSelector(selectDetailError);

  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product && !Number.isNaN(numericId)) {
      dispatch(fetchProductById(numericId));
    }
  }, [dispatch, product, numericId]);

  function handleAdd() {
    if (!product) return;
    dispatch(addToCart({ product, quantity }));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  }

  if (!product && detailStatus === 'loading') {
    return (
      <div className="state-box" role="status">
        <Loader2 size={36} className="spin state-spinner" />
        <h2>Loading Product Details...</h2>
      </div>
    );
  }

  if (!product && detailStatus === 'failed') {
    return (
      <div className="state-box error-state" role="alert">
        <AlertCircle size={36} className="state-error-icon" />
        <h2>Product Unavailable</h2>
        <p>{detailError}</p>
        <Link to="/" className="btn btn-primary">
          Back to Shop
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="state-box">
        <h2>Product Not Found</h2>
        <Link to="/" className="btn btn-primary">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div className="detail-card">
        <div className="detail-image-box">
          <img src={product.image} alt={product.title} />
        </div>

        <div className="detail-info">
          <span className="product-cat">{product.category}</span>
          <h1>{product.title}</h1>

          <div className="detail-rating">
            <Star size={16} fill="currentColor" />
            <strong>{product.rating?.rate ?? '4.5'}</strong>
            <span>({product.rating?.count ?? 0} reviews)</span>
          </div>

          <p className="detail-price">${Number(product.price).toFixed(2)}</p>
          <p className="detail-desc">{product.description}</p>

          <div className="detail-buy-row">
            <label className="qty-selector">
              <span>Qty</span>
              <input
                type="number"
                min="1"
                max="20"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              />
            </label>

            <button type="button" className="btn btn-primary" onClick={handleAdd}>
              {addedFeedback ? <Check size={16} /> : <ShoppingCart size={16} />}
              <span>{addedFeedback ? 'Added to Cart!' : 'Add to Cart'}</span>
            </button>

            <Link to="/cart" className="btn btn-secondary">
              Go to Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
