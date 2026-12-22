import type { AddedPartId, BindingCut, KnotCut, PartLook } from "@/types/addedPart";
import type { PieceDraft } from "@/types/pattern";

/**
 * A bias strip of an ornament as a pattern piece (D-71): `length` × `cut.cutWidth` cm, its cut line its outline (the width already holds
 * every turn, so it takes no seam allowance), the straight grain at 45° across it, cut `cut.strips` times. Its fold lines are dashed:
 * a binding's at each quarter of its width, a tube's down its middle.
 */
export function draftOrnamentStrip(id: AddedPartId, name: string | undefined, cut: BindingCut | KnotCut, look: PartLook): PieceDraft {
  const { length, cutWidth: width, strips } = cut;
  const folds = cut.kind === "binding" ? [0.25, 0.5, 0.75] : [0.5];
  const grain = Math.min(width * 0.8, length * 0.4);
  return {
    id, look, part: cut, cut: "single", ...(name && { name }), ...(strips > 1 && { copies: strips }),
    start: { x: 0, y: 0 },
    outline: [
      { kind: "line", to: { x: length, y: 0 }, edge: "sewn" },
      { kind: "line", to: { x: length, y: width }, edge: "end" },
      { kind: "line", to: { x: 0, y: width }, edge: "free" },
      { kind: "line", to: { x: 0, y: 0 }, edge: "start" },
    ],
    notches: [],
    guides: folds.map((share) => ({ from: { x: 0, y: width * share }, to: { x: length, y: width * share } })),
    grainline: { from: { x: length * 0.12, y: width * 0.5 + grain / 2 }, to: { x: length * 0.12 + grain, y: width * 0.5 - grain / 2 } },
    labelAt: { x: length * 0.3, y: width * 0.5 },
    dimensions: [
      { from: { x: 0, y: width }, to: { x: length, y: width }, kind: "bandLength", value: length, offset: -2 },
      { from: { x: length, y: 0 }, to: { x: length, y: width }, kind: "bandWidth", value: width, offset: 2.2 },
    ],
  };
}
