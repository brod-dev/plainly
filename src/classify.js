import { countSyllables } from "./syllables.js";

const WEASEL = new Set([
  "very", "really", "quite", "just", "actually", "basically", "simply",
  "rather", "somewhat", "fairly", "virtually", "literally", "totally",
  "extremely", "highly", "utterly", "definitely", "certainly", "essentially",
]);

const ADVERB_OK = new Set([
  "only", "family", "reply", "apply", "supply", "multiply", "early",
  "ally", "italy", "jelly", "belly", "rally", "holy", "ugly", "silly",
  "likely", "lonely", "lovely", "friendly", "daily", "weekly", "monthly",
  "yearly", "assembly", "anomaly",
]);

const PARTICIPLES = new Set([
  "done", "made", "seen", "given", "taken", "known", "shown", "written",
  "held", "found", "built", "sent", "kept", "told", "left", "brought",
  "bought", "caught", "chosen", "driven", "drawn", "grown", "paid", "said",
  "sold", "put", "set", "read", "cut", "run", "begun", "broken", "spoken",
]);

const BE = new Set(["am", "is", "are", "was", "were", "be", "been", "being"]);

// Returns an array parallel to `words`; each entry is a flag type or null.
// Priority: passive > weasel > complex > adverb.
export function classifyWords(words) {
  const flags = new Array(words.length).fill(null);

  for (let i = 0; i < words.length; i++) {
    const w = words[i].toLowerCase();

    if (BE.has(w)) {
      for (let k = 1; k <= 2 && i + k < words.length; k++) {
        const cand = words[i + k].toLowerCase();
        if (cand.endsWith("ed") || PARTICIPLES.has(cand)) {
          flags[i] = "passive";
          flags[i + k] = flags[i + k] || "passive";
          break;
        }
      }
    }

    if (flags[i]) continue;
    if (WEASEL.has(w)) flags[i] = "weasel";
    else if (countSyllables(w) >= 4) flags[i] = "complex";
    else if (w.endsWith("ly") && w.length > 3 && !ADVERB_OK.has(w)) flags[i] = "adverb";
  }

  return flags;
}
