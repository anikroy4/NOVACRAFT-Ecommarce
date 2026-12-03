import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'novacart_wishlist_v1';

function loadWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWishlist(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: loadWishlist(),
  },
  reducers: {
    toggleWishlistItem(state, action) {
      const product = action.payload;
      const exists = state.items.some((i) => i._id === product._id);
      if (exists) {
        state.items = state.items.filter((i) => i._id !== product._id);
      } else {
        state.items.unshift({
          _id: product._id,
          name: product.name,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          image: product.image,
          category: product.category,
          brand: product.brand,
          stock: product.stock,
          sku: product.sku,
          rating: product.rating,
        });
      }
      saveWishlist(state.items);
    },
    removeWishlistItem(state, action) {
      state.items = state.items.filter((i) => i._id !== action.payload);
      saveWishlist(state.items);
    },
  },
});

export const { toggleWishlistItem, removeWishlistItem } = wishlistSlice.actions;
export const selectWishlistItems = (state) => state.wishlist.items;
export const selectWishlistCount = (state) => state.wishlist.items.length;
export default wishlistSlice.reducer;
