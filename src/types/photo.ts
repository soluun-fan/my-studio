/** A body point found in a photo, in the photo's pixels, and how sure the pose model is that it can be seen (0–1). */
export type PhotoPoint = { x: number; y: number; visibility: number };

/** The body points a photo's lengths are measured against ("L" is the person's left: the photo's right in a front view). */
export type PhotoPoseName =
  | "shoulderL" | "shoulderR" | "elbowL" | "elbowR" | "wristL" | "wristR" | "hipL" | "hipR" | "kneeL" | "kneeR" | "ankleL" | "ankleR";
export type PhotoPose = Record<PhotoPoseName, PhotoPoint>;

/** Rungs of the ladder a hem is measured on: the same joints in the photo and on the wearer's own body, top to bottom. */
export type LadderRung = "shoulder" | "hipJoint" | "knee" | "ankle";
/** Heights of the rungs: pixels down the photo, or metres up the studio's figure. A rung the photo does not show is missing. */
export type Ladder = Partial<Record<LadderRung, number>>;

/** Where a hem lies on the body, without units: `share` of the way from `rung` to the next rung down. `isFloor`: below the ankles. */
export type HemPosition = { rung: LadderRung; share: number; isFloor?: true };

/** Why a photo's lengths could not be measured (the reading's named lengths are used instead). */
export type QualityReason = "not_worn" | "not_front" | "unseen_body" | "leaning" | "turned" | "hem_cut_off" | "hem_unseen";

/** What the photo says about lengths, before the wearer's body turns it into centimetres. */
export type PhotoMeasures = { hem: HemPosition | null; quality: QualityReason | null };
