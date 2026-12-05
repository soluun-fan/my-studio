import { Vector3 } from "three";
import { EXPLODE, NECKBAND_FINISHED_CM } from "@/lib/constants";
import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import type { DraftedPattern, GarmentSpec, PieceId } from "@/types/pattern";
import type { ArmRig } from "@/types/garment3d";
import { armholeShape } from "./armholeShape";
import { armSleeveFrame } from "./armSleeveFrame";
import { bodiceNeckline } from "./bodiceNeckline";
import { buildBodicePiece } from "./buildBodicePiece";
import { buildNeckbandPiece } from "./buildNeckbandPiece";
import { buildSleevePiece } from "./buildSleevePiece";
import { garmentProfile } from "./garmentProfile";
import { garmentSeamLines } from "./garmentSeamLines";
import { gridGeometry } from "./gridGeometry";
import { hemRingPoints } from "./hemRingPoints";
import { sleeveDims } from "./sleeveDims";
import { sleeveFrame } from "./sleeveFrame";
import { sleeveRing } from "./sleeveRing";

import type { GarmentPart } from "./useGarmentGeometry";

const HALF = Math.PI / 2;
const ringAround = (count: number) => Array.from({ length: count + 1 }, (_, i) => (i / count) * Math.PI * 2);

/**
 * The tee as separate 3D parts (front, back, two sleeves, collar), each meshed from its own 2D pattern piece,
 * so the sewn garment and the flat exploded pieces share the pattern's silhouette, seams and proportions.
 * With mannequin `arms`, each sleeve is built around its arm instead of hanging empty.
 */
export function buildGarmentGeometry(spec: GarmentSpec, pattern: DraftedPattern, arms: ArmRig[] = []) {
  const block = calcBodiceBlock(spec);
  const profile = garmentProfile(block, spec.measurements);
  const armhole = armholeShape(profile, pattern.armholeLength / 100);
  const pieceOf = (id: PieceId) => pattern.pieces.find((piece) => piece.id === id);
  const [frontPiece, backPiece, sleevePiece, bandPiece] = (["front", "back", "sleeve", "neckband"] as const).map(pieceOf);
  if (!frontPiece || !backPiece || !sleevePiece || !bandPiece) return { profile, parts: [] };

  const hemStitches = (from: number, to: number) => [hemRingPoints(profile, 0.014, from, to), hemRingPoints(profile, 0.02, from, to)];
  // Neckline loop from centre back, round the left (+x) side through centre front, back to centre back.
  const neck = (piece: typeof frontPiece, mirror: 1 | -1) => bodiceNeckline(piece, profile, armhole, mirror);
  const seamLoop = [...neck(backPiece, 1), ...neck(frontPiece, 1).reverse(), ...neck(frontPiece, -1), ...neck(backPiece, -1).reverse()];
  const bodiceBuilt = ([frontPiece, backPiece] as const).map((piece) => ({ piece, ...buildBodicePiece(piece, profile, armhole) }));
  const seamLines = garmentSeamLines(profile, armhole, bodiceBuilt[0].geometryGrids, seamLoop);
  const bodice = bodiceBuilt.map(({ piece, geometryGrids, lines }): GarmentPart => {
    const isBack = piece.id === "back";
    return {
      key: piece.id,
      pieceId: piece.id,
      geometry: gridGeometry(geometryGrids),
      offset: [0, 0, isBack ? -EXPLODE.back : EXPLODE.front],
      stitches: isBack ? hemStitches(HALF, HALF * 3) : hemStitches(-HALF, HALF),
      seams: isBack ? [] : seamLines.body,
      patternLines: lines,
      finish: "fabric",
    };
  });

  const dims = sleeveDims(pattern);
  const sleeves = ([1, -1] as const).flatMap((side): GarmentPart[] => {
    const hang = sleeveFrame(profile, dims, side);
    const arm = arms.find((rig) => rig.side === side);
    const frame = arm ? armSleeveFrame(profile, dims, arm) : hang;
    const built = buildSleevePiece(sleevePiece, profile, armhole, frame, dims, side, hang, arm);
    if (!built) return [];
    const hem = ringAround(64).map((phi) => sleeveRing(frame, frame.length - 0.018, dims.hemRadius * 1.006, phi));
    const offsetX = side * EXPLODE.sleeveLateral + hang.direction.x * EXPLODE.sleeveAlong;
    const offsetY = hang.direction.y * EXPLODE.sleeveAlong;
    return [{ key: `sleeve-${side}`, pieceId: "sleeve", geometry: gridGeometry([built.grid]), offset: [offsetX, offsetY, 0], stitches: [hem], seams: [seamLines.armholes[side === 1 ? 0 : 1]], patternLines: built.lines, finish: "fabric", clothGrid: built.grid }];
  });

  const bandLength = bandPiece.outline[0].to.x / 100;
  const flatCentre = new Vector3(0, profile.neckY + 0.01, profile.neck.b + 0.05);
  const band = buildNeckbandPiece(seamLoop, bandLength, NECKBAND_FINISHED_CM / 100, flatCentre);
  const collar: GarmentPart = { key: "neckband", pieceId: "neckband", geometry: gridGeometry([band.grid]), offset: [0, EXPLODE.collarLift, 0], stitches: [], seams: seamLines.neck, patternLines: band.lines, finish: "band" };

  const parts = [...bodice, ...sleeves, collar];
  parts.forEach(part => { part.geometry.userData.sewnStitches = [...part.stitches, ...part.seams].map(line => line.map(point => point.clone())); });
  return { profile, parts };
}
