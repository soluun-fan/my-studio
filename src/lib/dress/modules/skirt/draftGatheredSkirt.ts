import { cm } from "@/lib/dress/geometry/cm";
import type { DressPiece, EdgeKind } from "@/types/dressPattern";

type DraftGatheredSkirtInput = {
  backWaist: number;
  frontWaist: number;
  fullness: number;
  length: number;
  centreBackEdge: EdgeKind;
  sideEdge: EdgeKind;
};

/** DECISION(D-13) TODO(pattern-maker): straight hem on a gathered skirt, 4 cm. */
const HEM_MM = cm(4);

/**
 * Gathered (dirndl) skirt (skirt-and-dress.md §7, GEO): rectangles, waist edge = bodice waist × fullness,
 * height = finished length. Back has CB at x = 0 and the side on the right; front has CF at x = 0 and the
 * side on the left. Splitting for fabric width is the layout module's job.
 */
export function draftGatheredSkirt(input: DraftGatheredSkirtInput): { back: DressPiece; front: DressPiece } {
  const backWidth = input.backWaist * input.fullness;
  const frontWidth = input.frontWaist * input.fullness;
  const length = input.length;
  const grain = (x: number) => ({ from: { x, y: cm(5) }, to: { x, y: length - cm(5) } });

  const back: DressPiece = {
    id: "skirt_back",
    cutQty: input.centreBackEdge === "fold" ? 1 : 2,
    cutOnFold: input.centreBackEdge === "fold",
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: backWidth, y: 0 }, edge: "seam", edgeId: "skirt_back.waist" },
      { kind: "line", to: { x: backWidth, y: length }, edge: input.sideEdge, edgeId: "skirt_back.side" },
      { kind: "line", to: { x: 0, y: length }, edge: "hem", edgeId: "skirt_back.hem" },
      { kind: "line", to: { x: 0, y: 0 }, edge: input.centreBackEdge, edgeId: "skirt_back.cb" },
    ],
    darts: [],
    grainline: grain(backWidth / 2),
    hemAllowance: HEM_MM,
    cutLine: [],
  };

  const front: DressPiece = {
    id: "skirt_front",
    cutQty: 1,
    cutOnFold: true,
    start: { x: -frontWidth, y: 0 },
    outline: [
      { kind: "line", to: { x: 0, y: 0 }, edge: "seam", edgeId: "skirt_front.waist" },
      { kind: "line", to: { x: 0, y: length }, edge: "fold", edgeId: "skirt_front.cf" },
      { kind: "line", to: { x: -frontWidth, y: length }, edge: "hem", edgeId: "skirt_front.hem" },
      { kind: "line", to: { x: -frontWidth, y: 0 }, edge: input.sideEdge, edgeId: "skirt_front.side" },
    ],
    darts: [],
    grainline: grain(-frontWidth / 2),
    hemAllowance: HEM_MM,
    cutLine: [],
  };

  return { back, front };
}
