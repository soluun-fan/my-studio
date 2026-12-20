import type { GarmentKind } from "@/types/pattern";
import type { HemPosition } from "@/types/photo";

/** Sleeves past this point on the arm (0 shoulder, 1 elbow) are sleeves; below it the mask only meets the shoulder's edge. */
const SLEEVED = 0.7;
/** Hems on the thigh (0 hip joint, 1 knee): a sleeved garment ending above `TOP_MAX` is a top; a bare-armed one below `DRESS_MIN` a dress. */
const TOP_MAX = 0.64;
const DRESS_MIN = 0.85;

/** Where a hem lies from the hip joint (0) to the knee (1), past it below the knee; negative above the hips. */
const onThigh = ({ rung, share }: HemPosition) => ({ shoulder: share - 1, hipJoint: share, knee: 1 + share, ankle: 2 + share })[rung];

/**
 * The garment kind the photo's own pixels back, when the reader's kind clearly disagrees with them (Terminal 1, 2026-12-21: a long
 * oversized gingham tee was read as a dress and lost its sleeves). Measured on the 40 tee and dress eval renders (Natural look):
 * tees end at most 0.62 down the thigh with sleeves reaching 0.85+; the sleeveless dresses end at 0.66+ with the mask's
 * "sleeve" 0.1–0.5. So a "dress" with sleeves ending above 0.64 of the thigh is a tee, a bare-armed "tee" past 0.85 a dress.
 * Any other reading stands, as does every kind when the hem or the sleeves could not be measured.
 */
export function kindFromPhoto(read: GarmentKind, hem: HemPosition | null, sleeveAt: number | null): GarmentKind {
  if (!hem || sleeveAt === null) return read;
  const thigh = onThigh(hem);
  if (read === "dress" && sleeveAt >= SLEEVED && thigh < TOP_MAX) return "tee";
  if (read === "tee" && sleeveAt < SLEEVED && thigh >= DRESS_MIN) return "dress";
  return read;
}
