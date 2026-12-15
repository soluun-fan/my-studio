import type { AccentPlace, PhotoAccent } from "@/types/fabric";
import type { Pixels } from "@/types/photo";
import { accentPlace } from "./accentPlace";
import { colourClusters } from "./colourClusters";
import { isDistinctColour } from "./isDistinctColour";
import { isSkinColour } from "./isSkinColour";
import { patchCount } from "./patchCount";

type Box = { left: number; top: number; right: number; bottom: number };

/** RGB distance within which a pixel is the photo's background (the colour of its corners). */
const BACKGROUND_GAP = 45;
/** Share of the garment a second cloth must cover to count (a neckband is about 2 %): smaller is a button or a stray shadow. */
const MIN_SHARE = 0.015;
/**
 * Share it must cover where it sits. A fold's deep shadow (under the arms, inside a cuff) looks like dark cloth but covers about
 * 5 % (renders in public/models, 2026-12-15); two contrast sleeves or a panel cover far more.
 */
const MIN_SHARE_AT: Record<AccentPlace, number> = { neck: MIN_SHARE, waist: 0.03, sleeves: 0.08, body: 0.08 };
/** Patches of both cloths together from which the garment is a print (dots, stripes, checks) and not a trim. */
const PRINT_PATCHES = 8;

const hexOf = (rgb: number[]) => `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
const meanOf = (colours: number[][]) => [0, 1, 2].map((c) => colours.reduce((sum, colour) => sum + colour[c], 0) / colours.length);

/**
 * Plain or printed, and a second colour with where it sits, read from a photo's pixels inside the garment's box (thousandths of the
 * photo), in the browser, without AI. The background (the corners' colour) and bare skin are dropped, the rest grouped into
 * cloths (shading of one colour stays one cloth). Two cloths in many patches are a print; a second cloth in a few patches is a
 * trim or a panel (`accent`).
 */
export function photoPalette({ data, width, height }: Pixels, box: Box): { isPrinted: boolean; accent: PhotoAccent | null } {
  const plain = { isPrinted: false, accent: null };
  const rgbAt = (x: number, y: number) => [data[(y * width + x) * 4], data[(y * width + x) * 4 + 1], data[(y * width + x) * 4 + 2]];
  const x0 = Math.max(0, Math.round((box.left / 1000) * width)), x1 = Math.min(width, Math.round((box.right / 1000) * width));
  const y0 = Math.max(0, Math.round((box.top / 1000) * height)), y1 = Math.min(height, Math.round((box.bottom / 1000) * height));
  const boxWidth = x1 - x0, boxHeight = y1 - y0;
  if (boxWidth < 8 || boxHeight < 8) return plain;

  const corners = [[1, 1], [width - 2, 1], [1, height - 2], [width - 2, height - 2]].map(([x, y]) => rgbAt(x, y));
  const cells: { at: number; rgb: number[] }[] = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) cells.push({ at: (y - y0) * boxWidth + (x - x0), rgb: rgbAt(x, y) });
  const isBackground = (rgb: number[]) => corners.some((corner) => Math.hypot(rgb[0] - corner[0], rgb[1] - corner[1], rgb[2] - corner[2]) < BACKGROUND_GAP);
  const unlike = cells.filter(({ rgb }) => !isBackground(rgb));
  const cloth = unlike.length > cells.length * 0.15 ? unlike : cells;
  const bare = cloth.filter(({ rgb }) => !isSkinColour(rgb));
  const garment = bare.length > cloth.length * 0.5 ? bare : cloth;
  if (garment.length < 50) return plain;

  const { centres, sizes, groupOf } = colourClusters(garment.map(({ rgb }) => rgb), 4);
  const main = sizes.indexOf(Math.max(...sizes));
  const others = centres.map((_, k) => k).filter((k) => k !== main && sizes[k] > 0 && isDistinctColour(centres[k], centres[main]));
  const second = others.sort((a, b) => sizes[b] - sizes[a])[0];
  if (second === undefined) return plain;
  const isSecond = (k: number) => k === second || (others.includes(k) && !isDistinctColour(centres[k], centres[second]));
  const secondCells = garment.filter((_, i) => isSecond(groupOf[i]));
  if (secondCells.length < garment.length * MIN_SHARE) return plain;

  const mainMarks = new Uint8Array(boxWidth * boxHeight), secondMarks = new Uint8Array(boxWidth * boxHeight);
  garment.forEach(({ at }, i) => {
    if (isSecond(groupOf[i])) secondMarks[at] = 1;
    else if (!others.includes(groupOf[i])) mainMarks[at] = 1;
  });
  const minCells = Math.max(3, Math.round(garment.length * 0.002));
  if (patchCount(mainMarks, boxWidth, minCells) + patchCount(secondMarks, boxWidth, minCells) >= PRINT_PATCHES) return { isPrinted: true, accent: null };
  const at = secondCells.map(({ at: cell }) => ({ x: ((cell % boxWidth) + 0.5) / boxWidth, y: (Math.floor(cell / boxWidth) + 0.5) / boxHeight }));
  const place = accentPlace(at);
  if (secondCells.length < garment.length * MIN_SHARE_AT[place]) return plain;
  return { isPrinted: false, accent: { hex: hexOf(meanOf(secondCells.map(({ rgb }) => rgb))), at: place } };
}
