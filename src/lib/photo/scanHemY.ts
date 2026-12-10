import type { PhotoPose } from "@/types/photo";

export type Pixels = { data: Uint8ClampedArray; width: number; height: number };

/** Where on the torso (share of the way from shoulders to hip joints) the garment's own colour is sampled: below the bust. */
const SAMPLE_BAND = [0.45, 0.6] as const;
/** Share of the hip span left off each side, where a hanging arm may stand in front of the garment. */
const SIDE_MARGIN = 0.2;
/** A plain garment: this share of the sampled band must be the garment's colour, or the scan gives way to the AI's box. */
const PLAIN_SHARE = 0.7;
/** A row is still garment while at least this share of it is the garment's colour. */
const ROW_SHARE = 0.5;
/** The hem is where this many rows running (share of the photo's height) are not the garment. */
const GAP_SHARE = 0.015;

/** Largest chromaticity gap that is still the garment: shading scales red, green and blue together, so a shadow keeps it; a beige tee and grey skin are 0.02 apart. */
const HUE_GAP = 0.012;

/** The same colour under shading: close in hue (chromaticity) and within a fold's shadow or a highlight in brightness. */
function isSameColour(data: Uint8ClampedArray, at: number, reference: readonly [number, number, number]): boolean {
  const sum = data[at] + data[at + 1] + data[at + 2] + 1, referenceSum = reference[0] + reference[1] + reference[2] + 1;
  const hueGap = Math.hypot(data[at] / sum - reference[0] / referenceSum, data[at + 1] / sum - reference[1] / referenceSum);
  const brightness = sum / referenceSum;
  return hueGap < HUE_GAP && brightness > 0.5 && brightness < 1.8;
}

function median(values: number[]): number {
  return values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

/**
 * The hem's height (pixels down the sampled picture), measured from pixels rather than the AI's box: the garment's colour is
 * sampled on the torso, then rows between the hips are followed down until they stop being that colour. The picture's last row
 * when the garment runs out of the frame; null when the garment is not one plain colour (a print), so its rows cannot be followed.
 * `pose` is in the sampled picture's pixels.
 */
export function scanHemY({ data, width, height }: Pixels, pose: PhotoPose): number | null {
  const shoulderY = (pose.shoulderL.y + pose.shoulderR.y) / 2, hipY = (pose.hipL.y + pose.hipR.y) / 2;
  const hipLeft = Math.min(pose.hipL.x, pose.hipR.x), hipRight = Math.max(pose.hipL.x, pose.hipR.x), span = hipRight - hipLeft;
  const x0 = Math.max(0, Math.round(hipLeft + span * SIDE_MARGIN)), x1 = Math.min(width - 1, Math.round(hipRight - span * SIDE_MARGIN));
  const [y0, y1] = SAMPLE_BAND.map((share) => Math.round(shoulderY + (hipY - shoulderY) * share));
  if (x1 - x0 < 2 || y1 <= y0 || y0 < 0 || y1 >= height) return null;

  const band: number[][] = [[], [], []];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let c = 0; c < 3; c++) band[c].push(data[(y * width + x) * 4 + c]);
  const reference = [median(band[0]), median(band[1]), median(band[2])] as const;
  const rowShare = (y: number) => {
    let same = 0;
    for (let x = x0; x <= x1; x++) if (isSameColour(data, (y * width + x) * 4, reference)) same++;
    return same / (x1 - x0 + 1);
  };
  let plain = 0;
  for (let y = y0; y <= y1; y++) plain += rowShare(y);
  if (plain / (y1 - y0 + 1) < PLAIN_SHARE) return null;

  const gap = Math.max(2, Math.round(height * GAP_SHARE));
  let missed = 0;
  for (let y = y1; y < height; y++) {
    missed = rowShare(y) >= ROW_SHARE ? 0 : missed + 1;
    if (missed >= gap) return y - gap + 1;
  }
  return height - 1;
}
