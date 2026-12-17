import { DRAPE_SEWING_SECONDS } from "@/lib/constants";
import type { DrapeState } from "@/types/drape";
import { collideEdges } from "./collideEdges";
import { collidePoints } from "./collidePoints";
import { listNearEdges } from "./listNearEdges";
import { listNearPoints } from "./listNearPoints";

/**
 * Keeps cloth off cloth: points off triangles and edges off edges. Looks only at parts listed as near each other (Verlet 1967):
 * until one has moved half the spare room (`reach` − `distance`), it can meet no others. Those that have are looked up again.
 */
export function selfCollide(state: DrapeState) {
  const { positions: p, contact } = state, { builtAt, moved } = contact.near, { triangles } = contact;
  const farthest = ((contact.reach - contact.distance) / 2) ** 2;
  let isStale = false;
  for (let v = 0; v < moved.length; v++) {
    const i = v * 3, x = p[i] - builtAt[i], y = p[i + 1] - builtAt[i + 1], z = p[i + 2] - builtAt[i + 2];
    moved[v] = x * x + y * y + z * z > farthest ? 1 : 0;
    if (moved[v] === 0) continue;
    isStale = true;
    builtAt[i] = p[i]; builtAt[i + 1] = p[i + 1]; builtAt[i + 2] = p[i + 2];
  }
  if (isStale) {
    listNearPoints(triangles, contact);
    if (contact.isFirm) listNearEdges(contact);
  }
  // Layers (D3) hold from the end of sewing on: before, pieces still lie flat round the body, and a flat panel's outside is not
  // yet away from the body, so holding a higher layer on it would push that layer through it.
  const held = contact.layers && state.elapsed < DRAPE_SEWING_SECONDS ? { ...state, contact: { ...contact, layers: undefined } } : state;
  collidePoints(held);
  if (contact.isFirm) collideEdges(held);
}
