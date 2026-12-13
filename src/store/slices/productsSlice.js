import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

const FAKE_STORE_URL = 'https://fakestoreapi.com/products';

export const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
});

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(FAKE_STORE_URL, { timeout: 10000 });
      if (!Array.isArray(response.data)) {
        return rejectWithValue('Unexpected response format from Fake Store API.');
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          'Failed to fetch products from Fake Store API.'
      );
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${FAKE_STORE_URL}/${productId}`, { timeout: 10000 });
      if (!response.data || !response.data.id) {
        return rejectWithValue('Product not found.');
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.message || `Failed to load product #${productId}.`
      );
    }
  }
);

const initialState = productsAdapter.getInitialState({
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  detailStatus: 'idle',
  detailError: null,
  lastFetchedAt: null,
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        productsAdapter.setAll(state, action.payload);
        state.lastFetchedAt = new Date().toISOString();
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Unable to load products.';
      })
      .addCase(fetchProductById.pending, (state) => {
        state.detailStatus = 'loading';
        state.detailError = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        productsAdapter.upsertOne(state, action.payload);
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.detailError =
          action.payload || action.error?.message || 'Unable to load product details.';
      });
  },
});

export default productsSlice.reducer;
