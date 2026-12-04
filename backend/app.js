import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIST_DIR = path.resolve(__dirname, '../frontend/dist');
const FRONTEND_INDEX_FILE = path.join(FRONTEND_DIST_DIR, 'index.html');

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://accounts.google.com',
            'https://apis.google.com',
            'https://*.gstatic.com',
          ],
          styleSrc: [
            "'self'",
            "'unsafe-inline'",
            'https://fonts.googleapis.com',
            'https://accounts.google.com',
          ],
          fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
          imgSrc: [
            "'self'",
            'data:',
            'blob:',
            'https://images.unsplash.com',
            'https://firebasestorage.googleapis.com',
            'https://*.googleusercontent.com',
            'https:',
          ],
          connectSrc: [
            "'self'",
            'https://*.googleapis.com',
            'https://*.firebaseio.com',
            'https://*.firebaseapp.com',
            'https://identitytoolkit.googleapis.com',
            'https://securetoken.googleapis.com',
            'https://accounts.google.com',
            'https://*.onrender.com',
          ],
          frameSrc: ["'self'", 'https://accounts.google.com', 'https://*.firebaseapp.com'],
          objectSrc: ["'none'"],
        },
      },
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      crossOriginEmbedderPolicy: false,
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

  // Return JSON 404 for unknown /api/* endpoints
  app.use('/api', notFound);

  // Serve built React/Vite frontend when frontend/dist exists (single-URL Render deployment)
  if (fs.existsSync(FRONTEND_INDEX_FILE)) {
    app.use(express.static(FRONTEND_DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(FRONTEND_INDEX_FILE);
    });
  } else {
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
    app.use(notFound);
  }

  app.use(errorHandler);

  return app;
}

export default createApp;
