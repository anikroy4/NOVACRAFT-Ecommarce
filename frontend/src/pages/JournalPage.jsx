import { ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchStorefront, selectStorefront } from '../store/slices/storefrontSlice.js';

export default function JournalPage() {
  const dispatch = useDispatch();
  const storefront = useSelector(selectStorefront);
  const posts = storefront?.journalPosts || [];

  useEffect(() => {
    if (!storefront) {
      dispatch(fetchStorefront());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  return (
    <div className="container section pt-9">
      <div className="mb-10">
        <span className="editorial-kicker">Editorial Dispatches</span>
        <h1 className="font-serif text-[clamp(2.2rem,1.5rem+2vw,3.1rem)] font-medium leading-[1.08]">
          The <span className="serif-italic">Journal</span>
        </h1>
        <p className="mt-2 text-sm text-ink-subtle">
          Home / Journal · Design stories, buying guides, and everyday rituals
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="journal-grid">
          {[0, 1, 2].map((n) => (
            <div key={n} className="card overflow-hidden">
              <div className="skeleton aspect-[16/10]" />
              <div className="grid gap-2.5 p-5">
                <div className="skeleton h-3.5 w-2/5 rounded-xs" />
                <div className="skeleton h-5 w-11/12 rounded-xs" />
                <div className="skeleton h-12 w-full rounded-xs" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="journal-grid">
          {posts.map((post, idx) => (
            <article
              key={`${post.title}-${idx}`}
              className="card reveal-on-scroll group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-atelier-md"
            >
              <div className="aspect-[16/10] overflow-hidden bg-canvas-soft">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col gap-2.5 p-6">
                <div className="mono text-[11px] uppercase tracking-[0.12em] text-bronze">
                  {post.category} · {post.date} · {post.readTime}
                </div>
                <h2 className="font-serif text-2xl font-medium leading-snug">{post.title}</h2>
                <p className="m-0 text-sm leading-relaxed text-ink-muted">
                  {post.excerpt}
                </p>
                <div className="mt-auto pt-3">
                  <Link
                    to={`/products?category=${encodeURIComponent(post.category === 'Workspace' ? 'Electronics' : post.category === 'Lifestyle' ? 'Accessories' : post.category)}`}
                    className="btn btn-secondary btn-sm"
                  >
                    <span>Shop Featured Gear</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
