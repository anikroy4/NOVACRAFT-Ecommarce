import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_ACCESS_SECRET = 'test_access_secret_key_123456';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_key_123456';

import { createApp } from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from '../scripts/seed.js';

let server;
let baseUrl;
let adminToken;
let userToken;
let createdProductId;

async function api(path, options = {}) {
  const { method = 'GET', body, token } = options;
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data, headers: res.headers };
}

describe('NovaCart MERN Backend API', () => {
  before(async () => {
    await connectDB();
    await seedDatabase({ silent: true });
    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  });

  it('returns healthy status from /api/health', async () => {
    const res = await api('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
  });

  it('registers a new user, hashes password, issues JWT, and sends Nodemailer verification', async () => {
    const res = await api('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Shopper',
        email: 'shopper@example.com',
        password: 'Password123!',
      },
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.success, true);
    assert.ok(res.data.accessToken);
    assert.equal(res.data.user.email, 'shopper@example.com');
    assert.equal(res.data.user.role, 'user');
    userToken = res.data.accessToken;
  });

  it('authenticates seeded admin account with JWT', async () => {
    const res = await api('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'admin@novacart.dev',
        password: 'AdminPassword123!',
      },
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.user.role, 'admin');
    adminToken = res.data.accessToken;
  });

  it('handles forgot-password request cleanly via Nodemailer', async () => {
    const res = await api('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: 'shopper@example.com' },
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
  });

  it('reports Google OAuth and Firebase Admin setup status cleanly when unset', async () => {
    const cfg = await api('/api/auth/config');
    assert.equal(cfg.status, 200);
    assert.equal(typeof cfg.data.googleClientIdConfigured, 'boolean');
    assert.equal(typeof cfg.data.firebaseAdminConfigured, 'boolean');

    const googleRes = await api('/api/auth/google', {
      method: 'POST',
      body: { credential: 'fake-token' },
    });
    assert.equal(googleRes.status, 503);

    const firebaseRes = await api('/api/auth/firebase', {
      method: 'POST',
      body: { idToken: 'fake-firebase-token' },
    });
    assert.equal(firebaseRes.status, 503);
  });

  it('lists seeded products with search, category, flash deals, and sorting', async () => {
    const res = await api('/api/products?category=Electronics&sort=price-asc');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.ok(res.data.products.length >= 2);
    assert.ok(res.data.products[0].price <= res.data.products[1].price);

    const flashRes = await api('/api/products?flashDeals=true');
    assert.equal(flashRes.status, 200);
    assert.ok(flashRes.data.products.length >= 4);
  });

  it('blocks non-admin from creating products and allows admin CRUD', async () => {
    const payload = {
      name: 'Studio Condenser Mic',
      sku: 'AUD-999',
      description: 'Broadcast-grade USB-C and XLR condenser microphone for podcasts and vocals.',
      price: 249,
      compareAtPrice: 289,
      category: 'Audio',
      brand: 'Aether Labs',
      stock: 15,
      image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=80',
      featured: true,
    };

    const forbidden = await api('/api/products', { method: 'POST', body: payload, token: userToken });
    assert.equal(forbidden.status, 403);

    const created = await api('/api/products', { method: 'POST', body: payload, token: adminToken });
    assert.equal(created.status, 201);
    createdProductId = created.data.product._id;

    const updated = await api(`/api/products/${createdProductId}`, {
      method: 'PUT',
      body: { price: 229, stock: 20 },
      token: adminToken,
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.product.price, 229);
    assert.equal(updated.data.product.stock, 20);
  });

  it('supports customer product reviews, voucher codes, order placement, and dashboard stats', async () => {
    const reviewRes = await api(`/api/products/${createdProductId}/reviews`, {
      method: 'POST',
      token: userToken,
      body: { rating: 5, comment: 'Amazing build quality and super fast shipping!' },
    });
    assert.equal(reviewRes.status, 201);
    assert.equal(reviewRes.data.product.reviews.length, 1);

    const couponRes = await api('/api/orders/validate-coupon', {
      method: 'POST',
      body: { code: 'SAVE10', subtotal: 458 },
    });
    assert.equal(couponRes.status, 200);
    assert.equal(couponRes.data.coupon.discount, 45.8);

    const orderRes = await api('/api/orders', {
      method: 'POST',
      token: userToken,
      body: {
        items: [{ productId: createdProductId, quantity: 2 }],
        couponCode: 'SAVE10',
        shippingAddress: {
          fullName: 'Test Shopper',
          street: '742 Evergreen Terrace',
          city: 'Portland',
          postalCode: '97205',
          country: 'United States',
        },
        paymentMethod: 'card',
      },
    });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.data.order.subtotal, 458);
    assert.equal(orderRes.data.order.discount, 45.8);

    const productAfter = await api(`/api/products/${createdProductId}`);
    assert.equal(productAfter.data.product.stock, 18);

    const statsRes = await api('/api/dashboard/stats', { token: adminToken });
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.data.stats.totalRevenue > 0);
    assert.ok(statsRes.data.stats.totalProducts >= 16);
    assert.ok(statsRes.data.mailer.recentEmails.length >= 2);

    const mailRes = await api('/api/dashboard/test-email', {
      method: 'POST',
      token: adminToken,
      body: { to: 'admin@novacart.dev' },
    });
    assert.equal(mailRes.status, 200);
    assert.equal(mailRes.data.success, true);

    const delRes = await api(`/api/products/${createdProductId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(delRes.status, 200);
  });

  it('serves and updates dynamic storefront CMS, newsletter, and contact inquiries', async () => {
    const sfRes = await api('/api/storefront');
    assert.equal(sfRes.status, 200);
    assert.ok(sfRes.data.storefront.heroSlides.length >= 3);
    assert.ok(sfRes.data.storefront.saleCards.length >= 3);

    const updateRes = await api('/api/storefront', {
      method: 'PUT',
      token: adminToken,
      body: { tagline: 'Curated Minimal Commerce' },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.storefront.tagline, 'Curated Minimal Commerce');

    const newsRes = await api('/api/storefront/newsletter', {
      method: 'POST',
      body: { email: 'reader@example.com' },
    });
    assert.equal(newsRes.status, 201);

    const contactRes = await api('/api/storefront/contact', {
      method: 'POST',
      body: { name: 'Maya', email: 'maya@example.com', message: 'Do you ship internationally?' },
    });
    assert.equal(contactRes.status, 201);

    const inqRes = await api('/api/storefront/inquiries', { token: adminToken });
    assert.equal(inqRes.status, 200);
    assert.ok(inqRes.data.messages.length >= 1);
    assert.ok(inqRes.data.subscribers.length >= 1);
  });

  it('reports MongoDB status and supports admin database restore and JSON export', async () => {
    const healthRes = await api('/api/health');
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.data.database.connected, true);
    assert.ok(healthRes.data.database.collections.products >= 164);

    const dbRes = await api('/api/dashboard/database', { token: adminToken });
    assert.equal(dbRes.status, 200);
    assert.equal(dbRes.data.database.connected, true);
    assert.ok(dbRes.data.database.collections.products >= 164);

    const restoreRes = await api('/api/dashboard/restore', {
      method: 'POST',
      token: adminToken,
      body: { mode: 'sync' },
    });
    assert.equal(restoreRes.status, 200);
    assert.equal(restoreRes.data.success, true);
    assert.ok(restoreRes.data.summary.productsTotal >= 164);

    const exportRes = await api('/api/dashboard/export', { token: adminToken });
    assert.equal(exportRes.status, 200);
    assert.ok(exportRes.data.counts.products >= 164);
    assert.ok(exportRes.data.data.storefront);
  });
});
