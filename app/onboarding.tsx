import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    headline: 'Redesign\nInstantly',
    sub: 'Upload a photo of any room and watch AI transform it into your dream space in seconds.',
    icon: 'sparkles' as const,
    iconBg: '#F5EFE6',
  },
  {
    id: '2',
    headline: 'Buy What\nYou See',
    sub: 'Every piece in your redesign is shoppable. Tap to find real products that match your new look.',
    icon: 'bag-outline' as const,
    iconBg: '#F5EFE6',
  },
];

export default function Onboarding() {
  const router = useRouter();
  const listRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  function onScroll(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setActiveIndex(index);
  }

  function handleNext() {
    if (activeIndex < SLIDES.length - 1) {
      listRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      router.push('/signup');
    }
  }

  const isLast = activeIndex === SLIDES.length - 1;

  return (
    <SafeAreaView style={s.safe}>
      {/* Slides */}
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        renderItem={({ item }) => (
          <View style={s.slide}>
            <View style={[s.iconCircle, { backgroundColor: item.iconBg }]}>
              <Ionicons name={item.icon} size={52} color="#C9A87C" />
            </View>
            <Text style={s.headline}>{item.headline}</Text>
            <Text style={s.sub}>{item.sub}</Text>
          </View>
        )}
      />

      {/* Bottom area */}
      <View style={s.bottom}>
        {/* Dots */}
        <View style={s.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[s.dot, i === activeIndex && s.dotActive]} />
          ))}
        </View>

        {/* CTA */}
        <TouchableOpacity style={s.button} onPress={handleNext} activeOpacity={0.85}>
          <Text style={s.buttonText}>{isLast ? 'Get Started' : 'Next'}</Text>
          <Ionicons name={isLast ? 'arrow-forward' : 'arrow-forward'} size={18} color="#2d3335" />
        </TouchableOpacity>

        {/* Skip — only on first slide */}
        {!isLast && (
          <TouchableOpacity onPress={() => router.push('/signup')} activeOpacity={0.7}>
            <Text style={s.skip}>Skip</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FDFAF6',
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 24,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  headline: {
    fontSize: 44,
    fontWeight: '800',
    color: '#1a1a18',
    textAlign: 'center',
    letterSpacing: -1.5,
    lineHeight: 50,
  },
  sub: {
    fontSize: 16,
    color: '#6B6B68',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },

  // Bottom
  bottom: {
    paddingHorizontal: 32,
    paddingBottom: 24,
    gap: 16,
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E5E3',
  },
  dotActive: {
    width: 24,
    backgroundColor: '#C9A87C',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#C9A87C',
    paddingVertical: 18,
    paddingHorizontal: 48,
    borderRadius: 999,
    width: '100%',
    shadowColor: '#2d3335',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2d3335',
    letterSpacing: -0.2,
  },
  skip: {
    fontSize: 14,
    color: '#A3A39F',
    fontWeight: '500',
  },
});
