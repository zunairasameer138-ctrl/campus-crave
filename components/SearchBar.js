// Search box: results update while the student types (the screen holds the text).
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../constants/theme';

export default function SearchBar({ value, onChangeText, onClear }) {
  return (
    <View style={styles.row}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder="Search food by name..."
        placeholderTextColor={colors.muted}
      />
      {value.length > 0 ? (
        <Pressable style={styles.clear} onPress={onClear}>
          <Text style={styles.clearText}>Clear</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.line,
    borderRadius: 999,
    backgroundColor: colors.paper,
    paddingVertical: 12,
    paddingHorizontal: 18,
    fontSize: 16,
    color: colors.espresso,
  },
  clear: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 999, backgroundColor: colors.espresso },
  clearText: { color: colors.cream, fontWeight: '700' },
});
