import { test } from "node:test";
import assert from "node:assert/strict";
import { splitSentences, splitWords, countLetters } from "../src/tokenize.js";

test("splits basic sentences", () => {
  const s = splitSentences("Hello there. How are you? I am fine!");
  assert.deepEqual(s, ["Hello there.", "How are you?", "I am fine!"]);
});

test("does not split on common abbreviations", () => {
  const s = splitSentences("Dr. Smith arrived. He was late.");
  assert.equal(s.length, 2);
  assert.equal(s[0], "Dr. Smith arrived.");
});

test("handles trailing text without terminal punctuation", () => {
  const s = splitSentences("One done. A dangling clause");
  assert.deepEqual(s, ["One done.", "A dangling clause"]);
});

test("splitWords ignores punctuation and keeps contractions", () => {
  assert.deepEqual(splitWords("It's a well-made thing!"), ["It's", "a", "well", "made", "thing"]);
});

test("countLetters counts only letters", () => {
  assert.equal(countLetters("a1 b2 c3"), 3);
});
