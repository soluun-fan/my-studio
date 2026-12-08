import type { Surface } from "@/types/mannequin";
import { closeRim } from "./closeRim";
import { extendRim } from "./extendRim";
import { smoothSurface } from "./smoothSurface";
import { sectionOutline } from "./sectionOutline";

/** Directions sampled round each section, and the number of waves kept: enough for a skull and jaw, too few for a face. */
const DIRECTIONS = 48;
const WAVES = 2;
/** Height (m) between the head's sections, and how often they are evened out with the ones above and below. */
const STEP = 0.005;
const EVENING = 40;
const ROWS = 48;
/** The top of the skull (m), from its widest level up, is a plain dome. */
const DOME = 0.07;
const SMOOTHING = 30;
const smooth = (t: number) => { const s = Math.min(1, Math.max(0, t)); return s * s * (3 - 2 * s); };

/** A section as numbers that can be mixed: its centre (x, z), then a cosine and a sine for each wave of its radius. */
function wavesOf({ x, z, radius }: NonNullable<ReturnType<typeof sectionOutline>>): number[] {
  const waves = [x, z, ...Array<number>((WAVES + 1) * 2).fill(0)];
  for (let k = 0; k < DIRECTIONS; k++) {
    const angle = (k / DIRECTIONS) * 2 * Math.PI, r = radius(angle);
    for (let n = 0; n <= WAVES; n++) {
      const scale = (n === 0 ? 1 : 2) / DIRECTIONS;
      waves[2 + n * 2] += r * Math.cos(n * angle) * scale;
      waves[3 + n * 2] += r * Math.sin(n * angle) * scale;
    }
  }
  return waves;
}

/**
 * Puts a plain shop-mannequin head on a body cut at the neck: it follows the size and outline of the person's own head
 * (`whole`), section by section, without a face.
 */
export function buildHead(body: Surface, rim: number[], whole: Surface, crownY: number): Surface {
  const rimY = rim.map((point) => body.positions[point * 3 + 1]);
  const lowest = Math.min(...rimY);
  let sections: number[][] = [];
  for (let y = lowest; y < crownY - 0.001; y += STEP) {
    const outline = sectionOutline(whole.positions, whole.triangles, y);
    if (outline) sections.push(wavesOf(outline));
  }
  for (let pass = 0; pass < EVENING; pass++) {
    sections = sections.map((section, k) => {
      const below = sections[k - 1], above = sections[k + 1];
      return below && above ? section.map((value, i) => (below[i] + 2 * value + above[i]) / 4) : section;
    });
  }
  const domeY = crownY - DOME;
  const xs = rim.map((point) => body.positions[point * 3]), zs = rim.map((point) => body.positions[point * 3 + 2]);
  const middleX = (Math.min(...xs) + Math.max(...xs)) / 2, middleZ = (Math.min(...zs) + Math.max(...zs)) / 2;
  // Rim points are unevenly spaced; up the head the columns spread out evenly.
  const start = Math.atan2(xs[0] - middleX, zs[0] - middleZ);
  const turn = Math.sign(Math.sin(Math.atan2(xs[1] - middleX, zs[1] - middleZ) - start));
  const head = extendRim(body, rim, ROWS, ([x, y, z], column, row) => {
    const t = (row + 1) / ROWS;
    // Rows gather towards the crown, where the skull curves in.
    const height = y + (crownY - 0.002 - y) * Math.sin(t * (Math.PI / 2));
    const level = Math.min(sections.length - 1.001, (Math.min(height, domeY) - lowest) / STEP), k = Math.floor(level);
    const section = sections[k].map((value, i) => value + (sections[k + 1][i] - value) * (level - k));
    const even = start + (turn * column * 2 * Math.PI) / rim.length;
    const own = Math.atan2(x - middleX, z - middleZ);
    const angle = own + Math.atan2(Math.sin(even - own), Math.cos(even - own)) * smooth(t * 2);
    let radius = 0;
    for (let n = 0; n <= WAVES; n++) radius += section[2 + n * 2] * Math.cos(n * angle) + section[3 + n * 2] * Math.sin(n * angle);
    radius *= Math.sqrt(1 - Math.max(0, (height - domeY) / (crownY - domeY)) ** 2);
    const share = smooth(t * 4);
    return [x + (section[0] + radius * Math.sin(angle) - x) * share, height, z + (section[1] + radius * Math.cos(angle) - z) * share];
  });
  const { surface } = head, firstRow = body.parts.length;
  smoothSurface(surface.positions, surface.triangles, Float32Array.from(surface.parts, (_, v) => (v >= firstRow - rim.length ? 1 : 0)), SMOOTHING);
  return closeRim(surface, head.rim);
}
