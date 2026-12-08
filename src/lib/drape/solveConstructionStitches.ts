import { collideWithForm } from "@/lib/cloth/collideWithForm";
import type { ClothForm } from "@/types/cloth";
import type { DrapeState } from "@/types/drape";
import { pullThreads } from "./pullThreads";

/** Closes internal stitch pairs after contact without letting a dart seam sink back into the wearer. */
export function solveConstructionStitches(state: DrapeState, form: ClothForm, dt: number) {
  const { stitches, positions, inverseMass, previous, isBodice } = state;
  if (!stitches) return;
  pullThreads(positions, inverseMass, stitches, state.elapsed + dt);
  for (let pair = 0; pair < stitches.a.length; pair++) {
    const a = stitches.a[pair], b = stitches.b[pair];
    const wa = inverseMass[a], wb = inverseMass[b], total = wa + wb;
    if (total === 0) continue;
    const ai = a * 3, bi = b * 3;
    for (let axis = 0; axis < 3; axis++) {
      const position = (positions[ai + axis] * wb + positions[bi + axis] * wa) / total;
      positions[ai + axis] = position;
      positions[bi + axis] = position;
    }
    if (wa && wb) collideWithForm(positions, ai, form, isBodice[a] === 1, previous);
    for (let axis = 0; axis < 3; axis++) positions[bi + axis] = positions[ai + axis];
  }
}
