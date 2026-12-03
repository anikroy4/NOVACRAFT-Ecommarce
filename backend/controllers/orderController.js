import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from '../utils/mailer.js';

const FREE_SHIPPING_MIN = 99;

const PROMO_CODES = {
  SAVE10: {
    code: 'SAVE10',
    label: '10% off your order',
    calculate: (subtotal) => ({ discount: Number((subtotal * 0.1).toFixed(2)), freeShipping: false }),
  },
  WELCOME20: {
    code: 'WELCOME20',
    label: '$20 off orders over $100',
    minOrder: 100,
    calculate: (subtotal) => ({ discount: subtotal >= 100 ? 20 : 0, freeShipping: false }),
  },
  FREESHIP: {
    code: 'FREESHIP',
    label: 'Free express shipping',
    calculate: () => ({ discount: 0, freeShipping: true }),
  },
};

function evaluateCoupon(rawCode, subtotal) {
  if (!rawCode?.trim()) return { code: null, discount: 0, freeShipping: false, label: null };
  const normalized = rawCode.trim().toUpperCase();
  const promo = PROMO_CODES[normalized];
  if (!promo) {
    throw new AppError(`Voucher code "${normalized}" is invalid. Try SAVE10, WELCOME20, or FREESHIP.`, 400);
  }
  if (promo.minOrder && subtotal < promo.minOrder) {
    throw new AppError(`Voucher ${promo.code} requires a minimum order of $${promo.minOrder}.`, 400);
  }
  const { discount, freeShipping } = promo.calculate(subtotal);
  return { code: promo.code, discount, freeShipping, label: promo.label };
}

function generateOrderNumber() {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `NC-${new Date().getFullYear()}-${rand}`;
}

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  const result = evaluateCoupon(code, Number(subtotal));
  res.json({
    success: true,
    coupon: result,
    message: `Voucher ${result.code} applied: ${result.label}!`,
  });
});

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'card', couponCode = '' } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('Your cart is empty.', 400);
  }

  const requiredAddress = ['fullName', 'street', 'city', 'postalCode', 'country'];
  for (const field of requiredAddress) {
    if (!shippingAddress?.[field]?.trim()) {
      throw new AppError(`Shipping address field "${field}" is required.`, 400);
    }
  }

  const verifiedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const qty = Number(item.quantity);
    if (!item.productId || !Number.isInteger(qty) || qty < 1) {
      throw new AppError('Each cart item must have a valid product and quantity.', 400);
    }

    const product = await Product.findById(item.productId);
    if (!product) {
      throw new AppError(`Product not found: ${item.productId}`, 404);
    }
    if (product.stock < qty) {
      throw new AppError(`Insufficient stock for ${product.name}. Only ${product.stock} left.`, 400);
    }

    verifiedItems.push({
      product: product._id,
      name: product.name,
      sku: product.sku,
      image: product.image,
      price: product.price,
      quantity: qty,
    });

    subtotal += product.price * qty;
  }

  const coupon = evaluateCoupon(couponCode, subtotal);

  // Decrement inventory and increment sold count
  for (const item of verifiedItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, soldCount: item.quantity },
    });
  }

  const discountedSubtotal = Math.max(0, subtotal - coupon.discount);
  const shippingCost = coupon.freeShipping || subtotal >= FREE_SHIPPING_MIN ? 0 : 9.99;
  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const total = Number((discountedSubtotal + shippingCost + tax).toFixed(2));

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: verifiedItems,
    shippingAddress,
    paymentMethod,
    subtotal: Number(subtotal.toFixed(2)),
    discount: coupon.discount,
    couponCode: coupon.code,
    tax,
    shippingCost,
    total,
    status: 'Processing',
    isPaid: paymentMethod !== 'cod',
    paidAt: paymentMethod !== 'cod' ? new Date() : null,
  });

  let mailResult = null;
  try {
    mailResult = await sendOrderConfirmationEmail(req.user, order);
  } catch (err) {
    console.warn('[Mailer] Order confirmation email failed:', err.message);
  }

  res.status(201).json({
    success: true,
    message: 'Order placed successfully! A receipt has been sent to your email.',
    order,
    emailPreviewUrl: mailResult?.previewUrl || null,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, orders });
});

export const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email role')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(status)) {
    throw new AppError(`Status must be one of: ${allowed.join(', ')}`, 400);
  }

  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  order.status = status;
  if (status === 'Delivered') {
    order.isPaid = true;
    if (!order.paidAt) order.paidAt = new Date();
  }
  await order.save();

  let mailResult = null;
  if (order.user?.email) {
    try {
      mailResult = await sendOrderStatusEmail(order.user, order);
    } catch (err) {
      console.warn('[Mailer] Order status email failed:', err.message);
    }
  }

  res.json({
    success: true,
    message: `Order ${order.orderNumber} marked as ${status}.`,
    order,
    emailPreviewUrl: mailResult?.previewUrl || null,
  });
});
