import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { STORAGE_KEYS, loadFromStorage } from '../../utils/storage';

const persistedAuth = loadFromStorage(STORAGE_KEYS.AUTH, {
  user: null,
  isAuthenticated: false,
});

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, name }, { rejectWithValue }) => {
    const cleanEmail = (email || '').trim();
    const cleanPassword = (password || '').trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return rejectWithValue('Please enter a valid email address.');
    }
    if (cleanPassword.length < 4) {
      return rejectWithValue('Password must be at least 4 characters.');
    }

    await new Promise((resolve) => setTimeout(resolve, 250));

    return {
      id: `usr-${Date.now()}`,
      name: (name || cleanEmail.split('@')[0]).trim(),
      email: cleanEmail,
    };
  }
);

const initialState = {
  user: persistedAuth?.user || null,
  isAuthenticated: Boolean(persistedAuth?.isAuthenticated && persistedAuth?.user),
  status: 'idle',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Login failed.';
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
