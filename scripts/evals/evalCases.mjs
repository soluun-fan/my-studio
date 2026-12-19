// The rendered eval set's cases (docs/research/photo-accuracy-plan.md E0): a seeded spread over every option the studio can draft
// today, so each field (kind, fit, neckline, skirt, length, sleeve, fabric, print) is scored on many pictures, not ten. The same
// seed always gives the same cases. COUNT=<n> changes how many (default 120).

const FITS = ["slim", "regular", "oversized"];
const NECKLINES = ["crew", "vneck", "scoop", "square", "boat", "offShoulder"];
const SKIRTS = ["straight", "flared", "gathered"];
const FABRICS = ["jersey", "poplin", "linen", "denim", "wool", "silk", "satin"];
const PRINTS = ["plain", "plain", "plain", "stripes", "gingham", "dots", "tartan"];
/** Length (cm) range per kind and, for tops, the sleeve range: inside what the studio link accepts. */
const KINDS = {
  tee: { length: [55, 85], sleeve: [16, 60], hasNeckline: true },
  dress: { length: [85, 120], sleeve: [16, 22], hasNeckline: true, hasSkirt: true },
  skirt: { length: [45, 90] },
  pants: { length: [92, 104] },
};
const KIND_SHARE = ["tee", "tee", "tee", "dress", "dress", "skirt", "pants"];

/** Mulberry32: a small seeded generator, so the set is the same on every machine. */
function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function evalCases(count = Number(process.env.COUNT ?? 120), seed = 20261220) {
  const random = seeded(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const between = ([low, high]) => Math.round(low + random() * (high - low));
  return Array.from({ length: count }, (_, k) => {
    const garment = KIND_SHARE[k % KIND_SHARE.length], kind = KINDS[garment];
    return {
      garment,
      fit: pick(FITS),
      neckline: kind.hasNeckline ? pick(NECKLINES) : "crew",
      skirt: kind.hasSkirt ? pick(SKIRTS) : undefined,
      length: between(kind.length),
      sleeve: kind.sleeve ? between(kind.sleeve) : undefined,
      fabric: pick(FABRICS),
      print: pick(PRINTS),
    };
  });
}
