import { Quaternion, Vector3 } from "three";
import type { MannequinMesh } from "@/types/mannequin";

/** The calf the rod goes into: this high (m) above the floor, and the band (m) of the leg it is measured over. */
const CALF = 0.27;
const BAND = 0.03;
/** The rod rises from this far (m) behind the calf. */
const BEHIND = 0.05;
/** The feet: points this close (m) to the floor. */
const SOLE = 0.04;

type Point = [number, number, number];
/** Where a shop mannequin's stand goes (m, on a floor at `floorY`): the plate's middle under the feet, and the rod from the plate up into the calf. */
export type Stand = { plate: Point; rod: { middle: Point; length: number; tilt: [number, number, number, number] } };

const middleOf = (points: Point[]) => points.reduce<Point>((sum, [x, y, z]) => [sum[0] + x / points.length, sum[1] + y / points.length, sum[2] + z / points.length], [0, 0, 0]);

/** The stand of a whole body standing on `floorY`: its plate under both feet and the rod's foot, its rod into the left calf from behind, as in a shop. */
export function standOf({ position, region, regions }: MannequinMesh, floorY: number): Stand | null {
  const feet: Point[] = [], calf: Point[] = [];
  for (let v = 0; v < region.length; v++) {
    const at: Point = [position[v * 3], position[v * 3 + 1], position[v * 3 + 2]], height = at[1] - floorY;
    if (!regions[region[v]].startsWith("leg")) continue;
    if (height < SOLE) feet.push(at);
    if (regions[region[v]] === "legLeft" && Math.abs(height - CALF) < BAND) calf.push(at);
  }
  if (!feet.length || !calf.length) return null;
  const [footX] = middleOf(feet), [calfX, , calfZ] = middleOf(calf);
  const back = Math.min(...calf.map(([, , z]) => z));
  // The plate reaches from the toes back past the rod's foot.
  const toes = Math.max(...feet.map(([, , z]) => z)), rodZ = back - BEHIND, plateZ = (toes + rodZ) / 2;
  const from = new Vector3(calfX, floorY, rodZ), to = new Vector3(calfX, floorY + CALF, calfZ), along = to.clone().sub(from);
  const tilt = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), along.clone().normalize());
  const middle = from.add(to).multiplyScalar(0.5);
  return { plate: [footX, floorY, plateZ], rod: { middle: [middle.x, middle.y, middle.z], length: along.length(), tilt: [tilt.x, tilt.y, tilt.z, tilt.w] } };
}
