<div align="center">

# NOVACART.

### Minimal Luxury Full-Stack MERN E-Commerce Platform

[![Live Deployment](https://img.shields.io/badge/Live_Demo-novacraft--ecommarce.onrender.com-95754a?style=flat-square&logo=render&logoColor=ffffff)](https://novacraft-ecommarce.onrender.com)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-171614?style=flat-square&logo=node.js&logoColor=d8ba8a)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-171614?style=flat-square&logo=react&logoColor=d8ba8a)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-171614?style=flat-square&logo=vite&logoColor=d8ba8a)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-171614?style=flat-square&logo=tailwindcss&logoColor=d8ba8a)](https://tailwindcss.com)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.6-171614?style=flat-square&logo=redux&logoColor=d8ba8a)](https://redux-toolkit.js.org)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas_%2F_Mongoose_8-171614?style=flat-square&logo=mongodb&logoColor=d8ba8a)](https://www.mongodb.com/atlas)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Storage-171614?style=flat-square&logo=firebase&logoColor=d8ba8a)](https://firebase.google.com)
[![API Tests](https://img.shields.io/badge/API_Tests-10%2F10_Passing-166534?style=flat-square)](#testing--production-build)

A production-ready **MERN** e-commerce platform architected cleanly across two folders (`backend/` and `frontend/`). Featuring a **164-product live MongoDB Atlas catalog**, an editorial **Tailwind CSS v4** luxury design system with adaptive Light/Dark mode, smooth scroll-snap **Hero & Product Sliders**, **Redux Toolkit**, **JWT + Google OAuth 2.0 + Firebase Authentication**, **Firebase Cloud Storage**, **Nodemailer** transactional emails, a full **Admin Dashboard with Live Storefront CMS & MongoDB Restore/Export**, and turnkey **Render + Vercel** deployment support.

[Live Storefront](https://novacraft-ecommarce.onrender.com) · [Live API Health](https://novacraft-ecommarce.onrender.com/api/health) · [Live Products API](https://novacraft-ecommarce.onrender.com/api/products?limit=6)

</div>

---

## Table of Contents

1. [Core Features](#core-features)
2. [System Architecture](#system-architecture)
3. [Tech Stack](#tech-stack)
4. [Project Structure](#project-structure)
5. [Local Development Setup](#local-development-setup)
6. [Deploying to Render (Full-Stack Single URL)](#deploying-to-render-full-stack-single-url)
7. [Deploying Frontend to Vercel](#deploying-frontend-to-vercel)
8. [Environment Variables](#environment-variables)
9. [MongoDB Auto-Init, Seeding & Restore](#mongodb-auto-init-seeding--restore)
10. [Demo Accounts & Promo Codes](#demo-accounts--promo-codes)
11. [REST API Reference](#rest-api-reference)
12. [Security & Helmet CSP](#security--helmet-csp)
13. [Testing & Production Build](#testing--production-build)
14. [Troubleshooting](#troubleshooting)

---

## Core Features

### Editorial Luxury Storefront (`frontend/`)
- **100% Dynamic MongoDB-Backed UI**: Hero slides, 3-column warranty/shipping perks, 1+2 Sale Bento grid, Product of the Year spotlight, Brand Philosophy band, About page, and Editorial Journal are all loaded dynamically from MongoDB.
- **164-Product Multi-Department Catalog**: Pre-populated across 7 departments (*Electronics*, *Fashion*, *Home & Kitchen*, *Wearables*, *Beauty & Care*, *Sports & Fitness*, and *Accessories*) with verified imagery, colorways, highlights, ratings, and live reviews.
- **Smooth Accessible Sliders**:
  - **Lookbook Hero Slider**: Pinned stationary `01 / 02 / 03` index rail, CSS scroll-snap (`scroll-snap-stop: always`), 5.5s auto-play with Pause/Play (respecting hover, focus, and `prefers-reduced-motion`), keyboard arrows, and bottom progress pills.
  - **Horizontal Product Sliders**: Dedicated sliders for *New Arrivals*, *Our Bestsellers*, and *Special Offers* featuring scroll-driven edge-fade masks, native touch swipe (`touch-action: pan-x pan-y`), focus-managed prev/next arrows, and live progress indicators.
- **Faceted Shop Directory & Live Instant Search**:
  - Debounced header search dropdown querying MongoDB in real time.
  - Sidebar filters for **Category**, **Color** (with live swatches), **Brand**, **Price Range**, **Special Offers**, **New Arrivals**, **Sort**, **Grid / List** view toggle, and smart windowed pagination.
- **Slide-Over Cart Drawer, Wishlist & Checkout**:
  - Native top-layer `<dialog>` Cart Drawer with `@starting-style` transitions and a live $99 complimentary shipping progress bar.
  - Persistent Wishlist and one-page Checkout supporting promo vouchers (`SAVE10`, `WELCOME20`, `FREESHIP`), real-time inventory stock deduction, and automated HTML receipt emails.
- **Tailwind CSS v4 + Adaptive Theme**: Warm porcelain/travertine light mode and obsidian dark mode via `@theme inline` tokens and native CSS `light-dark()` with zero-FOUC theme persistence across tabs.

### Authentication, Security & Emails (`backend/`)
- **Dual-Token JWT Auth**: 15-minute Access Tokens paired with 7-day HTTP-only Refresh cookies (hashed in MongoDB) with automatic token rotation and silent frontend refresh.
- **Google OAuth 2.0 & Firebase Auth**: Supports both direct Google Identity Services (`google-auth-library`) and Firebase Google Sign-In verified server-side via `firebase-admin`.
- **Nodemailer Transactional Emails**: Account verification, forgot/reset password, order confirmation receipts, fulfillment status updates, newsletter welcome, and contact form confirmations—with automatic **Ethereal** preview inbox fallback in development.
- **Production Security**: Strict **Helmet** Content-Security-Policy (explicitly permitting Unsplash imagery, Google Fonts, Firebase Auth/Storage, and Google OAuth popups), `trust proxy` for Render, `bcrypt` hashing, rate-limited auth routes, and role-based access control (`user` / `admin`).

### Admin Dashboard, Live CMS & MongoDB Manager
- **Overview & Analytics**: Revenue KPIs, interactive SVG Order Fulfillment donut chart, category inventory bars, low-stock alerts, and container-query responsive tables.
- **Inventory CRUD + Firebase Storage**: Full create/edit/delete product modal with direct image uploads to **Firebase Cloud Storage**.
- **Order Fulfillment**: Live status transitions (*Processing → Shipped → Delivered / Cancelled*) with automatic email alerts to customers.
- **Live Storefront CMS**: Edit store wordmark, tagline, all 3 hero banners, 3 sale bento cards, and Product of the Year directly in MongoDB.
- **Inbox, Subscribers & Users**: Review customer inquiries, newsletter subscribers, and toggle user/admin roles.
- **MongoDB & Restore Panel**: Monitor live MongoDB Atlas host, state, and collection counts; run **Sync & Restore Missing Data**, **Full Factory Restore (164 Items + CMS)**, or **Download MongoDB JSON Backup** directly from the backend.

---

## System Architecture

```mermaid
flowchart LR
  subgraph Deploy["Clients & Hosting"]
    Vercel["Vercel Frontend (frontend/vercel.json)\nSPA Fallback + /api Proxy"]
    RenderWeb["Render Single-URL Web\nExpress serves backend/public/"]
    Local["Local Dev (Vite :5173)\n/api Proxy -> :5000"]
  end

  subgraph Frontend["Frontend App (frontend/)"]
    ReactUI["React 19 + Vite 6 + Tailwind CSS v4"]
    Redux["Redux Toolkit (7 Slices)\nAuto API Base + Cold-Start Retry"]
    FBWeb["Firebase Web SDK\n(Google Auth & Cloud Storage)"]
    ReactUI <--> Redux
    ReactUI --> FBWeb
  end

  subgraph Backend["Backend Server (backend/)"]
    Express["Express 4 + Helmet CSP + Trust Proxy"]
    Routes["/api/auth · /products · /orders\n/storefront · /dashboard · /health"]
    AutoBuild["postinstall -> buildFrontend.js\nBuilds React -> backend/public/"]
    Mailer["Nodemailer (SMTP / Ethereal)"]
    Express --> Routes
    Routes --> Mailer
  end

  subgraph Cloud["Cloud Services"]
    Mongo[("MongoDB Atlas (novacart)\n164 Products + CMS + Orders")]
    FBAdmin["Firebase Admin SDK"]
    GoogleOAuth["Google OAuth 2.0"]
    SMTP["SMTP / Ethereal"]
  end

  Vercel --> Express
  RenderWeb --> Express
  Local --> Express
  Redux --> Express
  Routes <--> Mongo
  Routes --> FBAdmin
  Routes --> GoogleOAuth
  Mailer --> SMTP
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), Redux Toolkit (`@reduxjs/toolkit`, `react-redux`), React Router v7, Lucide React, Firebase Web SDK v11 |
| **Backend** | Node.js (ESM), Express 4, Mongoose 8, `helmet` (custom CSP + COOP), `jsonwebtoken`, `bcryptjs`, `google-auth-library`, `firebase-admin`, `nodemailer`, `cors`, `express-rate-limit` |
| **Database** | MongoDB Atlas (with automatic public DNS fallback for Windows `querySrv` issues) or local MongoDB; `mongodb-memory-server` for isolated tests & zero-config dev |
| **Hosting & DevOps** | Render Web Service (single-URL full-stack via `postinstall` build), Vercel (`frontend/vercel.json` proxy & SPA rewrites) |
| **Testing** | Node.js native test runner (`node --test`) + `mongodb-memory-server` (10 API integration tests) |

---

## Project Structure

```text
Ecommarce/
├── README.md
├── .gitignore                        # Excludes .env, node_modules, dist, backend/public
├── backend/
│   ├── .env.example                  # Backend environment variable template
│   ├── package.json                  # Scripts: start, dev, postinstall, build:render, seed, restore, test
│   ├── server.js                     # Bootstraps MongoDB, auto-initializes empty DB, starts HTTP server
│   ├── app.js                        # Express app, Helmet CSP, trust proxy, /api/* routes, static SPA serving
│   ├── config/
│   │   ├── db.js                     # MongoDB Atlas/local connector + Windows SRV DNS retry fallback
│   │   └── firebaseAdmin.js          # Firebase Admin SDK initializer & ID token verification
│   ├── controllers/
│   │   ├── authController.js         # Register, login, JWT refresh, Google/Firebase OAuth, email flows
│   │   ├── productController.js      # Faceted catalog query, pagination (up to 100/page), reviews, admin CRUD
│   │   ├── orderController.js        # Voucher validation, checkout, stock deduction, order status emails
│   │   ├── storefrontController.js   # Dynamic Storefront CMS, newsletter signup, contact form inbox
│   │   └── dashboardController.js    # Analytics KPIs, users, test email, MongoDB status/restore/export
│   ├── middleware/
│   │   ├── auth.js                   # JWT protect & admin role authorization
│   │   └── errorHandler.js           # AppError, asyncHandler, centralized JSON error & 404 handlers
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   ├── StorefrontConfig.js
│   │   ├── Subscriber.js
│   │   └── ContactMessage.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── storefrontRoutes.js
│   │   └── dashboardRoutes.js
│   ├── scripts/
│   │   ├── buildFrontend.js          # Automatic Render postinstall script: builds ../frontend -> backend/public
│   │   ├── catalogData.js            # 132-item extended multi-department catalog generator
│   │   └── seed.js                   # Idempotent sync & --reset full restore (164 unique SKUs)
│   ├── tests/
│   │   └── api.test.js               # 10 end-to-end REST API integration tests
│   └── utils/
│       ├── mailer.js                 # Nodemailer SMTP + automatic Ethereal dev fallback & log
│       └── tokens.js                 # JWT access/refresh signing & HTTP-only cookie helpers
└── frontend/
    ├── .env.example                  # Frontend environment variable template
    ├── index.html                    # Zero-FOUC color-scheme script + Cormorant Garamond / DM Sans / JetBrains Mono
    ├── package.json
    ├── vercel.json                   # Vercel /api -> Render proxy & SPA fallback rewrites
    ├── vite.config.js                # Tailwind CSS v4 plugin, /api dev proxy, vendor code-splitting
    └── src/
        ├── main.jsx                  # Redux Provider, BrowserRouter, ARIA validation sync
        ├── App.jsx                   # Layout shell, all routes & ScrollToTopOnRoute
        ├── config/
        │   └── firebase.js           # Firebase Auth Google popup & Cloud Storage uploader
        ├── services/
        │   └── api.js                # Fetch client: auto API base resolution, JWT refresh, cold-start retry
        ├── store/
        │   ├── index.js
        │   └── slices/               # auth, cart, wishlist, products, storefront, dashboard, ui
        ├── styles/
        │   └── global.css            # Tailwind v4 @theme inline, light-dark(), layered editorial components
        ├── components/               # Navbar, HeroCarousel, ProductSlider, ProductCard, CartDrawer, Footer, FloatingQuickBar, Toast, GoogleSignInButton, ProtectedRoute, ScrollProgress
        ├── pages/                    # Home, Products, ProductDetail, CartCheckout, Profile, Dashboard, About, Contact, Journal, Login, Register, ForgotPassword, ResetPassword, VerifyEmail
        └── utils/                    # theme.js, formAriaSync.js, format.js
```

---

## Local Development Setup

### Prerequisites
- **Node.js** `v18.18+` (recommended `v20+` or `v22+`)
- **npm** `v9+`
- **MongoDB Atlas** cluster URI or local MongoDB *(or run `npm --prefix backend run dev:memory` for zero-setup in-memory dev)*

### 1. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Create Environment Files
```powershell
# Windows PowerShell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```
```bash
# macOS / Linux
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `MONGODB_URI` in `backend/.env` with your MongoDB Atlas URI (including database name `/novacart`). Keep `VITE_API_URL=/api` in `frontend/.env` for local Vite proxy development.

### 3. Seed / Restore MongoDB
```bash
# Safe sync (inserts missing items out of 164 products + defaults)
npm --prefix backend run seed

# Full factory restore (refreshes all 164 products + default Storefront CMS)
npm --prefix backend run restore
```

### 4. Start Both Servers
Run in two separate terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm --prefix backend run dev
```
```bash
# Terminal 2 — Frontend Storefront (http://localhost:5173)
npm --prefix frontend run dev
```

Open **[http://localhost:5173](http://localhost:5173)** and verify live MongoDB status at **[http://localhost:5000/api/health](http://localhost:5000/api/health)**.

---

## Deploying to Render (Full-Stack Single URL)

The repository is configured so a **single Render Web Service** serves both the **Express REST API** (`/api/*`) and the **built React + Tailwind storefront** (`/`, `/products`, `/dashboard`, etc.) from the same origin with strict **Helmet CSP** protection.

1. **Whitelist Render in MongoDB Atlas**:
   - MongoDB Atlas → **Network Access** → **Add IP Address** → **Allow Access from Anywhere (`0.0.0.0/0`)**.
2. **Create a Web Service on [Render](https://dashboard.render.com)**:
   - Connect your GitHub repository (`main` branch).
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install` *(automatically invokes `postinstall` → `backend/scripts/buildFrontend.js`, which installs `../frontend` devDependencies, runs `vite build`, and copies the bundle into `backend/public/`)* — or explicitly set `npm run build:render`.
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. **Add Environment Variables on Render**:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas URI including /novacart>`
   - `CLIENT_URL=https://novacraft-ecommarce.onrender.com` *(add comma-separated Vercel URL if also deploying frontend to Vercel)*
   - `JWT_ACCESS_SECRET=<strong random secret>`
   - `JWT_REFRESH_SECRET=<strong random secret>`
   - `JWT_ACCESS_EXPIRES=15m`
   - `JWT_REFRESH_EXPIRES=7d`
   - *(Optional)* `GOOGLE_CLIENT_ID`, `FIREBASE_*`, `SMTP_*`, `MAIL_FROM`
4. **Verify Live Deployment**:
   - Storefront: `https://novacraft-ecommarce.onrender.com/`
   - Health & DB counts: `https://novacraft-ecommarce.onrender.com/api/health`
   - Products JSON: `https://novacraft-ecommarce.onrender.com/api/products?limit=6`

---

## Deploying Frontend to Vercel

You can also host `frontend/` independently on **Vercel** connected to your live Render backend:

1. Import your GitHub repository in [Vercel](https://vercel.com/new).
2. Set **Root Directory** to `frontend`, **Framework Preset** to `Vite`, **Build Command** to `npm run build`, and **Output Directory** to `dist`.
3. **Automatic API Connection & SPA Routing**:
   - `frontend/vercel.json` automatically proxies `/api/:path*` → `https://novacraft-ecommarce.onrender.com/api/:path*` and rewrites all frontend routes (`/(.*)`) to `/index.html` so page refreshes never 404.
   - `frontend/src/services/api.js` also falls back to `https://novacraft-ecommarce.onrender.com/api` automatically on external hosts even if `VITE_API_URL` is omitted, and retries transient `GET` errors during Render free-tier cold starts.
   - *(Optional)* Set `VITE_API_URL=https://novacraft-ecommarce.onrender.com/api` (or `/api` to use Vercel's same-origin proxy) in Vercel **Settings → Environment Variables**.
4. Add your live Vercel domain to `CLIENT_URL` on Render (comma-separated, e.g. `https://novacraft-ecommarce.onrender.com,https://your-site.vercel.app`).

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Description |
| :--- | :---: | :--- |
| `PORT` | No | Express port (default `5000`; auto-assigned by Render) |
| `NODE_ENV` | No | `development`, `production`, or `test` |
| `CLIENT_URL` | No | Comma-separated allowed frontend origins |
| `MONGODB_URI` | Yes | MongoDB Atlas `mongodb+srv://...` or local `mongodb://...` connection string |
| `USE_IN_MEMORY_DB` | No | Set `true` to run an ephemeral auto-seeded in-memory MongoDB |
| `JWT_ACCESS_SECRET` | Yes | Secret for 15-minute JWT access tokens |
| `JWT_REFRESH_SECRET` | Yes | Secret for 7-day HTTP-only refresh cookies |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Web Client ID |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Optional | Firebase Admin SDK credentials (or `FIREBASE_SERVICE_ACCOUNT_JSON`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Optional | Nodemailer SMTP settings (leave user/pass blank in dev for Ethereal test previews) |

### Frontend (`frontend/.env`)
| Variable | Required | Description |
| :--- | :---: | :--- |
| `VITE_API_URL` | No | API base URL (`/api` for local Vite proxy & Render single-URL; auto-normalized if `/api` is omitted) |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Google Identity Services Client ID |
| `VITE_FIREBASE_*` | Optional | Firebase Web App config (`API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `STORAGE_BUCKET`, `MESSAGING_SENDER_ID`, `APP_ID`) |

> Never commit `backend/.env` or `frontend/.env`—both are ignored by `.gitignore`.

---

## MongoDB Auto-Init, Seeding & Restore

- **Startup Auto-Init**: `backend/server.js` automatically seeds an empty MongoDB database on boot so fresh deployments immediately contain all 164 products, Storefront CMS defaults, demo accounts, and starter orders.
- **CLI Commands**:
  - `npm --prefix backend run seed` — Safely syncs missing catalog SKUs and defaults without overwriting existing edits.
  - `npm --prefix backend run restore` — Full factory restore (`node scripts/seed.js --reset`) of all 164 catalog products and default Storefront CMS.
  - `npm --prefix backend run dev:memory` — Starts backend with an isolated, auto-seeded in-memory MongoDB.
- **Admin Dashboard UI**: Go to **Dashboard → MongoDB & Restore** to view live Atlas status and collection counts, trigger **Sync & Restore Missing Data** or **Full Factory Restore**, or download a timestamped **MongoDB JSON Backup**.

---

## Demo Accounts & Promo Codes

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin / Store Manager** | `admin@novacart.dev` | `AdminPassword123!` |
| **Customer** | `customer@novacart.dev` | `CustomerPassword123!` |

| Voucher Code | Benefit |
| :--- | :--- |
| `SAVE10` | 10% off subtotal |
| `WELCOME20` | 20% off orders over $100 |
| `FREESHIP` | Complimentary express shipping on any order |

---

## REST API Reference

### Health & System
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Live API status + MongoDB connection state, host, DB name & collection counts |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/auth/config` | Public | Reports Google OAuth & Firebase Admin readiness |
| `POST` | `/api/auth/register` | Public | Create user, issue JWT + refresh cookie, send verification email |
| `POST` | `/api/auth/login` | Public | Email & password sign-in |
| `POST` | `/api/auth/google` | Public | Google Identity Services ID token authentication |
| `POST` | `/api/auth/firebase` | Public | Firebase Auth ID token authentication |
| `POST` | `/api/auth/refresh` | Cookie | Rotate refresh cookie and issue new access token |
| `POST` | `/api/auth/logout` | Public | Revoke refresh token hash and clear cookies |
| `GET` | `/api/auth/verify-email/:token` | Public | Verify email via token link |
| `POST` | `/api/auth/forgot-password` | Public | Send password reset email |
| `POST` | `/api/auth/reset-password/:token` | Public | Reset password and sign in |
| `GET` | `/api/auth/me` | User | Fetch current user profile |
| `PATCH` | `/api/auth/me` | User | Update user profile |
| `POST` | `/api/auth/resend-verification` | User | Resend email verification link |

### Products (`/api/products`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | Paginated search & filter (`search`, `category`, `brand`, `color`, `minPrice`, `maxPrice`, `minRating`, `inStock`, `flashDeals`, `newArrivals`, `sort`, `page`, `limit` ≤ 100) + dynamic facets |
| `GET` | `/api/products/:id` | Public | Product details & verified customer reviews |
| `POST` | `/api/products/:id/reviews` | User | Submit or update a product rating & review |
| `POST` | `/api/products` | Admin | Create a product |
| `PUT` | `/api/products/:id` | Admin | Update a product |
| `DELETE` | `/api/products/:id` | Admin | Delete a product |

### Orders & Vouchers (`/api/orders`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders/validate-coupon` | Public | Validate voucher code (`SAVE10`, `WELCOME20`, `FREESHIP`) |
| `POST` | `/api/orders` | User | Place order, deduct stock, send HTML order confirmation email |
| `GET` | `/api/orders/mine` | User | Current user's order history |
| `GET` | `/api/orders` | Admin | All store orders |
| `PATCH` | `/api/orders/:id/status` | Admin | Update order status & email customer |

### Storefront CMS (`/api/storefront`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/storefront` | Public | Fetch dynamic Hero slides, Perks, Sale cards, Product of the Year, About & Journal |
| `PUT` | `/api/storefront` | Admin | Update live Storefront CMS configuration |
| `POST` | `/api/storefront/newsletter` | Public | Subscribe email & send welcome email |
| `POST` | `/api/storefront/contact` | Public | Save customer inquiry & email confirmation |
| `GET` | `/api/storefront/inquiries` | Admin | List customer messages & newsletter subscribers |

### Admin Dashboard & MongoDB Management (`/api/dashboard`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Admin | Revenue KPIs, order status breakdown, category inventory, low-stock alerts & mailer status |
| `GET` | `/api/dashboard/database` | Admin | Live MongoDB host, state, DB name, and collection counts |
| `POST` | `/api/dashboard/restore` | Admin | Restore MongoDB data (`{ "mode": "sync" }` or `{ "mode": "reset" }`) |
| `GET` | `/api/dashboard/export` | Admin | Export all live MongoDB collections as a JSON backup snapshot |
| `GET` | `/api/dashboard/users` | Admin | List registered users |
| `PATCH` | `/api/dashboard/users/:id/role` | Admin | Update a user's role (`user` / `admin`) |
| `POST` | `/api/dashboard/test-email` | Admin | Dispatch diagnostic Nodemailer test email |

---

## Security & Helmet CSP

`backend/app.js` configures **Helmet** with production security headers compatible with the React SPA, Unsplash imagery, Google Fonts, and OAuth flows:
- **`Content-Security-Policy`**: Restricts `default-src` to `'self'` and `object-src` to `'none'`, while explicitly allowing `images.unsplash.com`, `firebasestorage.googleapis.com`, `fonts.googleapis.com`, `fonts.gstatic.com`, `accounts.google.com`, and Firebase endpoints.
- **`Cross-Origin-Opener-Policy`**: Set to `same-origin-allow-popups` so Google & Firebase Auth popups close and return credentials cleanly.
- **`trust proxy`**: Enabled (`app.set('trust proxy', 1)`) so rate-limiting and `Secure` HTTP-only cookies work accurately behind Render's reverse proxy.

---

## Testing & Production Build

```bash
# Run all 10 backend API integration tests (isolated in-memory MongoDB)
npm --prefix backend test

# Build optimized Tailwind CSS v4 + Vite frontend bundle (frontend/dist/)
npm --prefix frontend run build

# Test full Render production build locally (builds frontend & copies to backend/public/)
npm --prefix backend run build:render
```

---

## Troubleshooting

- **Render Free Tier Cold Start (First Load Takes 30–50s)**: Render Free instances sleep after 15 minutes of inactivity. The frontend automatically retries transient `GET` requests while the server wakes up—simply wait a few seconds on the very first visit.
- **Render Root URL Shows JSON Instead of Website**: Confirm `backend/scripts/buildFrontend.js` is pushed to GitHub and check Render's build logs for `[Build] Copied frontend build into .../backend/public`. If you manually customized Render's Build Command, set it to `npm install` or `npm run build:render`.
- **Windows MongoDB Atlas `querySrv ECONNREFUSED`**: Some ISP/Windows DNS resolvers block Node.js SRV lookups. `backend/config/db.js` detects this automatically and retries with public DNS (`8.8.8.8`, `1.1.1.1`). Ensure your IP (or `0.0.0.0/0` for Render) is whitelisted in MongoDB Atlas Network Access.
- **Development Email Previews**: When `SMTP_USER` and `SMTP_PASS` are omitted in `backend/.env`, Nodemailer uses **Ethereal** and returns preview URLs in UI toast alerts and **Dashboard → Email Service**.
