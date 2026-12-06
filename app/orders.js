import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, MAX_WIDTH } from '../constants/theme';
import { loadOrderHistory } from '../utils/checkout';
import { formatPrice } from '../utils/format';
import { supabase } from '../lib/supabase';

function formatStatus(status) {
  return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending';
}

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    let isMounted = true;
    loadOrderHistory(supabase)
      .then((result) => {
        if (isMounted) {
          setOrders(result.orders);
          setHasSession(Boolean(result.userId));
        }
      })
      .catch((loadError) => {
        if (isMounted) setError(loadError.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <Pressable onPress={() => router.replace('/')}><Text style={styles.link}>← Back to Menu</Text></Pressable>
        <Text style={styles.heading}>Order History</Text>
        {isLoading ? <Text style={styles.body}>Loading your orders...</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {!isLoading && !error && !hasSession ? (
          <Text style={styles.body}>Place an order to start a guest session and view its history on this device.</Text>
        ) : null}
        {!isLoading && !error && hasSession && orders.length === 0 ? (
          <Text style={styles.body}>You have no orders yet.</Text>
        ) : null}
        {orders.map((order) => (
          <View style={styles.card} key={order.id}>
            <Text style={styles.orderId}>Order {order.id}</Text>
            <Text style={styles.status}>{formatStatus(order.status)} · {order.fulfillment_type}</Text>
            <Text style={styles.date}>{new Date(order.created_at).toLocaleString()}</Text>
            {order.items.map((item) => (
              <View style={styles.line} key={item.id}>
                <Text style={styles.body}>{item.item_name} × {item.quantity}</Text>
                <Text style={styles.body}>{formatPrice(Number(item.line_total))}</Text>
              </View>
            ))}
            <View style={[styles.line, styles.totalLine]}>
              <Text style={styles.total}>Total</Text>
              <Text style={styles.total}>{formatPrice(Number(order.total_amount))}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.cream, padding: 16 },
  content: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', gap: 14, paddingVertical: 20 },
  heading: { fontFamily: fonts.heading, fontSize: 32, fontWeight: '800', color: colors.espresso },
  card: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 16, gap: 8 },
  orderId: { color: colors.espresso, fontWeight: '800', fontSize: 15 },
  status: { color: colors.basil, fontWeight: '700' },
  date: { color: colors.muted, fontSize: 13 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  totalLine: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8 },
  total: { color: colors.espresso, fontSize: 18, fontWeight: '800' },
  body: { color: colors.espresso, fontSize: 15 },
  error: { color: colors.tomato, fontWeight: '700' },
  link: { color: colors.caramel, fontWeight: '700', fontSize: 16 },
});
