import { cutRegion } from "@/lib/flatten/cutRegion";
import { flatDistortion } from "@/lib/flatten/flatDistortion";
import { flatOutline } from "@/lib/flatten/flatOutline";
import { flattenPatch } from "@/lib/flatten/flattenPatch";
import { flatUpTurn } from "@/lib/flatten/flatUpTurn";
import type { FlatDistortion, FlatPatch, SurfacePatch, SurfacePoint } from "@/types/flatten";
import type { FreePiece } from "@/types/freePiece";

/** A pen loop flattened: the piece's outline (cm, up on the body up on the piece) and what its distortion map needs. */
export type FlattenedLoop = { shape: Pick<FreePiece, "start" | "outline">; flat: FlatPatch; distortion: FlatDistortion; turn: number };

/**
 * CLO's Flatten for one closed 3D pen loop: the region it bounds is cut from the body (the smaller side), unrolled with least
 * distortion, `ease` applied (−0.1 cuts it 10 % small for a stretch fit), and turned into a free piece's outline. Null when the
 * loop cannot be cut (it crosses itself or bounds nothing).
 */
export function flattenPenLoop(surface: SurfacePatch, loop: SurfacePoint[], ease: number): FlattenedLoop | null {
  try {
    const region = cutRegion(surface, loop);
    const flat = flattenPatch(region.patch, { ease });
    return { shape: flatOutline(region, flat), flat, distortion: flatDistortion(region.patch, flat.points), turn: flatUpTurn(region.patch, flat) };
  } catch {
    return null;
  }
}
