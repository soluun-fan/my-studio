import { collideWithForm } from "@/lib/cloth/collideWithForm";
import type { ClothForm } from "@/types/cloth";
import type { DrapeState } from "@/types/drape";
import { solveStayLengths } from "./solveStayLengths";

/** Contact can lengthen a stayed row. Alternate the two constraints so the band finds room on the body. */
export function solveBandContact(state: DrapeState, form: ClothForm) {
  if (!state.stays || state.threads) return;
  const { a, b, rest } = state.stays;
  const { positions: p, inverseMass: w } = state;
  for (let sweep = 0; sweep < 8; sweep++) {
    for (let iteration = 0; iteration < 16; iteration++) solveStayLengths(p, w, state.stays);
    for (let edge = 0; edge < a.length; edge++) {
      for (const v of [a[edge], b[edge]]) {
        if (w[v]) collideWithForm(p, v * 3, form, state.isBodice[v] === 1, state.previous);
      }
    }
    let error = 0;
    for (let edge = 0; edge < a.length; edge++) {
      const i = a[edge] * 3, j = b[edge] * 3;
      error = Math.max(error, Math.abs(Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1], p[i + 2] - p[j + 2]) / rest[edge] - 1));
    }
    if (error < 0.01) break;
  }
}
