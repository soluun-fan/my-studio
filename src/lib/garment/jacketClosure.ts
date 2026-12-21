import type { GarmentPiece, GarmentSeam, PieceEdge } from "@/types/garment";
import type { Point } from "@/types/pattern";

/** Bends this many times stiffer than the fabric: a zip's tapes and teeth, an interfaced strap (as on a tee). TODO(pattern-maker). */
const STIFFER = { zip: 4, buttons: 3 };
/** The upper strap starts this far (m) further out than the under one. */
const OVER_OUT = 0.015;
/** A buttoned front is held together down its middle, starting and ending this far (m) inside the straps. */
const FASTENED_FROM = 0.015;

/**
 * What closes a jacket's front (D-60), in the fronts' own frame, from the neck `top` past their `hem` down to `foot` (a rib hem's
 * depth further, or the hem itself): a zip's two tapes meeting at the teeth, or two straps as wide as the opening, the one on the
 * wearer's right (women's right over left) further out, buttoned to the other down centre front. They take the polo placket's keys, so a
 * collar is sewn to their tops the same way.
 */
export function jacketClosure(front: GarmentPiece, half: number, [top, hem, foot]: [number, number, number], isZip: boolean): { pieces: GarmentPiece[]; seams: GarmentSeam[] } {
  const at = (x: number, y: number): Point => ({ x, y });
  const middle = [at(0, top + FASTENED_FROM), at(0, foot - FASTENED_FROM)];
  const side = (key: string, s: 1 | -1): GarmentPiece => {
    const outer = s * half, inner = isZip ? 0 : -outer, inside = isZip ? "teeth" : "free";
    // Walked as the front is: across the top towards +x, down the +x side, back along the foot, up the −x side.
    const tops: PieceEdge[] = [{ name: "topOut", points: s === 1 ? [at(0, top), at(outer, top)] : [at(outer, top), at(0, top)] }];
    if (!isZip) tops[s === 1 ? "unshift" : "push"]({ name: "topIn", points: s === 1 ? [at(inner, top), at(0, top)] : [at(0, top), at(inner, top)] });
    const sewn: PieceEdge[] = [{ name: "outer", points: [at(outer, hem), at(outer, top)], isBackwards: s === 1 }];
    if (foot > hem) sewn[s === 1 ? "push" : "unshift"]({ name: "ribOuter", points: [at(outer, hem), at(outer, foot)], isBackwards: s === -1 });
    const open: PieceEdge = { name: inside, points: [at(inner, foot), at(inner, top)], isBackwards: s === -1 };
    const bottom: PieceEdge = { name: "foot", points: s === 1 ? [at(outer, foot), at(inner, foot)] : [at(inner, foot), at(outer, foot)] };
    const corners = [at(inner, top), at(outer, top), at(outer, foot), at(inner, foot), at(inner, top)];
    return {
      key, pieceId: "placket", edges: s === 1 ? [...tops, ...sewn, bottom, open] : [...tops, open, bottom, ...sewn], finish: "band", hems: [],
      strengthen: isZip ? STIFFER.zip : STIFFER.buttons, placement: { ...front.placement, ...(!isZip && s === -1 && { out: OVER_OUT }) },
      lines: [{ points: corners, isCut: false }], ...(!isZip && { marks: [{ name: "buttons", points: middle }] }),
    };
  };
  return {
    pieces: [side("placketUnder", 1), side("placketOver", -1)],
    seams: [
      { a: ["placketUnder", "outer"], b: ["frontLeft", "placketLeft"] },
      { a: ["placketOver", "outer"], b: ["frontRight", "placketRight"] },
      isZip ? { a: ["placketUnder", "teeth"], b: ["placketOver", "teeth"] } : { a: ["placketUnder", "mark:buttons"], b: ["placketOver", "mark:buttons"] },
    ],
  };
}
