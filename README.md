# NovaCart — Assignment 12: Redux Toolkit E-Commerce Application

A full-featured React E-Commerce application built strictly with **Redux Toolkit** (`configureStore`, `createSlice`, `createAsyncThunk`, `createEntityAdapter`, `createSelector`, custom middleware) and **React Router**, backed by the **Fake Store API** (`https://fakestoreapi.com/products`).

## Redux Toolkit Concepts Implemented

- **`configureStore()`**: Centralized store configuration in `src/store/store.js`.
- **`createEntityAdapter()`**: Normalizes product entities in `src/store/slices/productsSlice.js`.
- **`createAsyncThunk()` & `extraReducers`**: Async product fetching (`fetchProducts`, `fetchProductById`), simulated login (`loginUser`), and async checkout (`placeOrder`) with `pending`, `fulfilled`, and `rejected` states.
- **`createSlice()`**: Manages `products`, `cart`, `auth`, `orders`, and `preferences`.
- **Memoized Selectors (`createSelector`)**: Computes filtered/sorted products, unique categories, and cart totals (subtotal, discounts, 8% tax, final price) in `src/store/selectors.js`.
- **Custom Middleware**: `analyticsAndPersistenceMiddleware` in `src/store/middleware/analyticsMiddleware.js` logs action analytics (viewable via the **Redux Log** drawer) and persists cart, preferences, auth session, and orders to `localStorage`.
- **Protected Routes**: `/checkout` and `/orders` redirect unauthenticated users to `/login`.
- **Automated Tests**: Vitest suite in `src/store/__tests__/store.test.js` covering reducers, selectors, middleware, and async thunks.

## Scripts

```bash
npm install
npm run dev     # Start Vite dev server
npm test        # Run Vitest unit & async flow tests
npm run build   # Production build
```
