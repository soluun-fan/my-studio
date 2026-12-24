import { aldChartFor } from "./aldChartFor";

/**
 * The shoulder width across the back (one shoulder tip to the other, cm) the size chart gives a bust (D-106): twice the neck's
 * half width at its base (neck/5, as the block's 0–11 takes it) plus the shoulder (neck base to shoulder bone, ALD p.13). At
 * the chart's size 12 that is 39.3. VERIFY(pattern-maker): the neck/5 for the neck base's half width.
 */
export function chartShoulderWidth(bust: number): number {
  const chart = aldChartFor(bust);
  return 2 * (chart.neck / 5 + chart.shoulder);
}
