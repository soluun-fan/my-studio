import { Vector3 } from "three";
import type { SewAction, SewPath, SewRig, SewState } from "@/types/sewAlong";
import { sewPositions } from "./sewPositions";

const point = new Float32Array(0);

/** Where a needle path's points are at one moment of the sew-along: each point moved with the part it belongs to. */
export function sewPathAt(rig: SewRig, order: SewAction[], state: SewState, path: SewPath): Vector3[] {
  return path.map(([part, vertex]) => {
    const parts = rig.parts[part];
    const out = point.length >= parts.final.length ? point : new Float32Array(parts.final.length);
    sewPositions(parts, order, state, out, vertex);
    return new Vector3(out[vertex * 3], out[vertex * 3 + 1], out[vertex * 3 + 2]);
  });
}
