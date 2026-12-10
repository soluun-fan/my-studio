import type { DrawnSurface } from "@/types/mannequin";
import type { cutNeck } from "./cutNeck";
import { drawnPatch } from "./drawnPatch";
import { evenColumn } from "./evenColumn";
import { extendRim } from "./extendRim";
import { gridIndex } from "./gridIndex";
import { liftNeck } from "./liftNeck";
import { smoothSurface } from "./smoothSurface";

const ROWS = 49;
const COLUMNS = 72;
/** Half the egg's width (m): no ears. Towards the chin it gets narrower and shallower by these shares, and comes forward (m) of the crown. */
const HALF_WIDTH = 0.073;
const NARROWER = 0.16;
const SHALLOWER = 0.14;
const FORWARD = 0.014;
/** Below 1 the egg is fuller towards its ends than a plain one, so that its jaw is wider than the neck. */
const FULLNESS = 0.8;
/** The face lies this far (m) in front of the middle of the eyes: no nose. */
const FACE = 0.016;
/** The neck goes on this far (m) up into the egg, leaning forward; where it was cut (± this much, m) the join is smoothed out. */
const NECK_UP = 0.06;
const NECK_LEAN = 0.4;
/** It gets this share thinner on the way, ever faster, and so ends inside the egg. */
const NECK_TAPER = 0.3;
const NECK_ROWS = 6;
const JOIN = 0.03;
const JOIN_SMOOTHING = 30;

/** A shop mannequin's plain head: one smooth egg the size of the person's head, whose eyes are at `eyeY`, `eyeZ`, set on the neck that goes up into it. */
export function eggHead({ position }: DrawnSurface, eyeY: number, eyeZ: number, { surface, rim, above: cutAbove }: ReturnType<typeof cutNeck>): DrawnSurface {
  let crown = -Infinity, back = Infinity, chin = Infinity;
  for (let i = 0; i < position.length; i += 3) {
    crown = Math.max(crown, position[i + 1]);
    if (position[i + 1] > eyeY) back = Math.min(back, position[i + 2]);
    if (position[i + 2] > eyeZ - 0.005 && Math.abs(position[i]) < 0.02) chin = Math.min(chin, position[i + 1]);
  }
  const front = eyeZ + FACE, points: number[] = [];
  for (let row = 0; row < ROWS; row++) {
    const turn = (row / (ROWS - 1)) * Math.PI, low = (1 - Math.cos(turn)) / 2, ring = Math.sin(turn) ** (row < ROWS / 2 ? 1 : FULLNESS);
    for (let k = 0; k < COLUMNS; k++) {
      const angle = (k / COLUMNS) * 2 * Math.PI;
      points.push(
        Math.sin(angle) * HALF_WIDTH * ring * (1 - NARROWER * low * low),
        crown + (chin - crown) * low,
        (front + back) / 2 + FORWARD * (2 * low - 0.6) + (Math.cos(angle) * (front - back) * ring * (1 - SHALLOWER * low * low)) / 2,
      );
    }
  }
  const round = evenColumn(rim.map((point) => [surface.positions[point * 3], surface.positions[point * 3 + 2]]));
  const { surface: column } = extendRim(surface, rim, NECK_ROWS, ([, y], k, row) => {
    const share = (row + 1) / NECK_ROWS, [x, z] = round.at(k, share), thin = 1 - NECK_TAPER * share * share;
    return [round.x + x * thin, y + NECK_UP * share, round.z + z * thin + NECK_LEAN * NECK_UP * share];
  });
  const above = (v: number) => cutAbove(column.positions[v * 3 + 1], column.positions[v * 3 + 2]);
  smoothSurface(column.positions, column.triangles, Float32Array.from(column.parts, (_, v) => Math.max(0, Math.min(1, 1.5 - Math.abs(above(v)) / (JOIN / 1.5)))), JOIN_SMOOTHING);
  const heights = Float64Array.from(column.parts, (_, v) => above(v));
  liftNeck(column.positions, (v) => heights[v], round);
  const neck = drawnPatch(column, (v) => heights[v] + JOIN + 0.005), first = points.length / 3;
  const index = [...gridIndex(ROWS, COLUMNS), ...neck.index.map((point) => first + point)];
  return { position: [...points.map((value) => Math.round(value * 1e5) / 1e5), ...neck.position], index, shown: index.length - neck.index.length + neck.shown };
}
