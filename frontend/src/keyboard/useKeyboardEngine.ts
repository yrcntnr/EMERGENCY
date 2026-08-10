import { useCallback, useMemo, useRef, useState } from "react";
import { suggest, correct } from "@/src/engine";
import type { Candidate, LangCode } from "@/src/engine/types";
import type { Personalization } from "@/src/engine";
import { emojiSuggest } from "@/src/engine/emoji";
import type { Settings } from "@/src/store/settings";
import type { Shortcut } from "@/src/store/personalization";

export type Mode = "t9" | "qwerty" | "symbols" | "symbols2" | "numeric" | "emoji";
export type Shift = "off" | "shift" | "caps";

interface Cfg {
  settings: Settings;
  p: Personalization;
  shortcuts: Shortcut[];
  onLearn: (word: string, lang: LangCode) => void;
}

const WORD_BOUNDARY = /[^a-zçğıiöşü0-9]/i;

function lastWord(text: string): string {
  const m = text.match(/([a-zA-ZçğıiİöşüÇĞÖŞÜ]+)$/);
  return m ? m[1] : "";
}
function prevWord(text: string): string {
  const parts = text.trim().split(/\s+/);
  return parts.length ? parts[parts.length - 1] : "";
}

export function useKeyboardEngine(cfg: Cfg) {
  const { settings, p, shortcuts, onLearn } = cfg;
  const [text, setText] = useState("");
  const [t9buf, setT9buf] = useState("");
  const [mode, setMode] = useState<Mode>(settings.defaultMode);
  const [lang, setLang] = useState<LangCode>(settings.activeLang);
  const [shift, setShift] = useState<Shift>("off");
  const typed = useRef({ chars: 0, start: 0 });
  const [wpm, setWpm] = useState(0);

  const langs = useMemo<LangCode[]>(() => {
    if (settings.mixedLanguage) return settings.enabledLangs;
    return [lang];
  }, [settings.mixedLanguage, settings.enabledLangs, lang]);

  const composing = mode === "t9" ? t9buf : lastWord(text);

  const suggestions: Candidate[] = useMemo(() => {
    if (!settings.prediction) return [];
    return suggest({
      composing,
      mode: mode === "t9" ? "t9" : "qwerty",
      langs, personalization: p,
      prevWord: composing ? undefined : prevWord(text),
      limit: settings.candidateCount,
    });
  }, [composing, mode, langs, p, text, settings.prediction, settings.candidateCount]);

  const emojiSuggestions: string[] = useMemo(() => {
    if (!settings.emojiPrediction || mode === "t9" || !composing) return [];
    return emojiSuggest(composing);
  }, [composing, settings.emojiPrediction, mode]);

  const bumpTyped = () => {
    const now = Date.now();
    if (!typed.current.start) typed.current.start = now;
    typed.current.chars += 1;
    const mins = (now - typed.current.start) / 60000;
    if (mins > 0) setWpm(Math.round((typed.current.chars / 5) / mins));
  };

  const autoShift = useCallback((t: string) => {
    if (!settings.autoCapitalize) return;
    if (t === "" || /[.!?]\s$/.test(t)) setShift("shift");
  }, [settings.autoCapitalize]);

  const applyCase = (ch: string) => {
    if (shift === "off") return ch;
    return ch.toLocaleUpperCase(lang === "tr" ? "tr" : "en");
  };

  const onLetter = useCallback((ch: string) => {
    bumpTyped();
    setText((t) => {
      const nt = t + applyCase(ch);
      return nt;
    });
    if (shift === "shift") setShift("off");
  }, [shift, lang]);

  const onDigit = useCallback((d: string) => {
    bumpTyped();
    setT9buf((b) => b + d);
  }, []);

  const commitWord = useCallback((word: string, replaceComposingLen: number, addSpace: boolean) => {
    setText((t) => {
      const base = replaceComposingLen > 0 ? t.slice(0, t.length - replaceComposingLen) : t;
      const withWord = base + word + (addSpace && settings.autoSpace ? " " : "");
      return withWord;
    });
    onLearn(word, lang);
  }, [lang, onLearn, settings.autoSpace]);

  const selectCandidate = useCallback((word: string) => {
    if (mode === "t9") {
      commitWord(word, 0, true);
      setT9buf("");
    } else {
      commitWord(word, composing.length, true);
    }
    autoShift(word + " ");
  }, [mode, composing, commitWord, autoShift]);

  const space = useCallback(() => {
    if (mode === "t9") {
      if (t9buf && suggestions.length) {
        commitWord(suggestions[0].word, 0, true);
      } else {
        setText((t) => t + " ");
      }
      setT9buf("");
      return;
    }
    // qwerty: shortcut expansion first, then autocorrect
    const cw = lastWord(text);
    const sc = shortcuts.find((s) => s.enabled && s.trigger === cw);
    if (sc) {
      commitWord(sc.expansion, cw.length, true);
      return;
    }
    if (settings.autocorrect && cw) {
      const fix = correct(cw, langs, p);
      if (fix && fix !== cw) {
        commitWord(fix, cw.length, true);
        return;
      }
    }
    if (cw) onLearn(cw, lang);
    setText((t) => t + " ");
    autoShift(text + " ");
  }, [mode, t9buf, suggestions, text, shortcuts, settings.autocorrect, langs, p, commitWord, onLearn, lang, autoShift]);

  const backspace = useCallback(() => {
    if (mode === "t9" && t9buf) { setT9buf((b) => b.slice(0, -1)); return; }
    setText((t) => t.slice(0, -1));
  }, [mode, t9buf]);

  const enter = useCallback(() => {
    if (mode === "t9" && t9buf && suggestions.length) { commitWord(suggestions[0].word, 0, false); setT9buf(""); }
    setText((t) => t + "\n");
  }, [mode, t9buf, suggestions, commitWord]);

  const commitText = useCallback((str: string) => {
    if (mode === "t9" && t9buf && suggestions.length) { setT9buf(""); }
    setText((t) => t + str);
  }, [mode, t9buf, suggestions]);

  const toggleShift = useCallback(() => {
    setShift((s) => (s === "off" ? "shift" : s === "shift" ? "caps" : "off"));
  }, []);

  const clear = useCallback(() => { setText(""); setT9buf(""); typed.current = { chars: 0, start: 0 }; setWpm(0); }, []);

  const switchLang = useCallback(() => {
    const list = settings.enabledLangs;
    const idx = list.indexOf(lang);
    setLang(list[(idx + 1) % list.length]);
  }, [lang, settings.enabledLangs]);

  return {
    text, setText, composing, t9buf, mode, setMode, lang, setLang, langs, shift,
    suggestions, emojiSuggestions, wpm,
    onLetter, onDigit, space, backspace, enter, commitText,
    selectCandidate, toggleShift, clear, switchLang,
  };
}
