import { Vector3 } from "three";
import type { LiveClothLink } from "./LiveClothLink";
import type { VEST_STAGE_SHOTS } from "./vestStageShots";

type Shot = NonNullable<(typeof VEST_STAGE_SHOTS)[number]>;

/** Where the camera stands and looks for a step's shot: at the middle of the edges that step sews, as the cloth hangs now. */
export function shotPose(link: LiveClothLink, index: number, shot: Shot): { position: Vector3; target: Vector3 } | null {
  const positions = link.frame?.positions;
  if (!positions) return null;
  const target = new Vector3();
  let count = 0;
  for (const edge of link.stages?.[index]?.lines ?? []) {
    for (const v of edge) {
      // The wearer's right is towards −x (the wearer faces +z).
      if (shot.side === "right" && positions[v * 3] > 0) continue;
      target.x += positions[v * 3]; target.y += positions[v * 3 + 1]; target.z += positions[v * 3 + 2];
      count++;
    }
  }
  if (count === 0) return null;
  target.divideScalar(count);
  const turn = (shot.azimuth * Math.PI) / 180;
  return { target, position: new Vector3(target.x + Math.sin(turn) * shot.distance, target.y + shot.rise, target.z + Math.cos(turn) * shot.distance) };
}
