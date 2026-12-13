import { useEffect } from 'react';
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  ShoppingCart,
  Star,
  X,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  selectCategories,
  selectFilteredProducts,
  selectPreferences,
  selectProductsError,
  selectProductsStatus,
} from '../store/selectors';
import { addToCart } from '../store/slices/cartSlice';
import {
  resetFilters,
  setCategory,
  setMaxPrice,
  setSearchQuery,
  setSortBy,
} from '../store/slices/preferencesSlice';
import { fetchProducts } from '../store/slices/productsSlice';

export default function ShopPage() {
  const dispatch = useDispatch();
  const products = useSelector(selectFilteredProducts);
  const categories = useSelector(selectCategories);
  const status = useSelector(selectProductsStatus);
  const error = useSelector(selectProductsError);
  const prefs = useSelector(selectPreferences);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts());
    }
  }, [dispatch, status]);

  const hasActiveFilters =
    prefs.category !== 'all' ||
    prefs.searchQuery.trim() !== '' ||
    prefs.sortBy !== 'featured' ||
    prefs.maxPrice < 1000;

  return (
    <div className="page-stack">
      <section className="hero-banner">
        <div>
          <span className="hero-badge">Fake Store REST API + Redux Toolkit</span>
          <h1>Discover Curated Essentials</h1>
          <p>
            Powered by <code>createEntityAdapter</code>, <code>createAsyncThunk</code>, memoized
            selectors, and persisted preferences.
          </p>
        </div>
      </section>

      <section className="filters-panel" aria-label="Search, filter and sort products">
        <div className="filters-top">
          <div className="search-wrap">
            <Search size={17} className="search-icon" />
            <input
              type="text"
              value={prefs.searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search products by title, category, or description..."
              aria-label="Search products"
            />
            {prefs.searchQuery && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => dispatch(setSearchQuery(''))}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <select
            value={prefs.sortBy}
            onChange={(e) => dispatch(setSortBy(e.target.value))}
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Top Rated</option>
          </select>

          <label className="price-range-control">
            <span>Max: ${prefs.maxPrice}</span>
            <input
              type="range"
              min="20"
              max="1000"
              step="10"
              value={prefs.maxPrice}
              onChange={(e) => dispatch(setMaxPrice(Number(e.target.value)))}
            />
          </label>
        </div>

        <div className="category-row">
          <div className="category-pills">
            <button
              type="button"
              className={`cat-pill ${prefs.category === 'all' ? 'active' : ''}`}
              onClick={() => dispatch(setCategory('all'))}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-pill ${prefs.category === cat ? 'active' : ''}`}
                onClick={() => dispatch(setCategory(cat))}
              >
                {cat}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => dispatch(resetFilters())}
            >
              Reset Filters
            </button>
          )}
        </div>
      </section>

      {status === 'loading' ? (
        <div className="state-box" role="status">
          <Loader2 size={36} className="spin state-spinner" />
          <h2>Loading Products...</h2>
          <p>Fetching catalog from Fake Store API via Redux AsyncThunk.</p>
        </div>
      ) : status === 'failed' ? (
        <div className="state-box error-state" role="alert">
          <AlertCircle size={36} className="state-error-icon" />
          <h2>Failed to Load Products</h2>
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => dispatch(fetchProducts())}
          >
            <RefreshCw size={16} />
            <span>Retry</span>
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="state-box">
          <Search size={34} className="state-muted-icon" />
          <h2>No Matching Products</h2>
          <p>Try clearing your search keyword, category filter, or price limit.</p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => dispatch(resetFilters())}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <article key={product.id} className="product-card">
              <Link to={`/product/${product.id}`} className="product-img-wrap">
                <img src={product.image} alt={product.title} loading="lazy" />
              </Link>

              <div className="product-body">
                <span className="product-cat">{product.category}</span>
                <Link to={`/product/${product.id}`} className="product-title" title={product.title}>
                  {product.title}
                </Link>

                <div className="product-meta">
                  <span className="product-price">${Number(product.price).toFixed(2)}</span>
                  <span className="product-rating">
                    <Star size={14} fill="currentColor" />
                    {product.rating?.rate ?? '4.5'} ({product.rating?.count ?? 0})
                  </span>
                </div>

                <div className="product-actions">
                  <Link to={`/product/${product.id}`} className="btn btn-sm btn-secondary">
                    Details
                  </Link>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => dispatch(addToCart({ product, quantity: 1 }))}
                  >
                    <ShoppingCart size={14} />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
