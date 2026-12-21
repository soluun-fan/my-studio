import type { ClothReach, ShownPiece, Vec3 } from "@/types/shaping";

/** The table's step round (of a turn) and up (m). */
const TURNS = 48, STEP = 0.02;

/** How far out the garment's cloth reaches round an upright line through `centre`, so that a preview lies over it, never inside it. */
export function clothReach(pieces: ShownPiece[], [cx, , cz]: Vec3): ClothReach {
  const table = new Map<number, number>();
  const slot = (angle: number, y: number) => (Math.floor(y / STEP) + 500) * TURNS + (((Math.floor((angle / (2 * Math.PI)) * TURNS) % TURNS) + TURNS) % TURNS);
  for (const { position } of pieces) {
    for (let i = 0; i < position.length; i += 3) {
      const x = position[i] - cx, z = position[i + 2] - cz, key = slot(Math.atan2(x, z), position[i + 1]);
      table.set(key, Math.max(table.get(key) ?? 0, Math.hypot(x, z)));
    }
  }
  return (angle, y) => Math.max(...[-STEP / 2, STEP / 2].flatMap((near) => [table.get(slot(angle, y + near)) ?? 0]));
}
