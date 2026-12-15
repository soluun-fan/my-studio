import { FABRIC_TILE_MM } from "@/lib/constants";
import type { FabricSurface } from "@/types/fabric";
import { tileNoise } from "./tileNoise";

/** Noise with features `scale` mm across (every scale divides the 64 mm tile, so tiles meet without a seam). */
const noise = (u: number, v: number, scaleU: number, scaleV: number, seed: number) =>
  tileNoise(u / scaleU, v / scaleV, FABRIC_TILE_MM / scaleU, FABRIC_TILE_MM / scaleV, seed);

/** Crepe (chiffon, georgette): hard-twisted fine yarns kink the plain weave into a dry, pebbled surface. */
function crepe(u: number, v: number): FabricSurface {
  const pebble = 0.6 * noise(u, v, 0.5, 0.5, 71) + 0.4 * noise(u, v, 0.25, 0.25, 72);
  const grid = 0.5 + 0.25 * Math.cos((2 * Math.PI * u) / 0.25) + 0.25 * Math.cos((2 * Math.PI * v) / 0.25);
  return { height: 0.7 * pebble + 0.3 * grid, tone: 0.94 + 0.08 * (pebble - 0.5), weft: 0, rough: 0.85 + 0.15 * (1 - pebble) };
}

/** Grain leather (and its PU copies): a pebbled grain of small rounded cells parted by fine creases. */
function leather(u: number, v: number): FabricSurface {
  const cells = noise(u, v, 1, 1, 81), fine = noise(u, v, 0.25, 0.25, 82);
  const crease = Math.min(1, Math.abs(cells - 0.5) * 6);
  const height = 0.75 * crease + 0.25 * fine;
  return { height, tone: 0.92 + 0.08 * height + 0.04 * (noise(u, v, 8, 8, 83) - 0.5), weft: 0, rough: 0.75 + 0.25 * (1 - crease) };
}

/** Suede: a short, dense nap brushed up from the hide's flesh side; matt, with soft patches where the nap lies another way. */
function suede(u: number, v: number): FabricSurface {
  const nap = noise(u, v, 0.25, 0.25, 91), lie = noise(u, v, 8, 8, 92);
  return { height: 0.8 * nap + 0.2 * lie, tone: 0.9 + 0.12 * (lie - 0.5) + 0.05 * (nap - 0.5), weft: 0, rough: 1 };
}

const frac = (x: number) => x - Math.floor(x);
const smoothstep = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Corduroy: rounded wales of cut pile running with the warp, 8 to the inch (3.2 mm, 20 per tile), parted by bare grooves. */
function corduroy(u: number, v: number): FabricSurface {
  const across = frac(u / 3.2), wale = Math.sin(Math.PI * across) ** 0.7, fuzz = noise(u, v, 0.25, 0.25, 111);
  const groove = 1 - smoothstep(0.04, 0.12, Math.min(across, 1 - across));
  return { height: 0.85 * wale + 0.15 * fuzz, tone: (0.86 + 0.14 * wale) * (1 - 0.12 * groove), weft: 0, rough: 1 };
}

/** Velvet: a short, dense cut pile hides the weave; the pile lies a little differently in soft patches (its crush). */
function velvet(u: number, v: number): FabricSurface {
  const pile = noise(u, v, 0.25, 0.25, 121), crush = noise(u, v, 8, 16, 122);
  return { height: 0.5 + 0.15 * pile + 0.2 * (crush - 0.5), tone: 0.94 + 0.12 * (crush - 0.5), weft: 0, rough: 0.9 + 0.1 * pile };
}

/** Tulle: fine yarns knitted into a diamond net (1.6 mm across, 40 per tile); about two thirds of it is holes. */
function net(u: number, v: number): FabricSurface {
  const toLine = (s: number) => Math.min(frac(s), 1 - frac(s));
  const nearest = Math.min(toLine((u + v) / 1.6), toLine((u - v) / 1.6));
  const yarn = 1 - smoothstep(0.06, 0.1, nearest);
  return { height: yarn, tone: 0.9 + 0.1 * yarn, weft: 0, rough: 0.8, open: 1 - yarn };
}

/** Sports mesh: a warp-knit ground pierced by round holes 1.2 mm across on a 2 mm grid (a quarter of it open). */
function mesh(u: number, v: number): FabricSurface {
  const x = frac(u / 2) - 0.5, y = frac(v / 2) - 0.5, hole = 1 - smoothstep(0.27, 0.32, Math.hypot(x, y));
  const loops = 0.5 + 0.5 * Math.cos((2 * Math.PI * u) / 0.5) * Math.cos((2 * Math.PI * v) / 0.5);
  return { height: (1 - hole) * (0.6 + 0.4 * loops), tone: 0.92 + 0.08 * loops, weft: 0, rough: 0.85, open: hole };
}

const SURFACES = { crepe, leather, suede, corduroy, velvet, net, mesh };

/** Surfaces of the cloths added with the fabric library (plans F1, F8), at (u, v) mm on the tile (v along the grain). */
export function extraSurfaceAt(weave: keyof typeof SURFACES, u: number, v: number): FabricSurface {
  return SURFACES[weave](u, v);
}
