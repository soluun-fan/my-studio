// The photo eval's regression gate (docs/photo-to-3d.md §11: "no field worse than the last recorded run by more than 3 points"):
// compares one results file's summary with the baseline's. Shares (0–1) may fall at most 3 points (0.03); errors in cm may grow
// at most 3 cm. Seconds are not gated: they follow the machine's load, not the code.

/** Summary fields where higher is better, scored in points (share × 100). */
const SHARES = ["kindAccuracy", "fitAccuracy", "necklineAccuracy", "skirtAccuracy", "fabricAccuracy", "printAccuracy", "openedShare"];
/** Summary fields where lower is better, in cm. */
const ERRORS = ["lengthMaeMeasured", "lengthMaeEstimated", "sleeveMaeMeasured", "sleeveMaeEstimated"];
const MOST_POINTS_LOST = 3;
const MOST_CM_GAINED = 3;

/**
 * Every field the results got worse at than the baseline allows, as a line saying by how much; empty when the gate passes.
 * A field the baseline has no number for is not gated; one the baseline has but the results lost is a failure.
 * @param {Record<string, number | null | undefined>} baseline the baseline's `summary`
 * @param {Record<string, number | null | undefined>} results the new run's `summary`
 * @returns {string[]}
 */
export function gateFailures(baseline, results) {
  const failures = [];
  const isNumber = (value) => typeof value === "number" && Number.isFinite(value);
  for (const field of [...SHARES, ...ERRORS]) {
    const before = baseline[field], after = results[field];
    if (!isNumber(before)) continue;
    if (!isNumber(after)) { failures.push(`${field}: ${before} in the baseline, missing now`); continue; }
    if (SHARES.includes(field)) {
      const lost = Math.round((before - after) * 1000) / 10;
      if (lost > MOST_POINTS_LOST) failures.push(`${field}: ${(after * 100).toFixed(1)} % (baseline ${(before * 100).toFixed(1)} %), ${lost} points worse`);
      continue;
    }
    const gained = Math.round((after - before) * 10) / 10;
    if (gained > MOST_CM_GAINED) failures.push(`${field}: ${after.toFixed(1)} cm (baseline ${before.toFixed(1)} cm), ${gained} cm worse`);
  }
  return failures;
}
