import { splitWords } from "./tokenize.js";

// Editorial "ink & paper" palette. Named, semantic, functional.
const PALETTE = {
  ink:      [46, 43, 38],     // primary text (unused on dark terminals)
  primary:  [47, 109, 106],   // muted teal — headings, brand
  accent:   [198, 97, 47],    // burnt orange — the one highlight
  muted:    [138, 133, 123],  // warm grey — labels, secondary
  clear:    [78, 141, 110],   // sage — easy sentences / good scores
  hard:     [199, 154, 58],   // amber — hard sentences
  veryhard: [180, 70, 47],    // brick — very hard sentences
  passive:  [90, 128, 168],   // slate blue — passive voice
  weasel:   [176, 116, 60],   // ochre — filler words
  complex:  [150, 96, 150],   // plum — complex words
  adverb:   [120, 128, 92],   // olive — adverbs
};

export function makeStyler(enabled) {
  const fg = (rgb) => enabled ? `\x1b[38;2;${rgb[0]};${rgb[1]};${rgb[2]}m` : "";
  const reset = enabled ? "\x1b[0m" : "";
  const bold = enabled ? "\x1b[1m" : "";
  const under = enabled ? "\x1b[4m" : "";
  const dim = enabled ? "\x1b[2m" : "";
  return {
    color: (name, text) => `${fg(PALETTE[name])}${text}${reset}`,
    boldColor: (name, text) => `${bold}${fg(PALETTE[name])}${text}${reset}`,
    underColor: (name, text) => `${under}${fg(PALETTE[name])}${text}${reset}`,
    bold: (text) => `${bold}${text}${reset}`,
    dim: (text) => `${dim}${text}${reset}`,
  };
}

const HARD_LABEL = { clear: "clear", hard: "hard to read", veryhard: "very hard" };

function highlightSentence(s, st) {
  // Rebuild the sentence, coloring flagged words in place.
  const parts = s.text.split(/([A-Za-z]+(?:'[A-Za-z]+)?)/);
  let wordIdx = -1;
  let out = "";
  for (const part of parts) {
    if (/^[A-Za-z]/.test(part)) {
      wordIdx++;
      const flag = s.flags[wordIdx];
      out += flag ? st.underColor(flag, part) : part;
    } else {
      out += part;
    }
  }
  return out;
}

function bar(value, max, width, st, name) {
  const filled = Math.round((Math.min(value, max) / max) * width);
  return st.color(name, "█".repeat(filled)) + st.dim("·".repeat(width - filled));
}

export function render(result, opts = {}) {
  const st = makeStyler(opts.color !== false);
  const L = [];
  const pad = (label) => label.padEnd(18, " ");

  L.push("");
  L.push("  " + st.boldColor("primary", "plainly") + st.dim("  ·  writing-clarity report"));
  L.push("  " + st.dim("─".repeat(52)));
  L.push("");

  // Reading ease headline.
  const ease = result.scores.readingEase;
  const band = result.scores.band;
  const easeName = ease >= 60 ? "clear" : ease >= 50 ? "hard" : "veryhard";
  L.push("  " + st.dim(pad("Reading ease")) +
    st.boldColor(easeName, String(ease)) + st.dim(" / 100   ") +
    st.color(easeName, band.label) + st.dim(`  (${band.grade})`));
  L.push("  " + " ".repeat(18) + bar(ease, 100, 28, st, easeName));
  L.push("");

  // Grade-level metrics.
  const g = result.scores;
  const gradeLine = (label, val) =>
    "  " + st.dim(pad(label)) + st.bold(String(val)) + st.dim(" grade");
  L.push(gradeLine("Flesch–Kincaid", g.fleschKincaid));
  L.push(gradeLine("Gunning Fog", g.gunningFog));
  L.push(gradeLine("SMOG", g.smog));
  L.push(gradeLine("Auto. readability", g.ari));
  L.push("");

  // Corpus stats.
  const c = result.counts;
  const mins = Math.floor(result.readingSeconds / 60);
  const secs = result.readingSeconds % 60;
  const readTime = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  L.push("  " + st.dim(pad("Length")) +
    st.bold(String(c.words)) + st.dim(" words · ") +
    st.bold(String(c.sentences)) + st.dim(" sentences · ~") +
    st.bold(readTime) + st.dim(" read"));
  L.push("");

  // Flag tally — color-coded legend that doubles as the summary.
  L.push("  " + st.dim("Flags"));
  const t = result.tally;
  const flagLine = (name, label, n) =>
    "  " + st.underColor(name, "  ") + " " +
    st.color(name, String(n).padStart(3)) + "  " + st.dim(label);
  L.push(flagLine("veryhard", "very hard sentences", result.sentences.filter(s => s.hardness === "veryhard").length));
  L.push(flagLine("hard", "hard sentences", result.sentences.filter(s => s.hardness === "hard").length));
  L.push(flagLine("passive", "passive voice", t.passive));
  L.push(flagLine("weasel", "filler / weasel words", t.weasel));
  L.push(flagLine("complex", "complex words", t.complex));
  L.push(flagLine("adverb", "adverbs", t.adverb));
  L.push("");

  // Highlighted prose, capped to the hardest sentences if requested.
  let sentences = result.sentences;
  if (opts.top && opts.top > 0) {
    sentences = [...result.sentences]
      .map((s, i) => ({ s, i }))
      .sort((a, b) => rank(b.s) - rank(a.s))
      .slice(0, opts.top)
      .sort((a, b) => a.i - b.i)
      .map((x) => x.s);
    L.push("  " + st.dim(`Hardest ${sentences.length} sentence(s)`));
  } else {
    L.push("  " + st.dim("Your text"));
  }
  L.push("  " + st.dim("─".repeat(52)));

  for (const s of sentences) {
    const marker = s.hardness === "veryhard"
      ? st.color("veryhard", "▌")
      : s.hardness === "hard"
        ? st.color("hard", "▌")
        : st.color("clear", "▌");
    const wrapped = wrap(highlightSentence(s, st), 68);
    L.push("  " + marker + " " + wrapped[0]);
    for (let i = 1; i < wrapped.length; i++) L.push("    " + wrapped[i]);
    if (s.hardness !== "clear") {
      L.push("    " + st.dim(`↳ ${HARD_LABEL[s.hardness]} · grade ${s.grade.toFixed(0)} · ${s.words} words`));
    }
  }
  L.push("");
  return L.join("\n");
}

function rank(s) {
  const base = s.hardness === "veryhard" ? 100 : s.hardness === "hard" ? 50 : 0;
  return base + s.grade;
}

// Word-wrap that ignores ANSI escape codes when measuring width.
function wrap(text, width) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  let len = 0;
  for (const w of words) {
    const vis = visibleLength(w);
    if (len + vis + (len ? 1 : 0) > width && len > 0) {
      lines.push(line);
      line = w;
      len = vis;
    } else {
      line += (len ? " " : "") + w;
      len += vis + (len === vis ? 0 : 1);
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function visibleLength(str) {
  return str.replace(/\x1b\[[0-9;]*m/g, "").length;
}

export { PALETTE };
