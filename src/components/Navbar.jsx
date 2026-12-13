import { Activity, LogIn, LogOut, Package, ShoppingBag, ShoppingCart, User } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../store/slices/authSlice';
import { selectAuth, selectCartTotals } from '../store/selectors';

export default function Navbar({ onToggleInspector, inspectorOpen }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { itemCount } = useSelector(selectCartTotals);
  const { isAuthenticated, user } = useSelector(selectAuth);

  function handleLogout() {
    dispatch(logout());
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to="/" className="brand-link">
          <div className="brand-icon" aria-hidden="true">
            <ShoppingBag size={22} />
          </div>
          <div>
            <span className="brand-title">NovaCart</span>
            <span className="brand-sub">Redux Toolkit Store</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            Shop
          </NavLink>
          <NavLink
            to="/orders"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Package size={16} />
            <span>Orders</span>
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `nav-item cart-link ${isActive ? 'active' : ''}`}>
            <ShoppingCart size={16} />
            <span>Cart</span>
            <span className="cart-badge">{itemCount}</span>
          </NavLink>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`btn btn-sm ${inspectorOpen ? 'btn-accent-soft' : 'btn-secondary'}`}
            onClick={onToggleInspector}
            title="Toggle Redux Custom Middleware Action Inspector"
          >
            <Activity size={15} />
            <span>Redux Log</span>
          </button>

          {isAuthenticated && user ? (
            <div className="user-menu">
              <span className="user-pill">
                <User size={14} /> {user.name}
              </span>
              <button type="button" className="btn btn-sm btn-secondary" onClick={handleLogout}>
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-sm btn-primary">
              <LogIn size={15} />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
