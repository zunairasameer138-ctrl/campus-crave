// Saves the favourite items on the device (AsyncStorage).
// On the website AsyncStorage uses the browser's localStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'campus-crave-favorites';

// Returns an array of item ids, like ['1', '4']
export async function loadFavorites() {
  try {
    const text = await AsyncStorage.getItem(KEY);
    return text ? JSON.parse(text) : [];
  } catch (error) {
    return []; // if reading fails, just start with no favourites
  }
}

export async function saveFavorites(ids) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(ids));
  } catch (error) {
    // ignore: favourites are a nice-to-have, the app must not crash
  }
}
