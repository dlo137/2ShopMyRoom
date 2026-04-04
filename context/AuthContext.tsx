/**
 * context/AuthContext.tsx — Auth State Provider
 *
 * RELATED FILES:
 *   - lib/supabase.ts          → Supabase client used here
 *   - app/_layout.tsx          → Wrap your <Stack> with <AuthProvider>
 *   - services/IAPService.ts   → Call IAPService.init() AFTER auth is ready
 *
 * USAGE in _layout.tsx:
 *   import { AuthProvider } from "@/context/AuthContext";
 *   <AuthProvider><Stack /></AuthProvider>
 *
 * USAGE in any screen:
 *   import { useAuth } from "@/context/AuthContext";
 *   const { session, user, loading, isAnonymous } = useAuth();
 *
 * ⚠️ LAUNCH CRASH NOTE:
 *   We call supabase.auth.getSession() inside useEffect (not at module level)
 *   to avoid reading AsyncStorage before the JS runtime is fully ready.
 *   Never move the getSession() call outside of a useEffect or event handler.
 */

import { supabase } from "@/lib/supabase";
import { Session, User } from "@supabase/supabase-js";
import React, { createContext, useContext, useEffect, useState } from "react";
import * as Application from "expo-application";
import { Platform } from "react-native";

type AuthContextType = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  isAnonymous: boolean;
  signOut: () => Promise<void>;
  signInAnonymously: () => Promise<void>;
  upgradeAccount: (email: string, password: string, name?: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  loading: true,
  isAnonymous: false,
  signOut: async () => {},
  signInAnonymously: async () => {},
  upgradeAccount: async () => {},
});

async function getDeviceId(): Promise<string | null> {
  try {
    if (Platform.OS === "ios") {
      return await Application.getIosIdForVendorAsync();
    } else {
      return Application.getAndroidId();
    }
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ✅ Safe: runs after mount, not at module load time
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  const signInAnonymously = async () => {
    // Already signed in — nothing to do
    if (session?.user) {
      console.log("[AuthContext] signInAnonymously: already have session, skipping");
      return;
    }

    console.log("[AuthContext] signInAnonymously: creating anonymous user...");
    const deviceId = await getDeviceId();
    const guestNumber = Math.floor(1000 + Math.random() * 9000);
    const guestName = `Guest${guestNumber}`;
    const { data, error } = await supabase.auth.signInAnonymously({
      options: {
        data: { device_id: deviceId, display_name: guestName },
      },
    });

    if (error) {
      console.warn("[AuthContext] Anonymous sign-in failed:", error.message, error.status);
      return;
    }

    console.log("[AuthContext] Anonymous auth user created:", data.user?.id);
    const userId = data.user?.id;
    if (userId) {
      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: userId,
          email: null,
          display_name: guestName,
          has_seen_paywall: false,
          is_pro_version: false,
          is_trial_version: false,
        },
        { onConflict: "id" }
      );
      if (profileError) {
        console.warn("[AuthContext] Anonymous profile upsert failed:", profileError.message);
      }
    }
  };

  /**
   * Upgrades an anonymous account to a full account by linking an email + password.
   * The anonymous user ID is preserved — all their data stays intact.
   */
  const upgradeAccount = async (email: string, password: string, name?: string) => {
    const { error } = await supabase.auth.updateUser({
      email,
      password,
      data: name ? { display_name: name } : undefined,
    });

    if (error) throw error;

    // Upsert profile row with real email now that we have it
    const userId = session?.user?.id;
    if (userId) {
      await supabase.from("profiles").upsert(
        {
          id: userId,
          email,
          display_name: name ?? email.split("@")[0],
        },
        { onConflict: "id" }
      );
    }
  };

  const isAnonymous = session?.user?.is_anonymous ?? false;

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading,
        isAnonymous,
        signOut,
        signInAnonymously,
        upgradeAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
