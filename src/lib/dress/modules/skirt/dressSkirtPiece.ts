import { cm } from "@/lib/dress/geometry/cm";
import { smoothCurve } from "@/lib/dress/geometry/smoothCurve";
import { smoothstepLevel } from "@/lib/dress/geometry/smoothstepLevel";
import { unitVector } from "@/lib/dress/geometry/unitVector";
import { waistWithDarts, type WaistDart } from "@/lib/dress/modules/shared/waistWithDarts";
import type { DressPiece, EdgeKind, PatternSegment } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";

export type DressSkirtFrame = {
  /** 5 / 6: CB and CF at the waist line. */
  cbWaist: Point;
  cfWaist: Point;
  hipY: number;
  hemY: number;
};

type DressSkirtPieceInput = {
  side: "back" | "front";
  frame: DressSkirtFrame;
  /** 13 (back) or 14/15 (front): the raised side-waist point. */
  sideWaist: Point;
  darts: WaistDart[];
  centreEdge: EdgeKind;
  sideEdge: EdgeKind;
  hemAllowance: number;
};

const line = (to: Point, edge: EdgeKind, edgeId?: string): PatternSegment => ({ kind: "line", to, edge, edgeId });

/**
 * One half of the ALD p.30 two-piece dress skirt (skirt-and-dress.md §3): waist curve centre → side point,
 * hip curve to 12, straight side seam to 11 at the hem, hem, centre line. DECISION(D-9) for the hip curve.
 */
export function dressSkirtPiece(input: DressSkirtPieceInput): DressPiece {
  const { side, frame, sideWaist } = input;
  const id = side === "back" ? "skirt_back" : "skirt_front";
  const centreWaist = side === "back" ? frame.cbWaist : frame.cfWaist;
  const sideX = (frame.cbWaist.x + frame.cfWaist.x) / 2; // 11/12: midway between 9 and 10
  const hip = { x: sideX, y: frame.hipY }; // 12
  const hem = { x: sideX, y: frame.hemY }; // 11
  const centreHem = { x: centreWaist.x, y: frame.hemY }; // 9 / 10
  const down = { x: 0, y: 1 };
  const up = { x: 0, y: -1 };

  const left = side === "back" ? centreWaist : sideWaist;
  const right = side === "back" ? sideWaist : centreWaist;
  const waist = waistWithDarts(smoothstepLevel(left, right), left.x, right.x, input.darts, `${id}.waist`);
  const tagSide = (segment: PatternSegment): PatternSegment => ({ ...segment, edge: input.sideEdge, edgeId: `${id}.side` });

  const outline: PatternSegment[] =
    side === "back"
      ? [
          ...waist.segments,
          ...smoothCurve([sideWaist, hip], unitVector(sideWaist, hip), down).map((s) => tagSide({ ...s, edge: "seam" })),
          tagSide(line(hem, "seam")),
          line(centreHem, "hem", `${id}.hem`),
          line(centreWaist, input.centreEdge, `${id}.cb`),
        ]
      : [
          ...waist.segments,
          line(centreHem, "fold", `${id}.cf`),
          line(hem, "hem", `${id}.hem`),
          tagSide(line(hip, "seam")),
          ...smoothCurve([hip, sideWaist], up, unitVector(hip, sideWaist)).map((s) => tagSide({ ...s, edge: "seam" })),
        ];

  const grainX = (centreWaist.x + sideX) / 2;
  return {
    id,
    cutQty: input.centreEdge === "fold" ? 1 : 2,
    cutOnFold: input.centreEdge === "fold",
    start: left,
    outline,
    darts: waist.darts,
    grainline: { from: { x: grainX, y: frame.hipY - cm(5) }, to: { x: grainX, y: frame.hemY - cm(5) } },
    hemAllowance: input.hemAllowance,
    cutLine: [],
  };
}
