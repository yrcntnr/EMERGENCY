import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { storage } from "@/src/utils/storage";
import type { LangCode } from "@/src/engine/types";

export type KeyPopup = "off" | "normal" | "large";
export type Vibration = "off" | "light" | "medium" | "strong";
export type KeySound = "off" | "low" | "medium" | "high";
export type OneHanded = "normal" | "left" | "right";
export type Appearance = "system" | "light" | "dark";

export interface Settings {
  appearance: Appearance;
  defaultMode: "t9" | "qwerty";
  enabledLangs: LangCode[];
  activeLang: LangCode;
  mixedLanguage: boolean;
  // general
  keyPopup: KeyPopup;
  longPressDelay: number;
  vibration: Vibration;
  keySound: KeySound;
  inputAnimation: boolean;
  popSmiley: boolean;
  toolbarEnabled: boolean;
  smartSuggestion: boolean;
  fullscreenText: boolean;
  typingSpeedMeter: boolean;
  // appearance / layout
  keyboardHeight: number;   // scale 0.8..1.3
  bottomMargin: number;     // px
  sideMargin: number;
  keySpacing: number;
  keyRadius: number;
  fontSize: number;         // scale 0.85..1.25
  oneHanded: OneHanded;
  candidateCount: 3 | 5 | 7;
  candidateStyle: "classic" | "modern";
  // smart input
  swipeTyping: boolean;
  sentenceGestures: boolean;
  prediction: boolean;
  autocorrect: boolean;
  autoSave: boolean;
  autoSpace: boolean;
  autoCapitalize: boolean;
  spaceSelectsNext: boolean;
  emojiPrediction: boolean;
  contextualPrediction: boolean;
  personalization: boolean;
  // gestures
  swipeToDelete: boolean;
  swipeCursor: boolean;
  spaceSwipeLang: boolean;
  gestureShortcuts: boolean;
  // privacy
  learningEnabled: boolean;
  cloudPrediction: boolean;
  contactAccess: boolean;
  analytics: boolean;
  crashReporting: boolean;
  // toolbar
  toolbar: string[];
  // theme
  activeThemeId: string;
}

export const DEFAULT_SETTINGS: Settings = {
  appearance: "system",
  defaultMode: "qwerty",
  enabledLangs: ["tr", "en"],
  activeLang: "tr",
  mixedLanguage: true,
  keyPopup: "normal",
  longPressDelay: 300,
  vibration: "light",
  keySound: "low",
  inputAnimation: true,
  popSmiley: true,
  toolbarEnabled: true,
  smartSuggestion: true,
  fullscreenText: false,
  typingSpeedMeter: false,
  keyboardHeight: 1,
  bottomMargin: 0,
  sideMargin: 0,
  keySpacing: 4,
  keyRadius: 12,
  fontSize: 1,
  oneHanded: "normal",
  candidateCount: 5,
  candidateStyle: "modern",
  swipeTyping: true,
  sentenceGestures: false,
  prediction: true,
  autocorrect: true,
  autoSave: true,
  autoSpace: true,
  autoCapitalize: true,
  spaceSelectsNext: true,
  emojiPrediction: true,
  contextualPrediction: true,
  personalization: true,
  swipeToDelete: true,
  swipeCursor: true,
  spaceSwipeLang: true,
  gestureShortcuts: false,
  learningEnabled: true,
  cloudPrediction: false,
  contactAccess: false,
  analytics: true,
  crashReporting: true,
  toolbar: ["language", "emoji", "clipboard", "voice", "resize", "layout",
    "keysound", "prediction", "gif", "sticker", "theme", "settings"],
  activeThemeId: "theme_moss",
};

const KEY = "yharcan.settings.v1";
const ONBOARD_KEY = "yharcan.onboarded.v1";

interface Ctx {
  settings: Settings;
  ready: boolean;
  onboarded: boolean;
  update: (patch: Partial<Settings>) => void;
  setOnboarded: (v: boolean) => void;
  reset: () => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [onboarded, setOnb] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const stored = await storage.getItem<any>(KEY, null);
      if (stored) setSettings({ ...DEFAULT_SETTINGS, ...stored });
      const ob = await storage.getItem<boolean>(ONBOARD_KEY, false);
      setOnb(!!ob);
      setReady(true);
    })();
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      storage.setItem(KEY, next as any);
      return next;
    });
  }, []);

  const setOnboarded = useCallback((v: boolean) => {
    setOnb(v);
    storage.setItem(ONBOARD_KEY, v);
  }, []);

  const reset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    storage.setItem(KEY, DEFAULT_SETTINGS as any);
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, ready, onboarded, update, setOnboarded, reset }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings outside provider");
  return ctx;
}
