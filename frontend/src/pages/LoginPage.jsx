import { RotateCcw, ShieldCheck, ShoppingBag, Tag, Truck } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';
import { loginUser } from '../store/slices/authSlice.js';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const action = await dispatch(loginUser({ email, password }));
    setSubmitting(false);

    if (loginUser.fulfilled.match(action)) {
      if (redirectTo === '/' && action.payload.user?.role === 'admin') {
        navigate('/dashboard', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } else {
      setError(action.payload || 'Sign in failed.');
    }
  };

  const fillDemo = (role) => {
    setError('');
    if (role === 'admin') {
      setEmail('admin@novacart.dev');
      setPassword('AdminPassword123!');
    } else {
      setEmail('customer@novacart.dev');
      setPassword('CustomerPassword123!');
    }
  };

  return (
    <div className="container auth-page">
      <div className="auth-split overflow-hidden rounded-xs shadow-atelier-md">
        <aside className="auth-aside bg-[#151412]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#d8ba8a]">
              <ShoppingBag size={14} /> NovaCart Atelier
            </div>
            <h2 className="font-serif text-3xl font-medium leading-tight">
              Welcome back! Your curated pieces &amp; orders await.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#cfc9be]">
              Sign in to track deliveries, access your saved wishlist, apply member vouchers,
              and breeze through one-page checkout.
            </p>
          </div>

          <div className="grid gap-3.5 text-sm text-[#dbd6cc]">
            <div className="flex items-center gap-2.5">
              <Truck size={15} className="shrink-0 text-[#d8ba8a]" />
              <span>Complimentary express shipping over $99</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Tag size={15} className="shrink-0 text-[#d8ba8a]" />
              <span>Exclusive member vouchers &amp; private early access</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw size={15} className="shrink-0 text-[#d8ba8a]" />
              <span>30-day effortless returns &amp; buyer protection</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={15} className="shrink-0 text-[#d8ba8a]" />
              <span>Secure checkout with Card, PayPal &amp; COD</span>
            </div>
          </div>
        </aside>

        <div className="auth-card">
          <h1 className="mb-1.5 font-serif text-3xl font-medium">Sign In</h1>
          <p className="mb-5 mt-0 text-sm text-ink-muted">
            Enter your email and password or continue with Google.
          </p>

          {error && (
            <div className="alert alert-error mb-4" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="field">
              <label htmlFor="login-email">Email Address</label>
              <span id="login-email-hint" className="hint">
                Format: you@example.com
              </span>
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                aria-describedby="login-email-hint"
                aria-invalid="false"
                data-error="login-email-error"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div id="login-email-error" className="error-msg">
                <span role="img" aria-label="Error">
                  ❌
                </span>{' '}
                Enter an email address in the format you@example.com.
              </div>
            </div>

            <div className="field">
              <div className="flex items-center justify-between">
                <label htmlFor="current-password">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-bronze-strong hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="input-password-wrap">
                <input
                  id="current-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  enterKeyHint="done"
                  aria-invalid="false"
                  data-error="login-password-error"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <div id="login-password-error" className="error-msg">
                <span role="img" aria-label="Error">
                  ❌
                </span>{' '}
                Please enter your password.
              </div>
            </div>

            <button type="submit" className="btn btn-market btn-full" disabled={submitting}>
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-divider">or continue with</div>

          <GoogleSignInButton
            text="signin_with"
            onSuccess={() => navigate(redirectTo, { replace: true })}
            onError={(msg) => setError(msg)}
          />

          <div className="mt-5 grid gap-2 rounded-sm border border-line bg-canvas-soft p-3.5">
            <span className="text-xs font-semibold text-ink-muted">
              Quick Demo Sign-In:
            </span>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('customer')}>
                Customer Account
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => fillDemo('admin')}>
                Seller / Admin Account
              </button>
            </div>
          </div>

          <p className="mb-0 mt-5 text-center text-sm text-ink-muted">
            New to NovaCart?{' '}
            <Link to="/register" className="font-semibold text-ink-strong underline underline-offset-4">
              Create your account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
