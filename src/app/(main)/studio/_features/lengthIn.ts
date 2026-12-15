/** Centimetres in an inch. */
const CM_PER_INCH = 2.54;

/** A length (cm) as the studio shows it: "12.3 cm", or in inches "4.84 in" (two decimals). */
export function lengthIn(cm: number, units: "cm" | "in", digits = 1): string {
  return units === "in" ? `${(cm / CM_PER_INCH).toFixed(2)} in` : `${cm.toFixed(digits)} cm`;
}
