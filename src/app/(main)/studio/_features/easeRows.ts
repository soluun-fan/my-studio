import { calcBodiceBlock } from "@/lib/pattern/calcBodiceBlock";
import { calcPantsBlock } from "@/lib/pattern/calcPantsBlock";
import { calcSkirtBlock } from "@/lib/pattern/calcSkirtBlock";
import { garmentKind } from "@/lib/pattern/garmentKind";
import type { AvatarMeasures } from "@/types/garment3d";
import type { DraftedPattern, GarmentSpec } from "@/types/pattern";

/** Where garment and body are compared. "hem" is the garment's hem against the body's hip. */
export type EaseLevel = "bust" | "waist" | "hip" | "hem" | "upperArm" | "neck";
/** One line of the ease table (cm): the body there, the garment there, and the garment's room over the body. */
export type EaseLine = { level: EaseLevel; body: number; garment: number; ease: number; share: number };

const row = (level: EaseLevel, body: number, garment: number): EaseLine => ({ level, body, garment, ease: garment - body, share: body > 0 ? (garment - body) / body : 0 });

/** The garment's girths (cm) from its draft, at the levels it has: whole round, both halves of a fold or pair counted. */
function garmentGirths(spec: GarmentSpec, pattern: DraftedPattern): Partial<Record<EaseLevel, number>> {
  const kind = garmentKind(spec);
  if (kind === "skirt") {
    const { topQuarter, hipQuarter, hemQuarter } = calcSkirtBlock(spec);
    return { waist: topQuarter * 4, hip: hipQuarter * 4, hem: hemQuarter * 4 };
  }
  if (kind === "pants") {
    const { frontWidth, backWidth } = calcPantsBlock(spec);
    return { hip: (frontWidth + backWidth) * 2 };
  }
  const { chestHalf, waistHalf, hemHalf } = calcBodiceBlock(spec);
  const bicep = pattern.pieces.flatMap((piece) => piece.dimensions ?? []).find((dimension) => dimension.kind === "bicep")?.value;
  return {
    bust: chestHalf * 4, waist: waistHalf * 4,
    // A dress widens its skirt past the tee's hem, so only a tee's hem is read from the bodice block.
    ...(kind === "tee" ? { hem: hemHalf * 4 } : {}),
    ...(bicep ? { upperArm: bicep } : {}),
    ...(pattern.necklineLength > 0 ? { neck: pattern.necklineLength } : {}),
  };
}

/**
 * The ease table (plan H3): garment minus body at bust, waist, hip, hem, upper arm and neck, wherever the garment has that
 * level. Garment girths come from the draft (before points moved by hand); the body's from the avatar as built.
 */
export function easeRows(spec: GarmentSpec, pattern: DraftedPattern, body: AvatarMeasures): EaseLine[] {
  const garment = garmentGirths(spec, pattern);
  const bodyAt: Record<EaseLevel, number> = { bust: body.bust, waist: body.waist, hip: body.hip, hem: body.hip, upperArm: body.upperArm, neck: body.neck };
  return (["bust", "waist", "hip", "hem", "upperArm", "neck"] as const)
    .filter((level) => garment[level] !== undefined)
    .map((level) => row(level, bodyAt[level], garment[level]!));
}
