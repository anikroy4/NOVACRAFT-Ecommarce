import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addItem } from '../store/slices/cartSlice.js';
import { notify, openCartDrawer } from '../store/slices/uiSlice.js';
import { selectWishlistItems, toggleWishlistItem } from '../store/slices/wishlistSlice.js';
import { navigateWithViewTransition } from '../utils/formAriaSync.js';
import { formatCurrency } from '../utils/format.js';

const SWATCH_MAP = {
  Black: '#1c1c1e',
  White: '#f8fafc',
  Silver: '#cbd5e1',
  Navy: '#1e3a8a',
  Sand: '#d6c7b2',
  Graphite: '#52525b',
};

export default function ProductCard({ product, viewMode = 'grid' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const wishlist = useSelector(selectWishlistItems);

  const isSaved = wishlist.some((i) => i._id === product._id);
  const outOfStock = product.stock <= 0;
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const badgeText = outOfStock
    ? 'Sold Out'
    : product.isFlashDeal && discountPct > 0
    ? `-${discountPct}%`
    : product.isNewArrival
    ? 'New'
    : discountPct > 0
    ? 'Sale'
    : '';

  const openProduct = (e) => {
    e.preventDefault();
    navigateWithViewTransition(navigate, `/products/${product._id}`);
  };

  const handleAdd = () => {
    dispatch(addItem({ product, quantity: 1 }));
    dispatch(notify(`Added "${product.name}" to your bag.`));
    dispatch(openCartDrawer());
  };

  const handleWishlist = () => {
    dispatch(toggleWishlistItem(product));
    dispatch(notify(isSaved ? 'Removed from Wish List.' : `Saved "${product.name}" to Wish List.`));
  };

  const swatchColor = SWATCH_MAP[product.color] || '#71717a';

  if (viewMode === 'list') {
    return (
      <article className="orebi-card orebi-card-list reveal-on-scroll">
        <div className="orebi-card-media">
          <a href={`/products/${product._id}`} onClick={openProduct} className="block h-full">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              style={{ viewTransitionName: `product-hero-${product._id}` }}
            />
          </a>
          {badgeText && <span className="orebi-card-badge">{badgeText}</span>}
        </div>
        <div className="grid content-center gap-2.5 p-5">
          <div className="orebi-card-sub pt-0">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
              {product.category} · {product.brand}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="color-swatch" style={{ background: swatchColor }} />
              {product.color || 'Black'}
            </span>
          </div>
          <a
            href={`/products/${product._id}`}
            onClick={openProduct}
            className="font-serif text-2xl font-medium text-ink-strong transition-colors hover:text-bronze-strong"
          >
            {product.name}
          </a>
          <p className="m-0 text-sm leading-relaxed text-ink-muted">{product.description}</p>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <strong className="mono text-lg text-ink-strong">{formatCurrency(product.price)}</strong>
              {product.compareAtPrice > product.price && (
                <span className="orebi-card-compare">{formatCurrency(product.compareAtPrice)}</span>
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleWishlist}>
                <Heart size={14} fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? 'Saved' : 'Wish List'}</span>
              </button>
              <button type="button" className="btn btn-primary btn-sm" disabled={outOfStock} onClick={handleAdd}>
                <ShoppingBag size={14} />
                <span>{outOfStock ? 'Sold Out' : 'Add to Cart'}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  const isDealBadge = !outOfStock && (product.isFlashDeal || discountPct > 0);

  return (
    <article className="orebi-card reveal-on-scroll">
      <div className="orebi-card-media">
        <a
          href={`/products/${product._id}`}
          onClick={openProduct}
          className="block size-full"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            style={{ viewTransitionName: `product-hero-${product._id}` }}
          />
        </a>

        {badgeText && (
          <span className={`orebi-card-badge${isDealBadge ? ' orebi-card-badge-deal' : ''}`}>
            {badgeText}
          </span>
        )}

        <button
          type="button"
          className={`orebi-card-wish-btn${isSaved ? ' saved' : ''}`}
          onClick={handleWishlist}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${product.name} from wish list` : `Save ${product.name} to wish list`}
          title={isSaved ? 'Saved in Wish List' : 'Save to Wish List'}
        >
          <Heart size={15} fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        {/* Floating Frosted-Glass Quick Action Bar */}
        <div className="orebi-hover-tray">
          <button
            type="button"
            className="orebi-tray-primary"
            disabled={outOfStock}
            onClick={handleAdd}
          >
            <ShoppingBag size={14} />
            <span>{outOfStock ? 'Sold Out' : 'Quick Add'}</span>
          </button>
          <a
            href={`/products/${product._id}`}
            onClick={openProduct}
            className="orebi-tray-icon"
            aria-label={`View details for ${product.name}`}
            title="View details"
          >
            <Eye size={15} />
          </a>
        </div>
      </div>

      <div className="orebi-card-body">
        <span className="orebi-card-brand">{product.brand || product.category}</span>
        <div className="orebi-card-row">
          <a href={`/products/${product._id}`} onClick={openProduct} className="orebi-card-title">
            {product.name}
          </a>
          <div className="flex shrink-0 items-baseline gap-1.5">
            <span className="orebi-card-price">{formatCurrency(product.price)}</span>
            {product.compareAtPrice > product.price && (
              <span className="orebi-card-compare">{formatCurrency(product.compareAtPrice)}</span>
            )}
          </div>
        </div>

        <div className="orebi-card-sub">
          <span className="inline-flex items-center gap-1.5">
            <span className="color-swatch" style={{ background: swatchColor }} />
            <span>{product.color || 'Signature'}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-bronze">
            <Star size={12} fill="currentColor" />
            <span className="mono text-xs font-semibold text-ink-muted">
              {Number(product.rating || 4.6).toFixed(1)}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
