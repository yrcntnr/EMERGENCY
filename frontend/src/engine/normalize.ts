// Turkish-aware normalization + T9 digit mapping.
// This module is the ONLY place that knows how letters relate to keypad digits
// and how Turkish diacritics fold to base Latin letters.

// Standard T9 mapping requested by the product spec.
//  2=ABC 3=DEF 4=GHI 5=JKL 6=MNO 7=PQRS 8=TUV 9=WXYZ
// Turkish letters fold onto their base key: ç->2, ğ->4, ı->4, ö->6, ş->7, ü->8.
const DIGIT_GROUPS: Record<string, string> = {
  "2": "abcç",
  "3": "def",
  "4": "gğhıi",
  "5": "jkl",
  "6": "mnoö",
  "7": "pqrsş",
  "8": "tuüv",
  "9": "wxyz",
};

const LETTER_TO_DIGIT: Record<string, string> = {};
for (const [digit, letters] of Object.entries(DIGIT_GROUPS)) {
  for (const l of letters) LETTER_TO_DIGIT[l] = digit;
}

// Turkish diacritic folding (lowercase + uppercase handled via toLocaleLowerCase).
const FOLD: Record<string, string> = {
  ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u",
};

/** Turkish-correct lowercase: İ -> i, I -> ı. */
export function trLower(s: string): string {
  return s.replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase();
}

/** ASCII fold: strips Turkish diacritics so "teşekkür" -> "tesekkur". */
export function asciiFold(s: string): string {
  const lower = trLower(s);
  let out = "";
  for (const ch of lower) out += FOLD[ch] ?? ch;
  return out;
}

/** Map a single (already-lowercased) letter to its T9 digit, or "" if none. */
export function letterDigit(ch: string): string {
  return LETTER_TO_DIGIT[ch] ?? "";
}

/** Convert a word to its T9 numeric key, e.g. "merhaba" -> "6374222". */
export function wordToDigits(word: string): string {
  const lower = trLower(word);
  let out = "";
  for (const ch of lower) {
    const d = LETTER_TO_DIGIT[ch];
    if (d) out += d;
  }
  return out;
}

/** Letters available on a given digit key (for UI + candidate expansion). */
export function digitLetters(digit: string, turkish: boolean): string {
  const g = DIGIT_GROUPS[digit] ?? "";
  if (turkish) return g;
  // English view hides Turkish-only glyphs.
  return g.replace(/[çğıöşü]/g, "");
}

export { DIGIT_GROUPS };
