import { cm } from "@/lib/dress/geometry/cm";
import type { BlockPiece, BodiceParts } from "@/types/dress";
import { bodiceArmhole } from "./bodiceArmhole";
import { bodiceNecks } from "./bodiceNecks";

/**
 * The unshaped hip-length block pieces (ALD p.16/p.18 outlines): back 1 → neck → shoulder (dart) → armhole →
 * side seam → hip line → CB; front neck point → neck → CF → hip line → side seam → armhole → shoulder → bust dart.
 */
export function blockPiecesFromParts(parts: BodiceParts): BlockPiece[] {
  const dart = parts.backShoulderDart;
  const necks = bodiceNecks({
    nape: parts.nape,
    backNeckPoint: parts.backNeckPoint,
    backShoulderTo: dart ? dart.legA : parts.backShoulderPoint,
    frontNeckDepth: parts.cfNeck,
    bustDart: parts.bustDart,
    frontShoulderPoint: parts.frontShoulderPoint,
  });
  const armhole = bodiceArmhole({
    backPoints: [parts.backShoulderPoint, ...parts.backArmholeVia, parts.backSideScye],
    frontPoints: [parts.frontSideScye, ...parts.frontArmholeVia, parts.frontShoulderPoint],
    backShoulderFrom: dart ? dart.legB : parts.backNeckPoint,
    frontShoulderFrom: parts.bustDart.legB,
  });
  const backSideHip = { x: parts.backSideScye.x, y: parts.cbHip.y };
  const frontSideHip = { x: parts.frontSideScye.x, y: parts.cfHip.y };

  const back: BlockPiece = {
    id: "back",
    start: parts.nape,
    outline: [
      necks.back,
      ...(dart
        ? [
            { kind: "line" as const, to: dart.legA },
            { kind: "line" as const, to: dart.apex },
            { kind: "line" as const, to: dart.legB },
          ]
        : []),
      { kind: "line", to: parts.backShoulderPoint },
      ...armhole.back,
      { kind: "line", to: backSideHip },
      { kind: "line", to: parts.cbHip, isHem: true },
      { kind: "line", to: parts.nape, onFold: true },
    ],
    darts: dart ? [dart] : [],
    grainline: {
      from: { x: parts.backDartX, y: parts.backSideScye.y + cm(2) },
      to: { x: parts.backDartX, y: parts.cbHip.y - cm(2) },
    },
  };

  const front: BlockPiece = {
    id: "front",
    start: parts.bustDart.legA,
    outline: [
      necks.front,
      { kind: "line", to: parts.cfHip, onFold: true },
      { kind: "line", to: frontSideHip, isHem: true },
      { kind: "line", to: parts.frontSideScye },
      ...armhole.front,
      { kind: "line", to: parts.bustDart.legB },
      { kind: "line", to: parts.bustDart.apex },
      { kind: "line", to: parts.bustDart.legA },
    ],
    darts: [parts.bustDart],
    grainline: {
      from: { x: parts.frontDartX, y: parts.bustDart.apex.y + cm(4) },
      to: { x: parts.frontDartX, y: parts.cfHip.y - cm(2) },
    },
  };

  return [back, front];
}
