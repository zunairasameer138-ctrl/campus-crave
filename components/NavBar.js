// Top navigation: Home, Menu, About, My Order.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, MAX_WIDTH } from '../constants/theme';

export default function NavBar({
  onHomePress,
  onMenuPress,
  onOrderPress,
  onOrdersPress,
  orderCount = 0,
}) {
  const router = useRouter();

  function handleAboutPress() {
    router.push('/about');
  }

  return (
    <View style={styles.bar}>
      <View style={styles.inner}>
        <Text style={styles.brand}>Campus Crave</Text>
        <View style={styles.links}>
          <Pressable onPress={onHomePress}><Text style={styles.link}>Home</Text></Pressable>
          <Pressable onPress={onMenuPress}><Text style={styles.link}>Menu</Text></Pressable>
          <Pressable onPress={handleAboutPress}><Text style={styles.link}>About</Text></Pressable>
          <Pressable onPress={onOrdersPress}><Text style={styles.link}>Order History</Text></Pressable>
          <Pressable onPress={onOrderPress} style={styles.orderLink}>
            <Text style={styles.orderText}>My Order ({orderCount})</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.cream, borderBottomWidth: 1, borderBottomColor: colors.line },
  inner: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brand: { fontFamily: fonts.heading, fontSize: 24, fontWeight: '800', color: colors.caramel },
  links: { flexDirection: 'row', alignItems: 'center', gap: 18, flexWrap: 'wrap' },
  link: { fontSize: 16, fontWeight: '600', color: colors.espresso, paddingVertical: 8 },
  orderLink: {
    backgroundColor: colors.espresso,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  orderText: { color: colors.cream, fontWeight: '700' },
});
