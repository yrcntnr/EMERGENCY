import { asciiFold, trLower, wordToDigits } from "./normalize";
import type { Candidate, LangCode, LangData, UserWord } from "./types";
import tr from "./data/tr";
import en from "./data/en";

export interface Entry {
  word: string;
  digits: string;
  fold: string; // ascii-folded lowercase
  freq: number;
}

const RAW: Record<LangCode, LangData> = { tr, en };

// Pre-built per-language index of dictionary words.
const INDEX: Record<LangCode, Entry[]> = { tr: [], en: [] };
for (const code of ["tr", "en"] as LangCode[]) {
  INDEX[code] = Object.entries(RAW[code].words).map(([word, freq]) => ({
    word,
    freq,
    digits: wordToDigits(word),
    fold: asciiFold(word),
  }));
}

export function langData(code: LangCode): LangData {
  return RAW[code];
}

/** Live personalization data injected by the app (persisted separately). */
export interface Personalization {
  userWords: UserWord[];      // manually added / learned words
  learned: Record<string, number>; // word -> extra frequency boost
  recents: string[];          // most-recently committed words (newest first)
  enabled: boolean;           // learning allowed (privacy toggle)
}

export function emptyPersonalization(): Personalization {
  return { userWords: [], learned: {}, recents: [], enabled: true };
}

/** Merge base dictionary + user words into a single scannable list. */
export function mergedEntries(
  langs: LangCode[],
  p: Personalization,
): Entry[] {
  const out: Entry[] = [];
  for (const code of langs) out.push(...INDEX[code]);
  for (const uw of p.userWords) {
    out.push({
      word: uw.word,
      freq: uw.freq + 500, // user words rank above generic dictionary
      digits: wordToDigits(uw.word),
      fold: asciiFold(uw.word),
    });
  }
  return out;
}

/** Effective frequency incl. learned boosts and recency. */
export function effFreq(word: string, base: number, p: Personalization): number {
  let f = base + (p.learned[word] ?? 0) * 40;
  const ri = p.recents.indexOf(word);
  if (ri >= 0) f += Math.max(0, 300 - ri * 30); // recency bonus
  return f;
}

export { asciiFold, trLower, wordToDigits };
export type { Candidate, LangCode, UserWord };
