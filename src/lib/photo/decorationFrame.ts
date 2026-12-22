import type { DecorationFrame } from "@/types/photoDecoration";
import type { FoundPose } from "./detectPose";

const JOINTS = ["shoulderL", "shoulderR", "elbowL", "elbowR", "wristL", "wristR", "hipL", "hipR"] as const;

/**
 * The wearer's body in a photo as a decoration is found on it (D-82): the joints in shares of the photo, its width over its height,
 * the garment's top (`topY`, pixels; null: a top or one-piece, which starts at the shoulders) and its hem (pixels; null: unseen).
 */
export function decorationFrame({ pose, width, height }: FoundPose, topY: number | null, hemY: number | null): DecorationFrame {
  const joints = Object.fromEntries(JOINTS.map((name) => [name, { x: pose[name].x / width, y: pose[name].y / height }])) as DecorationFrame["joints"];
  return { aspect: width / height, joints, top: topY === null ? null : topY / height, hem: hemY === null ? null : hemY / height };
}
