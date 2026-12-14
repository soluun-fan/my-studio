import { Vector3 } from "three";
import type { Mannequin, MannequinMesh } from "@/types/mannequin";

/** The mannequin the server sent, ready to dress in the browser. */
export function mannequinOfMesh({ position, index, regions, region, arms, landmarks, measures, neckEnd, bottomEnd, heads, floorY }: MannequinMesh): Mannequin {
  return {
    surface: { positions: Float64Array.from(position), triangles: Uint32Array.from(index), parts: region.map((k) => regions[k]) },
    arms: arms.map(({ side, radii, joint, elbow, wrist, hand }) => ({
      side, radii, joint: new Vector3(...joint), elbow: new Vector3(...elbow), wrist: new Vector3(...wrist), hand: new Vector3(...hand),
    })),
    landmarks, measures, neckEnd, bottomEnd, heads, floorY,
  };
}
