import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { colors } from '../lib/theme';

const TOTAL_DURATION = 3500; // ms to go from 0 → 100
const TICK = 40;             // ms per tick

export default function GeneratingScreen() {
  const router = useRouter();
  const [count, setCount] = useState(0);
  const barAnim = useRef(new Animated.Value(0)).current;

  // Smooth bar animation
  useEffect(() => {
    Animated.timing(barAnim, {
      toValue: 100,
      duration: TOTAL_DURATION,
      useNativeDriver: false,
    }).start();
  }, []);

  // Chunky number counter (independent of bar)
  useEffect(() => {
    const interval = setInterval(() => {
      setCount((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.ceil(100 / (TOTAL_DURATION / TICK));
      });
    }, TICK);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (count >= 100) {
      const t = setTimeout(() => router.replace('/subscription'), 400);
      return () => clearTimeout(t);
    }
  }, [count]);

  const display = Math.min(count, 100);
  const barWidth = barAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });

  return (
    <LinearGradient colors={['#FDFAF6', '#F5EFE6', '#FDFAF6']} style={s.flex}>
    <SafeAreaView style={s.safe}>
      <View style={s.content}>
        <Text style={s.title}>Generating your workspace!</Text>
        <Text style={s.subtitle}>Shuffling, organizing, making magic...</Text>

        <View style={s.counterRow}>
          <Text style={s.digits}>{display}</Text>
          <Text style={s.percent}>%</Text>
        </View>

        <View style={s.barTrack}>
          <Animated.View style={[s.barFill, { width: barWidth }]} />
        </View>
      </View>
    </SafeAreaView>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  safe: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  digits: {
    fontSize: 96,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -4,
    lineHeight: 100,
  },
  barTrack: {
    width: '100%',
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 999,
  },
  percent: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 10,
    marginLeft: 4,
  },
});
