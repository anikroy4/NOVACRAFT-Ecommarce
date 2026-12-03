import {
  ChevronRight,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api.js';
import { logoutUser, selectIsAdmin, selectUser } from '../store/slices/authSlice.js';
import { selectCartSummary } from '../store/slices/cartSlice.js';
import { selectProductsState } from '../store/slices/productsSlice.js';
import { selectStorefront } from '../store/slices/storefrontSlice.js';
import { openCartDrawer } from '../store/slices/uiSlice.js';
import { selectWishlistCount } from '../store/slices/wishlistSlice.js';
import { formatCurrency } from '../utils/format.js';
import { subscribeColorSchemeSync, toggleColorScheme } from '../utils/theme.js';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector(selectUser);
  const isAdmin = useSelector(selectIsAdmin);
  const { itemCount } = useSelector(selectCartSummary);
  const wishlistCount = useSelector(selectWishlistCount);
  const storefront = useSelector(selectStorefront);
  const { categories } = useSelector(selectProductsState);

  const [catOpen, setCatOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const catMenuRef = useRef(null);
  const searchWrapRef = useRef(null);

  useEffect(() => subscribeColorSchemeSync(), []);

  // Close dropdowns on outside click
  useEffect(() => {
    const onOutside = (e) => {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target)) {
        setCatOpen(false);
      }
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, []);

  // Live debounced search directly against MongoDB /api/products
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return undefined;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await apiRequest(`/products?search=${encodeURIComponent(trimmed)}&limit=6`);
        setSearchResults(res.products || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchFocused(false);
    navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/');
  };

  const dynamicCategories =
    categories.length > 0
      ? categories
      : ['Electronics', 'Fashion', 'Home & Kitchen', 'Wearables', 'Beauty & Care', 'Sports & Fitness', 'Accessories'];

  return (
    <>
      {/* Editorial Top Announcement Strip */}
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <span>Complimentary Express Shipping Over $99</span>
          <span className="announcement-sep" aria-hidden="true">·</span>
          <span>
            Save 20% With Code <span className="announcement-code">WELCOME20</span>
          </span>
          <span className="announcement-sep" aria-hidden="true">·</span>
          <span>2-Year Curated Warranty</span>
        </div>
      </div>

      {/* Tier 1: Minimal Crisp Top Navigation Bar */}
      <header className="orebi-header-top">
        <div className="container orebi-nav-inner">
          <Link to="/" className="orebi-logo">
            <span>{storefront?.storeName || 'NOVACART'}</span>
            <span className="orebi-logo-dot" aria-hidden="true" />
          </Link>

          <nav className="orebi-nav-links" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) => `orebi-nav-link${isActive ? ' active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/products" className={({ isActive }) => `orebi-nav-link${isActive ? ' active' : ''}`}>
              Shop
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `orebi-nav-link${isActive ? ' active' : ''}`}>
              About
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `orebi-nav-link${isActive ? ' active' : ''}`}>
              Contact
            </NavLink>
            <NavLink to="/journal" className={({ isActive }) => `orebi-nav-link${isActive ? ' active' : ''}`}>
              Journal
            </NavLink>
            {isAdmin && (
              <NavLink to="/dashboard" className={({ isActive }) => `orebi-nav-link${isActive ? ' active' : ''}`}>
                Dashboard
              </NavLink>
            )}
          </nav>

          <div className="orebi-tools">
            <button
              type="button"
              className="icon-btn mobile-nav-toggle"
              aria-expanded={mobileNavOpen}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileNavOpen((v) => !v)}
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => toggleColorScheme()}
              title="Toggle color theme"
            >
              <span className="theme-icon-sun">
                <Sun size={16} aria-hidden="true" />
                <span className="visually-hidden">Switch to light theme</span>
              </span>
              <span className="theme-icon-moon">
                <Moon size={16} aria-hidden="true" />
                <span className="visually-hidden">Switch to dark theme</span>
              </span>
            </button>

            {user ? (
              <>
                {isAdmin && (
                  <Link to="/dashboard" className="icon-btn" title="Admin Dashboard" aria-label="Admin Dashboard">
                    <LayoutDashboard size={16} />
                  </Link>
                )}
                <Link to="/profile" className="icon-btn" title={`Account (${user.name})`} aria-label="Your account">
                  <User size={16} />
                </Link>
                <button type="button" onClick={handleLogout} className="icon-btn" title="Sign out" aria-label="Sign out">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-secondary btn-sm">
                Sign In
              </Link>
            )}
          </div>
        </div>

        {mobileNavOpen && (
          <nav className="mobile-nav-drawer container" aria-label="Mobile navigation">
            <NavLink to="/" end onClick={() => setMobileNavOpen(false)}>Home</NavLink>
            <NavLink to="/products" onClick={() => setMobileNavOpen(false)}>Shop</NavLink>
            <NavLink to="/about" onClick={() => setMobileNavOpen(false)}>About</NavLink>
            <NavLink to="/contact" onClick={() => setMobileNavOpen(false)}>Contact</NavLink>
            <NavLink to="/journal" onClick={() => setMobileNavOpen(false)}>Journal</NavLink>
            {isAdmin && (
              <NavLink to="/dashboard" onClick={() => setMobileNavOpen(false)}>Dashboard</NavLink>
            )}
          </nav>
        )}
      </header>

      {/* Tier 2: Orebi #F5F5F3 Sub-Header (Shop by Category + Live Search + Wishlist & Cart) */}
      <div className="orebi-header-bottom">
        <div className="container orebi-bottom-inner">
          <div ref={catMenuRef} className="cat-dropdown-wrap">
            <button
              type="button"
              className="cat-trigger-btn"
              aria-expanded={catOpen}
              onClick={() => setCatOpen((v) => !v)}
            >
              <Menu size={18} />
              <span>Shop by Category</span>
            </button>

            {catOpen && (
              <div className="cat-dropdown-menu" role="menu">
                <Link
                  to="/products"
                  className="cat-dropdown-item"
                  onClick={() => setCatOpen(false)}
                >
                  <span>All Products</span>
                  <ChevronRight size={14} />
                </Link>
                {dynamicCategories.map((cat) => (
                  <Link
                    key={cat}
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    className="cat-dropdown-item"
                    onClick={() => setCatOpen(false)}
                  >
                    <span>{cat}</span>
                    <ChevronRight size={14} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div ref={searchWrapRef} className="live-search-wrap">
            <form className="live-search-box" onSubmit={handleSearchSubmit} role="search">
              <input
                type="search"
                enterKeyHint="search"
                className="live-search-input"
                placeholder="Search your products here..."
                aria-label="Search products"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="icon-btn size-7"
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                  }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
              <button
                type="submit"
                className="icon-btn size-8"
                aria-label="Submit search"
              >
                <Search size={17} />
              </button>
            </form>

            {searchFocused && searchQuery.trim() && (
              <div className="live-search-results" role="region" aria-label="Live search results">
                {searching ? (
                  <div className="p-4 text-sm text-ink-subtle">
                    Searching catalog...
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="p-4 text-sm text-ink-subtle">
                    No products found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <>
                    {searchResults.map((item) => (
                      <Link
                        key={item._id}
                        to={`/products/${item._id}`}
                        className="live-search-item"
                        onClick={() => {
                          setSearchFocused(false);
                          setSearchQuery('');
                        }}
                      >
                        <img src={item.image} alt={item.name} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-ink-strong">
                            {item.name}
                          </div>
                          <div className="text-xs text-ink-subtle">
                            {item.category} · {item.brand}
                          </div>
                        </div>
                        <strong className="mono text-sm text-ink-strong">
                          {formatCurrency(item.price)}
                        </strong>
                      </Link>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="orebi-tools">
            <Link
              to="/profile#wishlist"
              className="icon-btn"
              title="Wishlist"
              aria-label={`Wishlist (${wishlistCount} saved)`}
            >
              <Heart size={18} />
              {wishlistCount > 0 && <span className="count-pill">{wishlistCount}</span>}
            </Link>

            <button
              type="button"
              className="icon-btn"
              onClick={() => dispatch(openCartDrawer())}
              title="Shopping Cart"
              aria-label={`Open shopping cart (${itemCount} items)`}
            >
              <ShoppingBag size={18} />
              <span className="count-pill">{itemCount}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
