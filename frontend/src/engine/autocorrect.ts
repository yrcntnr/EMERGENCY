import { asciiFold } from "./normalize";
import { langData } from "./dictionary";
import { mergedEntries, Personalization } from "./dictionary";
import type { LangCode } from "./types";

/** Bounded Damerau-Levenshtein distance (cap for speed). */
export function editDistance(a: string, b: string, cap = 2): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  const prev = new Array(b.length + 1);
  const cur = new Array(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > cap) return cap + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
  }
  return prev[b.length];
}

/**
 * Suggest an autocorrection for a QWERTY-typed word.
 * Priority: explicit corrections map (Turkish diacritics/typos) > closest
 * dictionary word by edit distance (with diacritic-insensitive fold).
 * Returns null when the word is already valid or no confident fix exists.
 */
export function autocorrect(
  word: string,
  langs: LangCode[],
  p: Personalization,
): string | null {
  if (word.length < 2) return null;
  const foldW = asciiFold(word);

  // 1) explicit correction tables per language
  for (const code of langs) {
    const corr = langData(code).corrections[word.toLowerCase()] ??
      langData(code).corrections[foldW];
    if (corr) return preserveCase(word, corr);
  }

  const entries = mergedEntries(langs, p);
  // already a valid word (exact or diacritic-folded)?
  for (const e of entries) {
    if (e.word === word.toLowerCase() || e.fold === foldW) return null;
  }

  // 2) nearest dictionary neighbour
  let best: { word: string; d: number; freq: number } | null = null;
  for (const e of entries) {
    if (Math.abs(e.fold.length - foldW.length) > 2) continue;
    const d = editDistance(foldW, e.fold, 2);
    if (d > 2) continue;
    if (!best || d < best.d || (d === best.d && e.freq > best.freq)) {
      best = { word: e.word, d, freq: e.freq };
    }
  }
  if (best && best.d <= (foldW.length <= 4 ? 1 : 2)) {
    return preserveCase(word, best.word);
  }
  return null;
}

function preserveCase(src: string, target: string): string {
  if (src && src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase()) {
    return target.charAt(0).toLocaleUpperCase("tr") + target.slice(1);
  }
  return target;
}
