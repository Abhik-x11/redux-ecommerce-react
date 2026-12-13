import { STORAGE_KEYS, saveToStorage } from '../../utils/storage';

const MAX_LOGS = 40;
let actionLogs = [];
const listeners = new Set();

export function getActionLogs() {
  return actionLogs;
}

export function clearActionLogs() {
  actionLogs = [];
  listeners.forEach((fn) => fn(actionLogs));
}

export function subscribeActionLogs(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const analyticsAndPersistenceMiddleware = (storeApi) => (next) => (action) => {
  const start = performance.now ? performance.now() : Date.now();
  const result = next(action);
  const end = performance.now ? performance.now() : Date.now();

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: action.type,
    timestamp: new Date().toLocaleTimeString(),
    durationMs: Math.max(0, Math.round((end - start) * 100) / 100),
    isAsync:
      action.type.endsWith('/pending') ||
      action.type.endsWith('/fulfilled') ||
      action.type.endsWith('/rejected'),
  };

  actionLogs = [entry, ...actionLogs].slice(0, MAX_LOGS);
  listeners.forEach((fn) => fn(actionLogs));

  const state = storeApi.getState();

  if (action.type.startsWith('cart/')) {
    saveToStorage(STORAGE_KEYS.CART, {
      items: state.cart.items,
      promoCode: state.cart.promoCode,
    });
  } else if (action.type.startsWith('preferences/')) {
    saveToStorage(STORAGE_KEYS.PREFERENCES, state.preferences);
  } else if (action.type.startsWith('auth/')) {
    saveToStorage(STORAGE_KEYS.AUTH, {
      user: state.auth.user,
      isAuthenticated: state.auth.isAuthenticated,
    });
  } else if (action.type.startsWith('orders/')) {
    saveToStorage(STORAGE_KEYS.ORDERS, {
      history: state.orders.history,
    });
  }

  return result;
};
