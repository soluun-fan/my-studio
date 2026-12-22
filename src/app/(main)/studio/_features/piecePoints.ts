import type { ShownPiece, Vec3 } from "@/types/shaping";

/** A piece's points in the room (m), one [x, y, z] each. */
export function piecePoints({ position }: ShownPiece): Vec3[] {
  return Array.from({ length: position.length / 3 }, (_, i): Vec3 => [position[i * 3], position[i * 3 + 1], position[i * 3 + 2]]);
}
