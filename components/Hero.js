// The first thing on the page: heading, 3 buttons and the looping food video.
import React from 'react';
import { ImageBackground, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { colors, fonts } from '../constants/theme';
import { CAFE } from '../data/cafeInfo';

const videoSource = require('../assets/video/hero.mp4');
const posterSource = require('../assets/images/hero-poster.jpg');

export default function Hero({ onExplorePress, onOrderPress }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 800;

  // Muted + looping so it can autoplay on phones and browsers.
  const player = useVideoPlayer(videoSource, (p) => {
    p.loop = true;
    p.muted = true;
    if (Platform.OS !== 'web') p.play();
  });

  const webVideo = Platform.OS === 'web'
    ? React.createElement('video', {
        src: typeof videoSource === 'string' ? videoSource : undefined,
        poster: typeof posterSource === 'string' ? posterSource : undefined,
        autoPlay: true,
        loop: true,
        muted: true,
        playsInline: true,
        preload: 'auto',
        onCanPlay: (event) => {
          event.currentTarget.play().catch(() => {});
        },
        onLoadedData: (event) => {
          event.currentTarget.play().catch(() => {});
        },
        style: {
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        },
      })
    : null;

  return (
    <View style={[styles.hero, isWide && styles.heroWide]}>
      <ImageBackground source={posterSource} style={styles.videoBackground} imageStyle={styles.videoImage}>
        {Platform.OS === 'web' ? webVideo : (
          <VideoView
            player={player}
            style={styles.video}
            contentFit="cover"
            nativeControls={false}
          />
        )}
      </ImageBackground>
      <View style={styles.overlay} />

      <View style={styles.textSide}>
        <Text style={styles.welcome}>Welcome to {CAFE.name}</Text>
        <Text style={[styles.title, isWide && styles.titleWide]}>{CAFE.tagline}</Text>
        <Text style={styles.intro}>{CAFE.intro}</Text>

        <View style={styles.buttons}>
          <Pressable style={styles.primary} onPress={onExplorePress}>
            <Text style={styles.primaryText}>Explore Menu</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={onOrderPress}>
            <Text style={styles.secondaryText}>Order Now</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 500,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 64,
    backgroundColor: '#17100B',
  },
  heroWide: { minHeight: 560, paddingHorizontal: 40 },
  videoBackground: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  videoImage: { width: '100%', height: '100%' },
  video: { ...StyleSheet.absoluteFillObject },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.46)',
  },
  textSide: {
    width: '100%',
    maxWidth: 900,
    alignItems: 'center',
  },
  welcome: { fontSize: 16, fontWeight: '800', color: '#FFD29A', textAlign: 'center' },
  title: {
    fontFamily: fonts.heading,
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 8,
  },
  titleWide: { fontSize: 58, lineHeight: 66 },
  intro: {
    fontSize: 17,
    lineHeight: 27,
    color: '#FFF9F1',
    textAlign: 'center',
    marginTop: 16,
    maxWidth: 700,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
    marginTop: 30,
  },
  primary: {
    minWidth: 150,
    backgroundColor: colors.caramel,
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  secondary: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    minWidth: 150,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 999,
    alignItems: 'center',
  },
  secondaryText: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
});
