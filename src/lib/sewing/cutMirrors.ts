import { mirroredOutline } from "@/lib/pattern/mirroredOutline";
import type { FreePiece } from "@/types/freePiece";
import type { Point } from "@/types/pattern";

/**
 * The drawn pieces after `cut` (a B7 source) was cut into `halves` (B9, the kept half first): each linked
 * mirror of it stays the kept half's mirror, its `at` moved so it lies exactly where it did, and gets a new mirror of the other
 * half beside it (id `next`, `next + 1` …), placed by the same reflection. Mirrors of other pieces are left alone.
 */
export function cutMirrors(pieces: readonly FreePiece[], cut: FreePiece, halves: readonly [FreePiece, FreePiece], next: number): FreePiece[] {
  let id = next;
  return pieces.flatMap((piece) => {
    if (piece.mirror?.of !== cut.id) return [piece];
    const { at } = piece.mirror;
    const place = (point: Point): Point => ({ x: at.x - (point.x - cut.start.x), y: at.y + (point.y - cut.start.y) });
    const named = (n: number) => (piece.name ? { name: `${piece.name} ${n}` } : {});
    const kept: FreePiece = { ...piece, ...named(1), mirror: { of: halves[0].id, at: place(halves[0].start) } };
    const otherAt = place(halves[1].start);
    const other: FreePiece = { ...piece, ...named(2), id: `free-${id++}`, mirror: { of: halves[1].id, at: otherAt }, ...mirroredOutline(halves[1].start, halves[1].outline, otherAt) };
    return [kept, other];
  });
}
