import type { SleeveFrame } from "@/types/blazer";
import type { PieceDraft, Point } from "@/types/pattern";
import { smoothSegments } from "./smoothSegments";
import { twoPieceBackSeam } from "./twoPieceBackSeam";

/**
 * The two-piece sleeve's under sleeve (ALD p.26), cut as a pair: front seam 9–12 squared down from 9 (2 inside the forearm line), in
 * at the elbow; head 9, 6, 17 (6–9 a slight curve, 6–17 hollowed 1.5); back seam 17–14 curved out at the elbow, with the vent; hem
 * 14–12. `lining` (ALD p.130): as the top sleeve's, 1 up and 0.8 out at both head ends, the underarm curve reshaped (D-68: 6 raised 1,
 * as the crown), the vent kept, ending 2 above the cloth's cut hem.
 */
export function draftUnderSleeve(frame: SleeveFrame, lining?: { hemY: number }): PieceDraft {
  const { underarm, y7, elbowY, p6, p14, p17, elbowIn, elbowOut } = frame;
  const lift = (point: Point, out: number): Point => (lining ? { x: point.x + out, y: point.y - 1 } : point);
  const [p9, top17, bottom6] = [lift({ x: 2, y: y7 }, -0.8), lift(p17, 0.8), lift(p6, 0)];
  const length = lining?.hemY ?? frame.length, p12 = { x: 2, y: length };
  const p14Here = lining ? { x: p14.x, y: p14.y + length - frame.length } : p14;
  // 6–17 hollowed 1.5: its middle pushed square off the line, down into the sleeve.
  const [dx, dy] = [top17.x - bottom6.x, top17.y - bottom6.y], size = Math.hypot(dx, dy);
  const down = dx / size >= 0 ? { x: -dy / size, y: dx / size } : { x: dy / size, y: -dx / size };
  const hollow = { x: bottom6.x + dx / 2 + down.x * 1.5, y: bottom6.y + dy / 2 + down.y * 1.5 };
  const t = (elbowY - top17.y) / (p14Here.y - top17.y), elbow = { x: top17.x + (p14Here.x - top17.x) * t + elbowOut, y: elbowY };
  return {
    id: lining ? "liningUnderSleeve" : "underSleeve",
    cut: "pair",
    start: p12,
    outline: [
      ...smoothSegments([p12, { x: 2 + elbowIn, y: elbowY }, p9], "frontSeam"),
      ...smoothSegments([p9, { ...bottom6, along: { x: 1, y: 0 } }, hollow, top17], "head"),
      ...twoPieceBackSeam(top17, elbow, p14Here, true),
      { kind: "line", to: p14Here, edge: "hem", isHem: !lining, continues: true },
      { kind: "line", to: p12, edge: "hem", isHem: !lining },
    ],
    notches: [{ at: top17, angle: Math.PI / 2, count: 2 }],
    grainline: { from: { x: (2 + p17.x) / 2, y: underarm + 2 }, to: { x: (2 + p17.x) / 2, y: length - 8 } },
    labelAt: { x: (2 + p17.x) / 2 - 2, y: underarm + 8 },
    dimensions: [],
  };
}
