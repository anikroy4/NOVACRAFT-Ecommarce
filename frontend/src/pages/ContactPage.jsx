import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { apiRequest } from '../services/api.js';
import { notify } from '../store/slices/uiSlice.js';

export default function ContactPage() {
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentInfo, setSentInfo] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/storefront/contact', {
        method: 'POST',
        body: { name, email, message },
      });
      setSentInfo(res);
      setName('');
      setEmail('');
      setMessage('');
      dispatch(notify(res.message, { link: res.emailPreviewUrl, linkLabel: 'Open confirmation email' }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section pt-9">
      <div className="mb-10">
        <span className="editorial-kicker">Client Concierge</span>
        <h1 className="font-serif text-[clamp(2.2rem,1.5rem+2vw,3.1rem)] font-medium leading-[1.08]">
          Get in <span className="serif-italic">Touch</span>
        </h1>
        <p className="mt-2 text-sm text-ink-subtle">
          Home / Contact
        </p>
      </div>

      <div className="pdp-grid">
        <div className="card card-pad">
          <h2 className="mb-1.5 font-serif text-2xl font-medium">Send a Private Inquiry</h2>
          <p className="mb-6 mt-0 text-sm text-ink-muted">
            Have a question about an order, sizing, or shipping? Drop us a message and our concierge team will reply shortly.
          </p>

          {error && <div className="alert alert-error mb-4">{error}</div>}
          {sentInfo && (
            <div className="alert alert-success mb-4 flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>{sentInfo.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="field">
              <label htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                type="text"
                required
                autoComplete="name"
                className="input"
                placeholder="Enter your name here"
                aria-invalid="false"
                data-error="contact-name-error"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <div id="contact-name-error" className="error-msg">Please enter your name.</div>
            </div>

            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                type="email"
                required
                autoComplete="email"
                className="input"
                placeholder="Enter your email here"
                aria-invalid="false"
                data-error="contact-email-error"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div id="contact-email-error" className="error-msg">Please enter a valid email address.</div>
            </div>

            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                rows={4}
                required
                className="textarea"
                placeholder="Write your message here..."
                aria-invalid="false"
                data-error="contact-message-error"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div id="contact-message-error" className="error-msg">Please enter your message.</div>
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Post Message'}
              </button>
            </div>
          </form>
        </div>

        <div className="grid gap-4">
          <div className="card card-pad grid gap-5 bg-canvas-soft">
            <h2 className="font-serif text-2xl font-medium">Customer Care Details</h2>
            <div className="flex items-start gap-3">
              <span className="perk-icon-ring size-9">
                <Mail size={16} />
              </span>
              <div>
                <strong className="text-ink-strong">Email Support</strong>
                <div className="text-sm text-ink-muted">support@novacart.dev</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="perk-icon-ring size-9">
                <Phone size={16} />
              </span>
              <div>
                <strong className="text-ink-strong">Phone Hours</strong>
                <div className="text-sm text-ink-muted">Mon – Sat, 9:00 AM – 8:00 PM</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="perk-icon-ring size-9">
                <MapPin size={16} />
              </span>
              <div>
                <strong className="text-ink-strong">Flagship Showroom</strong>
                <div className="text-sm text-ink-muted">410 Market Street, San Francisco, CA</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
