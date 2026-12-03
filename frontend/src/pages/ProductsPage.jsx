import { ChevronLeft, ChevronRight, LayoutGrid, List, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard.jsx';
import { fetchProducts, selectProductsState } from '../store/slices/productsSlice.js';

const COLOR_HEX = {
  Black: '#18181b',
  White: '#f8fafc',
  Silver: '#cbd5e1',
  Navy: '#1e3a8a',
  Sand: '#d6c7b2',
  Graphite: '#52525b',
};

const PRICE_RANGES = [
  { label: '$0.00 - $50.00', min: '0', max: '50' },
  { label: '$50.00 - $150.00', min: '50', max: '150' },
  { label: '$150.00 - $350.00', min: '150', max: '350' },
  { label: '$350.00 & Above', min: '350', max: '' },
];

function getPaginationRange(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis-left');
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < totalPages - 1) pages.push('ellipsis-right');
  pages.push(totalPages);
  return pages;
}

export default function ProductsPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items: products, categories, brands, colors, pagination, loading, error } = useSelector(selectProductsState);

  const [viewMode, setViewMode] = useState('grid');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const brand = searchParams.get('brand') || 'all';
  const color = searchParams.get('color') || 'all';
  const sort = searchParams.get('sort') || 'featured';
  const page = Number(searchParams.get('page') || 1);
  const limit = Number(searchParams.get('limit') || 16);
  const flashDeals = searchParams.get('flashDeals') === 'true';
  const newArrivals = searchParams.get('newArrivals') === 'true';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    dispatch(
      fetchProducts({
        search,
        category,
        brand,
        color,
        sort,
        page,
        limit,
        flashDeals,
        newArrivals,
        minPrice,
        maxPrice,
      })
    );
  }, [dispatch, search, category, brand, color, sort, page, limit, flashDeals, newArrivals, minPrice, maxPrice]);

  const updateFilter = (updates) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (v === '' || v === null || v === false || v === 'all') next.delete(k);
      else next.set(k, String(v));
    }
    if (!('page' in updates)) next.set('page', '1');
    setSearchParams(next);
    if ('page' in updates) {
      const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
      window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
    }
  };

  const startItem = pagination.total === 0 ? 0 : (pagination.page - 1) * limit + 1;
  const endItem =
    pagination.total === 0
      ? 0
      : Math.min((pagination.page - 1) * limit + products.length, pagination.total);
  const pageButtons = getPaginationRange(pagination.page, pagination.pages);

  const hasFilters = Boolean(
    search ||
      category !== 'all' ||
      brand !== 'all' ||
      color !== 'all' ||
      flashDeals ||
      newArrivals ||
      minPrice ||
      maxPrice
  );

  return (
    <div className="container section pt-9">
      <div className="mb-9">
        <span className="editorial-kicker">
          {category !== 'all' ? category : 'Complete Curated Catalog'}
        </span>
        <h1 className="font-serif text-[clamp(2.2rem,1.5rem+2vw,3.1rem)] font-medium leading-[1.08]">
          {category !== 'all' ? category : <>Shop the <span className="serif-italic">Archive</span></>}
        </h1>
        <p className="mt-2 text-sm text-ink-subtle">
          Home / Shop {category !== 'all' ? `/ ${category}` : ''}
        </p>
      </div>

      <div className="catalog-layout">
        {/* Orebi Minimal Left Sidebar: Category, Color, Brand, Price */}
        <aside className="shop-sidebar" aria-label="Shop filters">
          {hasFilters && (
            <button type="button" className="btn btn-secondary btn-sm btn-full" onClick={() => setSearchParams({})}>
              <RotateCcw size={14} /> Reset All Filters
            </button>
          )}

          <div className="shop-filter-block">
            <h2 className="shop-filter-heading">Shop by Category</h2>
            <button
              type="button"
              className={`shop-filter-item${category === 'all' ? ' active' : ''}`}
              onClick={() => updateFilter({ category: 'all' })}
            >
              <span>All Categories</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`shop-filter-item${category === cat ? ' active' : ''}`}
                onClick={() => updateFilter({ category: cat })}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>

          {colors.length > 0 && (
            <div className="shop-filter-block">
              <h2 className="shop-filter-heading">Shop by Color</h2>
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`shop-filter-item${color === c ? ' active' : ''}`}
                  onClick={() => updateFilter({ color: color === c ? 'all' : c })}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <span className="color-swatch" style={{ background: COLOR_HEX[c] || '#71717a' }} />
                    <span>{c}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {brands.length > 0 && (
            <div className="shop-filter-block">
              <h2 className="shop-filter-heading">Shop by Brand</h2>
              {brands.map((b) => (
                <button
                  key={b}
                  type="button"
                  className={`shop-filter-item${brand === b ? ' active' : ''}`}
                  onClick={() => updateFilter({ brand: brand === b ? 'all' : b })}
                >
                  <span>{b}</span>
                </button>
              ))}
            </div>
          )}

          <div className="shop-filter-block">
            <h2 className="shop-filter-heading">Shop by Price</h2>
            {PRICE_RANGES.map((range) => {
              const active = minPrice === range.min && maxPrice === range.max;
              return (
                <button
                  key={range.label}
                  type="button"
                  className={`shop-filter-item mono${active ? ' active' : ''}`}
                  onClick={() =>
                    updateFilter(active ? { minPrice: '', maxPrice: '' } : { minPrice: range.min, maxPrice: range.max })
                  }
                >
                  <span>{range.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Product Catalog Area */}
        <div>
          <div className="shop-toolbar">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className={`icon-btn border-line-strong ${
                  viewMode === 'grid' ? 'bg-prime text-prime-ink hover:bg-prime-hover hover:text-prime-ink' : 'text-ink-muted'
                }`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={`icon-btn border-line-strong ${
                  viewMode === 'list' ? 'bg-prime text-prime-ink hover:bg-prime-hover hover:text-prime-ink' : 'text-ink-muted'
                }`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
              >
                <List size={16} />
              </button>
              <span className="ml-2 text-sm text-ink-subtle">
                Products from <strong className="mono text-ink-strong">{startItem}</strong> to{' '}
                <strong className="mono text-ink-strong">{endItem}</strong> of{' '}
                <strong className="mono text-ink-strong">{pagination.total}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <div className="flex items-center gap-2">
                <label htmlFor="shop-sort" className="text-sm text-ink-muted">
                  Sort by:
                </label>
                <select
                  id="shop-sort"
                  className="select w-auto px-3 py-1.5 text-sm"
                  value={sort}
                  onChange={(e) => updateFilter({ sort: e.target.value })}
                >
                  <option value="featured">Featured</option>
                  <option value="bestselling">Best Sellers</option>
                  <option value="newest">New Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="shop-show" className="text-sm text-ink-muted">
                  Show:
                </label>
                <select
                  id="shop-show"
                  className="select w-auto px-2.5 py-1.5 text-sm"
                  value={limit}
                  onChange={(e) => updateFilter({ limit: e.target.value })}
                >
                  <option value="12">12</option>
                  <option value="16">16</option>
                  <option value="24">24</option>
                  <option value="36">36</option>
                  <option value="48">48</option>
                </select>
              </div>
            </div>
          </div>

          {error && <div className="alert alert-error mb-4">{error}</div>}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="orebi-card">
                  <div className="skeleton aspect-[4/4.55]" />
                  <div className="grid gap-2 p-4">
                    <div className="skeleton h-4 w-3/4 rounded-xs" />
                    <div className="skeleton h-3.5 w-2/5 rounded-xs" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="card card-pad text-center">
              <h2 className="mb-1.5 font-serif text-2xl font-medium">No matching products</h2>
              <p className="mb-4 text-sm text-ink-muted">
                Try clearing a filter or adjusting your search query.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setSearchParams({})}>
                View All Products
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'list'
                    ? 'orebi-product-list'
                    : 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'
                }
              >
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} viewMode={viewMode} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <nav className="pagination-bar" aria-label="Catalog pagination">
                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      disabled={pagination.page <= 1}
                      onClick={() => updateFilter({ page: pagination.page - 1 })}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={14} />
                      <span>Prev</span>
                    </button>

                    {pageButtons.map((item) =>
                      typeof item === 'string' ? (
                        <span key={item} className="pagination-ellipsis" aria-hidden="true">
                          &hellip;
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          className={`btn btn-sm ${item === pagination.page ? 'btn-primary' : 'btn-secondary'}`}
                          aria-current={item === pagination.page ? 'page' : undefined}
                          onClick={() => updateFilter({ page: item })}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      disabled={pagination.page >= pagination.pages}
                      onClick={() => updateFilter({ page: pagination.page + 1 })}
                      aria-label="Next page"
                    >
                      <span>Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                  <span className="mono text-xs text-ink-subtle">
                    Page {pagination.page} of {pagination.pages} ({pagination.total} items)
                  </span>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
