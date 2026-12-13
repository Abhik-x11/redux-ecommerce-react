export const STORAGE_KEYS = {
  CART: 'novacart_rtk_cart',
  PREFERENCES: 'novacart_rtk_preferences',
  AUTH: 'novacart_rtk_auth',
  ORDERS: 'novacart_rtk_orders',
};

export function loadFromStorage(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
