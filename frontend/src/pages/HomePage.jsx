import { ArrowRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import HeroCarousel from '../components/HeroCarousel.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ProductSlider from '../components/ProductSlider.jsx';
import {
  fetchArchiveProducts,
  fetchHomepageCatalog,
  selectProductsState,
} from '../store/slices/productsSlice.js';
import { fetchStorefront, selectStorefront } from '../store/slices/storefrontSlice.js';

const PERK_ICONS = {
  shield: ShieldCheck,
  truck: Truck,
  rotate: RotateCcw,
};

function SkeletonCard() {
  return (
    <div className="orebi-card">
      <div className="skeleton aspect-[4/4.55]" />
      <div className="grid gap-2 p-4">
        <div className="skeleton h-4 w-3/4 rounded-xs" />
        <div className="skeleton h-3.5 w-2/5 rounded-xs" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const dispatch = useDispatch();
  const storefront = useSelector(selectStorefront);
  const {
    newArrivals,
    bestSellers,
    specialOffers,
    allProducts,
    allProductsPagination,
    totalCatalogCount,
    categories,
    homeLoading,
    archiveLoading,
  } = useSelector(selectProductsState);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [appending, setAppending] = useState(false);

  useEffect(() => {
    dispatch(fetchHomepageCatalog());
  }, [dispatch]);

  useEffect(() => {
    if (!storefront) {
      dispatch(fetchStorefront());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const slides = storefront?.heroSlides || [];
  const perks = storefront?.perks || [];
  const saleCards = storefront?.saleCards || [];
  const poty = storefront?.productOfTheYear || null;

  const totalArchiveCount = allProductsPagination?.total || allProducts.length;
  const remainingCount = Math.max(0, totalArchiveCount - allProducts.length);
  const hasMoreArchive =
    allProductsPagination && allProductsPagination.page < allProductsPagination.pages;

  const handleCategoryChange = (cat) => {
    if (cat === selectedCategory) return;
    setSelectedCategory(cat);
    setAppending(false);
    dispatch(fetchArchiveProducts({ category: cat, page: 1, limit: 24, append: false }));
  };

  const handleLoadMore = async () => {
    if (archiveLoading || !hasMoreArchive) return;
    setAppending(true);
    await dispatch(
      fetchArchiveProducts({
        category: selectedCategory,
        page: (allProductsPagination?.page || 1) + 1,
        limit: 24,
        append: true,
      })
    );
    setAppending(false);
  };

  return (
    <>
      {/* 1. Dynamic Minimal Hero Banner Slider */}
      <HeroCarousel slides={slides} totalProducts={totalCatalogCount} />

      {/* 2. Dynamic 3-Column Warranty / Shipping / Return Strip */}
      {perks.length > 0 && (
        <div className="perks-strip">
          <div className="container perks-grid">
            {perks.map((perk, idx) => {
              const Icon = PERK_ICONS[perk.icon] || ShieldCheck;
              return (
                <div key={`${perk.title}-${idx}`} className="perk-item">
                  <span className="perk-icon-ring" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.6} />
                  </span>
                  <div>
                    <strong>{perk.title}</strong>
                    <span>{perk.subtitle}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Dynamic Orebi 1+2 Sale Bento Grid */}
      {saleCards.length >= 3 && (
        <section className="section">
          <div className="container">
            <div className="sale-bento-grid">
              <article className="sale-tile sale-tile-tall reveal-on-scroll">
                <img src={saleCards[0].image} alt={saleCards[0].title} loading="lazy" />
                <div className="sale-tile-scrim" />
                <div className="sale-tile-content">
                  <span className="mono text-xs uppercase tracking-[0.14em] text-[#e4c99b]">
                    {saleCards[0].discountText}
                  </span>
                  <h3>{saleCards[0].title}</h3>
                  <p>{saleCards[0].description}</p>
                  <div className="mt-2">
                    <Link to={saleCards[0].ctaLink || '/products'} className="btn btn-light btn-sm">
                      <span>{saleCards[0].ctaLabel || 'Shop Now'}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>

              <div className="sale-bento-right">
                {saleCards.slice(1, 3).map((card, idx) => (
                  <article key={`${card.title}-${idx}`} className="sale-tile reveal-on-scroll">
                    <img src={card.image} alt={card.title} loading="lazy" />
                    <div className="sale-tile-scrim" />
                    <div className="sale-tile-content">
                      <span className="mono text-xs uppercase tracking-[0.14em] text-[#e4c99b]">
                        {card.discountText}
                      </span>
                      <h3>{card.title}</h3>
                      <p>{card.description}</p>
                      <div className="mt-1.5">
                        <Link to={card.ctaLink || '/products'} className="btn btn-light btn-sm">
                          <span>{card.ctaLabel || 'Shop Now'}</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Dynamic New Arrivals Horizontal Product Slider */}
      <ProductSlider
        kicker="Collection 01 · Fresh Season"
        titlePrefix="New"
        titleItalic="Arrivals"
        subtitle="Latest objects added to our curated store catalog — slide to explore."
        viewAllTo="/products?newArrivals=true"
        viewAllLabel="View All Arrivals"
        products={newArrivals}
        loading={homeLoading}
      />

      {/* 5. Dynamic Our Bestsellers Horizontal Product Slider */}
      <ProductSlider
        kicker="Collection 02 · Most Loved"
        titlePrefix="Our"
        titleItalic="Bestsellers"
        subtitle="Top-rated essentials ranked automatically by customer orders & reviews."
        viewAllTo="/products?sort=bestselling"
        viewAllLabel="Explore Bestsellers"
        products={bestSellers}
        loading={homeLoading}
      />

      {/* 6. Dynamic Product of the Year Banner */}
      {poty?.title && (
        <section className="section pt-2">
          <div className="container">
            <div className="poty-banner reveal-on-scroll">
              <div className="poty-media">
                <img src={poty.image} alt={poty.title} loading="lazy" />
              </div>
              <div className="poty-body">
                <span className="editorial-kicker mb-0">
                  {poty.eyebrow || 'Product of the Year'}
                </span>
                <h2>
                  {poty.title}
                </h2>
                <p>{poty.description}</p>
                <div className="mt-2">
                  <Link to={poty.ctaLink || '/products'} className="btn btn-primary">
                    <span>{poty.ctaLabel || 'Shop Now'}</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 7. Dynamic Special Offers Horizontal Product Slider */}
      <ProductSlider
        kicker="Collection 03 · Limited Savings"
        titlePrefix="Special"
        titleItalic="Offers"
        subtitle="Curated price drops across audio, wearables, fashion, and home essentials."
        viewAllTo="/products?flashDeals=true"
        viewAllLabel="Shop All Offers"
        products={specialOffers}
        loading={homeLoading}
      />

      {/* Subtle Atelier Editorial Statement Band */}
      <section className="atelier-manifesto reveal-on-scroll" aria-label="Brand philosophy">
        <div className="container">
          <span className="editorial-kicker mb-0">
            {storefront?.storeName || 'NOVACART'} Philosophy
          </span>
          <blockquote>
            &ldquo;{storefront?.tagline || 'Minimal objects & everyday essentials crafted to endure.'}&rdquo;
          </blockquote>
        </div>
      </section>

      {/* 8. Interactive Full Collection Browser with Live Category Tabs & Load More */}
      <section className="section pb-20 pt-14">
        <div className="container">
          <div className="section-header mb-5">
            <div>
              <span className="editorial-kicker">
                Complete Archive · {totalCatalogCount || allProducts.length} Items
              </span>
              <h2>
                Explore the <span className="serif-italic">Collection</span>
              </h2>
              <p>Filter live across every department or browse all {totalCatalogCount || '160+'} pieces in the Shop.</p>
            </div>
            <Link to="/products" className="btn btn-secondary btn-sm">
              <span>Open Full Shop</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="category-tabs-bar" role="tablist" aria-label="Filter collection by category">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              className={`category-tab-btn${selectedCategory === 'All' ? ' active' : ''}`}
              onClick={() => handleCategoryChange('All')}
            >
              All ({totalCatalogCount || allProducts.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`category-tab-btn${selectedCategory === cat ? ' active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="orebi-product-grid">
            {homeLoading || (archiveLoading && !appending)
              ? [0, 1, 2, 3, 4, 5, 6, 7].map((n) => <SkeletonCard key={n} />)
              : allProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
          </div>

          <div className="mt-10 flex flex-col items-center gap-3.5">
            <span className="mono text-xs text-ink-subtle">
              Showing {allProducts.length} of {totalArchiveCount} items
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </span>
            {hasMoreArchive && (
              <button
                type="button"
                className="btn btn-secondary"
                disabled={archiveLoading}
                onClick={handleLoadMore}
              >
                <span>
                  {appending
                    ? 'Loading More Products...'
                    : `Load More Products (${remainingCount} remaining)`}
                </span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
