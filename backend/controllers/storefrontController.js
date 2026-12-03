import ContactMessage from '../models/ContactMessage.js';
import StorefrontConfig from '../models/StorefrontConfig.js';
import Subscriber from '../models/Subscriber.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sendMail } from '../utils/mailer.js';

export const DEFAULT_STOREFRONT = {
  key: 'main',
  storeName: 'NOVACART',
  tagline: 'Minimal objects & everyday essentials crafted to last.',
  heroSlides: [
    {
      tag: '01 · Minimal Audio & Tech',
      title: 'Refined Sound, Zero Distraction',
      subtitle:
        'Explore our new-season acoustics, mechanical keyboards, and minimalist workspace hardware built for calm focus.',
      ctaLabel: 'Shop Collection',
      ctaLink: '/products?category=Electronics',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
    },
    {
      tag: '02 · Everyday Apparel',
      title: 'Modern Wardrobe Essentials',
      subtitle:
        'Breathable knit sneakers, heavyweight organic denim, and timeless accessories designed for effortless movement.',
      ctaLabel: 'Explore Fashion',
      ctaLink: '/products?category=Fashion',
      image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80',
    },
    {
      tag: '03 · Calm Living',
      title: 'Objects for Thoughtful Spaces',
      subtitle:
        'Architectural lighting, barista espresso craft, and tactile home accents curated for clean contemporary living.',
      ctaLabel: 'Shop Home & Kitchen',
      ctaLink: '/products?category=Home%20%26%20Kitchen',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80',
    },
  ],
  perks: [
    { icon: 'shield', title: 'Two Years Warranty', subtitle: 'Official coverage on all hardware' },
    { icon: 'truck', title: 'Free Express Shipping', subtitle: 'Complimentary on orders over $99' },
    { icon: 'rotate', title: 'Return Policy in 30 Days', subtitle: 'Simple, no-questions exchanges' },
  ],
  saleCards: [
    {
      title: 'Phones & Audio Sale',
      discountText: 'Up to 35% off',
      description: 'Studio headphones, portable speakers & minimalist desk audio.',
      ctaLabel: 'Shop Now',
      ctaLink: '/products?category=Electronics',
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Wearables & Watches',
      discountText: 'Up to 30% off',
      description: 'Titanium GPS smartwatches and everyday minimalist timepieces.',
      ctaLabel: 'Shop Now',
      ctaLink: '/products?category=Wearables',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Travel & Accessories',
      discountText: 'Up to 40% off',
      description: 'Weatherproof laptop backpacks, polarized eyewear & daily carry.',
      ctaLabel: 'Shop Now',
      ctaLink: '/products?category=Accessories',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    },
  ],
  productOfTheYear: {
    eyebrow: 'Product of the Year',
    title: 'Chronos Ultra Titanium Smart Watch',
    description:
      'Sculpted from brushed Grade-5 titanium with sapphire crystal glass, dual-band precision GPS, and a 7-day battery engineered for work and trail alike.',
    ctaLabel: 'Shop Now',
    ctaLink: '/products?category=Wearables',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
  },
  about: {
    headline: 'Minimalist commerce built around enduring everyday objects.',
    story:
      'NovaCart began with a simple idea: online shopping should feel calm, transparent, and effortless. Instead of overwhelming clutter, we curate well-crafted electronics, apparel, home tools, and wellness essentials with honest pricing and fast fulfillment.',
    mission:
      'Every product in our catalog is vetted for material durability, thoughtful ergonomics, and timeless design—backed by real customer reviews, easy returns, and responsive service.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    stats: [
      { value: '50k+', label: 'Happy Customers' },
      { value: '4.9/5', label: 'Average Rating' },
      { value: '30-Day', label: 'Easy Returns' },
      { value: '24/7', label: 'Customer Support' },
    ],
  },
  journalPosts: [
    {
      title: 'Designing a Clutter-Free Desk That Actually Boosts Focus',
      category: 'Workspace',
      date: 'November 18, 2026',
      readTime: '4 min read',
      excerpt:
        'How pairing warm architectural lighting, tactile mechanical input, and single-cable 4K displays transforms daily creative output.',
      image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'The Capsule Carry: Five Essentials for One-Bag Travel',
      category: 'Lifestyle',
      date: 'November 10, 2026',
      readTime: '3 min read',
      excerpt:
        'From waterproof ballistic backpacks to noise-cancelling studio headphones, here is what makes long flights feel effortless.',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    },
    {
      title: 'Morning Rituals: Dialing In Café-Quality Espresso at Home',
      category: 'Home & Kitchen',
      date: 'October 29, 2026',
      readTime: '5 min read',
      excerpt:
        'Grind consistency, 15-bar extraction temperature, and microfoam techniques for balanced cappuccinos before 8 AM.',
      image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
    },
  ],
};

