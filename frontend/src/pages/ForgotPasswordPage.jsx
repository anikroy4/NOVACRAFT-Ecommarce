import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api.js';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">
      <div className="card auth-card shadow-atelier-sm">
        <span className="editorial-kicker">Account Recovery</span>
        <h1 className="mb-1.5 font-serif text-3xl font-medium">Reset Your Password</h1>
        <p className="mb-5 mt-0 text-sm text-ink-muted">
          Enter your email address and we&apos;ll send you a secure link to reset your password.
        </p>

        {error && <div className="alert alert-error mb-4">{error}</div>}
        {result && (
          <div className="alert alert-success mb-4 grid gap-1.5">
            <span>{result.message}</span>
            {result.emailPreviewUrl && (
              <a
                href={result.emailPreviewUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline underline-offset-4"
              >
                Open Ethereal preview email
              </a>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="field">
            <label htmlFor="reset-email">Email Address</label>
            <input
              id="reset-email"
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              className="input"
              aria-invalid="false"
              data-error="reset-email-error"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div id="reset-email-error" className="error-msg">
              <span role="img" aria-label="Error">❌</span> Enter a valid email address.
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
          </button>
        </form>

        <p className="mb-0 mt-5 text-center text-sm">
          <Link to="/login" className="font-semibold text-bronze-strong hover:underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
