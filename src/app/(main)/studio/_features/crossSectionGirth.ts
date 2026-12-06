import type { TorsoProfile } from "@/types/garment3d";
import { torsoPoint } from "./torsoPoint";

const SAMPLES = 240;

/**
 * Girth (m) of the mannequin at height y as a tape measure takes it: round the convex hull of the cross-section, so it
 * bridges the hollow between the breasts instead of following the skin into it.
 */
export function crossSectionGirth(profile: TorsoProfile, y: number): number {
  const points = Array.from({ length: SAMPLES }, (_, k) => {
    const [x, , z] = torsoPoint(profile, (2 * Math.PI * k) / SAMPLES, y);
    return { x, z };
  }).sort((p, q) => p.x - q.x || p.z - q.z);
  // Monotone chain hull.
  const cross = (o: { x: number; z: number }, p: { x: number; z: number }, q: { x: number; z: number }) => (p.x - o.x) * (q.z - o.z) - (p.z - o.z) * (q.x - o.x);
  const half = (list: { x: number; z: number }[]) => {
    const hull: { x: number; z: number }[] = [];
    for (const point of list) {
      while (hull.length >= 2 && cross(hull[hull.length - 2], hull[hull.length - 1], point) <= 0) hull.pop();
      hull.push(point);
    }
    return hull.slice(0, -1);
  };
  const hull = [...half(points), ...half([...points].reverse())];
  return hull.reduce((sum, point, k) => { const next = hull[(k + 1) % hull.length]; return sum + Math.hypot(next.x - point.x, next.z - point.z); }, 0);
}
