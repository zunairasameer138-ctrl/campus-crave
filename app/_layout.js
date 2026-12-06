// Root layout: every screen is shown inside this Stack. We hide the default
// header because we use our own NavBar component.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ title: 'Campus Crave' }} />
        <Stack.Screen name="about" options={{ title: 'About - Campus Crave' }} />
        <Stack.Screen name="checkout" options={{ title: 'Checkout - Campus Crave' }} />
        <Stack.Screen name="confirmation" options={{ title: 'Order Confirmation - Campus Crave' }} />
        <Stack.Screen name="orders" options={{ title: 'Order History - Campus Crave' }} />
      </Stack>
    </>
  );
}
