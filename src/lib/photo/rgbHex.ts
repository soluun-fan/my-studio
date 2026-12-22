/** An RGB colour (0–255 channels, fractions rounded) as a "#rrggbb" hex. */
export function rgbHex(rgb: readonly number[]): string {
  return `#${rgb.slice(0, 3).map((value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0")).join("")}`;
}
