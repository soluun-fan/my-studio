import { FIGURE } from "@/lib/constants";
import type { Figure, Relief, TorsoProfile } from "@/types/garment3d";
import { ellipseDepth } from "./ellipseDepth";
import { torsoEllipseAt } from "./torsoEllipseAt";

/** A pair of mirrored bumps `apart` m either side of the front (or back) centre line, `width` m across each. */
function pair(profile: TorsoProfile, y: number, apart: number, width: number, facing: 0 | 1, bump: Omit<Relief, "theta" | "y" | "spread">): Relief[] {
  const { a } = torsoEllipseAt(profile, y);
  const theta = Math.asin(Math.min(0.9, apart / a));
  // Across the front, x = a·sin(theta), so `width` metres of x span width / (a·cos(theta)) radians.
  const spread = width / (a * Math.cos(theta));
  return [1, -1].map((side) => ({ ...bump, theta: facing * Math.PI + side * theta, y, spread }));
}

/**
 * Height of a mirrored pair of bumps at ±theta that brings their fullest points `ahead` m in front of the centre front
 * between them at height y. The bust points sit well round the chest's curve, which has already fallen back from the
 * centre line there, and both bumps' tails also lift the centre (the cleavage), so neither may be ignored.
 */
function reliefToStandAhead(profile: TorsoProfile, theta: number, spread: number, y: number, ahead: number): number {
  const ellipse = torsoEllipseAt(profile, y);
  const depth = ellipseDepth(ellipse, 1);
  const nx = Math.sin(theta) / ellipse.a, nz = Math.cos(theta) / depth;
  const forward = nz / Math.hypot(nx, nz);
  const atCentre = 2 * Math.exp(-((theta / spread) ** 2));
  return (depth * (1 - Math.cos(theta)) + ahead) / Math.max(0.3, forward - atCentre);
}

/**
 * The mannequin's anatomy over its cross-sections: the female figure's bust, the male body's chest muscles, and the
 * shoulder blades of an anatomical body (a dress form's back is smooth). Sizes scale with the chest girth; the bust is
 * set by how far its fullest points stand ahead of the centre front.
 */
export function figureRelief(profile: TorsoProfile, figure: Figure, chestCm: number): Relief[] {
  const shape = FIGURE[figure.gender];
  const scale = chestCm / 96;
  const relief: Relief[] = [];
  if (shape.bust > 0) {
    const bustY = profile.armpitY - shape.bustDrop;
    const breasts = pair(profile, bustY, shape.bustApart * scale, 0.045 * scale, 0, { height: 0, up: 0.075 * scale, down: 0.036 * scale });
    relief.push(...breasts.map((breast) => ({ ...breast, height: reliefToStandAhead(profile, breast.theta, breast.spread, bustY, shape.bust * scale) })));
  }
  if (figure.kind === "body" && shape.pecs > 0) {
    relief.push(...pair(profile, profile.armpitY - shape.bustDrop + 0.02, 0.07 * scale, 0.07 * scale, 0, { height: shape.pecs * scale, up: 0.05, down: 0.025 }));
  }
  if (figure.kind === "body") {
    relief.push(...pair(profile, profile.armpitY + 0.015, 0.075 * scale, 0.055 * scale, 1, { height: shape.blades * scale, up: 0.06, down: 0.05 }));
  }
  return relief;
}
