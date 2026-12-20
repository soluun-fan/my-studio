import { GARMENT_MASK } from "./garmentMaskValues";
import type { GarmentMask, PhotoPoint, PhotoPose } from "@/types/photo";

/** Points sampled along each arm bone (shoulder→elbow, elbow→wrist). */
const STEPS_PER_BONE = 40;
/** Radius (share of the shoulder width) of the patch counted round each point on the arm. */
const PATCH_SHARE = 0.06;
/** The sleeve has ended where the patch is more bare skin than clothes for this share of a bone running. */
const RUN_SHARE = 0.15;
/** How sure the pose model must be that the elbow and wrist are seen before an arm is followed. */
const SEEN = 0.5;

const pointOn = (joints: PhotoPoint[], along: number) => {
  const bone = Math.min(1, Math.floor(along)), t = along - bone, [from, to] = [joints[bone], joints[bone + 1]];
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
};

/** Clothes minus bare-skin pixels within `radius` of a point (positive: the sleeve), or null when the patch shows neither. */
function clothesLead({ width, height, pixels }: GarmentMask, { x, y }: { x: number; y: number }, radius: number): number | null {
  let clothes = 0, skin = 0;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const px = Math.round(x + dx), py = Math.round(y + dy);
      if (px < 0 || py < 0 || px >= width || py >= height || dx * dx + dy * dy > radius * radius) continue;
      const value = pixels[py * width + px];
      if (value === GARMENT_MASK.garment) clothes++;
      else if (value === GARMENT_MASK.skin) skin++;
    }
  }
  return clothes + skin ? clothes - skin : null;
}

/** One arm's sleeve end (0 shoulder, 1 elbow, 2 wrist): the first point from which the arm runs bare; 2 when it never does. */
function armSleeveEnd(mask: GarmentMask, joints: PhotoPoint[], radius: number): number | null {
  if (joints.some((joint) => joint.visibility < SEEN)) return null;
  const run = Math.max(2, Math.round(STEPS_PER_BONE * RUN_SHARE));
  let bare = 0, seen = 0;
  for (let step = 0; step <= 2 * STEPS_PER_BONE; step++) {
    const lead = clothesLead(mask, pointOn(joints, step / STEPS_PER_BONE), radius);
    if (lead === null) { bare = 0; continue; }
    seen++;
    if (lead >= 0) bare = 0;
    else if (++bare >= run) return Math.max(0, (step - run + 1) / STEPS_PER_BONE);
  }
  return seen ? 2 : null;
}

/**
 * Where the sleeves end on the arms (0 shoulder, 1 elbow, 2 wrist) from the clothes mask, the mean of the arms that can be
 * followed; null when neither can. For prints, whose colour cannot be told from the arm's. `pose` is in the mask's pixels.
 */
export function maskSleeveEnd(mask: GarmentMask, pose: PhotoPose): number | null {
  const shoulderWidth = Math.hypot(pose.shoulderL.x - pose.shoulderR.x, pose.shoulderL.y - pose.shoulderR.y);
  const radius = Math.max(1, Math.round(shoulderWidth * PATCH_SHARE));
  const arms = [
    armSleeveEnd(mask, [pose.shoulderL, pose.elbowL, pose.wristL], radius),
    armSleeveEnd(mask, [pose.shoulderR, pose.elbowR, pose.wristR], radius),
  ].filter((end): end is number => end !== null);
  return arms.length ? arms.reduce((sum, end) => sum + end, 0) / arms.length : null;
}
