import { segmentLength } from "@/lib/dress/geometry/segmentLength";
import { sleeveHead } from "./sleeveHead";

/** D-20, SW crown-height principle: lower crown only as needed for upper-arm ease.
 * True each cap half independently: 12 mm back ease, 8 mm front ease. Requires physical validation. */
export function fitSleeveHead(back: { upper: number; lower: number }, front: { upper: number; lower: number }, crown: number, extra: number, minWidth: number) {
  const targets = [back.upper + back.lower + 12, front.upper + front.lower + 8];
  let result = sleeveHead(back, front, crown, extra, 1);
  for (let adjustment = 0; adjustment <= 50; adjustment++) {
    const head = sleeveHead(back, front, crown * (1 - adjustment * 0.01), extra, 1);
    const scales = [1, 1];
    for (let side = 0; side < 2; side++) {
      let low = 0.4, high = 2;
      for (let i = 0; i < 36; i++) {
        const scale = (low + high) / 2;
        const point = (p: { x: number; y: number }) => ({ x: p.x * scale, y: p.y });
        let from = side === 0 ? point(head.start) : { x: 0, y: 0 };
        const length = head.curves.slice(side * 4, side * 4 + 4).reduce((sum, s) => {
          const segment = s.kind === "cubic" ? { ...s, to: point(s.to), c1: point(s.c1), c2: point(s.c2) } : { ...s, to: point(s.to) };
          const n = segmentLength(from, segment); from = segment.to; return sum + n;
        }, 0);
        if (length < targets[side]) low = scale; else high = scale;
        scales[side] = scale;
      }
    }
    result = { ...head, start: { ...head.start, x: head.start.x * scales[0] }, end: { ...head.end, x: head.end.x * scales[1] },
      curves: head.curves.map((s, i) => {
        const point = (p: { x: number; y: number }) => ({ x: p.x * scales[i < 4 ? 0 : 1], y: p.y });
        return s.kind === "cubic" ? { ...s, to: point(s.to), c1: point(s.c1), c2: point(s.c2) } : { ...s, to: point(s.to) };
      }) };
    if (result.end.x - result.start.x >= minWidth) return result;
  }
  return result;
}
