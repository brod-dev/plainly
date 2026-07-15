import { countSyllables, isComplex } from "./syllables.js";
import { splitSentences, splitWords, countLetters } from "./tokenize.js";
import { classifyWords } from "./classify.js";
import {
  readingEase, fleschKincaidGrade, gunningFog,
  smogIndex, automatedReadability, easeBand,
} from "./metrics.js";

export function detectIssues(sentence) {
  const words = splitWords(sentence);
  const flags = classifyWords(words);

  const issues = [];
  words.forEach((w, i) => {
    if (flags[i]) issues.push({ type: flags[i], word: w, index: i });
  });

  const wordCount = words.length;
  const syllables = words.reduce((s, w) => s + countSyllables(w), 0);
  const grade = wordCount > 0
    ? 0.39 * wordCount + 11.8 * (syllables / wordCount) - 15.59
    : 0;

  let hardness = "clear";
  if (grade >= 14 || wordCount >= 34) hardness = "veryhard";
  else if (grade >= 10 || wordCount >= 22) hardness = "hard";

  return {
    text: sentence,
    words: wordCount,
    grade: Math.max(0, grade),
    hardness,
    flags,
    issues,
  };
}

export function analyze(text) {
  const sentences = splitSentences(text).map(detectIssues);
  const words = splitWords(text);
  const syllables = words.reduce((s, w) => s + countSyllables(w), 0);
  const complexWords = words.filter(isComplex).length;

  const counts = {
    words: words.length,
    sentences: sentences.length,
    syllables,
    complexWords,
    letters: countLetters(text),
  };

  const ease = readingEase(counts);
  const scores = {
    readingEase: ease,
    band: easeBand(ease),
    fleschKincaid: fleschKincaidGrade(counts),
    gunningFog: gunningFog(counts),
    smog: smogIndex(counts),
    ari: automatedReadability(counts),
  };

  const tally = { passive: 0, adverb: 0, weasel: 0, complex: 0 };
  for (const s of sentences) {
    for (const issue of s.issues) tally[issue.type]++;
  }

  const readingSeconds = Math.round((counts.words / 230) * 60);

  return { counts, scores, sentences, tally, readingSeconds };
}
