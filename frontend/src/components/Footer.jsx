import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api.js';
import { selectProductsState } from '../store/slices/productsSlice.js';
import { selectStorefront } from '../store/slices/storefrontSlice.js';
import { notify } from '../store/slices/uiSlice.js';

export default function Footer() {
  const dispatch = useDispatch();
  const storefront = useSelector(selectStorefront);
  const { categories } = useSelector(selectProductsState);

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribedMsg, setSubscribedMsg] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setSubscribedMsg('');
    try {
      const res = await apiRequest('/storefront/newsletter', {
        method: 'POST',
        body: { email },
      });
      setSubscribedMsg(res.message);
      setEmail('');
      dispatch(notify(res.message, { link: res.emailPreviewUrl, linkLabel: 'Open welcome email' }));
    } catch (err) {
      dispatch(notify(err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const shopLinks =
    categories.length > 0
      ? categories.slice(0, 5)
      : ['Electronics', 'Fashion', 'Home & Kitchen', 'Wearables', 'Accessories'];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="footer-brand">
              <span>{storefront?.storeName || 'NOVACART'}</span>
              <span className="orebi-logo-dot" aria-hidden="true" />
            </Link>
            <p className="mb-4 mt-0 leading-relaxed">
              {storefront?.tagline || 'Minimal objects & everyday essentials crafted to last.'}
            </p>
            <div className="payment-pills" aria-label="Payment methods">
              <span className="payment-pill">VISA</span>
              <span className="payment-pill">Mastercard</span>
              <span className="payment-pill">PayPal</span>
              <span className="payment-pill">Cash on Delivery</span>
            </div>
          </div>

          <div>
            <h3>Shop</h3>
            <ul className="footer-links">
              {shopLinks.map((cat) => (
                <li key={cat}>
                  <Link to={`/products?category=${encodeURIComponent(cat)}`}>{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3>Your Account</h3>
            <ul className="footer-links">
              <li><Link to="/profile">Profile &amp; Orders</Link></li>
              <li><Link to="/profile#wishlist">Wish List</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Support</Link></li>
            </ul>
          </div>

          <div>
            <h3>Private Dispatch</h3>
            <p className="m-0 leading-relaxed">
              Receive seasonal lookbooks, early access to limited releases, and 10% off your next order.
            </p>
            {subscribedMsg ? (
              <div className="alert alert-success mt-3.5">
                {subscribedMsg}
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  aria-label="Newsletter email address"
                  className="footer-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" className="btn btn-light btn-sm" disabled={submitting}>
                  {submitting ? '...' : 'Subscribe'}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {storefront?.storeName || 'NOVACART'} Atelier. All rights reserved.</span>
          <div className="flex gap-5">
            <Link to="/journal">Journal</Link>
            <Link to="/contact">Concierge &amp; Contact</Link>
            <Link to="/dashboard">Admin Center</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
