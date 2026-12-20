import { TEE_PHOTO_LENGTHS_CM } from "./teePhotoLengths";

/**
 * A sleeved dress's sleeve length (cm, from the shoulder point; D-57): the tee's named photo lengths, short to the upper arm and
 * long to the wrist. The dress has no sleeve slider; the choice sets the length.
 */
export const DRESS_SLEEVE_LENGTHS_CM = { short: TEE_PHOTO_LENGTHS_CM.sleeve.short, long: TEE_PHOTO_LENGTHS_CM.sleeve.long } as const;
