import type { Personalization } from "../dictionary";
import type { T9Source } from "./T9Candidate";

/**
 * T9Ranker — turns a match into a score.
 * Priority order (as required):
 *   personal dictionary > recently used > frequently used > base dictionary,
 * with an exact-length match strongly preferred over a longer completion.
 */
export function scoreMatch(opts: {
  word: string;
  baseFreq: number;
  queryLen: number;
  wordDigitsLen: number;
  source: T9Source;
  p: Personalization;
}): number {
  const { word, baseFreq, queryLen, wordDigitsLen, source, p } = opts;

  let score = baseFreq;

  // learned frequency (user selecting a word repeatedly)
  score += (p.learned[word] ?? 0) * 60;

  // recency bonus
  const ri = p.recents.indexOf(word);
  if (ri >= 0) score += Math.max(0, 400 - ri * 30);

  // source weighting
  if (source === "personal") score += 1500;
  else if (source === "recent") score += 300;

  // exact-length T9 match beats predictive completions
  if (wordDigitsLen === queryLen) score += 1200;
  else score += Math.max(0, 250 - (wordDigitsLen - queryLen) * 12);

  return score;
}
