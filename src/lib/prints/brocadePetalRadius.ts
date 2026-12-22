/**
 * How far a brocade peony's petal edge lies from its heart at angle `theta` (radians), as a share of the flower's radius: five
 * rounded outer petals notched between, and five inner ones turned half a petal and drawn smaller.
 */
export function brocadePetalRadius(theta: number, ring: "outer" | "inner"): number {
  return ring === "outer" ? 0.72 + 0.28 * Math.abs(Math.cos(2.5 * theta)) : 0.55 * (0.74 + 0.26 * Math.abs(Math.sin(2.5 * theta)));
}
