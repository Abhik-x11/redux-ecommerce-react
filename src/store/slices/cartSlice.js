import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, loadFromStorage } from '../../utils/storage';

const persistedCart = loadFromStorage(STORAGE_KEYS.CART, {
  items: [],
  promoCode: '',
});

const initialState = {
  items: Array.isArray(persistedCart?.items) ? persistedCart.items : [],
  promoCode: typeof persistedCart?.promoCode === 'string' ? persistedCart.promoCode : '',
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload;
      if (!product || !product.id) return;
      const qtyToAdd = Math.max(1, Number(quantity) || 1);
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += qtyToAdd;
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: Number(product.price),
          image: product.image,
          category: product.category,
          quantity: qtyToAdd,
        });
      }
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const nextQty = Number(quantity);
      if (Number.isNaN(nextQty)) return;
      if (nextQty <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
        return;
      }
      const target = state.items.find((item) => item.id === id);
      if (target) {
        target.quantity = nextQty;
      }
    },
    removeFromCart(state, action) {
      const id = action.payload;
      state.items = state.items.filter((item) => item.id !== id);
    },
    applyPromoCode(state, action) {
      state.promoCode = String(action.payload || '').trim().toUpperCase();
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = '';
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyPromoCode,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
