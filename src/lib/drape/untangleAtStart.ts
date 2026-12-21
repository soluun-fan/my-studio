import type { DrapeState } from "@/types/drape";
import { hashTriangles } from "./hashTriangles";
import { startFirmContact } from "./startFirmContact";
import { untangle } from "./untangle";

/** Most rounds of freeing spent before the first step; the 58 cm cuffed sleeve needed 17. */
const MOST_ROUNDS = 100;

/**
 * Cloth cut finer from a draped coarse cloth (`refineDrape`) can start through itself where the coarse cloth lay in tight folds (a
 * gathered sleeve over its cuff, the underarm): the fine points carried over lie on the coarse triangles and cut the folds' corners.
 * Left to the drape, it stays tangled, so contact never turns firm and the folds pass through each other (58 cm cuffed sleeve: 52
 * crossings at the start, 54 at the end). Here those crossings are freed before the first step (`untangle`, nothing else moving) and
 * contact is firm from then on, as the coarse cloth's was. Cloth that starts free is not touched: its drape is unchanged to the bit.
 */
export function untangleAtStart(state: DrapeState): void {
  const { contact } = state;
  const isTangled = contact.isTangled, tangled = contact.tangled.slice();
  hashTriangles(state.positions, contact.triangles, contact);
  untangle(state);
  if (!contact.isTangled) {
    // Free from the start: left exactly as it was, for the first step to find it so.
    contact.isTangled = isTangled;
    contact.tangled.set(tangled);
    return;
  }
  for (let round = 1; round < MOST_ROUNDS && contact.isTangled; round++) {
    hashTriangles(state.positions, contact.triangles, contact);
    untangle(state);
  }
  if (!contact.isTangled) startFirmContact(contact);
}
