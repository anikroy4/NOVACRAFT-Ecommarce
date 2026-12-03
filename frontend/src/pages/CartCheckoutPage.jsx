import { CheckCircle2, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api.js';
import { selectUser } from '../store/slices/authSlice.js';
import {
  clearCart,
  removeItem,
  selectCartItems,
  selectCartSummary,
  updateQuantity,
} from '../store/slices/cartSlice.js';
import { notify } from '../store/slices/uiSlice.js';
import { formatCurrency } from '../utils/format.js';

export default function CartCheckoutPage() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const { subtotal, shippingCost: baseShipping } = useSelector(selectCartSummary);
  const user = useSelector(selectUser);
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    street: '',
    city: '',
    postalCode: '',
    country: 'United States',
  });

  useEffect(() => {
    if (user?.name) {
      setShippingAddress((prev) => (prev.fullName ? prev : { ...prev, fullName: user.name }));
    }
  }, [user]);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shippingCost = appliedCoupon?.freeShipping ? 0 : baseShipping;
  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const total = Number((discountedSubtotal + shippingCost + tax).toFixed(2));

  const applyVoucher = async (codeOverride) => {
    const code = (codeOverride ?? couponInput).trim();
    if (!code) return;
    setApplyingCoupon(true);
    setCouponError('');
    try {
      const res = await apiRequest('/orders/validate-coupon', {
        method: 'POST',
        body: { code, subtotal },
      });
      setAppliedCoupon(res.coupon);
      setCouponInput(res.coupon.code);
      dispatch(notify(res.message));
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.message);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/orders', {
        method: 'POST',
        body: {
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress,
          paymentMethod,
          couponCode: appliedCoupon?.code || '',
        },
      });
      dispatch(clearCart());
      setPlacedOrder({ order: res.order, emailPreviewUrl: res.emailPreviewUrl });
      dispatch(notify(res.message, { link: res.emailPreviewUrl, linkLabel: 'View order receipt' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container section">
        <div className="card card-pad mx-auto grid max-w-[620px] gap-4 text-center">
          <CheckCircle2 size={46} className="mx-auto text-success" />
          <h1 className="font-serif text-3xl font-medium">Thank You — Order Confirmed!</h1>
          <p className="m-0 text-ink-muted">
            Your order <strong className="mono text-ink-strong">{placedOrder.order.orderNumber}</strong> for{' '}
            <strong className="mono text-ink-strong">{formatCurrency(placedOrder.order.total)}</strong> has been confirmed.
            We&apos;ve sent a detailed order receipt to your email address.
          </p>
          {placedOrder.emailPreviewUrl && (
            <div className="alert alert-info">
              Order Receipt Preview:{' '}
              <a
                href={placedOrder.emailPreviewUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold underline underline-offset-4"
              >
                Open email receipt
              </a>
            </div>
          )}
          <div className="mt-2 flex justify-center gap-3">
            <Link to="/profile" className="btn btn-market">
              Track My Orders
            </Link>
            <Link to="/products" className="btn btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container section">
        <div className="card card-pad mx-auto grid max-w-[520px] gap-3.5 text-center">
          <ShoppingBag size={42} className="mx-auto text-ink-subtle" />
          <h1 className="font-serif text-3xl font-medium">Your shopping bag is empty</h1>
          <p className="m-0 text-ink-muted">
            Explore today&apos;s curated offers and timeless essentials to start shopping.
          </p>
          <div>
            <Link to="/products" className="btn btn-market">
              Shop Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container section pt-8">
      <div className="section-header mb-6">
        <div>
          <span className="editorial-kicker">Checkout Atelier</span>
          <h1>Shopping Bag &amp; <span className="serif-italic">Checkout</span></h1>
          <p>Apply a voucher code, confirm your delivery address, and choose how you&apos;d like to pay.</p>
        </div>
      </div>

      <div className="checkout-grid">
        <div className="grid gap-5">
          <div className="card card-pad grid gap-4">
            <h2 className="font-serif text-2xl font-medium">Bag Items ({items.length})</h2>
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-wrap items-center gap-4 border-b border-line pb-4 last:border-b-0 last:pb-0"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-20 rounded-xs border border-line object-cover"
                />
                <div className="min-w-[160px] flex-1">
                  <Link to={`/products/${item.productId}`} className="font-semibold text-ink-strong hover:text-bronze-strong">
                    {item.name}
                  </Link>
                  <div className="mono text-xs text-ink-subtle">
                    {formatCurrency(item.price)} each
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => dispatch(updateQuantity({ productId: item.productId, quantity: item.quantity - 1 }))}
                    aria-label={`Decrease quantity for ${item.name}`}
                  >
                    -
                  </button>
                  <span className="mono min-w-7 text-center font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => dispatch(updateQuantity({ productId: item.productId, quantity: item.quantity + 1 }))}
                    aria-label={`Increase quantity for ${item.name}`}
                  >
                    +
                  </button>
                </div>
                <div className="mono min-w-[82px] text-right font-bold text-ink-strong">
                  {formatCurrency(item.price * item.quantity)}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => dispatch(removeItem(item.productId))}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          <form id="checkout-form" className="card card-pad grid gap-4" onSubmit={handleCheckout}>
            <h2 className="font-serif text-2xl font-medium">Delivery Address &amp; Payment</h2>
            {error && <div className="alert alert-error">{error}</div>}

            <div className="field">
              <label htmlFor="ship-name">Recipient Full Name</label>
              <input
                id="ship-name"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                className="input"
                aria-invalid="false"
                data-error="ship-name-error"
                value={shippingAddress.fullName}
                onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
              />
              <div id="ship-name-error" className="error-msg">
                Please enter the recipient&apos;s full name.
              </div>
            </div>

            <div className="field">
              <label htmlFor="ship-street">Street Address / Apartment</label>
              <input
                id="ship-street"
                name="street"
                type="text"
                autoComplete="street-address"
                required
                className="input"
                aria-invalid="false"
                data-error="ship-street-error"
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
              />
              <div id="ship-street-error" className="error-msg">
                Please enter a delivery street address.
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="ship-city">City</label>
                <input
                  id="ship-city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  required
                  className="input"
                  aria-invalid="false"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="ship-postal">Postal / ZIP Code</label>
                <input
                  id="ship-postal"
                  name="postalCode"
                  type="text"
                  autoComplete="postal-code"
                  required
                  className="input"
                  aria-invalid="false"
                  value={shippingAddress.postalCode}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="ship-country">Country</label>
                <input
                  id="ship-country"
                  name="country"
                  type="text"
                  autoComplete="country-name"
                  required
                  className="input"
                  aria-invalid="false"
                  value={shippingAddress.country}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="payment-method">Payment Method</label>
                <select
                  id="payment-method"
                  className="select"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="card">Credit / Debit Card</option>
                  <option value="paypal">PayPal Express</option>
                  <option value="cod">Cash on Delivery (COD)</option>
                </select>
              </div>
            </div>
          </form>
        </div>

        <aside className="card card-pad sticky top-28 grid gap-3.5">
          <h2 className="font-serif text-2xl font-medium">Order Summary</h2>

          {/* Promo Voucher Input */}
          <div className="grid gap-2">
            <label htmlFor="voucher-input" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-strong">
              <Tag size={14} className="text-bronze" /> Voucher / Promo Code
            </label>
            <div className="flex gap-2">
              <input
                id="voucher-input"
                type="text"
                className="input px-3 py-2 text-sm"
                placeholder="Enter SAVE10 or WELCOME20"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={applyingCoupon}
                onClick={() => applyVoucher()}
              >
                Apply
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['SAVE10', 'WELCOME20', 'FREESHIP'].map((c) => (
                <button
                  key={c}
                  type="button"
                  className="btn btn-secondary btn-sm mono px-2.5 py-1 text-xs"
                  onClick={() => applyVoucher(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            {couponError && <span className="text-xs text-danger">{couponError}</span>}
            {appliedCoupon && (
              <span className="text-xs font-semibold text-success">
                ✓ {appliedCoupon.code} applied ({appliedCoupon.label})
              </span>
            )}
          </div>

          <hr className="m-0 border-0 border-t border-line" />

          <div className="flex justify-between text-sm text-ink-muted">
            <span>Subtotal</span>
            <span className="mono">{formatCurrency(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-sm font-semibold text-success">
              <span>Voucher ({appliedCoupon?.code})</span>
              <span className="mono">-{formatCurrency(discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm text-ink-muted">
            <span>Shipping</span>
            <span className="mono">{shippingCost === 0 ? 'Complimentary' : formatCurrency(shippingCost)}</span>
          </div>
          <div className="flex justify-between text-sm text-ink-muted">
            <span>Estimated Tax (8%)</span>
            <span className="mono">{formatCurrency(tax)}</span>
          </div>

          <hr className="m-0 border-0 border-t border-line" />

          <div className="flex justify-between text-lg font-bold text-ink-strong">
            <span>Order Total</span>
            <span className="mono">{formatCurrency(total)}</span>
          </div>

          {!user && (
            <div className="alert alert-info text-xs">
              Sign in to place your order and receive instant shipment notifications.
            </div>
          )}

          <button
            type="submit"
            form="checkout-form"
            className="btn btn-market btn-full"
            disabled={submitting}
          >
            {submitting ? 'Placing Order...' : user ? 'Place Your Order' : 'Sign In to Checkout'}
          </button>
        </aside>
      </div>
    </div>
  );
}
