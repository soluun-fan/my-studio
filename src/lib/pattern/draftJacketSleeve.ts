import type { JacketBlock } from "@/types/jacket";
import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";
import { flattenOutline } from "./flattenOutline";
import { polylineLength } from "./polylineLength";
import { smoothSegments, type CurvePoint } from "./smoothSegments";

/** ALD p.142: how far each head is hollowed at 5 and raised at 8 and 9 (cm). */
const HEAD = { back: { hollow: 0.5, raise: 1.5 }, front: { hollow: 0.75, raise: 1.75 } };
/** The sleeve keeps at least this much (cm) of underarm seam. */
const LEAST_UNDERARM_CM = 10;

/**
 * The jacket's sleeve (ALD p.142), its centre line on x = 0 and head top 0 at the origin, back on −x and front on +x: one half drafted and
 * reversed, each half with its own head. `armscye`: the back armscye curve 15–8 (cm). `sleeve`: the wearer's sleeve length; `cut`:
 * what a rib cuff takes off its end. Five edges in the order every studio sleeve has. `pitch`: the pitch point's distance up the head from 3.
 */
export function draftJacketSleeve(block: JacketBlock, armscye: number, sleeve: number, cut = 0): { draft: PieceDraft; pitch: { back: number; front: number } } {
  const height = block.armscyeDepth / 2 + 1; // 0–1 = (6–7)/2 + 1
  const length = Math.max(height + LEAST_UNDERARM_CM, sleeve + 1 - cut); // 0–2 = sleeve length + 1
  const half = Math.sqrt(armscye ** 2 - height ** 2); // 0–3 = the armscye curve 15–8, to the line from 1
  const wrist = (2 / 3) * half + 0.5; // 2–4 = ⅔ (1–3) + 0.5
  // 0–3 in six, 5–9 from 3: hollowed at 5, on the line at 6, raised at 8 and 9; level over the top. x is the half's own, outwards.
  const headOf = ({ hollow, raise }: { hollow: number; raise: number }): CurvePoint[] => {
    const at = (sixth: number, out: number): Point => ({ x: half * (1 - sixth / 6) + (out * height) / armscye, y: height * (1 - sixth / 6) - (out * half) / armscye });
    return [{ ...at(0, 0) }, at(1, -hollow), at(2, 0), at(4, raise), at(5, raise), { x: 0, y: 0, along: { x: -1, y: 0 } }];
  };
  const back = headOf(HEAD.back).map((point): CurvePoint => ({ x: -point.x, y: point.y, ...(point.along && { along: { x: 1, y: 0 } }) }));
  const front = headOf(HEAD.front);
  const down = [...front].reverse().map((point, k): CurvePoint => (k === 0 ? { x: 0, y: 0, along: { x: 1, y: 0 } } : point));
  const capBack = smoothSegments(back, "capBack"), capFront = smoothSegments(down, "capFront");
  const underarm = { back: { x: -half, y: height }, front: { x: half, y: height } };
  const lengthOf = (from: Point, segments: OutlineSegment[]) => polylineLength(flattenOutline(from, segments).points);
  const draft: PieceDraft = {
    id: "sleeve",
    cut: "pair",
    start: underarm.back,
    outline: [
      ...capBack, ...capFront,
      { kind: "line", to: { x: wrist, y: length }, edge: "underarmFront" },
      { kind: "line", to: { x: -wrist, y: length }, edge: "hem", isHem: cut === 0 },
      { kind: "line", to: underarm.back, edge: "underarmBack" },
    ],
    // Pitch points at 6, and the head's top for the shoulder seam.
    notches: [
      { at: { x: back[2].x, y: back[2].y }, angle: Math.atan2(-height, half), count: 2 },
      { at: { x: front[2].x, y: front[2].y }, angle: Math.atan2(height, half), count: 1 },
      { at: { x: 0, y: 0 }, angle: 0, count: 1 },
    ],
    grainline: { from: { x: half * 0.3, y: height }, to: { x: half * 0.3, y: length - 4 } },
    labelAt: { x: -half * 0.35, y: height + Math.min(8, (length - height) * 0.4) },
    dimensions: [
      { from: underarm.back, to: underarm.front, kind: "bicep", value: 2 * half, offset: 0 },
      { from: { x: half, y: 0 }, to: { x: half, y: length }, kind: "length", value: length, offset: 2.5 },
      { from: { x: -half, y: 0 }, to: underarm.back, kind: "cap", value: height, offset: -2.5 },
    ],
  };
  return { draft, pitch: { back: lengthOf(underarm.back, capBack.slice(0, 2)), front: lengthOf({ x: 0, y: 0 }, capFront) - lengthOf({ x: 0, y: 0 }, capFront.slice(0, 3)) } };
}
