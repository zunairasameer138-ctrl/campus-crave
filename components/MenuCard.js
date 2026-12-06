// Assignment Q2: one card for one menu item.
// Required props: name, price, details.  Tapping the card calls onPress.
// Extra props (image, isFavorite, onToggleFavorite) are optional.
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import { formatPrice } from '../utils/format';

export default function MenuCard({
  name,
  price,
  details,
  image,
  onPress,
  isFavorite,
  onToggleFavorite,
}) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      {image ? (
        <View style={styles.imageBox}>
          <Image source={image} style={styles.image} />
        </View>
      ) : null}

      {onToggleFavorite ? (
        <Pressable
          style={styles.heart}
          onPress={(event) => {
            event.stopPropagation();
            onToggleFavorite();
          }}
          hitSlop={8}
        >
          <Text style={[styles.heartText, isFavorite && styles.heartOn]}>
            {isFavorite ? '♥' : '♡'}
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.body}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.price}>{formatPrice(price)}</Text>
        {/* If details is not passed we show a fallback text */}
        <Text style={styles.details}>{details ? details : 'No details yet'}</Text>
        <View style={styles.addButton}>
          <Text style={styles.addText}>+ Add to Order</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 8,
    padding: 12,
    borderWidth: 2,
    borderColor: colors.caramel,
    borderRadius: 18,
    backgroundColor: colors.paper,
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1, // square box; the image fills it
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.line,
  },
  image: { width: '100%', height: '100%' },
  heart: {
    position: 'absolute',
    top: 20,
    right: 10,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartText: { fontSize: 22, color: colors.espresso },
  heartOn: { color: colors.tomato },
  body: { paddingTop: 12, flex: 1 },
  name: { fontFamily: fonts.heading, fontSize: 20, fontWeight: '700', color: colors.espresso },
  price: { fontSize: 18, fontWeight: '700', color: colors.caramel, marginTop: 4 },
  details: { fontSize: 14, color: colors.muted, marginTop: 6, lineHeight: 20, flex: 1 },
  addButton: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.espresso,
    alignItems: 'center',
  },
  addText: { color: colors.cream, fontWeight: '700' },
});
