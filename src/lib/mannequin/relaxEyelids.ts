import { Vector3 } from "three";

/** How far (radians) the upper lids come down, and how thick (m) the skin is that moves with them: all of it on the eyeball, none at the brow. */
const LOWER = 0.24;
const SKIN = 0.007;
/** Between these angles (radians) above the middle of the eye the lid moves: whole at its edge, not at all in the corner or under the brow. */
const FROM = 0.02;
const EDGE = 0.35;
const TO = 1.35;
const AXIS = new Vector3(1, 0, 0);

const smooth = (from: number, to: number, value: number) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** Lowers a face's upper eyelids over the eyeballs to where they rest. The body model looks straight ahead with its eyes wide open, as if startled. */
export function relaxEyelids(positions: Float64Array, eyes: Vector3[], radius: number): void {
  const point = new Vector3();
  for (let i = 0; i < positions.length; i += 3) {
    for (const eye of eyes) {
      point.fromArray(positions, i).sub(eye);
      const off = point.length() - radius;
      if (point.z < 0 || off > SKIN) continue;
      const up = Math.atan2(point.y, point.z);
      const turn = LOWER * (1 - smooth(0.002, SKIN, off)) * smooth(FROM, EDGE, up) * (1 - smooth(EDGE + 0.3, TO, up));
      if (turn > 0) point.applyAxisAngle(AXIS, turn).add(eye).toArray(positions, i);
    }
  }
}
