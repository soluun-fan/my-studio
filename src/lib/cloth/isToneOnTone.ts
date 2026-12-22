/** Two colours this close (sRGB 0–255 apart) are one dye whatever their hue. */
const NEAR = 48;
/** Or one dye seen in and out of the sheen: hues this close (degrees), each this saturated, at most this far apart in lightness. */
const SAME_HUE = { degrees: 15, saturation: 0.15, lightness: 0.3 };

const rgbOf = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
function hslOf(hex: string) {
  const [r, g, b] = rgbOf(hex), max = Math.max(r, g, b), min = Math.min(r, g, b), lightness = (max + min) / 2, range = max - min;
  if (range === 0) return { hue: 0, saturation: 0, lightness };
  const saturation = range / (1 - Math.abs(2 * lightness - 1));
  const sector = max === r ? ((g - b) / range) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { hue: (sector * 60 + 360) % 360, saturation, lightness };
}

/**
 * Whether a figure in `figure` on a `ground` is tone-on-tone (owner, 2026-12-23): the same dye, shown only by the weave's sheen, as
 * on brocade, jacquard or торго with woven flowers, where a photo measures the figure as a lighter shade of the ground's hue.
 */
export function isToneOnTone(ground: string, figure: string): boolean {
  const a = rgbOf(ground), b = rgbOf(figure);
  if (Math.hypot(...a.map((c, k) => (c - b[k]) * 255)) < NEAR) return true;
  const one = hslOf(ground), two = hslOf(figure), hueApart = Math.abs(((one.hue - two.hue + 540) % 360) - 180);
  return one.saturation > SAME_HUE.saturation && two.saturation > SAME_HUE.saturation && hueApart < SAME_HUE.degrees
    && Math.abs(one.lightness - two.lightness) < SAME_HUE.lightness;
}
