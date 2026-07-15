import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, detectIssues } from "../src/analyze.js";
import { classifyWords } from "../src/classify.js";
import { splitWords } from "../src/tokenize.js";

test("detects passive voice", () => {
  const flags = classifyWords(splitWords("The report was written by the team"));
  assert.ok(flags.includes("passive"));
});

test("detects adverbs and weasel words", () => {
  const flags = classifyWords(splitWords("It was really quickly done"));
  assert.ok(flags.includes("weasel"));   // really
  assert.ok(flags.includes("adverb"));   // quickly
});

test("does not flag whitelisted -ly words", () => {
  const flags = classifyWords(splitWords("only the family"));
  assert.ok(!flags.includes("adverb"));
});

test("marks long sentences as hard", () => {
  const long = "This particular sentence has been deliberately extended with many additional clauses and redundant qualifying phrases so that it clearly exceeds every reasonable threshold for readability and therefore earns a difficult grade.";
  const d = detectIssues(long);
  assert.ok(d.hardness === "hard" || d.hardness === "veryhard");
});

test("short simple sentence is clear", () => {
  const d = detectIssues("The cat sat.");
  assert.equal(d.hardness, "clear");
});

test("analyze returns a complete report shape", () => {
  const r = analyze("The cat sat on the mat. It was a warm day and the sun shone brightly.");
  assert.ok(r.counts.words > 0);
  assert.ok(r.counts.sentences === 2);
  assert.ok("readingEase" in r.scores);
  assert.ok("passive" in r.tally);
  assert.equal(typeof r.readingSeconds, "number");
});
