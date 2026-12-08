import type { Surface } from "@/types/mannequin";

/** Half-width (m) of the strip down the middle of the body, and the height its legs' insides and feet stay below. */
const MIDDLE = 0.012;
const ABOVE_KNEES = 0.6;

/** Height (world m) of the lowest point of the trunk, between the legs. */
export function crotchHeight({ positions }: Surface): number {
  let lowest = Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    if (Math.abs(positions[i]) < MIDDLE && positions[i + 1] > ABOVE_KNEES) lowest = Math.min(lowest, positions[i + 1]);
  }
  return lowest;
}
