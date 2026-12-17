/** Share of the darkest and of the lightest pixels left out when the relief is stretched: a few specks don't set the range. */
const CLIPPED = 0.02;
/** A picture of one tone has no relief: it stays mid-grey (flat to a bump map). */
const FLAT = 128;

/**
 * A relief (height) map from an uploaded fabric picture (plan F2, "a normal map from a print"): each pixel's brightness, light high
 * and dark low (yarn crests catch the light, the gaps between them are in shade), stretched over the whole range. Grey RGBA, opaque.
 */
export function reliefOfPixels(rgba: Uint8ClampedArray): Uint8ClampedArray<ArrayBuffer> {
  const count = rgba.length / 4;
  const light = new Uint8Array(count), histogram = new Uint32Array(256);
  for (let i = 0; i < count; i++) {
    // Rec. 709 luma of the sRGB values: what the eye reads as light and dark.
    light[i] = Math.round(0.2126 * rgba[i * 4] + 0.7152 * rgba[i * 4 + 1] + 0.0722 * rgba[i * 4 + 2]);
    histogram[light[i]]++;
  }
  const levelAt = (share: number) => {
    let seen = 0;
    for (let level = 0; level < 256; level++) { seen += histogram[level]; if (seen > share * count) return level; }
    return 255;
  };
  const low = levelAt(CLIPPED), high = levelAt(1 - CLIPPED);
  const relief = new Uint8ClampedArray(count * 4);
  for (let i = 0; i < count; i++) {
    const height = high > low ? ((light[i] - low) / (high - low)) * 255 : FLAT;
    relief.fill(height, i * 4, i * 4 + 3);
    relief[i * 4 + 3] = 255;
  }
  return relief;
}
