import type { ClayCloth, ClayHold } from "@/types/shaping";

/** The pieces that make a sleeve: its length and width are shaped on them alone. */
const SLEEVES = new Set(["sleeve", "cuff", "deelSleeve"]);
/** A girth is felt this far (m) above and below the place pressed, fading out: as a side seam reshaped from chest to hip. */
const GIRTH_BAND = 0.18;
/** A wider hem flares from this share of the garment's height above the hem; a longer garment stretches below this share from the top. */
const HEM_FLARE = 0.4, LENGTH_ANCHOR = 0.3;

const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

/** A sleeve mesh's top (its highest point), the way down it (unit, top to its farthest point), its length (m) and its middle. */
function sleeveAxis(from: Float32Array) {
  let top = 1;
  for (let i = 1; i < from.length; i += 3) if (from[i] > from[top]) top = i;
  const ax = from[top - 1], ay = from[top], az = from[top + 1];
  let far = 0, best = -1, mx = 0, my = 0, mz = 0;
  for (let i = 0; i < from.length; i += 3) {
    const d = (from[i] - ax) ** 2 + (from[i + 1] - ay) ** 2 + (from[i + 2] - az) ** 2;
    if (d > best) { best = d; far = i; }
    mx += from[i]; my += from[i + 1]; mz += from[i + 2];
  }
  const n = from.length / 3, length = Math.sqrt(best) || 1;
  const way = [(from[far] - ax) / length, (from[far + 1] - ay) / length, (from[far + 2] - az) / length];
  return { top: [ax, ay, az], way, length, middle: [mx / n, my / n, mz / n] };
}

/**
 * The cloth on screen as a clay drag would leave it (D-69), `changeCm` into the control: a preview, no physics, the drape follows.
 * It shows the change as the pattern makes it, all round and on both sides: a longer garment drops its hem (the lower part
 * stretched), a sleeve grows along itself, a girth swells evenly round the body at its height, a hem flares out from the hips
 * down, a sleeve end widens towards its hem. Round changes move the cloth out by the change over 2π (cm round to cm out).
 */
export function clayPreview(cloth: ClayCloth[], hold: ClayHold, changeCm: number): Float32Array[] {
  const { control, grab, top, bottom, middle: [cx, cz] } = hold, change = changeCm / 100, height = Math.max(top - bottom, 1e-3);
  const out = change / (2 * Math.PI);
  return cloth.map(({ pieceId, from }) => {
    const into = Float32Array.from(from), isSleeve = SLEEVES.has(pieceId);
    if (control.kind === "sleeve" || control.kind === "sleeveWidth") {
      if (!isSleeve) return into;
      const { top: a, way, length, middle } = sleeveAxis(from);
      for (let i = 0; i < from.length; i += 3) {
        const along = ((from[i] - a[0]) * way[0] + (from[i + 1] - a[1]) * way[1] + (from[i + 2] - a[2]) * way[2]) / length;
        const t = Math.min(1, Math.max(0, along));
        if (control.kind === "sleeve") { for (let k = 0; k < 3; k++) into[i + k] += way[k] * change * t; continue; }
        // Out from the sleeve's own middle line, more towards its end.
        const rel = [from[i] - middle[0], from[i + 1] - middle[1], from[i + 2] - middle[2]];
        const on = rel[0] * way[0] + rel[1] * way[1] + rel[2] * way[2];
        const radial = [rel[0] - on * way[0], rel[1] - on * way[1], rel[2] - on * way[2]], size = Math.hypot(...radial) || 1;
        for (let k = 0; k < 3; k++) into[i + k] += (radial[k] / size) * out * t * t;
      }
      return into;
    }
    if (isSleeve) return into;
    const anchor = top - LENGTH_ANCHOR * height, flareTop = bottom + HEM_FLARE * height;
    for (let i = 0; i < from.length; i += 3) {
      const y = from[i + 1];
      if (control.kind === "length") { into[i + 1] -= change * smooth((anchor - y) / Math.max(anchor - bottom, 1e-3)); continue; }
      const weight = control.kind === "girth" ? smooth(1 - Math.abs(y - grab[1]) / GIRTH_BAND) : smooth((flareTop - y) / (flareTop - bottom)) ** 2;
      if (weight === 0) continue;
      const dx = from[i] - cx, dz = from[i + 2] - cz, size = Math.hypot(dx, dz) || 1;
      into[i] += (dx / size) * out * weight;
      into[i + 2] += (dz / size) * out * weight;
    }
    return into;
  });
}
