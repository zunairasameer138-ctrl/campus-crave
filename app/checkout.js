import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, MAX_WIDTH } from '../constants/theme';
import { fetchMenuData } from '../data/menuService';
import { calculateCheckoutBill, submitCheckout, validateCheckout } from '../utils/checkout';
import { loadCart, saveCart } from '../utils/storage';
import { formatPrice } from '../utils/format';
import { supabase } from '../lib/supabase';

const INITIAL_FORM = {
  customerName: '',
  customerPhone: '',
  fulfillmentType: 'pickup',
  deliveryAddress: '',
  notes: '',
};

export default function CheckoutScreen() {
  const router = useRouter();
  const [form, setForm] = useState(INITIAL_FORM);
  const [quantities, setQuantities] = useState({});
  const [menu, setMenu] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let isMounted = true;

    Promise.all([loadCart(), fetchMenuData()])
      .then(([savedCart, menuData]) => {
        if (isMounted) {
          setQuantities(savedCart);
          setMenu(menuData.menu);
        }
      })
      .catch((error) => {
        if (isMounted) setLoadError(error.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const bill = calculateCheckoutBill(menu, quantities);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSubmitError('');
  }

  async function handlePlaceOrder() {
    const validationErrors = validateCheckout(form, quantities);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const order = await submitCheckout(supabase, form, quantities, menu);
      let cartClearWarning = '';
      try {
        await saveCart({});
      } catch {
        cartClearWarning = 'Your order was placed, but the saved cart could not be cleared.';
      }

      router.replace({
        pathname: '/confirmation',
        params: {
          orderId: order.order_id,
          cartClearWarning,
        },
      });
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text style={styles.message}>Loading your checkout...</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{loadError}</Text>
        <Pressable onPress={() => router.back()}><Text style={styles.link}>Back to menu</Text></Pressable>
      </View>
    );
  }

  if (bill.count === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.heading}>Checkout</Text>
        <Text style={styles.message}>Your order is empty. Pick something tasty!</Text>
        <Pressable onPress={() => router.replace('/')}><Text style={styles.link}>Return to menu</Text></Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.content}>
        <Pressable onPress={() => router.back()}><Text style={styles.link}>← Back to My Order</Text></Pressable>
        <Text style={styles.heading}>Checkout</Text>
        <Text style={styles.subheading}>Your order and billing summary</Text>

        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Contact details</Text>
          <Text style={styles.label}>Full name</Text>
          <TextInput
            style={styles.input}
            value={form.customerName}
            onChangeText={(value) => updateForm('customerName', value)}
            autoComplete="name"
            placeholder="Your full name"
            placeholderTextColor={colors.muted}
          />
          {errors.customerName ? <Text style={styles.error}>{errors.customerName}</Text> : null}

          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            value={form.customerPhone}
            onChangeText={(value) => updateForm('customerPhone', value)}
            keyboardType="phone-pad"
            autoComplete="tel"
            placeholder="Your phone number"
            placeholderTextColor={colors.muted}
          />
          {errors.customerPhone ? <Text style={styles.error}>{errors.customerPhone}</Text> : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Pickup or delivery</Text>
          <View style={styles.choices}>
            {['pickup', 'delivery'].map((type) => (
              <Pressable
                key={type}
                style={[styles.choice, form.fulfillmentType === type && styles.choiceSelected]}
                onPress={() => updateForm('fulfillmentType', type)}
              >
                <Text style={[styles.choiceText, form.fulfillmentType === type && styles.choiceTextSelected]}>
                  {type === 'pickup' ? 'Pickup' : 'Delivery'}
                </Text>
              </Pressable>
            ))}
          </View>
          {errors.fulfillmentType ? <Text style={styles.error}>{errors.fulfillmentType}</Text> : null}

          {form.fulfillmentType === 'delivery' ? (
            <>
              <Text style={styles.label}>Delivery address</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                value={form.deliveryAddress}
                onChangeText={(value) => updateForm('deliveryAddress', value)}
                multiline
                placeholder="Where should we deliver?"
                placeholderTextColor={colors.muted}
              />
              {errors.deliveryAddress ? <Text style={styles.error}>{errors.deliveryAddress}</Text> : null}
            </>
          ) : null}

          <Text style={styles.label}>Order notes (optional)</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={form.notes}
            onChangeText={(value) => updateForm('notes', value)}
            multiline
            placeholder="Any notes for the cafe?"
            placeholderTextColor={colors.muted}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Bill</Text>
          {bill.orderLines.map((item) => (
            <View style={styles.billLine} key={item.id}>
              <Text style={styles.billText}>{item.name} × {item.quantity}</Text>
              <Text style={styles.billText}>{formatPrice(item.price * item.quantity)}</Text>
            </View>
          ))}
          <View style={styles.billLine}><Text style={styles.billText}>Subtotal</Text><Text style={styles.billText}>{formatPrice(bill.subtotal)}</Text></View>
          <View style={styles.billLine}><Text style={styles.billText}>Tax (not configured)</Text><Text style={styles.billText}>{formatPrice(bill.tax)}</Text></View>
          <View style={styles.billLine}><Text style={styles.billText}>Delivery fee (not configured)</Text><Text style={styles.billText}>{formatPrice(bill.deliveryFee)}</Text></View>
          <View style={styles.billLine}><Text style={styles.billText}>Discount</Text><Text style={styles.billText}>−{formatPrice(bill.discount)}</Text></View>
          <View style={[styles.billLine, styles.finalLine]}>
            <Text style={styles.finalText}>Total</Text>
            <Text style={styles.finalText}>{formatPrice(bill.total)}</Text>
          </View>
          <Text style={styles.note}>All amounts are in Rs. No tax, delivery-fee, or discount settings are configured.</Text>
        </View>

        {errors.cart ? <Text style={styles.error}>{errors.cart}</Text> : null}
        {submitError ? <Text style={styles.error}>{submitError}</Text> : null}
        <Pressable
          style={[styles.submitButton, isSubmitting && styles.disabledButton]}
          onPress={handlePlaceOrder}
          disabled={isSubmitting}
        >
          <Text style={styles.submitText}>{isSubmitting ? 'Placing order...' : 'Place Order'}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, backgroundColor: colors.cream, padding: 16 },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', gap: 12, paddingBottom: 32 },
  centered: { flex: 1, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  heading: { fontFamily: fonts.heading, fontSize: 32, fontWeight: '800', color: colors.espresso },
  subheading: { fontSize: 16, color: colors.muted },
  section: { backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, borderRadius: 16, padding: 16, gap: 8 },
  sectionHeading: { fontFamily: fonts.heading, fontSize: 22, fontWeight: '700', color: colors.espresso, marginBottom: 4 },
  label: { fontSize: 15, fontWeight: '700', color: colors.espresso, marginTop: 6 },
  input: { borderWidth: 2, borderColor: colors.line, borderRadius: 12, backgroundColor: '#fff', padding: 12, fontSize: 16, color: colors.espresso },
  multiline: { minHeight: 76, textAlignVertical: 'top' },
  choices: { flexDirection: 'row', gap: 10 },
  choice: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 999, borderWidth: 2, borderColor: colors.caramel },
  choiceSelected: { backgroundColor: colors.caramel },
  choiceText: { color: colors.caramel, fontWeight: '700' },
  choiceTextSelected: { color: colors.paper },
  billLine: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 5 },
  billText: { color: colors.espresso, fontSize: 15, flexShrink: 1 },
  finalLine: { borderTopWidth: 1, borderTopColor: colors.line, marginTop: 4, paddingTop: 12 },
  finalText: { color: colors.espresso, fontSize: 20, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 13, marginTop: 6 },
  error: { color: colors.tomato, fontSize: 14, fontWeight: '600' },
  message: { color: colors.espresso, fontSize: 17, textAlign: 'center' },
  link: { color: colors.caramel, fontWeight: '700', fontSize: 16, paddingVertical: 8 },
  submitButton: { backgroundColor: colors.espresso, borderRadius: 999, paddingVertical: 14, alignItems: 'center' },
  submitText: { color: colors.cream, fontWeight: '800', fontSize: 16 },
  disabledButton: { opacity: 0.6 },
});
