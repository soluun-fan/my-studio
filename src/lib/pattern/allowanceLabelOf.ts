import { fillTemplate } from "@/lib/i18n/fillTemplate";
import type { Dictionary } from "@/types/i18n";
import type { PatternPiece } from "@/types/pattern";
import { hemAllowanceOf } from "./hemAllowanceOf";

/** The allowance line printed on a piece: its seam allowance, and its own hem allowance when it has a hem (`hemAllowanceOf`). */
export function allowanceLabelOf(piece: Pick<PatternPiece, "allowance" | "start" | "outline" | "cutPoints" | "hemAllowance">, labels: Pick<Dictionary["pattern"], "allowance" | "allowanceHem">): string {
  const hem = hemAllowanceOf(piece), sa = String(piece.allowance);
  return hem === null ? fillTemplate(labels.allowance, { sa }) : fillTemplate(labels.allowanceHem, { sa, hem: String(hem) });
}
