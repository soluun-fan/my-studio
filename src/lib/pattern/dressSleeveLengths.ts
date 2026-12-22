import { TEE_PHOTO_LENGTHS_CM } from "./teePhotoLengths";

/**
 * A sleeved dress's sleeve length (cm, from the shoulder point; D-57): the tee's named photo lengths, short to the upper arm and
 * long to the wrist, three-quarter below the elbow (D-80; ALD's three-quarter sleeve ends midway between elbow and wrist, sleeve.md §2).
 * The dress has no sleeve slider; the choice sets the length.
 */
export const DRESS_SLEEVE_LENGTHS_CM = {
  short: TEE_PHOTO_LENGTHS_CM.sleeve.short, threeQuarter: TEE_PHOTO_LENGTHS_CM.sleeve.three_quarter, long: TEE_PHOTO_LENGTHS_CM.sleeve.long,
} as const;
