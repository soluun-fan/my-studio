import type { PhotoGuides } from "@/types/photo";
import type { FoundPose } from "./detectPose";
import { photoLadder } from "./photoLadder";

/**
 * The lines the photo review draws for the user to drag, in shares of the photo: the ladder of the person's joints, the arm
 * seen better (the one whose elbow and wrist the pose model is surer of), the hem's height and the sleeve's end. Null when the
 * joints do not make a ladder (the pose is wrong), as then a dragged hem could not be turned into a length.
 */
export function photoGuides({ pose, width, height }: FoundPose, hemY: number | null, sleeveAt: number | null): PhotoGuides | null {
  const ladder = photoLadder(pose, height);
  if (!ladder) return null;
  const shares = Object.fromEntries(Object.entries(ladder).map(([rung, y]) => [rung, y / height]));
  const seen = (side: "L" | "R") => Math.min(pose[`elbow${side}`].visibility, pose[`wrist${side}`].visibility);
  const side = seen("L") >= seen("R") ? "L" : "R";
  const arm = [pose[`shoulder${side}`], pose[`elbow${side}`], pose[`wrist${side}`]].map(({ x, y }) => ({ x: x / width, y: y / height }));
  return { ladder: shares, arm, hemY: hemY === null ? null : hemY / height, sleeveAt };
}
