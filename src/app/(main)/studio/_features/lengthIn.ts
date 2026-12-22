/** Centimetres in an inch. */
const CM_PER_INCH = 2.54;

/** A length (cm) as the studio shows it: "12.3 cm", or in inches "4.84 in" (two decimals); `names` are the units in the reader's language ("см"). */
export function lengthIn(cm: number, units: "cm" | "in", digits = 1, names: { cm: string; in: string } = { cm: "cm", in: "in" }): string {
  return units === "in" ? `${(cm / CM_PER_INCH).toFixed(2)} ${names.in}` : `${cm.toFixed(digits)} ${names.cm}`;
}
