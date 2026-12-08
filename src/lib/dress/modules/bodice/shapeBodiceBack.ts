import { bodiceArmhole } from "@/lib/dress/blocks/shared/bodiceArmhole";
import { bodiceNecks } from "@/lib/dress/blocks/shared/bodiceNecks";
import { cm } from "@/lib/dress/geometry/cm";
import type { BodiceParts } from "@/types/dress";
import type { DressPiece, EdgeKind, PatternSegment } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";

type ShapeBackInput = {
  parts: BodiceParts;
  /** Side seam x at the waist on the unshaped block. */
  sideWaistX: number;
  backSide: number;
  backDart: number;
  centreBackEdge: EdgeKind;
  sideEdge: EdgeKind;
};

const line = (to: Point, edge: EdgeKind, edgeId?: string): PatternSegment => ({ kind: "line", to, edge, edgeId });

/**
 * Back bodice cut at the waist with classic / reduced shaping (ALD p.29, p.30 step 1).
 * Back waist dart on the dart line, apex 2 cm below the scye line: DECISION(D-2) TODO(pattern-maker).
 */
export function shapeBodiceBack(input: ShapeBackInput): DressPiece {
  const { parts, sideWaistX, backSide, backDart } = input;
  const shoulderDart = parts.backShoulderDart;
  const waistY = parts.cbWaist.y;
  const sideWaist = { x: sideWaistX - backSide, y: waistY };
  const necks = bodiceNecks({
    nape: parts.nape,
    backNeckPoint: parts.backNeckPoint,
    backShoulderTo: shoulderDart ? shoulderDart.legA : parts.backShoulderPoint,
    frontNeckDepth: parts.cfNeck,
    bustDart: parts.bustDart,
    frontShoulderPoint: parts.frontShoulderPoint,
  });
  const armhole = bodiceArmhole({
    backPoints: [parts.backShoulderPoint, ...parts.backArmholeVia, parts.backSideScye],
    frontPoints: [parts.frontSideScye, parts.frontShoulderPoint],
    backShoulderFrom: shoulderDart ? shoulderDart.legB : parts.backNeckPoint,
    frontShoulderFrom: parts.bustDart.legB,
  });

  const waistDart =
    backDart > 0
      ? {
          id: "back_waist" as const,
          apex: { x: parts.backDartX, y: parts.backSideScye.y + cm(2) },
          legA: { x: parts.backDartX + backDart / 2, y: waistY },
          legB: { x: parts.backDartX - backDart / 2, y: waistY },
        }
      : null;

  const outline: PatternSegment[] = [
    { ...necks.back, edge: "enclosed", edgeId: "bodice_back.neck" },
    ...(shoulderDart
      ? [
          line(shoulderDart.legA, "seam", "bodice_back.shoulder"),
          line(shoulderDart.apex, "dart"),
          line(shoulderDart.legB, "dart"),
        ]
      : []),
    line(parts.backShoulderPoint, "seam", "bodice_back.shoulder"),
    ...armhole.back.map((segment) => ({ ...segment, edge: "armhole" as const, edgeId: "bodice_back.armhole" })),
    line(sideWaist, input.sideEdge, "bodice_back.side"),
    ...(waistDart
      ? [
          line(waistDart.legA, "seam", "bodice_back.waist"),
          line(waistDart.apex, "dart"),
          line(waistDart.legB, "dart"),
        ]
      : []),
    line(parts.cbWaist, "seam", "bodice_back.waist"),
    line(parts.nape, input.centreBackEdge, "bodice_back.cb"),
  ];

  const grainX = (parts.nape.x + parts.backDartX) / 2;
  return {
    id: "bodice_back",
    cutQty: input.centreBackEdge === "fold" ? 1 : 2,
    cutOnFold: input.centreBackEdge === "fold",
    start: parts.nape,
    outline,
    darts: [shoulderDart, waistDart].filter((dart) => dart !== null),
    grainline: { from: { x: grainX, y: parts.backSideScye.y }, to: { x: grainX, y: waistY - cm(3) } },
    hemAllowance: 0,
    cutLine: [],
  };
}
