import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, fonts, MAX_WIDTH } from '../constants/theme';
import { loadOrderConfirmation } from '../utils/checkout';
import { formatPrice } from '../utils/format';
import { supabase } from '../lib/supabase';

function formatStatus(status) {
  return status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending';
}

export default function ConfirmationScreen() {
  const router = useRouter();
  const { orderId, cartClearWarning } = useLocalSearchParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (!orderId || Array.isArray(orderId)) {
      setError('No order ID was provided.');
      setIsLoading(false);
      return () => {
        isMounted = false;
      };
    }

    loadOrderConfirmation(supabase, orderId)
      .then((result) => {
        if (isMounted) setOrder(result);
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
  }, [orderId]);

  if (isLoading) {
    return <View style={styles.centered}><Text style={styles.body}>Loading order confirmation...</Text></View>;
  }

  if (error || !order) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error || 'Order confirmation is unavailable.'}</Text>
        <Pressable onPress={() => router.replace('/')}><Text style={styles.link}>Return to menu</Text></Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <Text style={styles.heading}>Order placed!</Text>
        <Text style={styles.body}>Your order is confirmed and is being prepared.</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Order ID</Text>
          <Text selectable style={styles.orderId}>{order.id}</Text>
          <Text style={styles.status}>Status: {formatStatus(order.status)}</Text>
          <Text style={styles.body}>Fulfillment: {order.fulfillment_type}</Text>
          {order.items.map((item) => (
            <View style={styles.line} key={item.id}>
              <Text style={styles.body}>{item.item_name} × {item.quantity}</Text>
              <Text style={styles.body}>{formatPrice(Number(item.line_total))}</Text>
            </View>
          ))}
          <View style={styles.line}><Text style={styles.body}>Subtotal</Text><Text style={styles.body}>{formatPrice(Number(order.subtotal))}</Text></View>
          <View style={styles.line}><Text style={styles.body}>Tax</Text><Text style={styles.body}>{formatPrice(Number(order.tax))}</Text></View>
          <View style={styles.line}><Text style={styles.body}>Delivery fee</Text><Text style={styles.body}>{formatPrice(Number(order.delivery_fee))}</Text></View>
          <View style={styles.line}><Text style={styles.body}>Discount</Text><Text style={styles.body}>−{formatPrice(Number(order.discount))}</Text></View>
          <View style={[styles.line, styles.totalLine]}><Text style={styles.total}>Total</Text><Text style={styles.total}>{formatPrice(Number(order.total_amount))}</Text></View>
        </View>
        {cartClearWarning ? <Text style={styles.error}>{cartClearWarning}</Text> : null}
        <View style={styles.actions}>
          <Pressable style={styles.button} onPress={() => router.push('/orders')}><Text style={styles.buttonText}>Order History</Text></Pressable>
          <Pressable style={styles.secondaryButton} onPress={() => router.replace('/')}><Text style={styles.secondaryText}>Back to Menu</Text></Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.cream, padding: 16 },
  content: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', gap: 14, paddingVertical: 24 },
  centered: { flex: 1, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  heading: { fontFamily: fonts.heading, fontSize: 32, fontWeight: '800', color: colors.espresso },
  body: { color: colors.espresso, fontSize: 16 },
  card: { backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, borderRadius: 16, padding: 18, gap: 10 },
  label: { color: colors.muted, fontWeight: '700' },
  orderId: { color: colors.espresso, fontSize: 14 },
  status: { color: colors.basil, fontWeight: '800', fontSize: 18 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  totalLine: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 10 },
  total: { color: colors.espresso, fontSize: 20, fontWeight: '800' },
  error: { color: colors.tomato, fontSize: 15, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  button: { backgroundColor: colors.espresso, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 999 },
  buttonText: { color: colors.cream, fontWeight: '800' },
  secondaryButton: { borderWidth: 2, borderColor: colors.caramel, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 999 },
  secondaryText: { color: colors.caramel, fontWeight: '800' },
  link: { color: colors.caramel, fontWeight: '700', fontSize: 16 },
});
