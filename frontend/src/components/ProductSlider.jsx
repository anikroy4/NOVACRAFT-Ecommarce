import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard.jsx';

function SkeletonSlideCard() {
  return (
    <div className="product-slider-item">
      <div className="orebi-card">
        <div className="skeleton aspect-[4/4.55]" />
        <div className="grid gap-2 p-4">
          <div className="skeleton h-4 w-3/4 rounded-xs" />
          <div className="skeleton h-3.5 w-2/5 rounded-xs" />
        </div>
      </div>
    </div>
  );
}

export default function ProductSlider({
  kicker,
  titlePrefix,
  titleItalic,
  subtitle,
  viewAllTo,
  viewAllLabel = 'View All',
  products = [],
  loading = false,
}) {
  const trackRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [scrollPct, setScrollPct] = useState(0);

  const syncScrollState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const nextCanPrev = track.scrollLeft > 8;
    const nextCanNext = maxScroll > 8 && track.scrollLeft < maxScroll - 8;

    // Redirect focus if the currently focused arrow becomes disabled (WCAG / Modern Web Guidance)
    if (!nextCanPrev && document.activeElement === prevBtnRef.current && nextCanNext) {
      nextBtnRef.current?.focus();
    } else if (!nextCanNext && document.activeElement === nextBtnRef.current && nextCanPrev) {
      prevBtnRef.current?.focus();
    }

    setCanPrev(nextCanPrev);
    setCanNext(nextCanNext);
    setScrollPct(maxScroll > 0 ? Math.min(100, Math.round((track.scrollLeft / maxScroll) * 100)) : 100);
  }, []);

  useEffect(() => {
    const initRaf = requestAnimationFrame(syncScrollState);
    const track = trackRef.current;
    if (!track) return () => cancelAnimationFrame(initRaf);

    let rafId = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        syncScrollState();
      });
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', syncScrollState, { passive: true });
    return () => {
      cancelAnimationFrame(initRaf);
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', syncScrollState);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [syncScrollState, products.length, loading]);

  const slideBy = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const stepPx = Math.max(280, Math.round(track.clientWidth * 0.78));
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    track.scrollBy({ left: direction * stepPx, behavior: smooth ? 'smooth' : 'instant' });
  };

  return (
    <section className="section pt-3">
      <div className="container">
        <div className="section-header mb-6">
          <div>
            {kicker && <span className="editorial-kicker">{kicker}</span>}
            <h2>
              {titlePrefix}{' '}
              {titleItalic && <span className="serif-italic">{titleItalic}</span>}
            </h2>
            {subtitle && <p>{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex gap-1.5">
              <button
                ref={prevBtnRef}
                type="button"
                className="carousel-arrow"
                disabled={!canPrev}
                onClick={() => slideBy(-1)}
                aria-label={`Scroll ${titlePrefix} ${titleItalic || ''} left`}
              >
                <ChevronLeft size={17} />
              </button>
              <button
                ref={nextBtnRef}
                type="button"
                className="carousel-arrow"
                disabled={!canNext}
                onClick={() => slideBy(1)}
                aria-label={`Scroll ${titlePrefix} ${titleItalic || ''} right`}
              >
                <ChevronRight size={17} />
              </button>
            </div>
            {viewAllTo && (
              <Link to={viewAllTo} className="btn btn-secondary btn-sm">
                <span>{viewAllLabel}</span>
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>

        <div
          className="product-slider-viewport"
          role="region"
          aria-roledescription="carousel"
          aria-label={`${titlePrefix} ${titleItalic || ''} showcase`}
        >
          <div
            ref={trackRef}
            className={`product-slider-track${canPrev ? ' more-start' : ''}${canNext ? ' more-end' : ''}`}
            tabIndex={0}
            aria-label={`${titlePrefix} ${titleItalic || ''} product slider`}
            onKeyDown={(e) => {
              if (e.target !== trackRef.current) return;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                slideBy(1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                slideBy(-1);
              }
            }}
          >
            {loading
              ? [0, 1, 2, 3, 4].map((n) => <SkeletonSlideCard key={n} />)
              : products.map((product) => (
                  <div key={product._id} className="product-slider-item">
                    <ProductCard product={product} />
                  </div>
                ))}
          </div>

          {!loading && products.length > 4 && (
            <div className="slider-progress-track" aria-hidden="true">
              <div
                className="slider-progress-thumb"
                style={{ width: `${Math.max(18, scrollPct)}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
