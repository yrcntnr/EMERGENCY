import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { storage } from "@/src/utils/storage";
import {
  Personalization, emptyPersonalization, learn as engLearn,
  addUserWord as engAdd, removeUserWord as engRemove, forgetLearned,
  recordRecent,
} from "@/src/engine";
import type { LangCode } from "@/src/engine/types";

export interface ClipItem { id: string; text: string; pinned: boolean; createdAt: number; }
export interface Shortcut { id: string; trigger: string; expansion: string; lang: LangCode; enabled: boolean; }

const P_KEY = "yharcan.personalization.v1";
const CLIP_KEY = "yharcan.clipboard.v1";
const SC_KEY = "yharcan.shortcuts.v1";
const TH_KEY = "yharcan.installedThemes.v1";

const CLIP_TTL = 1000 * 60 * 60 * 24; // unpinned items expire after 24h

interface Ctx {
  p: Personalization;
  clipboard: ClipItem[];
  shortcuts: Shortcut[];
  installedThemes: string[];
  ready: boolean;
  learnWord: (w: string, lang: LangCode) => void;
  recordUse: (w: string) => void;
  addWord: (w: string, lang: LangCode, shortcut?: string) => void;
  removeWord: (w: string) => void;
  clearLearned: () => void;
  setLearningEnabled: (v: boolean) => void;
  importWords: (words: { word: string; lang: LangCode }[]) => void;
  addClip: (text: string) => void;
  pinClip: (id: string) => void;
  deleteClip: (id: string) => void;
  clearClips: () => void;
  addShortcut: (s: Omit<Shortcut, "id">) => void;
  updateShortcut: (id: string, patch: Partial<Shortcut>) => void;
  deleteShortcut: (id: string) => void;
  installTheme: (id: string) => void;
  uninstallTheme: (id: string) => void;
}

const PersonalizationContext = createContext<Ctx | null>(null);

export function PersonalizationProvider({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState<Personalization>(emptyPersonalization());
  const [clipboard, setClipboard] = useState<ClipItem[]>([]);
  const [shortcuts, setShortcuts] = useState<Shortcut[]>([]);
  const [installedThemes, setInstalled] = useState<string[]>(["theme_moss", "theme_daylight", "theme_charcoal"]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const sp = await storage.getItem<any>(P_KEY, null);
      if (sp) setP({ ...emptyPersonalization(), ...sp });
      const scl = await storage.getItem<ClipItem[]>(CLIP_KEY, []);
      const fresh = (scl || []).filter((c) => c.pinned || Date.now() - c.createdAt < CLIP_TTL);
      setClipboard(fresh);
      const ssc = await storage.getItem<Shortcut[]>(SC_KEY, null as any);
      setShortcuts(ssc || [
        { id: "sc1", trigger: "brb", expansion: "Birazdan döneceğim.", lang: "tr", enabled: true },
        { id: "sc2", trigger: "slm", expansion: "Selam, nasılsın?", lang: "tr", enabled: true },
      ]);
      const th = await storage.getItem<string[]>(TH_KEY, null as any);
      if (th) setInstalled(th);
      setReady(true);
    })();
  }, []);

  const persistP = (next: Personalization) => { setP(next); storage.setItem(P_KEY, next as any); };
  const persistClip = (next: ClipItem[]) => { setClipboard(next); storage.setItem(CLIP_KEY, next as any); };
  const persistSc = (next: Shortcut[]) => { setShortcuts(next); storage.setItem(SC_KEY, next as any); };
  const persistTh = (next: string[]) => { setInstalled(next); storage.setItem(TH_KEY, next as any); };

  const learnWord = useCallback((w: string, lang: LangCode) => setP((prev) => { const n = engLearn(prev, w, lang); storage.setItem(P_KEY, n as any); return n; }), []);
  const recordUse = useCallback((w: string) => setP((prev) => { const n = recordRecent(prev, w); storage.setItem(P_KEY, n as any); return n; }), []);
  const addWord = useCallback((w: string, lang: LangCode, sc?: string) => setP((prev) => { const n = engAdd(prev, w, lang, sc); storage.setItem(P_KEY, n as any); return n; }), []);
  const removeWord = useCallback((w: string) => setP((prev) => { const n = engRemove(prev, w); storage.setItem(P_KEY, n as any); return n; }), []);
  const clearLearned = useCallback(() => setP((prev) => { const n = forgetLearned(prev); storage.setItem(P_KEY, n as any); return n; }), []);
  const setLearningEnabled = useCallback((v: boolean) => setP((prev) => { const n = { ...prev, enabled: v }; storage.setItem(P_KEY, n as any); return n; }), []);
  const importWords = useCallback((words: { word: string; lang: LangCode }[]) => setP((prev) => {
    let n = prev; for (const { word, lang } of words) n = engAdd(n, word, lang);
    storage.setItem(P_KEY, n as any); return n;
  }), []);

  const addClip = useCallback((text: string) => {
    const t = text.trim(); if (!t) return;
    setClipboard((prev) => {
      const next = [{ id: `c_${Date.now()}`, text: t, pinned: false, createdAt: Date.now() }, ...prev.filter((c) => c.text !== t)].slice(0, 50);
      storage.setItem(CLIP_KEY, next as any); return next;
    });
  }, []);
  const pinClip = useCallback((id: string) => setClipboard((prev) => { const n = prev.map((c) => c.id === id ? { ...c, pinned: !c.pinned } : c); storage.setItem(CLIP_KEY, n as any); return n; }), []);
  const deleteClip = useCallback((id: string) => setClipboard((prev) => { const n = prev.filter((c) => c.id !== id); storage.setItem(CLIP_KEY, n as any); return n; }), []);
  const clearClips = useCallback(() => setClipboard((prev) => { const n = prev.filter((c) => c.pinned); storage.setItem(CLIP_KEY, n as any); return n; }), []);

  const addShortcut = useCallback((s: Omit<Shortcut, "id">) => persistSc([{ ...s, id: `sc_${Date.now()}` }, ...shortcuts]), [shortcuts]);
  const updateShortcut = useCallback((id: string, patch: Partial<Shortcut>) => persistSc(shortcuts.map((s) => s.id === id ? { ...s, ...patch } : s)), [shortcuts]);
  const deleteShortcut = useCallback((id: string) => persistSc(shortcuts.filter((s) => s.id !== id)), [shortcuts]);

  const installTheme = useCallback((id: string) => setInstalled((prev) => { if (prev.includes(id)) return prev; const n = [...prev, id]; storage.setItem(TH_KEY, n as any); return n; }), []);
  const uninstallTheme = useCallback((id: string) => setInstalled((prev) => { const n = prev.filter((t) => t !== id); storage.setItem(TH_KEY, n as any); return n; }), []);

  return (
    <PersonalizationContext.Provider value={{
      p, clipboard, shortcuts, installedThemes, ready,
      learnWord, recordUse, addWord, removeWord, clearLearned, setLearningEnabled, importWords,
      addClip, pinClip, deleteClip, clearClips,
      addShortcut, updateShortcut, deleteShortcut, installTheme, uninstallTheme,
    }}>
      {children}
    </PersonalizationContext.Provider>
  );
}

export function usePersonalization() {
  const ctx = useContext(PersonalizationContext);
  if (!ctx) throw new Error("usePersonalization outside provider");
  return ctx;
}
