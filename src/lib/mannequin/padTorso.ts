import { sectionOutline } from "./sectionOutline";

/** Height (m) between the sections the padding is measured at. */
const STEP = 0.006;

/**
 * Pads a body's torso the way a mannequin is padded: every point moves out towards a taut tape round its section, by the
 * share `amount` gives for it. Fills the small hollows of anatomy (navel, spine, seat) and leaves every girth as it was.
 */
export function padTorso(positions: Float64Array, triangles: ArrayLike<number>, fromY: number, toY: number, amount: (y: number) => number): void {
  const outlines = Array.from({ length: Math.ceil((toY - fromY) / STEP) + 1 }, (_, k) => sectionOutline(positions, triangles, fromY + k * STEP));
  for (const point of new Set(Array.from(triangles))) {
    const i = point * 3;
    const level = (positions[i + 1] - fromY) / STEP;
    const below = outlines[Math.floor(level)], above = outlines[Math.floor(level) + 1];
    const share = below && above ? amount(positions[i + 1]) : 0;
    if (!below || !above || share <= 0) continue;
    const t = level - Math.floor(level);
    const cx = below.x + (above.x - below.x) * t, cz = below.z + (above.z - below.z) * t;
    const dx = positions[i] - cx, dz = positions[i + 2] - cz;
    const angle = Math.atan2(dx, dz), now = Math.hypot(dx, dz);
    const taut = below.radius(angle) * (1 - t) + above.radius(angle) * t;
    if (now < 1e-6 || taut <= now) continue;
    const grow = 1 + (taut / now - 1) * share;
    positions[i] = cx + dx * grow;
    positions[i + 2] = cz + dz * grow;
  }
}
