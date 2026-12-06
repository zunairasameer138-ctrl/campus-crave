// About screen: cafe intro, opening hours, location, contact and social links.
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, fonts, MAX_WIDTH } from '../constants/theme';
import { CAFE } from '../data/cafeInfo';
import NavBar from '../components/NavBar';

export default function AboutScreen() {
  const router = useRouter();

  function handleGoHome() {
    router.push('/');
  }
  function handleOpenLink(url) {
    Linking.openURL(url);
  }

  return (
    <View style={styles.screen}>
      <NavBar
        onHomePress={handleGoHome}
        onMenuPress={handleGoHome}
        onOrderPress={handleGoHome}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>About {CAFE.name}</Text>
        <Text style={styles.text}>{CAFE.intro}</Text>
        <Text style={styles.text}>{CAFE.about}</Text>

        <View style={styles.box}>
          <Text style={styles.boxTitle}>Opening hours</Text>
          {CAFE.hours.map((row) => (
            <Text key={row.days} style={styles.text}>{row.days}: {row.time}</Text>
          ))}
        </View>

        <View style={styles.box}>
          <Text style={styles.boxTitle}>Find us</Text>
          <Text style={styles.text}>{CAFE.location}</Text>
          <Text style={styles.text}>{CAFE.phone}</Text>
          <Text style={styles.text}>{CAFE.email}</Text>
        </View>

        <View style={styles.box}>
          <Text style={styles.boxTitle}>Follow us</Text>
          <View style={styles.row}>
            {CAFE.social.map((link) => (
              <Pressable key={link.label} style={styles.social} onPress={() => handleOpenLink(link.url)}>
                <Text style={styles.socialText}>{link.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', padding: 20, gap: 14 },
  title: { fontFamily: fonts.heading, fontSize: 38, fontWeight: '800', color: colors.espresso },
  text: { fontSize: 17, lineHeight: 26, color: colors.espresso, maxWidth: 640 },
  box: {
    padding: 18,
    borderWidth: 2,
    borderColor: colors.caramel,
    borderRadius: 18,
    backgroundColor: colors.paper,
    gap: 4,
  },
  boxTitle: { fontFamily: fonts.heading, fontSize: 22, fontWeight: '700', color: colors.caramel },
  row: { flexDirection: 'row', gap: 10, marginTop: 6 },
  social: { backgroundColor: colors.espresso, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 999 },
  socialText: { color: colors.cream, fontWeight: '700' },
});
