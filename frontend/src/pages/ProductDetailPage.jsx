import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { selectUser } from '../store/slices/authSlice.js';
import { addItem } from '../store/slices/cartSlice.js';
import {
  fetchProductById,
  selectProductsState,
  submitProductReview,
} from '../store/slices/productsSlice.js';
import { notify, openCartDrawer } from '../store/slices/uiSlice.js';
import { selectWishlistItems, toggleWishlistItem } from '../store/slices/wishlistSlice.js';
import { navigateWithViewTransition } from '../utils/formAriaSync.js';
import { formatCurrency, formatDate } from '../utils/format.js';

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector(selectUser);
  const wishlist = useSelector(selectWishlistItems);
  const { currentProduct: product, detailLoading: loading, detailError: error } = useSelector(selectProductsState);

  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setQuantity(1);
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  const goBack = (e) => {
    e.preventDefault();
    navigateWithViewTransition(navigate, '/products');
  };

  if (loading) {
    return (
      <div className="container section">
        <div className="pdp-grid">
          <div className="skeleton aspect-square rounded-sm" />
          <div className="grid gap-4">
            <div className="skeleton h-5 w-1/3 rounded-xs" />
            <div className="skeleton h-10 w-5/6 rounded-xs" />
            <div className="skeleton h-24 w-full rounded-xs" />
            <div className="skeleton h-12 w-3/5 rounded-xs" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || 'Product not found.'}</div>
        <a href="/products" onClick={goBack} className="btn btn-secondary mt-4">
          <ArrowLeft size={16} /> Back to Shop
        </a>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const isSaved = wishlist.some((i) => i._id === product._id);
  const savings =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Number((product.compareAtPrice - product.price).toFixed(2))
      : 0;
  const savingsPct = savings > 0 ? Math.round((savings / product.compareAtPrice) * 100) : 0;

  const handleAddToCart = () => {
    dispatch(addItem({ product, quantity }));
    dispatch(notify(`Added ${quantity} × "${product.name}" to your bag.`));
    dispatch(openCartDrawer());
  };

  const handleBuyNow = () => {
    dispatch(addItem({ product, quantity }));
    navigate('/cart');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    setSubmittingReview(true);
    setReviewError('');
    const action = await dispatch(
      submitProductReview({ productId: product._id, rating: reviewRating, comment: reviewComment })
    );
    setSubmittingReview(false);
    if (submitProductReview.fulfilled.match(action)) {
      setReviewComment('');
    } else {
      setReviewError(action.payload || 'Could not post review.');
    }
  };

  return (
    <div className="container section pt-8">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-ink-subtle">
        <a href="/products" onClick={goBack} className="inline-flex items-center gap-1 font-semibold hover:text-ink-strong">
          <ArrowLeft size={14} /> Shop
        </a>
        <span>/</span>
        <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-ink-strong">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-ink-strong">{product.name}</span>
      </div>

      <div className="pdp-grid">
        <div className="card overflow-hidden bg-surface p-3 shadow-atelier-sm">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-square w-full rounded-xs object-cover"
            style={{ viewTransitionName: `product-hero-${product._id}` }}
          />
        </div>

        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {product.isNewArrival && <span className="badge badge-prime">New</span>}
            {savingsPct > 0 && <span className="badge badge-deal">-{savingsPct}% Off</span>}
            <span className="badge badge-slate">{product.category}</span>
            <span className="badge badge-slate mono">SKU {product.sku}</span>
          </div>

          <h1 tabIndex={-1} className="font-serif text-[clamp(2rem,1.4rem+1.8vw,2.9rem)] font-medium leading-[1.1]">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-0.5 text-bronze">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  size={15}
                  fill={n <= Math.round(product.rating || 4.6) ? 'currentColor' : 'none'}
                />
              ))}
              <strong className="ml-1.5 text-ink-strong">{Number(product.rating || 4.6).toFixed(1)}</strong>
            </span>
            <a href="#customer-reviews" className="text-ink-muted underline underline-offset-4 hover:text-ink-strong">
              {product.numReviews || 0} Reviews
            </a>
            <span className="text-ink-subtle">· Color: {product.color || 'Black'}</span>
          </div>

          <div className="flex items-baseline gap-3 py-1">
            <strong className="mono text-3xl text-ink-strong">
              {formatCurrency(product.price)}
            </strong>
            {savings > 0 && (
              <span className="mono text-base text-ink-subtle line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="m-0 leading-relaxed text-ink-muted">{product.description}</p>

          {Array.isArray(product.highlights) && product.highlights.length > 0 && (
            <ul className="m-0 grid list-disc gap-1.5 pl-5 text-sm text-ink-muted">
              {product.highlights.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}

          <div>
            {outOfStock ? (
              <span className="badge badge-red">Out of Stock</span>
            ) : (
              <span className="badge badge-green">
                <CheckCircle2 size={14} /> In Stock ({product.stock} ready to ship)
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-xs border border-line-strong bg-surface">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="mono min-w-8 text-center font-bold">{quantity}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary min-w-[180px] flex-1"
              disabled={outOfStock}
              onClick={handleAddToCart}
            >
              <ShoppingBag size={16} />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={outOfStock}
              onClick={handleBuyNow}
            >
              <Zap size={16} />
              <span>Buy Now</span>
            </button>

            <button
              type="button"
              className={`icon-btn size-11 border-line-strong ${isSaved ? 'border-bronze text-bronze-strong' : ''}`}
              onClick={() => {
                dispatch(toggleWishlistItem(product));
                dispatch(notify(isSaved ? 'Removed from Wish List.' : `Saved "${product.name}" to Wish List.`));
              }}
              aria-label={isSaved ? 'Remove from Wish List' : 'Add to Wish List'}
            >
              <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="card card-pad grid gap-2.5 bg-canvas-soft text-sm text-ink-muted">
            <div className="flex items-center gap-2.5">
              <Truck size={16} className="shrink-0 text-bronze" />
              <span>Free express shipping on orders over $99 · Code <strong className="mono text-ink-strong">SAVE10</strong> for 10% off</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw size={16} className="shrink-0 text-bronze" />
              <span>30-day return &amp; exchange policy</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={16} className="shrink-0 text-bronze" />
              <span>Two years official warranty included</span>
            </div>
          </div>
        </div>
      </div>

      <section id="customer-reviews" className="reviews-layout">
        <div className="card card-pad grid gap-4">
          <h2 className="font-serif text-2xl font-medium">Write a Review</h2>
          {reviewError && <div className="alert alert-error">{reviewError}</div>}

          <form onSubmit={handleReviewSubmit} className="grid gap-3.5">
            <div className="field">
              <label>Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`icon-btn ${star <= reviewRating ? 'border-bronze text-bronze' : 'border-line text-ink-subtle'}`}
                    onClick={() => setReviewRating(star)}
                    aria-label={`Rate ${star} out of 5 stars`}
                  >
                    <Star size={16} fill={star <= reviewRating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="review-comment">Comment</label>
              <textarea
                id="review-comment"
                rows={3}
                required
                className="textarea"
                placeholder="Share your thoughts on quality, fit, and delivery..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : user ? 'Post Review' : 'Sign In to Review'}
            </button>
          </form>
        </div>

        <div className="card card-pad grid gap-4">
          <h2 className="font-serif text-2xl font-medium">Customer Reviews ({product.reviews?.length || 0})</h2>
          {!product.reviews || product.reviews.length === 0 ? (
            <p className="m-0 text-sm text-ink-muted">
              No written reviews yet. Be the first to review this product.
            </p>
          ) : (
            <div className="grid gap-4">
              {product.reviews.map((rev, idx) => (
                <article
                  key={rev._id || idx}
                  className="grid gap-1.5 border-b border-line pb-4 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-ink-strong">{rev.name}</strong>
                    <span className="text-xs text-ink-subtle">
                      {rev.createdAt ? formatDate(rev.createdAt) : 'Recent'}
                    </span>
                  </div>
                  <div className="inline-flex gap-0.5 text-bronze">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={13} fill={n <= rev.rating ? 'currentColor' : 'none'} />
                    ))}
                  </div>
                  <p className="m-0 text-sm text-ink-muted">{rev.comment}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
