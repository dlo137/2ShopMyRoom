import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const colors = {
  bg: '#F9F9F8',
  surface: '#FFFFFF',
  surfaceSecondary: '#F0EFED',
  text: '#1A1A18',
  textSecondary: '#6B6B68',
  textMuted: '#A3A39F',
  primary: '#C9A87C',
  border: '#E5E5E3',
  error: '#DC2626',
};
const spacing = { lg: 20, xxxl: 40 };
const radius = { lg: 16, full: 999 };

type GenerationWithProducts = {
  id: string;
  user_id: string;
  original_image_url: string | null;
  generated_image_url: string | null;
  style: string;
  status: 'complete' | 'processing';
  created_at: string;
  products: any[];
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = (SCREEN_WIDTH - spacing.lg * 2 - 12) / 2;

export default function OtherScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [generations, setGenerations] = useState<GenerationWithProducts[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userId = user?.id;

  const refetch = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    supabase
      .from('generations')
      .select('*, products(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (fetchError) setError(fetchError.message);
        else setGenerations(data ?? []);
        setLoading(false);
      });
  }, [userId]);

  useFocusEffect(useCallback(() => {
    refetch();
  }, [userId]));

  function handleDelete(gen: GenerationWithProducts) {
    Alert.alert(
      'Delete Design',
      'This will permanently remove this design and its products.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            // Optimistically remove from UI
            setGenerations((prev) => prev.filter((g) => g.id !== gen.id));
            const { error } = await supabase
              .from('generations')
              .delete()
              .eq('id', gen.id);
            if (error) {
              // Restore on failure
              setGenerations((prev) => [gen, ...prev].sort(
                (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              ));
              Alert.alert('Error', 'Could not delete. Please try again.');
            }
          },
        },
      ]
    );
  }

  function handleCardPress(gen: GenerationWithProducts) {
    router.push({
      pathname: '/results',
      params: {
        generatedImageUrl: gen.generated_image_url ?? gen.original_image_url ?? '',
        originalImageUri: gen.original_image_url ?? '',
        productsJson: JSON.stringify(
          gen.products.map((p: any) => ({ query: p.name, product: p }))
        ),
        selectedStyle: gen.style,
      },
    });
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    const diffDays = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={s.loadingText}>Loading your designs...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.centered}>
          <View style={s.emptyIconWrap}>
            <Ionicons name="alert-circle-outline" size={32} color={colors.error} />
          </View>
          <Text style={s.emptyTitle}>Something went wrong</Text>
          <Text style={s.emptySubtitle}>{error}</Text>
          <TouchableOpacity style={s.ctaButton} onPress={refetch}>
            <Text style={s.ctaButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (generations.length === 0) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.centered}>
          <View style={s.emptyIconWrap}>
            <Ionicons name="color-wand-outline" size={32} color={colors.textMuted} />
          </View>
          <Text style={s.emptyTitle}>No designs yet</Text>
          <Text style={s.emptySubtitle}>
            Take a photo of your room and pick a style to generate your first AI redesign.
          </Text>
          <TouchableOpacity
            style={s.ctaButton}
            onPress={() => router.push('/(home)/home')}
          >
            <Ionicons name="sparkles" size={15} color="#2d3335" />
            <Text style={s.ctaButtonText}>Design a Room</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <FlatList
        data={generations}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={s.grid}
        columnWrapperStyle={s.row}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={s.header}>
            <View>
              <Text style={s.headerTitle}>History</Text>
              <Text style={s.headerSubtitle}>
                {generations.length} room{generations.length !== 1 ? 's' : ''}
              </Text>
            </View>
            <TouchableOpacity
              style={s.newButton}
              onPress={() => router.push('/(home)/home')}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color="#2d3335" />
              <Text style={s.newButtonText}>New</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const imageUri = item.generated_image_url ?? item.original_image_url;
          const isComplete = item.status === 'complete';

          return (
            <TouchableOpacity
              style={s.card}
              onPress={() => handleCardPress(item)}
              onLongPress={() => handleDelete(item)}
              delayLongPress={400}
              activeOpacity={0.85}
            >
              <View style={s.imageWrap}>
                {imageUri ? (
                  <Image source={{ uri: imageUri }} style={s.image} resizeMode="cover" />
                ) : (
                  <View style={s.imagePlaceholder}>
                    <Ionicons name="image-outline" size={28} color={colors.textMuted} />
                  </View>
                )}
                <View style={[s.badge, isComplete ? s.badgeDone : s.badgePending]}>
                  <Text style={s.badgeText}>{isComplete ? 'Done' : 'Processing'}</Text>
                </View>
                <TouchableOpacity style={s.deleteBadge} onPress={() => handleDelete(item)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={12} color="#fff" />
                </TouchableOpacity>
              </View>

              <View style={s.cardBody}>
                <Text style={s.styleName}>{item.style}</Text>
                <View style={s.cardMeta}>
                  <Text style={s.dateText}>{formatDate(item.created_at)}</Text>
                  {item.products.length > 0 && (
                    <View style={s.itemsBadge}>
                      <Text style={s.itemsText}>{item.products.length} items</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  ctaButtonText: {
    color: '#2d3335',
    fontSize: 15,
    fontWeight: '600',
  },

  // Grid
  grid: {
    padding: spacing.lg,
    paddingTop: spacing.xxxl,
    paddingBottom: 40,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 1,
  },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  newButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2d3335',
  },

  // Card
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  imageWrap: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: CARD_WIDTH,
  },
  imagePlaceholder: {
    width: '100%',
    height: CARD_WIDTH,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  badgeDone: {
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  badgePending: {
    backgroundColor: 'rgba(217,119,6,0.85)',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.2,
  },
  deleteBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: 10,
    gap: 6,
  },
  styleName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  itemsBadge: {
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  itemsText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});
