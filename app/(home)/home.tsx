import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// TODO: connect useGenerate hook (hooks/useGenerate.ts)
// const { status, generatedImageUrl, products, error, startGeneration } = useGenerate();

// TODO: connect STYLES constant (lib/nanoBanana.ts)
const STYLES_PLACEHOLDER = ['Modern', 'Minimalist', 'Bohemian', 'Scandinavian', 'Industrial'];

// TODO: connect ROOMS constant (lib/nanoBanana.ts or similar)
const ROOMS_PLACEHOLDER = ['Living Room', 'Bedroom', 'Kitchen', 'Bathroom', 'Office'];

// TODO: replace with useRouter from expo-router once /results screen exists
// const router = useRouter();

// ─── Inline theme tokens (replace with lib/theme import once created) ─────────
const colors = {
  bg: '#F9F9F8',
  surface: '#FFFFFF',
  surfaceSecondary: '#F0EFED',
  text: '#1A1A18',
  textSecondary: '#6B6B68',
  textMuted: '#A3A39F',
  primary: '#6366f1',
  pro: '#7C3AED',
  proBg: '#EDE9FE',
  border: '#E5E5E3',
  error: '#DC2626',
  errorBg: '#FEF2F2',
};
const spacing = { lg: 20 };
const radius = { sm: 8, md: 12, lg: 16, full: 999 };

export default function HomeScreen() {
  const [selectedStyle, setSelectedStyle] = useState('Modern');
  const [selectedRoom, setSelectedRoom] = useState('Living Room');

  // TODO: wire imageUri to RoomUploader component (components/RoomUploader.tsx)
  const imageUri: string | null = null;

  // TODO: wire isGenerating to useGenerate hook status
  const isGenerating = false;
  const canGenerate = imageUri !== null && !isGenerating;

  // TODO: wire error to useGenerate hook
  const error: string | null = null;

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.title}>ShopMyRoom</Text>
            <Text style={s.subtitle}>AI Interior Design</Text>
          </View>
          <View style={s.headerBadge}>
            <Ionicons name="sparkles" size={12} color={colors.pro} />
            <Text style={s.headerBadgeText}>AI</Text>
          </View>
        </View>

        {/* Upload zone — TODO: replace with <RoomUploader> (components/RoomUploader.tsx) */}
        <View style={s.uploaderPlaceholder}>
          <Ionicons name="image-outline" size={40} color={colors.textMuted} />
          <Text style={s.uploaderPlaceholderText}>Tap to upload a room photo</Text>
          <Text style={s.uploaderPlaceholderSub}>TODO: wire RoomUploader component</Text>
        </View>

        {/* Room picker — TODO: replace with <RoomSelector> (components/RoomSelector.tsx) */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>Choose a Room</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chipRow}
          >
            {ROOMS_PLACEHOLDER.map((room) => {
              const active = room === selectedRoom;
              return (
                <TouchableOpacity
                  key={room}
                  style={[s.chip, active && s.chipActive]}
                  onPress={() => setSelectedRoom(room)}
                  activeOpacity={0.75}
                >
                  <Text style={[s.chipText, active && s.chipTextActive]}>{room}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Style picker — TODO: replace with <StyleSelector> (components/StyleSelector.tsx) */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>Choose a Style</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chipRow}
          >
            {STYLES_PLACEHOLDER.map((style) => {
              const active = style === selectedStyle;
              return (
                <TouchableOpacity
                  key={style}
                  style={[s.chip, active && s.chipActive]}
                  onPress={() => setSelectedStyle(style)}
                  activeOpacity={0.75}
                >
                  <Text style={[s.chipText, active && s.chipTextActive]}>{style}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Error banner */}
        {error && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle-outline" size={15} color={colors.error} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      {/* Sticky footer CTA */}
      <View style={s.footer}>
        {!imageUri && !isGenerating && (
          <Text style={s.footerHint}>Upload a room photo to get started</Text>
        )}
        {/* TODO: wire onPress to startGeneration(imageUri, selectedStyle, selectedRoom) */}
        <TouchableOpacity
          style={[s.generateButton, !canGenerate && s.generateButtonDisabled]}
          onPress={() => {
            // TODO: imageUri && startGeneration(imageUri, selectedStyle, selectedRoom)
          }}
          disabled={!canGenerate}
          activeOpacity={0.85}
        >
          <Ionicons
            name="sparkles"
            size={17}
            color={canGenerate ? '#fff' : '#aaa'}
          />
          <Text style={[s.generateButtonText, !canGenerate && s.generateButtonTextDisabled]}>
            {isGenerating ? 'Generating Design...' : 'Generate Design'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    paddingBottom: 24,
    gap: 24,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: 20,
    paddingBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 1,
    fontWeight: '400',
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.proBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.pro,
  },

  // Upload placeholder
  uploaderPlaceholder: {
    marginHorizontal: spacing.lg,
    height: 180,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploaderPlaceholderText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  uploaderPlaceholderSub: {
    fontSize: 11,
    color: colors.textMuted,
  },

  // Section
  section: {
    gap: 12,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    paddingHorizontal: spacing.lg,
  },

  // Chip row (placeholder for RoomSelector / StyleSelector)
  chipRow: {
    paddingHorizontal: spacing.lg,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },

  // Error
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: spacing.lg,
    backgroundColor: colors.errorBg,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: colors.error,
    lineHeight: 18,
  },

  // Footer
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: colors.bg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
  },
  footerHint: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  generateButtonDisabled: {
    backgroundColor: colors.surfaceSecondary,
    shadowOpacity: 0,
    elevation: 0,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.2,
  },
  generateButtonTextDisabled: {
    color: colors.textMuted,
  },
});
