/** Centimetres in an inch. */
const CM_PER_INCH = 2.54;

/** A length (cm) as a number in the studio's units, without the unit: "12.3", or in inches "4.84" (two decimals). */
export function lengthValue(cm: number, units: "cm" | "in", digits = 1): string {
  return units === "in" ? (cm / CM_PER_INCH).toFixed(2) : cm.toFixed(digits);
}
