import type { ClothesMask, PhotoPoint, PhotoPose } from "@/types/photo";

/** Points sampled along each arm bone (shoulder→elbow, elbow→wrist). */
const STEPS_PER_BONE = 40;
/** The sleeve has ended where the arm is bare for this share of a bone running. */
const RUN_SHARE = 0.15;
/** How sure the pose model must be that the elbow and wrist are seen before an arm is followed. */
const SEEN = 0.5;
/** Where the arm is first looked at (share of the upper arm): the shoulder point itself sits on the garment's edge. */
const START = 0.1;

const pointOn = (joints: PhotoPoint[], along: number) => {
  const bone = Math.min(1, Math.floor(along)), t = along - bone, [from, to] = [joints[bone], joints[bone + 1]];
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
};

/** Whether most of the 3 × 3 pixels round a point are clothes; outside the picture is not. */
function isClothesAt({ isClothes, width, height }: ClothesMask, { x, y }: { x: number; y: number }): boolean {
  let clothes = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const px = Math.round(x + dx), py = Math.round(y + dy);
      if (px >= 0 && py >= 0 && px < width && py < height) clothes += isClothes[py * width + px];
    }
  }
  return clothes >= 5;
}

/** Where one arm's sleeve ends (0 shoulder, 1 elbow, 2 wrist): the first bare run along the arm; 0 sleeveless, 2 to the wrist. */
function armEnd(mask: ClothesMask, joints: PhotoPoint[]): number | null {
  if (joints.some((joint) => joint.visibility < SEEN)) return null;
  const run = Math.max(2, Math.round(STEPS_PER_BONE * RUN_SHARE));
  let bare = 0;
  for (let step = Math.round(STEPS_PER_BONE * START); step <= STEPS_PER_BONE * 2; step++) {
    if (isClothesAt(mask, pointOn(joints, step / STEPS_PER_BONE))) bare = 0;
    else if (++bare >= run) return Math.max(0, (step - run + 1) / STEPS_PER_BONE);
  }
  return 2;
}

/**
 * Where the sleeves end on the arms (0 shoulder, 1 elbow, 2 wrist) from the clothes mask, the mean of the arms that can be
 * followed; null when neither can. `pose` is in the mask's pixels.
 */
export function maskSleeveEnd(mask: ClothesMask, pose: PhotoPose): number | null {
  const arms = [
    armEnd(mask, [pose.shoulderL, pose.elbowL, pose.wristL]),
    armEnd(mask, [pose.shoulderR, pose.elbowR, pose.wristR]),
  ].filter((end): end is number => end !== null);
  return arms.length ? arms.reduce((sum, end) => sum + end, 0) / arms.length : null;
}
