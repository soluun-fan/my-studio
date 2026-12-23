import { garmentKind } from "@/lib/pattern/garmentKind";
import { KIND_MEASUREMENT_FIELDS } from "@/lib/pattern/kindMeasurementFields";
import type { ClothPieceId } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import type { ClayFrame, ClayGrip, ClayPress } from "@/types/shaping";
import { clayCorners } from "./clayCorners";

/** The body's pieces, each with the pair whose side seams are sewn together (none for a piece without one). */
const TRUNK: Partial<Record<string, ClothPieceId[]>> = {
  front: ["front", "back"], back: ["front", "back"], skirtFront: ["skirtFront", "skirtBack"], skirtBack: ["skirtFront", "skirtBack"],
  pantsFront: [], pantsBack: [], waistband: [], placket: [], facing: [], hemBand: [], topBand: [], sash: [],
  deelBody: [], deelInnerEnger: [], deelBack: [], deelOuterFront: [], deelInnerFront: [], vestOuterFront: [], vestInnerFront: [],
};
const SLEEVES = new Set(["sleeve", "cuff", "deelSleeve"]);
/** The lowest share of the garment's height where a drag out widens the hem rather than a girth. */
const HEM_ZONE = 0.15;
/**
 * How many cm of a control one cm of drag on the cloth makes: one for one, so the label counts as the finger goes and a half-cm
 * step is a few pixels (2026-12-22: at four cm of girth per cm pulled, 40 px of drag was +24 cm). A hem's width, whose range is
 * six times a girth's, takes two.
 */
const PER_CM = { down: 1, girth: 1, hem: 2, sleeve: 1 } as const;
const GIRTHS = [["chest", "bustY"], ["waist", "waistY"], ["hip", "hipY"]] as const;

/**
 * What pressing the 3D garment at a place and dragging it takes hold of (D-69): one pattern control, in this order: a drag down
 * makes the garment or the sleeve longer; out to the side, a sleeve wider at its end, the hem wider near the hem, else the girth
 * whose height on the body is nearest (chest, waist or hip, those the garment has). Null where nothing is shaped by a drag: a
 * generated part (it has its own grips), the neckline, a drawn piece, a trouser leg's width.
 */
export function clayControlAt(spec: GarmentSpec, press: ClayPress, frame: ClayFrame): ClayGrip | null {
  if (spec.isDrawnOnly || spec.addedParts?.some(({ id }) => id === press.piece)) return null;
  const fields = KIND_MEASUREMENT_FIELDS[garmentKind(spec)].map(({ key }) => key), { way } = press;
  if (SLEEVES.has(press.piece)) {
    if (way === "down") return fields.includes("sleeve") ? { control: { kind: "sleeve" }, perCm: PER_CM.down, way } : null;
    return press.piece === "sleeve" && clayCorners(spec, { kind: "sleeveWidth" }).length === 2 ? { control: { kind: "sleeveWidth" }, perCm: PER_CM.sleeve, way } : null;
  }
  const pair = TRUNK[press.piece];
  if (!pair) return null;
  if (way === "down") return { control: { kind: "length" }, perCm: PER_CM.down, way };
  const height = frame.top - frame.bottom, isNearHem = height > 0 && (press.y - frame.bottom) / height < HEM_ZONE;
  if (isNearHem && pair.length > 0 && clayCorners(spec, { kind: "hemWidth", pieces: pair }).length === pair.length) {
    return { control: { kind: "hemWidth", pieces: pair }, perCm: PER_CM.hem, way };
  }
  if (garmentKind(spec) === "pants" && press.y < frame.landmarks.crotchY) return null;
  const girths = GIRTHS.filter(([key]) => fields.includes(key));
  if (girths.length === 0) return null;
  const [key] = girths.reduce((best, one) => (Math.abs(frame.landmarks[one[1]] - press.y) < Math.abs(frame.landmarks[best[1]] - press.y) ? one : best));
  return { control: { kind: "girth", key }, perCm: PER_CM.girth, way };
}
