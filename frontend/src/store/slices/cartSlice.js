import { createSelector, createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'novacart_cart_v1';

function loadSavedCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadSavedCart(),
  },
  reducers: {
    addItem(state, action) {
      const { product, quantity = 1 } = action.payload;
      const existing = state.items.find((i) => i.productId === product._id);
      if (existing) {
        existing.quantity = Math.min(product.stock || 99, existing.quantity + quantity);
      } else {
        state.items.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          sku: product.sku,
          stock: product.stock,
          quantity: Math.min(product.stock || 99, quantity),
        });
      }
      saveCart(state.items);
    },
    updateQuantity(state, action) {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.productId !== productId);
      } else {
        const item = state.items.find((i) => i.productId === productId);
        if (item) {
          item.quantity = Math.min(item.stock || 99, quantity);
        }
      }
      saveCart(state.items);
    },
    removeItem(state, action) {
      state.items = state.items.filter((i) => i.productId !== action.payload);
      saveCart(state.items);
    },
    clearCart(state) {
      state.items = [];
      saveCart([]);
    },
  },
});

export const { addItem, updateQuantity, removeItem, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;

export const selectCartSummary = createSelector([selectCartItems], (items) => {
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = Number(items.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2));
  const shippingCost = subtotal === 0 || subtotal >= 99 ? 0 : 9.99;
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + shippingCost + tax).toFixed(2));
  return { itemCount, subtotal, shippingCost, tax, total };
});

export default cartSlice.reducer;
