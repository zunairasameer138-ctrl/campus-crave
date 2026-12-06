// "My Order" section: the lines, the +/- buttons, Items, Total and Clear Order.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import { formatPrice } from '../utils/format';

// orderLines = [{ id, name, price, quantity }]
export default function OrderSummary({
  orderLines,
  count,
  total,
  onIncrease,
  onDecrease,
  onClear,
  onStartOrdering,
  onCheckout,
}) {
  return (
    <View style={styles.box}>
      <Text style={styles.heading}>My Order</Text>

      {orderLines.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🛍️</Text>
          <Text style={styles.emptyText}>Your order is empty. Pick something tasty!</Text>
          <Pressable style={styles.startButton} onPress={onStartOrdering}>
            <Text style={styles.startText}>Start Ordering</Text>
          </Pressable>
        </View>
      ) : (
        orderLines.map((line) => (
          <View key={line.id} style={styles.line}>
            <View style={styles.lineInfo}>
              <Text style={styles.lineName}>{line.name}</Text>
              <Text style={styles.linePrice}>
                {formatPrice(line.price)} each · Subtotal {formatPrice(line.price * line.quantity)}
              </Text>
            </View>
            <View style={styles.qty}>
              <Pressable style={styles.qtyButton} onPress={() => onDecrease(line.id)}>
                <Text style={styles.qtyText}>−</Text>
              </Pressable>
              <Text style={styles.qtyNumber}>{line.quantity}</Text>
              <Pressable style={styles.qtyButton} onPress={() => onIncrease(line.id)}>
                <Text style={styles.qtyText}>+</Text>
              </Pressable>
            </View>
          </View>
        ))
      )}

      {/* Assignment Q3: these two lines are always visible */}
      <View style={styles.totals}>
        <Text style={styles.totalText}>Items: {count}</Text>
        <Text style={styles.totalText}>Total: {formatPrice(total)}</Text>
      </View>

      {orderLines.length > 0 ? (
        <Pressable style={styles.startButton} onPress={onCheckout}>
          <Text style={styles.startText}>Checkout</Text>
        </Pressable>
      ) : null}

      <Pressable style={styles.clearButton} onPress={onClear}>
        <Text style={styles.clearText}>Clear Order</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    margin: 8,
    padding: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.espresso,
    backgroundColor: colors.paper,
  },
  heading: { fontFamily: fonts.heading, fontSize: 28, fontWeight: '800', color: colors.espresso },
  empty: { alignItems: 'center', paddingVertical: 20, gap: 10 },
  emptyIcon: { fontSize: 44 },
  emptyText: { fontSize: 16, color: colors.muted, textAlign: 'center' },
  startButton: { backgroundColor: colors.caramel, paddingVertical: 12, paddingHorizontal: 22, borderRadius: 999 },
  startText: { color: '#fff', fontWeight: '800' },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    gap: 12,
  },
  lineInfo: { flex: 1 },
  lineName: { fontSize: 17, fontWeight: '700', color: colors.espresso },
  linePrice: { fontSize: 14, color: colors.muted, marginTop: 2 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.espresso,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: { color: colors.cream, fontSize: 20, fontWeight: '800' },
  qtyNumber: { fontSize: 18, fontWeight: '800', minWidth: 22, textAlign: 'center', color: colors.espresso },
  totals: { marginTop: 16, gap: 4 },
  totalText: { fontSize: 20, fontWeight: '800', color: colors.espresso },
  clearButton: {
    marginTop: 16,
    alignSelf: 'flex-start',
    borderWidth: 2,
    borderColor: colors.tomato,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 999,
  },
  clearText: { color: colors.tomato, fontWeight: '800' },
});
