import { configureStore } from '@reduxjs/toolkit';
import { analyticsAndPersistenceMiddleware } from './middleware/analyticsMiddleware';
import authReducer from './slices/authSlice';
import cartReducer from './slices/cartSlice';
import ordersReducer from './slices/ordersSlice';
import preferencesReducer from './slices/preferencesSlice';
import productsReducer from './slices/productsSlice';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer,
      preferences: preferencesReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(analyticsAndPersistenceMiddleware),
  });
}

export const store = createAppStore();
