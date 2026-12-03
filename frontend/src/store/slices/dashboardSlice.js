import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api.js';
import { fetchHomepageCatalog } from './productsSlice.js';
import { fetchStorefront } from './storefrontSlice.js';
import { notify } from './uiSlice.js';

export const fetchDashboardBundle = createAsyncThunk(
  'dashboard/fetchBundle',
  async (_, { rejectWithValue }) => {
    try {
      const [statsRes, prodRes, ordersRes, usersRes, dbRes] = await Promise.all([
        apiRequest('/dashboard/stats'),
        apiRequest('/products?limit=100'),
        apiRequest('/orders'),
        apiRequest('/dashboard/users'),
        apiRequest('/dashboard/database'),
      ]);
      return {
        stats: statsRes,
        products: prodRes.products || [],
        orders: ordersRes.orders || [],
        users: usersRes.users || [],
        database: dbRes.database || null,
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const restoreDatabaseData = createAsyncThunk(
  'dashboard/restoreDatabase',
  async (mode = 'sync', { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest('/dashboard/restore', {
        method: 'POST',
        body: { mode },
      });
      dispatch(notify(res.message));
      await Promise.all([
        dispatch(fetchDashboardBundle()),
        dispatch(fetchStorefront()),
        dispatch(fetchHomepageCatalog()),
      ]);
      return res;
    } catch (err) {
      dispatch(notify(err.message));
      return rejectWithValue(err.message);
    }
  }
);

export const saveDashboardProduct = createAsyncThunk(
  'dashboard/saveProduct',
  async ({ editingId, payload }, { dispatch, rejectWithValue }) => {
    try {
      const res = editingId
        ? await apiRequest(`/products/${editingId}`, { method: 'PUT', body: payload })
        : await apiRequest('/products', { method: 'POST', body: payload });
      dispatch(notify(res.message));
      await dispatch(fetchDashboardBundle());
      return res;
    } catch (err) {
      dispatch(notify(err.message));
      return rejectWithValue(err.message);
    }
  }
);

export const deleteDashboardProduct = createAsyncThunk(
  'dashboard/deleteProduct',
  async (productId, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest(`/products/${productId}`, { method: 'DELETE' });
      dispatch(notify(res.message));
      await dispatch(fetchDashboardBundle());
      return res;
    } catch (err) {
      dispatch(notify(err.message));
      return rejectWithValue(err.message);
    }
  }
);

export const changeDashboardOrderStatus = createAsyncThunk(
  'dashboard/changeOrderStatus',
  async ({ orderId, status }, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      dispatch(notify(res.message, { link: res.emailPreviewUrl, linkLabel: 'Open status update email' }));
      await dispatch(fetchDashboardBundle());
      return res;
    } catch (err) {
      dispatch(notify(err.message));
      return rejectWithValue(err.message);
    }
  }
);

export const toggleDashboardUserRole = createAsyncThunk(
  'dashboard/toggleUserRole',
  async ({ userId, role }, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest(`/dashboard/users/${userId}/role`, {
        method: 'PATCH',
        body: { role },
      });
      dispatch(notify(res.message));
      await dispatch(fetchDashboardBundle());
      return res;
    } catch (err) {
      dispatch(notify(err.message));
      return rejectWithValue(err.message);
    }
  }
);

export const sendDashboardTestEmail = createAsyncThunk(
  'dashboard/sendTestEmail',
  async (to, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest('/dashboard/test-email', {
        method: 'POST',
        body: { to },
      });
      dispatch(notify(res.message, { link: res.result?.previewUrl, linkLabel: 'Open Ethereal email' }));
      await dispatch(fetchDashboardBundle());
      return res;
    } catch (err) {
      dispatch(notify(err.message));
      return rejectWithValue(err.message);
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: null,
    products: [],
    orders: [],
    users: [],
    database: null,
    loading: false,
    restoring: false,
    error: '',
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardBundle.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchDashboardBundle.fulfilled, (state, action) => {
        state.stats = action.payload.stats;
        state.products = action.payload.products;
        state.orders = action.payload.orders;
        state.users = action.payload.users;
        state.database = action.payload.database;
        state.loading = false;
      })
      .addCase(fetchDashboardBundle.rejected, (state, action) => {
        state.error = action.payload || 'Failed to load dashboard.';
        state.loading = false;
      })
      .addCase(restoreDatabaseData.pending, (state) => {
        state.restoring = true;
      })
      .addCase(restoreDatabaseData.fulfilled, (state, action) => {
        state.restoring = false;
        if (action.payload?.database) {
          state.database = action.payload.database;
        }
      })
      .addCase(restoreDatabaseData.rejected, (state) => {
        state.restoring = false;
      });
  },
});

export const selectDashboard = (state) => state.dashboard;
export default dashboardSlice.reducer;
