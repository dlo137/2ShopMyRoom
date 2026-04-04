/**
 * components/paywall/PaywallScreen.tsx — Subscription Paywall
 *
 * RELATED FILES:
 *   - services/IAPService.ts   → All purchase logic lives here, not in this file
 *   - constants/iap.ts         → PLANS array drives the UI; PRODUCT_IDS used by IAPService
 *   - app/_layout.tsx          → IAPService.init() must be called before this screen renders
 *   - context/AuthContext.tsx  → Optionally gate paywall behind auth (useAuth)
 *
 * HOW IT WORKS:
 *   1. On mount, fetches live product data from App Store via IAPService.getProducts()
 *   2. Falls back to static prices in constants/iap.ts if fetch fails (e.g. simulator)
 *   3. User taps a plan → IAPService.purchase(productId) is called
 *   4. The purchaseUpdatedListener in IAPService (set up in _layout.tsx) handles the result
 *   5. onSuccess prop is called → navigate away / unlock content
 *
 * ⚠️ TESTING NOTE:
 *   IAP does NOT work in Expo Go or the iOS Simulator.
 *   You need a real device + a TestFlight or production build.
 *   Use a Sandbox Tester account (App Store Connect → Users & Access → Sandbox).
 *
 * ⚠️ UI NOTE:
 *   This is a barebones functional shell. Style it to match your app.
 *   The `highlight` flag in PLANS can drive a "Best Value" badge.
 */

import { PLANS } from "@/constants/iap";
import { iapService, getIAPLogs, setIAPLogListener } from "@/services/IAPService";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  StatusBar,
  Image,
} from "react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { Subscription } from "react-native-iap";

type Props = {
  onSuccess: (planId: string) => void;
  onDismiss: () => void;
};

export default function PaywallScreen({ onSuccess, onDismiss }: Props) {
  const router = useRouter();
  const [products, setProducts] = useState<Subscription[]>([]);
  const [selectedId, setSelectedId] = useState<string>(
    PLANS.find((p) => p.highlight)?.id ?? PLANS[0].id
  );
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [debugVisible, setDebugVisible] = useState(false);
  const [debugLogs, setDebugLogs] = useState(getIAPLogs());
  const [titleTaps, setTitleTaps] = useState(0);

  useEffect(() => {
    setIAPLogListener(() => setDebugLogs(getIAPLogs()));
    return () => setIAPLogListener(null);
  }, []);

  const handleTitleTap = () => {
    const next = titleTaps + 1;
    setTitleTaps(next);
    if (next >= 5) {
      setDebugVisible((v) => !v);
      setTitleTaps(0);
    }
  };

  useEffect(() => {
    const isProduction = !__DEV__;
    if (!isProduction) {
      setLoading(false); // show static prices from constants/iap.ts
      return;
    }
    iapService.getProducts().then(setProducts).finally(() => setLoading(false));
  }, []);

  /**
   * Returns live price string from App Store if available,
   * otherwise falls back to the static price in constants/iap.ts.
   */
  // Some stores return 'localizedPrice' on the product, but it's not in the Subscription type
  const getPriceForPlan = (planId: string): string => {
    const live = products.find((p) => (p as any).id === planId);
    // @ts-expect-error: 'localizedPrice' is not in Subscription type but exists at runtime
    if (live && (live as any).localizedPrice) return (live as any).localizedPrice;
    return PLANS.find((p) => p.id === planId)?.price ?? "";
  };

  const handlePurchase = async () => {
    setPurchasing(true);
    try {
      // purchase() resolves only after finishTransaction confirms the purchase
      await iapService.purchase(selectedId);
      onSuccess(selectedId);
    } catch (err: any) {
      Alert.alert("Purchase Failed", err?.message ?? "Something went wrong. Please try again.");
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <LinearGradient
      colors={["#FDFAF6", "#F5EFE6", "#FDFAF6"]}
      style={{ flex: 1 }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#FDFAF6" />
      <View style={styles.flexFill}>
        {/* Header row */}
        <View style={styles.headerRow}>
          <Pressable onPress={() => router.replace('/onboarding')} hitSlop={12}>
            <Ionicons name="close" size={24} color={MUTED} />
          </Pressable>
          <Pressable onPress={() => Alert.alert("Restore Purchases", "Restoring your purchases…")} hitSlop={12}>
            <Text style={styles.restoreText}>Restore</Text>
          </Pressable>
        </View>
        <View style={styles.topSection}>
          <View style={styles.iconWrap}>
            <View style={styles.iconGlow} />
            <Image
              source={require("@/assets/icon.png")}
              style={styles.icon}
              resizeMode="cover"
            />
          </View>
          <Pressable onPress={handleTitleTap}>
            <Text style={styles.title}>Design Your Dream Room</Text>
          </Pressable>
          <Text style={styles.subtitle}>
            Instantly redesign your space with AI and shop every look, no more guesswork, just beautiful rooms. From your cart to your home, effortlessly.
          </Text>
          {debugVisible && (
            <View style={styles.debugPanel}>
              <Text style={styles.debugTitle}>IAP Debug Log</Text>
              <ScrollView style={styles.debugScroll} nestedScrollEnabled>
                {debugLogs.length === 0 ? (
                  <Text style={styles.debugRow}>No events yet</Text>
                ) : (
                  [...debugLogs].reverse().map((log, i) => (
                    <Text key={i} style={styles.debugRow}>
                      <Text style={styles.debugTime}>{log.time} </Text>{log.msg}
                    </Text>
                  ))
                )}
              </ScrollView>
              <Pressable onPress={() => setDebugVisible(false)}>
                <Text style={styles.debugClose}>Close</Text>
              </Pressable>
            </View>
          )}
        </View>
        <View style={styles.bottomSection}>
          <ScrollView contentContainerStyle={styles.bottomScroll} keyboardShouldPersistTaps="handled">
            {/* Plan selector */}
            {PLANS.map((plan) => (
              <Pressable
                key={plan.id}
                style={[styles.planCard, selectedId === plan.id && styles.planCardSelected]}
                onPress={() => setSelectedId(plan.id)}
              >
                <View>
                  <Text style={styles.planLabel}>{plan.label}</Text>
                  {plan.highlight && <Text style={styles.badge}>BEST VALUE</Text>}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.planPrice}>
                    {getPriceForPlan(plan.id)}
                  </Text>
                  <Text style={styles.planGenerations}>{plan.generations}</Text>
                </View>
              </Pressable>
            ))}

            {/* CTA */}
            <Pressable
              style={[styles.ctaButton, purchasing && styles.ctaButtonDisabled]}
              onPress={handlePurchase}
              disabled={purchasing}
            >
              {purchasing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.ctaText}>Start Designing</Text>
              )}
            </Pressable>

            {/* Legal */}
            <Text style={styles.legal}>
              Subscriptions auto-renew unless cancelled at least 24 hours before the end of the current
              period. Manage or cancel anytime in your Apple ID settings.
            </Text>


          </ScrollView>
        </View>
      </View>
    </LinearGradient>
  );
}

