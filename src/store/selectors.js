import { createSelector } from '@reduxjs/toolkit';
import { productsAdapter } from './slices/productsSlice';

const adapterSelectors = productsAdapter.getSelectors((state) => state.products);

export const selectAllProducts = adapterSelectors.selectAll;
export const selectProductById = adapterSelectors.selectById;
export const selectProductsTotal = adapterSelectors.selectTotal;

export const selectProductsStatus = (state) => state.products.status;
export const selectProductsError = (state) => state.products.error;
export const selectDetailStatus = (state) => state.products.detailStatus;
export const selectDetailError = (state) => state.products.detailError;

export const selectPreferences = (state) => state.preferences;
export const selectCartItems = (state) => state.cart.items;
export const selectPromoCode = (state) => state.cart.promoCode;
export const selectAuth = (state) => state.auth;
export const selectOrders = (state) => state.orders;

export const selectCategories = createSelector([selectAllProducts], (products) => {
  const unique = new Set(products.map((p) => p.category).filter(Boolean));
  return Array.from(unique).sort();
});

export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectPreferences],
  (products, prefs) => {
    const query = (prefs.searchQuery || '').trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (prefs.category !== 'all' && product.category !== prefs.category) return false;
      if (Number(product.price) > prefs.maxPrice) return false;
      if (query) {
        const matchTitle = product.title.toLowerCase().includes(query);
        const matchDesc = (product.description || '').toLowerCase().includes(query);
        const matchCat = (product.category || '').toLowerCase().includes(query);
        if (!matchTitle && !matchDesc && !matchCat) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (prefs.sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (prefs.sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (prefs.sortBy === 'rating-desc') {
      sorted.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
    }
    return sorted;
  }
);

const TAX_RATE = 0.08;

export const selectCartTotals = createSelector(
  [selectCartItems, selectPromoCode],
  (items, promoCode) => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    let discountRate = 0;
    let discountLabel = '';

    if (promoCode === 'SAVE10') {
      discountRate = 0.1;
      discountLabel = 'Promo SAVE10 (10% off)';
    } else if (promoCode === 'WELCOME15') {
      discountRate = 0.15;
      discountLabel = 'Promo WELCOME15 (15% off)';
    } else if (subtotal >= 150) {
      discountRate = 0.05;
      discountLabel = 'Auto-discount (5% off orders $150+)';
    }

    const discountAmount = Math.round(subtotal * discountRate * 100) / 100;
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const tax = Math.round(taxableAmount * TAX_RATE * 100) / 100;
    const finalPrice = Math.round((taxableAmount + tax) * 100) / 100;

    return {
      itemCount,
      subtotal: Math.round(subtotal * 100) / 100,
      discountRate,
      discountLabel,
      discountAmount,
      tax,
      finalPrice,
    };
  }
);
