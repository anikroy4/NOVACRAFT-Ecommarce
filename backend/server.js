import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { ensureStorefrontConfig } from './controllers/storefrontController.js';
import Product from './models/Product.js';
import User from './models/User.js';
import { seedDatabase } from './scripts/seed.js';

const PORT = Number(process.env.PORT || 5000);

async function start() {
  try {
    const dbInfo = await connectDB();

    const [productCount, userCount] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
    ]);

    if (dbInfo.inMemory || productCount === 0 || userCount === 0) {
      await seedDatabase({ silent: false, reset: false });
    } else {
      await ensureStorefrontConfig();
      console.log(`[DB] MongoDB ready: ${productCount} products, ${userCount} users loaded.`);
    }

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`[API] NovaCart backend listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[API] Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
