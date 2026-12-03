import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api.js';
import { notify } from './uiSlice.js';

export const fetchHomepageCatalog = createAsyncThunk(
  'products/fetchHomepage',
  async (_, { rejectWithValue }) => {
    try {
      const [newRes, bestRes, specialRes, allRes] = await Promise.all([
        apiRequest('/products?newArrivals=true&limit=16'),
        apiRequest('/products?sort=bestselling&limit=16'),
        apiRequest('/products?flashDeals=true&limit=16'),
        apiRequest('/products?page=1&limit=24'),
      ]);
      return {
        newArrivals: newRes.products || [],
        bestSellers: bestRes.products || [],
        specialOffers: specialRes.products || [],
        allProducts: allRes.products || [],
        allProductsPagination: allRes.pagination || { page: 1, pages: 1, total: 0 },
        totalCatalogCount: allRes.pagination?.total || (allRes.products || []).length,
        categories: allRes.categories || newRes.categories || [],
        brands: allRes.brands || [],
        colors: allRes.colors || [],
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchArchiveProducts = createAsyncThunk(
  'products/fetchArchive',
  async ({ category = 'All', page = 1, limit = 24, append = false } = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      if (category && category !== 'All') qs.set('category', category);
      qs.set('page', String(page));
      qs.set('limit', String(limit));
      const res = await apiRequest(`/products?${qs.toString()}`);
      return {
        products: res.products || [],
        pagination: res.pagination || { page, pages: 1, total: 0 },
        category,
        append,
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchProducts = createAsyncThunk(
  'products/fetchCatalog',
  async (params = {}, { rejectWithValue }) => {
    try {
      const qs = new URLSearchParams();
      if (params.search) qs.set('search', params.search);
      if (params.category && params.category !== 'all') qs.set('category', params.category);
      if (params.brand && params.brand !== 'all') qs.set('brand', params.brand);
      if (params.color && params.color !== 'all') qs.set('color', params.color);
      if (params.sort) qs.set('sort', params.sort);
      if (params.inStock) qs.set('inStock', 'true');
      if (params.flashDeals) qs.set('flashDeals', 'true');
      if (params.newArrivals) qs.set('newArrivals', 'true');
      if (params.minPrice !== undefined && params.minPrice !== '') qs.set('minPrice', String(params.minPrice));
      if (params.maxPrice !== undefined && params.maxPrice !== '') qs.set('maxPrice', String(params.maxPrice));
      if (params.minRating) qs.set('minRating', String(params.minRating));
      qs.set('page', String(params.page || 1));
      qs.set('limit', String(params.limit || 16));
      return await apiRequest(`/products?${qs.toString()}`);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await apiRequest(`/products/${id}`);
      return res.product;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const submitProductReview = createAsyncThunk(
  'products/submitReview',
  async ({ productId, rating, comment }, { dispatch, rejectWithValue }) => {
    try {
      const res = await apiRequest(`/products/${productId}/reviews`, {
        method: 'POST',
        body: { rating, comment },
      });
      dispatch(notify(res.message));
      return res.product;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    newArrivals: [],
    bestSellers: [],
    specialOffers: [],
    allProducts: [],
    allProductsPagination: { page: 1, pages: 1, total: 0 },
    totalCatalogCount: 0,
    archiveLoading: false,
    homeLoading: false,
    items: [],
    categories: [],
    brands: [],
    colors: [],
    pagination: { page: 1, pages: 1, total: 0 },
    loading: false,
    error: '',
    currentProduct: null,
    detailLoading: false,
    detailError: '',
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomepageCatalog.pending, (state) => {
        state.homeLoading = true;
      })
      .addCase(fetchHomepageCatalog.fulfilled, (state, action) => {
        state.newArrivals = action.payload.newArrivals;
        state.bestSellers = action.payload.bestSellers;
        state.specialOffers = action.payload.specialOffers;
        state.allProducts = action.payload.allProducts;
        state.allProductsPagination = action.payload.allProductsPagination;
        state.totalCatalogCount = action.payload.totalCatalogCount;
        state.categories = action.payload.categories;
        state.brands = action.payload.brands;
        state.colors = action.payload.colors;
        state.homeLoading = false;
      })
      .addCase(fetchHomepageCatalog.rejected, (state) => {
        state.homeLoading = false;
      })
      .addCase(fetchArchiveProducts.pending, (state) => {
        state.archiveLoading = true;
      })
      .addCase(fetchArchiveProducts.fulfilled, (state, action) => {
        const { products, pagination, append, category } = action.payload;
        if (append) {
          const seen = new Set(state.allProducts.map((p) => p._id));
          const fresh = products.filter((p) => !seen.has(p._id));
          state.allProducts = [...state.allProducts, ...fresh];
        } else {
          state.allProducts = products;
        }
        state.allProductsPagination = pagination;
        if (category === 'All' && pagination.total > 0) {
          state.totalCatalogCount = pagination.total;
        }
        state.archiveLoading = false;
      })
      .addCase(fetchArchiveProducts.rejected, (state) => {
        state.archiveLoading = false;
      })
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = '';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.items = action.payload.products || [];
        state.categories = action.payload.categories || [];
        state.brands = action.payload.brands || [];
        state.colors = action.payload.colors || [];
        state.pagination = action.payload.pagination || { page: 1, pages: 1, total: 0 };
        state.loading = false;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.error = action.payload || 'Could not load products.';
        state.loading = false;
      })
      .addCase(fetchProductById.pending, (state) => {
        state.detailLoading = true;
        state.detailError = '';
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.currentProduct = action.payload;
        state.detailLoading = false;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.currentProduct = null;
        state.detailError = action.payload || 'Product not found.';
        state.detailLoading = false;
      })
      .addCase(submitProductReview.fulfilled, (state, action) => {
        state.currentProduct = action.payload;
      });
  },
});

export const selectProductsState = (state) => state.products;
export default productsSlice.reducer;
