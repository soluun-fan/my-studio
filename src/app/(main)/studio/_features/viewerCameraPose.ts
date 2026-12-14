import { Vector3 } from "three";
import { VIEWER } from "@/lib/constants";
import type { CameraView, ViewerFrame } from "@/types/garment3d";
import { cameraPosition } from "./cameraPosition";

/** A garment up to this tall (m) fits the usual view; the camera steps back for a longer one. */
const USUAL_HEIGHT = 0.9;

/** Where the camera goes for a view. The fabric close-up frames a roughly 12 cm patch round `detail`, on the cloth itself. */
export function viewerCameraPose(view: CameraView, { topY, bottomY }: ViewerFrame, isExploded: boolean, detail: Vector3 | null) {
  if (view === "detail" && !isExploded && detail) return { target: detail.clone(), position: detail.clone().add(new Vector3(0.025, 0.025, 0.24)) };
  const target = new Vector3(0, (topY + bottomY) / 2, 0);
  const position = new Vector3(...cameraPosition(view === "detail" ? "front" : view, target.y));
  const stepBack = Math.max(1, (topY - bottomY) / USUAL_HEIGHT);
  position.sub(target).setLength(VIEWER.cameraDistance * stepBack * (isExploded ? 1.45 : 1)).add(target);
  return { target, position };
}
