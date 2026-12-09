import { DEEL_RULES } from "./deelRules";

/**
 * A1–C underarm depth in mm for a bust in cm, from the source table (OYU 2:46). Busts between rows are interpolated
 * linearly, busts outside 88–120 continue the nearest row's step. DECISION(D-25), TODO(pattern-maker).
 */
export function underarmDepth(bustCm: number): number {
  const table = DEEL_RULES.underarmTable;
  const last = table.length - 1;
  let index = table.findIndex(([bust]) => bust >= bustCm) - 1;
  if (index < 0) index = bustCm <= table[0][0] ? 0 : last - 1;
  index = Math.min(index, last - 1);
  const [bustA, depthA] = table[index];
  const [bustB, depthB] = table[index + 1];
  const depthCm = depthA + ((bustCm - bustA) * (depthB - depthA)) / (bustB - bustA);
  return depthCm * 10;
}
