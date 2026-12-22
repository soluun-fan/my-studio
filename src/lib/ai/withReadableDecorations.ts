import { decorationsReadingSchema } from "./schema/decorationsReadingSchema";

/**
 * A reader's raw answer with only the decorations it named in the agreed words and boxes (D-82): one odd decoration must not cost
 * the whole reading, so it is dropped, and a box whose edges are the wrong way round is turned the right way.
 */
export function withReadableDecorations(answer: unknown): unknown {
  if (!answer || typeof answer !== "object" || !("decorations" in answer)) return answer;
  const { decorations, ...rest } = answer;
  if (!Array.isArray(decorations)) return rest;
  const kept = decorations.flatMap((decoration) => {
    const read = decorationsReadingSchema.safeParse([decoration]);
    const one = read.success ? read.data?.[0] : undefined;
    if (!one) return [];
    const { left, top, right, bottom } = one.box;
    const box = { left: Math.min(left, right), top: Math.min(top, bottom), right: Math.max(left, right), bottom: Math.max(top, bottom) };
    return box.right - box.left < 4 || box.bottom - box.top < 4 ? [] : [{ ...one, box }];
  });
  return { ...rest, decorations: kept.slice(0, 6) };
}
