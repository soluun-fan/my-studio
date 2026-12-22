import { GRAPHIC } from "@/lib/graphics/graphicSettings";
import { decorationsReadingSchema } from "./schema/decorationsReadingSchema";

/** A box edge as a whole number on the 0–1000 grid; anything not a number stays as it is, to be turned down. */
const onGrid = (edge: unknown) => (typeof edge === "number" && Number.isFinite(edge) ? Math.min(1000, Math.max(0, Math.round(edge))) : edge);

/** One named decoration with its box's edges put on the grid (the asked schema has no bounds, D-86). */
function clamped(decoration: unknown): unknown {
  if (!decoration || typeof decoration !== "object" || !("box" in decoration)) return decoration;
  const { box } = decoration;
  if (!box || typeof box !== "object") return decoration;
  const edges = box as Record<string, unknown>;
  return { ...decoration, box: { left: onGrid(edges.left), top: onGrid(edges.top), right: onGrid(edges.right), bottom: onGrid(edges.bottom) } };
}

/**
 * A reader's raw answer with only the decorations it named in the agreed words and boxes (D-82): one odd decoration must not cost
 * the whole reading, so it is dropped; a box's edges are put on the 0–1000 grid and turned the right way round. No visible ceiling
 * (D-86): only `GRAPHIC.most`, the most graphics a design keeps, bounds a runaway list.
 */
export function withReadableDecorations(answer: unknown): unknown {
  if (!answer || typeof answer !== "object" || !("decorations" in answer)) return answer;
  const { decorations, ...rest } = answer;
  if (!Array.isArray(decorations)) return rest;
  const kept = decorations.flatMap((decoration) => {
    const read = decorationsReadingSchema.safeParse([clamped(decoration)]);
    const one = read.success ? read.data?.[0] : undefined;
    if (!one) return [];
    const { left, top, right, bottom } = one.box;
    const box = { left: Math.min(left, right), top: Math.min(top, bottom), right: Math.max(left, right), bottom: Math.max(top, bottom) };
    return box.right - box.left < 4 || box.bottom - box.top < 4 ? [] : [{ ...one, box }];
  });
  return { ...rest, decorations: kept.slice(0, GRAPHIC.most) };
}
