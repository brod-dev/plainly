<p align="center">
  <img src="logo.svg" width="88" height="88" alt="plainly logo">
</p>

<h1 align="center">plainly</h1>

<p align="center"><em>A terminal writing-clarity analyzer. Readability scores and plain-language flags for your prose — no accounts, no cloud, no dependencies.</em></p>

<p align="center">
  <img src="screenshot.png" width="640" alt="plainly analyzing a sample document">
</p>

## What it is

`plainly` reads a piece of writing and tells you, in one glance, how hard it is to read and *why*. It grades your text with four established readability formulas, then marks the sentences and words that slow a reader down — long sentences, passive voice, filler words, and needlessly complex vocabulary — right inside your terminal.

Think of it as a quiet copy editor that lives in your shell.

## Who it's for

- **Writers and editors** tightening drafts, essays, or newsletters.
- **Content and marketing teams** who need copy to read at a target grade level.
- **Developers and technical writers** cleaning up READMEs, docs, and release notes.
- **Students** aiming for clearer, more direct academic prose.

## Install

`plainly` is a single self-contained Node.js tool with **zero runtime dependencies**. You need Node 18 or newer.

```bash
git clone https://github.com/brod-dev/plainly.git
cd plainly
npm link          # optional: puts `plainly` on your PATH
```

Or run it in place without linking:

```bash
node bin/plainly.js sample.txt
```

## Use

```bash
plainly essay.txt              # full report
plainly essay.txt --top 5      # only the 5 hardest sentences
cat draft.md | plainly         # read from stdin
plainly --json < essay.txt     # machine-readable output
```

### Options

| Option | Description |
| --- | --- |
| `--top <n>` | Show only the *n* hardest sentences, in reading order. |
| `--json` | Emit a structured JSON report instead of the colored view. |
| `--no-color` | Plain text, no ANSI color (also respects `NO_COLOR`). |
| `-h, --help` | Show usage. |
| `-v, --version` | Show version. |

## What you get

- **Reading ease** — a 0–100 score with a plain-English band and target grade.
- **Four grade-level metrics** — Flesch–Kincaid, Gunning Fog, SMOG, and Automated Readability Index, so you are not trusting a single formula.
- **Length and reading time** — word count, sentence count, and an estimate at 230 wpm.
- **Color-coded flags** — every category has its own hue so the color *carries the meaning*:
  - **red / amber** — very hard and hard sentences, with per-sentence grade and length
  - **slate** — passive voice
  - **ochre** — filler and weasel words
  - **plum** — complex, multi-syllable words
  - **olive** — adverbs you can usually cut
- **Inline highlighting** — your text is reprinted with the trouble spots underlined in place, so you can see exactly what to fix.

## How it works

Everything runs locally. `plainly` tokenizes your text into sentences and words, estimates syllables with a tuned heuristic, and computes each readability formula from those counts. Nothing is uploaded and nothing is stored.

## Develop

```bash
npm test     # run the unit test suite (Node's built-in test runner)
```

The syllable counter, tokenizer, metrics, and flag detection each have their own tests.

## License

MIT © brod-dev
