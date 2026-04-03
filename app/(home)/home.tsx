import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { useGenerate } from '../../hooks/useGenerate';
import { STYLES } from '../../lib/nanoBanana';
import { colors, radius } from '../../lib/theme';
import RoomUploader, { LoadingStatus } from '../../components/paywall/RoomUploader';
import RoomSelector from '../../components/paywall/RoomSelector';
import StyleSelector from '../../components/paywall/StyleSelector';

const spacing = { lg: 20 };

// Colors not in lib/theme (app-specific)
const local = {
  bg: '#F9F9F8',
  pro: '#7C3AED',
  proBg: '#EDE9FE',
  error: '#DC2626',
  errorBg: '#FEF2F2',
};

const LOADING_STATUSES: LoadingStatus[] = ['uploading', 'generating', 'extracting', 'searching', 'saving'];

export default function HomeScreen() {
  const router = useRouter();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState('Modern');
  const [selectedRoom, setSelectedRoom] = useState('Living Room');

  const { status, generatedImageUrl, products, error, startGeneration } = useGenerate();

  useEffect(() => {
    if (status === 'done' && generatedImageUrl) {
      router.push({
        pathname: '/results',
        params: {
          generatedImageUrl,
          originalImageUri: imageUri ?? '',
          productsJson: JSON.stringify(products),
          selectedStyle,
        },
      });
    }
  }, [status, generatedImageUrl]);

  const isLoading = LOADING_STATUSES.includes(status as LoadingStatus);
  const loadingStatus = isLoading ? (status as LoadingStatus) : undefined;
  const canGenerate = imageUri !== null && !isLoading;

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
            <Ionicons name="sparkles" size={12} color={local.pro} />
            <Text style={s.headerBadgeText}>AI</Text>
          </View>
        </View>

        {/* Upload zone */}
        <RoomUploader
          imageUri={imageUri}
          onImageSelected={setImageUri}
          isLoading={isLoading}
          loadingStatus={loadingStatus}
        />

        {/* Room picker */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>Choose a Room</Text>
          <RoomSelector
            selectedRoom={selectedRoom}
            onRoomSelect={setSelectedRoom}
          />
        </View>

        {/* Style picker */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>Choose a Style</Text>
          <StyleSelector
            styles={STYLES}
            selectedStyle={selectedStyle}
            onStyleSelect={setSelectedStyle}
          />
        </View>

        {/* Error banner */}
        {error && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle-outline" size={15} color={local.error} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}

      </ScrollView>

      {/* Sticky footer CTA */}
      <View style={s.footer}>
        {!imageUri && !isLoading && (
          <Text style={s.footerHint}>Upload a room photo to get started</Text>
        )}
        <TouchableOpacity
          style={[s.generateButton, !canGenerate && s.generateButtonDisabled]}
          onPress={() => {
            if (imageUri) startGeneration(imageUri, selectedStyle, selectedRoom);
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
            {isLoading ? 'Generating Design...' : 'Generate Design'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: local.bg,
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
    backgroundColor: local.proBg,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: local.pro,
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

  // Error
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: spacing.lg,
    backgroundColor: local.errorBg,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: local.error,
    lineHeight: 18,
  },

  // Footer
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: local.bg,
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
