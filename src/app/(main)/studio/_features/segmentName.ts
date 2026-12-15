import type { Dictionary } from "@/types/i18n";
import type { OutlineSegment } from "@/types/pattern";
import { fillTemplate } from "@/lib/i18n/fillTemplate";

/** What an outline segment is called on screen: its edge (neckline, side seam…), else "Edge n". */
export function segmentName(segment: OutlineSegment, index: number, text: Dictionary["segments"]): string {
  const edge = segment.edge ?? (segment.onFold ? "fold" : segment.isHem ? "hem" : "");
  return text.edges[edge] ?? fillTemplate(text.edge, { n: String(index + 1) });
}
