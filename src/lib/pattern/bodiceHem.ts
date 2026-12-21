import type { BodiceBlock, OutlineSegment, Point } from "@/types/pattern";
import type { HemShape } from "@/types/teeHem";

/** How far a shirttail's sides rise above the centre of the hem (cm). TODO(pattern-maker): our choice (D-54). */
const SHIRTTAIL_RISE_CM = 6;
/** A high-low hem: the front this much shorter at the centre, the back this much longer, the sides level (cm). D-54. */
const HIGH_LOW_CM = { front: -5, back: 6 };
/** Side slits: how far up the side seam stays open from the hem (cm). TODO(pattern-maker): our choice (D-54). */
const SLIT_CM = 8;
/** Room kept between the waist notch and anything the hem style moves up the side seam (cm). */
const WAIST_ROOM_CM = 3;

/** What a tee's hem style draws after the waist: the rest of the side seam (with its slit), the hem, and its depth at the centre. */
export type BodiceHem = { side: OutlineSegment[]; hem: OutlineSegment; centreY: number };

/**
 * The side seam below the waist and the hem of a half tee bodice in a hem style (photo plan E1), from the side seam's waist
 * point to centre front or back (`drop`: the front's bust room, added at its centre). A shirttail rises at the sides and rounds
 * down to the centre on front and back alike, so the side seams still match; high-low keeps the sides level and moves only the
 * centres. A slit leaves the side seam's lowest part unsewn (`slit`), turned back like the hem.
 */
export function bodiceHem(block: BodiceBlock, isFront: boolean, drop: number, shape: HemShape, hasSlits: boolean): BodiceHem {
  const { length, hemHalf, waistHalf, waistLevel } = block;
  const room = Math.max(0, length - waistLevel - WAIST_ROOM_CM);
  const sideY = shape === "shirttail" ? length - Math.min(SHIRTTAIL_RISE_CM, room) : length;
  const centreY = length + drop + (shape === "highLow" ? HIGH_LOW_CM[isFront ? "front" : "back"] : 0);
  const sideHem: Point = { x: hemHalf, y: sideY }, centre: Point = { x: 0, y: centreY };

  const slit = hasSlits ? Math.min(SLIT_CM, Math.max(0, sideY - waistLevel - WAIST_ROOM_CM)) : 0;
  const share = (sideY - slit - waistLevel) / Math.max(sideY - waistLevel, 1e-6);
  const slitTop: Point = { x: waistHalf + (hemHalf - waistHalf) * share, y: sideY - slit };
  const side: OutlineSegment[] = slit > 0
    ? [{ kind: "line", to: slitTop, edge: "side" }, { kind: "line", to: sideHem, edge: "slit", isHem: true }]
    : [{ kind: "line", to: sideHem, edge: "side" }];

  const hemTag = { edge: "hem", isHem: true } as const;
  const hem: OutlineSegment = shape === "shirttail"
    // Leaves the side seam going down, rounds out and meets the fold square.
    ? { kind: "cubic", c1: { x: hemHalf, y: sideY + 0.55 * (centreY - sideY) }, c2: { x: hemHalf * 0.45, y: centreY }, to: centre, ...hemTag }
    // Square to the side seam and to the fold, the centre moved up or down (as the front's bust room is drawn).
    : { kind: "cubic", c1: { x: hemHalf * 0.62, y: sideY }, c2: { x: hemHalf * 0.3, y: centreY }, to: centre, ...hemTag };
  return { side, hem, centreY };
}
