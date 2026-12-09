import { DEEL_RULES } from "./deelRules";

/**
 * A2–D sleeve width at the wrist end in mm: 15 cm at bust 88 cm, +0.3 cm per 4 cm of bust (OYU 2:53–3:33).
 * Applied per cm of bust between the 4 cm steps. DECISION(D-25), TODO(pattern-maker).
 */
export function sleeveWidth(bustCm: number): number {
  return DEEL_RULES.sleeveWidthAt88 + (DEEL_RULES.sleeveWidthStep * (bustCm - 88)) / 4;
}