const TEXT = '#1a1a18';
const MUTED = '#6B6B68';
const GOLD = '#C9A87C';
const GOLD_DARK = '#b8966a';
const styles = StyleSheet.create({
  flexFill: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 4,
  },
  restoreText: {
    fontSize: 13,
    color: MUTED,
    fontWeight: '500',
  },
  topSection: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 48,
    paddingHorizontal: 24,
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  bottomScroll: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  iconGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 32,
    backgroundColor: '#F5C842',
    shadowColor: '#F5C842',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 30,
    elevation: 0,
  },
  icon: {
    width: 120,
    height: 120,
    borderRadius: 32,
    backgroundColor: '#fff',
    alignSelf: 'center',
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: GOLD_DARK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 2,
  },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 8, color: TEXT, textAlign: 'center' },
  subtitle: { fontSize: 16, color: MUTED, marginBottom: 24, textAlign: 'center' },
  planCard: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#e5e7eb",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  planCardSelected: { borderColor: '#F5C842', backgroundColor: "#FFFBEA" },
  planLabel: { fontSize: 16, fontWeight: "600", color: TEXT },
  badge: { fontSize: 11, color: GOLD_DARK, fontWeight: "700", marginTop: 2, backgroundColor: '#F5EFE6', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  planPrice: { fontSize: 16, fontWeight: "700", color: TEXT },
  planPeriod: { fontSize: 13, fontWeight: "400", color: MUTED },
  planGenerations: { fontSize: 11, color: MUTED, marginTop: 2 },
  ctaButton: {
    backgroundColor: '#2d3335',
    borderRadius: 14,
    paddingVertical: 16,
    width: "100%",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
    shadowColor: GOLD_DARK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  ctaButtonDisabled: { opacity: 0.6 },
  ctaText: { color: "#F5F0EB", fontSize: 17, fontWeight: "700" },
  legal: { fontSize: 11, color: MUTED, textAlign: "center", marginBottom: 16 },
  dismiss: { fontSize: 14, color: MUTED, textAlign: 'center', marginTop: 2 },
  debugPanel: {
    width: "100%",
    backgroundColor: "#f1f5f9",
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  debugTitle: { color: MUTED, fontSize: 11, fontWeight: "700", marginBottom: 6 },
  debugScroll: { maxHeight: 200 },
  debugRow: { color: TEXT, fontSize: 10, fontFamily: "monospace", marginBottom: 3 },
  debugTime: { color: GOLD },
  debugClose: { color: GOLD_DARK, fontSize: 12, textAlign: "right", marginTop: 8 },
});
