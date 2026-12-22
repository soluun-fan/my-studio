import type { SleeveFrame } from "@/types/blazer";
import type { PieceDraft, Point } from "@/types/pattern";
import { smoothSegments } from "./smoothSegments";
import { twoPieceBackSeam } from "./twoPieceBackSeam";

/** The point `share` of the way from `a` to `b`, pushed `amount` square off the line, upwards (to the head's outside). */
const raised = (a: Point, b: Point, share: number, amount: number): Point => {
  const [dx, dy] = [b.x - a.x, b.y - a.y], size = Math.hypot(dx, dy), normal = -dx / size < 0 ? { x: dy / size, y: -dx / size } : { x: -dy / size, y: dx / size };
  return { x: a.x + dx * share + normal.x * amount, y: a.y + dy * share + normal.y * amount };
};

/**
 * The two-piece sleeve's top sleeve (ALD p.26), cut as a pair: front seam 8–11 squared down from 8 (2 past the forearm line), in at
 * the elbow; head 8, 3, 16, 4, 5 (16 at (4–3)/3 from 4 raised 2, 5–4 raised 1 at its middle); back seam 5–14 curved out at the elbow,
 * with the vent; hem 14–10–11. `lining` (ALD p.130): 1 up and 0.8 out at both head ends, 1 up at the crown, no vent, ending 2 above
 * the cloth's cut hem. VERIFY: the head's run between the book's points is ours.
 */
export function draftTopSleeve(frame: SleeveFrame, lining?: { hemY: number }): PieceDraft {
  const { underarm, y3, y7, elbowY, p4, p5, p14, elbowIn, elbowOut } = frame;
  const lift = (point: Point, out: number): Point => (lining ? { x: point.x + out, y: point.y - 1 } : point);
  const [p8, top5, crown] = [lift({ x: -2, y: y7 }, -0.8), lift(p5, 0.8), lift(p4, 0)];
  const p3 = { x: 0, y: y3 }, length = lining?.hemY ?? frame.length;
  const p11 = { x: -2, y: length }, p10 = { x: 0, y: length };
  const p14Here = lining ? { x: p14.x, y: p14.y + length - frame.length } : p14;
  const p16 = raised(crown, p3, 1 / 3, 2), middle = raised(top5, crown, 0.5, 1);
  const outAt = (from: Point): Point => { const t = (elbowY - from.y) / (p14Here.y - from.y); return { x: from.x + (p14Here.x - from.x) * t + elbowOut, y: elbowY }; };
  const backSeam = twoPieceBackSeam(top5, outAt(top5), p14Here, !lining);
  return {
    id: lining ? "liningTopSleeve" : "topSleeve",
    cut: "pair",
    start: p11,
    outline: [
      ...smoothSegments([p11, { x: -2 + elbowIn, y: elbowY }, p8], "frontSeam"),
      ...smoothSegments([p8, p3, p16, { ...crown, along: { x: 1, y: 0 } }, middle, top5], "head"),
      ...backSeam,
      { kind: "line", to: p14Here, edge: "hem", isHem: !lining, continues: true },
      { kind: "line", to: p10, edge: "hem", isHem: !lining, continues: true },
      { kind: "line", to: p11, edge: "hem", isHem: !lining },
    ],
    notches: [
      { at: p3, angle: Math.PI / 2, count: 1 },
      { at: crown, angle: 0, count: 1 },
      { at: top5, angle: Math.PI / 2, count: 2 },
    ],
    grainline: { from: { x: p4.x * 0.6, y: underarm }, to: { x: p4.x * 0.6, y: length - 8 } },
    labelAt: { x: p4.x * 0.5, y: underarm + 10 },
    dimensions: [
      { from: { x: -2, y: 0 }, to: { x: -2, y: underarm }, kind: "cap", value: underarm, offset: -2.5 },
      { from: { x: p5.x, y: 0 }, to: { x: p5.x, y: frame.length }, kind: "length", value: frame.length, offset: 2.5 },
    ],
  };
}
