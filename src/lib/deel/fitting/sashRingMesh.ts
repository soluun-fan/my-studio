import type { PlainMesh, Ring } from "@/types/deelFitting";
import { ringsToMesh } from "./ringsToMesh";

/** Directions round the waist, the sash's height (m), how far (m) it stands off the cloth, and the band of cloth looked at (m). */
const SEGMENTS = 48, HEIGHT = 0.06, OFF = 0.004, BAND = 0.035;

/**
 * A sash (бүс) wound round a deel at its waist: in each direction round the body, as far out as the cloth reaches near the
 * waist (`clouds`: flat x, y, z lists of the trunk's cloth, never the sleeves), a little off it. Null when no cloth is there.
 */
export function sashRingMesh(clouds: ArrayLike<number>[], waistY: number): PlainMesh | null {
  const near: [number, number][] = [];
  for (const cloud of clouds) for (let i = 0; i + 2 < cloud.length; i += 3) if (Math.abs(cloud[i + 1] - waistY) < BAND) near.push([cloud[i], cloud[i + 2]]);
  if (near.length < SEGMENTS) return null;
  const centre = near.reduce((sum, [x, z]) => [sum[0] + x / near.length, sum[1] + z / near.length], [0, 0]);
  const reach = new Array<number>(SEGMENTS).fill(0);
  for (const [x, z] of near) {
    const k = Math.floor(((Math.atan2(z - centre[1], x - centre[0]) + Math.PI) / (2 * Math.PI)) * SEGMENTS) % SEGMENTS;
    reach[k] = Math.max(reach[k], Math.hypot(x - centre[0], z - centre[1]));
  }
  // Directions no cloth point fell in take their neighbours' reach; then a light smoothing, so the sash lies round, not jagged.
  const filled = reach.map((r, k) => r || Math.max(reach[(k + 1) % SEGMENTS], reach[(k + SEGMENTS - 1) % SEGMENTS]));
  const smooth = filled.map((r, k) => Math.max(r, (filled[(k + 1) % SEGMENTS] + filled[(k + SEGMENTS - 1) % SEGMENTS]) / 2));
  const ringAt = (y: number): Ring =>
    smooth.map((r, k) => {
      const angle = ((k + 0.5) / SEGMENTS) * 2 * Math.PI - Math.PI;
      return [centre[0] + Math.cos(angle) * (r + OFF), y, centre[1] + Math.sin(angle) * (r + OFF)];
    });
  return ringsToMesh([ringAt(waistY - HEIGHT / 2), ringAt(waistY + HEIGHT / 2)]);
}
