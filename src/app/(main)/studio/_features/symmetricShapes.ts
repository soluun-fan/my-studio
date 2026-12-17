import { fillTemplate } from "@/lib/i18n/fillTemplate";
import { mirroredOutline } from "@/lib/pattern/mirroredOutline";
import type { FreePiece } from "@/types/freePiece";
import type { PatternPiece } from "@/types/pattern";

/**
 * CLO's Symmetric Pattern (with sewing), B7: a linked mirror for each selected drawn piece that is not a mirror and has none yet,
 * laid side by side from `left` (cm, right of the sheet's pieces), `gap` cm apart. Its outline is the source's as edited, mirrored; from then on it follows the source
 * (`FreePiece.mirror`), and seams sewn on the source are sewn on it too (`linkedSeams`).
 */
export function symmetricShapes(chosen: readonly PatternPiece[], freePieces: readonly FreePiece[], nameTemplate: string, left: number, gap: number) {
  let x = left;
  return chosen.flatMap((piece) => {
    const own = freePieces.find(({ id }) => id === piece.id);
    if (!own || own.mirror || freePieces.some(({ mirror }) => mirror?.of === own.id)) return [];
    const xs = [piece.start, ...piece.outline.map(({ to }) => to)].map(({ x }) => x);
    // Mirrored about the start, the piece's right edge becomes the mirror's left: start it so that edge lands at `x`.
    const right = Math.max(...xs), at = { x: x + (right - piece.start.x), y: piece.start.y };
    x += right - Math.min(...xs) + gap;
    return [{ ...mirroredOutline(piece.start, piece.outline, at), cut: own.cut, grainAngle: -own.grainAngle, allowance: own.allowance,
      name: fillTemplate(nameTemplate, { name: own.name ?? own.id }), mirror: { of: own.id, at } }];
  });
}
