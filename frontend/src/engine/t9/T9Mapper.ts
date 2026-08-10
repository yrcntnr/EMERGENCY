// T9Mapper — the single source of truth for how letters map to keypad digits.
// Standard mapping (2=ABC..9=WXYZ). Turkish letters fold onto their base key:
//   ç->2, ğ->4, ı->4, ö->6, ş->7, ü->8  (İ->i->4 via trLower).
import { trLower } from "./T9Normalizer";

export const DIGIT_GROUPS: Record<string, string> = {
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

/** Single (already Turkish-lowercased) letter -> digit, or "" if none. */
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

/** Letters printed under a digit key (Turkish view keeps Turkish glyphs). */
export function digitLetters(digit: string, turkish: boolean): string {
  const g = DIGIT_GROUPS[digit] ?? "";
  return turkish ? g : g.replace(/[çğıöşü]/g, "");
}
