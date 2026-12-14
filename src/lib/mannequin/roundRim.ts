import { Vector3 } from "three";
import type { Surface } from "@/types/mannequin";
import { closeRim } from "./closeRim";
import { extendRim } from "./extendRim";

const ROWS = 7;

/** Closes a cut-off limb with a soft rounded end `height` metres tall, pointing along `direction`: no edge for cloth to catch on. */
export function roundRim(surface: Surface, rim: number[], direction: Vector3, height: number): Surface {
  if (rim.length < 3) return surface;
  const centre = new Vector3();
  for (const point of rim) centre.add(new Vector3().fromArray(surface.positions, point * 3));
  centre.multiplyScalar(1 / rim.length);
  const { surface: rounded, rim: tip } = extendRim(surface, rim, ROWS, (start, _, row) => {
    const turn = ((row + 1) / (ROWS + 0.3)) * (Math.PI / 2);
    return new Vector3(...start).sub(centre).multiplyScalar(Math.cos(turn)).add(centre).addScaledVector(direction, height * Math.sin(turn)).toArray();
  });
  return closeRim(rounded, tip);
}
