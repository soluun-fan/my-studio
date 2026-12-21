import { Vector3 } from "three";
import { VIEWER } from "@/lib/constants";
import type { CameraView, ViewerFrame } from "@/types/garment3d";
import { cameraPosition } from "./cameraPosition";

/** A garment up to this tall (m) is looked at from the usual distance; the camera steps back for a longer one. */
const USUAL_HEIGHT = 0.9;
/** The most of the picture's height and width that what is framed may fill: the rest is for the buttons round the edge. */
const FILL = { height: 0.78, width: 0.94 };

/**
 * Where the camera goes for a view, and its lens (field of view, degrees): like a photographer it keeps its distance, so the
 * garment is not distorted, and zooms in until the garment fills a picture `aspect` times as wide as it is high; what even
 * the widest lens cannot take in, the camera steps back for.
 */
export function viewerCameraPose(view: CameraView, frame: ViewerFrame, aspect = 1) {
  const { topY, bottomY, headroom, width } = frame;
  const seenTop = topY + headroom;
  const target = new Vector3(0, (seenTop + bottomY) / 2, 0);
  const position = new Vector3(...cameraPosition(view, target.y));
  const usual = VIEWER.cameraDistance * Math.max(1, (topY - bottomY) / USUAL_HEIGHT);
  const seen = Math.max((seenTop - bottomY) / FILL.height, width / FILL.width / aspect);
  // What the widest lens cannot take in from there (arms posed out, a narrow window), the camera steps back for.
  const distance = Math.max(usual, seen / 2 / Math.tan((VIEWER.fov * Math.PI) / 360));
  position.sub(target).setLength(distance).add(target);
  return { target, position, fov: Math.min(VIEWER.fov, (Math.atan(seen / 2 / distance) * 360) / Math.PI) };
}
