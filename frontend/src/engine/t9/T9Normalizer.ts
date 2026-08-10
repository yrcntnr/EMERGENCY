// T9Normalizer — Turkish-correct case + diacritic folding for T9 matching.
// Canonical implementation (re-exported by ../normalize.ts for legacy imports).

export const FOLD: Record<string, string> = {
  ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u",
};

/** Turkish-correct lowercase: İ -> i, I -> ı. */
export function trLower(s: string): string {
  return s.replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase();
}

/** ASCII fold: strips Turkish diacritics ("teşekkür" -> "tesekkur"). */
export function asciiFold(s: string): string {
  const lower = trLower(s);
  let out = "";
  for (const ch of lower) out += FOLD[ch] ?? ch;
  return out;
}
