import { asciiFold, trLower } from "./normalize";
import { effFreq, langData, mergedEntries, Personalization } from "./dictionary";
import type { Candidate, LangCode } from "./types";

/**
 * QWERTY current-word prediction: dictionary words that start with the typed
 * prefix (diacritic-insensitive). Exact/near matches rank first, then
 * completions by effective frequency.
 */
export function prefixCandidates(
  prefix: string,
  langs: LangCode[],
  p: Personalization,
  limit = 8,
): Candidate[] {
  if (!prefix) return [];
  const lower = trLower(prefix);
  const fold = asciiFold(prefix);
  const entries = mergedEntries(langs, p);
  const out: Candidate[] = [];
  for (const e of entries) {
    let bonus = 0;
    if (e.word === lower) bonus = 1200;
    else if (e.word.startsWith(lower)) bonus = 400 - (e.word.length - lower.length) * 8;
    else if (e.fold.startsWith(fold)) bonus = 250 - (e.fold.length - fold.length) * 8;
    else continue;
    const isUser = p.userWords.some((u) => u.word === e.word);
    out.push({
      word: e.word,
      score: effFreq(e.word, e.freq, p) + bonus,
      freq: e.freq,
      source: isUser ? "user" : p.recents.includes(e.word) ? "recent" : "dictionary",
    });
  }
  return dedupTop(out, limit);
}

/** Next-word prediction from the previous word using bigrams + recents. */
export function nextWordCandidates(
  prevWord: string,
  langs: LangCode[],
  p: Personalization,
  limit = 5,
): Candidate[] {
  const prev = trLower(prevWord);
  const out: Candidate[] = [];
  for (const code of langs) {
    const nexts = langData(code).bigrams[prev];
    if (!nexts) continue;
    nexts.forEach((w, i) => {
      out.push({
        word: w,
        score: 800 - i * 30 + effFreq(w, 0, p),
        freq: 0,
        source: "next-word",
      });
    });
  }
  // fall back to user recents when no bigram context
  if (out.length === 0) {
    p.recents.slice(0, limit).forEach((w, i) => {
      if (w !== prev) out.push({ word: w, score: 300 - i * 20, freq: 0, source: "recent" });
    });
  }
  return dedupTop(out, limit);
}

function dedupTop(list: Candidate[], limit: number): Candidate[] {
  list.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const out: Candidate[] = [];
  for (const c of list) {
    if (seen.has(c.word)) continue;
    seen.add(c.word);
    out.push(c);
    if (out.length >= limit) break;
  }
  return out;
}
