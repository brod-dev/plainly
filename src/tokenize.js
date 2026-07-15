// Lightweight sentence + word tokenizers tuned for prose.

const ABBREV = new Set([
  "mr", "mrs", "ms", "dr", "prof", "sr", "jr", "st", "vs", "etc",
  "e.g", "i.e", "fig", "no", "vol", "inc", "ltd", "co", "u.s", "u.k",
]);

export function splitSentences(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];

  const sentences = [];
  let start = 0;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === "." || ch === "!" || ch === "?") {
      // Consume a run of terminal punctuation ("?!", "...").
      let j = i;
      while (j + 1 < clean.length && ".!?".includes(clean[j + 1])) j++;
      const next = clean[j + 1];
      const isBoundary = next === undefined || next === " ";
      if (isBoundary) {
        const chunk = clean.slice(start, j + 1).trim();
        const lastWord = chunk.replace(/[.!?]+$/, "").split(" ").pop() || "";
        if (ch === "." && ABBREV.has(lastWord.toLowerCase())) {
          i = j;
          continue;
        }
        if (chunk) sentences.push(chunk);
        start = j + 1;
        i = j;
      }
    }
  }
  const tail = clean.slice(start).trim();
  if (tail) sentences.push(tail);
  return sentences;
}

export function splitWords(text) {
  const matches = text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g);
  return matches || [];
}

export function countLetters(text) {
  const matches = text.match(/[A-Za-z]/g);
  return matches ? matches.length : 0;
}
