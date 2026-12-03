import { ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchStorefront, selectStorefront } from '../store/slices/storefrontSlice.js';

export default function AboutPage() {
  const dispatch = useDispatch();
  const storefront = useSelector(selectStorefront);
  const about = storefront?.about;

  useEffect(() => {
    if (!storefront) {
      dispatch(fetchStorefront());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  return (
    <div className="container section pt-9">
      <div className="mb-10">
        <span className="editorial-kicker">Our Heritage</span>
        <h1 className="font-serif text-[clamp(2.2rem,1.5rem+2vw,3.1rem)] font-medium leading-[1.08]">
          About the <span className="serif-italic">Atelier</span>
        </h1>
        <p className="mt-2 text-sm text-ink-subtle">
          Home / About
        </p>
      </div>

      <div className="pdp-grid items-center">
        <div className="grid gap-5">
          <h2 className="font-serif text-[clamp(1.75rem,1.25rem+1.6vw,2.6rem)] font-medium leading-[1.15]">
            {about?.headline || 'Minimalist commerce built around enduring everyday objects.'}
          </h2>
          <p className="m-0 leading-relaxed text-ink-muted">
            {about?.story || 'Loading brand story...'}
          </p>
          <p className="m-0 leading-relaxed text-ink-muted">
            {about?.mission || ''}
          </p>
          <div>
            <Link to="/products" className="btn btn-primary">
              <span>Continue Shopping</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="card overflow-hidden bg-surface p-3 shadow-atelier-sm">
          {about?.image ? (
            <img
              src={about.image}
              alt="Our studio"
              className="aspect-[4/3] w-full rounded-xs object-cover"
            />
          ) : (
            <div className="skeleton aspect-[4/3]" />
          )}
        </div>
      </div>

      {about?.stats?.length > 0 && (
        <div className="kpi-grid mt-12 border-t border-line pt-10">
          {about.stats.map((stat, idx) => (
            <div key={idx} className="card kpi-card">
              <div className="kpi-value">{stat.value}</div>
              <div className="kpi-label">{stat.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
