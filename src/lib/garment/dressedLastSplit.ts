import type { FreePiece } from "@/types/freePiece";
import type { GarmentSpec } from "@/types/pattern";
import type { Seam } from "@/types/sewing";

/**
 * How much farther out (m) the dressed-last pieces start than a garment's own pieces: laid round the body, they start outside the
 * finished cloth they go over, not under it.
 */
const OUTSIDE_M = 0.04;

/**
 * The outer garment's arrangement with every piece (a pair's second cut too) that lies where its garment lays it moved `OUTSIDE_M`
 * out (D9). A piece the user put on an arrangement point (a belt at the waist) stays there.
 */
function startedOutside(outer: GarmentSpec): GarmentSpec["arrangement"] {
  const keys = (outer.freePieces ?? []).flatMap((free) => (free.cut === "pair" ? [free.id, `${free.id}-pair`] : [free.id]));
  return Object.fromEntries(keys.map((key) => {
    const value = outer.arrangement?.[key];
    if (typeof value === "string" || value?.point) return [key, value];
    return [key, { ...value, out: (value?.out ?? 0) + OUTSIDE_M }];
  }));
}

/** The pieces a key or id belongs to: a drawn piece's id, or `<id>-pair` for its second cut. */
const pieceOfKey = (key: string) => key.replace(/-pair$/, "");

/**
 * A garment with pieces dressed last (`FreePiece.dressedLast`) as two garments: `inner`, everything else, and `outer`, the
 * flagged drawn pieces alone, to be put on over the inner one's finished cloth (as an outfit, D12), as CLO dresses a top over a
 * tee or a belt over a dress. A linked mirror (B7) follows its source's flag. A flagged piece sewn to one that is not stays in
 * the inner garment, with everything sewn to it. Undefined when nothing is dressed last or nothing would be left inside.
 */
export function dressedLastSplit(spec: GarmentSpec): { inner: GarmentSpec; outer: GarmentSpec } | undefined {
  const drawn = spec.freePieces ?? [];
  const sourceOf = (free: FreePiece) => (free.mirror ? drawn.find((piece) => piece.id === free.mirror!.of) ?? free : free);
  const outside = new Set<string>(drawn.filter((free) => sourceOf(free).dressedLast).map((free) => free.id));
  if (!outside.size) return undefined;
  const added = spec.seams?.added ?? [];
  const piecesOf = (seam: Seam) => [...seam.a, ...seam.b].map((side) => side.piece as string);
  // Sewn to an inner piece: inside too, until nothing changes. A linked mirror goes with its source.
  for (let changed = true; changed;) {
    changed = false;
    for (const seam of added) {
      const pieces = piecesOf(seam);
      if (!pieces.some((id) => outside.has(id)) || pieces.every((id) => outside.has(id))) continue;
      pieces.forEach((id) => outside.delete(id));
      changed = true;
    }
    for (const free of drawn) {
      if (!outside.has(free.id) || !free.mirror || outside.has(free.mirror.of)) continue;
      outside.delete(free.id);
      changed = true;
    }
  }
  const isInner = spec.isDrawnOnly ? drawn.some((free) => !outside.has(free.id)) : true;
  if (!outside.size || !isInner) return undefined;
  const isOut = (id: string) => outside.has(pieceOfKey(id));
  const keep = (wanted: boolean) => ({
    freePieces: drawn.filter((free) => outside.has(free.id) === wanted).map((free) => ({ ...free, dressedLast: undefined })),
    seams: { added: added.filter((seam) => piecesOf(seam).every((id) => outside.has(id) === wanted)), removed: wanted ? [] : spec.seams?.removed ?? [] },
    arrangement: spec.arrangement && Object.fromEntries(Object.entries(spec.arrangement).filter(([key]) => isOut(key) === wanted)),
    internalLines: spec.internalLines?.filter((line) => isOut(line.piece) === wanted),
  });
  const outer = { ...spec, ...keep(true), isDrawnOnly: true };
  return { inner: { ...spec, ...keep(false) }, outer: { ...outer, arrangement: startedOutside(outer) } };
}
