import { Vector3 } from "three";
import type { PartPanel } from "@/types/garment";
import type { RingCurve } from "./ringCurve";
import { partDepthAt } from "./partDepthAt";
import { rippleTable, type Ripple } from "./rippleTable";

/** Cloth (m) to one wave of a gathered strip as it is laid out: a few steps of the coarsest mesh. */
const WAVE_CLOTH = 0.14;
/** Waves grow to their height over this far (m) from the seam. */
const GROWS_OVER = 0.04;
/** Most a flounce opens out from hanging straight (the sine of its angle). */
const WIDEST = 0.7;
/** Rows a part's waves are worked out in, seam to free edge. */
const ROWS = 24;

/** Where a part's cloth starts: `at(share, down)` round the ring and from the seam (0) to the free edge (1); `smooth` the same without its waves. */
export type PartSurface = { at: (share: number, down: number) => Vector3; smooth: (share: number, down: number) => Vector3; lengthAt: (down: number) => number };

/**
 * A part laid out from the seam it hangs from, unstretched and clear of the garment: a cone opened as far as its flare needs (or straight
 * out over the cloth below a waist or neckline), what it has more cloth than room for taken up in even waves. `parent`: the
 * surface whose free edge it is sewn to (a tier); else it starts on `curve`.
 */
export function partSurface({ cut, hang }: PartPanel, curve: RingCurve, axis: Vector3, parent?: PartSurface): PartSurface {
  const depth = cut.depth / 100, sewn = (cut.sewn * cut.panels) / 100, free = (cut.free * cut.panels) / 100;
  const start = parent ? parent.lengthAt(1) : curve.length;
  const outward = hang === "down" ? Math.min(WIDEST, Math.max(0, (free / sewn - 1) * start) / (2 * Math.PI * depth)) : 1;
  const downward = Math.sqrt(1 - outward ** 2);
  const lengthAt = (down: number) => start + 2 * Math.PI * depth * down * outward;
  // A sailor collar is not as deep all round (`partDepthAt`); every other part is.
  const deepAt = (share: number) => (cut.sailor ? partDepthAt(cut, share) / 100 : depth);
  const smooth = (share: number, down: number) => {
    const from = parent ? parent.smooth(share, 1) : curve.at(share), deep = deepAt(share);
    return from.addScaledVector(curve.out(share), deep * down * outward).addScaledVector(axis, deep * down * downward);
  };
  const rows: Ripple[] = Array.from({ length: ROWS + 1 }, (_, k) => rippleTable((sewn + ((free - sewn) * k) / ROWS) / lengthAt(k / ROWS)));
  const waves = Math.max(3, Math.round((sewn + free) / 2 / WAVE_CLOTH));
  const at = (share: number, down: number) => {
    const deep = deepAt(share), grown = Math.min(1, (down * deep) / Math.min(deep, GROWS_OVER)), base = smooth(share, down);
    const row = rows[Math.round(down * ROWS)], phase = share * waves, wave = Math.floor(phase), reached = row.at(phase - wave);
    const shifted = smooth((wave + reached) / waves, down);
    // Square to the part's own surface, always on its outer side.
    const across = curve.out(share).multiplyScalar(downward).addScaledVector(axis, -outward);
    const height = (row.rise * lengthAt(down)) / waves;
    const waved = shifted.addScaledVector(across, height * (1 - Math.cos(2 * Math.PI * reached)));
    const seam = parent ? parent.at(share, 1).sub(parent.smooth(share, 1)) : new Vector3();
    return base.add(seam).multiplyScalar(1 - grown).addScaledVector(waved, grown);
  };
  return { at, smooth, lengthAt };
}
