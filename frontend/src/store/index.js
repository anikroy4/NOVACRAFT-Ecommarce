import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import cartReducer from './slices/cartSlice.js';
import dashboardReducer from './slices/dashboardSlice.js';
import productsReducer from './slices/productsSlice.js';
import storefrontReducer from './slices/storefrontSlice.js';
import uiReducer from './slices/uiSlice.js';
import wishlistReducer from './slices/wishlistSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    products: productsReducer,
    storefront: storefrontReducer,
    dashboard: dashboardReducer,
    ui: uiReducer,
  },
});

export default store;
