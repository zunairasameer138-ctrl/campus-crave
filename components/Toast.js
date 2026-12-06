// Small green message at the bottom, e.g. "Added Classic Cheeseburger".
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

export default function Toast({ message }) {
  if (!message) return null;
  return (
    <View style={styles.wrap} pointerEvents="none">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: colors.basil,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 999,
  },
  text: { color: '#fff', fontWeight: '700' },
});
