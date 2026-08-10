/**
 * Offline engine test suite — run with:  npx tsx __tests__/engine.test.ts
 * Covers: T9 mapping, Turkish characters, prediction, autocorrect,
 * language switching, mixed language, user dictionary + learning.
 */
import { wordToDigits } from "../src/engine/normalize";
import { t9Candidates } from "../src/engine/t9";
import { prefixCandidates, nextWordCandidates } from "../src/engine/prediction";
import { autocorrect } from "../src/engine/autocorrect";
import { emptyPersonalization, addUserWord, learn } from "../src/engine";
import { emojiSuggest } from "../src/engine/emoji";

let pass = 0, fail = 0;
function ok(name: string, cond: boolean, extra = "") {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name} ${extra}`); }
}
const words = (cs: { word: string }[]) => cs.map((c) => c.word);

console.log("T9 digit mapping (standard + Turkish fold)");
ok("merhaba -> 6374222", wordToDigits("merhaba") === "6374222", wordToDigits("merhaba"));
ok("teşekkür folds ş->7,ü->8,ç->2", wordToDigits("teşekkür") === "83735587", wordToDigits("teşekkür"));
ok("İstanbul dotted-I -> 4...", wordToDigits("İ") === "4", wordToDigits("İ"));
ok("çğıöşü all map", wordToDigits("çğıöşü") === "244678", wordToDigits("çğıöşü"));

console.log("T9 candidates (Turkish)");
const P = emptyPersonalization();
ok("6374222 yields merhaba", words(t9Candidates("6374222", ["tr"], P)).includes("merhaba"));
const gunc = t9Candidates(wordToDigits("günaydın"), ["tr"], P);
ok("günaydın retrievable by its digits", words(gunc).includes("günaydın"));
ok("prefix 637 completes to merhaba", words(t9Candidates("637", ["tr"], P)).includes("merhaba"));

console.log("QWERTY prediction + diacritic-insensitive prefix");
ok("'mer' -> merhaba", words(prefixCandidates("mer", ["tr"], P)).includes("merhaba"));
ok("'tesek' (no diacritics) -> teşekkür", words(prefixCandidates("tesek", ["tr"], P)).includes("teşekkür"));
ok("'hel' -> hello (en)", words(prefixCandidates("hel", ["en"], P)).includes("hello"));

console.log("Autocorrection (Turkish typos + english)");
ok("tesekkur -> teşekkür", autocorrect("tesekkur", ["tr"], P) === "teşekkür", String(autocorrect("tesekkur", ["tr"], P)));
ok("nasilsin -> nasılsın", autocorrect("nasilsin", ["tr"], P) === "nasılsın", String(autocorrect("nasilsin", ["tr"], P)));
ok("teh -> the", autocorrect("teh", ["en"], P) === "the", String(autocorrect("teh", ["en"], P)));
ok("valid word not corrected", autocorrect("merhaba", ["tr"], P) === null);

console.log("Language switching / mixed language");
ok("en-only ignores turkish", !words(prefixCandidates("mer", ["en"], P)).includes("merhaba"));
ok("mixed returns turkish word", words(prefixCandidates("mer", ["tr", "en"], P)).includes("merhaba"));
ok("mixed returns english word", words(prefixCandidates("keyb", ["tr", "en"], P)).includes("keyboard"));

console.log("Next-word prediction");
ok("'nasıl' -> nasılsın", words(nextWordCandidates("nasıl", ["tr"], P)).includes("nasılsın"));
ok("'thank' -> you", words(nextWordCandidates("thank", ["en"], P)).includes("you"));

console.log("User dictionary + learning");
let P2 = addUserWord(emptyPersonalization(), "yharcan", "tr");
ok("custom word retrievable via prefix", words(prefixCandidates("yhar", ["tr"], P2)).includes("yharcan"));
ok("custom word retrievable via T9", words(t9Candidates(wordToDigits("yharcan"), ["tr"], P2)).includes("yharcan"));
P2 = learn(learn(learn(P2, "güzel", "tr"), "güzel", "tr"), "güzel", "tr");
const ranked = words(prefixCandidates("g", ["tr"], P2));
ok("learned word ranks near top", ranked.indexOf("güzel") <= 2, `pos=${ranked.indexOf("güzel")}`);

console.log("Emoji suggestions");
ok("'mutlu' suggests emojis", emojiSuggest("mutlu").length > 0);
ok("'love' suggests ❤️", emojiSuggest("love").includes("❤️"));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
