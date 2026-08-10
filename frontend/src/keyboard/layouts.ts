import type { LangCode } from "@/src/engine/types";

// QWERTY letter rows. Turkish adds ç ğ ı i ö ş ü and its own layout order.
export const QWERTY_EN: string[][] = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

// Turkish F-inspired but using the widely-familiar Q layout with Turkish glyphs.
export const QWERTY_TR: string[][] = [
  ["q", "w", "e", "r", "t", "y", "u", "ı", "o", "p", "ğ", "ü"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ş", "i"],
  ["z", "x", "c", "v", "b", "n", "m", "ö", "ç"],
];

export function qwertyRows(lang: LangCode): string[][] {
  return lang === "tr" ? QWERTY_TR : QWERTY_EN;
}

export const SYMBOLS_1: string[][] = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["@", "#", "$", "_", "&", "-", "+", "(", ")", "/"],
  ["*", "\"", "'", ":", ";", "!", "?"],
];

export const SYMBOLS_2: string[][] = [
  ["~", "`", "|", "•", "√", "π", "÷", "×", "¶", "∆"],
  ["£", "¢", "€", "¥", "^", "°", "=", "{", "}", "\\"],
  ["%", "©", "®", "™", "✓", "[", "]"],
];

export const NUMERIC: string[][] = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [",", "0", "."],
];

// T9 keypad definition: digit -> letters shown under it.
export const T9_KEYS: { digit: string; letters: string }[] = [
  { digit: "1", letters: ".,?!" },
  { digit: "2", letters: "abc" },
  { digit: "3", letters: "def" },
  { digit: "4", letters: "ghi" },
  { digit: "5", letters: "jkl" },
  { digit: "6", letters: "mno" },
  { digit: "7", letters: "pqrs" },
  { digit: "8", letters: "tuv" },
  { digit: "9", letters: "wxyz" },
];

export const T9_KEYS_TR: { digit: string; letters: string }[] = [
  { digit: "1", letters: ".,?!" },
  { digit: "2", letters: "abcç" },
  { digit: "3", letters: "def" },
  { digit: "4", letters: "gğhıi" },
  { digit: "5", letters: "jkl" },
  { digit: "6", letters: "mnoö" },
  { digit: "7", letters: "pqrsş" },
  { digit: "8", letters: "tuüv" },
  { digit: "9", letters: "wxyz" },
];
