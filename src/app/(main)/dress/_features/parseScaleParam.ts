export type SheetScale = "fit" | "true";

/** `?scale=true` draws at 1:1 in mm; anything else fits the sheet to the screen for viewing. */
export function parseScaleParam(value: string | string[] | undefined): SheetScale {
  return value === "true" ? "true" : "fit";
}
