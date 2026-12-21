// Fails (exit 1) when a photo eval run is worse than the baseline by more than the gate allows (`gateFailures`).
//   npm run eval:gate -- <results.json> [baseline.json]     baseline defaults to evals/results/baseline.json's "file"
import { readFile } from "node:fs/promises";
import path from "node:path";
import { gateFailures } from "./gateFailures.mjs";

const [resultsFile, baselineArgument] = process.argv.slice(2);
if (!resultsFile) {
  process.stderr.write("usage: npm run eval:gate -- <results.json> [baseline.json]\n");
  process.exit(2);
}
const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));
const baselineFile = baselineArgument ?? path.resolve("evals", "results", (await readJson(path.resolve("evals", "results", "baseline.json"))).file);
const [baseline, results] = await Promise.all([readJson(baselineFile), readJson(resultsFile)]);
const failures = gateFailures(baseline.summary, results.summary);
if (failures.length) {
  process.stderr.write(`eval gate FAILED against ${path.basename(baselineFile)}:\n${failures.map((line) => `  ${line}`).join("\n")}\n`);
  process.exit(1);
}
process.stdout.write(`eval gate passed against ${path.basename(baselineFile)} (${results.summary.pictures} pictures)\n`);
