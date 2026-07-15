// Heuristic English syllable counter.
// Deterministic and unit-tested; good enough for readability scoring.

const EXCEPTIONS = {
  create: 2, created: 3, area: 3, areas: 4, poem: 2, poems: 2,
  every: 2, different: 3, evening: 2, business: 2, wednesday: 2,
  simile: 3, real: 1, really: 2, being: 2,
};

export function countSyllables(rawWord) {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, "");
  if (!word) return 0;
  if (Object.prototype.hasOwnProperty.call(EXCEPTIONS, word)) {
    return EXCEPTIONS[word];
  }
  if (word.length <= 3) return 1;

  let w = word;
  // Drop a silent trailing "e" / "es" / "ed" that does not form its own beat.
  w = w.replace(/(?:[^laeiouy]e|[^laeiouy]es|ed)$/, "");
  // A leading "y" acts as a consonant.
  w = w.replace(/^y/, "");

  // Each run of consecutive vowels is one syllable nucleus.
  const groups = w.match(/[aeiouy]+/g);
  const count = groups ? groups.length : 0;

  return Math.max(1, count);
}

export function isComplex(word) {
  // Words of three or more syllables drive Gunning Fog / SMOG.
  return countSyllables(word) >= 3;
}
