import type { DressSkirt, OutlineSegment, PieceDraft } from "@/types/pattern";
import { arcSegment } from "./arcSegment";

/** A gathered skirt's top is this many times the waist it is gathered into (D-39). TODO(pattern-maker): 1.5–2.5 is usual. */
const GATHER_FULLNESS = 1.8;

type SkirtSize = { waistHalf: number; hemHalf: number; length: number };

/**
 * Half a dress skirt (front or back) cut on the fold, sewn to the bodice at a waist seam: centre fold on x = 0, waist at
 * the centre on y = 0, drawn clockwise like the bodice (top, side, hem). `waistHalf`/`hemHalf` are quarter-body widths, as
 * on the bodice. Straight: the bodice's own lines carried on. Flared: a half circle (each half piece an eighth of it, its
 * waist arc as long as the bodice's). Circle: a full circle (each half piece a quarter of it). Gathered: a straight panel
 * `GATHER_FULLNESS` times the waist, gathered into it (D-39). Skirts (the garment) use the same pieces under their band (D-80).
 */
export function draftDressSkirt({ waistHalf, hemHalf, length }: SkirtSize, skirt: DressSkirt, side: "front" | "back"): PieceDraft {
  const id = side === "front" ? "skirtFront" : "skirtBack";
  let outline: OutlineSegment[];
  let hemX: number;
  if (skirt === "flared" || skirt === "circle") {
    // GEO (skirt-and-dress.md §6): the whole waist (4 × waistHalf) is half a circle's rim, r = W / π, each half piece spanning an
    // eighth (45°); or a full circle's, r = W / 2π, each half piece a quarter (90°).
    const isFull = skirt === "circle";
    const radius = isFull ? (4 * waistHalf) / (2 * Math.PI) : (4 * waistHalf) / Math.PI, angle = isFull ? Math.PI / 2 : Math.PI / 4;
    const centre = { x: 0, y: -radius };
    const hemCorner = { x: (radius + length) * Math.sin(angle), y: -radius + (radius + length) * Math.cos(angle) };
    outline = [
      { ...arcSegment(centre, radius, 0, angle), edge: "top" },
      { kind: "line", to: hemCorner, edge: "side" },
      { ...arcSegment(centre, radius + length, angle, 0), isHem: true, edge: "hem" },
    ];
    hemX = hemCorner.x;
  } else {
    const top = skirt === "gathered" ? waistHalf * GATHER_FULLNESS : waistHalf;
    hemX = skirt === "gathered" ? top : Math.max(hemHalf, waistHalf);
    outline = [
      { kind: "line", to: { x: top, y: 0 }, edge: "top" },
      { kind: "line", to: { x: hemX, y: length }, edge: "side" },
      { kind: "line", to: { x: 0, y: length }, isHem: true, edge: "hem" },
    ];
  }
  return {
    id,
    cut: "fold",
    start: { x: 0, y: 0 },
    outline: [...outline, { kind: "line", to: { x: 0, y: 0 }, onFold: true }],
    notches: [],
    grainline: { from: { x: Math.min(waistHalf, hemX) * 0.45, y: 6 }, to: { x: Math.min(waistHalf, hemX) * 0.45, y: length - 8 } },
    labelAt: { x: Math.min(waistHalf, hemX) * 0.3, y: length * 0.4 },
    dimensions: [{ from: { x: 0, y: 0 }, to: { x: 0, y: length }, kind: "length", value: length, offset: -3 }],
  };
}
