import { girthAt } from "@/lib/body/girthAt";
import type { BodyTape } from "@/lib/body/measureBody";
import type { BodyLandmarks } from "@/types/body";
import type { Measurements } from "@/types/pattern";
import { sectionOutline } from "./sectionOutline";

/** Above the bust and below the hip the correction runs out over these heights (m). */
const FADE_UP = 0.07;
const FADE_DOWN = 0.12;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Brings a smoothed body back to its measurements: sections grow or shrink about their middle until chest, waist and hip read right again. */
export function restoreGirths(positions: Float64Array, tape: BodyTape, { bustY, waistY, hipY }: BodyLandmarks, measurements: Measurements): void {
  const levels = [
    { y: hipY - FADE_DOWN, scale: 1 },
    { y: hipY, scale: measurements.hip / 100 / girthAt(positions, tape.seat, hipY) },
    { y: waistY, scale: measurements.waist / 100 / girthAt(positions, tape.torso, waistY) },
    { y: bustY, scale: measurements.chest / 100 / girthAt(positions, tape.torso, bustY) },
    { y: bustY + FADE_UP, scale: 1 },
  ];
  const middleZ = levels.map(({ y }) => sectionOutline(positions, tape.seat, y)?.z ?? 0);
  for (const point of new Set(tape.seat)) {
    const y = positions[point * 3 + 1];
    const above = levels.findIndex((level) => level.y > y);
    if (above <= 0) continue;
    const t = smooth((y - levels[above - 1].y) / (levels[above].y - levels[above - 1].y));
    const scale = levels[above - 1].scale + (levels[above].scale - levels[above - 1].scale) * t;
    const z = middleZ[above - 1] + (middleZ[above] - middleZ[above - 1]) * t;
    positions[point * 3] *= scale;
    positions[point * 3 + 2] = z + (positions[point * 3 + 2] - z) * scale;
  }
}
