import { effFreq, mergedEntries, Personalization } from "./dictionary";
import type { Candidate, LangCode } from "./types";

// T9 candidate generation from a numeric sequence.
// Matches dictionary words whose T9 digit-key is a PREFIX of / equals the input.
//   - exact length match ranks highest
//   - longer words that begin with the sequence are predictive completions
export function t9Candidates(
  digits: string,
  langs: LangCode[],
  p: Personalization,
  limit = 8,
): Candidate[] {
  if (!digits) return [];
  const entries = mergedEntries(langs, p);
  const out: Candidate[] = [];
  for (const e of entries) {
    if (!e.digits) continue;
    let match = false;
    let bonus = 0;
    if (e.digits === digits) {
      match = true;
      bonus = 1000; // exact-length T9 match wins
    } else if (e.digits.startsWith(digits)) {
      match = true;
      bonus = 200 - (e.digits.length - digits.length) * 10; // completion
    }
    if (!match) continue;
    const isUser = (p.userWords.some((u) => u.word === e.word));
    const score = effFreq(e.word, e.freq, p) + bonus;
    out.push({
      word: e.word,
      score,
      freq: e.freq,
      digits: e.digits,
      source: isUser ? "user" : p.recents.includes(e.word) ? "recent" : "dictionary",
    });
  }
  out.sort((a, b) => b.score - a.score);
  // de-dup by word keeping best score
  const seen = new Set<string>();
  const dedup: Candidate[] = [];
  for (const c of out) {
    if (seen.has(c.word)) continue;
    seen.add(c.word);
    dedup.push(c);
    if (dedup.length >= limit) break;
  }
  return dedup;
}
