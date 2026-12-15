import type { Dictionary } from "@/types/i18n";
import type { OutlineSegment } from "@/types/pattern";
import { fillTemplate } from "@/lib/i18n/fillTemplate";

/** The kind of edge a segment is (neck, side, fold…), or "" when the draft does not say. */
const kindOf = (segment: OutlineSegment) => segment.edge ?? (segment.onFold ? "fold" : segment.isHem ? "hem" : "");

/**
 * What one segment of a piece's outline is called on screen: its edge (neckline, side seam…), numbered when the piece has
 * more than one of that edge (a side seam above and below the waist), else "Edge n".
 */
export function segmentName(segments: OutlineSegment[], index: number, text: Dictionary["segments"]): string {
  const kind = kindOf(segments[index]);
  const name = text.edges[kind];
  if (!name) return fillTemplate(text.edge, { n: String(index + 1) });
  const same = segments.map(kindOf).filter((other) => other === kind).length;
  if (same < 2) return name;
  const nth = segments.slice(0, index + 1).filter((other) => kindOf(other) === kind).length;
  return `${name} ${nth}`;
}
