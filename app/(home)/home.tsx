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
import { useAuth } from '../../context/AuthContext';
import { STYLES } from '../../lib/nanoBanana';
import RoomUploader, { LoadingStatus } from '../../components/paywall/RoomUploader';
import RoomSelector from '../../components/paywall/RoomSelector';
import StyleSelector from '../../components/paywall/StyleSelector';

const LOADING_STATUSES: LoadingStatus[] = ['uploading', 'generating', 'extracting', 'searching', 'saving'];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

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

  // User avatar initial
  const avatarLetter = (user?.email?.[0] ?? 'U').toUpperCase();

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.logoRow}>
          <Ionicons name="sparkles" size={20} color="#000000" />
          <Text style={s.logoText}>ShopMyRoom</Text>
        </View>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{avatarLetter}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Upload zone */}
        <RoomUploader
          imageUri={imageUri}
          onImageSelected={setImageUri}
          isLoading={isLoading}
          loadingStatus={loadingStatus}
        />

        {/* Room picker */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionLabel}>Choose a Room</Text>
            <Text style={s.requiredTag}>Required</Text>
          </View>
          <RoomSelector
            selectedRoom={selectedRoom}
            onRoomSelect={setSelectedRoom}
          />
        </View>

        {/* Style picker */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionLabel}>Choose a Style</Text>
            <Text style={s.requiredTag}>Required</Text>
          </View>
          <StyleSelector
            styles={STYLES}
            selectedStyle={selectedStyle}
            onStyleSelect={setSelectedStyle}
          />
        </View>

        {/* Error banner */}
        {error && (
          <View style={s.errorBanner}>
            <Ionicons name="alert-circle-outline" size={15} color="#a8364b" />
            <Text style={s.errorText}>{error}</Text>
          </View>
        )}
      </ScrollView>

      {/* Sticky generate button */}
      <View style={s.footer}>
        <TouchableOpacity
          style={[s.generateButton, !canGenerate && s.generateButtonDisabled]}
          onPress={() => {
            if (imageUri) startGeneration(imageUri, selectedStyle, selectedRoom);
          }}
          disabled={!canGenerate}
          activeOpacity={0.88}
        >
          <Ionicons
            name="sparkles"
            size={19}
            color={canGenerate ? '#2d3335' : '#aaa'}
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
    backgroundColor: '#f8f9fa',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: 'rgba(248,249,250,0.92)',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
    letterSpacing: -0.5,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#C9A87C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2d3335',
  },

  // Scroll content
  scroll: {
    paddingBottom: 110,
    gap: 28,
    paddingTop: 8,
  },

  // Section
  section: {
    gap: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2d3335',
    letterSpacing: -0.2,
  },
  requiredTag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C9A87C',
  },

  // Error
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 20,
    backgroundColor: '#fff0f2',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#fecdd3',
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#a8364b',
    lineHeight: 18,
  },

  // Footer CTA
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    paddingTop: 10,
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#e5e9eb',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 18,
    borderRadius: 999,
    backgroundColor: '#C9A87C',
    shadowColor: '#2d3335',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
  generateButtonDisabled: {
    backgroundColor: '#e5e9eb',
    shadowOpacity: 0,
    elevation: 0,
  },
  generateButtonText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#2d3335',
    letterSpacing: -0.2,
  },
  generateButtonTextDisabled: {
    color: '#adb3b5',
  },
});
