import type { DrapedGarment } from "@/types/drape";
import type { SewPath } from "@/types/sewAlong";

type Order = "byY" | "byYDown" | "byReach" | "none";

/**
 * One drafted seam's sample points (its threads, C3) on one side, as a needle path, sorted: `byY` up from the lowest point,
 * `byYDown` down from the highest, `byReach` in from the point farthest out to the side (a sleeve's wrist first).
 */
export function sewThreadPath(garment: DrapedGarment, seam: string, side: "a" | "b", order: Order): SewPath {
  const points = (garment.threads ?? []).filter((thread) => thread.seam === seam).map((thread) => thread[side]);
  const at = ([part, vertex]: [number, number], axis: number) => garment.parts[part].position[vertex * 3 + axis];
  if (order === "byY") points.sort((p, q) => at(p, 1) - at(q, 1));
  if (order === "byYDown") points.sort((p, q) => at(q, 1) - at(p, 1));
  if (order === "byReach") points.sort((p, q) => Math.abs(at(q, 0)) - Math.abs(at(p, 0)));
  return points;
}
