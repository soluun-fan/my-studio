import { VIEWER } from "@/lib/constants";
import type { TorsoProfile } from "@/types/garment3d";
import type { BodiceBlock, Measurements } from "@/types/pattern";
import { ellipseFromGirth } from "./ellipseFromGirth";
import { shoulderRound } from "./shoulderRound";

/** Knit stretches over the body: the 3D garment is never drawn tighter than body + this (cm). */
const MIN_CLEARANCE_CM = 2;

/**
 * Garment torso from the drafted block: quarter widths x4 are the girths at hem, waist and chest,
 * the same numbers as the 2D front/back. Heights (armhole depth, shoulder drop, waist, length) match too.
 */
export function garmentProfile(block: BodiceBlock, body: Measurements): TorsoProfile {
  const neckY = VIEWER.neckY;
  const girth = (quarter: number, bodyGirth: number) => Math.max(quarter * 4, bodyGirth + MIN_CLEARANCE_CM);
  const chest = ellipseFromGirth(girth(block.chestHalf, body.chest));
  const shoulderRun = Math.sqrt(block.shoulderLength ** 2 - block.shoulderDrop ** 2);

  return {
    hemY: neckY - block.length / 100,
    waistY: neckY - block.waistLevel / 100,
    armpitY: neckY - block.armholeDepth / 100,
    shoulderY: neckY - block.shoulderDrop / 100,
    neckY,
    hem: ellipseFromGirth(girth(block.hemHalf, body.hip)),
    waist: ellipseFromGirth(girth(block.waistHalf, body.waist)),
    chest,
    shoulder: { a: (block.neckWidth + shoulderRun) / 100, b: chest.b * 0.8 },
    neck: { a: block.neckWidth / 100, b: (block.neckWidth / 100) * 0.95 },
    shoulderRound: shoulderRound(neckY - block.shoulderDrop / 100, neckY - block.armholeDepth / 100),
  };
}
