import mongoose from 'mongoose';
import ContactMessage from '../models/ContactMessage.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import StorefrontConfig from '../models/StorefrontConfig.js';
import Subscriber from '../models/Subscriber.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { seedDatabase } from '../scripts/seed.js';
import { getMailerStatus, sendMail } from '../utils/mailer.js';

async function readDatabaseOverview() {
  const stateLabels = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const readyState = mongoose.connection.readyState;
  const connected = readyState === 1;

  const [products, users, orders, storefront, subscribers, messages] = connected
    ? await Promise.all([
        Product.countDocuments(),
        User.countDocuments(),
        Order.countDocuments(),
        StorefrontConfig.countDocuments(),
        Subscriber.countDocuments(),
        ContactMessage.countDocuments(),
      ])
    : [0, 0, 0, 0, 0, 0];

  return {
    connected,
    state: stateLabels[readyState] || 'unknown',
    host: mongoose.connection.host || 'Not connected',
    name: mongoose.connection.name || 'novacart',
    collections: {
      products,
      users,
      orders,
      storefront,
      subscribers,
      messages,
    },
  };
}

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    revenueAgg,
    categoryBreakdown,
    lowStockProducts,
    recentOrders,
    orderStatusBreakdown,
  ] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' },
        },
      },
    ]),
    Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          avgPrice: { $avg: '$price' },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Product.find({ stock: { $lte: 10 } })
      .sort({ stock: 1 })
      .limit(6)
      .select('name sku category stock price image')
      .lean(),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, revenue: { $sum: '$total' } } },
    ]),
  ]);

  const totalRevenue = Number((revenueAgg[0]?.totalRevenue || 0).toFixed(2));
  const avgOrderValue = Number((revenueAgg[0]?.avgOrderValue || 0).toFixed(2));

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      avgOrderValue,
      lowStockCount: lowStockProducts.length,
    },
    categoryBreakdown: categoryBreakdown.map((c) => ({
      category: c._id,
      count: c.count,
      totalStock: c.totalStock,
      avgPrice: Number(c.avgPrice.toFixed(2)),
    })),
    orderStatusBreakdown: orderStatusBreakdown.map((s) => ({
      status: s._id,
      count: s.count,
      revenue: Number(s.revenue.toFixed(2)),
    })),
    lowStockProducts,
    recentOrders,
    mailer: getMailerStatus(),
  });
});

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  res.json({
    success: true,
    users: users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      authProvider: u.authProvider,
      avatar: u.avatar,
      isEmailVerified: u.isEmailVerified,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
    })),
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    throw new AppError('Role must be either "user" or "admin".', 400);
  }

  if (req.params.id === req.user._id.toString() && role !== 'admin') {
    throw new AppError('You cannot remove your own admin privileges.', 400);
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  res.json({
    success: true,
    message: `${user.name}'s role updated to ${role}.`,
    user: user.toSafeJSON(),
  });
});

export const sendTestEmail = asyncHandler(async (req, res) => {
  const recipient = req.body?.to?.trim() || req.user.email;
  const result = await sendMail({
    to: recipient,
    subject: 'NovaCart Nodemailer Diagnostic Test',
    text: `Hello ${req.user.name}, your Nodemailer transport is active and delivering messages cleanly.`,
    html: `<p>Hello <strong>${req.user.name}</strong>,</p><p>Your <strong>NovaCart</strong> Nodemailer transport is configured and working properly.</p>`,
  });

  res.json({
    success: true,
    message: `Test email sent to ${recipient}.`,
    result,
    mailer: getMailerStatus(),
  });
});

export const getDatabaseStatus = asyncHandler(async (_req, res) => {
  const database = await readDatabaseOverview();
  res.json({ success: true, database });
});

export const restoreDatabase = asyncHandler(async (req, res) => {
  const mode = req.body?.mode === 'reset' ? 'reset' : 'sync';
  const summary = await seedDatabase({ silent: true, reset: mode === 'reset' });
  const database = await readDatabaseOverview();

  res.json({
    success: true,
    message:
      mode === 'reset'
        ? `Full factory restore complete in MongoDB (${summary.productsTotal} products & default storefront restored).`
        : `MongoDB synced cleanly (${summary.productsTotal} total products, ${summary.productsAdded} restored).`,
    summary,
    database,
  });
});

export const exportDatabaseSnapshot = asyncHandler(async (_req, res) => {
  const [products, storefront, orders, users, subscribers, messages] = await Promise.all([
    Product.find().sort({ createdAt: -1 }).lean(),
    StorefrontConfig.findOne({ key: 'main' }).lean(),
    Order.find().sort({ createdAt: -1 }).lean(),
    User.find().select('-password -refreshTokenHash -emailVerificationToken -resetPasswordToken').lean(),
    Subscriber.find().sort({ createdAt: -1 }).lean(),
    ContactMessage.find().sort({ createdAt: -1 }).lean(),
  ]);

  res.json({
    success: true,
    exportedAt: new Date().toISOString(),
    database: {
      host: mongoose.connection.host,
      name: mongoose.connection.name,
    },
    counts: {
      products: products.length,
      users: users.length,
      orders: orders.length,
      subscribers: subscribers.length,
      messages: messages.length,
    },
    data: {
      storefront,
      products,
      orders,
      users,
      subscribers,
      messages,
    },
  });
});
