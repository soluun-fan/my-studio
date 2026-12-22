import type { FabricPrint } from "@/types/fabric";
import type { DraftedPattern } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";
import { printOffsets } from "./printOffsets";
import { PRINT_REPEATS } from "./printRepeats";

/**
 * Fabric (cm of length) a matched print adds (D-72): each piece set to a stripe or motif along the cloth may have to move down
 * by up to one repeat to land on it, so one repeat is added for every such piece. A border along the hem lays the hems on the
 * border's selvedge, side by side: no more length. Plain, unmatched or across-only prints add nothing.
 */
export function printExtraCm(pattern: DraftedPattern, print: FabricPrint, plan: PrintPlan | undefined): number {
  const along = PRINT_REPEATS[print].v / 10;
  if (along === 0) return 0;
  const matched = Object.values(printOffsets(pattern, print, plan)).filter((offset) => offset?.isMatched).length;
  return matched * along;
}
