/** A pattern's colours while none has been picked: deep navy on pale cloth, off-white on dark cloth. */
const DARK = "#283552";
const PALE = "#f2f1ec";

/** A colour that stands out on cloth of this colour (#rrggbb). */
export function contrastingHex(hex: string): string {
  const [red, green, blue] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return 0.299 * red + 0.587 * green + 0.114 * blue > 140 ? DARK : PALE;
}
