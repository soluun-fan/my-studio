import type { FabricId } from "@/types/fabric";
import type { DraftedPattern } from "@/types/pattern";
import { patternChecks } from "./patternChecks";

/** Whether any check `PatternChecks` lists is not green: only then do the checks stand in the open on the Pattern step. */
export function hasPatternProblem(pattern: DraftedPattern, material: FabricId): boolean {
  const checks = patternChecks(pattern, material), hasNeck = pattern.necklineLength > 0;
  if (pattern.sleeveCapLength > 0 && !checks.isCapEaseOk) return true;
  if (!hasNeck) return false;
  return !checks.isSeamOk || (checks.isKnit ? !checks.isBandOk : checks.goesOverHead && !checks.isNeckOpeningOk);
}
