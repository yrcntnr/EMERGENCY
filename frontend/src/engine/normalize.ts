// Legacy facade — canonical logic now lives in ./t9/T9Normalizer + ./t9/T9Mapper.
// Kept so existing engine modules keep importing from "./normalize" unchanged.
export { trLower, asciiFold, FOLD } from "./t9/T9Normalizer";
export { letterDigit, wordToDigits, digitLetters, DIGIT_GROUPS } from "./t9/T9Mapper";
