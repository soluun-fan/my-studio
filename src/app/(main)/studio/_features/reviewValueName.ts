import type { Dictionary } from "@/types/i18n";
import type { ReviewField } from "@/types/photo";

/** A review field's value in words: a fabric by its feel (by name if it has none), a style or print by its studio name, a length in cm. */
export function reviewValueName(t: Dictionary, field: ReviewField, value: string | number): string {
  if (typeof value === "number") return `${Math.round(value)} ${t.studio.measure.unit}`;
  const names: Partial<Record<ReviewField, Record<string, string>>> = {
    fit: t.studio.fitNames, neckline: t.studio.necklineNames, skirt: t.studio.customize.skirts, print: t.photo.review.prints, belt: t.studio.customize.sashes, sleeve: t.studio.customize.dressSleeves,
    trim: t.photo.review.trims, buttons: t.photo.review.knots, cuff: t.photo.review.cuffs, motif: t.photo.review.motifs,
    trimWidth: t.photo.review.trimWidths, beltKind: t.photo.review.beltKinds, sashPattern: t.photo.review.sashPatterns, lower: t.photo.review.lowers,
  };
  if (field === "fabric") {
    const feels: Record<string, string> = t.photo.review.feels, name = (t.studio.material.names as Record<string, string>)[value] ?? value;
    return feels[value] ?? name;
  }
  return names[field]?.[value] ?? value;
}
