import { bendArm } from "@/lib/mannequin/bendArm";
import type { ArmRig } from "@/types/garment3d";
import type { Mannequin } from "@/types/mannequin";

/** The mannequin's surface points (world m) with its arms bent to `arms`, for a frame of the live cloth. */
export function bentBody(mannequin: Mannequin, arms: ArmRig[]): Float32Array {
  const body = Float32Array.from(mannequin.surface.positions);
  arms.forEach((arm, k) => bendArm(mannequin.surface, mannequin.arms[k], arm, body));
  return body;
}
