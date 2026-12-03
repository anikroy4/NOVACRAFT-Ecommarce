import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

export const listProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    brand = '',
    color = '',
    featured,
    newArrivals,
    flashDeals,
    minPrice,
    maxPrice,
    minRating,
    inStock,
    sort = 'featured',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { sku: regex },
      { tags: regex },
    ];
  }

  if (category && category !== 'all') {
    filter.category = category;
  }

  if (brand && brand !== 'all') {
    filter.brand = brand;
  }

  if (color && color !== 'all') {
    filter.color = color;
  }

  if (featured === 'true') {
    filter.featured = true;
  }

  if (newArrivals === 'true') {
    filter.isNewArrival = true;
  }

  if (flashDeals === 'true') {
    filter.isFlashDeal = true;
  }

  if (minPrice !== undefined && minPrice !== '') {
    filter.price = { ...filter.price, $gte: Number(minPrice) };
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    filter.price = { ...filter.price, $lte: Number(maxPrice) };
  }

  if (minRating !== undefined && minRating !== '') {
    filter.rating = { $gte: Number(minRating) };
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  const sortMap = {
    featured: { featured: -1, soldCount: -1, createdAt: -1 },
    bestselling: { soldCount: -1, rating: -1 },
    newest: { createdAt: -1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1, numReviews: -1 },
    name: { name: 1 },
  };
  const sortOption = sortMap[sort] || sortMap.featured;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total, categories, brands, colors] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limitNum).lean(),
    Product.countDocuments(filter),
    Product.distinct('category'),
    Product.distinct('brand'),
    Product.distinct('color'),
  ]);

  res.json({
    success: true,
    products,
    categories: categories.filter(Boolean).sort(),
    brands: brands.filter(Boolean).sort(),
    colors: colors.filter(Boolean).sort(),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = /^[0-9a-fA-F]{24}$/.test(id) ? { _id: id } : { slug: id };
  const product = await Product.findOne(query).lean();

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  res.json({ success: true, product });
});

export const addProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const numRating = Number(rating);

  if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
    throw new AppError('Please choose a rating between 1 and 5 stars.', 400);
  }
  if (!comment?.trim()) {
    throw new AppError('Please write a short review comment.', 400);
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const existing = product.reviews.find(
    (r) => r.user && r.user.toString() === req.user._id.toString()
  );

  if (existing) {
    existing.rating = numRating;
    existing.comment = comment.trim();
    existing.name = req.user.name;
  } else {
    product.reviews.unshift({
      user: req.user._id,
      name: req.user.name,
      rating: numRating,
      comment: comment.trim(),
    });
  }

  const totalCount = product.reviews.length;
  const avg = product.reviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(1, totalCount);
  product.numReviews = Math.max(product.numReviews, totalCount);
  product.rating = Number(avg.toFixed(1));

  await product.save();

  res.status(201).json({
    success: true,
    message: 'Thank you! Your customer review has been posted.',
    product,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    sku,
    description,
    highlights,
    price,
    compareAtPrice,
    category,
    brand,
    color,
    stock,
    soldCount,
    image,
    gallery,
    featured,
    isNewArrival,
    isFlashDeal,
    tags,
    rating,
    numReviews,
  } = req.body;

  const product = await Product.create({
    name,
    sku,
    description,
    highlights: Array.isArray(highlights) ? highlights : [],
    price: Number(price),
    compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
    category,
    brand,
    color: color?.trim() || 'Black',
    stock: Number(stock ?? 0),
    soldCount: Number(soldCount ?? 0),
    image,
    gallery: Array.isArray(gallery) ? gallery : [],
    featured: Boolean(featured),
    isNewArrival: Boolean(isNewArrival),
    isFlashDeal: Boolean(isFlashDeal),
    tags: Array.isArray(tags)
      ? tags
      : typeof tags === 'string' && tags.trim()
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [],
    rating: rating !== undefined ? Number(rating) : 4.6,
    numReviews: numReviews !== undefined ? Number(numReviews) : 0,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Product added to store catalog.',
    product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const fields = [
    'name',
    'sku',
    'description',
    'highlights',
    'price',
    'compareAtPrice',
    'category',
    'brand',
    'color',
    'stock',
    'soldCount',
    'image',
    'gallery',
    'featured',
    'isNewArrival',
    'isFlashDeal',
    'tags',
    'rating',
    'numReviews',
  ];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      if (field === 'tags' && typeof req.body.tags === 'string') {
        product.tags = req.body.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
      } else if (field === 'compareAtPrice' && (req.body[field] === '' || req.body[field] === null)) {
        product.compareAtPrice = null;
      } else {
        product[field] = req.body[field];
      }
    }
  }

  await product.save();

  res.json({
    success: true,
    message: 'Product updated successfully.',
    product,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  res.json({
    success: true,
    message: 'Product removed from store catalog.',
    deletedId: product._id.toString(),
  });
});
