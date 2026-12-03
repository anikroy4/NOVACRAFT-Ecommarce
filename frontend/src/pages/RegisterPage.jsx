import { CheckCircle2, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import GoogleSignInButton from '../components/GoogleSignInButton.jsx';
import { registerUser } from '../store/slices/authSlice.js';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const action = await dispatch(registerUser({ name, email, password }));
    setSubmitting(false);

    if (registerUser.fulfilled.match(action)) {
      navigate('/profile', { replace: true });
    } else {
      setError(action.payload || 'Registration failed.');
    }
  };

  return (
    <div className="container auth-page">
      <div className="auth-split overflow-hidden rounded-xs shadow-atelier-md">
        <aside className="auth-aside bg-[#151412]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#d8ba8a]">
              <ShoppingBag size={14} /> Join NovaCart Atelier
            </div>
            <h2 className="font-serif text-3xl font-medium leading-tight">
              Create your free account &amp; unlock member privileges.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#cfc9be]">
              Shop curated essentials across electronics, fashion, home &amp; lifestyle with instant
              order tracking and buyer protection.
            </p>
          </div>

          <div className="grid gap-3 text-sm text-[#dbd6cc]">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-[#d8ba8a]" />
              <span>Save 20% on your first $100+ order with WELCOME20</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-[#d8ba8a]" />
              <span>Real-time email updates for every shipment</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-[#d8ba8a]" />
              <span>Save favorites to your personal Wishlist</span>
            </div>
          </div>
        </aside>

        <div className="auth-card">
          <h1 className="mb-1.5 font-serif text-3xl font-medium">Create Account</h1>
          <p className="mb-5 mt-0 text-sm text-ink-muted">
            Sign up in seconds to start shopping and collecting vouchers.
          </p>

          {error && (
            <div className="alert alert-error mb-4" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="field">
              <label htmlFor="full-name">Full Name</label>
              <input
                id="full-name"
                name="full-name"
                type="text"
                required
                autoComplete="name"
                enterKeyHint="next"
                aria-invalid="false"
                data-error="register-name-error"
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <div id="register-name-error" className="error-msg">
                <span role="img" aria-label="Error">
                  ❌
                </span>{' '}
                Please enter your full name.
              </div>
            </div>

            <div className="field">
              <label htmlFor="register-email">Email Address</label>
              <span id="register-email-hint" className="hint">
                Format: you@example.com
              </span>
              <input
                id="register-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                aria-describedby="register-email-hint"
                aria-invalid="false"
                data-error="register-email-error"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div id="register-email-error" className="error-msg">
                <span role="img" aria-label="Error">
                  ❌
                </span>{' '}
                Enter an email address in the format you@example.com.
              </div>
            </div>

            <div className="field">
              <label htmlFor="new-password">Password</label>
              <ul id="password-rules" className="rules-list">
                <li>At least 8 characters</li>
                <li>One uppercase letter</li>
                <li>One lowercase letter</li>
                <li>One number</li>
              </ul>
              <div className="input-password-wrap">
                <input
                  id="new-password"
                  name="new-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                  autoComplete="new-password"
                  enterKeyHint="done"
                  aria-describedby="password-rules"
                  aria-invalid="false"
                  data-error="register-password-error"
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
              <div id="register-password-error" className="error-msg">
                <span role="img" aria-label="Error">
                  ❌
                </span>{' '}
                Password doesn&apos;t meet all the requirements listed above.
              </div>
            </div>

            <button type="submit" className="btn btn-market btn-full" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider">or sign up with</div>

          <GoogleSignInButton
            text="signup_with"
            onSuccess={() => navigate('/profile', { replace: true })}
            onError={(msg) => setError(msg)}
          />

          <p className="mb-0 mt-5 text-center text-sm text-ink-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-ink-strong underline underline-offset-4">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
