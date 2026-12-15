import type { CuttableMesh } from "./CuttableMesh";
import { edgePath } from "./edgePath";

type Vec3 = [number, number, number];

/** A crossing this close to an edge's end (fraction of the edge) steps onto that corner instead of splitting a sliver. */
const SNAP = 0.02;

const sub = (p: Vec3, q: Vec3): Vec3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const dot = (p: Vec3, q: Vec3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const cross = (p: Vec3, q: Vec3): Vec3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];

type Step = { score: number; corner: number } | { score: number; edge: [number, number]; at: Vec3 };

/**
 * A pen line from one mesh point to another, following the surface (plan B14): the surface is cut by the plane through both
 * ends that holds their mean normal, as a tailor's tape laid over the body. Walking from the start, each step crosses the
 * triangle ahead and splits the edge it leaves by (or steps onto a corner), so the line always runs along mesh edges and the
 * region can be cut out along it. Returns the mesh points of the line in order, both ends included; where the plane walk
 * cannot go on (a rim, a fold doubling back), the rest follows the shortest edge path.
 */
export function traceSurfaceLine(mesh: CuttableMesh, from: number, to: number): number[] {
  const start = mesh.point(from), end = mesh.point(to);
  const normal = mesh.normalAt(from).map((value, k) => value + mesh.normalAt(to)[k]) as Vec3;
  const across = cross(sub(end, start), normal);
  const side = (p: Vec3) => dot(sub(p, start), across);
  const path = [from];
  const visited = new Set(path);
  let current = from;
  const usable = Math.hypot(...across) > 1e-12 * Math.max(dot(sub(end, start), sub(end, start)), 1e-30);
  for (let step = 0; usable && step < 20000 && current !== to; step++) {
    const fan = mesh.trianglesAround(current);
    if (fan.some((t) => mesh.corners(t).includes(to))) {
      path.push(to);
      return path;
    }
    const here = mesh.point(current), ahead = sub(end, here);
    const aheadLength = Math.hypot(...ahead);
    const scoreOf = (at: Vec3) => {
      const way = sub(at, here);
      return dot(way, ahead) / (Math.hypot(...way) * aheadLength || 1);
    };
    let best: Step | null = null;
    const offer = (candidate: Step) => {
      if (candidate.score > 0 && (!best || candidate.score > best.score)) best = candidate;
    };
    const offerCorner = (corner: number) => {
      if (!visited.has(corner)) offer({ score: scoreOf(mesh.point(corner)), corner });
    };
    for (const t of fan) {
      const corners = mesh.corners(t), j = corners.indexOf(current);
      const u = corners[(j + 1) % 3], v = corners[(j + 2) % 3];
      const pu = mesh.point(u), pv = mesh.point(v), du = side(pu), dv = side(pv);
      if (du === 0) offerCorner(u);
      if (dv === 0) offerCorner(v);
      if (du * dv >= 0) continue;
      const fraction = du / (du - dv);
      if (fraction < SNAP) offerCorner(u);
      else if (fraction > 1 - SNAP) offerCorner(v);
      else {
        const at: Vec3 = [pu[0] + (pv[0] - pu[0]) * fraction, pu[1] + (pv[1] - pu[1]) * fraction, pu[2] + (pv[2] - pu[2]) * fraction];
        offer({ score: scoreOf(at), edge: [u, v], at });
      }
    }
    const chosen = best as Step | null;
    if (!chosen) break;
    current = "corner" in chosen ? chosen.corner : mesh.splitEdge(chosen.edge[0], chosen.edge[1], chosen.at);
    path.push(current);
    visited.add(current);
  }
  if (current === to) return path;
  const rest = edgePath(mesh, current, to);
  if (!rest) throw new Error("The pen line's ends are on parts of the surface that do not meet.");
  return [...path, ...rest.slice(1)];
}
