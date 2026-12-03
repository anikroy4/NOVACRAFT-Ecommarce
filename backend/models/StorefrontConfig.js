import mongoose from 'mongoose';

const heroSlideSchema = new mongoose.Schema(
  {
    tag: { type: String, default: 'New Season' },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    ctaLabel: { type: String, default: 'Shop Now' },
    ctaLink: { type: String, default: '/products' },
    image: { type: String, required: true },
  },
  { _id: false }
);

const saleCardSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    discountText: { type: String, required: true },
    description: { type: String, default: '' },
    ctaLabel: { type: String, default: 'Shop Now' },
    ctaLink: { type: String, default: '/products' },
    image: { type: String, required: true },
  },
  { _id: false }
);

const journalPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, default: 'Design' },
    date: { type: String, required: true },
    excerpt: { type: String, required: true },
    image: { type: String, required: true },
    readTime: { type: String, default: '4 min read' },
  },
  { _id: false }
);

const storefrontConfigSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'main' },
    storeName: { type: String, default: 'NOVACART' },
    tagline: { type: String, default: 'Minimal Essentials for Everyday Living' },
    heroSlides: { type: [heroSlideSchema], default: [] },
    perks: {
      type: [
        {
          icon: String,
          title: String,
          subtitle: String,
        },
      ],
      default: [],
    },
    saleCards: { type: [saleCardSchema], default: [] },
    productOfTheYear: {
      eyebrow: { type: String, default: 'Product of the Year' },
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      ctaLabel: { type: String, default: 'Shop Now' },
      ctaLink: { type: String, default: '/products' },
      image: { type: String, default: '' },
    },
    about: {
      headline: { type: String, default: '' },
      story: { type: String, default: '' },
      mission: { type: String, default: '' },
      image: { type: String, default: '' },
      stats: {
        type: [{ value: String, label: String }],
        default: [],
      },
    },
    journalPosts: { type: [journalPostSchema], default: [] },
  },
  { timestamps: true }
);

const StorefrontConfig = mongoose.model('StorefrontConfig', storefrontConfigSchema);
export default StorefrontConfig;
