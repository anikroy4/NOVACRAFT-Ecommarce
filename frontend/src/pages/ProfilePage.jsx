import { CheckCircle2, Heart, Mail, Monitor, Moon, Shield, ShoppingCart, Sun, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api.js';
import { selectIsAdmin, selectUser } from '../store/slices/authSlice.js';
import { addItem } from '../store/slices/cartSlice.js';
import { notify, openCartDrawer } from '../store/slices/uiSlice.js';
import { removeWishlistItem, selectWishlistItems } from '../store/slices/wishlistSlice.js';
import { formatCurrency, formatDate } from '../utils/format.js';
import {
  applyColorScheme,
  getStoredScheme,
  getSystemScheme,
  subscribeColorSchemeSync,
} from '../utils/theme.js';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const isAdmin = useSelector(selectIsAdmin);
  const wishlist = useSelector(selectWishlistItems);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resending, setResending] = useState(false);

  const [themePref, setThemePref] = useState(() => getStoredScheme() ?? 'system');
  const [systemTheme, setSystemTheme] = useState(() => getSystemScheme());

  useEffect(() => {
    const unsub = subscribeColorSchemeSync((_eff, stored) => {
      setThemePref(stored);
      setSystemTheme(getSystemScheme());
    });
    return unsub;
  }, []);

  useEffect(() => {
    apiRequest('/orders/mine')
      .then((res) => setOrders(res.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleThemeChoice = (choice) => {
    applyColorScheme(choice === 'system' ? null : choice);
    setThemePref(choice);
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const res = await apiRequest('/auth/resend-verification', { method: 'POST' });
      dispatch(notify(res.message, { link: res.emailPreviewUrl, linkLabel: 'Open verification email' }));
    } catch (err) {
      dispatch(notify(err.message));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="container section grid gap-6 pt-9">
      <div className="card card-pad flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="editorial-kicker mb-1">Member Account</span>
          <div className="mb-1 flex flex-wrap items-center gap-2.5">
            <h1 className="font-serif text-3xl font-medium">{user.name}</h1>
            <span className={`badge ${isAdmin ? 'badge-prime' : 'badge-slate'}`}>
              <Shield size={12} /> {isAdmin ? 'Seller Admin' : 'Member'}
            </span>
          </div>
          <p className="mono m-0 text-sm text-ink-muted">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user.isEmailVerified ? (
            <span className="badge badge-green">
              <CheckCircle2 size={14} /> Verified Account
            </span>
          ) : (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleResendVerification} disabled={resending}>
              <Mail size={15} /> {resending ? 'Sending...' : 'Verify Email Address'}
            </button>
          )}
          {isAdmin && (
            <Link to="/dashboard" className="btn btn-market btn-sm">
              Open Seller Center
            </Link>
          )}
        </div>
      </div>

      {/* Saved Wishlist */}
      <section id="wishlist">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-2xl font-medium">
          <Heart size={18} className="fill-bronze text-bronze" /> Saved Wishlist ({wishlist.length})
        </h2>
        {wishlist.length === 0 ? (
          <div className="card card-pad text-sm text-ink-muted">
            Tap the heart icon on any product to save items for later.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {wishlist.map((item) => (
              <div key={item._id} className="card flex flex-col overflow-hidden">
                <Link to={`/products/${item._id}`} className="aspect-[4/3.5] overflow-hidden bg-surface-subtle">
                  <img src={item.image} alt={item.name} className="size-full object-cover transition-transform duration-500 hover:scale-105" />
                </Link>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <Link to={`/products/${item._id}`} className="text-sm font-semibold text-ink-strong hover:text-bronze-strong">
                    {item.name}
                  </Link>
                  <div className="orebi-card-price">{formatCurrency(item.price)}</div>
                  <div className="mt-auto flex gap-2 pt-2">
                    <button
                      type="button"
                      className="btn btn-market btn-sm flex-1"
                      onClick={() => {
                        dispatch(addItem({ product: item, quantity: 1 }));
                        dispatch(openCartDrawer());
                      }}
                    >
                      <ShoppingCart size={14} /> Move to Bag
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove ${item.name} from wishlist`}
                      onClick={() => dispatch(removeWishlistItem(item._id))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Orders History */}
      <section>
        <h2 className="mb-4 font-serif text-2xl font-medium">My Orders</h2>
        {loading ? (
          <p className="text-sm text-ink-subtle">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="card card-pad text-sm text-ink-muted">
            You haven&apos;t placed any orders yet.{' '}
            <Link to="/products" className="font-semibold text-ink-strong underline underline-offset-4">
              Explore the Collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-3.5">
            {orders.map((order) => (
              <div key={order._id} className="card card-pad grid gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <strong className="mono text-ink-strong">{order.orderNumber}</strong>
                    <span className="ml-3 text-sm text-ink-subtle">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`badge ${
                        order.status === 'Delivered'
                          ? 'badge-green'
                          : order.status === 'Cancelled'
                          ? 'badge-red'
                          : 'badge-blue'
                      }`}
                    >
                      {order.status}
                    </span>
                    <strong className="mono text-ink-strong">{formatCurrency(order.total)}</strong>
                  </div>
                </div>
                <div className="text-sm text-ink-muted">
                  {order.items.map((item) => `${item.name} × ${item.quantity}`).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Display Theme Preference */}
      <div className="card card-pad flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="mb-0.5 font-serif text-xl font-medium">Display Theme</h2>
          <p className="m-0 text-sm text-ink-muted">
            Choose light mode, dark mode, or follow your device setting.
          </p>
        </div>
        <div role="radiogroup" aria-label="Color scheme preference" className="inline-flex flex-wrap gap-2">
          <button
            type="button"
            role="radio"
            aria-checked={themePref === 'system'}
            className={`btn btn-sm ${themePref === 'system' ? 'btn-market' : 'btn-secondary'}`}
            onClick={() => handleThemeChoice('system')}
          >
            <Monitor size={14} />
            <span>System ({systemTheme})</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={themePref === 'light'}
            className={`btn btn-sm ${themePref === 'light' ? 'btn-market' : 'btn-secondary'}`}
            onClick={() => handleThemeChoice('light')}
          >
            <Sun size={14} />
            <span>Light</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={themePref === 'dark'}
            className={`btn btn-sm ${themePref === 'dark' ? 'btn-market' : 'btn-secondary'}`}
            onClick={() => handleThemeChoice('dark')}
          >
            <Moon size={14} />
            <span>Dark</span>
          </button>
        </div>
      </div>
    </div>
  );
}
