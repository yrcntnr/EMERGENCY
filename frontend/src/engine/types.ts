// Shared engine types.

export type LangCode = "tr" | "en";

export interface Candidate {
  word: string;
  score: number;
  source: "user" | "recent" | "dictionary" | "next-word" | "autocorrect";
  freq: number;
  digits?: string;
}

export interface UserWord {
  word: string;
  freq: number;
  lang: LangCode;
  shortcut?: string;
  createdAt: string;
}

export interface LangData {
  code: LangCode;
  // word -> base frequency (higher = more common)
  words: Record<string, number>;
  // previous word -> ordered list of likely next words
  bigrams: Record<string, string[]>;
  // common misspelling -> correct form
  corrections: Record<string, string>;
}
