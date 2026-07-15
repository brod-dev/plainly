// Readability formulas over pre-computed corpus counts.

export function readingEase(c) {
  if (c.words === 0 || c.sentences === 0) return 0;
  const score = 206.835 - 1.015 * (c.words / c.sentences) - 84.6 * (c.syllables / c.words);
  return round(clamp(score, 0, 121));
}

export function fleschKincaidGrade(c) {
  if (c.words === 0 || c.sentences === 0) return 0;
  const g = 0.39 * (c.words / c.sentences) + 11.8 * (c.syllables / c.words) - 15.59;
  return round(Math.max(0, g));
}

export function gunningFog(c) {
  if (c.words === 0 || c.sentences === 0) return 0;
  const g = 0.4 * (c.words / c.sentences + 100 * (c.complexWords / c.words));
  return round(Math.max(0, g));
}

export function smogIndex(c) {
  if (c.sentences === 0) return 0;
  const g = 1.043 * Math.sqrt(c.complexWords * (30 / c.sentences)) + 3.1291;
  return round(Math.max(0, g));
}

export function automatedReadability(c) {
  if (c.words === 0 || c.sentences === 0) return 0;
  const g = 4.71 * (c.letters / c.words) + 0.5 * (c.words / c.sentences) - 21.43;
  return round(Math.max(0, g));
}

// The reading-ease band a general audience will experience.
export function easeBand(score) {
  if (score >= 80) return { label: "Very easy", grade: "5th grade" };
  if (score >= 70) return { label: "Easy", grade: "6th grade" };
  if (score >= 60) return { label: "Plain", grade: "8th–9th grade" };
  if (score >= 50) return { label: "Fairly hard", grade: "10th–12th grade" };
  if (score >= 30) return { label: "Difficult", grade: "College" };
  return { label: "Very difficult", grade: "Graduate" };
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}
function round(n) {
  return Math.round(n * 10) / 10;
}
