import { wordToDigits } from "./normalize";
import { t9Candidates } from "./t9";
import { prefixCandidates, nextWordCandidates } from "./prediction";
import { autocorrect } from "./autocorrect";
import { Personalization, emptyPersonalization } from "./dictionary";
import type { Candidate, LangCode, UserWord } from "./types";

export type InputMode = "t9" | "qwerty";

/** Unified suggestion entry point used by the keyboard + testbed. */
export function suggest(opts: {
  composing: string;       // current word being typed (letters for qwerty, digits for t9)
  mode: InputMode;
  langs: LangCode[];
  personalization: Personalization;
  prevWord?: string;
  limit?: number;
}): Candidate[] {
  const { composing, mode, langs, personalization, prevWord, limit = 8 } = opts;
  if (!composing) {
    return prevWord ? nextWordCandidates(prevWord, langs, personalization, limit) : [];
  }
  if (mode === "t9") {
    return t9Candidates(composing, langs, personalization, limit);
  }
  return prefixCandidates(composing, langs, personalization, limit);
}

/** Autocorrection for a finished QWERTY word (returns replacement or null). */
export function correct(word: string, langs: LangCode[], p: Personalization) {
  return autocorrect(word, langs, p);
}

// ---- Personalization mutations (pure; return a NEW object) ----------------

export function learn(p: Personalization, word: string, lang: LangCode): Personalization {
  const w = word.trim();
  if (!p.enabled || w.length < 2) return recordRecent(p, w);
  const learned = { ...p.learned, [w]: (p.learned[w] ?? 0) + 1 };
  return recordRecent({ ...p, learned }, w);
}

export function recordRecent(p: Personalization, word: string): Personalization {
  const w = word.trim();
  if (!w) return p;
  const recents = [w, ...p.recents.filter((r) => r !== w)].slice(0, 40);
  return { ...p, recents };
}

export function addUserWord(
  p: Personalization,
  word: string,
  lang: LangCode,
  shortcut?: string,
): Personalization {
  const w = word.trim();
  if (!w) return p;
  const userWords: UserWord[] = [
    ...p.userWords.filter((u) => u.word !== w),
    { word: w, freq: 100, lang, shortcut, createdAt: new Date().toISOString() },
  ];
  return { ...p, userWords };
}

export function removeUserWord(p: Personalization, word: string): Personalization {
  return {
    ...p,
    userWords: p.userWords.filter((u) => u.word !== word),
    learned: Object.fromEntries(Object.entries(p.learned).filter(([k]) => k !== word)),
  };
}

export function forgetLearned(p: Personalization): Personalization {
  return { ...p, learned: {}, recents: [] };
}

export { wordToDigits, emptyPersonalization };
export type { Candidate, LangCode, UserWord, Personalization };
