import { useEffect, useState } from 'react';
import { Loader2, Lock, Sparkles } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { selectAuth } from '../store/selectors';
import { clearAuthError, loginUser } from '../store/slices/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, status, error } = useSelector(selectAuth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const redirectTo = location.state?.from || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  function handleFillDemo() {
    setName('Abhik Sen');
    setEmail('abhik@novacart.com');
    setPassword('demo1234');
    dispatch(clearAuthError());
  }

  function handleSubmit(e) {
    e.preventDefault();
    dispatch(loginUser({ name, email, password }));
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon">
            <Lock size={22} />
          </div>
          <h1>Sign In to NovaCart</h1>
          <p>
            {location.state?.from
              ? `Please log in to access ${location.state.from}`
              : 'Simulated Redux session for Checkout & Order History'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="form-field">
            <label htmlFor="login-name">Full Name</label>
            <input
              id="login-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-email">Email Address *</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password * (min 4 chars)</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
            />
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
            {status === 'loading' ? <Loader2 size={16} className="spin" /> : null}
            <span>{status === 'loading' ? 'Signing In...' : 'Login'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-full"
            onClick={handleFillDemo}
          >
            <Sparkles size={15} />
            <span>Fill Demo Credentials</span>
          </button>
        </form>
      </div>
    </div>
  );
}
