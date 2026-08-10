import type { LangCode } from "../types";

export type T9Source = "personal" | "recent" | "dictionary" | "completion";

/** A single ranked T9 candidate returned by the engine. */
export interface T9Candidate {
  word: string;        // the actual word committed on selection
  sequence: string;    // the T9 digit key the query matched against
  digits: string;      // the full digit key of this word
  score: number;       // ranking score (higher = better)
  freq: number;        // base dictionary frequency
  source: T9Source;    // where the candidate came from
  lang: LangCode;      // owning language
  exact: boolean;      // true when word digits == query (not a completion)
}
