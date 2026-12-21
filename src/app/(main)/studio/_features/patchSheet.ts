import type { PatchPart } from "@/types/addedPart";
import type { GhostSheet, ShownPiece, Vec3 } from "@/types/shaping";
import { onCloth } from "./onCloth";
import { patchPieceOf } from "./patchPieceOf";
import { pieceBox } from "./pieceBox";

/** Points along each side of the preview. */
const ALONG = 9;

/** A patch's preview, laid on the draped cloth where it will be sewn; null when that side of the garment is not on screen. */
export function patchSheet({ on, at, width, depth }: PatchPart, pieces: ShownPiece[]): GhostSheet | null {
  const piece = patchPieceOf(on, pieces);
  if (!piece) return null;
  const middle = pieceBox(piece).pointAt(at.x, at.y), place = onCloth(piece);
  const share = (k: number) => k / (ALONG - 1) - 0.5;
  const rows = Array.from({ length: ALONG }, (_, down) => Array.from({ length: ALONG }, (_, over): Vec3 =>
    place(middle.u + (share(over) * width) / 100, middle.v - (share(down) * depth) / 100)));
  return { rows, isClosed: false };
}
