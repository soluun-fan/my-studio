import { CM_PER_YARD } from "@/lib/constants";
import type { FabricPrint } from "@/types/fabric";
import type { DraftedPattern, YardageEstimate } from "@/types/pattern";
import type { PrintPlan } from "@/types/prints";
import { printExtraCm } from "./printExtraCm";

/** The fabric needed with what a matched print adds (D-72, `printExtraCm`), rounded up again as the estimate rounds it. */
export function withPrintRepeat(yardage: YardageEstimate, pattern: DraftedPattern, print: FabricPrint, plan: PrintPlan | undefined): YardageEstimate {
  const extra = yardage.lengthCm > 0 ? printExtraCm(pattern, print, plan) : 0;
  if (extra === 0) return yardage;
  const lengthCm = yardage.lengthCm + extra;
  return { ...yardage, lengthCm, printExtraCm: extra, meters: Math.ceil(lengthCm / 10) / 10, yards: Math.ceil((lengthCm / CM_PER_YARD) * 8) / 8 };
}
