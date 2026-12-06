// Home screen = landing page + menu + order (Assignment Q1, Q3).
// The whole page is ONE FlatList: the hero is its header, the order summary is its footer.
import { useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors, MAX_WIDTH } from '../constants/theme';
import { CATEGORIES, MENU } from '../data/menu';
import { loadFavorites, saveFavorites } from '../utils/storage';
import NavBar from '../components/NavBar';
import Hero from '../components/Hero';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import MenuCard from '../components/MenuCard';
import OrderSummary from '../components/OrderSummary';
import Toast from '../components/Toast';
import Footer from '../components/Footer';

export default function HomeScreen() {
  // ---------- state ----------
  const [count, setCount] = useState(0);          // total number of items in the order
  const [total, setTotal] = useState(0);          // total price in Rs.
  const [quantities, setQuantities] = useState({}); // { itemId: quantity }
  const [favorites, setFavorites] = useState([]); // [itemId, ...]
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All Items');
  const [message, setMessage] = useState('');

  const listRef = useRef(null);
  const heroHeight = useRef(0);
  const messageTimer = useRef(null);
  const { width } = useWindowDimensions();

  // 1 column on phones, 2 on tablets, 3 on desktop
  const numColumns = width >= 1000 ? 3 : width >= 600 ? 2 : 1;

  // ---------- load saved favourites once ----------
  useEffect(() => {
    loadFavorites().then(setFavorites);
  }, []);

  // ---------- which cards to show ----------
  const visibleItems = MENU.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.trim().toLowerCase());
    let matchesCategory = true;
    if (category === 'Favorites') matchesCategory = favorites.includes(item.id);
    else if (category !== 'All Items') matchesCategory = item.category === category;
    return matchesSearch && matchesCategory;
  });

  // lines for the order summary
  const orderLines = MENU.filter((item) => quantities[item.id]).map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: quantities[item.id],
  }));

  // ---------- handlers ----------
  function showMessage(text) {
    setMessage(text);
    clearTimeout(messageTimer.current);
    messageTimer.current = setTimeout(() => setMessage(''), 1800);
  }

  function addOne(item) {
    setQuantities({ ...quantities, [item.id]: (quantities[item.id] || 0) + 1 });
    setCount(count + 1);
    setTotal(total + item.price);
  }

  // Tapping a card adds that item to the order (Assignment Q3)
  function handleAdd(item) {
    addOne(item);
    showMessage(`Added ${item.name}`);
  }

  function handleIncrease(id) {
    addOne(MENU.find((item) => item.id === id));
  }

  function handleDecrease(id) {
    const item = MENU.find((menuItem) => menuItem.id === id);
    const current = quantities[id] || 0;
    if (current === 0) return; // never go below zero

    const updated = { ...quantities };
    if (current === 1) delete updated[id]; // quantity reached zero: remove the item
    else updated[id] = current - 1;

    setQuantities(updated);
    setCount(count - 1);
    setTotal(total - item.price);
  }

  // Clear Order button (Assignment Q3): everything back to zero
  function handleClear() {
    setQuantities({});
    setCount(0);
    setTotal(0);
  }

  function handleToggleFavorite(id) {
    const updated = favorites.includes(id)
      ? favorites.filter((favId) => favId !== id)
      : [...favorites, id];
    setFavorites(updated);
    saveFavorites(updated);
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
          {MENU.length} {MENU.length === 1 ? 'item' : 'items'} on the menu
        </Text>
        <SearchBar value={search} onChangeText={setSearch} onClear={handleClearSearch} />
        <CategoryFilter categories={CATEGORIES} selected={category} onSelect={setCategory} />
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
              onToggleFavorite={() => handleToggleFavorite(item.id)}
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
  empty: { textAlign: 'center', fontSize: 18, color: colors.muted, paddingVertical: 40 },
});
