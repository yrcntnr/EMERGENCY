import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { suggest, correct } from "@/src/engine";
import type { Candidate, LangCode } from "@/src/engine/types";
import type { Personalization } from "@/src/engine";
import { T9Engine } from "@/src/engine/t9/T9Engine";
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

function lastWord(text: string): string {
  const m = text.match(/([a-zA-ZçğıiİöşüÇĞÖŞÜ]+)$/);
  return m ? m[1] : "";
}
function prevWord(text: string): string {
  const parts = text.trim().split(/\s+/);
  return parts.length ? parts[parts.length - 1] : "";
}

const mapSource = (s: string): Candidate["source"] =>
  s === "personal" ? "user" : s === "completion" ? "dictionary" : (s as Candidate["source"]);

export function useKeyboardEngine(cfg: Cfg) {
  const { settings, p, shortcuts, onLearn } = cfg;
  const [text, setText] = useState("");
  const [mode, setModeState] = useState<Mode>(settings.defaultMode);
  const [lang, setLang] = useState<LangCode>(settings.activeLang);
  const [shift, setShift] = useState<Shift>("off");
  const typed = useRef({ chars: 0, start: 0 });
  const [wpm, setWpm] = useState(0);

  const langs = useMemo<LangCode[]>(
    () => (settings.mixedLanguage ? settings.enabledLangs : [lang]),
    [settings.mixedLanguage, settings.enabledLangs, lang],
  );

  // --- dedicated T9 engine (holds the numeric sequence; UI mirrors it) ---
  const t9 = useRef<T9Engine>(null as unknown as T9Engine);
  if (!t9.current) t9.current = new T9Engine(langs);
  const [t9seq, setT9seq] = useState("");
  const syncSeq = () => setT9seq(t9.current.sequence);

  useEffect(() => { t9.current.setLanguages(langs); syncSeq(); }, [langs.join(",")]);

  const composing = mode === "t9" ? t9seq : lastWord(text);

  const suggestions: Candidate[] = useMemo(() => {
    if (!settings.prediction) return [];
    if (mode === "t9") {
      return t9.current.candidates(p, settings.candidateCount).map((c) => ({
        word: c.word, score: c.score, freq: c.freq, digits: c.digits, source: mapSource(c.source),
      }));
    }
    const cw = lastWord(text);
    return suggest({
      composing: cw, mode: "qwerty", langs, personalization: p,
      prevWord: cw ? undefined : prevWord(text), limit: settings.candidateCount,
    });
  }, [mode, t9seq, text, langs, p, settings.prediction, settings.candidateCount]);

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

  const applyCase = (ch: string) =>
    shift === "off" ? ch : ch.toLocaleUpperCase(lang === "tr" ? "tr" : "en");

  // ---- QWERTY letter entry -------------------------------------------------
  const onLetter = useCallback((ch: string) => {
    bumpTyped();
    setText((t) => t + applyCase(ch));
    if (shift === "shift") setShift("off");
  }, [shift, lang]);

  // ---- T9 digit entry (goes to the engine, NOT the text field) ------------
  const onDigit = useCallback((d: string) => {
    bumpTyped();
    t9.current.press(d);
    syncSeq();
  }, []);

  const commitWord = useCallback((word: string, replaceLen: number, addSpace: boolean) => {
    setText((t) => {
      const base = replaceLen > 0 ? t.slice(0, t.length - replaceLen) : t;
      return base + word + (addSpace && settings.autoSpace ? " " : "");
    });
    onLearn(word, lang);
  }, [lang, onLearn, settings.autoSpace]);

  const selectCandidate = useCallback((word: string) => {
    if (mode === "t9") {
      commitWord(word, 0, true);
      t9.current.reset(); syncSeq();
    } else {
      commitWord(word, lastWord(text).length, true);
    }
    autoShift(word + " ");
  }, [mode, text, commitWord, autoShift]);

  const space = useCallback(() => {
    if (mode === "t9") {
      const best = t9.current.best(p);
      if (best) commitWord(best.word, 0, true);
      else if (!t9.current.isComposing) setText((t) => t + " ");
      else setText((t) => t + " ");
      t9.current.reset(); syncSeq();
      return;
    }
    const cw = lastWord(text);
    const sc = shortcuts.find((s) => s.enabled && s.trigger === cw);
    if (sc) { commitWord(sc.expansion, cw.length, true); return; }
    if (settings.autocorrect && cw) {
      const fix = correct(cw, langs, p);
      if (fix && fix !== cw) { commitWord(fix, cw.length, true); return; }
    }
    if (cw) onLearn(cw, lang);
    setText((t) => t + " ");
    autoShift(text + " ");
  }, [mode, p, text, shortcuts, settings.autocorrect, langs, commitWord, onLearn, lang, autoShift]);

  const backspace = useCallback(() => {
    if (mode === "t9" && t9.current.backspace()) { syncSeq(); return; }
    setText((t) => t.slice(0, -1));
  }, [mode]);

  const enter = useCallback(() => {
    if (mode === "t9") {
      const best = t9.current.best(p);
      if (best) commitWord(best.word, 0, false);
      t9.current.reset(); syncSeq();
    }
    setText((t) => t + "\n");
  }, [mode, p, commitWord]);

  const commitText = useCallback((str: string) => {
    // Never commit the raw T9 digits: discard the in-progress sequence.
    if (mode === "t9" && t9.current.isComposing) { t9.current.reset(); syncSeq(); }
    setText((t) => t + str);
  }, [mode]);

  const toggleShift = useCallback(() => {
    setShift((s) => (s === "off" ? "shift" : s === "shift" ? "caps" : "off"));
  }, []);

  // Wrap mode changes so the T9 sequence never leaks between modes.
  const setMode = useCallback((m: Mode) => {
    t9.current.reset(); syncSeq();
    setModeState(m);
  }, []);

  const clear = useCallback(() => {
    setText(""); t9.current.reset(); syncSeq();
    typed.current = { chars: 0, start: 0 }; setWpm(0);
  }, []);

  const switchLang = useCallback(() => {
    const list = settings.enabledLangs;
    const idx = list.indexOf(lang);
    setLang(list[(idx + 1) % list.length]);
  }, [lang, settings.enabledLangs]);

  return {
    text, setText, composing, t9buf: t9seq, mode, setMode, lang, setLang, langs, shift,
    suggestions, emojiSuggestions, wpm,
    onLetter, onDigit, space, backspace, enter, commitText,
    selectCandidate, toggleShift, clear, switchLang,
  };
}
