import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api.js';
import { notify } from './uiSlice.js';

export const fetchStorefront = createAsyncThunk(
  'storefront/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await apiRequest('/storefront');
      return res.storefront;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateStorefrontConfig = createAsyncThunk(
  'storefront/update',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest('/storefront', { method: 'PUT', body: payload });
      dispatch(notify(res.message));
      return res.storefront;
    } catch (err) {
      dispatch(notify(err.message));
      return rejectWithValue(err.message);
    }
  }
);

const storefrontSlice = createSlice({
  name: 'storefront',
  initialState: {
    data: null,
    loading: false,
    error: '',
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStorefront.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStorefront.fulfilled, (state, action) => {
        state.data = action.payload;
        state.loading = false;
      })
      .addCase(fetchStorefront.rejected, (state, action) => {
        state.error = action.payload || 'Failed to load storefront.';
        state.loading = false;
      })
      .addCase(updateStorefrontConfig.fulfilled, (state, action) => {
        state.data = action.payload;
      });
  },
});

export const selectStorefront = (state) => state.storefront.data;
export const selectStorefrontLoading = (state) => state.storefront.loading;
export default storefrontSlice.reducer;
