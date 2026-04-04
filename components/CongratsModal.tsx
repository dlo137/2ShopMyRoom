import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type Props = {
  visible: boolean;
  onContinue: () => void;
};

const GOLD = '#C9A87C';
const GOLD_DARK = '#b8966a';
const TEXT = '#1a1a18';
const MUTED = '#6B6B68';

export default function CongratsModal({ visible, onContinue }: Props) {
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.85);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  return (
    <Modal visible={visible} animationType="fade" transparent presentationStyle="overFullScreen">
      <View style={s.overlay}>
        <Animated.View style={[s.card, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
          <LinearGradient
            colors={['#FDFAF6', '#F5EFE6']}
            style={s.gradient}
          >
            {/* Glow icon */}
            <View style={s.iconWrap}>
              <View style={s.iconGlow} />
              <Ionicons name="sparkles" size={36} color={GOLD} />
            </View>

            <Text style={s.title}>You're All Set!</Text>

            <Text style={s.message}>
              You’re in. ShopMyRoom Pro is now yours, start transforming your space and discovering pieces you can actually buy.
            </Text>

            {/* Value reminders */}
            <View style={s.perks}>
              <PerkRow icon="color-wand-outline" text="AI-powered room redesigns" />
              <PerkRow icon="bag-outline" text="Shop every piece in your design" />
              <PerkRow icon="shield-checkmark-outline" text="Cancel anytime, no hassle" />
            </View>

            <TouchableOpacity style={s.button} onPress={onContinue} activeOpacity={0.85}>
              <Text style={s.buttonText}>Start Designing</Text>
              <Ionicons name="arrow-forward" size={16} color="#2d3335" />
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

function PerkRow({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={s.perkRow}>
      <View style={s.perkIcon}>
        <Ionicons name={icon} size={15} color={GOLD_DARK} />
      </View>
      <Text style={s.perkText}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  gradient: {
    padding: 32,
    alignItems: 'center',
    gap: 16,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    height: 80,
  },
  iconGlow: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F5C842',
    shadowColor: '#F5C842',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 24,
    elevation: 0,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: TEXT,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  message: {
    fontSize: 15,
    color: MUTED,
    textAlign: 'center',
    lineHeight: 22,
  },
  perks: {
    width: '100%',
    gap: 10,
    marginVertical: 4,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  perkIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F5EFE6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  perkText: {
    fontSize: 14,
    fontWeight: '500',
    color: TEXT,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: GOLD,
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 40,
    width: '100%',
    marginTop: 4,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2d3335',
  },
});
