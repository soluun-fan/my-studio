import type { Dictionary } from "@/types/i18n";
import type { SewingStep, StyleOptions } from "@/types/pattern";

/**
 * The order a casual jacket is sewn in (D-60): body and sleeves flat, sides closed, ribs on, then the straps or zip down the open
 * front, the neck finished over their tops, and the facings or the buttons last. Our own order; the book gives none.
 */
export function jacketSewingSteps({ closure, collar, hasPocket, hasCuffs }: StyleOptions, { steps, jacketSteps: t }: Pick<Dictionary["sewing"], "steps" | "jacketSteps">): SewingStep[] {
  const isZip = closure === "zip";
  return [
    t.prepare,
    ...(hasPocket ? [steps.pocket] : []),
    t.shoulders, t.sleeves, t.sides,
    ...(hasCuffs ? [t.ribs] : []),
    isZip ? t.zip : t.straps,
    collar === "hood" ? t.hood : collar && collar !== "henley" ? t.collar : t.band,
    isZip ? t.facings : t.buttons,
    ...(hasCuffs ? [] : [t.hem]),
  ];
}
