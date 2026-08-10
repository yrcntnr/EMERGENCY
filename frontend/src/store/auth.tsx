import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { storage } from "@/src/utils/storage";
import { api, safe } from "@/src/api/client";

if (Platform.OS !== "web") {
  WebBrowser.maybeCompleteAuthSession();
}

const TOKEN_KEY = "yharcan.session_token";

export interface Entitlement {
  tier: string; plan: string | null; ad_free: boolean;
  theme_storage_limit: number; cloud_prediction: boolean;
  cloud_dictionary: boolean; active: boolean;
  expires_at: string | null; source: string | null;
}

export interface User {
  user_id: string; email: string | null; name: string | null;
  picture: string | null; is_guest: boolean;
}

interface Ctx {
  user: User | null;
  entitlement: Entitlement | null;
  token: string | null;
  loading: boolean;
  isPremium: boolean;
  loginWithGoogle: () => Promise<void>;
  continueAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<Ctx | null>(null);

async function readToken() { return storage.secureGet<string>(TOKEN_KEY, ""); }

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const consumed = useRef<Set<string>>(new Set());

  const applyMe = useCallback(async (tok: string) => {
    try {
      const me = await api("/auth/me", { token: tok });
      setUser(me.user); setEntitlement(me.entitlement); setToken(tok);
      return true;
    } catch {
      return false;
    }
  }, []);

  const exchange = useCallback(async (sessionId: string) => {
    if (consumed.current.has(sessionId)) return;
    consumed.current.add(sessionId);
    try {
      const res = await api("/auth/session", { method: "POST", body: { session_id: sessionId } });
      await storage.secureSet(TOKEN_KEY, res.session_token);
      await applyMe(res.session_token);
    } catch (e) {
      // fall through silently — user stays on current state
    }
  }, [applyMe]);

  // Boot: process any pending session_id first, else restore existing token.
  useEffect(() => {
    (async () => {
      if (Platform.OS === "web") {
        const raw = window.location.hash + " " + window.location.search;
        const m = raw.match(/session_id=([^&#\s]+)/);
        if (m) {
          await exchange(decodeURIComponent(m[1]));
          const url = new URL(window.location.href);
          url.hash = ""; url.searchParams.delete("session_id");
          window.history.replaceState(window.history.state, "", url.toString());
          setLoading(false);
          return;
        }
      } else {
        const initial = await Linking.getInitialURL();
        const m = initial?.match(/session_id=([^&#\s]+)/);
        if (m) { await exchange(decodeURIComponent(m[1])); setLoading(false); return; }
      }
      const existing = await readToken();
      if (existing) await applyMe(existing);
      setLoading(false);
    })();

    if (Platform.OS !== "web") {
      const sub = Linking.addEventListener("url", ({ url }) => {
        const m = url.match(/session_id=([^&#\s]+)/);
        if (m) exchange(decodeURIComponent(m[1]));
      });
      return () => sub.remove();
    }
  }, [applyMe, exchange]);

  const loginWithGoogle = useCallback(async () => {
    const redirect = Platform.OS === "web"
      ? window.location.origin + "/"
      : Linking.createURL("");
    const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirect)}`;
    if (Platform.OS === "web") {
      window.location.href = authUrl;
      return;
    }
    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirect);
    let url: string | null = (result as any).url ?? null;
    if (!url) url = await Linking.getInitialURL();
    if (url) {
      const m = url.match(/session_id=([^&#\s]+)/);
      if (m) await exchange(decodeURIComponent(m[1]));
    }
  }, [exchange]);

  const continueAsGuest = useCallback(async () => {
    const existing = await readToken();
    if (existing && await applyMe(existing)) return;
    const res = await safe("/auth/guest", { method: "POST", body: {} });
    if (res) {
      await storage.secureSet(TOKEN_KEY, res.session_token);
      await applyMe(res.session_token);
    }
  }, [applyMe]);

  const logout = useCallback(async () => {
    if (token) await safe("/auth/logout", { method: "POST", token });
    await storage.secureRemove(TOKEN_KEY);
    setUser(null); setEntitlement(null); setToken(null);
  }, [token]);

  const refresh = useCallback(async () => {
    if (token) await applyMe(token);
  }, [token, applyMe]);

  const isPremium = !!entitlement?.active && entitlement.tier === "premium";

  return (
    <AuthContext.Provider value={{ user, entitlement, token, loading, isPremium, loginWithGoogle, continueAsGuest, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside provider");
  return ctx;
}
