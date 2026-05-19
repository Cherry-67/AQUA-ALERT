// ============================================================
// FILE: src/screens/SplashScreen.js
// First screen: AquaAlert logo + animated water drop
// Auto-navigates after 2.5 seconds
// ============================================================

import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions, StatusBar
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../components/Theme';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  // Animation values
  const dropScale = useRef(new Animated.Value(0)).current;
  const dropOpacity = useRef(new Animated.Value(0)).current;
  const logoTranslate = useRef(new Animated.Value(40)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Sequence: drop appears → logo slides in → tagline fades → navigate
    Animated.sequence([
      Animated.parallel([
        Animated.spring(dropScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(dropOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(logoTranslate, { toValue: 0, duration: 500, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.timing(taglineOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    // Navigate after 2.8 seconds
    const timer = setTimeout(() => navigation.replace('Auth'), 2800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <LinearGradient colors={['#B3E5FC', '#D0EAF8', '#E3F2FD']} style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#B3E5FC" />

      {/* Decorative circles */}
      <View style={styles.circle1} />
      <View style={styles.circle2} />

      {/* 3D-style water drop icon */}
      <Animated.View style={[styles.dropWrapper, {
        transform: [{ scale: dropScale }], opacity: dropOpacity,
      }]}>
        <View style={styles.drop3D}>
          {/* Outer drop */}
          <View style={styles.dropBody}>
            {/* Gloss highlight */}
            <View style={styles.gloss1} />
            <View style={styles.gloss2} />
            {/* Inner reflection */}
            <View style={styles.reflection} />
          </View>
        </View>
        {/* Drop shadow ellipse */}
        <View style={styles.dropShadow} />
      </Animated.View>

      {/* Logo text */}
      <Animated.View style={{
        transform: [{ translateY: logoTranslate }], opacity: logoOpacity,
        alignItems: 'center', marginTop: 24,
      }}>
        <Text style={styles.logoText}>
          <Text style={styles.logoAqua}>Aqua</Text>
          <Text style={styles.logoAlert}>Alert</Text>
        </Text>
      </Animated.View>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        Clean Water, Anywhere in Sibu 💧
      </Animated.Text>

      {/* Loading dots */}
      <View style={styles.dotsRow}>
        {[0, 1, 2].map(i => <View key={i} style={[styles.dot, { opacity: 0.3 + i * 0.3 }]} />)}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle1: {
    position: 'absolute', width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(91,184,245,0.12)', top: -80, right: -60,
  },
  circle2: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(2,136,209,0.08)', bottom: 80, left: -50,
  },

  // 3D Drop
  dropWrapper: { alignItems: 'center' },
  drop3D: { alignItems: 'center' },
  dropBody: {
    width: 110, height: 140,
    borderRadius: 55,
    borderTopLeftRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    overflow: 'hidden',
    // 3D effect via shadows
    shadowColor: '#0288D1',
    shadowOffset: { width: 6, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 20,
  },
  gloss1: {
    position: 'absolute', width: 36, height: 50,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 18, top: 14, left: 14,
    transform: [{ rotate: '-18deg' }],
  },
  gloss2: {
    position: 'absolute', width: 12, height: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 8, top: 18, left: 38,
  },
  reflection: {
    position: 'absolute', width: 50, height: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 25, bottom: 24, right: 16,
  },
  dropShadow: {
    width: 70, height: 14, borderRadius: 35,
    backgroundColor: 'rgba(2,136,209,0.18)',
    marginTop: 8,
  },

  // Text
  logoText: { fontSize: 42, fontWeight: '900', letterSpacing: -1 },
  logoAqua: { color: Colors.accent },
  logoAlert: { color: Colors.textDark },
  tagline: { fontSize: 14, color: Colors.textMid, marginTop: 10, fontWeight: '500' },

  // Dots
  dotsRow: { flexDirection: 'row', gap: 8, marginTop: 48 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
});