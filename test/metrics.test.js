import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readingEase, fleschKincaidGrade, gunningFog, easeBand,
} from "../src/metrics.js";

const counts = { words: 100, sentences: 5, syllables: 150, complexWords: 20, letters: 450 };

test("reading ease within bounds and reasonable", () => {
  const e = readingEase(counts);
  assert.ok(e >= 0 && e <= 121);
});

test("flesch-kincaid grade is non-negative", () => {
  assert.ok(fleschKincaidGrade(counts) >= 0);
});

test("gunning fog rises with complex words", () => {
  const low = gunningFog({ ...counts, complexWords: 2 });
  const high = gunningFog({ ...counts, complexWords: 40 });
  assert.ok(high > low);
});

test("empty corpus does not divide by zero", () => {
  const empty = { words: 0, sentences: 0, syllables: 0, complexWords: 0, letters: 0 };
  assert.equal(readingEase(empty), 0);
  assert.equal(fleschKincaidGrade(empty), 0);
});

test("easeBand maps scores to labels", () => {
  assert.equal(easeBand(90).label, "Very easy");
  assert.equal(easeBand(65).label, "Plain");
  assert.equal(easeBand(10).label, "Very difficult");
});
