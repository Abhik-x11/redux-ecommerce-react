import { createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, loadFromStorage } from '../../utils/storage';

const persistedPrefs = loadFromStorage(STORAGE_KEYS.PREFERENCES, {});

const initialState = {
  category: persistedPrefs?.category || 'all',
  searchQuery: persistedPrefs?.searchQuery || '',
  sortBy: persistedPrefs?.sortBy || 'featured',
  maxPrice: typeof persistedPrefs?.maxPrice === 'number' ? persistedPrefs.maxPrice : 1000,
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setCategory(state, action) {
      state.category = action.payload;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setSortBy(state, action) {
      state.sortBy = action.payload;
    },
    setMaxPrice(state, action) {
      state.maxPrice = Number(action.payload) || 1000;
    },
    resetFilters(state) {
      state.category = 'all';
      state.searchQuery = '';
      state.sortBy = 'featured';
      state.maxPrice = 1000;
    },
  },
});

export const {
  setCategory,
  setSearchQuery,
  setSortBy,
  setMaxPrice,
  resetFilters,
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
