// Short cafe info at the bottom of the home page.
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../constants/theme';
import { CAFE } from '../data/cafeInfo';

export default function Footer() {
  return (
    <View style={styles.footer}>
      <Text style={styles.name}>{CAFE.name}</Text>
      <Text style={styles.line}>{CAFE.location}</Text>
      <Text style={styles.line}>{CAFE.hours[0].days}: {CAFE.hours[0].time}</Text>
      <Text style={styles.line}>{CAFE.phone}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { margin: 8, marginTop: 24, padding: 24, borderRadius: 20, backgroundColor: colors.espresso, gap: 4 },
  name: { fontFamily: fonts.heading, fontSize: 24, fontWeight: '800', color: colors.cream },
  line: { color: colors.line, fontSize: 15 },
});
