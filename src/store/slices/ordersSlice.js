import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, loadFromStorage } from '../../utils/storage';

const persistedOrders = loadFromStorage(STORAGE_KEYS.ORDERS, {
  history: [],
});

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async ({ customer, items, totals }, { rejectWithValue }) => {
    if (!items || items.length === 0) {
      return rejectWithValue('Your cart is empty.');
    }
    if (!customer?.fullName?.trim() || !customer?.address?.trim() || !customer?.city?.trim()) {
      return rejectWithValue('Please fill in all required shipping details.');
    }

    await new Promise((resolve) => setTimeout(resolve, 350));

    return {
      orderId: `NC-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      customer: {
        fullName: customer.fullName.trim(),
        email: customer.email?.trim() || '',
        address: customer.address.trim(),
        city: customer.city.trim(),
        postalCode: customer.postalCode?.trim() || '',
      },
      items: items.map((item) => ({ ...item })),
      totals: { ...totals },
    };
  }
);

const initialState = {
  history: Array.isArray(persistedOrders?.history) ? persistedOrders.history : [],
  latestOrder: null,
  status: 'idle',
  error: null,
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearLatestOrder(state) {
      state.latestOrder = null;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.latestOrder = action.payload;
        state.history.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Checkout failed.';
      });
  },
});

export const { clearLatestOrder } = ordersSlice.actions;

export default ordersSlice.reducer;
