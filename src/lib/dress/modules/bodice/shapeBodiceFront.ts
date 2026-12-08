import { bodiceArmhole } from "@/lib/dress/blocks/shared/bodiceArmhole";
import { bodiceNecks } from "@/lib/dress/blocks/shared/bodiceNecks";
import { cm } from "@/lib/dress/geometry/cm";
import { sampleLevel } from "@/lib/dress/geometry/sampleLevel";
import { smoothstepLevel } from "@/lib/dress/geometry/smoothstepLevel";
import { shortenDart } from "@/lib/dress/modules/shared/shortenDart";
import { trueDartLegs } from "@/lib/dress/modules/shared/trueDartLegs";
import type { BodiceParts } from "@/types/dress";
import type { DressPiece, EdgeKind, PatternSegment } from "@/types/dressPattern";
import type { Point } from "@/types/pattern";

type ShapeFrontInput = {
  parts: BodiceParts;
  /** Front side point at the waist, already trued against the back side seam (D-7). */
  sideWaist: Point;
  frontDart: number;
  drop: number;
  sideEdge: EdgeKind;
};

const line = (to: Point, edge: EdgeKind, edgeId?: string): PatternSegment => ({ kind: "line", to, edge, edgeId });
const WAIST_STEPS = 8;

/**
 * Front bodice cut at the waist: CF waist dropped (ALD p.29, D-4) and blended to the side (D-5), front waist
 * dart under the bust point (D-3), bust dart shortened 2 cm (ALD p.32 rule 5, D-16).
 */
export function shapeBodiceFront(input: ShapeFrontInput): DressPiece {
  const { parts, sideWaist, frontDart } = input;
  const cfWaist = { x: parts.cfWaist.x, y: parts.cfWaist.y + input.drop };
  const level = smoothstepLevel(sideWaist, cfWaist);
  const necks = bodiceNecks({
    nape: parts.nape,
    backNeckPoint: parts.backNeckPoint,
    backShoulderTo: parts.backShoulderDart ? parts.backShoulderDart.legA : parts.backShoulderPoint,
    frontNeckDepth: parts.cfNeck,
    bustDart: parts.bustDart,
    frontShoulderPoint: parts.frontShoulderPoint,
  });
  const armhole = bodiceArmhole({
    backPoints: [parts.backShoulderPoint, parts.backSideScye],
    frontPoints: [parts.frontSideScye, ...parts.frontArmholeVia, parts.frontShoulderPoint],
    backShoulderFrom: parts.backNeckPoint,
    frontShoulderFrom: parts.bustDart.legB,
  });
  const bustDart = shortenDart(parts.bustDart, cm(2));

  const waist = (fromX: number, toX: number) =>
    sampleLevel(level, fromX, toX, WAIST_STEPS)
      .slice(1)
      .map((point) => line(point, "seam", "bodice_front.waist"));

  let waistSegments: PatternSegment[] = waist(cfWaist.x, sideWaist.x);
  const darts = [bustDart];
  if (frontDart > 0) {
    const apex = { x: parts.frontDartX, y: parts.bustDart.apex.y + cm(2) };
    const inner = { x: parts.frontDartX + frontDart / 2, y: level(parts.frontDartX + frontDart / 2) };
    const outer = { x: parts.frontDartX - frontDart / 2, y: level(parts.frontDartX - frontDart / 2) };
    const dart = trueDartLegs("front_waist", apex, inner, outer);
    darts.push(dart);
    waistSegments = [
      ...waist(cfWaist.x, inner.x).slice(0, -1),
      line(dart.legA, "seam", "bodice_front.waist"),
      line(dart.apex, "dart"),
      line(dart.legB, "dart"),
      ...waist(outer.x, sideWaist.x).slice(1),
    ];
  }

  const grainX = (parts.frontDartX + parts.cfWaist.x) / 2;
  return {
    id: "bodice_front",
    cutQty: 1,
    cutOnFold: true,
    start: parts.bustDart.legA,
    outline: [
      { ...necks.front, edge: "enclosed", edgeId: "bodice_front.neck" },
      line(cfWaist, "fold", "bodice_front.cf"),
      ...waistSegments,
      line(parts.frontSideScye, input.sideEdge, "bodice_front.side"),
      ...armhole.front.map((segment) => ({ ...segment, edge: "armhole" as const, edgeId: "bodice_front.armhole" })),
      line(bustDart.legB, "seam", "bodice_front.shoulder"),
      line(bustDart.apex, "dart"),
      line(bustDart.legA, "dart"),
    ],
    darts,
    grainline: { from: { x: grainX, y: parts.cfNeck.y + cm(6) }, to: { x: grainX, y: cfWaist.y - cm(3) } },
    hemAllowance: 0,
    cutLine: [],
  };
}
