import type { TorsoProfile } from "@/types/garment3d";

/** Wrapped angle difference in (−PI, PI]. */
const angleBetween = (from: number, to: number) => {
  const turn = (to - from) % (2 * Math.PI);
  return turn > Math.PI ? turn - 2 * Math.PI : turn <= -Math.PI ? turn + 2 * Math.PI : turn;
};

/** How far (m) the mannequin's anatomy (bust, chest muscle, shoulder blades) stands out from its cross-section at (theta, y). */
export function reliefAt(profile: TorsoProfile, theta: number, y: number): number {
  if (!profile.relief) return 0;
  let height = 0;
  for (const bump of profile.relief) {
    const dy = y - bump.y;
    const around = angleBetween(bump.theta, theta) / bump.spread;
    const along = dy / (dy > 0 ? bump.up : bump.down);
    const fade = around * around + along * along;
    if (fade < 9) height += bump.height * Math.exp(-fade);
  }
  return height;
}
