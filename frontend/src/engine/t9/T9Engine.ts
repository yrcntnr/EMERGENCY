import type { LangCode } from "../types";
import type { Personalization } from "../dictionary";
import { T9Dictionary } from "./T9Dictionary";
import type { T9Candidate } from "./T9Candidate";

/**
 * T9Engine — the stateful heart of T9 input. The keypad sends digit presses
 * here; NOTHING is committed to the text field until a candidate is selected
 * (by tap, space or enter). The numeric sequence lives ONLY inside this engine.
 *
 * This is deliberately UI-free so it can be unit-tested and later reused by the
 * native Android IME (mirrored in T9Engine.kt).
 */
export class T9Engine {
  private seq = "";
  private langs: LangCode[];
  private dict: T9Dictionary;

  constructor(langs: LangCode[] = ["tr"]) {
    this.langs = langs.length ? langs : ["tr"];
    this.dict = T9Dictionary.forLangs(this.langs);
  }

  /** Change active lookup languages (immediate effect on candidates). */
  setLanguages(langs: LangCode[]): void {
    const next = langs.length ? langs : ["tr"];
    if (next.join(",") === this.langs.join(",")) return;
    this.langs = next;
    this.dict = T9Dictionary.forLangs(next);
  }

  /** Press a digit key 2..9 (letters). Non-letter digits are ignored here. */
  press(digit: string): void {
    if (/^[2-9]$/.test(digit)) this.seq += digit;
  }

  /** Remove the last digit. Returns true if a digit was consumed. */
  backspace(): boolean {
    if (!this.seq) return false;
    this.seq = this.seq.slice(0, -1);
    return true;
  }

  reset(): void { this.seq = ""; }

  get sequence(): string { return this.seq; }
  get isComposing(): boolean { return this.seq.length > 0; }
  get languages(): LangCode[] { return this.langs; }

  /** Ranked candidate list for the current sequence. */
  candidates(p: Personalization, limit = 8): T9Candidate[] {
    return this.dict.lookup(this.seq, p, limit);
  }

  /** The best candidate (used by space/enter auto-commit). */
  best(p: Personalization): T9Candidate | null {
    return this.candidates(p, 1)[0] ?? null;
  }
}

export type { T9Candidate } from "./T9Candidate";
