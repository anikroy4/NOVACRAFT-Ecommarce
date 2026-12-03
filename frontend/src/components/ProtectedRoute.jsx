import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { selectAuth } from '../store/slices/authSlice.js';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useSelector(selectAuth);
  const location = useLocation();

  if (loading) {
    return (
      <div className="container section text-center text-sm text-ink-subtle">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return (
      <div className="container section">
        <div className="card card-pad mx-auto max-w-[520px] text-center">
          <h1 className="mb-2 font-serif text-3xl font-medium">Admin Access Required</h1>
          <p className="mb-5 text-sm text-ink-muted">
            You are signed in as <strong className="text-ink-strong">{user.email}</strong> (role: <code>{user.role}</code>). Sign in with
            an administrator account to manage inventory, orders, and analytics.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
