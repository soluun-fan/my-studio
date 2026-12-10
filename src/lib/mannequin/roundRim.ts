import { Vector3 } from "three";
import type { Surface } from "@/types/mannequin";
import { closeRim } from "./closeRim";
import { extendRim } from "./extendRim";

/** The cut becomes an even circle over this length (m), in so many rows. */
const EVENING = 0.016;
const EVENING_ROWS = 5;
/** Its edge is then rounded off (m) before the flat end: no edge for cloth to catch on. */
const EDGE = 0.009;
const EDGE_ROWS = 6;

/** Finishes a cut-off limb like a shop form's: it runs out into an even circle and ends in a flat plate with a soft edge, facing along `direction`. */
export function roundRim(surface: Surface, rim: number[], direction: Vector3): Surface {
  if (rim.length < 3) return surface;
  const starts = rim.map((point) => new Vector3().fromArray(surface.positions, point * 3));
  const centre = starts.reduce((sum, start) => sum.add(start), new Vector3()).multiplyScalar(1 / rim.length);
  const radius = starts.reduce((sum, start) => sum + start.distanceTo(centre), 0) / rim.length;
  const { surface: rounded, rim: edge } = extendRim(surface, rim, EVENING_ROWS + EDGE_ROWS, (start, _, row) => {
    const out = new Vector3(...start).sub(centre), own = out.length();
    const evened = Math.min(1, (row + 1) / EVENING_ROWS), turn = (Math.max(0, row + 1 - EVENING_ROWS) / EDGE_ROWS) * (Math.PI / 2);
    const reach = own + (radius - own) * evened * evened * (3 - 2 * evened) - EDGE * (1 - Math.cos(turn));
    return out.multiplyScalar(reach / own).add(centre).addScaledVector(direction, EVENING * evened + EDGE * Math.sin(turn)).toArray();
  });
  return closeRim(rounded, edge);
}
