import { test } from "node:test";
import assert from "node:assert/strict";
import { countSyllables, isComplex } from "../src/syllables.js";

test("counts syllables for common words", () => {
  assert.equal(countSyllables("cat"), 1);
  assert.equal(countSyllables("hello"), 2);
  assert.equal(countSyllables("beautiful"), 3);
  assert.equal(countSyllables("table"), 2);
  assert.equal(countSyllables("little"), 2);
  assert.equal(countSyllables("readability"), 5);
});

test("handles silent-e and short words", () => {
  assert.equal(countSyllables("make"), 1);
  assert.equal(countSyllables("code"), 1);
  assert.equal(countSyllables("the"), 1);
  assert.equal(countSyllables("a"), 1);
});

test("empty and punctuation return zero or one", () => {
  assert.equal(countSyllables(""), 0);
  assert.equal(countSyllables("!!!"), 0);
});

test("isComplex flags words of three or more syllables", () => {
  assert.equal(isComplex("simple"), false);
  assert.equal(isComplex("complexity"), true);
  assert.equal(isComplex("dog"), false);
});
