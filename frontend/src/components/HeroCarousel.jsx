import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function HeroCarousel({ slides = [], totalProducts = 0 }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const activeIndexRef = useRef(0);
  const pendingTargetRef = useRef(null);
  const lastSettledRef = useRef(0);
  const count = slides.length;

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const scrollToSlide = useCallback(
    (index, instant = false) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const wrapped = ((index % count) + count) % count;
      pendingTargetRef.current = wrapped;
      activeIndexRef.current = wrapped;
      setActiveIndex(wrapped);

      const prefersSmooth =
        !instant && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
      track.scrollTo({
        left: wrapped * track.clientWidth,
        behavior: prefersSmooth ? 'smooth' : 'instant',
      });
    },
    [count]
  );

  // Sync active slide from native touch/trackpad scrolling and settle announcements
  useEffect(() => {
    const track = trackRef.current;
    if (!track || count === 0) return undefined;

    const getNearestIndex = () => {
      const width = track.clientWidth || 1;
      return Math.min(count - 1, Math.max(0, Math.round(track.scrollLeft / width)));
    };

    let rafId = null;
    let settleTimer = null;

    const handleSettled = () => {
      const settled = getNearestIndex();
      pendingTargetRef.current = null;
      setActiveIndex(settled);
      if (settled !== lastSettledRef.current && slides[settled]) {
        lastSettledRef.current = settled;
        setAnnouncement(`Slide ${settled + 1} of ${count}: ${slides[settled].title}`);
      }
    };

    const onScroll = () => {
      if (pendingTargetRef.current === null && rafId === null) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          setActiveIndex(getNearestIndex());
        });
      }
      if (!('onscrollend' in window)) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(handleSettled, 160);
      }
    };

    const onResize = () => {
      const idx = pendingTargetRef.current ?? lastSettledRef.current;
      track.scrollTo({ left: idx * track.clientWidth, behavior: 'instant' });
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    if ('onscrollend' in window) track.addEventListener('scrollend', handleSettled);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      track.removeEventListener('scroll', onScroll);
      if ('onscrollend' in window) track.removeEventListener('scrollend', handleSettled);
      window.removeEventListener('resize', onResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
      clearTimeout(settleTimer);
    };
  }, [count, slides]);

  // Smooth auto-advance (respects reduced motion, hover, focus, and pause toggle)
  useEffect(() => {
    if (count < 2 || paused || hovered || focused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const id = setInterval(() => {
      scrollToSlide(activeIndexRef.current + 1);
    }, 5500);

    return () => clearInterval(id);
  }, [count, paused, hovered, focused, scrollToSlide]);

  const step = (delta) => {
    const base = pendingTargetRef.current !== null ? pendingTargetRef.current : activeIndex;
    scrollToSlide(base + delta);
  };

  if (count === 0) {
    return (
      <div className="orebi-hero-wrap">
        <div className="container py-16">
          <div className="skeleton h-[400px] rounded-sm" />
        </div>
      </div>
    );
  }

  return (
    <section
      className="orebi-hero-wrap hero-slider-shell"
      aria-roledescription="carousel"
      aria-label="Featured seasonal collections"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <div className="container hero-slider-stage">
        {/* Stationary Left Orebi 01 / 02 / 03 Index Rail */}
        <nav className="hero-vertical-markers" aria-label="Choose a hero slide">
          {slides.map((s, idx) => (
            <button
              key={`${s.title}-${idx}`}
              type="button"
              className="hero-index-btn"
              aria-label={`Go to slide ${idx + 1}: ${s.title}`}
              aria-current={activeIndex === idx ? 'true' : undefined}
              onClick={() => scrollToSlide(idx)}
            >
              {String(idx + 1).padStart(2, '0')}
            </button>
          ))}
        </nav>

        {/* Native Scroll-Snap Slide Viewport */}
        <div className="hero-viewport">
          <div
            ref={trackRef}
            className="hero-track"
            tabIndex={0}
            role="group"
            aria-label="Hero slides"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                step(1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                step(-1);
              }
            }}
          >
            {slides.map((slide, idx) => (
              <div
                key={`${slide.title}-${idx}`}
                className="hero-slide"
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${count}`}
              >
                <div className="hero-copy">
                  <span className="editorial-kicker">{slide.tag}</span>
                  {idx === 0 ? <h1>{slide.title}</h1> : <h2>{slide.title}</h2>}
                  <p>{slide.subtitle}</p>
                  <div className="flex flex-wrap gap-3">
                    <Link to={slide.ctaLink || '/products'} className="btn btn-primary">
                      <span>{slide.ctaLabel || 'Shop Now'}</span>
                      <ArrowRight size={16} />
                    </Link>
                    <Link to="/products" className="btn btn-secondary">
                      {totalProducts > 0 ? `Explore All ${totalProducts} Items` : 'Explore Collection'}
                    </Link>
                  </div>
                </div>

                <div className="hero-photo-frame">
                  <div className="hero-photo-inner">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                      decoding="async"
                    />
                    <span className="hero-photo-chip">
                      <span className="hero-photo-chip-dot" aria-hidden="true" />
                      <span>
                        {String(idx + 1).padStart(2, '0')} · {slide.tag || 'Curated Edit'}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Crisp Bottom Control Bar */}
          {count > 1 && (
            <div className="hero-control-dock">
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  className="carousel-arrow"
                  onClick={() => step(-1)}
                  aria-label="Previous slide"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  className="carousel-arrow"
                  onClick={() => step(1)}
                  aria-label="Next slide"
                >
                  <ChevronRight size={17} />
                </button>
                <button
                  type="button"
                  className="carousel-arrow"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume auto-play' : 'Pause auto-play'}
                  title={paused ? 'Resume auto-play' : 'Pause auto-play'}
                >
                  {paused ? <Play size={14} /> : <Pause size={14} />}
                </button>
              </div>

              <div className="hero-progress-dots" aria-hidden="true">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    tabIndex={-1}
                    className={`hero-pill-dot${activeIndex === idx ? ' active' : ''}`}
                    onClick={() => scrollToSlide(idx)}
                  />
                ))}
              </div>

              <span className="mono text-xs font-medium text-ink-muted">
                {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
            </div>
          )}
        </div>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
