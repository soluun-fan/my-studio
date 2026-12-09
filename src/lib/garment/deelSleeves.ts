import type { GarmentPiece } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { DeelQuarter } from "./deelQuarter";
import { walkedEdge } from "./walkedEdge";
import { walkedOutline } from "./walkedOutline";

/** The sleeve starts this far (m) outside where the arm's top passes the split on the shoulder fold, for the threads to pull in. */
const OUTSIDE_TIP = 0.02;

/** Front and back sleeve halves on each arm: which body panel each continues. Left front is the outer front, right the inner. */
const HALVES = [
  { key: "deelSleeveOuter", side: 1, isFront: true },
  { key: "deelSleeveBackLeft", side: 1, isFront: false },
  { key: "deelSleeveInner", side: -1, isFront: true },
  { key: "deelSleeveBackRight", side: -1, isFront: false },
] as const;

/**
 * The deel's sleeves, cut in one with its body: the part of each panel beyond the line S → C3, laid crosswise round the arm
 * (the shoulder fold along the arm's top, the front half round its front, the back half round its back). Each is joined back
 * to its panel by a fold seam in `deelDesign`. Pattern x runs down the arm for both arms.
 */
export function deelSleeves(q: DeelQuarter, { arms }: Mannequin): GarmentPiece[] {
  const splitX = q.arm[0].x;
  const edges = [walkedEdge("fold", q.fold), walkedEdge("wrist", q.wrist), walkedEdge("under", q.sleeveUnder), walkedEdge("arm", q.arm, true)];
  return HALVES.map(({ key, side, isFront }): GarmentPiece => {
    const { joint, elbow, radii } = arms.find((arm) => arm.side === side)!;
    const down = elbow.clone().sub(joint).normalize();
    const outsideX = Math.abs(joint.x) + radii.deltoid * Math.hypot(down.y, down.z);
    return {
      key, pieceId: "deelSleeve", edges, finish: "fabric", hems: ["wrist"], lines: [{ points: walkedOutline(edges), isCut: false }],
      placement: {
        round: side === 1 ? "armLeft" : "armRight", turn: 0, at: { x: splitX, y: 0 }, y: (splitX + OUTSIDE_TIP - outsideX) / Math.abs(down.x),
        across: isFront ? 1 : -1, isCrosswise: true,
      },
    };
  });
}
