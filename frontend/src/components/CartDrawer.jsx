import { ArrowRight, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  removeItem,
  selectCartItems,
  selectCartSummary,
  updateQuantity,
} from '../store/slices/cartSlice.js';
import { closeCartDrawer, selectCartDrawerOpen } from '../store/slices/uiSlice.js';
import {
  attachDialogEnhancements,
  closeTopLayer,
  navigateWithViewTransition,
} from '../utils/formAriaSync.js';
import { formatCurrency } from '../utils/format.js';

const FREE_SHIPPING_THRESHOLD = 99;

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const isOpen = useSelector(selectCartDrawerOpen);
  const items = useSelector(selectCartItems);
  const { itemCount, subtotal, shippingCost, total } = useSelector(selectCartSummary);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    return attachDialogEnhancements(dialog, () => dispatch(closeCartDrawer()));
  }, [dispatch]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      closeTopLayer(dialog);
    }
  }, [isOpen]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      closeTopLayer(dialog).then(() => dispatch(closeCartDrawer()));
    } else {
      dispatch(closeCartDrawer());
    }
  };

  const handleProceed = (path) => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      closeTopLayer(dialog).then(() => {
        dispatch(closeCartDrawer());
        navigateWithViewTransition(navigate, path);
      });
    } else {
      dispatch(closeCartDrawer());
      navigateWithViewTransition(navigate, path);
    }
  };

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <dialog
      ref={dialogRef}
      className="cart-drawer"
      aria-labelledby="cart-drawer-title"
      closedby="any"
      onClose={() => dispatch(closeCartDrawer())}
    >
      <div className="dialog-header">
        <h1 id="cart-drawer-title" className="flex items-center gap-2.5 font-serif text-2xl font-medium">
          <ShoppingBag size={18} className="text-bronze" />
          <span>Your Bag ({itemCount})</span>
        </h1>
        <button type="button" className="icon-btn" onClick={handleClose} aria-label="Close shopping bag">
          <X size={17} />
        </button>
      </div>

      <div className="shipping-meter">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink-strong">
            <Truck size={15} className="text-bronze" />
            {remainingForFreeShipping === 0 && subtotal > 0
              ? 'Complimentary express shipping unlocked'
              : `Add ${formatCurrency(remainingForFreeShipping)} for free express shipping`}
          </span>
          <span className="mono text-ink-subtle">
            {shippingPct}%
          </span>
        </div>
        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${shippingPct}%` }} />
        </div>
      </div>

      <div className={`dialog-body flex-1 ${items.length === 0 ? 'content-center' : 'content-start'}`}>
        {items.length === 0 ? (
          <div className="grid gap-3.5 px-2 py-8 text-center">
            <ShoppingBag size={36} className="mx-auto text-ink-subtle" />
            <strong className="font-serif text-xl font-medium text-ink-strong">Your bag is currently empty</strong>
            <p className="m-0 text-sm text-ink-muted">
              Discover curated audio, workspace, and wearable pieces crafted for modern living.
            </p>
            <div>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleProceed('/products')}>
                Explore Collection
              </button>
            </div>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center gap-3.5 border-b border-line pb-4"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-[76px] w-[68px] shrink-0 rounded-xs border border-line object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-ink-strong">
                  {item.name}
                </div>
                <div className="mono mt-0.5 text-xs text-ink-subtle">
                  {formatCurrency(item.price)}
                </div>
                <div className="mt-2 inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm px-2.5 py-0.5"
                    onClick={() => dispatch(updateQuantity({ productId: item.productId, quantity: item.quantity - 1 }))}
                    aria-label={`Decrease quantity for ${item.name}`}
                  >
                    -
                  </button>
                  <span className="mono min-w-6 text-center text-xs font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm px-2.5 py-0.5"
                    onClick={() => dispatch(updateQuantity({ productId: item.productId, quantity: item.quantity + 1 }))}
                    aria-label={`Increase quantity for ${item.name}`}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="grid justify-items-end gap-1.5">
                <strong className="mono text-sm text-ink-strong">
                  {formatCurrency(item.price * item.quantity)}
                </strong>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm p-1 text-ink-subtle"
                  onClick={() => dispatch(removeItem(item.productId))}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {items.length > 0 && (
        <div className="dialog-footer flex-col items-stretch gap-3">
          <div className="grid gap-1.5 text-sm">
            <div className="flex justify-between text-ink-muted">
              <span>Subtotal</span>
              <span className="mono">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Shipping</span>
              <span className="mono">{shippingCost === 0 ? 'Complimentary' : formatCurrency(shippingCost)}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-ink-strong">
              <span>Estimated Total</span>
              <span className="mono">{formatCurrency(total)}</span>
            </div>
          </div>

          <button type="button" className="btn btn-primary btn-full" onClick={() => handleProceed('/cart')}>
            <span>Proceed to Checkout</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </dialog>
  );
}
