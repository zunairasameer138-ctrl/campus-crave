// Saves guest favorites and the draft cart locally with AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'campus-crave-favorites';
const CART_KEY = 'campus-crave-cart';

// Returns an array of item ids, like ['1', '4']
export async function loadFavorites() {
  const text = await AsyncStorage.getItem(KEY);
  if (!text) return [];

  const ids = JSON.parse(text);
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) {
    throw new Error('Saved favorites data is invalid.');
  }
  return [...new Set(ids)];
}

export async function saveFavorites(ids) {
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) {
    throw new Error('Favorites must be an array of item IDs.');
  }
  await AsyncStorage.setItem(KEY, JSON.stringify([...new Set(ids)]));
}

export async function loadCart() {
  const text = await AsyncStorage.getItem(CART_KEY);
  if (!text) return {};

  const cart = JSON.parse(text);
  if (!cart || typeof cart !== 'object' || Array.isArray(cart)) {
    throw new Error('Saved cart data is invalid.');
  }

  return Object.fromEntries(
    Object.entries(cart).filter(
      ([id, quantity]) => id.length > 0 && Number.isSafeInteger(quantity) && quantity > 0,
    ),
  );
}

export async function saveCart(quantities) {
  if (!quantities || typeof quantities !== 'object' || Array.isArray(quantities)) {
    throw new Error('Cart data must be an item quantity map.');
  }

  const cart = Object.fromEntries(
    Object.entries(quantities).filter(
      ([id, quantity]) => id.length > 0 && Number.isSafeInteger(quantity) && quantity > 0,
    ),
  );
  await AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
}
