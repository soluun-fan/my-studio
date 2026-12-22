import type { FreePieceId } from "@/types/freePiece";
import type { Zipper } from "@/types/zipper";

export type TrimTarget = { piece: FreePieceId } | { zipper: Zipper["id"] };

let remover: ((target: TrimTarget) => void) | null = null;

/**
 * Where the Trims tab's remove buttons reach the studio's state (D-64): `useTrimsStudio` offers how a trim is removed (spec, piece
 * contact and fabric in one gesture), the list calls `remove`. One studio is open at a time; nothing offered, nothing happens.
 */
export const trimRemoval = {
  offer(remove: (target: TrimTarget) => void) {
    remover = remove;
    return () => { if (remover === remove) remover = null; };
  },
  remove(target: TrimTarget) { remover?.(target); },
};
