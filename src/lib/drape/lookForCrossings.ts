import type { DrapeState } from "@/types/drape";
import { hashTriangles } from "./hashTriangles";
import { startFirmContact } from "./startFirmContact";
import { untangle } from "./untangle";

/**
 * Looks for cloth through cloth and starts freeing it (`untangle`); once there is none and the seams are closed, contact turns firm.
 * With `crossingsAtEnd` (legs posed by hand) firm contact is looked at only at the end of a substep, once body and cloth contact have
 * had their say: halfway through one, cloth just moved by its own weight and stiffness lies for a moment through cloth that contact
 * would have kept it off. Taken
 * for a crossing, its points were marked tangled and lost their contact, and the crossing became real (E1: a raised thigh, trousers
 * crossing themselves at the crotch). Only there, for now: tees on the form and the body also change when looked at the end (14 of the
 * 21 fingerprint drapes), which needs screenshots to judge.
 */
export function lookForCrossings(state: DrapeState) {
  hashTriangles(state.positions, state.contact.triangles, state.contact);
  untangle(state);
  if (!state.threads && !state.contact.isTangled && !state.contact.isFirm) startFirmContact(state.contact);
}
