import type { Chroma, Pixels, PhotoPoint, PhotoPose, Swatch } from "@/types/photo";
import { chromaAt } from "./chromaAt";

/** Points sampled along each arm bone (shoulder→elbow, elbow→wrist). */
const STEPS_PER_BONE = 40;
/** Radius (share of the shoulder width) of the patch averaged round each point on the arm. */
const PATCH_SHARE = 0.06;
/** The sleeve has ended where the arm is nearer the forearm's colour than the garment's for this share of a bone running. */
const RUN_SHARE = 0.15;
/** Where the bare forearm's colour is sampled: this stretch of the way from the elbow (0) to the wrist (1). */
const FOREARM = [0.75, 0.95] as const;
/** How sure the pose model must be that the elbow and wrist are seen before an arm is followed. */
const SEEN = 0.5;

const pointOn = (joints: PhotoPoint[], along: number) => {
  const bone = Math.min(1, Math.floor(along)), t = along - bone, [from, to] = [joints[bone], joints[bone + 1]];
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
};

/** Mean chromaticity of the pixels within `radius` of a point; null when the patch is outside the picture. */
function patchChroma({ data, width, height }: Pixels, { x, y }: { x: number; y: number }, radius: number): Chroma | null {
  let red = 0, green = 0, sum = 0, count = 0;
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const px = Math.round(x + dx), py = Math.round(y + dy);
      if (px < 0 || py < 0 || px >= width || py >= height || dx * dx + dy * dy > radius * radius) continue;
      const pixel = chromaAt(data, (py * width + px) * 4);
      red += pixel.red; green += pixel.green; sum += pixel.sum; count++;
    }
  }
  return count ? { red: red / count, green: green / count, sum: sum / count } : null;
}

const hueGap = (a: Chroma, b: Chroma) => Math.hypot(a.red - b.red, a.green - b.green);

/**
 * Where one arm's sleeve ends, following the arm from the shoulder through the elbow to the wrist: 0 at the shoulder, 1 at the
 * elbow, 2 at the wrist. Each point is the garment or the bare arm by which colour it is nearer: the garment's (`swatch`) or
 * the forearm's just above the wrist. A forearm of the garment's own colour is a long sleeve: 2.
 */
function armSleeveEnd(pixels: Pixels, joints: PhotoPoint[], radius: number, swatch: Swatch): number | null {
  if (joints.some((joint) => joint.visibility < SEEN)) return null;
  const forearm = [FOREARM[0], (FOREARM[0] + FOREARM[1]) / 2, FOREARM[1]]
    .map((share) => patchChroma(pixels, pointOn(joints, 1 + share), radius))
    .filter((patch): patch is Chroma => patch !== null);
  if (!forearm.length) return null;
  const skin: Chroma = { red: 0, green: 0, sum: 0 };
  for (const patch of forearm) for (const key of ["red", "green", "sum"] as const) skin[key] += patch[key] / forearm.length;
  if (hueGap(skin, swatch.reference) < swatch.tolerance) return 2;
  const run = Math.max(2, Math.round(STEPS_PER_BONE * RUN_SHARE));
  let bare = 0;
  for (let step = 0; step <= 2 * STEPS_PER_BONE; step++) {
    const patch = patchChroma(pixels, pointOn(joints, step / STEPS_PER_BONE), radius);
    if (!patch || hueGap(patch, swatch.reference) <= hueGap(patch, skin)) bare = 0;
    else if (++bare >= run) return Math.max(0, (step - run + 1) / STEPS_PER_BONE);
  }
  return 2;
}

/**
 * Where the sleeves end on the arms (0 shoulder, 1 elbow, 2 wrist), the mean of the arms that can be followed; null when
 * neither can. `pose` is in the picture's pixels; `swatch` is the garment's colour.
 */
export function scanSleeveEnd(pixels: Pixels, pose: PhotoPose, swatch: Swatch): number | null {
  const shoulderWidth = Math.hypot(pose.shoulderL.x - pose.shoulderR.x, pose.shoulderL.y - pose.shoulderR.y);
  const radius = Math.max(1, Math.round(shoulderWidth * PATCH_SHARE));
  const arms = [
    armSleeveEnd(pixels, [pose.shoulderL, pose.elbowL, pose.wristL], radius, swatch),
    armSleeveEnd(pixels, [pose.shoulderR, pose.elbowR, pose.wristR], radius, swatch),
  ].filter((end): end is number => end !== null);
  return arms.length ? arms.reduce((sum, end) => sum + end, 0) / arms.length : null;
}
