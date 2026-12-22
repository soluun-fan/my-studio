import type { EdgePart, PartCut, PartLook } from "@/types/addedPart";
import type { OutlineSegment, PieceDraft } from "@/types/pattern";
import { arcSegment } from "@/lib/pattern/arcSegment";
import { partOutlinePoint } from "./partOutlinePoint";

/** Widest angle (radians) one cubic draws exactly enough. */
const ARC_STEP = Math.PI / 4;
/** Straight lines a sailor collar's free edge is drawn with. */
const SAILOR_STEPS = 48;

/**
 * One panel of an edge part as a pattern piece: sewn edge, end, free edge, start (tagged so), cut as often as its rings and panels
 * need. The straight grain runs down its middle; notches quarter the sewn edge, to share the gathers out evenly. A sailor collar's
 * panel is its half from centre front (its start) to centre back, cut as a mirrored pair, its free edge narrowing over the front.
 */
export function draftEdgePart({ id, name }: Pick<EdgePart, "id" | "name">, cut: PartCut, look: PartLook): PieceDraft {
  const { sewn, depth, radius, panels, rings } = cut;
  // The first of a sailor collar's two panels runs over the first half of its ring.
  const at = (along: number, down: number) => partOutlinePoint(cut, along, down, along / 2);
  const row = (down: 0 | 1, edge: string): OutlineSegment[] => {
    if (cut.sailor && down === 1) return Array.from({ length: SAILOR_STEPS }, (_, k) => ({ kind: "line", to: at(1 - (k + 1) / SAILOR_STEPS, 1), edge }));
    if (radius === null) return [{ kind: "line", to: at(down === 0 ? 1 : 0, down), edge }];
    const half = sewn / radius / 2, steps = Math.ceil((2 * half) / ARC_STEP), out = radius + down * depth;
    const [from, to] = down === 0 ? [-half, half] : [half, -half];
    return Array.from({ length: steps }, (_, k) => ({ ...arcSegment({ x: 0, y: -radius }, out, from + ((to - from) * k) / steps, from + ((to - from) * (k + 1)) / steps), edge }));
  };
  const middle = at(0.5, 0.5), copies = panels * rings;
  return {
    id, look, part: cut, cut: cut.sailor ? "pair" : "single", ...(name && { name }), ...(copies > 1 && !cut.sailor && { copies }),
    start: at(0, 0),
    outline: [...row(0, "sewn"), { kind: "line", to: at(1, 1), edge: "end" }, ...row(1, "free"), { kind: "line", to: at(0, 0), edge: "start" }],
    notches: [0.25, 0.5, 0.75].map((share) => ({ at: at(share, 0), angle: radius === null ? 0 : -((share - 0.5) * sewn) / radius, count: 1 as const })),
    grainline: { from: at(0.5, 0.15), to: at(0.5, 0.85) },
    labelAt: { x: middle.x + 1, y: middle.y },
    dimensions: [
      { from: at(1, 0), to: at(1, 1), kind: "bandWidth", value: depth, offset: 2.2 },
      ...(radius === null ? [{ from: at(0, 1), to: at(1, 1), kind: "bandLength" as const, value: sewn, offset: -2 }] : []),
    ],
  };
}
