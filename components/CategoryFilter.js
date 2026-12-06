// Row of category buttons: All Items, the 5 categories, and Favorites.
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '../constants/theme';

export default function CategoryFilter({ categories, selected, onSelect }) {
  const all = ['All Items', ...categories, 'Favorites'];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {all.map((name) => {
        const isSelected = name === selected;
        return (
          <Pressable
            key={name}
            style={[styles.chip, isSelected && styles.chipOn]}
            onPress={() => onSelect(name)}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextOn]}>
              {name === 'Favorites' ? '♥ Favorites' : name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 4 },
  chip: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.caramel,
  },
  chipOn: { backgroundColor: colors.caramel },
  chipText: { fontWeight: '700', color: colors.caramel },
  chipTextOn: { color: '#fff' },
});
