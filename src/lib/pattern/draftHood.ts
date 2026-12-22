import { NECK_TO_WAIST_CM } from "@/lib/constants";
import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";

/** A cubic from `from` to `to` bowed `bow` cm off the straight line at its middle, towards −y (up the pattern) when positive. */
function bowed(from: Point, to: Point, bow: number, edge: string): OutlineSegment {
  const [dx, dy] = [to.x - from.x, to.y - from.y], length = Math.hypot(dx, dy);
  // The normal pointing up the pattern (−y); a cubic whose handles are both offset by o bows 0.75 o at its middle.
  const flip = -dx / length > 0 ? -1 : 1;
  const [nx, ny] = [(flip * dy) / length, (-flip * dx) / length];
  const offset = bow / 0.75;
  const handle = (share: number) => ({ x: from.x + dx * share + nx * offset, y: from.y + dy * share + ny * offset });
  return { kind: "cubic", c1: handle(1 / 3), c2: handle(2 / 3), to, edge };
}

/**
 * The simple hood (ALD p.157, `docs/drafting/jersey-blocks.md` "Hoods", D-58), one half, cut as a pair and sewn together along
 * the head curve. Book point numbers are kept; x runs from the centre back towards the face, y down from the top (cm).
 * `halfNeckline`: the whole half neckline (front + back); `backNeckline`: the half back neckline.
 * Walked 1 → 5 (neck, back) → 3 (neck, front) → 4 (front edge, hemmed) → 6 → 8 → 1 (head curve, the seam between the halves).
 */
export function draftHood(halfNeckline: number, backNeckline: number): PieceDraft {
  // ALD p.157: 0–1 = ¾ nape-to-waist + 4; square out. VERIFY: NECK_TO_WAIST_CM (neck point to waist) stands for nape to waist.
  const height = 0.75 * NECK_TO_WAIST_CM + 4;
  const p0 = { x: 0, y: 0 }, p1 = { x: 0, y: height };
  // 1–2 = 6; square out. From 1, a line as long as the whole half neckline to the line from 2: point 3; square up to 4.
  const p3 = { x: Math.sqrt(halfNeckline ** 2 - 36), y: height - 6 };
  const p4 = { x: p3.x, y: p0.y };
  // 1–5 = back neckline.
  const along = backNeckline / halfNeckline;
  const p5 = { x: p1.x + (p3.x - p1.x) * along, y: p1.y + (p3.y - p1.y) * along };
  // 0–6 = (0–4)/2; 0–7 = (0–1)/4 + 2; 7–8 = 2.
  const p6 = { x: p4.x / 2, y: 0 };
  const p8 = { x: 2, y: height / 4 + 2 };
  // Head curve 1, 8, 6, 4: it leaves 1 straight up the centre back, passes 8 and runs into the top line at 6, then along it to 4.
  // VERIFY: the curve's handles (a third of each span, tangent at 8 parallel to 6–1) are ours; the book draws it by hand.
  const tangent = { x: (p1.x - p6.x) / 2, y: (p1.y - p6.y) / 2 };
  const head: OutlineSegment[] = [
    { kind: "line", to: p6, edge: "crown" },
    { kind: "cubic", c1: { x: p6.x - (p6.x - p8.x) / 3, y: p6.y }, c2: { x: p8.x - tangent.x / 3, y: p8.y - tangent.y / 3 }, to: p8, edge: "crown" },
    { kind: "cubic", c1: { x: p8.x + tangent.x / 3, y: p8.y + tangent.y / 3 }, c2: { x: p1.x, y: p1.y - (p1.y - p8.y) / 3 }, to: p1, edge: "crown" },
  ];
  return {
    id: "hood",
    cut: "pair",
    start: p1,
    outline: [
      // Neck curve: raise 0.5 on 1–5, lower 1 on 5–3.
      bowed(p1, p5, 0.5, "neckBack"),
      bowed(p5, p3, -1, "neckFront"),
      // TODO(pattern-maker): the book extends the front edge about 4 cm as a facing; here it is turned back as a hem.
      { kind: "line", to: p4, edge: "front", isHem: true },
      ...head,
    ],
    notches: [{ at: p5, angle: Math.atan2(p3.y - p1.y, p3.x - p1.x), count: 1 }],
    grainline: { from: { x: p3.x / 2, y: height * 0.3 }, to: { x: p3.x / 2, y: height * 0.75 } },
    labelAt: { x: p3.x * 0.3, y: height * 0.55 },
    dimensions: [{ from: p0, to: p1, kind: "length", value: height, offset: -2 }],
  };
}
