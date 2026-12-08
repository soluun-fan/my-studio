import type { GarmentPiece } from "@/types/garment";
import type { Mannequin } from "@/types/mannequin";
import type { GarmentSpec } from "@/types/pattern";

/** Construction-study panels, sized from the wearer; not a replacement for the validated dress drafting rules. */
export function ruffleBodices(spec: GarmentSpec, mannequin: Mannequin) {
  const topY = mannequin.arms[0].joint.y + 0.015;
  const height = topY - mannequin.landmarks.waistY;
  const armhole = 0.1;
  const chest = spec.measurements.chest / 200 + 0.02;
  const top = chest;
  const waist = spec.measurements.waist / 200 + 0.04;
  const pieces = (["front", "back"] as const).map((key): GarmentPiece => {
    const isFront = key === "front", positive = isFront ? "Left" : "Right", negative = isFront ? "Right" : "Left";
    const points = [
      { x: -top / 2, y: 0 }, { x: top / 2, y: 0 }, { x: chest / 2, y: armhole },
      { x: waist / 2, y: height }, { x: -waist / 2, y: height }, { x: -chest / 2, y: armhole },
    ];
    const darts = [-1, 1].map((side) => {
      const x = side * chest * 0.24;
      return isFront ? {
        name: `neck${side}`, angle: -3,
        a: [{ x: x - 0.012, y: 0 }, { x, y: armhole * 1.3 }],
        b: [{ x: x + 0.012, y: 0 }, { x, y: armhole * 1.3 }],
      } : {
        name: `waist${side}`, angle: -3,
        a: [{ x, y: height * 0.2 }, { x: x - 0.012, y: height * 0.65 }, { x, y: height * 0.97 }],
        b: [{ x, y: height * 0.2 }, { x: x + 0.012, y: height * 0.65 }, { x, y: height * 0.97 }],
      };
    });
    return {
      key, pieceId: key, finish: "fabric", hems: ["hem"], darts,
      placement: { round: "trunk", turn: isFront ? 0 : Math.PI, at: { x: 0, y: 0 }, y: topY, across: isFront ? 1 : -1 },
      edges: [
        { name: "neck", points: [points[0], points[1]] },
        { name: `armhole${positive}`, points: [points[1], points[2]] },
        { name: `side${positive}`, points: [points[2], points[3]] },
        { name: "hem", points: [points[3], points[4]] },
        { name: `side${negative}`, points: [points[5], points[4]], isBackwards: true },
        { name: `armhole${negative}`, points: [points[0], points[5]], isBackwards: true },
      ],
      lines: [{ points: [...points, points[0]], isCut: false }, ...darts.flatMap((dart) => [dart.a, dart.b].map((points) => ({ points, isCut: false })))],
    };
  });
  return { pieces, topY, armhole, underarmY: topY - armhole };
}
