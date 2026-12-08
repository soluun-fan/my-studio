import { arcSegments } from "@/lib/dress/geometry/arcSegments";
import { cm } from "@/lib/dress/geometry/cm";
import type { DressPiece, EdgeKind, PatternSegment } from "@/types/dressPattern";

type DraftCircleSkirtInput = {
  kind: "full_circle" | "half_circle";
  /** Bodice waist per half piece (darts closed), back and front, in mm. */
  backWaist: number;
  frontWaist: number;
  length: number;
  centreBackEdge: EdgeKind;
  sideEdge: EdgeKind;
};

/** Hem allowance for circle skirts (adaptations.md §5: circle 1 cm, narrow hem). */
const HEM_MM = cm(1);

/**
 * Circle skirts (skirt-and-dress.md §6, GEO). W = whole bodice waist; full circle r = W/2π, half circle r = W/π.
 * Each half-pattern piece is a sector whose inner arc equals its own bodice waist, so the waist seams match.
 * Centre at (0, 0); CB/CF lie along +y. TODO(pattern-maker): circleWaistReduce stays 0; hang 24 h before hemming.
 */
export function draftCircleSkirt(input: DraftCircleSkirtInput): { back: DressPiece; front: DressPiece; outerRadius: number } {
  const totalWaist = 2 * (input.backWaist + input.frontWaist);
  const r = input.kind === "full_circle" ? totalWaist / (2 * Math.PI) : totalWaist / Math.PI;
  const outer = r + input.length;
  const down = Math.PI / 2;
  const at = (radius: number, angle: number) => ({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
  const tag = (segments: PatternSegment[] | ReturnType<typeof arcSegments>, edge: EdgeKind, edgeId: string) =>
    segments.map((segment) => ({ ...segment, edge, edgeId }));

  const backAngle = input.backWaist / r;
  const frontAngle = input.frontWaist / r;
  const grain = (x: number) => ({ from: { x, y: r + cm(5) }, to: { x, y: outer - cm(5) } });

  const back: DressPiece = {
    id: "skirt_back",
    cutQty: input.centreBackEdge === "fold" ? 1 : 2,
    cutOnFold: input.centreBackEdge === "fold",
    start: at(r, down),
    outline: [
      ...tag(arcSegments({ x: 0, y: 0 }, r, down, down - backAngle), "seam", "skirt_back.waist"),
      { kind: "line", to: at(outer, down - backAngle), edge: input.sideEdge, edgeId: "skirt_back.side" },
      ...tag(arcSegments({ x: 0, y: 0 }, outer, down - backAngle, down), "hem", "skirt_back.hem"),
      { kind: "line", to: at(r, down), edge: input.centreBackEdge, edgeId: "skirt_back.cb" },
    ],
    darts: [],
    grainline: grain(cm(3)),
    hemAllowance: HEM_MM,
    cutLine: [],
  };

  const front: DressPiece = {
    id: "skirt_front",
    cutQty: 1,
    cutOnFold: true,
    start: at(r, down + frontAngle),
    outline: [
      ...tag(arcSegments({ x: 0, y: 0 }, r, down + frontAngle, down), "seam", "skirt_front.waist"),
      { kind: "line", to: at(outer, down), edge: "fold", edgeId: "skirt_front.cf" },
      ...tag(arcSegments({ x: 0, y: 0 }, outer, down, down + frontAngle), "hem", "skirt_front.hem"),
      { kind: "line", to: at(r, down + frontAngle), edge: input.sideEdge, edgeId: "skirt_front.side" },
    ],
    darts: [],
    grainline: grain(-cm(3)),
    hemAllowance: HEM_MM,
    cutLine: [],
  };

  return { back, front, outerRadius: outer };
}
