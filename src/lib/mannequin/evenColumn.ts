import { tautOutline } from "./tautOutline";

/** Angles the outline is sampled at, and how many rounds of averaging neighbours make it one soft curve. */
const SAMPLES = 180;
const ROUNDS = 24;
const TURN = Math.PI * 2;

/**
 * How a form goes on from a cut as a smooth column. The points of a cut lie unevenly, and drawn on as they are they show as
 * stripes and creases. `at(column, share)` is the place (x, z from the column's middle) of the cut's `column`-th point
 * once the column has settled by `share`: 0 on the cut itself, 1 evenly spaced on the soft, hollow-free curve round it.
 */
export function evenColumn(rim: [x: number, z: number][]) {
  const { x, z, radius: reach } = tautOutline(rim.flat()) ?? { x: 0, z: 0, radius: () => 0 };
  let radii = Array.from({ length: SAMPLES }, (_, k) => reach((k / SAMPLES) * TURN));
  for (let round = 0; round < ROUNDS; round++) radii = radii.map((radius, k) => (radii[(k + SAMPLES - 1) % SAMPLES] + 2 * radius + radii[(k + 1) % SAMPLES]) / 4);
  const softReach = (angle: number) => {
    const place = ((((angle / TURN) % 1) + 1) % 1) * SAMPLES, from = Math.floor(place) % SAMPLES;
    return radii[from] + (radii[(from + 1) % SAMPLES] - radii[from]) * (place - Math.floor(place));
  };

  const angles = rim.map(([px, pz]) => Math.atan2(px - x, pz - z));
  // Which way round the rim is listed: its small turns add up to one whole turn.
  const turned = angles.reduce((sum, angle, k) => { const step = angles[(k + 1) % angles.length] - angle; return sum + step - TURN * Math.round(step / TURN); }, 0);
  const way = Math.sign(turned) || 1;
  // Evenly spread, started so that the points move round as little as possible.
  const off = angles.map((angle, k) => angle - (way * k * TURN) / rim.length);
  const start = Math.atan2(off.reduce((sum, angle) => sum + Math.sin(angle), 0), off.reduce((sum, angle) => sum + Math.cos(angle), 0));
  const at = (column: number, share: number): [number, number] => {
    const own = angles[column], even = start + (way * column * TURN) / rim.length, step = even - own;
    const angle = own + (step - TURN * Math.round(step / TURN)) * share;
    const now = Math.hypot(rim[column][0] - x, rim[column][1] - z), radius = now + (softReach(angle) - now) * share;
    return [Math.sin(angle) * radius, Math.cos(angle) * radius];
  };
  return { x, z, at };
}
