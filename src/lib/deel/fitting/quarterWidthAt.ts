import type { DeelDraft } from "@/types/deel";

/**
 * Width (mm) of the drafted quarter block from the centre line to the side seam at a depth `y` (mm below A), for depths
 * below the underarm: the widest crossing of that level with the outline that is not the sleeve. Above the underarm the
 * body width A–A1 is returned.
 */
export function quarterWidthAt(draft: DeelDraft, y: number): number {
  const { A1, C2, H } = draft.points;
  if (y <= C2.y) return A1.x;
  const level = Math.min(y, H.y);
  const outline = draft.outline;
  let widest = 0;
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    if ((p.y - level) * (q.y - level) > 0 || p.y === q.y) return;
    const x = p.x + ((level - p.y) * (q.x - p.x)) / (q.y - p.y);
    if (x <= H.x + 1 && x > widest) widest = x;
  });
  return widest || A1.x;
}
