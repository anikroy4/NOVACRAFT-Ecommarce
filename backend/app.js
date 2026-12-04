import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import morgan from 'morgan';

import ContactMessage from './models/ContactMessage.js';
import Order from './models/Order.js';
import Product from './models/Product.js';
import StorefrontConfig from './models/StorefrontConfig.js';
import Subscriber from './models/Subscriber.js';
import User from './models/User.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import productRoutes from './routes/productRoutes.js';
import storefrontRoutes from './routes/storefrontRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
    })
  );

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      service: 'NovaCart MERN API',
      status: 'running',
      endpoints: {
        health: '/api/health',
        products: '/api/products',
        storefront: '/api/storefront',
        auth: '/api/auth',
        orders: '/api/orders',
        dashboard: '/api/dashboard',
      },
    });
  });

  app.get('/api/health', async (_req, res) => {
    const stateLabels = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    const readyState = mongoose.connection.readyState;
    const connected = readyState === 1;

    let collections = null;
    if (connected) {
      const [products, users, orders, storefront, subscribers, messages] = await Promise.all([
        Product.countDocuments(),
        User.countDocuments(),
        Order.countDocuments(),
        StorefrontConfig.countDocuments(),
        Subscriber.countDocuments(),
        ContactMessage.countDocuments(),
      ]);
      collections = { products, users, orders, storefront, subscribers, messages };
    }

    res.json({
      success: true,
      service: 'NovaCart MERN API',
      database: {
        connected,
        state: stateLabels[readyState] || 'unknown',
        host: mongoose.connection.host || null,
        name: mongoose.connection.name || null,
        collections,
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/storefront', storefrontRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp;
