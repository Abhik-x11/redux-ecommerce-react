import { beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { createAppStore } from '../store';
import {
  clearActionLogs,
  getActionLogs,
} from '../middleware/analyticsMiddleware';
import {
  selectAllProducts,
  selectCartTotals,
  selectFilteredProducts,
} from '../selectors';
import { loginUser, logout } from '../slices/authSlice';
import {
  addToCart,
  applyPromoCode,
  clearCart,
  removeFromCart,
  updateQuantity,
} from '../slices/cartSlice';
import { placeOrder } from '../slices/ordersSlice';
import { setCategory, setSearchQuery, setSortBy } from '../slices/preferencesSlice';
import { fetchProducts } from '../slices/productsSlice';

vi.mock('axios');

const MOCK_PRODUCTS = [
  {
    id: 1,
    title: 'Fjallraven Backpack',
    price: 100,
    category: "men's clothing",
    description: 'Durable everyday backpack',
    image: 'https://example.com/bag.png',
    rating: { rate: 4.2, count: 120 },
  },
  {
    id: 2,
    title: 'Gold Ring',
    price: 200,
    category: 'jewelery',
    description: 'Classic gold ring',
    image: 'https://example.com/ring.png',
    rating: { rate: 4.8, count: 80 },
  },
  {
    id: 3,
    title: 'USB-C SSD 1TB',
    price: 80,
    category: 'electronics',
    description: 'Fast portable storage',
    image: 'https://example.com/ssd.png',
    rating: { rate: 4.6, count: 210 },
  },
];

describe('Redux Toolkit Store (Assignment 12)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearActionLogs();
  });

  it('normalizes fetched products via createEntityAdapter and handles async states', async () => {
    axios.get.mockResolvedValueOnce({ data: MOCK_PRODUCTS });
    const store = createAppStore();

    expect(store.getState().products.status).toBe('idle');

    const promise = store.dispatch(fetchProducts());
    expect(store.getState().products.status).toBe('loading');

    await promise;
    const state = store.getState();
    expect(state.products.status).toBe('succeeded');
    expect(selectAllProducts(state)).toHaveLength(3);
    expect(state.products.entities[2].title).toBe('Gold Ring');
  });

  it('handles rejected fetchProducts API failures cleanly', async () => {
    axios.get.mockRejectedValueOnce(new Error('Network down'));
    const store = createAppStore();

    await store.dispatch(fetchProducts());
    const state = store.getState();
    expect(state.products.status).toBe('failed');
    expect(state.products.error).toContain('Network down');
  });

  it('filters and sorts products via memoized selectors', async () => {
    axios.get.mockResolvedValueOnce({ data: MOCK_PRODUCTS });
    const store = createAppStore();
    await store.dispatch(fetchProducts());

    store.dispatch(setCategory('electronics'));
    expect(selectFilteredProducts(store.getState())).toHaveLength(1);

    store.dispatch(setCategory('all'));
    store.dispatch(setSearchQuery('gold'));
    expect(selectFilteredProducts(store.getState())[0].id).toBe(2);

    store.dispatch(setSearchQuery(''));
    store.dispatch(setSortBy('price-asc'));
    const sortedPrices = selectFilteredProducts(store.getState()).map((p) => p.price);
    expect(sortedPrices).toEqual([80, 100, 200]);
  });

  it('manages cart quantities and computes subtotal, discount, tax, and final price', () => {
    const store = createAppStore();

    store.dispatch(addToCart({ product: MOCK_PRODUCTS[0], quantity: 2 }));
    store.dispatch(addToCart({ product: MOCK_PRODUCTS[2], quantity: 1 }));

    let totals = selectCartTotals(store.getState());
    expect(totals.itemCount).toBe(3);
    expect(totals.subtotal).toBe(280);
    // Auto 5% discount for $150+ when no promo code applied
    expect(totals.discountAmount).toBe(14);
    expect(totals.tax).toBe(21.28);
    expect(totals.finalPrice).toBe(287.28);

    store.dispatch(applyPromoCode('SAVE10'));
    totals = selectCartTotals(store.getState());
    expect(totals.discountAmount).toBe(28);
    expect(totals.tax).toBe(20.16);
    expect(totals.finalPrice).toBe(272.16);

    store.dispatch(updateQuantity({ id: 1, quantity: 1 }));
    store.dispatch(removeFromCart(3));
    expect(selectCartTotals(store.getState()).itemCount).toBe(1);

    store.dispatch(clearCart());
    expect(selectCartTotals(store.getState()).itemCount).toBe(0);
  });

  it('handles simulated authentication, async checkout, and custom analytics middleware', async () => {
    const store = createAppStore();

    await store.dispatch(loginUser({ name: 'Abhik', email: 'abhik@test.com', password: 'secret' }));
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user.name).toBe('Abhik');

    store.dispatch(addToCart({ product: MOCK_PRODUCTS[0], quantity: 1 }));
    const totals = selectCartTotals(store.getState());

    await store.dispatch(
      placeOrder({
        customer: { fullName: 'Abhik', address: '10 Park St', city: 'Kolkata' },
        items: store.getState().cart.items,
        totals,
      })
    );

    expect(store.getState().orders.status).toBe('succeeded');
    expect(store.getState().orders.latestOrder.status).toBe('Confirmed');
    expect(store.getState().orders.history).toHaveLength(1);

    // Custom middleware recorded dispatched sync + async actions
    const logs = getActionLogs();
    expect(logs.some((l) => l.type === 'auth/loginUser/fulfilled')).toBe(true);
    expect(logs.some((l) => l.type === 'orders/placeOrder/fulfilled')).toBe(true);

    store.dispatch(logout());
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });
});
