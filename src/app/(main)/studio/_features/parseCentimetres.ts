/** Reads a typed measurement ("96", "96,5", " 96.5 ") as a number rounded to 0.5 cm; null when it is not a number. */
export function parseCentimetres(text: string): number | null {
  const trimmed = text.replace(",", ".").trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? Math.round(value * 2) / 2 : null;
}
