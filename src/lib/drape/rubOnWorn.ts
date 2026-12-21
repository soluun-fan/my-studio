import type { DrapeState } from "@/types/drape";
import { FORM_FRICTION } from "./formFriction";

/**
 * Coulomb friction of a point against cloth worn underneath (D-63), which never moves: once the point has been pushed `depth` (m) off it
 * along the unit normal (nx, ny, nz), its slide across that cloth this substep is undone while under the fabric's static friction ×
 * `depth`, and slowed by its kinetic friction × `depth` past it (as the body's `rub`, Macklin et al. 2014). Only for pieces that grip
 * (`PieceContact.grip`): without it a soft sash over a tee slid off the waist to the hips, as cloth on cloth only ever pushes. For every
 * piece it rolled the snug elastic belt over on itself (28 crossings), so it is not the default.
 */
export function rubOnWorn({ positions: p, previous: q, friction }: DrapeState, v: number, nx: number, ny: number, nz: number, depth: number) {
  const i = v * 3;
  const mx = p[i] - q[i], my = p[i + 1] - q[i + 1], mz = p[i + 2] - q[i + 2];
  const along = mx * nx + my * ny + mz * nz;
  const tx = mx - along * nx, ty = my - along * ny, tz = mz - along * nz;
  const slide = Math.sqrt(tx * tx + ty * ty + tz * tz);
  if (slide < 1e-12) return;
  const held = friction ? friction.static[v] : FORM_FRICTION.body, sliding = friction ? friction.kinetic[v] : FORM_FRICTION.body;
  const keep = slide < held * depth ? 1 : Math.min(1, (sliding * depth) / slide);
  p[i] -= tx * keep; p[i + 1] -= ty * keep; p[i + 2] -= tz * keep;
}
