#!/usr/bin/env node
import { readFileSync } from "node:fs";
import process from "node:process";
import { analyze } from "../src/analyze.js";
import { render } from "../src/render.js";

const HELP = `plainly — a terminal writing-clarity analyzer

USAGE
  plainly [file] [options]
  cat draft.md | plainly

OPTIONS
  --top <n>     show only the n hardest sentences
  --json        print machine-readable JSON
  --no-color    disable colored output
  -h, --help    show this help
  -v, --version show version

EXAMPLES
  plainly essay.txt
  plainly essay.txt --top 5
  plainly --json < essay.txt
`;

function parseArgs(argv) {
  const opts = { color: true, json: false, top: 0, file: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") opts.help = true;
    else if (a === "-v" || a === "--version") opts.version = true;
    else if (a === "--json") opts.json = true;
    else if (a === "--no-color") opts.color = false;
    else if (a === "--top") opts.top = parseInt(argv[++i], 10) || 0;
    else if (a.startsWith("--top=")) opts.top = parseInt(a.slice(6), 10) || 0;
    else if (!a.startsWith("-")) opts.file = a;
  }
  return opts;
}

function readStdin() {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.help) { process.stdout.write(HELP); return; }
  if (opts.version) { process.stdout.write("plainly 1.0.0\n"); return; }

  let text = "";
  if (opts.file) {
    try {
      text = readFileSync(opts.file, "utf8");
    } catch {
      process.stderr.write(`plainly: cannot read '${opts.file}'\n`);
      process.exitCode = 1;
      return;
    }
  } else if (!process.stdin.isTTY) {
    text = readStdin();
  }

  if (!text.trim()) {
    process.stderr.write("plainly: no input. Pass a file or pipe text in.\n\n");
    process.stdout.write(HELP);
    process.exitCode = 1;
    return;
  }

  const result = analyze(text);

  if (opts.json) {
    const { sentences, ...rest } = result;
    const compact = {
      ...rest,
      sentences: sentences.map((s) => ({
        text: s.text, words: s.words,
        grade: Math.round(s.grade * 10) / 10, hardness: s.hardness,
        issues: s.issues.map((i) => ({ type: i.type, word: i.word })),
      })),
    };
    process.stdout.write(JSON.stringify(compact, null, 2) + "\n");
    return;
  }

  const useColor = opts.color && !process.env.NO_COLOR;
  process.stdout.write(render(result, { color: useColor, top: opts.top }) + "\n");
}

main();
