import { Vector3 } from "three";

const SAMPLES = 12;

/**
 * True when a limb of the given radius running from `from` to `to` keeps `gap` metres away from every body point given:
 * room for cloth between arm and body. The first `skip` share is not checked (an arm's root belongs to the body).
 */
export function limbClearsBody(body: Vector3[], from: Vector3, to: Vector3, radius: number, gap: number, skip = 0): boolean {
  const reach = (radius + gap) ** 2;
  const at = new Vector3();
  for (let i = 0; i <= SAMPLES; i++) {
    at.lerpVectors(from, to, skip + ((1 - skip) * i) / SAMPLES);
    if (body.some((point) => point.distanceToSquared(at) < reach)) return false;
  }
  return true;
}
