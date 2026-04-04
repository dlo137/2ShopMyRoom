import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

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
  errorBg: '#FEF2F2',
  success: '#16A34A',
  successBg: '#DCFCE7',
};
const spacing = { lg: 20, xl: 24, xxl: 32, xxxl: 40, md: 16 };
const radius = { md: 10, lg: 16, xl: 20, full: 999 };

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut, isAnonymous } = useAuth();

  const [isPro, setIsPro] = useState(false);
  const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);
  const [creditsLeft, setCreditsLeft] = useState<number | null>(null);
  const [generationsCount, setGenerationsCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('is_pro_version, subscription_plan, credits_current, generations_count')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setIsPro(data.is_pro_version ?? false);
          setSubscriptionPlan(data.subscription_plan ?? null);
          setCreditsLeft(data.credits_current ?? null);
          setGenerationsCount(data.generations_count ?? 0);
        }
      });
  }, [user?.id]);

  const planLabel = isPro
    ? subscriptionPlan?.includes('Weekly')
      ? 'Weekly Pro'
      : subscriptionPlan?.includes('Yearly')
      ? 'Yearly Pro'
      : 'Monthly Pro'
    : 'Free Plan';

  const displayName = isAnonymous
    ? (user?.user_metadata?.display_name ?? 'Guest')
    : (user?.email?.split('@')[0] ?? 'User');
  const email = isAnonymous ? 'Anonymous Account' : (user?.email ?? '');
  const initials = displayName.charAt(0).toUpperCase();

  function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        onPress: async () => {
          await signOut();
          router.replace('/onboarding');
        },
      },
    ]);
  }

  function handleDeleteAccount() {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all your data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase.functions.invoke('delete-account');
              if (error) throw error;
              await signOut();
              router.replace('/onboarding');
            } catch (err: any) {
              Alert.alert('Error', err?.message ?? 'Failed to delete account. Please try again.');
            }
          },
        },
      ]
    );
  }

  function handleRestorePurchases() {
    Alert.alert('Coming Soon', 'Purchase restore will be available in a future update.');
  }

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        {/* USER INFO */}
        <View style={s.card}>
          <View style={s.avatarCircle}>
            <Text style={s.avatarText}>{initials}</Text>
          </View>
          <Text style={s.displayName}>{displayName}</Text>
          <Text style={s.email}>{email}</Text>
        </View>

        {/* PLAN CARD */}
        <View style={s.card}>
          <View style={s.planRow}>
            <View style={s.planTitleRow}>
              <Ionicons
                name={isPro ? 'star' : 'star-outline'}
                size={16}
                color={isPro ? '#F59E0B' : colors.textMuted}
              />
              <Text style={s.planTitle}>{planLabel}</Text>
            </View>
            {isPro && (
              <View style={s.proBadge}>
                <Text style={s.proBadgeText}>Active</Text>
              </View>
            )}
          </View>

          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statValue}>{generationsCount}</Text>
              <Text style={s.statLabel}>Rooms Designed</Text>
            </View>
            {creditsLeft !== null && (
              <>
                <View style={s.statDivider} />
                <View style={s.statItem}>
                  <Text style={s.statValue}>{creditsLeft}</Text>
                  <Text style={s.statLabel}>Generations Left</Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* SETTINGS */}
        <View style={s.card}>
          <Text style={s.sectionLabel}>Account</Text>

          <SettingsRow
            icon="refresh-outline"
            title="Restore Purchases"
            subtitle="Recover a previous purchase"
            onPress={handleRestorePurchases}
          />

          <View style={s.separator} />

          <SettingsRow
            icon="log-out-outline"
            title="Sign Out"
            subtitle="Sign out of your account"
            onPress={handleSignOut}
          />

          <View style={s.separator} />

          <SettingsRow
            icon="trash-outline"
            title="Delete Account"
            subtitle="Permanently delete your account"
            onPress={handleDeleteAccount}
            destructive
          />
        </View>

        <Text style={s.version}>ShopMyRoom · v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

type SettingsRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
  destructive?: boolean;
};

function SettingsRow({ icon, title, subtitle, onPress, destructive }: SettingsRowProps) {
  return (
    <TouchableOpacity style={s.settingsRow} onPress={onPress} activeOpacity={0.7}>
      <View style={[s.settingsIcon, destructive && s.settingsIconDestructive]}>
        <Ionicons
          name={icon}
          size={16}
          color={destructive ? colors.error : colors.textSecondary}
        />
      </View>
      <View style={s.settingsText}>
        <Text style={[s.settingsTitle, destructive && { color: colors.error }]}>{title}</Text>
        <Text style={s.settingsSubtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.border} />
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },

  // CARD
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },

  // USER
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2d3335',
  },
  displayName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  email: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  // PLAN
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  planTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  planTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  proBadge: {
    backgroundColor: colors.successBg,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  proBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.success,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.lg,
    padding: 14,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
  },

  // SETTINGS
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  settingsIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsIconDestructive: {
    backgroundColor: colors.errorBg,
  },
  settingsText: {
    flex: 1,
    gap: 1,
  },
  settingsTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.text,
  },
  settingsSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: 46,
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
});
