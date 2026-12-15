import { FABRIC_TILE_MM } from "@/lib/constants";
import type { FabricSurface, FabricWeave } from "@/types/fabric";
import { extraSurfaceAt } from "./extraSurfaceAt";
import { tileNoise } from "./tileNoise";

const frac = (x: number) => x - Math.floor(x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smoothstep = (from: number, to: number, x: number) => { const t = clamp01((x - from) / (to - from)); return t * t * (3 - 2 * t); };
/** Noise with features `scaleU` × `scaleV` mm across (u across the grain, v along it). */
const noise = (u: number, v: number, scaleU: number, scaleV: number, seed: number) =>
  tileNoise(u / scaleU, v / scaleV, FABRIC_TILE_MM / scaleU, FABRIC_TILE_MM / scaleV, seed);
/** Random number per yarn, repeating with the tile. */
const yarnRandom = (index: number, pitch: number, seed: number) => tileNoise(index, 0, FABRIC_TILE_MM / pitch, 1, seed);
/** Round yarn cross-section: 1 on the yarn's centre line, 0 at its edge (`half` = half width as a cell fraction). */
const yarnProfile = (offset: number, half: number) => Math.sqrt(Math.max(0, 1 - (offset / half) ** 2));

/** Single jersey (and 1×1 rib): columns of V-shaped loops, heathered yarn, faint course-to-course barré. */
function knit(u: number, v: number, isRib: boolean): FabricSurface {
  const wale = isRib ? 1.28 : 0.8;
  const course = isRib ? 0.8 : 1;
  const column = Math.floor(u / wale);
  const across = frac(u / wale);
  const down = frac(v / course);
  const spread = 0.1 + 0.2 * (1 - down);
  const leg = Math.min(Math.abs(across - 0.5 + spread), Math.abs(across - 0.5 - spread));
  let height = Math.exp(-((leg / 0.12) ** 2)) * (0.65 + 0.35 * Math.sin(Math.PI * down));
  const fleck = noise(u, v, 0.25, 0.5, 11);
  let tone = 0.84 + 0.16 * height + 0.12 * (fleck - 0.5) + 0.012 * (noise(u, v, 8, 8, 12) - 0.5)
    + 0.012 * (yarnRandom(Math.floor(v / course), course, 13) - 0.5);
  if (isRib && column % 2 === 1) { height *= 0.3; tone *= 0.8; }
  return { height, tone, weft: 0, rough: 0.85 + 0.15 * (1 - height) };
}

/**
 * Plain weave (linen, silk): warp and weft alternate over and under. Each yarn's thickness varies along its length
 * (slubs: thicker, paler stretches) and each yarn is dyed a little differently, the streaky look that marks linen.
 */
function plainWeave(u: number, v: number, pitch: number, variation: number, slubs: number): FabricSurface {
  const warp = Math.floor(u / pitch);
  const weft = Math.floor(v / pitch);
  const across = frac(u / pitch);
  const down = frac(v / pitch);
  const warpSlub = slubs * smoothstep(0.6, 0.85, tileNoise(warp, v / 8, FABRIC_TILE_MM / pitch, FABRIC_TILE_MM / 8, 21));
  const weftSlub = slubs * smoothstep(0.6, 0.85, tileNoise(weft, u / 16, FABRIC_TILE_MM / pitch, FABRIC_TILE_MM / 16, 22));
  const isWarpUp = (warp + weft) % 2 === 0;
  const slub = isWarpUp ? warpSlub : weftSlub;
  const half = 0.36 * (1 + 0.5 * slub);
  const profile = isWarpUp ? yarnProfile(across - 0.5, half) : yarnProfile(down - 0.5, half);
  const arch = Math.sin(Math.PI * (isWarpUp ? down : across)) ** 0.5;
  const height = profile * (0.55 + 0.45 * arch) * (1 + 0.4 * slub);
  const dye = yarnRandom(isWarpUp ? warp : weft, pitch, isWarpUp ? 23 : 24) - 0.5;
  const band = noise(u, v, 4, 32, 25) - 0.5;
  const tone = (0.8 + 0.2 * profile) * (1 + variation * dye + 0.6 * variation * band + 0.1 * slub);
  return { height: clamp01(height), tone, weft: 0, rough: 0.8 + 0.2 * (1 - profile) };
}

/** Poplin: very fine warp packed over a slightly coarser weft, so the surface shows fine crosswise ribs. */
function poplin(u: number, v: number): FabricSurface {
  const rib = 0.5 + 0.5 * Math.cos((2 * Math.PI * v) / 0.4);
  const ends = 0.5 + 0.5 * Math.cos((2 * Math.PI * u) / 0.25);
  const height = 0.25 + 0.5 * rib + 0.25 * ends * rib;
  const tone = 0.93 + 0.07 * height + 0.03 * (noise(u, v, 4, 4, 31) - 0.5);
  return { height, tone, weft: 0, rough: 0.85 + 0.15 * (1 - height) };
}

/**
 * 3/1 right-hand twill (denim): each indigo warp yarn floats over three picks and under one, the tie-down stepping one
 * yarn per pick, so float after float lines up into continuous diagonal ridges rising to the right. Thread counts are
 * denim's usual 25 ends × 15 picks per cm (63 × 38 per inch), which sets the twill line at atan(25 / 15) ≈ 59°. The ridge is drawn as one smooth band across the warp yarns rather than
 * yarn by yarn, which broke it into separate dashes like a basket weave. The undyed weft shows as pale flecks in the
 * valley between ridges (where it passes over), and ring-dyed warp pales along slubs and on worn crests.
 */
function twill(u: number, v: number): FabricSurface {
  // Both pitches divide the tile evenly (160 ends, 96 picks), so the weave has no seam where tiles meet.
  const warpPitch = FABRIC_TILE_MM / 160;
  const pickPitch = FABRIC_TILE_MM / 96;
  const warp = Math.floor(u / warpPitch);
  const across = frac(u / warpPitch);
  // Position along the 4-pick repeat, constant along a twill line (v grows down the cloth, so the line rises rightward).
  const phase = frac((u / warpPitch + v / pickPitch) / 4);
  // Float: one smooth arch over three picks; tie-down: the quarter where the warp dips under and the weft shows.
  const float = phase < 0.25 ? 0 : Math.sin((Math.PI * (phase - 0.25)) / 0.75) ** 0.6;
  const tie = Math.exp(-((((phase < 0.6 ? phase : phase - 1) - 0.12) / 0.09) ** 2));
  const yarn = yarnProfile(across - 0.5, 0.5);
  const dye = yarnRandom(warp, warpPitch, 42) - 0.5;
  const slub = smoothstep(0.62, 0.9, tileNoise(warp, v / 4, FABRIC_TILE_MM / warpPitch, FABRIC_TILE_MM / 4, 41));
  // Soft, irregular streaks along the warp at two widths (one even width repeated with the tile read as bands). Every
  // noise scale divides the tile, or the noise would not wrap and each tile edge would show as a seam.
  const streak = 0.05 * (noise(u, v, 2, 16, 43) - 0.5) + 0.06 * (noise(u, v, 8, 32, 45) - 0.5);
  const speck = smoothstep(0.8, 0.97, noise(u, v, 0.25, 0.5, 44));
  const height = (0.25 + 0.75 * float) * (0.78 + 0.22 * yarn);
  const tone = (0.82 + 0.18 * height) * (1 + 0.14 * dye + streak);
  // Weft dashes in the tie-down valley (one per warp end, so the line is broken only where the ends part), and the white
  // core showing on a few worn crests and along slubs.
  const weft = Math.min(1, 0.8 * tie * yarnProfile(across - 0.5, 0.46) + 0.06 * (1 - yarn) + 0.25 * speck * float + 0.15 * slub * float);
  return { height: clamp01(height), tone, weft, rough: 0.9 + 0.1 * (1 - height) };
}

/** Wool flannel: a brushed nap hides the weave; fuzzy height and a mottled heather of lighter and darker fibres. */
function flannel(u: number, v: number): FabricSurface {
  const fuzz = 0.6 * noise(u, v, 0.25, 0.25, 51) + 0.4 * noise(u, v, 1, 1, 52);
  const weave = 0.5 + 0.5 * Math.cos((2 * Math.PI * (u + v)) / 1.6);
  const fibre = noise(u, v, 0.25, 1, 53);
  const fleck = fibre > 0.8 ? 0.14 : fibre < 0.18 ? -0.14 : 0;
  const tone = 0.9 + 0.14 * (noise(u, v, 2, 2, 54) - 0.5) + 0.06 * (noise(u, v, 16, 16, 55) - 0.5) + fleck + 0.04 * weave;
  return { height: 0.75 * fuzz + 0.25 * weave, tone, weft: 0, rough: 1 };
}

/** 5-end satin: long smooth warp floats, tied down once every five picks at staggered points. */
function satin(u: number, v: number): FabricSurface {
  const pitch = 0.4;
  const warp = Math.floor(u / pitch);
  const pick = Math.floor(v / pitch);
  const isTie = (((pick - 2 * warp) % 5) + 5) % 5 === 0;
  const profile = yarnProfile(frac(u / pitch) - 0.5, 0.5);
  const height = profile * (isTie ? 0.85 : 1);
  return { height, tone: 0.97 + 0.03 * height, weft: 0, rough: isTie ? 0.9 : 0.7 + 0.3 * (1 - profile) };
}

/** Height, tone, weft show-through and roughness of a fabric at (u, v) mm on the tile (v runs along the grain). */
export function fabricSurfaceAt(weave: FabricWeave, u: number, v: number): FabricSurface {
  if (weave === "knit" || weave === "rib") return knit(u, v, weave === "rib");
  if (weave === "poplin") return poplin(u, v);
  if (weave === "linen") return plainWeave(u, v, 0.64, 0.14, 1);
  if (weave === "silk") return plainWeave(u, v, 0.2, 0.03, 0.35);
  if (weave === "twill") return twill(u, v);
  if (weave === "flannel") return flannel(u, v);
  if (weave === "satin") return satin(u, v);
  return extraSurfaceAt(weave, u, v);
}
