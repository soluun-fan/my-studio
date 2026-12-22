import type { Dictionary } from "@/types/i18n";
import type { SewingStep, StyleOptions } from "@/types/pattern";

/**
 * A skirt's sewing order: as drafted the plain order; a gathered skirt (D-79) gathers its top before the band goes on; a half or
 * full circle hangs 24 h and is levelled, then takes a narrow hem (GEO, skirt-and-dress.md §6: "hang 24 h, then level the hem").
 */
export function skirtSewingSteps({ skirt }: Pick<StyleOptions, "skirt">, text: Dictionary["sewing"]): readonly SewingStep[] {
  const plain = text.kindSteps.skirt, shape = text.skirtShapeSteps;
  if (skirt === "gathered") return [...plain.slice(0, 3), shape.gather, ...plain.slice(3)];
  if (skirt === "flared" || skirt === "circle") return [...plain.slice(0, -1), shape.level, shape.hemNarrow];
  return plain;
}
