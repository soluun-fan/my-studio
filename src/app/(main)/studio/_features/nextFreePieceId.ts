import type { FreePiece, FreePieceId } from "@/types/freePiece";

/** The id for the next piece drawn by hand: one past the highest so far, so an id is never reused within a design. */
export function nextFreePieceId(pieces: readonly FreePiece[] | undefined): FreePieceId {
  const highest = Math.max(0, ...(pieces ?? []).map(({ id }) => Number(id.slice("free-".length))));
  return `free-${highest + 1}`;
}
