import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    cartDrawerOpen: false,
  },
  reducers: {
    pushToast(state, action) {
      state.toasts.push(action.payload);
    },
    dismissToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    openCartDrawer(state) {
      state.cartDrawerOpen = true;
    },
    closeCartDrawer(state) {
      state.cartDrawerOpen = false;
    },
  },
});

export const { pushToast, dismissToast, openCartDrawer, closeCartDrawer } = uiSlice.actions;

export const notify =
  (message, { type = 'info', link = null, linkLabel = 'Preview email' } = {}) =>
  (dispatch) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    dispatch(pushToast({ id, message, type, link, linkLabel }));
    setTimeout(() => {
      dispatch(dismissToast(id));
    }, 6500);
  };

export const selectToasts = (state) => state.ui.toasts;
export const selectCartDrawerOpen = (state) => state.ui.cartDrawerOpen;
export default uiSlice.reducer;
