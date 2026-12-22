import type { Point } from "@/types/pattern";

/**
 * The stand collar's front end (`DeelCollar.front`, base → top) in its two parts: the straight part, from the base up to where the
 * top corner's 1.5 cm rounding starts (DT11 p.97), which the knot button at the collar holds edge to edge with the other front end
 * (DT11 p.112 Fig. 2.1.27 Б), and the rounded corner, left free. The 3D collar sews the first (D-85) and the paper marks it: one
 * function, so both show the same join. DECISION(D-85).
 */
export function collarEndsOf(front: Point[]): { joined: Point[]; corner: Point[] } {
  return { joined: front.slice(0, 2), corner: front.slice(1) };
}
