import type { GarmentDesign, GarmentPiece, GarmentSeam } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";

/** Off-shoulder sleeves: an open upper edge and two armhole joins, with a sewn underarm below them. */
export function ruffleSleeves(mannequin: Mannequin, armhole: number): Pick<GarmentDesign, "pieces" | "seams"> {
  const pieces: GarmentPiece[] = [], seams: GarmentSeam[] = [];
  for (const arm of mannequin.arms.toSorted((a, b) => b.side - a.side)) {
    const side = arm.side === 1 ? "Left" : "Right", key = `sleeve${side}`;
    const width = 2 * Math.PI * arm.radii.deltoid + 0.025;
    const length = arm.joint.distanceTo(arm.elbow) + arm.elbow.distanceTo(arm.wrist) - 0.06;
    const flare = width * 0.8;
    const points = [
      { x: -width / 2, y: 0 }, { x: width / 2, y: 0 }, { x: width / 2, y: armhole },
      { x: flare, y: length }, { x: -flare, y: length }, { x: -width / 2, y: armhole },
    ];
    pieces.push({
      key, pieceId: "sleeve", finish: "fabric", hems: ["hem"],
      placement: { round: arm.side === 1 ? "armLeft" : "armRight", turn: 0, at: { x: 0, y: 0 }, y: 0.06, across: 1 },
      edges: [
        { name: "top", points: [points[0], points[1]] },
        { name: "front", points: [points[1], points[2]] },
        { name: "underarmFront", points: [points[2], points[3]] },
        { name: "hem", points: [points[3], points[4]] },
        { name: "underarmBack", points: [points[5], points[4]], isBackwards: true },
        { name: "back", points: [points[0], points[5]], isBackwards: true },
      ],
      lines: [{ points: [...points, points[0]], isCut: false }],
    });
    seams.push(
      { a: ["front", `armhole${side}`], b: [key, "front"] },
      { a: ["back", `armhole${side}`], b: [key, "back"] },
      { a: [key, "underarmFront"], b: [key, "underarmBack"] },
    );
  }
  return { pieces, seams };
}
