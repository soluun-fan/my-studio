import type { PatchPart } from "@/types/addedPart";
import type { GhostSheet, ShownPiece, Vec3 } from "@/types/shaping";
import { onCloth } from "./onCloth";
import { patchPanel } from "./patchPanel";
import { patchPanelsOf } from "./patchPanelsOf";

/** Points along each side of the preview: odd, so its very middle is one of them. */
const ALONG = 9;

/** A patch's preview, laid on the draped cloth where it will be sewn; null when that side of the garment is not on screen. */
export function patchSheet({ on, at, width, depth }: PatchPart, pieces: ShownPiece[]): GhostSheet | null {
  const panels = patchPanelsOf(on, pieces), piece = panels.find((one) => patchPanel(one).holds(at.x)) ?? panels[0];
  if (!piece) return null;
  const middle = patchPanel(piece).uvAt(at), place = onCloth(piece);
  const share = (k: number) => k / (ALONG - 1) - 0.5;
  const rows = Array.from({ length: ALONG }, (_, down) => Array.from({ length: ALONG }, (_, over): Vec3 =>
    place(middle.u + (share(over) * width) / 100, middle.v - (share(down) * depth) / 100)));
  return { rows, isClosed: false };
}
