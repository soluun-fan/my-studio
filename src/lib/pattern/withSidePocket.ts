import type { OutlineSegment, PieceDraft, Point } from "@/types/pattern";

// HJA p.439 Fig. 1 (docs/drafting/pockets.md §2), inches as cm: entry marks 1 1/2 and 6 in down from the waist, the bag 3 in out
// at its top, 5 in at its widest and 12 in deep from the waist. VERIFY: the widest point's depth and the bottom's curve are read
// from the sketch (TODO(pattern-maker)).
const ENTRY_CM = [3.8, 15.2];
const TOP_OUT_CM = 7.6, WIDEST_OUT_CM = 12.7, DEPTH_CM = 30.5;
const WIDEST_AT_CM = 19;
/** Length of the entry marks drawn across the seam line (cm). */
const TICK_CM = 0.8;

type Seam = { from: Point; to: Point; length: number };

/**
 * A skirt panel with a pocket-in-one at its side seam (HJA p.439, D-64): the bag is cut in one with the panel, standing out from
 * the side seam from the waist down to 30.5 cm, and the seam line inside it is drawn as a dashed stitching guide with the two
 * entry marks across it. Expects the skirt panel's outline (top, side to hip, side to hem, hem, fold); undefined when its side
 * seam is shorter than the bag is deep (a mini skirt), so the panel stays as drafted.
 */
export function withSidePocket(panel: PieceDraft): PieceDraft | undefined {
  const [top, toHip, toHem, ...rest] = panel.outline;
  if (!top || toHip?.kind !== "line" || toHem?.kind !== "line") return undefined;
  const seams: Seam[] = [[top.to, toHip.to], [toHip.to, toHem.to]].map(([from, to]) => ({ from, to, length: Math.hypot(to.x - from.x, to.y - from.y) }));
  if (seams[0].length + seams[1].length <= DEPTH_CM + 2) return undefined;
  /** The point `down` cm down the side seam from the waist, and the seam's outward direction there (away from the fold). */
  const along = (down: number) => {
    const seam = down <= seams[0].length ? seams[0] : seams[1];
    const t = (down <= seams[0].length ? down : down - seams[0].length) / seam.length;
    const dx = (seam.to.x - seam.from.x) / seam.length, dy = (seam.to.y - seam.from.y) / seam.length;
    return { at: { x: seam.from.x + dx * seam.length * t, y: seam.from.y + dy * seam.length * t }, out: { x: dy, y: -dx }, dx, dy };
  };
  const off = (down: number, out: number): Point => {
    const { at, out: n } = along(down);
    return { x: at.x + n.x * out, y: at.y + n.y * out };
  };
  const bottom = along(DEPTH_CM).at;
  const bag: OutlineSegment[] = [
    { kind: "line", to: off(0, TOP_OUT_CM), edge: "pocket" },
    { kind: "line", to: off(WIDEST_AT_CM, WIDEST_OUT_CM), edge: "pocket" },
    { kind: "cubic", c1: off(DEPTH_CM - 3, WIDEST_OUT_CM), c2: off(DEPTH_CM, WIDEST_OUT_CM * 0.55), to: bottom, edge: "pocket" },
  ];
  const stillSide = DEPTH_CM < seams[0].length ? [{ ...toHip }, toHem] : [toHem];
  const ticks = ENTRY_CM.map((down) => {
    const { at, out } = along(down);
    return { from: { x: at.x - out.x * TICK_CM, y: at.y - out.y * TICK_CM }, to: { x: at.x + out.x * TICK_CM, y: at.y + out.y * TICK_CM }, kind: "opening" as const };
  });
  const hipKept = DEPTH_CM < seams[0].length;
  return {
    ...panel,
    outline: [top, ...bag, ...stillSide, ...rest],
    notches: hipKept ? panel.notches : [],
    guides: [...(panel.guides ?? []), { from: top.to, to: hipKept ? bottom : toHip.to, kind: "stitch" as const }, ...(hipKept ? [] : [{ from: toHip.to, to: bottom, kind: "stitch" as const }]), ...ticks],
  };
}
