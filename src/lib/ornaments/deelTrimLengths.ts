import { deelInputOf } from "@/lib/deel/deelInputOf";
import { draftDeel } from "@/lib/deel/draftDeel";
import { polylineLength } from "@/lib/pattern/polylineLength";
import type { TrimEdge } from "@/types/addedPart";
import type { GarmentSpec, Point } from "@/types/pattern";

const isAt = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 0.01;

/**
 * Each deel edge a binding can wrap, as drafted (cm, docs/drafting/deel.md; `draftDeel`, mm), and how many separate rings or runs
 * it makes: the opening (энгэр) from the centre of the neck down to З, over to З1 and round to C2; the stand collar's free edge
 * (front ends and top) whole; both sleeve ends (each twice the drafted half); the hem of the back and the outer front (four quarters:
 * the inner front's hem lies under the outer front and is hemmed as usual).
 */
export function deelTrimLengths(spec: GarmentSpec): Record<TrimEdge, { length: number; rings: number }> {
  const draft = draftDeel(deelInputOf(spec)), { D, H, Z } = draft.points;
  const centreNeck = draft.outline[0], cm = (mm: number) => Math.round(mm) / 10;
  const toHem = draft.outline.findIndex((point) => isAt(point, H));
  const quarterHem = polylineLength(draft.outline.slice(1, toHem + 1));
  const { outline, base } = draft.collar;
  return {
    opening: { length: cm(Math.abs(Z.y - centreNeck.y) + polylineLength(draft.enger)), rings: 1 },
    collarEdge: { length: cm(2 * polylineLength(outline.slice(base.length - 1))), rings: 1 },
    sleeveHem: { length: cm(4 * D.y), rings: 2 },
    hem: { length: cm(4 * quarterHem), rings: 1 },
  };
}
