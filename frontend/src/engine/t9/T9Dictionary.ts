import tr from "../data/tr";
import en from "../data/en";
import type { LangCode, LangData } from "../types";
import type { Personalization } from "../dictionary";
import { wordToDigits } from "./T9Mapper";
import { scoreMatch } from "./T9Ranker";
import type { T9Candidate } from "./T9Candidate";

interface DictEntry { word: string; freq: number; digits: string; lang: LangCode; }

const RAW: Record<LangCode, LangData> = { tr, en };

/**
 * T9Dictionary — a real numeric-sequence lookup structure.
 * Builds, once per language set:
 *   - `exact`: Map<digitKey, entries[]>  (O(1) exact-sequence lookup)
 *   - `all`:   flat entry list           (used for predictive completions)
 * Personal words + learning are overlaid at query time from Personalization.
 */
export class T9Dictionary {
  private exact = new Map<string, DictEntry[]>();
  private all: DictEntry[] = [];
  readonly langs: LangCode[];

  private static cache = new Map<string, T9Dictionary>();

  private constructor(langs: LangCode[]) {
    this.langs = langs;
    for (const lang of langs) {
      for (const [word, freq] of Object.entries(RAW[lang].words)) {
        const digits = wordToDigits(word);
        if (!digits) continue;
        const e: DictEntry = { word, freq, digits, lang };
        this.all.push(e);
        const bucket = this.exact.get(digits);
        if (bucket) bucket.push(e); else this.exact.set(digits, [e]);
      }
    }
  }

  static forLangs(langs: LangCode[]): T9Dictionary {
    const key = [...langs].sort().join(",");
    let d = T9Dictionary.cache.get(key);
    if (!d) { d = new T9Dictionary(langs); T9Dictionary.cache.set(key, d); }
    return d;
  }

  /** Ranked candidates for a numeric sequence, newest personalization applied. */
  lookup(seq: string, p: Personalization, limit = 8): T9Candidate[] {
    if (!seq) return [];
    const primaryLang = this.langs[0] ?? "tr";
    const out = new Map<string, T9Candidate>();

    const consider = (e: DictEntry, source: T9Candidate["source"]) => {
      const exact = e.digits === seq;
      const cand: T9Candidate = {
        word: e.word, sequence: seq, digits: e.digits,
        freq: e.freq, exact, lang: e.lang, source,
        score: scoreMatch({ word: e.word, baseFreq: e.freq, queryLen: seq.length, wordDigitsLen: e.digits.length, source, p }),
      };
      const prev = out.get(e.word);
      if (!prev || cand.score > prev.score) out.set(e.word, cand);
    };

    // 1) exact-length matches (O(1))
    for (const e of this.exact.get(seq) ?? []) {
      consider(e, p.recents.includes(e.word) ? "recent" : "dictionary");
    }
    // 2) predictive completions (word digits begin with the sequence)
    for (const e of this.all) {
      if (e.digits.length > seq.length && e.digits.startsWith(seq)) {
        consider(e, "completion");
      }
    }
    // 3) personal dictionary (compute digits on the fly)
    for (const uw of p.userWords) {
      const digits = wordToDigits(uw.word);
      if (!digits) continue;
      if (digits === seq || digits.startsWith(seq)) {
        consider({ word: uw.word, freq: uw.freq, digits, lang: (uw.lang as LangCode) ?? primaryLang }, "personal");
      }
    }

    return Array.from(out.values()).sort((a, b) => b.score - a.score).slice(0, limit);
  }
}
