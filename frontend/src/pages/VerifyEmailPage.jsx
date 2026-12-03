import { CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../services/api.js';
import { refreshCurrentUser } from '../store/slices/authSlice.js';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const dispatch = useDispatch();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    apiRequest(`/auth/verify-email/${token}`)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Email verified successfully!');
        dispatch(refreshCurrentUser());
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Verification failed.');
      });
  }, [dispatch, token]);

  return (
    <div className="container auth-page">
      <div className="card auth-card grid gap-4 text-center shadow-atelier-sm">
        {status === 'success' && <CheckCircle2 size={44} className="mx-auto text-success" />}
        {status === 'error' && <XCircle size={44} className="mx-auto text-danger" />}
        <h1 className="font-serif text-3xl font-medium">Email Verification</h1>
        <p className="m-0 text-ink-muted">{message}</p>
        <div>
          <Link to="/products" className="btn btn-primary">
            Go to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
