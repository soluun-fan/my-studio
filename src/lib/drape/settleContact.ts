import { collideWithForm } from "@/lib/cloth/collideWithForm";
import type { ClothForm } from "@/types/cloth";
import type { DrapeState } from "@/types/drape";
import { selfCollide } from "./selfCollide";

/**
 * Times cloth and body take turns. Where two layers lie between thighs or under an arm, the body pushes one into the other; left like
 * that at the end of a substep, the next one would take the wrong side for the right one.
 */
const TURNS = 3;

/** Holds cloth off cloth and off the body together: after each turn of cloth on cloth, the points it moved are put back off the body. */
export function settleContact(state: DrapeState, form: ClothForm) {
  const { positions: p, isBodice, inverseMass: w, contact: { touched, isFirm } } = state;
  for (let turn = 0; turn < (isFirm ? TURNS : 1); turn++) {
    touched.fill(0);
    selfCollide(state);
    for (let v = 0; v < touched.length; v++) if (touched[v] && w[v] !== 0) collideWithForm(p, v * 3, form, isBodice[v] === 1);
  }
}
