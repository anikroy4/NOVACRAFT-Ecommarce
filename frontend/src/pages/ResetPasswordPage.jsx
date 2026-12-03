import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest, setAccessToken } from '../services/api.js';
import { refreshCurrentUser } from '../store/slices/authSlice.js';
import { notify } from '../store/slices/uiSlice.js';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest(`/auth/reset-password/${token}`, {
        method: 'POST',
        body: { password },
      });
      setAccessToken(res.accessToken);
      await dispatch(refreshCurrentUser());
      dispatch(notify('Password updated! You are now signed in.'));
      navigate('/profile', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">
      <div className="card auth-card shadow-atelier-sm">
        <span className="editorial-kicker">Account Security</span>
        <h1 className="mb-1.5 font-serif text-3xl font-medium">Choose New Password</h1>
        <p className="mb-5 mt-0 text-sm text-ink-muted">
          Enter a strong new password for your account.
        </p>

        {error && <div className="alert alert-error mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="field">
            <label htmlFor="reset-new-password">New Password</label>
            <ul id="reset-password-rules" className="rules-list">
              <li>At least 8 characters</li>
              <li>One uppercase letter</li>
              <li>One lowercase letter</li>
              <li>One number</li>
            </ul>
            <div className="input-password-wrap">
              <input
                id="reset-new-password"
                name="new-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                autoComplete="new-password"
                aria-describedby="reset-password-rules"
                aria-invalid="false"
                data-error="reset-pass-error"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <div id="reset-pass-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Password must meet all requirements above.
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>

        <p className="mb-0 mt-5 text-center text-sm">
          <Link to="/login" className="font-semibold text-bronze-strong hover:underline">
            Return to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
