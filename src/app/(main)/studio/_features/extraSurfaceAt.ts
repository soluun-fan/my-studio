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

const SURFACES = { crepe, leather, suede };

/** Surfaces of the cloths added with the fabric library (plan F1), at (u, v) mm on the tile (v along the grain). */
export function extraSurfaceAt(weave: keyof typeof SURFACES, u: number, v: number): FabricSurface {
  return SURFACES[weave](u, v);
}
