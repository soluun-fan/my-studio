import { Vector3 } from "three";
import { VIEWER } from "@/lib/constants";
import type { CameraView, TorsoProfile } from "@/types/garment3d";
import { cameraPosition } from "./cameraPosition";
import { torsoEllipseAt } from "./torsoEllipseAt";

/** Fabric detail frames a roughly 12 cm patch on the chest using the same world-scale material. */
export function viewerCameraPose(view: CameraView, profile: TorsoProfile, isExploded: boolean) {
  const centerY = (profile.neckY + profile.hemY) / 2;
  if (view === "detail" && !isExploded) {
    const y = profile.armpitY - Math.min(0.06, (profile.armpitY - profile.waistY) * 0.3);
    const { a, b } = torsoEllipseAt(profile, y);
    const x = a * 0.22;
    const z = b * Math.sqrt(1 - (x / a) ** 2) + 0.008;
    const target = new Vector3(x, y, z);
    return { target, position: target.clone().add(new Vector3(0.025, 0.025, 0.24)) };
  }
  const target = new Vector3(0, centerY, 0);
  const position = new Vector3(...cameraPosition(view === "detail" ? "front" : view, centerY));
  position.sub(target).setLength(VIEWER.cameraDistance * (isExploded ? 1.45 : 1)).add(target);
  return { target, position };
}
