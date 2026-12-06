// Home screen = landing page + menu + order (Assignment Q1, Q3).
// The whole page is ONE FlatList: the hero is its header, the order summary is its footer.
import { useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, MAX_WIDTH } from '../constants/theme';
import { CATEGORIES, MENU } from '../data/menu';
import { fetchMenuData } from '../data/menuService';
import { clearCart, decrementCart, incrementCart, summarizeCart } from '../utils/cart';
import { loadUserFavorites, saveUserFavorite, toggleFavoriteId } from '../utils/favorites';
import { loadCart, loadFavorites, saveCart, saveFavorites } from '../utils/storage';
import { supabase } from '../lib/supabase';
import NavBar from '../components/NavBar';
import Hero from '../components/Hero';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import MenuCard from '../components/MenuCard';
import OrderSummary from '../components/OrderSummary';
import Toast from '../components/Toast';
import Footer from '../components/Footer';

export default function HomeScreen() {
  const router = useRouter();
  // ---------- state ----------
  const [quantities, setQuantities] = useState({}); // { itemId: quantity }
  const [cartReady, setCartReady] = useState(false);
  const [favorites, setFavorites] = useState([]); // [itemId, ...]
  const [authUserId, setAuthUserId] = useState(undefined);
  const [authReady, setAuthReady] = useState(false);
  const [favoritesReady, setFavoritesReady] = useState(false);
  const [favoriteError, setFavoriteError] = useState('');
  const [menu, setMenu] = useState(MENU);
  const [categories, setCategories] = useState(CATEGORIES);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState('');
  const [menuWarning, setMenuWarning] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Items');
  const [message, setMessage] = useState('');

  const listRef = useRef(null);
  const heroHeight = useRef(0);
  const messageTimer = useRef(null);
  const authUserIdRef = useRef(undefined);
  const favoritesRef = useRef([]);
  const pendingFavoritesRef = useRef(new Set());
  const cartSaveQueueRef = useRef(Promise.resolve());
  const favoritesSaveQueueRef = useRef(Promise.resolve());
  const { width } = useWindowDimensions();

  // 1 column on phones, 2 on tablets, 3 on desktop
  const numColumns = width >= 1000 ? 3 : width >= 600 ? 2 : 1;

  function replaceFavorites(nextFavorites) {
    favoritesRef.current = nextFavorites;
    setFavorites(nextFavorites);
  }

  function updateAuthUser(nextUserId) {
    if (authUserIdRef.current !== nextUserId) {
      authUserIdRef.current = nextUserId;
      replaceFavorites([]);
      setFavoritesReady(false);
      setFavoriteError('');
    }
    setAuthUserId(nextUserId);
    setAuthReady(true);
  }

  // ---------- load the saved cart ----------
  useEffect(() => {
    let isMounted = true;

    loadCart()
      .then((savedCart) => {
        if (isMounted) setQuantities(savedCart);
      })
      .catch((error) => {
        if (isMounted) {
          showMessage(`Could not load your saved order: ${error.message}`);
        }
      })
      .finally(() => {
        if (isMounted) setCartReady(true);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    const savedQuantities = quantities;
    cartSaveQueueRef.current = cartSaveQueueRef.current
      .catch(() => {})
      .then(() => saveCart(savedQuantities))
      .catch((error) => {
        showMessage(`Could not save your order: ${error.message}`);
      });
  }, [cartReady, quantities]);

  // ---------- follow the current Supabase auth session ----------
  useEffect(() => {
    let isMounted = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) updateAuthUser(session?.user?.id ?? null);
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted || authUserIdRef.current !== undefined) return;
        if (error) {
          setFavoriteError(`Could not check the account session: ${error.message}`);
          setAuthReady(true);
          return;
        }
        updateAuthUser(data.session?.user?.id ?? null);
      })
      .catch((error) => {
        if (isMounted && authUserIdRef.current === undefined) {
          setFavoriteError(`Could not check the account session: ${error.message}`);
          setAuthReady(true);
        }
      });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // ---------- load local guest favorites or RLS-protected account favorites ----------
  useEffect(() => {
    if (!authReady || authUserId === undefined || (authUserId && isLoadingMenu)) return;
    let isMounted = true;
    setFavoritesReady(false);
    setFavoriteError('');

    async function loadCurrentFavorites() {
      try {
        const savedFavorites = authUserId
          ? await loadUserFavorites(supabase, authUserId, menu)
          : await loadFavorites();
        if (isMounted) replaceFavorites(savedFavorites);
      } catch (error) {
        if (isMounted) {
          setFavoriteError(error.message);
          replaceFavorites([]);
          showMessage(`Could not load favorites: ${error.message}`);
        }
      } finally {
        if (isMounted) setFavoritesReady(true);
      }
    }

    loadCurrentFavorites();
    return () => {
      isMounted = false;
    };
  }, [authReady, authUserId, isLoadingMenu, menu]);

  useEffect(() => {
    if (!authReady || authUserId !== null || !favoritesReady) return;
    const savedFavorites = favorites;
    favoritesSaveQueueRef.current = favoritesSaveQueueRef.current
      .catch(() => {})
      .then(() => saveFavorites(savedFavorites))
      .catch((error) => {
        showMessage(`Could not save favorites on this device: ${error.message}`);
      });
  }, [authReady, authUserId, favorites, favoritesReady]);

  useEffect(() => {
    let isMounted = true;

    async function loadMenu() {
      try {
        const result = await fetchMenuData();
        if (isMounted) {
          setMenu(result.menu);
          setCategories(result.categories);
          setMenuError('');
          setMenuWarning(result.warning);
        }
      } catch (error) {
        if (isMounted) {
          setMenuError(
            error instanceof Error ? error.message : 'An unexpected menu loading error occurred.',
          );
        }
      } finally {
        if (isMounted) setIsLoadingMenu(false);
      }
    }

    loadMenu();
    return () => {
      isMounted = false;
    };
  }, []);

  // ---------- which cards to show ----------
  const visibleItems = menu.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.trim().toLowerCase());
    let matchesCategory = true;
    if (category === 'Favorites') matchesCategory = favorites.includes(item.id);
    else if (category !== 'All Items') matchesCategory = item.category === category;
    return matchesSearch && matchesCategory;
  });

  const { orderLines, count, total } = summarizeCart(menu, quantities);

  // ---------- handlers ----------
  function showMessage(text) {
    setMessage(text);
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(''), 1800);
  }

  function addOne(item) {
    setQuantities((current) => incrementCart(current, item.id));
  }

  // Tapping a card adds that item to the order (Assignment Q3)
  function handleAdd(item) {
    if (!cartReady) {
      showMessage('Loading your saved order...');
      return;
    }
    addOne(item);
    showMessage(`Added ${item.name}`);
  }

  function handleIncrease(id) {
    if (!cartReady) return;
    if (menu.some((item) => item.id === id)) {
      setQuantities((current) => incrementCart(current, id));
    }
  }

  function handleDecrease(id) {
    if (!cartReady) return;
    setQuantities((current) => decrementCart(current, id));
  }

  // Clear Order button (Assignment Q3): everything back to zero
  function handleClear() {
    if (!cartReady) return;
    setQuantities(clearCart());
  }

  async function handleToggleFavorite(item) {
    const id = String(item.id);
    if (pendingFavoritesRef.current.has(id)) return;
    if (!authReady || authUserId === undefined || !favoritesReady) {
      showMessage(favoriteError || 'Favorites are still loading.');
      return;
    }
    if (favoriteError && authUserId !== null) {
      showMessage(`Favorites are unavailable: ${favoriteError}`);
      return;
    }
    if (authUserId && !item.databaseId) {
      showMessage('This menu item is not available in Supabase yet.');
      return;
    }

    const wasFavorite = favoritesRef.current.includes(id);
    pendingFavoritesRef.current.add(id);
    replaceFavorites(toggleFavoriteId(favoritesRef.current, id));

    try {
      if (authUserId) {
        await saveUserFavorite(supabase, authUserId, item, !wasFavorite);
      }
    } catch (error) {
      if (authUserIdRef.current === authUserId) {
        replaceFavorites(wasFavorite
          ? [...favoritesRef.current, id]
          : favoritesRef.current.filter((favoriteId) => favoriteId !== id));
      }
      showMessage(error.message);
    } finally {
      pendingFavoritesRef.current.delete(id);
    }
  }

  function handleClearSearch() {
    setSearch('');
  }

  // ---------- navigation helpers (scroll the page) ----------
  function handleHomePress() {
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }
  function handleMenuPress() {
    listRef.current?.scrollToOffset({ offset: heroHeight.current, animated: true });
  }
  function handleOrderPress() {
    listRef.current?.scrollToEnd({ animated: true });
  }
  function handleOrdersPress() {
    router.push('/orders');
  }
  // ---------- pieces of the page ----------
  const header = (
    <View>
      <View onLayout={(event) => (heroHeight.current = event.nativeEvent.layout.height)}>
        <Hero
          onExplorePress={handleMenuPress}
          onOrderPress={handleOrderPress}
        />
      </View>

      <View style={styles.menuHeader}>
        <Text style={styles.cafeName}>Campus Crave Menu</Text>
        {/* Assignment Q1: the count comes from the length of the array */}
        <Text style={styles.count}>
          {menu.length} {menu.length === 1 ? 'item' : 'items'} on the menu
        </Text>
        {isLoadingMenu ? (
          <Text style={styles.menuStatus}>Loading menu...</Text>
        ) : menuError ? (
          <Text style={styles.menuStatus}>
            Could not load the Supabase menu. Showing saved menu. {menuError}
          </Text>
        ) : menuWarning ? (
          <Text style={styles.menuStatus}>{menuWarning}</Text>
        ) : null}
        <SearchBar value={search} onChangeText={setSearch} onClear={handleClearSearch} />
        <CategoryFilter categories={categories} selected={category} onSelect={setCategory} />
      </View>
    </View>
  );

  const footer = (
    <View>
      <OrderSummary
        orderLines={orderLines}
        count={count}
        total={total}
        onIncrease={handleIncrease}
        onDecrease={handleDecrease}
        onClear={handleClear}
        onStartOrdering={handleMenuPress}
        onCheckout={() => router.push('/checkout')}
      />
      <Footer />
    </View>
  );

  return (
    <View style={styles.screen}>
      <NavBar
        onHomePress={handleHomePress}
        onMenuPress={handleMenuPress}
        onOrderPress={handleOrderPress}
        onOrdersPress={handleOrdersPress}
        orderCount={count}
      />

      <FlatList
        ref={listRef}
        key={numColumns} // FlatList needs a new key when numColumns changes
        data={visibleItems}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ flex: 1 / numColumns }}>
            <MenuCard
              name={item.name}
              price={item.price}
              details={item.details}
              image={item.image}
              onPress={() => handleAdd(item)}
              isFavorite={favorites.includes(item.id)}
              onToggleFavorite={() => handleToggleFavorite(item)}
            />
          </View>
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={<Text style={styles.empty}>No items found</Text>}
        ListFooterComponent={footer}
        contentContainerStyle={styles.content}
      />

      <Toast message={message} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 8,
    paddingBottom: 40,
  },
  menuHeader: { paddingHorizontal: 8, paddingTop: 12, paddingBottom: 8, gap: 12 },
  cafeName: { fontSize: 28, fontWeight: '800', color: colors.espresso },
  count: { fontSize: 16, fontWeight: '600', color: colors.caramel },
  menuStatus: { fontSize: 13, color: colors.muted },
  empty: { textAlign: 'center', fontSize: 18, color: colors.muted, paddingVertical: 40 },
});
