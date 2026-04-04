import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_PADDING = 16;
const ZONE_WIDTH = SCREEN_WIDTH - CARD_PADDING * 2 - 8; // outer padding + inner card padding
const ZONE_HEIGHT = Math.round(ZONE_WIDTH * 0.72);

export type LoadingStatus = 'uploading' | 'generating' | 'extracting' | 'searching' | 'saving';

const STATUS_LABELS: Record<LoadingStatus, string> = {
  uploading: 'Uploading photo...',
  generating: 'Generating your design...',
  extracting: 'Identifying furniture...',
  searching: 'Finding products...',
  saving: 'Almost done...',
};

const STATUS_ORDER: LoadingStatus[] = ['uploading', 'generating', 'extracting', 'searching', 'saving'];

type Props = {
  onImageSelected: (uri: string) => void;
  imageUri: string | null;
  isLoading?: boolean;
  loadingStatus?: LoadingStatus;
};

export default function RoomUploader({ onImageSelected, imageUri, isLoading = false, loadingStatus }: Props) {
  async function pickFromLibrary() {
    if (isLoading) return;
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets[0]) onImageSelected(result.assets[0].uri);
  }

  async function takePhoto() {
    if (isLoading) return;
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please allow access to your camera.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets[0]) onImageSelected(result.assets[0].uri);
  }

  const currentStepIndex = loadingStatus ? STATUS_ORDER.indexOf(loadingStatus) : -1;

  return (
    <View style={s.outerCard}>
      <View style={s.zone}>
        {imageUri ? (
          <>
            <Image source={{ uri: imageUri }} style={s.image} resizeMode="cover" />
            {!isLoading && (
              <TouchableOpacity style={s.changeBadge} onPress={pickFromLibrary} activeOpacity={0.8}>
                <Ionicons name="camera-outline" size={13} color="#fff" />
                <Text style={s.changeBadgeText}>Change</Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <View style={s.placeholder}>
            <View style={s.iconCircle}>
              <Ionicons name="camera-outline" size={36} color="#000000" />
            </View>
            <Text style={s.title}>Upload your room</Text>
            <Text style={s.subtitle}>Take a photo or upload an image to{'\n'}start your AI redesign</Text>
            <View style={s.buttons}>
              <TouchableOpacity style={s.galleryBtn} onPress={pickFromLibrary} activeOpacity={0.85}>
                <Ionicons name="cloud-upload-outline" size={17} color="#C9A87C" />
                <Text style={s.galleryBtnText}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.cameraBtn} onPress={takePhoto} activeOpacity={0.85}>
                <Ionicons name="camera-outline" size={17} color="#2d3335" />
                <Text style={s.cameraBtnText}>Camera</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Loading overlay */}
        {isLoading && loadingStatus && (
          <View style={s.overlay}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={s.overlayLabel}>{STATUS_LABELS[loadingStatus]}</Text>
            <View style={s.dots}>
              {STATUS_ORDER.map((_, i) => (
                <View key={i} style={[s.dot, i <= currentStepIndex ? s.dotActive : s.dotInactive]} />
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  outerCard: {
    marginHorizontal: CARD_PADDING,
    backgroundColor: '#ffffff',
    borderRadius: 28,
    padding: 4,
    shadowColor: '#2d3335',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.06,
    shadowRadius: 48,
    elevation: 8,
  },
  zone: {
    width: ZONE_WIDTH,
    height: ZONE_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#f1f4f5',
    borderWidth: 1.5,
    borderColor: 'rgba(173,179,181,0.2)',
    borderStyle: 'dashed',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(242,223,194,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#2d3335',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: '#5a6062',
    textAlign: 'center',
    lineHeight: 20,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  galleryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(201,168,124,0.3)',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 999,
  },
  galleryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2d3335',
  },
  cameraBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#dee3e6',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 999,
  },
  cameraBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2d3335',
  },
  changeBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  changeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  overlayLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotActive: { backgroundColor: '#fff' },
  dotInactive: { backgroundColor: 'rgba(255,255,255,0.3)' },
});