export async function ensureStorefrontConfig() {
  let doc = await StorefrontConfig.findOne({ key: 'main' });
  if (!doc) {
    doc = await StorefrontConfig.create(DEFAULT_STOREFRONT);
  }
  return doc;
}

export const getStorefront = asyncHandler(async (_req, res) => {
  const config = await ensureStorefrontConfig();
  res.json({ success: true, storefront: config });
});

export const updateStorefront = asyncHandler(async (req, res) => {
  const config = await ensureStorefrontConfig();
  const allowed = [
    'storeName',
    'tagline',
    'heroSlides',
    'perks',
    'saleCards',
    'productOfTheYear',
    'about',
    'journalPosts',
  ];

  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      config[field] = req.body[field];
    }
  }

  await config.save();
  res.json({
    success: true,
    message: 'Storefront content updated live!',
    storefront: config,
  });
});

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const email = req.body?.email?.toLowerCase().trim();
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new AppError('Please enter a valid email address.', 400);
  }

  const existing = await Subscriber.findOne({ email });
  if (existing) {
    return res.json({
      success: true,
      alreadySubscribed: true,
      message: 'You are already subscribed! Use code SAVE10 at checkout for 10% off.',
    });
  }

  await Subscriber.create({ email });

  let mailResult = null;
  try {
    mailResult = await sendMail({
      to: email,
      subject: 'Welcome to NovaCart — Your 10% Off Code Inside',
      text: 'Thank you for subscribing to NovaCart! Use code SAVE10 at checkout for 10% off your next order.',
      html: `<p>Welcome to <strong>NovaCart</strong>!</p><p>Enjoy <strong>10% off</strong> your next order with promo code <strong>SAVE10</strong>.</p>`,
    });
  } catch (err) {
    console.warn('[Mailer] Newsletter welcome email failed:', err.message);
  }

  return res.status(201).json({
    success: true,
    message: 'Subscribed! Check your inbox for your 10% off code (SAVE10).',
    emailPreviewUrl: mailResult?.previewUrl || null,
  });
});

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, message } = req.body;
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    throw new AppError('Please fill in your name, email, and message.', 400);
  }

  const entry = await ContactMessage.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    message: message.trim(),
  });

  let mailResult = null;
  try {
    mailResult = await sendMail({
      to: entry.email,
      subject: 'We received your message — NovaCart Support',
      text: `Hi ${entry.name}, thank you for contacting NovaCart. Our support team will respond within 24 hours.`,
      html: `<p>Hi <strong>${entry.name}</strong>,</p><p>Thank you for reaching out to NovaCart. We received your message and will reply within 24 hours.</p>`,
    });
  } catch (err) {
    console.warn('[Mailer] Contact confirmation email failed:', err.message);
  }

  res.status(201).json({
    success: true,
    message: `Thank you ${entry.name}! Your message has been received and confirmed via email.`,
    inquiry: entry,
    emailPreviewUrl: mailResult?.previewUrl || null,
  });
});

export const getStorefrontInquiries = asyncHandler(async (_req, res) => {
  const [messages, subscribers] = await Promise.all([
    ContactMessage.find().sort({ createdAt: -1 }).limit(30).lean(),
    Subscriber.find().sort({ createdAt: -1 }).limit(50).lean(),
  ]);

  res.json({
    success: true,
    messages,
    subscribers,
  });
});
