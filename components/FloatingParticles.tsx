import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';

const { width: W, height: H } = Dimensions.get('window');

const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: Math.random() * W,
  y: Math.random() * H,
  size: 3 + Math.random() * 8,
  duration: 2500 + Math.random() * 3500,
  delay: Math.random() * 2000,
  driftX: (Math.random() - 0.5) * 40,
}));

function Particle({ x, y, size, duration, delay, driftX }: typeof PARTICLES[0]) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(opacity, { toValue: 0.6, duration: duration / 3, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0.2, duration: duration / 3, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0, duration: duration / 3, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(translateY, { toValue: -50, duration: duration, useNativeDriver: true }),
            Animated.timing(translateY, { toValue: 0, duration: 0, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(translateX, { toValue: driftX, duration: duration, useNativeDriver: true }),
            Animated.timing(translateX, { toValue: 0, duration: 0, useNativeDriver: true }),
          ]),
        ]),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <Animated.View
      style={[
        s.particle,
        {
          left: x,
          top: y,
          width: size,
          height: size,
          borderRadius: size / 2,
          opacity,
          transform: [{ translateY }, { translateX }],
        },
      ]}
    />
  );
}

export default function FloatingParticles() {
  return (
    <View style={s.container} pointerEvents="none">
      {PARTICLES.map((p) => (
        <Particle key={p.id} {...p} />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  particle: {
    position: 'absolute',
    backgroundColor: '#C9A87C',
  },
});
